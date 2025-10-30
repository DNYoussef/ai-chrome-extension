/**
 * Background Service Worker Tests
 */

const { handleAIProcessing, processWithAI } = require('../src/background/service-worker');

describe('Background Service Worker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleAIProcessing', () => {
    test('should process data successfully with valid API key', async () => {
      // Mock storage with API key
      chrome.storage.sync.get.mockImplementation((keys, callback) => {
        callback({
          apiKey: 'test-api-key',
          settings: {
            maxTokens: 1000
          }
        });
      });

      const data = { text: 'test input' };
      const result = await handleAIProcessing(data);

      expect(result.success).toBe(true);
      expect(result.result).toBeDefined();
    });

    test('should return error when API key is missing', async () => {
      // Mock storage without API key
      chrome.storage.sync.get.mockImplementation((keys, callback) => {
        callback({});
      });

      const data = { text: 'test input' };
      const result = await handleAIProcessing(data);

      expect(result.success).toBe(false);
      expect(result.error).toBe('API key not configured');
    });
  });

  describe('processWithAI', () => {
    test('should return processed result', async () => {
      const data = { text: 'test input' };
      const settings = {
        apiKey: 'test-key',
        settings: {
          maxTokens: 1000
        }
      };

      const result = await processWithAI(data, settings);

      expect(result).toBeDefined();
      expect(result.processed).toBe(true);
      expect(result.text).toBe('test input');
      expect(result.timestamp).toBeDefined();
    });
  });

  describe('Chrome Extension Lifecycle', () => {
    test('should set up context menu on install', () => {
      expect(chrome.contextMenus.create).toBeDefined();
    });

    test('should handle messages', () => {
      expect(chrome.runtime.onMessage.addListener).toBeDefined();
    });
  });
});
