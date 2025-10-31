/**
 * Content Script - Enhanced version with AI integration
 * Injected into web pages to enable AI processing
 *
 * Note: This uses ES6 imports which requires proper manifest configuration
 * For now, keeping original content-script.js for compatibility
 */

import { extractPageContent, getSelectionContext } from './content-extractor.js';
import { showLoading, showSuccess, showError, showResult } from './ui-injector.js';

console.log('AI Chrome Extension content script loaded (enhanced)');

// Listen for messages from service worker
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request.type);

  switch (request.type) {
    case 'AI_RESULT':
      handleAIResult(request.payload);
      sendResponse({ success: true });
      break;

    case 'AI_ERROR':
      handleAIError(request.payload);
      sendResponse({ success: true });
      break;

    case 'PROCESS_SELECTION':
      processSelectedText();
      sendResponse({ success: true });
      break;

    case 'EXTRACT_CONTENT':
      const content = extractPageContent();
      sendResponse({ success: true, content });
      break;

    default:
      console.warn('Unknown message type:', request.type);
      sendResponse({ success: false, error: 'Unknown message type' });
  }

  return true;
});

/**
 * Process selected text or page content
 */
function processSelectedText() {
  try {
    const content = extractPageContent();

    if (!content.text || content.text.length === 0) {
      showError('No content to process');
      return;
    }

    showLoading('Processing with AI...');

    chrome.runtime.sendMessage({
      type: 'AI_PROCESS',
      data: {
        text: content.text,
        metadata: content.metadata,
        context: content.type === 'selection' ? getSelectionContext() : null
      }
    }, (response) => {
      if (chrome.runtime.lastError) {
        showError('Failed to communicate with extension');
        return;
      }

      if (response.success) {
        handleAIResult(response);
      } else {
        handleAIError(response);
      }
    });

  } catch (error) {
    showError('Failed to process content: ' + error.message);
  }
}

/**
 * Handle AI result
 */
function handleAIResult(result) {
  if (result.result && result.result.text) {
    showResult(result);
  } else {
    showSuccess('AI processing complete!');
  }
}

/**
 * Handle AI error
 */
function handleAIError(errorData) {
  const errorMessage = errorData.error || 'AI processing failed';
  showError(errorMessage);
}

console.log('Content script initialized for:', window.location.href);
