/**
 * Message Type Constants
 * For communication between content scripts, popup, and service worker
 */

export const MessageTypes = {
  // Content script → Service worker
  ANALYZE_IMAGE: 'ANALYZE_IMAGE',
  GET_PAGE_IMAGES: 'GET_PAGE_IMAGES',

  // Popup → Service worker
  GET_STATUS: 'GET_STATUS',
  ANALYZE_CURRENT_PAGE: 'ANALYZE_CURRENT_PAGE',
  GET_STATS: 'GET_STATS',

  // Service worker → Content script
  INJECT_DESCRIPTION: 'INJECT_DESCRIPTION',
  HIGHLIGHT_IMAGE: 'HIGHLIGHT_IMAGE',

  // Options → Service worker
  SAVE_SETTINGS: 'SAVE_SETTINGS',
  TEST_API_KEY: 'TEST_API_KEY',

  // Status responses
  STATUS_RESPONSE: 'STATUS_RESPONSE',
  ANALYSIS_COMPLETE: 'ANALYSIS_COMPLETE',
  ANALYSIS_ERROR: 'ANALYSIS_ERROR'
};

/**
 * Create a standard message envelope
 */
export function createMessage(type, payload = {}, requestId = null) {
  return {
    type,
    payload,
    requestId: requestId || generateRequestId(),
    timestamp: Date.now()
  };
}

/**
 * Generate unique request ID
 */
function generateRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Message validation
 */
export function isValidMessage(message) {
  return message &&
         typeof message === 'object' &&
         typeof message.type === 'string' &&
         message.type in MessageTypes;
}
