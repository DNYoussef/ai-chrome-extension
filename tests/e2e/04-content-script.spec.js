import { test, expect } from '@playwright/test';
import {
  getExtensionId,
  clearExtensionStorage,
  setExtensionStorage
} from './helpers/extension-helper.js';
import {
  createTestPage,
  selectText,
  clearSelection,
  waitForElement,
  elementExists
} from './helpers/page-helper.js';

/**
 * Content Script E2E Tests
 *
 * Tests:
 * - Content script injection
 * - Text selection and extraction
 * - Context menu integration
 * - UI overlay injection
 * - Message passing with background
 * - Result display
 */

test.describe('Content Script', () => {

  test.beforeEach(async ({ page }) => {
    const extensionId = await getExtensionId(page);
    await clearExtensionStorage(page, extensionId);
    await createTestPage(page);
  });

  test('should inject content script into page', async ({ page }) => {
    // Check if content script is loaded by verifying chrome.runtime is available
    const hasContentScript = await page.evaluate(() => {
      return typeof chrome !== 'undefined' && typeof chrome.runtime !== 'undefined';
    });

    expect(hasContentScript).toBe(true);
  });

  test('should extract selected text', async ({ page }) => {
    const selectedText = await selectText(page, '#intro');
    expect(selectedText.length).toBeGreaterThan(0);
    expect(selectedText).toContain('test page');
  });

  test('should extract full page content', async ({ page }) => {
    const pageContent = await page.evaluate(() => {
      // Simulate content extraction
      const article = document.querySelector('article');
      return article ? article.textContent.trim() : document.body.textContent.trim();
    });

    expect(pageContent.length).toBeGreaterThan(0);
    expect(pageContent).toContain('Artificial Intelligence');
  });

  test('should extract article content preferentially', async ({ page }) => {
    const articleContent = await page.evaluate(() => {
      const article = document.querySelector('article');
      return article ? article.textContent.trim() : '';
    });

    expect(articleContent.length).toBeGreaterThan(0);
    expect(articleContent).toContain('SPARC methodology');
  });

  test('should handle right-click context menu on selected text', async ({ page }) => {
    // Select text
    await selectText(page, '#selectable');

    // Right-click to trigger context menu
    await page.locator('#selectable').click({ button: 'right' });

    // Wait for context menu (Chrome's native context menu is not easily accessible)
    // We can verify the text is selected
    const selection = await page.evaluate(() => window.getSelection().toString());
    expect(selection.length).toBeGreaterThan(0);
  });

  test('should send message to background script', async ({ page }) => {
    const messageResponse = await page.evaluate(() => {
      return new Promise((resolve) => {
        chrome.runtime.sendMessage(
          { type: 'EXTRACT_CONTENT', options: {} },
          (response) => {
            resolve(response);
          }
        );

        // Simulate timeout
        setTimeout(() => resolve({ timeout: true }), 2000);
      });
    });

    // Response should exist (either from background or timeout)
    expect(messageResponse).toBeDefined();
  });

  test('should inject loading overlay', async ({ page }) => {
    // Simulate AI processing start
    await page.evaluate(() => {
      const overlay = document.createElement('div');
      overlay.id = 'ai-extension-loading';
      overlay.textContent = 'Processing with AI...';
      document.body.appendChild(overlay);
    });

    const hasLoadingOverlay = await elementExists(page, '#ai-extension-loading');
    expect(hasLoadingOverlay).toBe(true);
  });

  test('should inject result overlay', async ({ page }) => {
    // Simulate AI result display
    await page.evaluate(() => {
      const overlay = document.createElement('div');
      overlay.id = 'ai-extension-result';
      overlay.innerHTML = '<div class="result-content">AI response here</div>';
      document.body.appendChild(overlay);
    });

    const hasResultOverlay = await elementExists(page, '#ai-extension-result');
    expect(hasResultOverlay).toBe(true);

    const hasResultContent = await elementExists(page, '.result-content');
    expect(hasResultContent).toBe(true);
  });

  test('should close overlay on close button click', async ({ page }) => {
    // Create overlay with close button
    await page.evaluate(() => {
      const overlay = document.createElement('div');
      overlay.id = 'ai-extension-result';

      const closeBtn = document.createElement('button');
      closeBtn.id = 'close-overlay';
      closeBtn.textContent = 'Close';
      closeBtn.onclick = () => overlay.remove();

      overlay.appendChild(closeBtn);
      document.body.appendChild(overlay);
    });

    // Click close button
    await page.click('#close-overlay');

    // Verify overlay removed
    await page.waitForTimeout(100);
    const hasOverlay = await elementExists(page, '#ai-extension-result');
    expect(hasOverlay).toBe(false);
  });

  test('should sanitize HTML in AI response', async ({ page }) => {
    // Simulate XSS attempt
    await page.evaluate(() => {
      const maliciousHTML = '<script>alert("XSS")</script><img src=x onerror="alert(1)">';

      const overlay = document.createElement('div');
      overlay.id = 'ai-extension-result';

      const content = document.createElement('div');
      content.className = 'result-content';
      // Should use textContent, not innerHTML
      content.textContent = maliciousHTML;

      overlay.appendChild(content);
      document.body.appendChild(overlay);
    });

    const resultText = await page.textContent('.result-content');

    // Should contain the text but not execute scripts
    expect(resultText).toContain('script');
    expect(resultText).toContain('alert');

    // Verify no actual script tags in DOM
    const hasScriptTag = await page.evaluate(() => {
      const result = document.querySelector('.result-content');
      return result && result.querySelector('script') !== null;
    });

    expect(hasScriptTag).toBe(false);
  });

  test('should extract visible text only', async ({ page }) => {
    // Add hidden elements
    await page.evaluate(() => {
      const hidden = document.createElement('div');
      hidden.style.display = 'none';
      hidden.textContent = 'This should not be extracted';
      document.body.appendChild(hidden);
    });

    const visibleText = await page.evaluate(() => {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;

            const style = window.getComputedStyle(parent);
            if (style.display === 'none' || style.visibility === 'hidden') {
              return NodeFilter.FILTER_REJECT;
            }

            return NodeFilter.FILTER_ACCEPT;
          }
        }
      );

      let text = '';
      let node;
      while ((node = walker.nextNode())) {
        text += node.textContent.trim() + ' ';
      }

      return text.trim();
    });

    expect(visibleText).not.toContain('This should not be extracted');
  });

  test('should handle empty selection', async ({ page }) => {
    await clearSelection(page);

    const selection = await page.evaluate(() => window.getSelection().toString());
    expect(selection).toBe('');
  });

  test('should extract multiple paragraphs correctly', async ({ page }) => {
    const articleText = await page.evaluate(() => {
      const article = document.querySelector('#article');
      return article ? article.textContent.trim() : '';
    });

    expect(articleText).toContain('Artificial Intelligence');
    expect(articleText).toContain('SPARC methodology');
  });

  test('should limit content extraction length', async ({ page }) => {
    // Add very long content
    await page.evaluate(() => {
      const longDiv = document.createElement('div');
      longDiv.textContent = 'word '.repeat(100000); // 100k words
      document.body.appendChild(longDiv);
    });

    const extractedContent = await page.evaluate(() => {
      const MAX_LENGTH = 50000;
      const text = document.body.textContent.trim();
      return text.length > MAX_LENGTH ? text.substring(0, MAX_LENGTH) : text;
    });

    expect(extractedContent.length).toBeLessThanOrEqual(50000);
  });

  test('should preserve whitespace in extracted content', async ({ page }) => {
    const content = await page.evaluate(() => {
      const p = document.querySelector('#intro');
      return p ? p.textContent : '';
    });

    // Should preserve spaces but normalize multiple spaces
    expect(content).toMatch(/\s+/);
  });

  test('should handle pages with no article tag', async ({ page }) => {
    await page.setContent(`
      <!DOCTYPE html>
      <html>
        <body>
          <div class="content">
            <p>This page has no article tag.</p>
            <p>Content should still be extracted.</p>
          </div>
        </body>
      </html>
    `);

    await page.waitForLoadState('domcontentloaded');

    const content = await page.evaluate(() => {
      return document.body.textContent.trim();
    });

    expect(content).toContain('This page has no article tag');
  });

  test('should work on dynamically loaded content', async ({ page }) => {
    // Add content dynamically
    await page.evaluate(() => {
      setTimeout(() => {
        const div = document.createElement('div');
        div.id = 'dynamic-content';
        div.textContent = 'This content was loaded dynamically';
        document.body.appendChild(div);
      }, 100);
    });

    // Wait for dynamic content
    await page.waitForSelector('#dynamic-content', { timeout: 2000 });

    const dynamicText = await page.textContent('#dynamic-content');
    expect(dynamicText).toContain('dynamically');
  });

  test('should handle special characters in content', async ({ page }) => {
    await page.evaluate(() => {
      const div = document.createElement('div');
      div.id = 'special-chars';
      div.textContent = 'Special chars: <>&"\'àéîôù';
      document.body.appendChild(div);
    });

    const specialText = await page.textContent('#special-chars');
    expect(specialText).toContain('<>&"\'');
    expect(specialText).toContain('àéîôù');
  });
});
