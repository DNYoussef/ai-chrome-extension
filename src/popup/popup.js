/**
 * Popup UI Logic
 * Handles user interactions in the extension popup
 */

document.addEventListener('DOMContentLoaded', () => {
  const inputText = document.getElementById('input-text');
  const processBtn = document.getElementById('process-btn');
  const resultContainer = document.getElementById('result-container');
  const resultDiv = document.getElementById('result');
  const statusDiv = document.getElementById('status');

  // Load saved state if any
  loadSavedState();

  // Process button click handler
  processBtn.addEventListener('click', async () => {
    const text = inputText.value.trim();

    if (!text) {
      showError('Please enter some text to process');
      return;
    }

    await processText(text);
  });

  // Enter key to submit
  inputText.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      processBtn.click();
    }
  });
});

/**
 * Process text using AI
 */
async function processText(text) {
  const processBtn = document.getElementById('process-btn');
  const resultContainer = document.getElementById('result-container');
  const resultDiv = document.getElementById('result');
  const statusDiv = document.getElementById('status');

  try {
    // Update UI
    processBtn.disabled = true;
    processBtn.textContent = 'Processing...';
    resultContainer.style.display = 'none';

    // Send message to background script
    const response = await chrome.runtime.sendMessage({
      type: 'AI_PROCESS',
      data: { text }
    });

    if (response.error) {
      throw new Error(response.error);
    }

    // Display result
    resultDiv.textContent = JSON.stringify(response.result, null, 2);
    statusDiv.textContent = `Processed at ${new Date().toLocaleTimeString()}`;
    resultContainer.style.display = 'block';

    // Save state
    saveState(text, response.result);

  } catch (error) {
    showError(error.message);
  } finally {
    processBtn.disabled = false;
    processBtn.textContent = 'Process with AI';
  }
}

/**
 * Show error message
 */
function showError(message) {
  const resultContainer = document.getElementById('result-container');
  const resultDiv = document.getElementById('result');
  const statusDiv = document.getElementById('status');

  resultDiv.textContent = `Error: ${message}`;
  resultDiv.style.color = '#ff6b6b';
  statusDiv.textContent = '';
  resultContainer.style.display = 'block';

  // Reset color after 3 seconds
  setTimeout(() => {
    resultDiv.style.color = '';
  }, 3000);
}

/**
 * Save current state to storage
 */
function saveState(input, result) {
  chrome.storage.local.set({
    lastInput: input,
    lastResult: result,
    lastProcessed: new Date().toISOString()
  });
}

/**
 * Load saved state from storage
 */
function loadSavedState() {
  chrome.storage.local.get(['lastInput', 'lastResult'], (data) => {
    if (data.lastInput) {
      document.getElementById('input-text').value = data.lastInput;
    }

    if (data.lastResult) {
      const resultDiv = document.getElementById('result');
      const statusDiv = document.getElementById('status');
      const resultContainer = document.getElementById('result-container');

      resultDiv.textContent = JSON.stringify(data.lastResult, null, 2);
      statusDiv.textContent = 'Previous result (from cache)';
      resultContainer.style.display = 'block';
    }
  });
}
