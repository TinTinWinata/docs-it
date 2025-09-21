// Options page JavaScript
import { storage } from '../shared/storage.js';
import { api } from '../shared/api.js';
import { DEFAULT_SETTINGS } from '../shared/constants.js';

class OptionsManager {
  constructor() {
    this.settings = DEFAULT_SETTINGS;
    this.init();
  }

  init() {
    this.loadSettings();
    this.setupEventListeners();
    this.updateStorageInfo();
  }

  setupEventListeners() {
    // Form inputs
    document.getElementById('autoCaptureScreenshots').addEventListener('change', () => this.saveSettings());
    document.getElementById('screenshotQuality').addEventListener('change', () => this.saveSettings());
    document.getElementById('maxRecordingDuration').addEventListener('change', () => this.saveSettings());
    document.getElementById('theme').addEventListener('change', () => this.saveSettings());
    document.getElementById('enableNotifications').addEventListener('change', () => this.saveSettings());
    document.getElementById('apiBaseUrl').addEventListener('input', () => this.saveSettings());

    // Buttons
    document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
    document.getElementById('resetSettings').addEventListener('click', () => this.resetSettings());
    document.getElementById('testConnection').addEventListener('click', () => this.testConnection());
    document.getElementById('clearData').addEventListener('click', () => this.clearData());
    document.getElementById('exportData').addEventListener('click', () => this.exportData());
    document.getElementById('importData').addEventListener('click', () => this.importData());
    document.getElementById('importFile').addEventListener('change', (e) => this.handleImportFile(e));

    // Theme changes
    this.applyTheme();
  }

  async loadSettings() {
    try {
      const savedSettings = await storage.getSettings();
      this.settings = { ...DEFAULT_SETTINGS, ...savedSettings };
      this.updateForm();
    } catch (error) {
      console.error('Error loading settings:', error);
      this.showNotification('Error loading settings', 'error');
    }
  }

  updateForm() {
    document.getElementById('autoCaptureScreenshots').checked = this.settings.autoCaptureScreenshots;
    document.getElementById('screenshotQuality').value = this.settings.screenshotQuality;
    document.getElementById('maxRecordingDuration').value = this.settings.maxRecordingDuration;
    document.getElementById('theme').value = this.settings.theme;
    document.getElementById('enableNotifications').checked = this.settings.enableNotifications;
    document.getElementById('apiBaseUrl').value = this.settings.apiBaseUrl;
  }

  async saveSettings() {
    try {
      // Get form values
      const newSettings = {
        autoCaptureScreenshots: document.getElementById('autoCaptureScreenshots').checked,
        screenshotQuality: parseFloat(document.getElementById('screenshotQuality').value),
        maxRecordingDuration: parseInt(document.getElementById('maxRecordingDuration').value),
        theme: document.getElementById('theme').value,
        enableNotifications: document.getElementById('enableNotifications').checked,
        apiBaseUrl: document.getElementById('apiBaseUrl').value
      };

      // Validate settings
      if (!this.validateSettings(newSettings)) {
        return;
      }

      // Save to storage
      await storage.updateSettings(newSettings);
      this.settings = newSettings;

      // Apply theme
      this.applyTheme();

      // Update API base URL
      api.baseURL = newSettings.apiBaseUrl;

      this.showNotification('Settings saved successfully', 'success');
    } catch (error) {
      console.error('Error saving settings:', error);
      this.showNotification('Error saving settings', 'error');
    }
  }

  validateSettings(settings) {
    // Validate API URL
    try {
      new URL(settings.apiBaseUrl);
    } catch (error) {
      this.showNotification('Please enter a valid API URL', 'error');
      return false;
    }

    // Validate screenshot quality
    if (settings.screenshotQuality < 0 || settings.screenshotQuality > 1) {
      this.showNotification('Screenshot quality must be between 0 and 1', 'error');
      return false;
    }

    // Validate max recording duration
    if (settings.maxRecordingDuration < 60000) {
      this.showNotification('Recording duration must be at least 1 minute', 'error');
      return false;
    }

    return true;
  }

  async resetSettings() {
    if (!confirm('Are you sure you want to reset all settings to defaults?')) {
      return;
    }

    try {
      await storage.resetSettings();
      this.settings = DEFAULT_SETTINGS;
      this.updateForm();
      this.applyTheme();
      this.showNotification('Settings reset to defaults', 'success');
    } catch (error) {
      console.error('Error resetting settings:', error);
      this.showNotification('Error resetting settings', 'error');
    }
  }

