/**
 * Test utilities and helpers
 * Provides common functions to reduce test boilerplate
 */

/**
 * Create a mock Chrome message
 * @param {string} type - Message type
 * @param {any} data - Message payload
 * @returns {Object} Mock message object
 */
export function createMockMessage(type, data = null) {
  return {
    type,
    data,
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now()
  };
}

/**
 * Create a mock Chrome sender object
 * @param {number} tabId - Tab ID
 * @param {string} url - Tab URL
 * @returns {Object} Mock sender object
 */
export function createMockSender(tabId = 123, url = 'https://example.com') {
  return {
    tab: {
      id: tabId,
      url,
      active: true,
      index: 0,
      windowId: 1
    },
    url,
    id: 'test-extension-id',
    origin: new URL(url).origin
  };
}

/**
 * Create a mock sendResponse function
 * Captures response for assertions
 */
export function createMockSendResponse() {
  const mock = jest.fn();
  mock.getResponse = () => {
    const calls = mock.mock.calls;
    return calls.length > 0 ? calls[calls.length - 1][0] : null;
  };
  return mock;
}

/**
 * Mock chrome.storage with data
 * @param {Object} syncData - Data for chrome.storage.sync
 * @param {Object} localData - Data for chrome.storage.local
 */
export function mockChromeStorage(syncData = {}, localData = {}) {
  chrome.storage.sync.get.mockImplementation((keys, callback) => {
    if (!keys) {
      callback(syncData);
    } else if (typeof keys === 'string') {
      callback({ [keys]: syncData[keys] });
    } else if (Array.isArray(keys)) {
      const result = {};
      keys.forEach(key => {
        if (syncData[key] !== undefined) {
          result[key] = syncData[key];
        }
      });
      callback(result);
    } else {
      callback(syncData);
    }
  });

  chrome.storage.local.get.mockImplementation((keys, callback) => {
    if (!keys) {
      callback(localData);
    } else if (typeof keys === 'string') {
      callback({ [keys]: localData[keys] });
    } else if (Array.isArray(keys)) {
      const result = {};
      keys.forEach(key => {
        if (localData[key] !== undefined) {
          result[key] = localData[key];
        }
      });
      callback(result);
    } else {
      callback(localData);
    }
  });
}

/**
 * Wait for async operations
 * @param {number} ms - Milliseconds to wait
 */
export function wait(ms = 0) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Flush all pending promises
 */
export async function flushPromises() {
  return new Promise(resolve => setImmediate(resolve));
}

/**
 * Create a mock fetch response
 * @param {any} data - Response data
 * @param {number} status - HTTP status code
 * @param {Object} headers - Response headers
 */
export function createMockFetchResponse(data, status = 200, headers = {}) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    statusText: getStatusText(status),
    headers: new Map(Object.entries(headers)),
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(typeof data === 'string' ? data : JSON.stringify(data))
  });
}

/**
 * Get HTTP status text
 */
function getStatusText(status) {
  const statusTexts = {
    200: 'OK',
    201: 'Created',
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable'
  };
  return statusTexts[status] || 'Unknown';
}

/**
 * Assert that function throws specific error
 * @param {Function} fn - Function to test
 * @param {string|RegExp} errorMatch - Expected error message
 */
export async function assertThrows(fn, errorMatch) {
  try {
    await fn();
    throw new Error('Expected function to throw');
  } catch (error) {
    if (typeof errorMatch === 'string') {
      expect(error.message).toContain(errorMatch);
    } else {
      expect(error.message).toMatch(errorMatch);
    }
  }
}

/**
 * Create spy on console methods
 */
export function spyOnConsole() {
  const spies = {
    log: jest.spyOn(console, 'log'),
    debug: jest.spyOn(console, 'debug'),
    info: jest.spyOn(console, 'info'),
    warn: jest.spyOn(console, 'warn'),
    error: jest.spyOn(console, 'error')
  };

  return {
    ...spies,
    restore: () => {
      Object.values(spies).forEach(spy => spy.mockRestore());
    }
  };
}
