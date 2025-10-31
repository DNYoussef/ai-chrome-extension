/**
 * Chrome Extension E2E Test Helpers
 *
 * Utilities for interacting with Chrome extensions in Playwright tests
 */

/**
 * Get the extension ID without using chrome:// URLs
 *
 * DEPRECATED: Use the extensionId fixture from '../fixtures/extension.fixture.js' instead.
 * This function is kept for backward compatibility but will be removed in future versions.
 *
 * New approach: Extracts ID from service worker/background page context
 * Old approach: Navigated to chrome://extensions/ (which Playwright blocks)
 *
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {Promise<string>} Extension ID
 */
export async function getExtensionId(page) {
  const context = page.context();
  let extensionId = null;

  // Strategy 1: Try to get from service worker (Manifest V3)
  try {
    const serviceWorkers = context.serviceWorkers();
    if (serviceWorkers.length > 0) {
      extensionId = await serviceWorkers[0].evaluate(() => {
        return self.chrome?.runtime?.id || null;
      });
    }
  } catch (error) {
    // Service worker not available, try other methods
  }

  // Strategy 2: Try to get from background page (legacy or debugging)
  if (!extensionId) {
    try {
      const backgroundPages = context.backgroundPages();
      if (backgroundPages.length > 0) {
        extensionId = await backgroundPages[0].evaluate(() => {
          return chrome?.runtime?.id || null;
        });
      }
    } catch (error) {
      // Background page not available
    }
  }

  // Strategy 3: Navigate to extension page and extract from context
  if (!extensionId) {
    try {
      // Save current URL to restore later
      const originalUrl = page.url();

      // Navigate to a known extension page (popup)
      // This works because we're navigating to chrome-extension:// not chrome://
      // We don't know the ID yet, so we need to try content script injection
      await page.goto('https://example.com');
      await page.waitForTimeout(500); // Wait for content script

      extensionId = await page.evaluate(() => {
        return window.chrome?.runtime?.id || null;
      });

      // Restore original page if needed
      if (originalUrl !== 'about:blank' && originalUrl !== 'https://example.com') {
        await page.goto(originalUrl);
      }
    } catch (error) {
      // Content script approach failed
    }
  }

  if (!extensionId) {
    throw new Error(
      'Failed to retrieve extension ID.\n' +
      '\n' +
      'This usually means:\n' +
      '1. Extension is not loaded (check playwright.config.js has --load-extension flag)\n' +
      '2. Service worker has not initialized (wait longer or use fixture)\n' +
      '3. Content scripts are not injecting (check manifest.json)\n' +
      '\n' +
      'RECOMMENDED FIX: Use the extensionId fixture instead:\n' +
      '  import { test } from "../fixtures/extension.fixture.js";\n' +
      '  test("my test", async ({ extensionId }) => { ... });'
    );
  }

  return extensionId;
}

/**
 * Navigate to extension popup
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @returns {Promise<void>}
 */
export async function openExtensionPopup(page, extensionId) {
  const popupUrl = `chrome-extension://${extensionId}/src/popup/popup.html`;
  await page.goto(popupUrl);
  await page.waitForLoadState('networkidle');
}

/**
 * Navigate to extension options page
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @returns {Promise<void>}
 */
export async function openExtensionOptions(page, extensionId) {
  const optionsUrl = `chrome-extension://${extensionId}/src/options/options.html`;
  await page.goto(optionsUrl);
  await page.waitForLoadState('networkidle');
}

/**
 * Wait for service worker to be active
 *
 * UPDATED: No longer navigates to chrome://serviceworker-internals/
 * Instead, uses Playwright's context.serviceWorkers() API
 *
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @returns {Promise<void>}
 */
export async function waitForServiceWorker(page, extensionId) {
  const context = page.context();

  // Wait for service worker to be registered
  const timeout = 10000;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const serviceWorkers = context.serviceWorkers();

    // Check if any service worker belongs to our extension
    for (const sw of serviceWorkers) {
      try {
        const swId = await sw.evaluate(() => self.chrome?.runtime?.id);
        if (swId === extensionId) {
          return; // Service worker found and active
        }
      } catch (error) {
        // Service worker not ready yet
      }
    }

    // Wait before checking again
    await page.waitForTimeout(100);
  }

  throw new Error(`Service worker for extension ${extensionId} did not become active within ${timeout}ms`);
}

