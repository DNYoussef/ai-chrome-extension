/**
 * Anthropic Claude Provider
 * Uses Anthropic API (Claude 3)
 *
 * ⚠️ SECURITY: API keys stored in chrome.storage (NOT encrypted at rest)
 * Recommendation: Use backend proxy for production
 *
 * Research backing: 95% confidence
 */

import { BaseAIProvider } from './base-provider.js';
import {
  logger,
  retryWithBackoff,
  parseHTTPError,
  isRetryableError
} from '../utils/error-handler.js';

export class AnthropicProvider extends BaseAIProvider {
  constructor(apiKey, options = {}) {
    super('Anthropic', options);
    this.apiKey = apiKey;
    this.baseURL = 'https://api.anthropic.com/v1';
    this.model = options.model || 'claude-3-haiku-20240307';
  }

  /**
   * Check if Anthropic is available (has API key)
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    if (!this.apiKey || this.apiKey.trim() === '') {
      logger.debug('Anthropic not available - no API key');
      return false;
    }

    return true;
  }

  /**
   * Process text with Anthropic Claude
   * @param {string} text - Text to process
   * @param {Object} options - Processing options
   * @returns {Promise<Object>}
   */
  async process(text, options = {}) {
    try {
      this.validateOptions({ text, ...options });

      const available = await this.isAvailable();
      if (!available) {
        throw new Error('Anthropic API key not configured');
      }

      logger.info('Processing with Anthropic', {
        model: this.model,
        textLength: text.length
      });

      // Build request
      const requestBody = {
        model: this.model,
        max_tokens: options.maxTokens || this.options.maxTokens,
        messages: [
          {
            role: 'user',
            content: text
          }
        ],
        temperature: options.temperature ?? this.options.temperature,
        ...(options.systemPrompt && { system: options.systemPrompt })
      };

      // Make API call with retry logic
      const result = await retryWithBackoff(
        () => this.makeRequest('/messages', requestBody, options),
        {
          shouldRetry: isRetryableError,
          maxRetries: 3
        }
      );

      logger.info('Anthropic processing successful');

      return this.createResponse(true, {
        text: result.content[0].text,
        model: result.model,
        tokens: result.usage.input_tokens + result.usage.output_tokens,
        stopReason: result.stop_reason
      });

    } catch (error) {
      logger.error('Anthropic processing failed', error);
      return this.createResponse(false, null, error.message);
    }
  }

  /**
   * Make HTTP request to Anthropic API
   * @private
   */
  async makeRequest(endpoint, body, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const timeout = options.timeout || this.options.timeout;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw parseHTTPError(response, errorBody);
      }

      return await response.json();

    } catch (error) {
      clearTimeout(timeoutId);

      if (error.name === 'AbortError') {
        throw new Error('Anthropic request timeout');
      }

      throw error;
    }
  }
}
