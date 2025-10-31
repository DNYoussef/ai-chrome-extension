/**
 * Minimal test - just launch Chrome and check if extension loads
 */

const { chromium } = require('playwright');
const path = require('path');

async function minimalTest() {
  const extensionPath = path.resolve(__dirname, '..');

  console.log('📁 Extension path:', extensionPath);
  console.log('📄 Manifest:', path.join(extensionPath, 'manifest.json'));
  console.log('\n🚀 Launching Chrome with extension...\n');

  try {
    const context = await chromium.launchPersistentContext('', {
      headless: false,
      channel: 'chrome',
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
        '--no-sandbox',
        '--disable-blink-features=AutomationControlled'
      ]
    });

    console.log('✅ Chrome launched!');

    const page = await context.newPage();
    console.log('✅ New page created!');

    // Try to navigate
    console.log('\n🔍 Navigating to example.com...');
    await page.goto('https://example.com');
    console.log('✅ Navigation successful!');

    await page.waitForTimeout(2000);

    console.log('\n✅ TEST PASSED! Extension did not crash Chrome.');
    console.log('Press Ctrl+C to close.\n');

    await page.waitForTimeout(30000);

    await context.close();

  } catch (error) {
    console.error('\n❌ TEST FAILED:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

minimalTest();
