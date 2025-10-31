/**
 * ReadFlow API Manager
 * Integrates Chrome Built-in AI APIs: Summarizer, Rewriter, Translator
 */

class ReadFlowAPIManager {
  constructor() {
    this.summarizer = null;
    this.rewriter = null;
    this.translator = null;
    this.isInitialized = false;
  }

  /**
   * Initialize all Chrome Built-in AI APIs
   */
  async initialize() {
    console.log('🚀 Initializing ReadFlow APIs...');

    try {
      // Check if Chrome Built-in AI is available
      if (!self.ai) {
        throw new Error('Chrome Built-in AI not available. Please use Chrome 128+ and enable Prompt API in chrome://flags');
      }

      // Initialize Summarizer API
      await this.initializeSummarizer();

      // Initialize Rewriter API
      await this.initializeRewriter();

      // Initialize Translator API (if available)
      await this.initializeTranslator();

      this.isInitialized = true;
      console.log('✅ ReadFlow APIs initialized successfully');

      return {
        success: true,
        apis: {
          summarizer: this.summarizer !== null,
          rewriter: this.rewriter !== null,
          translator: this.translator !== null
        }
      };

    } catch (error) {
      console.error('❌ ReadFlow API initialization failed:', error);
      return {
        success: false,
        error: error.message,
        apis: {
          summarizer: false,
          rewriter: false,
          translator: false
        }
      };
    }
  }

  /**
   * Initialize Summarizer API
   */
  async initializeSummarizer() {
    try {
      if (!self.ai.summarizer) {
        console.warn('⚠️ Summarizer API not available');
        return;
      }

      const capabilities = await self.ai.summarizer.capabilities();
      console.log('Summarizer capabilities:', capabilities);

      if (capabilities.available === 'no') {
        console.warn('⚠️ Summarizer not available');
        return;
      }

      if (capabilities.available === 'after-download') {
        console.warn('⚠️ Summarizer model downloading...');
        return;
      }

      // Create summarizer session
      this.summarizer = await self.ai.summarizer.create({
        type: 'key-points',
        format: 'plain-text',
        length: 'medium'
      });

      console.log('✅ Summarizer initialized');

    } catch (error) {
      console.warn('⚠️ Summarizer initialization failed:', error.message);
    }
  }

  /**
   * Initialize Rewriter API
   */
  async initializeRewriter() {
    try {
      if (!self.ai.rewriter) {
        console.warn('⚠️ Rewriter API not available');
        return;
      }

      const capabilities = await self.ai.rewriter.capabilities();
      console.log('Rewriter capabilities:', capabilities);

      if (capabilities.available === 'no') {
        console.warn('⚠️ Rewriter not available');
        return;
      }

      if (capabilities.available === 'after-download') {
        console.warn('⚠️ Rewriter model downloading...');
        return;
      }

      // Create rewriter session
      this.rewriter = await self.ai.rewriter.create({
        tone: 'more-casual',
        length: 'shorter'
      });

      console.log('✅ Rewriter initialized');

    } catch (error) {
      console.warn('⚠️ Rewriter initialization failed:', error.message);
    }
  }

  /**
   * Initialize Translator API
   */
  async initializeTranslator() {
    try {
      if (!self.ai.translator) {
        console.warn('⚠️ Translator API not available');
        return;
      }

      const capabilities = await self.ai.translator.capabilities();
      console.log('Translator capabilities:', capabilities);

      if (capabilities.available === 'no') {
        console.warn('⚠️ Translator not available');
        return;
      }

      // Note: Translator requires language pair, will create on-demand

      console.log('✅ Translator available');

    } catch (error) {
      console.warn('⚠️ Translator initialization failed:', error.message);
    }
  }

  /**
   * Summarize text content
   */
  async summarize(text, options = {}) {
    if (!this.summarizer) {
      return {
        success: false,
        error: 'Summarizer API not available',
        fallback: 'manual-summary'
      };
    }

    try {
      const startTime = Date.now();

      const summary = await this.summarizer.summarize(text, {
        context: options.context || '',
        type: options.type || 'key-points',
        format: options.format || 'plain-text',
        length: options.length || 'medium'
      });

      const duration = Date.now() - startTime;

      return {
        success: true,
        summary,
        originalLength: text.length,
        summaryLength: summary.length,
        compressionRatio: (summary.length / text.length * 100).toFixed(1) + '%',
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Summarization failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Rewrite text in simpler language
   */
  async simplify(text, options = {}) {
    if (!this.rewriter) {
      return {
        success: false,
        error: 'Rewriter API not available',
        fallback: 'manual-simplify'
      };
    }

    try {
      const startTime = Date.now();

      const rewritten = await this.rewriter.rewrite(text, {
        context: options.context || 'Simplify this for easier reading',
        tone: 'more-casual',
        length: options.length || 'shorter'
      });

      const duration = Date.now() - startTime;

      return {
        success: true,
        original: text,
        simplified: rewritten,
        originalLength: text.length,
        simplifiedLength: rewritten.length,
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Simplification failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Translate text to target language
   */
  async translate(text, targetLanguage = 'es', options = {}) {
    try {
      if (!self.ai.translator) {
        return {
          success: false,
          error: 'Translator API not available'
        };
      }

      const startTime = Date.now();

      // Create translator for language pair
      const translator = await self.ai.translator.create({
        sourceLanguage: options.sourceLanguage || 'en',
        targetLanguage
      });

      const translated = await translator.translate(text);

      const duration = Date.now() - startTime;

      return {
        success: true,
        original: text,
        translated,
        sourceLanguage: options.sourceLanguage || 'en',
        targetLanguage,
        duration,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('Translation failed:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get API status
   */
  getStatus() {
    return {
      initialized: this.isInitialized,
      apis: {
        summarizer: {
          available: this.summarizer !== null,
          status: this.summarizer ? 'ready' : 'unavailable'
        },
        rewriter: {
          available: this.rewriter !== null,
          status: this.rewriter ? 'ready' : 'unavailable'
        },
        translator: {
          available: self.ai && self.ai.translator !== undefined,
          status: self.ai && self.ai.translator ? 'ready' : 'unavailable'
        }
      }
    };
  }

  /**
   * Process text with all available features
   */
  async processText(text, features = ['summarize', 'simplify']) {
    const results = {};

    for (const feature of features) {
      switch (feature) {
        case 'summarize':
          results.summary = await this.summarize(text);
          break;

        case 'simplify':
          results.simplified = await this.simplify(text);
          break;

        case 'translate':
          results.translation = await this.translate(text, 'es');
          break;
      }
    }

    return {
      success: Object.values(results).some(r => r.success),
      results,
      timestamp: new Date().toISOString()
    };
  }
}

// Singleton instance
export const readFlowAPI = new ReadFlowAPIManager();
