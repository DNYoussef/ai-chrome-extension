/**
 * Base AI Provider - Abstract base class for AI providers
 * All providers must implement the process() method
 */

export class BaseAIProvider {
  constructor(name = 'Unknown Provider', options = {}) {
    this.name = name;
    this.options = {
      timeout: 30000,
      maxTokens: 500,
      temperature: 0.7,
      ...options
    };
  }

  /**
   * Process text with AI - must be implemented by subclasses
   * @param {string} text - Text to process
   * @param {Object} options - Processing options
   * @returns {Promise<Object>} Result object
   */
  async process(text, options = {}) {
    throw new Error(`process() must be implemented by ${this.constructor.name}`);
  }

  /**
   * Check if provider is available
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    return false;
  }

  /**
   * Validate options before processing
   * @param {Object} options
   */
  validateOptions(options) {
    if (options.text === undefined || options.text === null || typeof options.text !== 'string') {
      throw new Error('Text is required and must be a string');
    }

    if (options.text.length > 100000) {
      throw new Error('Text is too long (max 100,000 characters)');
    }
  }

  /**
   * Create standardized response object
   * @param {boolean} success
   * @param {*} result
   * @param {string} error
   * @returns {Object}
   */
  createResponse(success, result = null, error = null) {
    return {
      success,
      result,
      provider: this.name,
      timestamp: Date.now(),
      ...(error && { error })
    };
  }
}
