/**
 * ReadFlow Service Worker (Manifest V3)
 * AI Reading Assistant for neurodivergent users
 */

import { readFlowAPI } from './readflow-apis.js';

console.log('🚀 ReadFlow service worker starting...');

// Initialize ReadFlow APIs
readFlowAPI.initialize().then(status => {
  console.log('✅ ReadFlow APIs initialized:', status);
}).catch(error => {
  console.error('❌ ReadFlow initialization failed:', error);
});

// Context menu for selected text
chrome.runtime.onInstalled.addListener(() => {
  // Simplify text
  chrome.contextMenus.create({
    id: 'simplify-text',
    title: 'Simplify with ReadFlow',
    contexts: ['selection']
  });

  // Summarize text
  chrome.contextMenus.create({
    id: 'summarize-text',
    title: 'Summarize with ReadFlow',
    contexts: ['selection']
  });

  // Translate text
  chrome.contextMenus.create({
    id: 'translate-text',
    title: 'Translate with ReadFlow',
    contexts: ['selection']
  });
});

// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
  const selectedText = info.selectionText;

  switch (info.menuItemId) {
    case 'simplify-text':
      handleSimplify(selectedText, tab.id);
      break;

    case 'summarize-text':
      handleSummarize(selectedText, tab.id);
      break;

    case 'translate-text':
      handleTranslate(selectedText, tab.id);
      break;
  }
});

/**
 * Handle text simplification
 */
async function handleSimplify(text, tabId) {
  try {
    console.log('📝 Simplifying text...', text.substring(0, 50));

    const result = await readFlowAPI.simplify(text);

    if (result.success) {
      // Send simplified text to content script
      chrome.tabs.sendMessage(tabId, {
        type: 'SHOW_RESULT',
        payload: {
          title: 'Simplified Text',
          original: result.original,
          result: result.simplified,
          metadata: {
            compressionRatio: ((result.simplifiedLength / result.originalLength) * 100).toFixed(1) + '%',
            duration: result.duration + 'ms'
          }
        }
      });
    } else {
      showError(tabId, 'Simplification failed: ' + result.error);
    }

  } catch (error) {
    console.error('Simplification error:', error);
    showError(tabId, 'Simplification failed');
  }
}

/**
 * Handle text summarization
 */
async function handleSummarize(text, tabId) {
  try {
    console.log('📊 Summarizing text...', text.substring(0, 50));

    const result = await readFlowAPI.summarize(text);

    if (result.success) {
      chrome.tabs.sendMessage(tabId, {
        type: 'SHOW_RESULT',
        payload: {
          title: 'Summary',
          original: text,
          result: result.summary,
          metadata: {
            compressionRatio: result.compressionRatio,
            duration: result.duration + 'ms'
          }
        }
      });
    } else {
      showError(tabId, 'Summarization failed: ' + result.error);
    }

  } catch (error) {
    console.error('Summarization error:', error);
    showError(tabId, 'Summarization failed');
  }
}

/**
 * Handle text translation
 */
async function handleTranslate(text, tabId) {
  try {
    console.log('🌍 Translating text...', text.substring(0, 50));

    // Get target language from settings
    const settings = await chrome.storage.local.get(['targetLanguage']);
    const targetLanguage = settings.targetLanguage || 'es';

    const result = await readFlowAPI.translate(text, targetLanguage);

    if (result.success) {
      chrome.tabs.sendMessage(tabId, {
        type: 'SHOW_RESULT',
        payload: {
          title: `Translated (${result.sourceLanguage} → ${result.targetLanguage})`,
          original: result.original,
          result: result.translated,
          metadata: {
            duration: result.duration + 'ms'
          }
        }
      });
    } else {
      showError(tabId, 'Translation failed: ' + result.error);
    }

  } catch (error) {
    console.error('Translation error:', error);
    showError(tabId, 'Translation failed');
  }
}

/**
 * Show error to user
 */
function showError(tabId, message) {
  chrome.tabs.sendMessage(tabId, {
    type: 'SHOW_ERROR',
    payload: { error: message }
  });
}

/**
 * Message handler for popup and content scripts
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'GET_STATUS':
      sendResponse({ success: true, status: readFlowAPI.getStatus() });
      break;

    case 'PROCESS_TEXT':
      handleProcessText(message.payload)
        .then(sendResponse)
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true; // Async response

    case 'SIMPLIFY':
      readFlowAPI.simplify(message.payload.text, message.payload.options)
        .then(sendResponse)
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;

    case 'SUMMARIZE':
      readFlowAPI.summarize(message.payload.text, message.payload.options)
        .then(sendResponse)
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;

    case 'TRANSLATE':
      readFlowAPI.translate(
        message.payload.text,
        message.payload.targetLanguage,
        message.payload.options
      )
        .then(sendResponse)
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true;

    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }
});

/**
 * Handle text processing with multiple features
 */
async function handleProcessText(payload) {
  const { text, features } = payload;

  const result = await readFlowAPI.processText(text, features);

  return {
    success: result.success,
    ...result
  };
}

// Keep service worker alive
chrome.runtime.onSuspend.addListener(() => {
  console.log('ReadFlow service worker suspending...');
});

console.log('✅ ReadFlow service worker ready');
