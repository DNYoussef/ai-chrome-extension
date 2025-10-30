/**
 * Options Page Logic
 * Handles settings configuration
 */

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();

  document.getElementById('save-btn').addEventListener('click', saveSettings);
  document.getElementById('reset-btn').addEventListener('click', resetSettings);
});

/**
 * Load settings from storage
 */
function loadSettings() {
  chrome.storage.sync.get(['apiKey', 'settings'], (data) => {
    if (data.apiKey) {
      document.getElementById('api-key').value = data.apiKey;
    }

    if (data.settings) {
      const settings = data.settings;

      if (settings.apiProvider) {
        document.getElementById('api-provider').value = settings.apiProvider;
      }

      if (settings.maxTokens) {
        document.getElementById('max-tokens').value = settings.maxTokens;
      }

      document.getElementById('auto-process').checked = settings.autoProcess || false;
      document.getElementById('show-notifications').checked = settings.showNotifications || false;
      document.getElementById('enable-hooks').checked = settings.enableHooks || false;
    }
  });
}

/**
 * Save settings to storage
 */
function saveSettings() {
  const apiKey = document.getElementById('api-key').value.trim();
  const apiProvider = document.getElementById('api-provider').value;
  const maxTokens = parseInt(document.getElementById('max-tokens').value);
  const autoProcess = document.getElementById('auto-process').checked;
  const showNotifications = document.getElementById('show-notifications').checked;
  const enableHooks = document.getElementById('enable-hooks').checked;

  // Validate
  if (!apiKey) {
    showStatus('Please enter an API key', 'error');
    return;
  }

  if (maxTokens < 100 || maxTokens > 4000) {
    showStatus('Max tokens must be between 100 and 4000', 'error');
    return;
  }

  // Save to storage
  chrome.storage.sync.set({
    apiKey,
    settings: {
      apiProvider,
      maxTokens,
      autoProcess,
      showNotifications,
      enableHooks
    }
  }, () => {
    showStatus('Settings saved successfully!', 'success');

    // Notify background script
    chrome.runtime.sendMessage({
      type: 'SETTINGS_UPDATED'
    });
  });
}

/**
 * Reset to default settings
 */
function resetSettings() {
  if (!confirm('Are you sure you want to reset all settings to defaults?')) {
    return;
  }

  chrome.storage.sync.set({
    apiKey: '',
    settings: {
      apiProvider: 'openai',
      maxTokens: 1000,
      autoProcess: false,
      showNotifications: false,
      enableHooks: false
    }
  }, () => {
    loadSettings();
    showStatus('Settings reset to defaults', 'success');
  });
}

/**
 * Show status message
 */
function showStatus(message, type) {
  const statusDiv = document.getElementById('status-message');
  statusDiv.textContent = message;
  statusDiv.className = `status-message ${type}`;
  statusDiv.style.display = 'block';

  setTimeout(() => {
    statusDiv.style.display = 'none';
  }, 3000);
}
