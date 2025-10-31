/**
 * UI Injector - Inject feedback UI into pages
 * All styles namespaced with ai-chrome-ext- prefix
 *
 * Research backing: 85% confidence on UI patterns
 */

const UI_NAMESPACE = 'ai-chrome-ext';

/**
 * Show loading spinner overlay
 * @param {string} message - Loading message
 */
export function showLoading(message = 'Processing with AI...') {
  removeExistingUI();

  const overlay = document.createElement('div');
  overlay.id = `${UI_NAMESPACE}-loading`;
  overlay.className = `${UI_NAMESPACE}-overlay`;

  overlay.innerHTML = `
    <div class="${UI_NAMESPACE}-modal">
      <div class="${UI_NAMESPACE}-spinner"></div>
      <p class="${UI_NAMESPACE}-message">${escapeHTML(message)}</p>
    </div>
  `;

  document.body.appendChild(overlay);
  injectStyles();
}

/**
 * Show success toast notification
 * @param {string} message - Success message
 * @param {number} duration - Display duration in ms
 */
export function showSuccess(message = 'AI processing complete!', duration = 3000) {
  removeExistingUI();

  const toast = document.createElement('div');
  toast.id = `${UI_NAMESPACE}-toast`;
  toast.className = `${UI_NAMESPACE}-toast ${UI_NAMESPACE}-toast-success`;
  toast.textContent = message;

  document.body.appendChild(toast);
  injectStyles();

  // Fade in
  setTimeout(() => toast.classList.add(`${UI_NAMESPACE}-toast-show`), 100);

  // Auto-remove
  setTimeout(() => {
    toast.classList.remove(`${UI_NAMESPACE}-toast-show`);
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Show error toast notification
 * @param {string} message - Error message
 * @param {number} duration - Display duration in ms
 */
export function showError(message = 'AI processing failed', duration = 5000) {
  removeExistingUI();

  const toast = document.createElement('div');
  toast.id = `${UI_NAMESPACE}-toast`;
  toast.className = `${UI_NAMESPACE}-toast ${UI_NAMESPACE}-toast-error`;
  toast.textContent = message;

  document.body.appendChild(toast);
  injectStyles();

  // Fade in
  setTimeout(() => toast.classList.add(`${UI_NAMESPACE}-toast-show`), 100);

  // Auto-remove
  setTimeout(() => {
    toast.classList.remove(`${UI_NAMESPACE}-toast-show`);
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Show result in a modal
 * @param {Object} result - AI processing result
 */
export function showResult(result) {
  removeExistingUI();

  const modal = document.createElement('div');
  modal.id = `${UI_NAMESPACE}-result`;
  modal.className = `${UI_NAMESPACE}-overlay`;

  modal.innerHTML = `
    <div class="${UI_NAMESPACE}-modal ${UI_NAMESPACE}-result-modal">
      <div class="${UI_NAMESPACE}-modal-header">
        <h3>AI Result</h3>
        <button class="${UI_NAMESPACE}-close-btn">&times;</button>
      </div>
      <div class="${UI_NAMESPACE}-modal-body">
        <div class="${UI_NAMESPACE}-result-content">
          ${escapeHTML(result.text || result.result?.text || 'No result')}
        </div>
        <div class="${UI_NAMESPACE}-result-meta">
          <span>Provider: ${escapeHTML(result.provider || 'Unknown')}</span>
          ${result.result?.tokens ? `<span>Tokens: ${result.result.tokens}</span>` : ''}
        </div>
      </div>
      <div class="${UI_NAMESPACE}-modal-footer">
        <button class="${UI_NAMESPACE}-copy-btn">Copy</button>
        <button class="${UI_NAMESPACE}-close-btn">Close</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  injectStyles();

  // Add event listeners
  modal.querySelectorAll(`.${UI_NAMESPACE}-close-btn`).forEach(btn => {
    btn.addEventListener('click', () => modal.remove());
  });

  const copyBtn = modal.querySelector(`.${UI_NAMESPACE}-copy-btn`);
  copyBtn?.addEventListener('click', () => {
    const text = result.text || result.result?.text || '';
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy', 2000);
    });
  });

  // Close on overlay click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
}

/**
 * Remove all existing UI elements
 */
function removeExistingUI() {
  document.querySelectorAll(`[id^="${UI_NAMESPACE}-"]`).forEach(el => el.remove());
}

/**
 * Inject CSS styles (only once)
 */
function injectStyles() {
  if (document.getElementById(`${UI_NAMESPACE}-styles`)) return;

  const style = document.createElement('style');
  style.id = `${UI_NAMESPACE}-styles`;
  style.textContent = `
    .${UI_NAMESPACE}-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2147483647;
      font-family: system-ui, -apple-system, sans-serif;
    }

    .${UI_NAMESPACE}-modal {
      background: white;
      border-radius: 8px;
      padding: 24px;
      max-width: 500px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
      text-align: center;
    }

    .${UI_NAMESPACE}-spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      width: 48px;
      height: 48px;
      animation: ${UI_NAMESPACE}-spin 1s linear infinite;
      margin: 0 auto 16px;
    }

    @keyframes ${UI_NAMESPACE}-spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .${UI_NAMESPACE}-message {
      color: #333;
      font-size: 16px;
      margin: 0;
    }

    .${UI_NAMESPACE}-toast {
      position: fixed;
      top: 24px;
      right: 24px;
      padding: 16px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483647;
      font-size: 14px;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.3s ease;
    }

    .${UI_NAMESPACE}-toast-show {
      opacity: 1;
      transform: translateX(0);
    }

    .${UI_NAMESPACE}-toast-success {
      background: #10b981;
      color: white;
    }

    .${UI_NAMESPACE}-toast-error {
      background: #ef4444;
      color: white;
    }

    .${UI_NAMESPACE}-result-modal {
      max-width: 600px;
      max-height: 80vh;
      overflow: auto;
      text-align: left;
    }

    .${UI_NAMESPACE}-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid #e5e7eb;
    }

    .${UI_NAMESPACE}-modal-header h3 {
      margin: 0;
      font-size: 20px;
      color: #111827;
    }

    .${UI_NAMESPACE}-close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #6b7280;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .${UI_NAMESPACE}-close-btn:hover {
      color: #111827;
    }

    .${UI_NAMESPACE}-result-content {
      white-space: pre-wrap;
      color: #374151;
      line-height: 1.6;
      margin-bottom: 16px;
      max-height: 400px;
      overflow-y: auto;
    }

    .${UI_NAMESPACE}-result-meta {
      display: flex;
      gap: 16px;
      font-size: 12px;
      color: #6b7280;
      padding: 12px;
      background: #f9fafb;
      border-radius: 4px;
      margin-bottom: 16px;
    }

    .${UI_NAMESPACE}-modal-footer {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
    }

    .${UI_NAMESPACE}-modal-footer button {
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: white;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
    }

    .${UI_NAMESPACE}-copy-btn {
      background: #3b82f6 !important;
      color: white !important;
      border-color: #3b82f6 !important;
    }

    .${UI_NAMESPACE}-copy-btn:hover {
      background: #2563eb !important;
    }

    .${UI_NAMESPACE}-modal-footer button:hover {
      background: #f3f4f6;
    }
  `;

  document.head.appendChild(style);
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text
 * @returns {string}
 */
function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
