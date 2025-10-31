/**
 * Options Page Script
 * Handles settings management and user preferences
 */

// DOM elements
let providerSelect, fallbackEnabled;
let openaiKey, anthropicKey;
let modelSelect, maxTokens, temperature, temperatureValue;
let cacheEnabled, cacheTtl, cacheSize, clearCacheBtn;
let statRequests, statCacheRate, statCacheSize;
let saveBtn, resetBtn, statusMessage;

// Initialize options page
document.addEventListener('DOMContentLoaded', async () => {
  // Get DOM elements
  providerSelect = document.getElementById('provider-select');
  fallbackEnabled = document.getElementById('fallback-enabled');
  openaiKey = document.getElementById('openai-key');
  anthropicKey = document.getElementById('anthropic-key');
  modelSelect = document.getElementById('model-select');
  maxTokens = document.getElementById('max-tokens');
  temperature = document.getElementById('temperature');
  temperatureValue = document.getElementById('temperature-value');
  cacheEnabled = document.getElementById('cache-enabled');
  cacheTtl = document.getElementById('cache-ttl');
  cacheSize = document.getElementById('cache-size');
  clearCacheBtn = document.getElementById('clear-cache-btn');
  statRequests = document.getElementById('stat-requests');
  statCacheRate = document.getElementById('stat-cache-rate');
  statCacheSize = document.getElementById('stat-cache-size');
  saveBtn = document.getElementById('save-btn');
  resetBtn = document.getElementById('reset-btn');
  statusMessage = document.getElementById('status-message');

  // Set up event listeners
  temperature.addEventListener('input', () => {
    temperatureValue.textContent = temperature.value;
  });

  saveBtn.addEventListener('click', saveSettings);
  resetBtn.addEventListener('click', resetSettings);
  clearCacheBtn.addEventListener('click', clearCache);

  // Load current settings
  await loadSettings();
  await loadStats();
});

/**
 * Load current settings from storage
 */
async function loadSettings() {
  try {
    const settings = await chrome.storage.sync.get({
      provider: 'chrome',
      fallbackEnabled: true,
      apiKeys: {},
      settings: {
        model: 'gpt-3.5-turbo',
        maxTokens: 500,
        temperature: 0.7
      },
      cacheEnabled: true,
      cacheTtl: 3600000,
      cacheSize: 100
    });

    // Set form values
    providerSelect.value = settings.provider;
    fallbackEnabled.checked = settings.fallbackEnabled;
    openaiKey.value = settings.apiKeys.openai || '';
    anthropicKey.value = settings.apiKeys.anthropic || '';
    modelSelect.value = settings.settings.model;
    maxTokens.value = settings.settings.maxTokens;
    temperature.value = settings.settings.temperature;
    temperatureValue.textContent = settings.settings.temperature;
    cacheEnabled.checked = settings.cacheEnabled;
    cacheTtl.value = settings.cacheTtl / 3600000; // Convert ms to hours
    cacheSize.value = settings.cacheSize;

  } catch (error) {
    showStatus('Failed to load settings', 'error');
    console.error('Load settings error:', error);
  }
}

/**
 * Save settings to storage
 */
async function saveSettings() {
  try {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    const settings = {
      provider: providerSelect.value,
      fallbackEnabled: fallbackEnabled.checked,
      apiKeys: {
        openai: openaiKey.value.trim(),
        anthropic: anthropicKey.value.trim()
      },
      settings: {
        model: modelSelect.value,
        maxTokens: parseInt(maxTokens.value),
        temperature: parseFloat(temperature.value)
      },
      cacheEnabled: cacheEnabled.checked,
      cacheTtl: parseFloat(cacheTtl.value) * 3600000, // Convert hours to ms
      cacheSize: parseInt(cacheSize.value)
    };

    await chrome.storage.sync.set(settings);

    showStatus('Settings saved successfully!', 'success');

  } catch (error) {
    showStatus('Failed to save settings', 'error');
    console.error('Save settings error:', error);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Settings';
  }
}

/**
 * Reset settings to defaults
 */
async function resetSettings() {
  if (!confirm('Are you sure you want to reset all settings to defaults?')) {
    return;
  }

  try {
    const defaults = {
      provider: 'chrome',
      fallbackEnabled: true,
      apiKeys: {},
      settings: {
        model: 'gpt-3.5-turbo',
        maxTokens: 500,
        temperature: 0.7
      },
      cacheEnabled: true,
      cacheTtl: 3600000,
      cacheSize: 100
    };

    await chrome.storage.sync.set(defaults);
    await loadSettings();

    showStatus('Settings reset to defaults', 'success');

  } catch (error) {
    showStatus('Failed to reset settings', 'error');
    console.error('Reset settings error:', error);
  }
}

/**
 * Clear cache
 */
async function clearCache() {
  if (!confirm('Are you sure you want to clear the cache?')) {
    return;
  }

  try {
    clearCacheBtn.disabled = true;
    clearCacheBtn.textContent = 'Clearing...';

    // Send message to background script to clear cache
    await chrome.runtime.sendMessage({ type: 'CLEAR_CACHE' });

    await loadStats();
    showStatus('Cache cleared successfully', 'success');

  } catch (error) {
    showStatus('Failed to clear cache', 'error');
    console.error('Clear cache error:', error);
  } finally {
    clearCacheBtn.disabled = false;
    clearCacheBtn.textContent = 'Clear Cache';
  }
}

/**
 * Load statistics
 */
async function loadStats() {
  try {
    const { activity = [] } = await chrome.storage.local.get('activity');
    const cacheStats = await chrome.storage.local.get('cache-stats');
    const stats = cacheStats['cache-stats'] || { hits: 0, misses: 0 };
    const cacheSizeData = await chrome.storage.local.get('ai-cache-size');
    const size = cacheSizeData['ai-cache-size'] || { current: 0, max: 100 };

    // Update statistics
    statRequests.textContent = activity.length;

    const total = stats.hits + stats.misses;
    const hitRate = total > 0 ? ((stats.hits / total) * 100).toFixed(1) : 0;
    statCacheRate.textContent = `${hitRate}%`;

    statCacheSize.textContent = `${size.current}/${size.max}`;

  } catch (error) {
    console.error('Load stats error:', error);
  }
}

/**
 * Show status message
 */
function showStatus(message, type = 'success') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;

  setTimeout(() => {
    statusMessage.className = 'status-message';
  }, 3000);
}
