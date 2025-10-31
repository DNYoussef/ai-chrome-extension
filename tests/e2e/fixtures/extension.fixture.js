/**
 * Playwright fixtures for Chrome Extension testing
 *
 * Provides:
 * - extensionId: Automatically extracts extension ID from loaded extension
 * - extensionPopup: Page loaded with extension popup
 * - extensionOptions: Page loaded with extension options
 * - extensionContext: Full extension context for advanced testing
 */

import { test as base } from '@playwright/test';

export const test = base.extend({
  /**
   * Extension ID fixture - automatically retrieves the ID without chrome:// navigation
   * Uses background page (service worker) context to get chrome.runtime.id
   */
  extensionId: async ({ context }, use) => {
    let extensionId = null;

    // Strategy 1: Try to get from background page (MV3 service worker)
    try {
      // Wait briefly for service worker to initialize
      await context.waitForEvent('serviceworker', { timeout: 3000 }).catch(() => {});

      const serviceWorkers = context.serviceWorkers();
      if (serviceWorkers.length > 0) {
        // Service worker context has access to chrome.runtime.id
        extensionId = await serviceWorkers[0].evaluate(() => {
          return self.chrome?.runtime?.id || null;
        });
      }
    } catch (error) {
      console.warn('Failed to get extension ID from service worker:', error.message);
    }

    // Strategy 2: Try background pages (older extensions or debugging mode)
    if (!extensionId) {
      try {
        const backgroundPages = context.backgroundPages();
        if (backgroundPages.length > 0) {
          extensionId = await backgroundPages[0].evaluate(() => {
            return chrome?.runtime?.id || null;
          });
        }
      } catch (error) {
        console.warn('Failed to get extension ID from background page:', error.message);
      }
    }

    // Strategy 3: Navigate to a test page and get ID from content script context
    if (!extensionId) {
      try {
        const page = await context.newPage();
        await page.goto('https://example.com');
        await page.waitForTimeout(1000); // Wait for content script injection

        extensionId = await page.evaluate(() => {
          // Content scripts have access to chrome.runtime.id
          return window.chrome?.runtime?.id || null;
        });

        await page.close();
      } catch (error) {
        console.warn('Failed to get extension ID from content script:', error.message);
      }
    }

    if (!extensionId) {
      throw new Error(
        'Failed to retrieve extension ID. Possible causes:\n' +
        '1. Extension is not loaded (check playwright.config.js)\n' +
        '2. Service worker has not initialized\n' +
        '3. Content scripts are not injecting\n' +
        'Ensure the extension is loaded via --load-extension flag'
      );
    }

    // Validate extension ID format (Chrome extension IDs are 32 lowercase letters)
    if (!/^[a-z]{32}$/.test(extensionId)) {
      throw new Error(`Invalid extension ID format: ${extensionId}`);
    }

    await use(extensionId);
  },

  /**
   * Extension popup page fixture
   * Opens the extension popup and provides the page for testing
   */
  extensionPopup: async ({ context, extensionId }, use) => {
    const page = await context.newPage();
    const popupUrl = `chrome-extension://${extensionId}/src/popup/popup.html`;

    await page.goto(popupUrl);
    await page.waitForLoadState('domcontentloaded');

    await use(page);
    await page.close();
  },

  /**
   * Extension options page fixture
   * Opens the extension options and provides the page for testing
   */
  extensionOptions: async ({ context, extensionId }, use) => {
    const page = await context.newPage();
    const optionsUrl = `chrome-extension://${extensionId}/src/options/options.html`;

    await page.goto(optionsUrl);
    await page.waitForLoadState('domcontentloaded');

    await use(page);
    await page.close();
  },

  /**
   * Extension context fixture
   * Provides utilities for interacting with extension storage and APIs
   */
  extensionContext: async ({ context, extensionId }, use) => {
    const extensionContext = {
      id: extensionId,

      /**
       * Clear all extension storage (local and sync)
       */
      async clearStorage() {
        const page = await context.newPage();
        await page.goto(`chrome-extension://${extensionId}/src/popup/popup.html`);

        await page.evaluate(() => {
          return new Promise((resolve) => {
            chrome.storage.local.clear(() => {
              chrome.storage.sync.clear(() => {
                resolve();
              });
            });
          });
        });

        await page.close();
      },

      /**
       * Get extension storage data
       * @param {string} storageType - 'local' or 'sync'
       * @returns {Promise<object>} Storage data
       */
      async getStorage(storageType = 'local') {
        const page = await context.newPage();
        await page.goto(`chrome-extension://${extensionId}/src/popup/popup.html`);

        const data = await page.evaluate((type) => {
          return new Promise((resolve) => {
            chrome.storage[type].get(null, (items) => {
              resolve(items);
            });
          });
        }, storageType);

        await page.close();
        return data;
      },

      /**
       * Set extension storage data
       * @param {object} data - Data to store
       * @param {string} storageType - 'local' or 'sync'
       */
      async setStorage(data, storageType = 'local') {
        const page = await context.newPage();
        await page.goto(`chrome-extension://${extensionId}/src/popup/popup.html`);

        await page.evaluate(
          ({ type, items }) => {
            return new Promise((resolve) => {
              chrome.storage[type].set(items, () => {
                resolve();
              });
            });
          },
          { type: storageType, items: data }
        );

        await page.close();
      },

      /**
       * Send message to extension background script
       * @param {object} message - Message to send
       * @returns {Promise<any>} Response from background script
       */
      async sendMessage(message) {
        const page = await context.newPage();
        await page.goto(`chrome-extension://${extensionId}/src/popup/popup.html`);

        const response = await page.evaluate((msg) => {
          return new Promise((resolve) => {
            chrome.runtime.sendMessage(msg, (response) => {
              resolve(response);
            });
          });
        }, message);

        await page.close();
        return response;
      }
    };

    await use(extensionContext);
  }
});

export { expect } from '@playwright/test';
