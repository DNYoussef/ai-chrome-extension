/**
 * Diagnostic script to test if extension loads in Chrome
 * Captures console errors and extension status
 */

const { chromium } = require('playwright');
const path = require('path');

async function testExtensionLoad() {
  console.log('🔍 Testing extension loading...\n');

  const extensionPath = path.resolve(__dirname, '..');
  console.log(`Extension path: ${extensionPath}`);
  console.log(`Manifest path: ${path.join(extensionPath, 'manifest.json')}\n`);

  let browser;
  try {
    // Launch Chrome with extension
    console.log('🚀 Launching Chrome...');
    browser = await chromium.launchPersistentContext('', {
      headless: false,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
        '--no-sandbox',
        '--disable-blink-features=AutomationControlled'
      ]
    });

    console.log('✅ Chrome launched successfully');

    // Create a page
    const page = await browser.newPage();

    // Capture console messages
    page.on('console', msg => {
      console.log(`CONSOLE [${msg.type()}]:`, msg.text());
    });

    // Capture page errors
    page.on('pageerror', error => {
      console.error('PAGE ERROR:', error.message);
    });

    console.log('\n🔍 Navigating to chrome://extensions/...');
    await page.goto('chrome://extensions/');

    // Wait a bit for extension to load
    await page.waitForTimeout(3000);

    console.log('\n📸 Taking screenshot...');
    await page.screenshot({ path: 'test-results/extension-status.png', fullPage: true });
    console.log('✅ Screenshot saved to test-results/extension-status.png');

    // Check if extension loaded
    const html = await page.content();
    if (html.includes('AI Chrome Extension')) {
      console.log('\n✅ Extension appears to be loaded!');
    } else {
      console.log('\n❌ Extension not found on extensions page');
    }

    // Keep browser open for manual inspection
    console.log('\n👀 Browser staying open for inspection. Press Ctrl+C to close.');
    await page.waitForTimeout(300000); // Wait 5 minutes

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

testExtensionLoad().catch(console.error);
