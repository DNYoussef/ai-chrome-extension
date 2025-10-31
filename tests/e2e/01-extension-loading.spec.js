import { test, expect } from '@playwright/test';
import {
  getExtensionId,
  isExtensionLoaded,
  waitForServiceWorker,
  reloadExtension
} from './helpers/extension-helper.js';

/**
 * Extension Loading E2E Tests
 *
 * Tests:
 * - Extension loads successfully
 * - Extension is enabled
 * - Service worker is active
 * - Manifest is valid
 * - Icons are loaded
 */

test.describe('Extension Loading', () => {

  test('should load extension successfully', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    const loaded = await isExtensionLoaded(page);
    expect(loaded).toBe(true);
  });

  test('should have valid extension ID', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    expect(extensionId).toBeTruthy();
    expect(extensionId).toMatch(/^[a-z]{32}$/); // Chrome extension ID format
  });

  test('should load extension with correct name', async ({ page }) => {
    await page.goto('chrome://extensions/');

    const extensionName = await page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first().locator('.name').textContent();

    expect(extensionName).toContain('AI Chrome Extension');
  });

  test('should have valid version', async ({ page }) => {
    await page.goto('chrome://extensions/');

    const version = await page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first().evaluate((card) => {
      const versionEl = card.shadowRoot.querySelector('.version');
      return versionEl ? versionEl.textContent : null;
    });

    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test('should have active service worker', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    // Service worker should be registered and active
    await waitForServiceWorker(page, extensionId);

    // Verify service worker is running
    await page.goto('chrome://serviceworker-internals/');
    const hasServiceWorker = await page.evaluate((id) => {
      const workers = Array.from(document.querySelectorAll('.service-worker'));
      return workers.some((w) => w.textContent.includes(id));
    }, extensionId);

    expect(hasServiceWorker).toBe(true);
  });

  test('should load manifest permissions correctly', async ({ page }) => {
    await page.goto('chrome://extensions/');

    const extensionCard = page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first();

    // Click details button
    await extensionCard.evaluate((card) => {
      const detailsButton = card.shadowRoot.querySelector('#detailsButton');
      if (detailsButton) detailsButton.click();
    });

    await page.waitForURL(/chrome:\/\/extensions\/\?id=/);

    // Check that required permissions are listed
    const permissionsText = await page.textContent('body');

    expect(permissionsText).toContain('storage'); // storage permission
    expect(permissionsText).toContain('activeTab'); // activeTab or tabs permission
  });

  test('should reload extension without errors', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await reloadExtension(page, extensionId);

    // Verify extension still loaded after reload
    const loaded = await isExtensionLoaded(page);
    expect(loaded).toBe(true);

    // Verify service worker is still active
    await waitForServiceWorker(page, extensionId);
  });

  test('should have icons configured', async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await page.goto('chrome://extensions/');

    const extensionCard = page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first();

    // Check that icon image exists
    const hasIcon = await extensionCard.evaluate((card) => {
      const iconImg = card.shadowRoot.querySelector('img[slot="icon"]');
      return iconImg && iconImg.src.length > 0;
    });

    expect(hasIcon).toBe(true);
  });

  test('should have popup configured', async ({ page }) => {
    await page.goto('chrome://extensions/');

    const extensionCard = page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first();

    // Navigate to details page
    await extensionCard.evaluate((card) => {
      const detailsButton = card.shadowRoot.querySelector('#detailsButton');
      if (detailsButton) detailsButton.click();
    });

    await page.waitForURL(/chrome:\/\/extensions\/\?id=/);

    // Check for popup configuration in page content
    const pageText = await page.textContent('body');
    expect(pageText).toContain('popup.html');
  });

  test('should have options page configured', async ({ page }) => {
    await page.goto('chrome://extensions/');

    const extensionCard = page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first();

    // Check for options page link
    const hasOptionsLink = await extensionCard.evaluate((card) => {
      const optionsButton = card.shadowRoot.querySelector('#extensionsOptions');
      return optionsButton !== null;
    });

    expect(hasOptionsLink).toBe(true);
  });

  test('should not have errors or warnings', async ({ page }) => {
    await page.goto('chrome://extensions/');

    const extensionCard = page.locator('extensions-item').filter({
      has: page.locator('text=AI Chrome Extension')
    }).first();

    // Check for error indicators
    const hasErrors = await extensionCard.evaluate((card) => {
      const errorSection = card.shadowRoot.querySelector('.section.errors');
      return errorSection && errorSection.children.length > 0;
    });

    expect(hasErrors).toBe(false);
  });
});
