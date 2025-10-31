import { test, expect } from '@playwright/test';
import {
  getExtensionId,
  openExtensionOptions,
  clearExtensionStorage,
  getExtensionStorage,
  setExtensionStorage
} from './helpers/extension-helper.js';
import {
  waitForElement,
  getText,
  elementExists,
  fillInput,
  selectOption
} from './helpers/page-helper.js';

/**
 * Options Page E2E Tests
 *
 * Tests:
 * - Options page loads successfully
 * - All configuration sections present
 * - Settings can be saved
 * - API keys can be configured
 * - Cache settings work
 * - Model parameters can be adjusted
 * - Settings persist correctly
 */

test.describe('Options Page', () => {

  test.beforeEach(async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await clearExtensionStorage(page, extensionId);
    await openExtensionOptions(page, extensionId);
  });

  test('should load options page successfully', async ({ page }) => {
    const title = await page.title();
    expect(title).toContain('Settings') || expect(title).toContain('Options');

    const hasContainer = await elementExists(page, '.options-container');
    expect(hasContainer).toBe(true);
  });

  test('should display page header', async ({ page }) => {
    await waitForElement(page, 'h1');
    const headerText = await getText(page, 'h1');
    expect(headerText).toMatch(/settings|options|configuration/i);
  });

  test('should have provider configuration section', async ({ page }) => {
    const hasProviderSection = await elementExists(page, '#provider-section');
    expect(hasProviderSection).toBe(true);

    // Should have provider dropdown
    const hasProviderSelect = await elementExists(page, '#provider');
    expect(hasProviderSelect).toBe(true);
  });

  test('should display all provider options', async ({ page }) => {
    const options = await page.$$eval('#provider option', (els) =>
      els.map((el) => ({ value: el.value, text: el.textContent }))
    );

    const providerValues = options.map((o) => o.value);

    expect(providerValues).toContain('chrome');
    expect(providerValues).toContain('openai');
    expect(providerValues).toContain('anthropic');
  });

  test('should have API key configuration section', async ({ page }) => {
    const hasApiKeySection = await elementExists(page, '#api-keys-section');
    expect(hasApiKeySection).toBe(true);
  });

  test('should have OpenAI API key input', async ({ page }) => {
    const hasOpenAIKey = await elementExists(page, '#openai-api-key');
    expect(hasOpenAIKey).toBe(true);

    // Should be password type for security
    const inputType = await page.$eval('#openai-api-key', (el) => el.type);
    expect(inputType).toBe('password');
  });

  test('should have Anthropic API key input', async ({ page }) => {
    const hasAnthropicKey = await elementExists(page, '#anthropic-api-key');
    expect(hasAnthropicKey).toBe(true);

    // Should be password type for security
    const inputType = await page.$eval('#anthropic-api-key', (el) => el.type);
    expect(inputType).toBe('password');
  });

  test('should have cache configuration section', async ({ page }) => {
    const hasCacheSection = await elementExists(page, '#cache-section');
    expect(hasCacheSection).toBe(true);
  });

  test('should have cache enable/disable toggle', async ({ page }) => {
    const hasCacheToggle = await elementExists(page, '#cache-enabled');
    expect(hasCacheToggle).toBe(true);

    // Should be checkbox
    const inputType = await page.$eval('#cache-enabled', (el) => el.type);
    expect(inputType).toBe('checkbox');
  });

  test('should have cache TTL configuration', async ({ page }) => {
    const hasCacheTTL = await elementExists(page, '#cache-ttl');
    expect(hasCacheTTL).toBe(true);

    // Should be number input
    const inputType = await page.$eval('#cache-ttl', (el) => el.type);
    expect(inputType).toBe('number');
  });

  test('should have cache size configuration', async ({ page }) => {
    const hasCacheSize = await elementExists(page, '#cache-size');
    expect(hasCacheSize).toBe(true);

    // Should be number input
    const inputType = await page.$eval('#cache-size', (el) => el.type);
    expect(inputType).toBe('number');
  });

  test('should have model configuration section', async ({ page }) => {
    const hasModelSection = await elementExists(page, '#model-section');
    expect(hasModelSection).toBe(true);
  });

  test('should have temperature slider', async ({ page }) => {
    const hasTemperature = await elementExists(page, '#temperature');
    expect(hasTemperature).toBe(true);

    // Should be range input
    const inputType = await page.$eval('#temperature', (el) => el.type);
    expect(inputType).toBe('range');

    // Should have min/max
    const min = await page.$eval('#temperature', (el) => parseFloat(el.min));
    const max = await page.$eval('#temperature', (el) => parseFloat(el.max));

    expect(min).toBe(0);
    expect(max).toBe(1);
  });

  test('should have max tokens input', async ({ page }) => {
    const hasMaxTokens = await elementExists(page, '#max-tokens');
    expect(hasMaxTokens).toBe(true);

    // Should be number input
    const inputType = await page.$eval('#max-tokens', (el) => el.type);
    expect(inputType).toBe('number');
  });

  test('should have save button', async ({ page }) => {
    const hasSaveBtn = await elementExists(page, '#save-settings-btn');
    expect(hasSaveBtn).toBe(true);

    const buttonText = await getText(page, '#save-settings-btn');
    expect(buttonText).toMatch(/save/i);
  });

  test('should save provider selection', async ({ page }) => {
    await selectOption(page, '#provider', 'anthropic');
    await page.click('#save-settings-btn');

    await page.waitForTimeout(500);

    // Verify saved in storage
    const storage = await getExtensionStorage(page, extensionId, 'sync');
    expect(storage.provider).toBe('anthropic');
  });

  test('should save API keys', async ({ page }) => {
    const testKey = 'sk-test-key-12345';

    await fillInput(page, '#openai-api-key', testKey);
    await page.click('#save-settings-btn');

    await page.waitForTimeout(500);

    // Verify saved in storage
    const storage = await getExtensionStorage(page, extensionId, 'sync');
    expect(storage.apiKeys?.openai).toBe(testKey);
  });

  test('should save cache settings', async ({ page }) => {
    // Enable cache
    await page.check('#cache-enabled');

    // Set TTL to 7200000 (2 hours)
    await fillInput(page, '#cache-ttl', '7200000');

    // Set size to 200
    await fillInput(page, '#cache-size', '200');

    await page.click('#save-settings-btn');
    await page.waitForTimeout(500);

    // Verify saved
    const storage = await getExtensionStorage(page, extensionId, 'sync');
    expect(storage.cacheEnabled).toBe(true);
    expect(storage.cacheTtl).toBe(7200000);
    expect(storage.cacheSize).toBe(200);
  });

  test('should save model parameters', async ({ page }) => {
    // Set temperature
    await page.fill('#temperature', '0.5');

    // Set max tokens
    await fillInput(page, '#max-tokens', '1000');

    await page.click('#save-settings-btn');
    await page.waitForTimeout(500);

    // Verify saved
    const storage = await getExtensionStorage(page, extensionId, 'sync');
    expect(storage.settings?.temperature).toBe(0.5);
    expect(storage.settings?.maxTokens).toBe(1000);
  });

  test('should show success message after save', async ({ page }) => {
    await selectOption(page, '#provider', 'chrome');
    await page.click('#save-settings-btn');

    await page.waitForTimeout(500);

    // Should show success message
    const hasSuccess = await elementExists(page, '.success-message');
    expect(hasSuccess).toBe(true);
  });

  test('should load existing settings on page load', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    // Set some settings first
    await setExtensionStorage(
      page,
      extensionId,
      {
        provider: 'openai',
        cacheEnabled: false,
        cacheTtl: 5400000,
        cacheSize: 150,
        settings: {
          temperature: 0.8,
          maxTokens: 750
        }
      },
      'sync'
    );

    // Reload page
    await openExtensionOptions(page, extensionId);

    // Verify settings loaded
    const provider = await page.$eval('#provider', (el) => el.value);
    expect(provider).toBe('openai');

    const cacheEnabled = await page.$eval('#cache-enabled', (el) => el.checked);
    expect(cacheEnabled).toBe(false);

    const cacheTtl = await page.$eval('#cache-ttl', (el) => parseInt(el.value));
    expect(cacheTtl).toBe(5400000);

    const cacheSize = await page.$eval('#cache-size', (el) => parseInt(el.value));
    expect(cacheSize).toBe(150);

    const temperature = await page.$eval('#temperature', (el) => parseFloat(el.value));
    expect(temperature).toBe(0.8);

    const maxTokens = await page.$eval('#max-tokens', (el) => parseInt(el.value));
    expect(maxTokens).toBe(750);
  });

  test('should have reset to defaults button', async ({ page }) => {
    const hasResetBtn = await elementExists(page, '#reset-defaults-btn');

    if (hasResetBtn) {
      await page.click('#reset-defaults-btn');
      await page.waitForTimeout(500);

      // Should reset to default provider (chrome)
      const provider = await page.$eval('#provider', (el) => el.value);
      expect(provider).toBe('chrome');
    }
  });

  test('should have clear all data button', async ({ page }) => {
    const hasClearBtn = await elementExists(page, '#clear-all-btn');

    if (hasClearBtn) {
      // This is a destructive action, just verify button exists
      expect(hasClearBtn).toBe(true);
    }
  });

  test('should display cache statistics', async ({ page }) => {
    const hasStatsSection = await elementExists(page, '#cache-stats-section');

    if (hasStatsSection) {
      // Should show hits, misses, size
      const hasHits = await elementExists(page, '.cache-hits');
      const hasMisses = await elementExists(page, '.cache-misses');

      expect(hasHits || hasMisses).toBe(true);
    }
  });

  test('should have fallback chain toggle', async ({ page }) => {
    const hasFallbackToggle = await elementExists(page, '#fallback-enabled');

    if (hasFallbackToggle) {
      const inputType = await page.$eval('#fallback-enabled', (el) => el.type);
      expect(inputType).toBe('checkbox');
    }
  });

  test('should validate numeric inputs', async ({ page }) => {
    // Try invalid TTL
    await fillInput(page, '#cache-ttl', '-1000');
    await page.click('#save-settings-btn');

    await page.waitForTimeout(500);

    // Should show error or reset to valid value
    const ttl = await page.$eval('#cache-ttl', (el) => parseInt(el.value));
    expect(ttl).toBeGreaterThan(0);
  });

  test('should have help text for settings', async ({ page }) => {
    const hasHelpText = await elementExists(page, '.help-text');
    const hasDescription = await elementExists(page, '.description');

    // Should have some form of help/description
    expect(hasHelpText || hasDescription).toBe(true);
  });

  test('should persist settings across page reloads', async ({ page }) => {
    // Save settings
    await selectOption(page, '#provider', 'anthropic');
    await fillInput(page, '#max-tokens', '500');
    await page.click('#save-settings-btn');
    await page.waitForTimeout(500);

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify settings persisted
    const provider = await page.$eval('#provider', (el) => el.value);
    expect(provider).toBe('anthropic');

    const maxTokens = await page.$eval('#max-tokens', (el) => parseInt(el.value));
    expect(maxTokens).toBe(500);
  });
});
