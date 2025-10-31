/**
 * Capture extension errors from service worker console
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function captureExtensionErrors() {
  console.log('🔍 Capturing extension errors...\n');

  const extensionPath = path.resolve(__dirname, '..');
  let browser;
  const errors = [];

  try {
    browser = await chromium.launchPersistentContext('', {
      headless: false,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
        '--no-sandbox',
        '--enable-logging',
        '--v=1'
      ]
    });

    // Get background page (service worker)
    console.log('🔍 Waiting for service worker...');
    const serviceWorkerTarget = await browser.waitForEvent('serviceworker', { timeout: 5000 }).catch(() => null);

    if (serviceWorkerTarget) {
      console.log('✅ Service worker found!');

      serviceWorkerTarget.on('console', msg => {
        const text = msg.text();
        console.log(`SW CONSOLE [${msg.type()}]:`, text);
        if (msg.type() === 'error') {
          errors.push({ type: 'console', message: text });
        }
      });

      serviceWorkerTarget.on('pageerror', error => {
        console.error('SW ERROR:', error.message);
        errors.push({ type: 'pageerror', message: error.message, stack: error.stack });
      });
    } else {
      console.log('⚠️  Service worker not detected');
    }

    const page = await browser.newPage();

    // Capture console from any page
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log(`PAGE ERROR:`, msg.text());
        errors.push({ type: 'page-console', message: msg.text() });
      }
    });

    page.on('pageerror', error => {
      console.error('PAGE ERROR:', error.message);
      errors.push({ type: 'page-error', message: error.message });
    });

    console.log('\n🔍 Navigating to chrome://extensions/...');
    await page.goto('chrome://extensions/');
    await page.waitForTimeout(3000);

    // Check for extension errors on the page
    const extensionErrors = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('extensions-item'));
      const aiCard = cards.find(card => {
        const shadowRoot = card.shadowRoot;
        if (!shadowRoot) return false;
        const nameEl = shadowRoot.querySelector('#name');
        return nameEl && nameEl.textContent.includes('AI Chrome Extension');
      });

      if (!aiCard) return { found: false };

      const shadowRoot = aiCard.shadowRoot;
      const errorsSection = shadowRoot.querySelector('.section.errors');

      if (errorsSection) {
        return {
          found: true,
          hasErrors: true,
          errorHTML: errorsSection.innerHTML,
          errorText: errorsSection.textContent
        };
      }

      return { found: true, hasErrors: false };
    });

    console.log('\n📊 Extension Status:', JSON.stringify(extensionErrors, null, 2));

    if (extensionErrors.hasErrors) {
      console.log('\n❌ EXTENSION ERRORS DETECTED:');
      console.log(extensionErrors.errorText);
      errors.push({ type: 'extension-ui', ...extensionErrors });
    }

    // Save errors to file
    const errorReport = {
      timestamp: new Date().toISOString(),
      errors: errors,
      extensionStatus: extensionErrors
    };

    fs.writeFileSync(
      path.join(__dirname, '../test-results/error-report.json'),
      JSON.stringify(errorReport, null, 2)
    );

    console.log('\n📄 Error report saved to test-results/error-report.json');
    console.log(`\n📊 Total errors captured: ${errors.length}`);

    if (errors.length === 0) {
      console.log('\n✅ No errors detected! Extension appears to be working.');
    }

    // Take screenshot
    await page.screenshot({ path: 'test-results/extension-with-errors.png', fullPage: true });
    console.log('📸 Screenshot saved');

    await page.waitForTimeout(3000);

  } catch (error) {
    console.error('\n❌ SCRIPT ERROR:', error.message);
    errors.push({ type: 'script-error', message: error.message, stack: error.stack });
  } finally {
    if (browser) {
      await browser.close();
    }
  }

  return errors;
}

captureExtensionErrors()
  .then(errors => {
    if (errors.length > 0) {
      console.log('\n\n🚨 SUMMARY OF ERRORS:');
      errors.forEach((err, i) => {
        console.log(`\n${i + 1}. [${err.type}] ${err.message}`);
      });
      process.exit(1);
    } else {
      console.log('\n\n✅ No errors found!');
      process.exit(0);
    }
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
