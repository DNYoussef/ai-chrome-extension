/**
 * ReadFlow Content Script
 * Injects AI reading assistance UI into web pages
 */

console.log('🎨 ReadFlow content script loaded');

/**
 * Listen for messages from service worker
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'SHOW_RESULT':
      showResult(message.payload);
      sendResponse({ success: true });
      break;

    case 'SHOW_ERROR':
      showError(message.payload.error);
      sendResponse({ success: true });
      break;

    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }
});

/**
 * Show AI result in modal overlay
 */
function showResult(payload) {
  const { title, original, result, metadata } = payload;

  // Remove existing modal
  removeModal();

  // Create modal
  const modal = createModal();

  // Modal header
  const header = document.createElement('div');
  header.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #e0e4e8;
  `;

  const titleEl = document.createElement('h2');
  titleEl.textContent = title;
  titleEl.style.cssText = `
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #667eea;
  `;

  const closeBtn = document.createElement('button');
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = `
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #999;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
  `;
  closeBtn.addEventListener('click', removeModal);

  header.appendChild(titleEl);
  header.appendChild(closeBtn);

  // Result content
  const content = document.createElement('div');
  content.style.cssText = `
    max-height: 400px;
    overflow-y: auto;
  `;

  // Original text section
  const originalSection = document.createElement('div');
  originalSection.style.cssText = `
    margin-bottom: 20px;
    padding: 12px;
    background: #f8f9fa;
    border-radius: 6px;
  `;

  const originalLabel = document.createElement('div');
  originalLabel.textContent = 'Original:';
  originalLabel.style.cssText = `
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: #999;
    margin-bottom: 8px;
  `;

  const originalText = document.createElement('div');
  originalText.textContent = original;
  originalText.style.cssText = `
    font-size: 14px;
    line-height: 1.6;
    color: #666;
  `;

  originalSection.appendChild(originalLabel);
  originalSection.appendChild(originalText);

  // Result section
  const resultSection = document.createElement('div');
  resultSection.style.cssText = `
    padding: 16px;
    background: linear-gradient(135deg, #667eea10 0%, #764ba210 100%);
    border-left: 4px solid #667eea;
    border-radius: 6px;
  `;

  const resultLabel = document.createElement('div');
  resultLabel.textContent = 'Result:';
  resultLabel.style.cssText = `
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: #667eea;
    margin-bottom: 8px;
  `;

  const resultText = document.createElement('div');
  resultText.textContent = result;
  resultText.style.cssText = `
    font-size: 16px;
    line-height: 1.8;
    color: #333;
    font-weight: 500;
  `;

  resultSection.appendChild(resultLabel);
  resultSection.appendChild(resultText);

  content.appendChild(originalSection);
  content.appendChild(resultSection);

  // Metadata
  if (metadata) {
    const metadataEl = document.createElement('div');
    metadataEl.style.cssText = `
      margin-top: 16px;
      padding-top: 12px;
      border-top: 1px solid #e0e4e8;
      font-size: 12px;
      color: #999;
      display: flex;
      gap: 16px;
    `;

    for (const [key, value] of Object.entries(metadata)) {
      const item = document.createElement('span');
      item.textContent = `${key}: ${value}`;
      metadataEl.appendChild(item);
    }

    content.appendChild(metadataEl);
  }

  // Copy button
  const copyBtn = document.createElement('button');
  copyBtn.textContent = '📋 Copy Result';
  copyBtn.style.cssText = `
    margin-top: 16px;
    padding: 10px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    width: 100%;
  `;
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(result);
    copyBtn.textContent = '✅ Copied!';
    setTimeout(() => {
      copyBtn.textContent = '📋 Copy Result';
    }, 2000);
  });

  modal.appendChild(header);
  modal.appendChild(content);
  modal.appendChild(copyBtn);

  // Add to page
  const overlay = createOverlay();
  document.body.appendChild(overlay);
  overlay.appendChild(modal);
}

/**
 * Show error message
 */
function showError(message) {
  // Remove existing modal
  removeModal();

  const modal = createModal();

  modal.innerHTML = `
    <div style="text-align: center; padding: 20px;">
      <div style="font-size: 48px; margin-bottom: 16px;">❌</div>
      <h2 style="color: #f44336; margin: 0 0 12px 0;">Error</h2>
      <p style="color: #666; font-size: 14px;">${message}</p>
      <button id="error-close-btn" style="
        margin-top: 20px;
        padding: 10px 24px;
        background: #f44336;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      ">Close</button>
    </div>
  `;

  const overlay = createOverlay();
  document.body.appendChild(overlay);
  overlay.appendChild(modal);

  document.getElementById('error-close-btn').addEventListener('click', removeModal);
}

/**
 * Create modal element
 */
function createModal() {
  const modal = document.createElement('div');
  modal.id = 'readflow-modal';
  modal.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    padding: 24px;
    border-radius: 12px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    z-index: 10001;
    max-width: 600px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  `;

  return modal;
}

/**
 * Create overlay element
 */
function createOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'readflow-overlay';
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    z-index: 10000;
    backdrop-filter: blur(4px);
  `;

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      removeModal();
    }
  });

  return overlay;
}

/**
 * Remove modal and overlay
 */
function removeModal() {
  const overlay = document.getElementById('readflow-overlay');
  if (overlay) {
    overlay.remove();
  }
}

console.log('✅ ReadFlow content script ready');