  async testConnection() {
    const button = document.getElementById('testConnection');
    const status = document.getElementById('connectionStatus');

    button.disabled = true;
    button.textContent = 'Testing...';
    status.textContent = '';
    status.className = 'status-text';

    try {
      // Temporarily update API base URL
      const originalBaseUrl = api.baseURL;
      api.baseURL = document.getElementById('apiBaseUrl').value;

      const response = await api.healthCheck();

      if (response.success) {
        status.textContent = '✓ Connection successful';
        status.className = 'status-text success';
      } else {
        throw new Error('API response not successful');
      }
    } catch (error) {
      console.error('Connection test failed:', error);
      status.textContent = '✗ Connection failed';
      status.className = 'status-text error';
    } finally {
      button.disabled = false;
      button.textContent = 'Test Connection';

      // Restore original API base URL
      api.baseURL = this.settings.apiBaseUrl;
    }
  }

  async clearData() {
    if (!confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      return;
    }

    if (!confirm('This will remove all recordings, settings, and authentication data. Are you absolutely sure?')) {
      return;
    }

    try {
      await storage.clear();
      this.settings = DEFAULT_SETTINGS;
      this.updateForm();
      this.updateStorageInfo();
      this.showNotification('All data cleared successfully', 'success');
    } catch (error) {
      console.error('Error clearing data:', error);
      this.showNotification('Error clearing data', 'error');
    }
  }

  async exportData() {
    try {
      const data = await storage.exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `docs-it-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.showNotification('Data exported successfully', 'success');
    } catch (error) {
      console.error('Error exporting data:', error);
      this.showNotification('Error exporting data', 'error');
    }
  }

  importData() {
    document.getElementById('importFile').click();
  }

  async handleImportFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const success = await storage.importData(text);

      if (success) {
        await this.loadSettings();
        this.updateStorageInfo();
        this.showNotification('Data imported successfully', 'success');
      } else {
        this.showNotification('Error importing data', 'error');
      }
    } catch (error) {
      console.error('Error importing data:', error);
      this.showNotification('Error importing data', 'error');
    }

    // Clear file input
    event.target.value = '';
  }

  async updateStorageInfo() {
    try {
      const storageInfo = await storage.getStorageInfo();
      const usedMB = (storageInfo.bytesInUse / 1024 / 1024).toFixed(2);
      const totalMB = (storageInfo.quotaBytes / 1024 / 1024).toFixed(2);
      const percentage = storageInfo.usagePercentage;

      document.getElementById('storageUsed').textContent = `${usedMB} MB`;
      document.getElementById('storageTotal').textContent = `${totalMB} MB`;
      document.getElementById('storageProgress').style.width = `${percentage}%`;
    } catch (error) {
      console.error('Error getting storage info:', error);
    }
  }

  applyTheme() {
    const theme = this.settings.theme;
    const root = document.documentElement;

    if (theme === 'dark') {
      root.style.setProperty('--bg-color', '#1a202c');
      root.style.setProperty('--text-color', '#e2e8f0');
    } else if (theme === 'light') {
      root.style.setProperty('--bg-color', '#ffffff');
      root.style.setProperty('--text-color', '#2d3748');
    } else {
      // System theme
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.style.setProperty('--bg-color', prefersDark ? '#1a202c' : '#ffffff');
      root.style.setProperty('--text-color', prefersDark ? '#e2e8f0' : '#2d3748');
    }
  }

  showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Add styles
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 600;
      z-index: 10000;
      max-width: 300px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      animation: slideIn 0.3s ease-out;
    `;

    // Set background color based on type
    switch (type) {
      case 'success':
        notification.style.background = '#48bb78';
        break;
      case 'error':
        notification.style.background = '#f56565';
        break;
      case 'warning':
        notification.style.background = '#ed8936';
        break;
      default:
        notification.style.background = '#4299e1';
    }

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      @keyframes slideOut {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(100%);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove notification after 3 seconds
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => {
        document.body.removeChild(notification);
        document.head.removeChild(style);
      }, 300);
    }, 3000);
  }
}

// Initialize options page when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new OptionsManager();
});