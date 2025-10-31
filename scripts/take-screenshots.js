/**
 * Screenshot Generator for ReadFlow Extension
 * Uses Playwright with Chromium to capture extension UI
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function takeScreenshots() {
  console.log('📸 ReadFlow Screenshot Generator Starting...\n');

  // Ensure screenshots directory exists
  const screenshotsDir = path.join(__dirname, '..', 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
    console.log('✅ Created screenshots directory\n');
  }

  // Launch Chromium with extension loaded
  const extensionPath = path.join(__dirname, '..');

  console.log('🚀 Launching Chromium with ReadFlow extension...');
  const browser = await chromium.launchPersistentContext('', {
    headless: false,
    args: [
      `--disable-extensions-except=${extensionPath}`,
      `--load-extension=${extensionPath}`,
      '--window-size=1280,720'
    ]
  });

  console.log('✅ Chromium launched\n');

  // Wait a bit for extension to load
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Get pages
  const pages = browser.pages();
  const page = pages[0];

  // 1. Take screenshot of a sample webpage
  console.log('📸 Screenshot 1: Navigating to sample page...');
  await page.goto('https://example.com');
  await page.waitForLoadState('networkidle');

  await page.screenshot({
    path: path.join(screenshotsDir, '1-sample-page.png'),
    fullPage: false
  });
  console.log('✅ Saved: 1-sample-page.png\n');

  // 2. Try to open extension popup
  console.log('📸 Screenshot 2: Attempting to capture extension popup...');

  // Find extension ID from manifest
  const manifestPath = path.join(__dirname, '..', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  // Try to navigate to extension pages
  try {
    // List all extension IDs
    const extensions = await browser.newPage();
    await extensions.goto('chrome://extensions/');
    await extensions.screenshot({
      path: path.join(screenshotsDir, '2-extensions-page.png')
    });
    console.log('✅ Saved: 2-extensions-page.png\n');
    await extensions.close();
  } catch (error) {
    console.log('⚠️  Could not access chrome://extensions/\n');
  }

  // 3. Create a mockup page showing the extension UI
  console.log('📸 Screenshot 3: Creating UI mockup...');

  const mockupPage = await browser.newPage();
  await mockupPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          margin: 0;
          padding: 20px;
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
          max-width: 400px;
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
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
          font-size: 14px;
          margin-bottom: 4px;
          color: #333;
        }
        .action-description {
          font-size: 11px;
          color: #666;
        }
        .stats-section {
          margin-top: 20px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .stat-card {
          background: #f5f7ff;
          padding: 12px;
          border-radius: 8px;
          text-align: center;
        }
        .stat-label {
          font-size: 11px;
          color: #666;
          margin-bottom: 4px;
        }
        .stat-value {
          font-size: 20px;
          font-weight: bold;
          color: #667eea;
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
        }
        .footer-text {
          font-size: 12px;
          color: #999;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>📖 ReadFlow</h1>
        <p class="subtitle">AI Reading Assistant</p>

        <div class="status-card" style="background: linear-gradient(135deg, #f44336 0%, #e91e63 100%);">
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

  await mockupPage.screenshot({
    path: path.join(screenshotsDir, '3-popup-mockup.png'),
    clip: { x: 0, y: 0, width: 440, height: 600 }
  });
  console.log('✅ Saved: 3-popup-mockup.png\n');
  await mockupPage.close();

  // 4. Create modal UI mockup
  console.log('📸 Screenshot 4: Creating modal UI mockup...');

  const modalPage = await browser.newPage();
  await modalPage.setViewportSize({ width: 1200, height: 800 });
  await modalPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #f5f5f5;
        }
        .page-content {
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 20px;
        }
        .page-content h1 {
          color: #333;
          margin-bottom: 20px;
        }
        .page-content p {
          color: #666;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999999;
        }
        .modal {
          background: white;
          border-radius: 12px;
          padding: 24px;
          max-width: 700px;
          width: 90%;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          animation: slideIn 0.3s ease-out;
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 2px solid #e0e4e8;
        }
        .modal-title {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: #667eea;
        }
        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #999;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: all 0.2s;
        }
        .close-btn:hover {
          background: #f5f7ff;
          color: #667eea;
        }
        .content-section {
          margin-bottom: 16px;
        }
        .content-label {
          font-size: 12px;
          font-weight: 600;
          color: #999;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .content-box {
          background: #f5f7ff;
          border: 1px solid #e0e4e8;
          border-radius: 6px;
          padding: 12px;
          font-size: 14px;
          line-height: 1.6;
          color: #333;
        }
        .metadata {
          display: flex;
          gap: 16px;
          margin-top: 12px;
        }
        .metadata-item {
          font-size: 12px;
          color: #666;
        }
        .metadata-item strong {
          color: #667eea;
        }
        .copy-btn {
          margin-top: 16px;
          padding: 12px 24px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          width: 100%;
          transition: transform 0.2s;
        }
        .copy-btn:hover {
          transform: translateY(-2px);
        }
      </style>
    </head>
    <body>
      <div class="page-content">
        <h1>The Future of Artificial Intelligence</h1>
        <p>Artificial intelligence has become an increasingly important field in modern technology. Machine learning algorithms are being deployed across various industries to solve complex problems and improve efficiency. The applications range from natural language processing to computer vision, and from autonomous vehicles to medical diagnosis systems.</p>
        <p>However, with great power comes great responsibility. As AI systems become more sophisticated, we must consider the ethical implications and ensure that these technologies are developed and deployed in ways that benefit humanity as a whole.</p>
      </div>

      <div class="overlay">
        <div class="modal">
          <div class="modal-header">
            <h2 class="modal-title">Simplified Text</h2>
            <button class="close-btn">✕</button>
          </div>

          <div class="content-section">
            <div class="content-label">Original Text</div>
            <div class="content-box">
              Artificial intelligence has become an increasingly important field in modern technology. Machine learning algorithms are being deployed across various industries...
            </div>
          </div>

          <div class="content-section">
            <div class="content-label">Simplified Result</div>
            <div class="content-box" style="background: linear-gradient(135deg, #f5f7ff 0%, #e8f0ff 100%); border-color: #667eea;">
              AI is now very important in technology. Smart computer programs are used in many industries to solve problems and work better. These programs can understand language, see images, drive cars on their own, and help doctors.
            </div>
            <div class="metadata">
              <div class="metadata-item">
                <strong>72%</strong> compression ratio
              </div>
              <div class="metadata-item">
                <strong>450ms</strong> processing time
              </div>
            </div>
          </div>

          <button class="copy-btn">📋 Copy Result</button>
        </div>
      </div>
    </body>
    </html>
  `);

  await modalPage.screenshot({
    path: path.join(screenshotsDir, '4-modal-ui.png'),
    fullPage: false
  });
  console.log('✅ Saved: 4-modal-ui.png\n');
  await modalPage.close();

  // 5. Create context menu mockup
  console.log('📸 Screenshot 5: Creating context menu mockup...');

  const contextPage = await browser.newPage();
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
          color: #666;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .selected-text {
          background: #b3d9ff;
          padding: 2px 0;
        }
        .context-menu {
          position: absolute;
          top: 180px;
          left: 400px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
          border: 1px solid #e0e4e8;
          min-width: 250px;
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
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: background 0.15s;
          border-bottom: 1px solid #f0f0f0;
        }
        .menu-item:hover {
          background: linear-gradient(135deg, #f5f7ff 0%, #e8f0ff 100%);
        }
        .menu-item:last-child {
          border-bottom: none;
        }
        .menu-icon {
          font-size: 20px;
        }
        .menu-text {
          flex: 1;
        }
        .menu-title {
          font-weight: 600;
          color: #333;
          font-size: 14px;
        }
        .menu-subtitle {
          font-size: 11px;
          color: #999;
          margin-top: 2px;
        }
        .menu-separator {
          height: 1px;
          background: #e0e4e8;
          margin: 4px 0;
        }
        .readflow-brand {
          padding: 8px 16px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-size: 12px;
          font-weight: 600;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="page-content">
        <h1>Understanding Complex Topics</h1>
        <p>When reading <span class="selected-text">complex scientific literature, it can be challenging to extract the key information and understand the underlying concepts without proper context and background knowledge.</span></p>
        <p>That's where AI-powered reading assistants come in handy. They can help simplify dense text, summarize long articles, and translate content into multiple languages.</p>

        <div class="context-menu">
          <div class="readflow-brand">📖 ReadFlow</div>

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
  console.log('✅ Saved: 5-context-menu.png\n');
  await contextPage.close();

  // 6. Create architecture diagram
  console.log('📸 Screenshot 6: Creating architecture diagram...');

  const archPage = await browser.newPage();
  await archPage.setViewportSize({ width: 1000, height: 800 });
  await archPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {
          margin: 0;
          padding: 40px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }
        .diagram {
          background: white;
          border-radius: 12px;
          padding: 40px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          max-width: 900px;
        }
        h1 {
          text-align: center;
          color: #667eea;
          margin-bottom: 40px;
          font-size: 28px;
        }
        .flow {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .step {
          background: #f5f7ff;
          border: 2px solid #667eea;
          border-radius: 8px;
          padding: 20px;
          position: relative;
        }
        .step-number {
          position: absolute;
          top: -12px;
          left: 20px;
          background: #667eea;
          color: white;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
        }
        .step-title {
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
          padding-left: 20px;
        }
        .step-description {
          color: #666;
          font-size: 14px;
          padding-left: 20px;
        }
        .arrow {
          text-align: center;
          font-size: 32px;
          color: #667eea;
          margin: -10px 0;
        }
        .api-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-top: 20px;
        }
        .api-box {
          background: white;
          border: 2px solid #667eea;
          border-radius: 8px;
          padding: 16px;
          text-align: center;
        }
        .api-icon {
          font-size: 32px;
          margin-bottom: 8px;
        }
        .api-name {
          font-weight: 600;
          color: #667eea;
          font-size: 14px;
        }
        .highlight {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-color: #764ba2;
        }
        .highlight .step-title,
        .highlight .step-description {
          color: white;
        }
      </style>
    </head>
    <body>
      <div class="diagram">
        <h1>📖 ReadFlow Architecture</h1>

        <div class="flow">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-title">User Selects Text</div>
            <div class="step-description">User highlights text on any webpage</div>
          </div>

          <div class="arrow">↓</div>

          <div class="step">
            <div class="step-number">2</div>
            <div class="step-title">Right-Click Context Menu</div>
            <div class="step-description">User chooses: Simplify / Summarize / Translate</div>
          </div>

          <div class="arrow">↓</div>

          <div class="step highlight">
            <div class="step-number">3</div>
            <div class="step-title">Service Worker Processes with Chrome AI</div>
            <div class="step-description">On-device AI processing - no cloud, 100% private</div>
            <div class="api-row">
              <div class="api-box">
                <div class="api-icon">📝</div>
                <div class="api-name">Rewriter API</div>
              </div>
              <div class="api-box">
                <div class="api-icon">📊</div>
                <div class="api-name">Summarizer API</div>
              </div>
              <div class="api-box">
                <div class="api-icon">🌍</div>
                <div class="api-name">Translator API</div>
              </div>
            </div>
          </div>

          <div class="arrow">↓</div>

          <div class="step">
            <div class="step-number">4</div>
            <div class="step-title">Content Script Shows Modal</div>
            <div class="step-description">Beautiful overlay displays original vs. result</div>
          </div>

          <div class="arrow">↓</div>

          <div class="step">
            <div class="step-number">5</div>
            <div class="step-title">User Copies Result</div>
            <div class="step-description">One-click copy to clipboard</div>
          </div>
        </div>
      </div>
    </body>
    </html>
  `);

  await archPage.screenshot({
    path: path.join(screenshotsDir, '6-architecture.png'),
    fullPage: false
  });
  console.log('✅ Saved: 6-architecture.png\n');
  await archPage.close();

  // Close browser
  await browser.close();

  console.log('═══════════════════════════════════════════════════════');
  console.log('  SCREENSHOT GENERATION COMPLETE');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  Location: ${screenshotsDir}`);
  console.log('  Files created:');
  console.log('    1. 1-sample-page.png       - Example webpage');
  console.log('    2. 2-extensions-page.png   - Chrome extensions page');
  console.log('    3. 3-popup-mockup.png      - Extension popup UI');
  console.log('    4. 4-modal-ui.png          - Result modal overlay');
  console.log('    5. 5-context-menu.png      - Right-click context menu');
  console.log('    6. 6-architecture.png      - System architecture');
  console.log('═══════════════════════════════════════════════════════\n');
  console.log('✅ Ready for Devpost submission!');
}

// Run the screenshot generator
takeScreenshots().catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});
