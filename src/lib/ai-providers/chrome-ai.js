/**
 * Chrome Built-in AI Provider
 * Uses Chrome's experimental Prompt API
 *
 * Research backing: 70% confidence - experimental API
 * Availability: Chrome 120+ with flag enabled
 */

import { BaseAIProvider } from './base-provider.js';
import { logger, NetworkError } from '../utils/error-handler.js';

export class ChromeAIProvider extends BaseAIProvider {
  constructor(options = {}) {
    super('Chrome AI', options);
    this.session = null;
  }

  /**
   * Check if Chrome AI is available
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    try {
      // Check for window.ai API (Prompt API)
      if (typeof window === 'undefined' || !window.ai) {
        logger.debug('Chrome AI not available - window.ai not found');
        return false;
      }

      // Try to create a session to verify availability
      const capabilities = await window.ai.capabilities();

      if (capabilities.available === 'no') {
        logger.warn('Chrome AI available but not ready');
        return false;
      }

      logger.info('Chrome AI is available');
      return true;
    } catch (error) {
      logger.error('Error checking Chrome AI availability', error);
      return false;
    }
  }

  /**
   * Initialize AI session
   * @private
   */
  async initSession() {
    if (this.session) {
      return this.session;
    }

    try {
      this.session = await window.ai.createTextSession({
        temperature: this.options.temperature,
        topK: this.options.topK || 40
      });

      logger.debug('Chrome AI session initialized');
      return this.session;
    } catch (error) {
      logger.error('Failed to initialize Chrome AI session', error);
      throw new NetworkError('Failed to initialize Chrome AI', error);
    }
  }

  /**
   * Process text with Chrome Built-in AI
   * @param {string} text - Text to process
   * @param {Object} options - Processing options
   * @returns {Promise<Object>}
   */
  async process(text, options = {}) {
    try {
      this.validateOptions({ text, ...options });

      // Check availability
      const available = await this.isAvailable();
      if (!available) {
        throw new Error('Chrome AI is not available on this device');
      }

      // Initialize session
      const session = await this.initSession();

      logger.info('Processing with Chrome AI', { textLength: text.length });

      // Create prompt with context
      const prompt = options.systemPrompt
        ? `${options.systemPrompt}\n\n${text}`
        : text;

      // Execute prompt with timeout
      const timeoutMs = options.timeout || this.options.timeout;
      const resultPromise = session.prompt(prompt);

      const result = await Promise.race([
        resultPromise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Chrome AI timeout')), timeoutMs)
        )
      ]);

      logger.info('Chrome AI processing successful');

      return this.createResponse(true, {
        text: result,
        model: 'chrome-builtin',
        tokens: this.estimateTokens(result)
      });

    } catch (error) {
      logger.error('Chrome AI processing failed', error);
      return this.createResponse(false, null, error.message);
    }
  }

  /**
   * Estimate token count (rough approximation)
   * @param {string} text
   * @returns {number}
   */
  estimateTokens(text) {
    // Rough estimate: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }

  /**
   * Cleanup session
   */
  async cleanup() {
    if (this.session) {
      try {
        await this.session.destroy();
        this.session = null;
        logger.debug('Chrome AI session destroyed');
      } catch (error) {
        logger.warn('Error destroying Chrome AI session', error);
      }
    }
  }
}
