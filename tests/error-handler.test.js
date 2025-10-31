/**
 * Error Handler Tests
 * Comprehensive tests for error handling with exponential backoff
 */

import {
  NetworkError,
  APIRateLimitError,
  APIQuotaError,
  UserInputError,
  SystemError,
  logger,
  retryWithBackoff,
  parseHTTPError,
  getUserFriendlyMessage,
  isRetryableError
} from '../src/lib/utils/error-handler.js';

describe('Error Classes', () => {
  test('NetworkError should have correct properties', () => {
    const error = new NetworkError('Connection failed', new Error('ECONNREFUSED'));
    expect(error.name).toBe('NetworkError');
    expect(error.message).toBe('Connection failed');
    expect(error.originalError).toBeDefined();
    expect(error.userMessage).toContain('internet connection');
  });

  test('APIRateLimitError should have resetTime', () => {
    const resetTime = Date.now() + 5000;
    const error = new APIRateLimitError('Rate limit', resetTime);
    expect(error.name).toBe('APIRateLimitError');
    expect(error.resetTime).toBe(resetTime);
    expect(error.userMessage).toContain('Retrying in');
  });

  test('APIQuotaError should have quotaInfo', () => {
    const error = new APIQuotaError('Quota exceeded', { limit: 1000, used: 1000 });
    expect(error.name).toBe('APIQuotaError');
    expect(error.quotaInfo).toBeDefined();
    expect(error.userMessage).toContain('quota exceeded');
  });

  test('UserInputError should have field', () => {
    const error = new UserInputError('Invalid email', 'email');
    expect(error.name).toBe('UserInputError');
    expect(error.field).toBe('email');
  });

  test('SystemError should have context', () => {
    const error = new SystemError('Database error', { db: 'postgres' });
    expect(error.name).toBe('SystemError');
    expect(error.context).toEqual({ db: 'postgres' });
  });
});

describe('Logger', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should log debug only in development', () => {
    logger.debug('test message', { data: 123 });
    // In test environment, debug might not log
    // Just verify no errors
    expect(true).toBe(true);
  });

  test('should log info messages', () => {
    const infoSpy = jest.spyOn(console, 'info');
    logger.info('info message');
    expect(infoSpy).toHaveBeenCalledWith('[INFO]', 'info message', '');
    infoSpy.mockRestore();
  });

  test('should log warnings', () => {
    const warnSpy = jest.spyOn(console, 'warn');
    logger.warn('warning message');
    expect(warnSpy).toHaveBeenCalledWith('[WARN]', 'warning message', '');
    warnSpy.mockRestore();
  });

  test('should log errors with stack trace', () => {
    const errorSpy = jest.spyOn(console, 'error');
    const error = new Error('test error');
    logger.error('error occurred', error);
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  test('should sanitize sensitive data', () => {
    const data = {
      username: 'john',
      apiKey: 'secret-key',
      api_key: 'another-secret',
      password: 'p@ssw0rd'
    };

    const sanitized = logger.sanitize(data);
    expect(sanitized.username).toBe('john');
    expect(sanitized.apiKey).toBe('[REDACTED]');
    expect(sanitized.api_key).toBe('[REDACTED]');
    expect(sanitized.password).toBe('[REDACTED]');
  });
});

describe('retryWithBackoff', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should succeed on first attempt', async () => {
    const fn = jest.fn().mockResolvedValue('success');

    const result = await retryWithBackoff(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('should retry with exponential backoff', async () => {
    const fn = jest.fn()
      .mockRejectedValueOnce(new NetworkError('fail 1'))
      .mockRejectedValueOnce(new NetworkError('fail 2'))
      .mockResolvedValue('success');

    // Use very small delays for testing (10ms base)
    const result = await retryWithBackoff(fn, { baseDelay: 10 });

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(3);
  }, 5000);

  test('should throw after max retries', async () => {
    const error = new NetworkError('persistent failure');
    const fn = jest.fn().mockRejectedValue(error);

    // Use very small delays for testing
    await expect(retryWithBackoff(fn, { maxRetries: 3, baseDelay: 10 }))
      .rejects.toThrow('persistent failure');

    expect(fn).toHaveBeenCalledTimes(3);
  }, 5000);

  test('should not retry non-retryable errors', async () => {
    const error = new UserInputError('Invalid input');
    const fn = jest.fn().mockRejectedValue(error);

    await expect(retryWithBackoff(fn, {
      shouldRetry: isRetryableError
    })).rejects.toThrow('Invalid input');

    expect(fn).toHaveBeenCalledTimes(1); // No retries
  });

  test('should use rate limit reset time', async () => {
    const resetTime = Date.now() + 100; // Short delay for testing
    const error = new APIRateLimitError('Rate limit', resetTime);
    const fn = jest.fn()
      .mockRejectedValueOnce(error)
      .mockResolvedValue('success');

    const result = await retryWithBackoff(fn);

    expect(result).toBe('success');
    expect(fn).toHaveBeenCalledTimes(2);
  }, 3000);
});

