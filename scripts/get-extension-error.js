/**
 * Diagnostic script to get extension error details
 */

const { chromium } = require('playwright');
const path = require('path');

async function getExtensionError() {
  console.log('🔍 Checking extension errors...\n');

  const extensionPath = path.resolve(__dirname, '..');
  let browser;

  try {
    browser = await chromium.launchPersistentContext('', {
      headless: false,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
        '--no-sandbox'
      ]
    });

    const page = await browser.newPage();
    await page.goto('chrome://extensions/');
    await page.waitForTimeout(2000);

    // Find and click the Details button for AI Chrome Extension
    console.log('🔍 Looking for extension card...');

    // Use evaluate to interact with shadow DOM
    const errorInfo = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('extensions-item'));
      const aiCard = cards.find(card => {
        const shadowRoot = card.shadowRoot;
        if (!shadowRoot) return false;
        const nameEl = shadowRoot.querySelector('#name');
        return nameEl && nameEl.textContent.includes('AI Chrome Extension');
      });

      if (!aiCard) return { found: false };

      const shadowRoot = aiCard.shadowRoot;

      // Check for errors section
      const errorsSection = shadowRoot.querySelector('.section.errors');
      if (errorsSection) {
        const errorText = errorsSection.textContent;
        return {
          found: true,
          hasErrors: true,
          errorText: errorText
        };
      }

      // Click Details button
      const detailsBtn = shadowRoot.querySelector('#detailsButton');
      if (detailsBtn) {
        detailsBtn.click();
        return { found: true, hasErrors: false, clickedDetails: true };
      }

      return { found: true, hasErrors: false, clickedDetails: false };
    });

    console.log('Extension info:', errorInfo);

    if (errorInfo.hasErrors) {
      console.log('\n❌ ERRORS FOUND:');
      console.log(errorInfo.errorText);
    }

    if (errorInfo.clickedDetails) {
      console.log('\n✅ Clicked Details, waiting for page to load...');
      await page.waitForTimeout(2000);

      // Screenshot the details page
      await page.screenshot({ path: 'test-results/extension-details.png', fullPage: true });
      console.log('✅ Details screenshot saved');

      // Try to find error messages on details page
      const detailsErrors = await page.evaluate(() => {
        const body = document.body.textContent;
        const errorPatterns = [
          /error/gi,
          /failed/gi,
          /could not/gi,
          /unable to/gi
        ];

        const foundErrors = [];
        for (const pattern of errorPatterns) {
          const matches = body.match(pattern);
          if (matches) {
            foundErrors.push(...matches);
          }
        }

        return {
          fullText: body.substring(0, 2000),
          errors: foundErrors
        };
      });

      console.log('\nDetails page content (first 500 chars):');
      console.log(detailsErrors.fullText.substring(0, 500));
    }

    // Keep browser open
    console.log('\n👀 Browser staying open. Press Ctrl+C to close.');
    await page.waitForTimeout(300000);

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

getExtensionError().catch(console.error);
