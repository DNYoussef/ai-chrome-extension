/**
 * Page Interaction Helpers for E2E Tests
 *
 * Common page interaction utilities
 */

/**
 * Wait for element to be visible and stable
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @param {number} [timeout=5000] - Timeout in milliseconds
 * @returns {Promise<void>}
 */
export async function waitForElement(page, selector, timeout = 5000) {
  await page.waitForSelector(selector, { state: 'visible', timeout });
  await page.waitForTimeout(100); // Allow for animations
}

/**
 * Click element and wait for navigation
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @returns {Promise<void>}
 */
export async function clickAndWait(page, selector) {
  await Promise.all([
    page.waitForLoadState('networkidle'),
    page.click(selector)
  ]);
}

/**
 * Fill input and trigger change event
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @param {string} value - Value to fill
 * @returns {Promise<void>}
 */
export async function fillInput(page, selector, value) {
  await page.fill(selector, value);
  await page.dispatchEvent(selector, 'change');
}

/**
 * Select dropdown option
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @param {string} value - Option value
 * @returns {Promise<void>}
 */
export async function selectOption(page, selector, value) {
  await page.selectOption(selector, value);
  await page.dispatchEvent(selector, 'change');
}

/**
 * Wait for text to appear
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} text - Text to wait for
 * @param {number} [timeout=5000] - Timeout in milliseconds
 * @returns {Promise<void>}
 */
export async function waitForText(page, text, timeout = 5000) {
  await page.waitForSelector(`text=${text}`, { timeout });
}

/**
 * Get text content of element
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @returns {Promise<string>}
 */
export async function getText(page, selector) {
  return await page.textContent(selector);
}

/**
 * Check if element exists
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @returns {Promise<boolean>}
 */
export async function elementExists(page, selector) {
  const count = await page.locator(selector).count();
  return count > 0;
}

/**
 * Wait for element to disappear
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @param {number} [timeout=5000] - Timeout in milliseconds
 * @returns {Promise<void>}
 */
export async function waitForElementToDisappear(page, selector, timeout = 5000) {
  await page.waitForSelector(selector, { state: 'hidden', timeout });
}

/**
 * Take screenshot with timestamp
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} name - Screenshot name
 * @returns {Promise<void>}
 */
export async function takeScreenshot(page, name) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  await page.screenshot({
    path: `screenshots/${name}-${timestamp}.png`,
    fullPage: true
  });
}

/**
 * Create test page with sample content
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {Promise<void>}
 */
export async function createTestPage(page) {
  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Test Page for AI Extension</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          max-width: 800px;
          margin: 0 auto;
        }
        h1 { color: #333; }
        p { line-height: 1.6; }
        .highlight { background: yellow; }
      </style>
    </head>
    <body>
      <h1>AI Chrome Extension Test Page</h1>

      <h2>Introduction</h2>
      <p id="intro">
        This is a test page for the AI Chrome Extension. It contains sample
        content that can be used to test text selection, content extraction,
        and AI processing features.
      </p>

      <h2>Features to Test</h2>
      <p id="features">
        The extension should be able to extract this text, process it with AI,
        and display results. Test features include context menu integration,
        popup functionality, and content script injection.
      </p>

      <h2>Sample Article</h2>
      <article id="article">
        <p>
          Artificial Intelligence is transforming how we interact with technology.
          Chrome extensions powered by AI can analyze web content, summarize articles,
          and provide intelligent insights in real-time.
        </p>
        <p>
          The SPARC methodology (Specification, Pseudocode, Architecture, Refinement,
          Completion) enables systematic development of complex software systems with
          85% faster development time and higher quality outcomes.
        </p>
      </article>

      <h2>Selectable Text</h2>
      <p id="selectable">
        Select this text to test the context menu functionality.
        Right-click after selecting to trigger the AI processing menu.
      </p>
    </body>
    </html>
  `);

  await page.waitForLoadState('domcontentloaded');
}

/**
 * Simulate text selection
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {string} selector - CSS selector
 * @returns {Promise<string>} Selected text
 */
export async function selectText(page, selector) {
  const text = await page.evaluate((sel) => {
    const element = document.querySelector(sel);
    if (!element) return '';

    const range = document.createRange();
    range.selectNodeContents(element);

    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    return selection.toString();
  }, selector);

  return text;
}

/**
 * Clear text selection
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {Promise<void>}
 */
export async function clearSelection(page) {
  await page.evaluate(() => {
    const selection = window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
  });
}

/**
 * Wait for network idle
 * @param {import('@playwright/test').Page} page - Playwright page
 * @param {number} [timeout=5000] - Timeout in milliseconds
 * @returns {Promise<void>}
 */
export async function waitForNetworkIdle(page, timeout = 5000) {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Mock console to capture logs
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {Promise<Array<string>>} Console messages
 */
export async function captureConsoleLogs(page) {
  const logs = [];

  page.on('console', (msg) => {
    logs.push(`[${msg.type()}] ${msg.text()}`);
  });

  return logs;
}

/**
 * Inject mock chrome API for testing
 * @param {import('@playwright/test').Page} page - Playwright page
 * @returns {Promise<void>}
 */
export async function injectChromeAPIMock(page) {
  await page.addInitScript(() => {
    // Only inject if not already available (in extension context it exists)
    if (typeof chrome === 'undefined') {
      window.chrome = {
        runtime: {
          sendMessage: () => Promise.resolve({ success: true }),
          onMessage: {
            addListener: () => {}
          }
        },
        storage: {
          local: {
            get: () => Promise.resolve({}),
            set: () => Promise.resolve(),
            remove: () => Promise.resolve(),
            clear: () => Promise.resolve()
          },
          sync: {
            get: () => Promise.resolve({}),
            set: () => Promise.resolve()
          }
        }
      };
    }
  });
}
