/**
 * Content Script
 * Injected into web pages to enable AI processing on page content
 */

console.log('AI Chrome Extension content script loaded');

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Content script received message:', request);

  switch (request.type) {
    case 'PROCESS_PAGE':
      processPageContent()
        .then(sendResponse)
        .catch(error => sendResponse({ error: error.message }));
      return true;

    case 'HIGHLIGHT_TEXT':
      highlightText(request.data.text);
      sendResponse({ success: true });
      break;

    default:
      sendResponse({ error: 'Unknown message type' });
  }
});

/**
 * Process current page content
 */
async function processPageContent() {
  try {
    const pageData = {
      url: window.location.href,
      title: document.title,
      text: extractMainContent(),
      metadata: extractMetadata()
    };

    // Send to background for AI processing
    const response = await chrome.runtime.sendMessage({
      type: 'AI_PROCESS',
      data: pageData
    });

    return response;
  } catch (error) {
    console.error('Error processing page:', error);
    throw error;
  }
}

/**
 * Extract main content from page
 */
function extractMainContent() {
  // Try to find main content area
  const selectors = [
    'main',
    'article',
    '[role="main"]',
    '.content',
    '#content',
    'body'
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element.innerText.trim().slice(0, 5000); // Limit to 5000 chars
    }
  }

  return document.body.innerText.trim().slice(0, 5000);
}

/**
 * Extract page metadata
 */
function extractMetadata() {
  const metadata = {};

  // Meta tags
  const metaTags = document.querySelectorAll('meta');
  metaTags.forEach(tag => {
    const name = tag.getAttribute('name') || tag.getAttribute('property');
    const content = tag.getAttribute('content');
    if (name && content) {
      metadata[name] = content;
    }
  });

  // Open Graph tags
  const ogTags = document.querySelectorAll('meta[property^="og:"]');
  ogTags.forEach(tag => {
    const property = tag.getAttribute('property');
    const content = tag.getAttribute('content');
    if (property && content) {
      metadata[property] = content;
    }
  });

  return metadata;
}

/**
 * Highlight text on page
 */
function highlightText(searchText) {
  if (!searchText) return;

  // Remove existing highlights
  document.querySelectorAll('.ai-highlight').forEach(el => {
    el.classList.remove('ai-highlight');
  });

  // Add CSS for highlighting if not exists
  if (!document.getElementById('ai-highlight-style')) {
    const style = document.createElement('style');
    style.id = 'ai-highlight-style';
    style.textContent = `
      .ai-highlight {
        background-color: yellow !important;
        color: black !important;
        padding: 2px 4px;
        border-radius: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  // Find and highlight text
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );

  const nodes = [];
  let node;
  while (node = walker.nextNode()) {
    if (node.textContent.includes(searchText)) {
      nodes.push(node);
    }
  }

  nodes.forEach(textNode => {
    const span = document.createElement('span');
    span.className = 'ai-highlight';
    span.textContent = textNode.textContent;
    textNode.parentNode.replaceChild(span, textNode);
  });
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    extractMainContent,
    extractMetadata,
    highlightText
  };
}