/**
 * Clear extension storage
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @returns {Promise<void>}
 */
export async function clearExtensionStorage(page, extensionId) {
  await openExtensionPopup(page, extensionId);

  // Execute script in extension context
  await page.evaluate(() => {
    return new Promise((resolve) => {
      chrome.storage.local.clear(() => {
        chrome.storage.sync.clear(() => {
          resolve();
        });
      });
    });
  });
}

/**
 * Get extension storage data
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @param {string} [storageType='local'] - 'local' or 'sync'
 * @returns {Promise<object>} Storage data
 */
export async function getExtensionStorage(page, extensionId, storageType = 'local') {
  await openExtensionPopup(page, extensionId);

  return await page.evaluate((type) => {
    return new Promise((resolve) => {
      chrome.storage[type].get(null, (items) => {
        resolve(items);
      });
    });
  }, storageType);
}

/**
 * Set extension storage data
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @param {object} data - Data to store
 * @param {string} [storageType='local'] - 'local' or 'sync'
 * @returns {Promise<void>}
 */
export async function setExtensionStorage(page, extensionId, data, storageType = 'local') {
  await openExtensionPopup(page, extensionId);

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
}

/**
 * Trigger context menu on selected text
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector for element with text
 * @returns {Promise<void>}
 */
export async function triggerContextMenuOnSelection(page, selector) {
  // Select text
  await page.locator(selector).dblclick();

  // Right-click to open context menu
  await page.locator(selector).click({ button: 'right' });

  // Wait for context menu
  await page.waitForTimeout(500);
}

/**
 * Check if extension is loaded and enabled
 *
 * UPDATED: No longer navigates to chrome://extensions/
 * Instead, checks if extension service worker/background page is accessible
 *
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {Promise<boolean>}
 */
export async function isExtensionLoaded(page) {
  const context = page.context();

  // Check if service worker is registered
  const serviceWorkers = context.serviceWorkers();
  if (serviceWorkers.length > 0) {
    try {
      // If we can access chrome.runtime.id, extension is loaded
      const id = await serviceWorkers[0].evaluate(() => self.chrome?.runtime?.id);
      return !!id;
    } catch (error) {
      // Service worker exists but not accessible
    }
  }

  // Check if background page is accessible
  const backgroundPages = context.backgroundPages();
  if (backgroundPages.length > 0) {
    try {
      const id = await backgroundPages[0].evaluate(() => chrome?.runtime?.id);
      return !!id;
    } catch (error) {
      // Background page exists but not accessible
    }
  }

  // Fallback: Try to navigate to extension popup
  try {
    // First get the extension ID
    const extensionId = await getExtensionId(page);
    if (!extensionId) return false;

    // Try to load popup
    const testPage = await context.newPage();
    await testPage.goto(`chrome-extension://${extensionId}/src/popup/popup.html`);
    const loaded = testPage.url().startsWith('chrome-extension://');
    await testPage.close();

    return loaded;
  } catch (error) {
    return false;
  }
}

/**
 * Reload extension
 *
 * UPDATED: No longer navigates to chrome://extensions/
 * Uses chrome.runtime.reload() API from extension context
 *
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} extensionId - Extension ID
 * @returns {Promise<void>}
 */
export async function reloadExtension(page, extensionId) {
  const context = page.context();

  // Open extension popup to get extension context
  const extensionPage = await context.newPage();
  await extensionPage.goto(`chrome-extension://${extensionId}/src/popup/popup.html`);

  // Use chrome.runtime.reload() from extension context
  await extensionPage.evaluate(() => {
    return new Promise((resolve) => {
      // Schedule reload and resolve before it happens
      setTimeout(() => {
        chrome.runtime.reload();
      }, 100);
      resolve();
    });
  });

  // Wait for reload to complete
  await page.waitForTimeout(1500);

  await extensionPage.close();
}
