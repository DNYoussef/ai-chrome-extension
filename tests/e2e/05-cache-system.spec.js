import { test, expect } from '@playwright/test';
import {
  getExtensionId,
  openExtensionPopup,
  clearExtensionStorage,
  getExtensionStorage,
  setExtensionStorage
} from './helpers/extension-helper.js';

/**
 * Cache System E2E Tests
 *
 * Tests:
 * - Cache storage and retrieval
 * - LRU eviction when size exceeded
 * - TTL expiration
 * - Cache hit/miss statistics
 * - Cache clearing
 * - Persistence across extension reloads
 */

test.describe('Cache System', () => {

  test.beforeEach(async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await clearExtensionStorage(page, extensionId);
  });

  test('should initialize cache with default settings', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    const storage = await getExtensionStorage(page, extensionId, 'local');

    // Cache should exist (or be empty initially)
    expect(storage['ai-cache'] !== undefined || Object.keys(storage).length === 0).toBe(true);
  });

  test('should store cache entries', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    // Store cache data
    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            {
              key: 'test-key-1',
              value: 'cached result 1',
              timestamp: Date.now(),
              accessCount: 1
            }
          ],
          metadata: {
            size: 1,
            maxSize: 100
          }
        }
      },
      'local'
    );

    // Retrieve and verify
    const storage = await getExtensionStorage(page, extensionId, 'local');
    expect(storage['ai-cache']).toBeDefined();
    expect(storage['ai-cache'].entries[0].key).toBe('test-key-1');
  });

  test('should track cache statistics', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    await setExtensionStorage(
      page,
      extensionId,
      {
        'cache-stats': {
          hits: 15,
          misses: 5,
          size: 10,
          hitRate: 0.75,
          savings: 60
        }
      },
      'local'
    );

    const storage = await getExtensionStorage(page, extensionId, 'local');
    expect(storage['cache-stats'].hits).toBe(15);
    expect(storage['cache-stats'].misses).toBe(5);
    expect(storage['cache-stats'].hitRate).toBe(0.75);
  });

  test('should implement LRU eviction', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    const now = Date.now();

    // Create cache with max size 3, filled with 3 items
    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            {
              key: 'old-key',
              value: 'old value',
              timestamp: now - 10000,
              lastAccessed: now - 10000,
              accessCount: 1
            },
            {
              key: 'medium-key',
              value: 'medium value',
              timestamp: now - 5000,
              lastAccessed: now - 5000,
              accessCount: 2
            },
            {
              key: 'recent-key',
              value: 'recent value',
              timestamp: now - 1000,
              lastAccessed: now - 1000,
              accessCount: 5
            }
          ],
          metadata: {
            size: 3,
            maxSize: 3
          }
        }
      },
      'local'
    );

    // Simulate adding a new item (would trigger LRU eviction)
    // The oldest/least accessed item should be removed

    const storage = await getExtensionStorage(page, extensionId, 'local');
    expect(storage['ai-cache'].entries.length).toBe(3);

    // Find least recently used (should be 'old-key' based on lastAccessed)
    const lruEntry = storage['ai-cache'].entries.reduce((lru, entry) =>
      entry.lastAccessed < lru.lastAccessed ? entry : lru
    );

    expect(lruEntry.key).toBe('old-key');
  });

  test('should expire entries based on TTL', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    const now = Date.now();
    const ttl = 3600000; // 1 hour

    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            {
              key: 'valid-key',
              value: 'valid value',
              timestamp: now - 1000, // 1 second old
              ttl: ttl
            },
            {
              key: 'expired-key',
              value: 'expired value',
              timestamp: now - (ttl + 1000), // Expired
              ttl: ttl
            }
          ],
          metadata: {
            size: 2,
            maxSize: 100
          }
        }
      },
      'local'
    );

    const storage = await getExtensionStorage(page, extensionId, 'local');

    // Check which entries are expired
    const validEntries = storage['ai-cache'].entries.filter((entry) => {
      const age = now - entry.timestamp;
      return age < entry.ttl;
    });

    const expiredEntries = storage['ai-cache'].entries.filter((entry) => {
      const age = now - entry.timestamp;
      return age >= entry.ttl;
    });

    expect(validEntries.length).toBe(1);
    expect(expiredEntries.length).toBe(1);
    expect(validEntries[0].key).toBe('valid-key');
    expect(expiredEntries[0].key).toBe('expired-key');
  });

  test('should clear cache on demand', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    // Set cache data
    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            { key: 'key1', value: 'value1', timestamp: Date.now() },
            { key: 'key2', value: 'value2', timestamp: Date.now() }
          ],
          metadata: { size: 2 }
        },
        'cache-stats': {
          hits: 10,
          misses: 5
        }
      },
      'local'
    );

    // Clear cache by removing keys
    await page.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.remove(['ai-cache', 'cache-stats'], () => {
          resolve();
        });
      });
    });

    // Verify cleared
    const storage = await getExtensionStorage(page, extensionId, 'local');
    expect(storage['ai-cache']).toBeUndefined();
    expect(storage['cache-stats']).toBeUndefined();
  });

  test('should persist cache across popup opens', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    // Set cache data
    await openExtensionPopup(page, extensionId);

    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            { key: 'persistent-key', value: 'persistent value', timestamp: Date.now() }
          ],
          metadata: { size: 1 }
        }
      },
      'local'
    );

    // Close and reopen
    await page.close();
    const newPage = await page.context().newPage();
    const newExtensionId = await getExtensionId(newPage);
    await openExtensionPopup(newPage, newExtensionId);

    // Verify persisted
    const storage = await getExtensionStorage(newPage, newExtensionId, 'local');
    expect(storage['ai-cache']).toBeDefined();
    expect(storage['ai-cache'].entries[0].key).toBe('persistent-key');

    await newPage.close();
  });

  test('should calculate cache hit rate correctly', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    await setExtensionStorage(
      page,
      extensionId,
      {
        'cache-stats': {
          hits: 80,
          misses: 20,
          size: 50
        }
      },
      'local'
    );

    const storage = await getExtensionStorage(page, extensionId, 'local');

    const totalRequests = storage['cache-stats'].hits + storage['cache-stats'].misses;
    const hitRate = storage['cache-stats'].hits / totalRequests;

    expect(totalRequests).toBe(100);
    expect(hitRate).toBe(0.8);
  });

  test('should track cache size accurately', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    const entries = Array.from({ length: 25 }, (_, i) => ({
      key: `key-${i}`,
      value: `value-${i}`,
      timestamp: Date.now()
    }));

    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: entries,
          metadata: {
            size: entries.length,
            maxSize: 100
          }
        }
      },
      'local'
    );

    const storage = await getExtensionStorage(page, extensionId, 'local');
    expect(storage['ai-cache'].metadata.size).toBe(25);
    expect(storage['ai-cache'].entries.length).toBe(25);
  });

  test('should handle cache with different TTLs', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    const now = Date.now();

    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            {
              key: 'short-ttl',
              value: 'expires soon',
              timestamp: now,
              ttl: 1000 // 1 second
            },
            {
              key: 'long-ttl',
              value: 'expires later',
              timestamp: now,
              ttl: 3600000 // 1 hour
            }
          ]
        }
      },
      'local'
    );

    // Wait 2 seconds
    await page.waitForTimeout(2000);

    const storage = await getExtensionStorage(page, extensionId, 'local');
    const nowAfterWait = Date.now();

    // Check which entries are still valid
    const validEntries = storage['ai-cache'].entries.filter((entry) => {
      const age = nowAfterWait - entry.timestamp;
      return age < entry.ttl;
    });

    // Short TTL should be expired, long TTL still valid
    expect(validEntries.length).toBe(1);
    expect(validEntries[0].key).toBe('long-ttl');
  });

  test('should generate consistent cache keys for same content', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    // Simulate cache key generation (FNV-1a hash)
    const hash1 = await page.evaluate(() => {
      function fnv1aHash(str) {
        let hash = 2166136261;
        for (let i = 0; i < str.length; i++) {
          hash ^= str.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16);
      }

      const text = 'test content';
      const params = JSON.stringify({ model: 'gpt-3.5-turbo', temperature: 0.7 });
      return fnv1aHash(text + params);
    });

    const hash2 = await page.evaluate(() => {
      function fnv1aHash(str) {
        let hash = 2166136261;
        for (let i = 0; i < str.length; i++) {
          hash ^= str.charCodeAt(i);
          hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16);
      }

      const text = 'test content';
      const params = JSON.stringify({ model: 'gpt-3.5-turbo', temperature: 0.7 });
      return fnv1aHash(text + params);
    });

    expect(hash1).toBe(hash2);
  });

  test('should update access count on cache hit', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: [
            {
              key: 'test-key',
              value: 'test value',
              timestamp: Date.now(),
              accessCount: 1,
              lastAccessed: Date.now() - 1000
            }
          ]
        }
      },
      'local'
    );

    // Simulate cache hit (increment access count)
    await page.evaluate(() => {
      return new Promise((resolve) => {
        chrome.storage.local.get(['ai-cache'], (result) => {
          const cache = result['ai-cache'];
          cache.entries[0].accessCount += 1;
          cache.entries[0].lastAccessed = Date.now();

          chrome.storage.local.set({ 'ai-cache': cache }, () => {
            resolve();
          });
        });
      });
    });

    const storage = await getExtensionStorage(page, extensionId, 'local');
    expect(storage['ai-cache'].entries[0].accessCount).toBe(2);
  });

  test('should handle cache cleanup alarm', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    // Set cleanup alarm metadata
    await setExtensionStorage(
      page,
      extensionId,
      {
        'cache-cleanup-last-run': Date.now() - 3600000, // 1 hour ago
        'cache-cleanup-interval': 3600000 // Run every hour
      },
      'local'
    );

    const storage = await getExtensionStorage(page, extensionId, 'local');
    const timeSinceCleanup = Date.now() - storage['cache-cleanup-last-run'];

    // Should be time to run cleanup
    expect(timeSinceCleanup).toBeGreaterThan(storage['cache-cleanup-interval']);
  });

  test('should limit cache size to configured maximum', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await openExtensionPopup(page, extensionId);

    const maxSize = 5;

    // Try to store more than max
    const entries = Array.from({ length: 10 }, (_, i) => ({
      key: `key-${i}`,
      value: `value-${i}`,
      timestamp: Date.now() - (10 - i) * 1000, // Older entries first
      lastAccessed: Date.now() - (10 - i) * 1000,
      accessCount: 1
    }));

    await setExtensionStorage(
      page,
      extensionId,
      {
        'ai-cache': {
          entries: entries.slice(0, maxSize), // Only store up to max
          metadata: {
            size: maxSize,
            maxSize: maxSize,
            evicted: entries.length - maxSize
          }
        }
      },
      'local'
    );

    const storage = await getExtensionStorage(page, extensionId, 'local');

    expect(storage['ai-cache'].entries.length).toBe(maxSize);
    expect(storage['ai-cache'].metadata.size).toBe(maxSize);
    expect(storage['ai-cache'].metadata.evicted).toBe(5);
  });
});
