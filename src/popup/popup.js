/**
 * ReadFlow Popup Script
 */

console.log('📖 ReadFlow popup initializing...');

// DOM elements
const statusCard = document.getElementById('api-status');
const statSummarizer = document.getElementById('stat-summarizer');
const statRewriter = document.getElementById('stat-rewriter');
const statTranslator = document.getElementById('stat-translator');
const optionsBtn = document.getElementById('open-options-btn');

/**
 * Initialize popup
 */
async function initialize() {
  await updateStatus();

  optionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
}

/**
 * Update API status
 */
async function updateStatus() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_STATUS' });

    if (!response.success) {
      showError('Failed to get API status');
      return;
    }

    const status = response.status;

    // Update status card
    const statusIcon = statusCard.querySelector('.status-icon');
    const statusTitle = statusCard.querySelector('.status-title');

    if (status.initialized) {
      statusCard.className = 'status-card success';
      statusIcon.textContent = '✅';
      statusTitle.textContent = 'ReadFlow APIs Ready';
    } else {
      statusCard.className = 'status-card error';
      statusIcon.textContent = '❌';
      statusTitle.textContent = 'APIs Not Available';
    }

    // Update API stats
    statSummarizer.textContent = status.apis.summarizer.available ? '✅' : '❌';
    statRewriter.textContent = status.apis.rewriter.available ? '✅' : '❌';
    statTranslator.textContent = status.apis.translator.available ? '✅' : '❌';

  } catch (error) {
    console.error('Status update error:', error);
    showError('Unable to connect');
  }
}

/**
 * Show error
 */
function showError(message) {
  const statusIcon = statusCard.querySelector('.status-icon');
  const statusTitle = statusCard.querySelector('.status-title');

  statusCard.className = 'status-card error';
  statusIcon.textContent = '❌';
  statusTitle.textContent = message;
}

// Initialize
initialize();
