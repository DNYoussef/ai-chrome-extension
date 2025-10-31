/**
 * Error Handler with Exponential Backoff
 * Implements comprehensive error handling for AI Chrome Extension
 *
 * Research backing: 90% confidence on exponential backoff pattern
 * Pattern: 1s, 2s, 4s, 8s, 16s (max 5 retries)
 */

/**
 * Network connectivity error
 */
export class NetworkError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = 'NetworkError';
    this.originalError = originalError;
    this.userMessage = 'Connection issue. Please check your internet connection.';
  }
}

/**
 * API rate limit error (429)
 */
export class APIRateLimitError extends Error {
  constructor(message, resetTime = null) {
    super(message);
    this.name = 'APIRateLimitError';
    this.resetTime = resetTime;
    this.userMessage = resetTime
      ? `AI service is busy. Retrying in ${Math.ceil((resetTime - Date.now()) / 1000)}s...`
      : 'AI service is busy. Please wait a moment...';
  }
}

/**
 * API quota exceeded error
 */
export class APIQuotaError extends Error {
  constructor(message, quotaInfo = null) {
    super(message);
    this.name = 'APIQuotaError';
    this.quotaInfo = quotaInfo;
    this.userMessage = 'API quota exceeded. Please check your plan or try again later.';
  }
}

/**
 * User input validation error
 */
export class UserInputError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'UserInputError';
    this.field = field;
    this.userMessage = message;
  }
}

/**
 * System/internal error
 */
export class SystemError extends Error {
  constructor(message, context = null) {
    super(message);
    this.name = 'SystemError';
    this.context = context;
    this.userMessage = 'An internal error occurred. Please try again.';
  }
}

/**
 * Logger with environment-aware logging
 */
export const logger = {
  _isDev: typeof process !== 'undefined' && process.env.NODE_ENV === 'development',

  debug(msg, data = null) {
    if (this._isDev) {
      console.log('[DEBUG]', msg, data || '');
    }
  },

  info(msg, data = null) {
    console.info('[INFO]', msg, data || '');
  },

  warn(msg, data = null) {
    console.warn('[WARN]', msg, data || '');
  },

  error(msg, error = null) {
    console.error('[ERROR]', msg, error || '');
    if (error && error.stack && this._isDev) {
      console.error(error.stack);
    }
  },

  /**
   * Sanitize logs to remove sensitive data
   */
  sanitize(data) {
    if (!data) return data;
    if (typeof data !== 'object') return data;

    const sensitiveKeys = ['apikey', 'api_key', 'token', 'password', 'secret'];
    const sanitized = { ...data };

    Object.keys(sanitized).forEach(key => {
      const lowerKey = key.toLowerCase();
      if (sensitiveKeys.some(sk => lowerKey.includes(sk))) {
        sanitized[key] = '[REDACTED]';
      }
    });

    return sanitized;
  }
};

/**
 * Retry function with exponential backoff
 *
 * @param {Function} fn - Async function to retry
 * @param {Object} options - Retry options
 * @param {number} options.maxRetries - Maximum retry attempts (default: 5)
 * @param {number} options.baseDelay - Base delay in ms (default: 1000)
 * @param {number} options.maxDelay - Maximum delay in ms (default: 16000)
 * @param {Function} options.shouldRetry - Function to determine if error is retryable
 * @returns {Promise<any>} Result from successful function call
 * @throws {Error} Last error if all retries fail
 */
export async function retryWithBackoff(fn, options = {}) {
  const {
    maxRetries = 5,
    baseDelay = 1000,
    maxDelay = 16000,
    shouldRetry = () => true
  } = options;

  let lastError = null;
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      logger.debug(`Attempt ${attempt + 1}/${maxRetries}`);
      const result = await fn();

      if (attempt > 0) {
        logger.info(`Success after ${attempt} retries`);
      }

      return result;
    } catch (error) {
      lastError = error;
      attempt++;

      // Check if error is retryable
      if (!shouldRetry(error)) {
        logger.warn('Error is not retryable', error.name);
        throw error;
      }

      if (attempt >= maxRetries) {
        logger.error(`All ${maxRetries} retries failed`, error);
        break;
      }

      // Calculate delay with exponential backoff: 1s, 2s, 4s, 8s, 16s
      let delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);

      // Add jitter (random 0-500ms) to prevent thundering herd
      const jitter = Math.random() * 500;
      delay += jitter;

      // For rate limit errors, use x-ratelimit-reset header if available
      if (error instanceof APIRateLimitError && error.resetTime) {
        const timeUntilReset = error.resetTime - Date.now();
        if (timeUntilReset > 0 && timeUntilReset < 60000) { // Max 60s
          delay = timeUntilReset;
        }
      }

      logger.info(`Retrying in ${Math.round(delay)}ms (attempt ${attempt + 1}/${maxRetries})...`);
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Parse HTTP error response and create appropriate error
 */
export function parseHTTPError(response, responseBody = null) {
  const status = response.status;
  const statusText = response.statusText || `HTTP ${status}`;

  // Extract rate limit headers
  const rateLimitRemaining = response.headers?.get?.('x-ratelimit-remaining');
  const rateLimitReset = response.headers?.get?.('x-ratelimit-reset');

  switch (status) {
    case 429:
      const resetTime = rateLimitReset ? parseInt(rateLimitReset) * 1000 : null;
      return new APIRateLimitError(
        `Rate limit exceeded: ${statusText}`,
        resetTime
      );

    case 401:
      return new UserInputError('Invalid API key. Please check your settings.', 'apiKey');

    case 403:
      return new APIQuotaError(
        'API quota exceeded or access forbidden',
        { status, responseBody }
      );

    case 400:
      return new UserInputError(
        responseBody?.error?.message || 'Invalid request',
        null
      );

    case 500:
    case 502:
    case 503:
    case 504:
      return new SystemError(
        `Service temporarily unavailable: ${statusText}`,
        { status, responseBody }
      );

    default:
      if (status >= 500) {
        return new SystemError(`Server error: ${statusText}`, { status });
      } else if (status >= 400) {
        return new UserInputError(`Client error: ${statusText}`, null);
      }
      return new Error(`Unexpected HTTP error: ${status} ${statusText}`);
  }
}

/**
 * Get user-friendly message from error
 */
export function getUserFriendlyMessage(error) {
  if (error.userMessage) {
    return error.userMessage;
  }

  // Map common error messages
  const message = error.message?.toLowerCase() || '';

  if (message.includes('network') || message.includes('fetch')) {
    return 'Connection issue. Please check your internet connection.';
  }

  if (message.includes('timeout')) {
    return 'Request took too long. Please try again.';
  }

  if (message.includes('api key')) {
    return 'Invalid API key. Please check your settings.';
  }

  return 'An error occurred. Please try again.';
}

/**
 * Sleep utility for delays
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if error is retryable
 */
export function isRetryableError(error) {
  // Retry network errors
  if (error instanceof NetworkError) return true;

  // Retry rate limit errors
  if (error instanceof APIRateLimitError) return true;

  // Retry system errors (5xx)
  if (error instanceof SystemError) return true;

  // Don't retry user input errors
  if (error instanceof UserInputError) return false;

  // Don't retry quota errors
  if (error instanceof APIQuotaError) return false;

  // Default: retry
  return true;
}