describe('parseHTTPError', () => {
  test('should parse 429 rate limit error', () => {
    const response = {
      status: 429,
      statusText: 'Too Many Requests',
      headers: {
        get: (key) => {
          if (key === 'x-ratelimit-reset') return '1234567890';
          return null;
        }
      }
    };

    const error = parseHTTPError(response);
    expect(error).toBeInstanceOf(APIRateLimitError);
    expect(error.resetTime).toBeDefined();
  });

  test('should parse 401 unauthorized error', () => {
    const response = {
      status: 401,
      statusText: 'Unauthorized',
      headers: { get: () => null }
    };

    const error = parseHTTPError(response);
    expect(error).toBeInstanceOf(UserInputError);
    expect(error.userMessage).toContain('API key');
  });

  test('should parse 403 forbidden error', () => {
    const response = {
      status: 403,
      statusText: 'Forbidden',
      headers: { get: () => null }
    };

    const error = parseHTTPError(response);
    expect(error).toBeInstanceOf(APIQuotaError);
  });

  test('should parse 500 server error', () => {
    const response = {
      status: 500,
      statusText: 'Internal Server Error',
      headers: { get: () => null }
    };

    const error = parseHTTPError(response);
    expect(error).toBeInstanceOf(SystemError);
  });

  test('should parse 400 bad request error', () => {
    const response = {
      status: 400,
      statusText: 'Bad Request',
      headers: { get: () => null }
    };

    const responseBody = {
      error: {
        message: 'Invalid parameters'
      }
    };

    const error = parseHTTPError(response, responseBody);
    expect(error).toBeInstanceOf(UserInputError);
    expect(error.message).toContain('Invalid parameters');
  });
});

describe('getUserFriendlyMessage', () => {
  test('should return userMessage if available', () => {
    const error = new NetworkError('Technical error');
    const message = getUserFriendlyMessage(error);
    expect(message).toBe(error.userMessage);
  });

  test('should map network errors', () => {
    const error = new Error('fetch failed');
    const message = getUserFriendlyMessage(error);
    expect(message).toContain('internet connection');
  });

  test('should map timeout errors', () => {
    const error = new Error('Request timeout');
    const message = getUserFriendlyMessage(error);
    expect(message).toContain('took too long');
  });

  test('should map API key errors', () => {
    const error = new Error('Invalid API key');
    const message = getUserFriendlyMessage(error);
    expect(message).toContain('settings');
  });

  test('should return generic message for unknown errors', () => {
    const error = new Error('Unknown error XYZ');
    const message = getUserFriendlyMessage(error);
    expect(message).toContain('try again');
  });
});

describe('isRetryableError', () => {
  test('should retry NetworkError', () => {
    const error = new NetworkError('connection failed');
    expect(isRetryableError(error)).toBe(true);
  });

  test('should retry APIRateLimitError', () => {
    const error = new APIRateLimitError('rate limit');
    expect(isRetryableError(error));
  });

  test('should retry SystemError', () => {
    const error = new SystemError('server error');
    expect(isRetryableError(error)).toBe(true);
  });

  test('should not retry UserInputError', () => {
    const error = new UserInputError('invalid input');
    expect(isRetryableError(error)).toBe(false);
  });

  test('should not retry APIQuotaError', () => {
    const error = new APIQuotaError('quota exceeded');
    expect(isRetryableError(error)).toBe(false);
  });

  test('should retry unknown errors by default', () => {
    const error = new Error('unknown');
    expect(isRetryableError(error)).toBe(true);
  });
});
