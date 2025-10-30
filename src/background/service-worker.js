/**
 * Background Service Worker for AI Chrome Extension
 * Handles background tasks, AI processing, and message routing
 */

// Initialize extension
chrome.runtime.onInstalled.addListener((details) => {
  console.log('AI Chrome Extension installed:', details.reason);

  // Set up default storage
  chrome.storage.sync.set({
    aiEnabled: true,
    apiKey: '',
    settings: {
      autoProcess: false,
      maxTokens: 1000
    }
  });

  // Create context menu items
  chrome.contextMenus.create({
    id: 'ai-process',
    title: 'Process with AI',
    contexts: ['selection']
  });
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Received message:', request);

  switch (request.type) {
    case 'AI_PROCESS':
      handleAIProcessing(request.data)
        .then(sendResponse)
        .catch(error => sendResponse({ error: error.message }));
      return true; // Keep channel open for async response

    case 'GET_SETTINGS':
      chrome.storage.sync.get(['settings'], (result) => {
        sendResponse(result.settings || {});
      });
      return true;

    case 'UPDATE_SETTINGS':
      chrome.storage.sync.set({ settings: request.data }, () => {
        sendResponse({ success: true });
      });
      return true;

    default:
      sendResponse({ error: 'Unknown message type' });
  }
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'ai-process') {
    const selectedText = info.selectionText;
    handleAIProcessing({ text: selectedText, tabId: tab.id });
  }
});

/**
 * Process data using AI
 * @param {Object} data - Data to process
 * @returns {Promise<Object>} Processed result
 */
async function handleAIProcessing(data) {
  try {
    // Get API settings from storage
    const settings = await chrome.storage.sync.get(['apiKey', 'settings']);

    if (!settings.apiKey) {
      throw new Error('API key not configured');
    }

    // TODO: Implement actual AI API call
    // This is a placeholder for AI integration
    const result = await processWithAI(data, settings);

    return {
      success: true,
      result: result
    };
  } catch (error) {
    console.error('AI processing error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Call AI API
 * @param {Object} data - Input data
 * @param {Object} settings - API settings
 * @returns {Promise<Object>} AI response
 */
async function processWithAI(data, settings) {
  // Placeholder for AI API integration
  // Replace with actual AI service (OpenAI, Anthropic, etc.)

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        processed: true,
        text: data.text,
        timestamp: new Date().toISOString()
      });
    }, 1000);
  });
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    handleAIProcessing,
    processWithAI
  };
}
