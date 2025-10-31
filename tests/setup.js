/**
 * Jest setup file
 * Runs before all tests
 *
 * Enhanced Chrome API mocks for comprehensive testing
 * (jest-chrome not compatible with Jest 29, using custom mocks)
 */

// Reset function for mocks
const createResetableMock = (implementation) => {
  const mock = jest.fn(implementation);
  mock.reset = () => {
    mock.mockClear();
    if (implementation) {
      mock.mockImplementation(implementation);
    }
  };
  return mock;
};

// Mock Chrome API with comprehensive coverage
global.chrome = {
  runtime: {
    sendMessage: createResetableMock(),
    onMessage: {
      addListener: createResetableMock(),
      removeListener: createResetableMock(),
      hasListener: createResetableMock()
    },
    onInstalled: {
      addListener: createResetableMock(),
      removeListener: createResetableMock()
    },
    lastError: null,
    id: 'test-extension-id',
    getManifest: createResetableMock(() => ({
      version: '1.0.0',
      name: 'AI Chrome Extension Test'
    }))
  },

  storage: {
    sync: {
      get: createResetableMock((keys, callback) => {
        callback?.({});
      }),
      set: createResetableMock((items, callback) => {
        callback?.();
      }),
      remove: createResetableMock((keys, callback) => {
        callback?.();
      }),
      clear: createResetableMock((callback) => {
        callback?.();
      }),
      getBytesInUse: createResetableMock((keys, callback) => {
        callback?.(0);
      })
    },
    local: {
      get: createResetableMock((keys, callback) => {
        callback?.({});
      }),
      set: createResetableMock((items, callback) => {
        callback?.();
      }),
      remove: createResetableMock((keys, callback) => {
        callback?.();
      }),
      clear: createResetableMock((callback) => {
        callback?.();
      }),
      getBytesInUse: createResetableMock((keys, callback) => {
        callback?.(0);
      })
    },
    onChanged: {
      addListener: createResetableMock()
    }
  },

  contextMenus: {
    create: createResetableMock(),
    update: createResetableMock(),
    remove: createResetableMock(),
    removeAll: createResetableMock(),
    onClicked: {
      addListener: createResetableMock(),
      removeListener: createResetableMock()
    }
  },

  tabs: {
    query: createResetableMock((queryInfo, callback) => {
      callback?.([]);
    }),
    get: createResetableMock((tabId, callback) => {
      callback?.({ id: tabId, url: 'https://example.com' });
    }),
    sendMessage: createResetableMock(),
    create: createResetableMock(),
    update: createResetableMock(),
    remove: createResetableMock()
  },

  alarms: {
    create: createResetableMock(),
    get: createResetableMock((name, callback) => {
      callback?.(null);
    }),
    getAll: createResetableMock((callback) => {
      callback?.([]);
    }),
    clear: createResetableMock((name, callback) => {
      callback?.(false);
    }),
    clearAll: createResetableMock((callback) => {
      callback?.(false);
    }),
    onAlarm: {
      addListener: createResetableMock(),
      removeListener: createResetableMock()
    }
  },

  notifications: {
    create: createResetableMock(),
    clear: createResetableMock(),
    getAll: createResetableMock()
  },

  // Helper to reset all mocks
  reset: function() {
    Object.keys(this).forEach(key => {
      if (key !== 'reset' && typeof this[key] === 'object' && this[key] !== null) {
        Object.keys(this[key]).forEach(subKey => {
          if (this[key][subKey]?.reset) {
            this[key][subKey].reset();
          } else if (this[key][subKey] && typeof this[key][subKey] === 'object') {
            Object.keys(this[key][subKey]).forEach(methodKey => {
              if (this[key][subKey][methodKey]?.reset) {
                this[key][subKey][methodKey].reset();
              }
            });
          }
        });
      }
    });
    this.runtime.lastError = null;
  }
};

// Mock console methods for cleaner test output
const originalConsole = global.console;
global.console = {
  ...originalConsole,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Reset mocks between tests
beforeEach(() => {
  chrome.reset();
  jest.clearAllMocks();
});

// Clean up after all tests
afterAll(() => {
  // Restore original console
  global.console = originalConsole;
});
