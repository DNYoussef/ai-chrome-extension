/**
 * OpenAI Provider
 * Uses OpenAI API (GPT-3.5/GPT-4)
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

export class OpenAIProvider extends BaseAIProvider {
  constructor(apiKey, options = {}) {
    super('OpenAI', options);
    this.apiKey = apiKey;
    this.baseURL = 'https://api.openai.com/v1';
    this.model = options.model || 'gpt-3.5-turbo';
  }

  /**
   * Check if OpenAI is available (has API key)
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    if (!this.apiKey || this.apiKey.trim() === '') {
      logger.debug('OpenAI not available - no API key');
      return false;
    }

    // Validate API key format (starts with sk-)
    if (!this.apiKey.startsWith('sk-')) {
      logger.warn('OpenAI API key has invalid format');
      return false;
    }

    return true;
  }

  /**
   * Process text with OpenAI
   * @param {string} text - Text to process
   * @param {Object} options - Processing options
   * @returns {Promise<Object>}
   */
  async process(text, options = {}) {
    try {
      this.validateOptions({ text, ...options });

      const available = await this.isAvailable();
      if (!available) {
        throw new Error('OpenAI API key not configured');
      }

      logger.info('Processing with OpenAI', {
        model: this.model,
        textLength: text.length
      });

      // Build request
      const requestBody = {
        model: this.model,
        messages: [
          {
            role: 'system',
            content: options.systemPrompt || 'You are a helpful AI assistant.'
          },
          {
            role: 'user',
            content: text
          }
        ],
        max_tokens: options.maxTokens || this.options.maxTokens,
        temperature: options.temperature ?? this.options.temperature
      };

      // Make API call with retry logic
      const result = await retryWithBackoff(
        () => this.makeRequest('/chat/completions', requestBody, options),
        {
          shouldRetry: isRetryableError,
          maxRetries: 3
        }
      );

      logger.info('OpenAI processing successful');

      return this.createResponse(true, {
        text: result.choices[0].message.content,
        model: result.model,
        tokens: result.usage.total_tokens,
        finishReason: result.choices[0].finish_reason
      });

    } catch (error) {
      logger.error('OpenAI processing failed', error);
      return this.createResponse(false, null, error.message);
    }
  }

  /**
   * Make HTTP request to OpenAI API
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
          'Authorization': `Bearer ${this.apiKey}`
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
        throw new Error('OpenAI request timeout');
      }

      throw error;
    }
  }
}
