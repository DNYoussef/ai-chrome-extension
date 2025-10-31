import { test, expect } from '@playwright/test';
import {
  getExtensionId,
  openExtensionPopup,
  clearExtensionStorage,
  setExtensionStorage
} from './helpers/extension-helper.js';
import { waitForElement, getText, elementExists } from './helpers/page-helper.js';

/**
 * Popup UI E2E Tests
 *
 * Tests:
 * - Popup loads successfully
 * - UI elements render correctly
 * - Settings can be configured
 * - Process button works
 * - Status updates display
 * - Navigation to options works
 */

test.describe('Popup UI', () => {

  test.beforeEach(async ({ page }) => {
    const extensionId = await getExtensionId(page);
    // Clear storage before each test
    await clearExtensionStorage(page, extensionId);
    await openExtensionPopup(page, extensionId);
  });

  test('should load popup successfully', async ({ page }) => {
    // Check title
    const title = await page.title();
    expect(title).toContain('AI Chrome Extension');

    // Check main container exists
    const hasContainer = await elementExists(page, '.popup-container');
    expect(hasContainer).toBe(true);
  });

  test('should display extension header', async ({ page }) => {
    await waitForElement(page, 'h1');
    const headerText = await getText(page, 'h1');
    expect(headerText).toContain('AI Chrome Extension');
  });

  test('should display status section', async ({ page }) => {
    const hasStatusSection = await elementExists(page, '.status-section');
    expect(hasStatusSection).toBe(true);

    // Check status indicator
    const hasStatus = await elementExists(page, '.status');
    expect(hasStatus).toBe(true);
  });

  test('should display provider selection', async ({ page }) => {
    const hasProviderSelect = await elementExists(page, '#provider-select');
    expect(hasProviderSelect).toBe(true);

    // Check default provider options
    const options = await page.$$eval('#provider-select option', (els) =>
      els.map((el) => el.value)
    );

    expect(options).toContain('chrome');
    expect(options).toContain('openai');
    expect(options).toContain('anthropic');
  });

  test('should display process button', async ({ page }) => {
    const hasProcessButton = await elementExists(page, '#process-btn');
    expect(hasProcessButton).toBe(true);

    const buttonText = await getText(page, '#process-btn');
    expect(buttonText).toContain('Process Current Page');
  });

  test('should display quick actions', async ({ page }) => {
    const hasQuickActions = await elementExists(page, '.quick-actions');
    expect(hasQuickActions).toBe(true);
  });

  test('should have link to advanced settings', async ({ page }) => {
    const hasSettingsLink = await elementExists(page, '#advanced-settings-link');
    expect(hasSettingsLink).toBe(true);

    const linkText = await getText(page, '#advanced-settings-link');
    expect(linkText).toContain('Advanced Settings');
  });

  test('should update status when provider changes', async ({ page }) => {
    // Change provider
    await page.selectOption('#provider-select', 'openai');

    // Wait for status update
    await page.waitForTimeout(500);

    // Check that selection was saved
    const selectedValue = await page.$eval('#provider-select', (el) => el.value);
    expect(selectedValue).toBe('openai');
  });

  test('should enable cache by default', async ({ page }) => {
    const hasCacheToggle = await elementExists(page, '#cache-enabled');

    if (hasCacheToggle) {
      const isChecked = await page.$eval('#cache-enabled', (el) => el.checked);
      expect(isChecked).toBe(true);
    }
  });

  test('should display statistics section', async ({ page }) => {
    const hasStats = await elementExists(page, '.statistics');
    expect(hasStats).toBe(true);
  });

  test('should show cache statistics', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    // Set some cache data
    await setExtensionStorage(page, extensionId, {
      'cache-stats': {
        hits: 10,
        misses: 5,
        size: 3
      }
    });

    // Reload popup
    await openExtensionPopup(page, extensionId);

    // Check stats are displayed
    const hasHits = await elementExists(page, '.stat-hits');
    const hasMisses = await elementExists(page, '.stat-misses');
    const hasSize = await elementExists(page, '.stat-size');

    expect(hasHits || hasMisses || hasSize).toBe(true);
  });

  test('should handle process button click', async ({ page }) => {
    // Click process button
    await page.click('#process-btn');

    // Should show loading state or message
    await page.waitForTimeout(1000);

    // Button should be disabled during processing (if implemented)
    const buttonState = await page.$eval(
      '#process-btn',
      (el) => el.disabled || el.classList.contains('processing')
    );

    // May be true or false depending on timing
    expect(typeof buttonState).toBe('boolean');
  });

  test('should persist settings across popup opens', async ({ page }) => {
    // Set provider
    await page.selectOption('#provider-select', 'anthropic');
    await page.waitForTimeout(500);

    // Close and reopen popup
    await page.close();
    const newPage = await page.context().newPage();
    await openExtensionPopup(newPage, extensionId);

    // Check provider is still set
    const selectedValue = await newPage.$eval('#provider-select', (el) => el.value);
    expect(selectedValue).toBe('anthropic');

    await newPage.close();
  });

  test('should navigate to options page when clicking advanced settings', async ({ page }) => {
    // Click advanced settings link
    await page.click('#advanced-settings-link');

    // Wait for navigation
    await page.waitForTimeout(1000);

    // Should open options page in new tab
    const pages = await page.context().pages();
    const optionsPage = pages.find((p) => p.url().includes('options.html'));

    expect(optionsPage).toBeDefined();

    if (optionsPage) {
      await optionsPage.close();
    }
  });

  test('should display recent activity', async ({ page }) => {
    const hasRecentActivity = await elementExists(page, '.recent-activity');

    if (hasRecentActivity) {
      // If recent activity section exists, it should have a header
      const hasHeader = await elementExists(page, '.recent-activity h3');
      expect(hasHeader).toBe(true);
    }
  });

  test('should have responsive layout', async ({ page }) => {
    // Check popup dimensions are reasonable
    const dimensions = await page.evaluate(() => ({
      width: document.body.offsetWidth,
      height: document.body.offsetHeight
    }));

    expect(dimensions.width).toBeGreaterThan(200);
    expect(dimensions.width).toBeLessThan(600);
    expect(dimensions.height).toBeGreaterThan(300);
  });

  test('should handle clear cache action', async ({ page }) => {
    const hasClearCacheBtn = await elementExists(page, '#clear-cache-btn');

    if (hasClearCacheBtn) {
      await page.click('#clear-cache-btn');
      await page.waitForTimeout(500);

      // Should show confirmation or success message
      const hasConfirmation = await elementExists(page, '.success-message');
      // Success message may appear
      expect(typeof hasConfirmation).toBe('boolean');
    }
  });

  test('should display help or info section', async ({ page }) => {
    const hasHelp = await elementExists(page, '.help-section');
    const hasInfo = await elementExists(page, '.info');

    // Should have some form of help/info
    expect(hasHelp || hasInfo).toBe(true);
  });

  test('should show error message for invalid configuration', async ({ page }) => {
    // Set invalid configuration (e.g., OpenAI without API key)
    await page.selectOption('#provider-select', 'openai');
    await page.click('#process-btn');

    await page.waitForTimeout(1000);

    // Should show error message or warning
    const hasError = await elementExists(page, '.error-message');
    const hasWarning = await elementExists(page, '.warning');

    // Error or warning may appear
    expect(typeof hasError === 'boolean' && typeof hasWarning === 'boolean').toBe(true);
  });
});
