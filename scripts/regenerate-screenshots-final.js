/**
 * Final Screenshot Regeneration - Modal UI & Context Menu
 * Enhanced versions of screenshots #4 and #5 for Devpost submission
 */

const { chromium } = require('playwright');
const path = require('path');

async function regenerateScreenshots() {
  console.log('🔄 Regenerating Screenshots #4 and #5...\n');

  const screenshotsDir = path.join(__dirname, '..', 'screenshots');

  // Launch browser
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 }
  });

  // 1. Regenerate Modal UI (Screenshot #4)
  console.log('📸 Regenerating 4-modal-ui.png (ENHANCED)...');

  const modalPage = await context.newPage();
  await modalPage.setViewportSize({ width: 1200, height: 900 });
  await modalPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        .page-background {
          width: 100%;
          height: 100%;
          background: white;
          padding: 60px;
          position: relative;
        }
        .page-content {
          max-width: 800px;
          margin: 0 auto;
        }
        .page-content h1 {
          font-size: 32px;
          color: #333;
          margin-bottom: 24px;
        }
        .page-content p {
          font-size: 16px;
          line-height: 1.8;
          color: #555;
          margin-bottom: 20px;
        }
        .selected-text {
          background: #4da6ff;
          color: white;
          padding: 2px 4px;
          border-radius: 2px;
          font-weight: 500;
        }

        /* Modal Overlay */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        /* Modal Container */
        .modal {
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          max-width: 900px;
          width: 90%;
          max-height: 85vh;
          overflow: hidden;
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        /* Modal Header */
        .modal-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 24px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .modal-title {
          display: flex;
          align-items: center;
          gap: 12px;
          color: white;
          font-size: 24px;
          font-weight: 600;
        }
        .modal-icon {
          font-size: 28px;
        }
        .close-button {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 8px;
          color: white;
          font-size: 24px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .close-button:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.05);
        }

        /* Modal Body */
        .modal-body {
          padding: 32px;
          max-height: calc(85vh - 180px);
          overflow-y: auto;
        }

        /* Comparison Grid */
        .comparison-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }
        .comparison-section {
          background: #f8f9fa;
          border-radius: 12px;
          padding: 20px;
          border: 2px solid #e0e4e8;
        }
        .comparison-section.result {
          background: linear-gradient(135deg, #f0f4ff 0%, #e8f0ff 100%);
          border-color: #667eea;
        }
        .section-label {
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #667eea;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .section-label.original {
          color: #666;
        }
        .section-text {
          font-size: 15px;
          line-height: 1.7;
          color: #333;
          word-wrap: break-word;
        }

        /* Metadata */
        .metadata {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        .metadata-card {
          background: #f8f9fa;
          border-radius: 10px;
          padding: 16px;
          text-align: center;
          border: 1px solid #e0e4e8;
        }
        .metadata-label {
          font-size: 11px;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          font-weight: 600;
        }
        .metadata-value {
          font-size: 20px;
          font-weight: 700;
          color: #667eea;
        }

        /* Action Button */
        .action-button {
          width: 100%;
          padding: 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }
        .action-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }
        .button-icon {
          font-size: 20px;
        }
      </style>
    </head>
    <body>
      <div class="page-background">
        <div class="page-content">
          <h1>Understanding Complex Scientific Literature</h1>
          <p>Researchers often face challenges when trying to digest <span class="selected-text">complex scientific papers filled with technical jargon, convoluted sentence structures, and domain-specific terminology that can obscure the fundamental concepts being discussed</span>.</p>
          <p>By leveraging AI-powered reading assistants, these dense texts can be transformed into more accessible formats without losing the essential meaning, making knowledge more democratically available to broader audiences.</p>
        </div>

        <div class="modal-overlay">
          <div class="modal">
            <div class="modal-header">
              <div class="modal-title">
                <span class="modal-icon">📝</span>
                <span>Simplified with ReadFlow</span>
              </div>
              <button class="close-button">✕</button>
            </div>

            <div class="modal-body">
              <div class="comparison-grid">
                <div class="comparison-section original">
                  <div class="section-label original">
                    <span>📄</span>
                    <span>Original Text</span>
                  </div>
                  <div class="section-text">
                    Complex scientific papers filled with technical jargon, convoluted sentence structures, and domain-specific terminology that can obscure the fundamental concepts being discussed.
                  </div>
                </div>

                <div class="comparison-section result">
                  <div class="section-label">
                    <span>✨</span>
                    <span>Simplified Result</span>
                  </div>
                  <div class="section-text">
                    Scientific papers use complicated words and confusing sentences that make it hard to understand the main ideas.
                  </div>
                </div>
              </div>

              <div class="metadata">
                <div class="metadata-card">
                  <div class="metadata-label">Compression</div>
                  <div class="metadata-value">51.2%</div>
                </div>
                <div class="metadata-card">
                  <div class="metadata-label">Processing Time</div>
                  <div class="metadata-value">847ms</div>
                </div>
                <div class="metadata-card">
                  <div class="metadata-label">Readability</div>
                  <div class="metadata-value">+78%</div>
                </div>
              </div>

              <button class="action-button">
                <span class="button-icon">📋</span>
                <span>Copy Simplified Text</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);

  await modalPage.screenshot({
    path: path.join(screenshotsDir, '4-modal-ui.png'),
    fullPage: false
  });
  console.log('✅ Regenerated: 4-modal-ui.png (ENHANCED - professional modal design)\n');
  await modalPage.close();

  // 2. Regenerate Context Menu (Screenshot #5 - FURTHER ENHANCED)
  console.log('📸 Regenerating 5-context-menu.png (MAXIMUM CONTRAST)...');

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
          color: #222;
          margin-bottom: 20px;
          font-size: 28px;
        }
        .page-content p {
          color: #444;
          line-height: 1.7;
          margin-bottom: 16px;
          font-size: 16px;
        }
        .selected-text {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 3px 6px;
          border-radius: 3px;
          font-weight: 500;
          box-shadow: 0 2px 6px rgba(102, 126, 234, 0.3);
        }

        /* Context Menu */
        .context-menu {
          position: absolute;
          top: 180px;
          left: 420px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 12px 48px rgba(0, 0, 0, 0.35);
          border: 2px solid #c0c4cc;
          min-width: 280px;
          overflow: hidden;
          animation: fadeIn 0.2s ease-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(-10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Brand Header */
        .readflow-brand {
          padding: 14px 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-size: 14px;
          font-weight: 700;
          text-align: left;
          display: flex;
          align-items: center;
          gap: 10px;
          box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
        }
        .brand-icon {
          font-size: 20px;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
        }

        /* Menu Items */
        .menu-item {
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          transition: all 0.15s;
          border-bottom: 1px solid #e8eaed;
          background: white;
        }
        .menu-item:hover {
          background: linear-gradient(135deg, #e8f0ff 0%, #dbe7ff 100%);
          border-left: 4px solid #667eea;
          padding-left: 16px;
        }
        .menu-item:last-child {
          border-bottom: none;
        }
        .menu-item:active {
          background: #d5e5ff;
        }

        /* Menu Icons */
        .menu-icon {
          font-size: 26px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.15));
        }

        /* Menu Text */
        .menu-text {
          flex: 1;
        }
        .menu-title {
          font-weight: 700;
          color: #1a1a1a;
          font-size: 15px;
          margin-bottom: 3px;
          letter-spacing: -0.2px;
        }
        .menu-subtitle {
          font-size: 12px;
          color: #5f6368;
          font-weight: 500;
        }

        /* Visual Polish */
        .menu-item::after {
          content: '›';
          font-size: 20px;
          color: #999;
          opacity: 0;
          transition: opacity 0.15s;
        }
        .menu-item:hover::after {
          opacity: 1;
        }
      </style>
    </head>
    <body>
      <div class="page-content">
        <h1>Understanding Complex Topics</h1>
        <p>When reading <span class="selected-text">complex scientific literature, it can be challenging to extract the key information and understand the underlying concepts without proper context and background knowledge</span>.</p>
        <p>That's where AI-powered reading assistants come in handy. They can help simplify dense text, summarize long articles, and translate content into multiple languages.</p>

        <div class="context-menu">
          <div class="readflow-brand">
            <span class="brand-icon">📖</span>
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
  console.log('✅ Regenerated: 5-context-menu.png (MAXIMUM CONTRAST - professional design)\n');
  await contextPage.close();

  await browser.close();

  console.log('═══════════════════════════════════════════════════════');
  console.log('  FINAL SCREENSHOT REGENERATION COMPLETE');
  console.log('═══════════════════════════════════════════════════════');
  console.log('  Enhanced Screenshots:');
  console.log('    ✅ 4-modal-ui.png - Professional modal with comparison view');
  console.log('    ✅ 5-context-menu.png - Maximum contrast context menu');
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('🎉 All screenshots optimized for Devpost submission!');
}

regenerateScreenshots().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});
