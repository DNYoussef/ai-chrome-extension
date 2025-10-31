/**
 * Regenerate Screenshots with Fixed Dimensions
 * Fixes popup mockup (was cropped) and enhances context menu contrast
 */

const { chromium } = require('playwright');
const path = require('path');

async function regenerateScreenshots() {
  console.log('🔄 Regenerating ReadFlow Screenshots...\n');

  const screenshotsDir = path.join(__dirname, '..', 'screenshots');

  // Launch browser
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 }
  });

  // 1. Regenerate Popup Mockup (FIXED DIMENSIONS)
  console.log('📸 Regenerating 3-popup-mockup.png (FIXED)...');

  const popupPage = await context.newPage();
  await popupPage.setViewportSize({ width: 800, height: 900 });
  await popupPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          margin: 0;
          padding: 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        .container {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          width: 380px;
        }
        h1 {
          margin: 0 0 8px 0;
          font-size: 24px;
          color: #667eea;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .subtitle {
          color: #666;
          font-size: 14px;
          margin-bottom: 20px;
        }
        .status-card {
          background: linear-gradient(135deg, #ef5350 0%, #e91e63 100%);
          color: white;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .status-icon {
          font-size: 32px;
        }
        .status-text {
          flex: 1;
        }
        .status-title {
          font-weight: 600;
          font-size: 16px;
        }
        .quick-actions {
          margin-top: 20px;
        }
        .quick-actions h2 {
          font-size: 16px;
          margin: 0 0 12px 0;
          color: #333;
        }
        .help-text {
          color: #666;
          font-size: 13px;
          margin-bottom: 16px;
          line-height: 1.4;
        }
        .action-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .action-card {
          background: #f5f7ff;
          padding: 12px;
          border-radius: 8px;
          text-align: center;
          border: 2px solid transparent;
          transition: all 0.2s;
          cursor: pointer;
        }
        .action-card:hover {
          border-color: #667eea;
          background: white;
        }
        .action-icon {
          font-size: 32px;
          margin-bottom: 8px;
        }
        .action-title {
          font-weight: 600;
          font-size: 13px;
          margin-bottom: 4px;
          color: #333;
        }
        .action-description {
          font-size: 10px;
          color: #666;
          line-height: 1.2;
        }
        .stats-section {
          margin-top: 20px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .stat-card {
          background: #f5f7ff;
          padding: 12px 8px;
          border-radius: 8px;
          text-align: center;
        }
        .stat-label {
          font-size: 10px;
          color: #666;
          margin-bottom: 6px;
          line-height: 1.2;
        }
        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #ef5350;
        }
        footer {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #e0e4e8;
          text-align: center;
        }
        .secondary-button {
          background: #f5f7ff;
          border: none;
          padding: 10px 20px;
          border-radius: 6px;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 12px;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .secondary-button:hover {
          background: #e8f0ff;
        }
        .footer-text {
          font-size: 11px;
          color: #999;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📖 ReadFlow</h1>
        <p class="subtitle">AI Reading Assistant</p>

        <div class="status-card">
          <div class="status-icon">❌</div>
          <div class="status-text">
            <div class="status-title">APIs Not Available</div>
          </div>
        </div>

        <section class="quick-actions">
          <h2>Quick Actions</h2>
          <p class="help-text">Select text on the page, then right-click to use ReadFlow</p>

          <div class="action-grid">
            <div class="action-card">
              <div class="action-icon">📝</div>
              <div class="action-title">Simplify</div>
              <div class="action-description">Rewrite in simpler language</div>
            </div>

            <div class="action-card">
              <div class="action-icon">📊</div>
              <div class="action-title">Summarize</div>
              <div class="action-description">Extract key points</div>
            </div>

            <div class="action-card">
              <div class="action-icon">🌍</div>
              <div class="action-title">Translate</div>
              <div class="action-description">Multi-language support</div>
            </div>
          </div>
        </section>

        <section class="stats-section">
          <div class="stat-card">
            <div class="stat-label">Summarizer API</div>
            <div class="stat-value">❌</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Rewriter API</div>
            <div class="stat-value">❌</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Translator API</div>
            <div class="stat-value">❌</div>
          </div>
        </section>

        <footer>
          <button class="secondary-button">⚙️ Settings</button>
          <p class="footer-text">Built for Chrome AI Challenge 2025</p>
        </footer>
      </div>
    </body>
    </html>
  `);

  await popupPage.screenshot({
    path: path.join(screenshotsDir, '3-popup-mockup.png'),
    fullPage: true
  });
  console.log('✅ Regenerated: 3-popup-mockup.png (FIXED - full popup visible)\n');
  await popupPage.close();

  // 2. Regenerate Context Menu (ENHANCED CONTRAST)
  console.log('📸 Regenerating 5-context-menu.png (ENHANCED)...');

  const contextPage = await context.newPage();
  await contextPage.setViewportSize({ width: 1000, height: 700 });
  await contextPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          margin: 0;
          padding: 40px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #f5f5f5;
        }
        .page-content {
          max-width: 700px;
          margin: 0 auto;
          background: white;
          padding: 40px;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          position: relative;
        }
        .page-content h1 {
          color: #333;
          margin-bottom: 20px;
        }
        .page-content p {
          color: #555;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .selected-text {
          background: #4da6ff;
          color: white;
          padding: 2px 4px;
          border-radius: 2px;
        }
        .context-menu {
          position: absolute;
          top: 180px;
          left: 400px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.25);
          border: 1px solid #d0d0d0;
          min-width: 260px;
          overflow: hidden;
          animation: fadeIn 0.2s ease-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .menu-item {
          padding: 14px 18px;
          display: flex;
          align-items: center;
          gap: 14px;
          cursor: pointer;
          transition: background 0.15s;
          border-bottom: 1px solid #f0f0f0;
        }
        .menu-item:hover {
          background: linear-gradient(135deg, #e8f0ff 0%, #d5e5ff 100%);
        }
        .menu-item:last-child {
          border-bottom: none;
        }
        .menu-icon {
          font-size: 24px;
          filter: drop-shadow(0 1px 2px rgba(0,0,0,0.1));
        }
        .menu-text {
          flex: 1;
        }
        .menu-title {
          font-weight: 600;
          color: #222;
          font-size: 14px;
          margin-bottom: 2px;
        }
        .menu-subtitle {
          font-size: 11px;
          color: #666;
        }
        .readflow-brand {
          padding: 10px 18px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-size: 13px;
          font-weight: 600;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 8px;
        }
      </style>
    </head>
    <body>
      <div class="page-content">
        <h1>Understanding Complex Topics</h1>
        <p>When reading <span class="selected-text">complex scientific literature, it can be challenging to extract the key information and understand the underlying concepts without proper context and background knowledge.</span></p>
        <p>That's where AI-powered reading assistants come in handy. They can help simplify dense text, summarize long articles, and translate content into multiple languages.</p>

        <div class="context-menu">
          <div class="readflow-brand">
            <span>📖</span>
            <span>ReadFlow</span>
          </div>

          <div class="menu-item">
            <div class="menu-icon">📝</div>
            <div class="menu-text">
              <div class="menu-title">Simplify with ReadFlow</div>
              <div class="menu-subtitle">Rewrite in simpler language</div>
            </div>
          </div>

          <div class="menu-item">
            <div class="menu-icon">📊</div>
            <div class="menu-text">
              <div class="menu-title">Summarize with ReadFlow</div>
              <div class="menu-subtitle">Extract key points</div>
            </div>
          </div>

          <div class="menu-item">
            <div class="menu-icon">🌍</div>
            <div class="menu-text">
              <div class="menu-title">Translate with ReadFlow</div>
              <div class="menu-subtitle">Multi-language translation</div>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);

  await contextPage.screenshot({
    path: path.join(screenshotsDir, '5-context-menu.png'),
    fullPage: false
  });
  console.log('✅ Regenerated: 5-context-menu.png (ENHANCED - better contrast)\n');
  await contextPage.close();

  await browser.close();

  console.log('═══════════════════════════════════════════════════════');
  console.log('  SCREENSHOT REGENERATION COMPLETE');
  console.log('═══════════════════════════════════════════════════════');
  console.log('  Fixed Issues:');
  console.log('    ✅ Popup mockup - Now shows full interface');
  console.log('    ✅ Context menu - Enhanced contrast and visibility');
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('🎉 All screenshots ready for Devpost submission!');
}

regenerateScreenshots().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});
