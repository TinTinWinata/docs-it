import { STORAGE_KEYS } from './constants.js';

class StorageManager {
  // Helper to get STORAGE_KEYS (for runtime compatibility)
  getStorageKeys() {
    return (typeof window !== 'undefined' && window.DocsItConstants)
      ? window.DocsItConstants.STORAGE_KEYS
      : STORAGE_KEYS;
  }
  // Chrome storage wrapper with async/await support
  async get(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key]);
      });
    });
  }

  async set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => {
        resolve();
      });
    });
  }

  async remove(key) {
    return new Promise((resolve) => {
      chrome.storage.local.remove([key], () => {
        resolve();
      });
    });
  }

  async clear() {
    return new Promise((resolve) => {
      chrome.storage.local.clear(() => {
        resolve();
      });
    });
  }

  async getAll() {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (result) => {
        resolve(result);
      });
    });
  }

  // Session storage for temporary data
  async getSession(key) {
    return new Promise((resolve) => {
      chrome.storage.session.get([key], (result) => {
        resolve(result[key]);
      });
    });
  }

  async setSession(key, value) {
    return new Promise((resolve) => {
      chrome.storage.session.set({ [key]: value }, () => {
        resolve();
      });
    });
  }

  // Settings management
  async getSettings() {
    const storageKeys = this.getStorageKeys();
    const settings = await this.get(storageKeys.SETTINGS);
    return { ...this.getDefaultSettings(), ...settings };
  }

  async updateSettings(updates) {
    const currentSettings = await this.getSettings();
    const newSettings = { ...currentSettings, ...updates };
    const storageKeys = this.getStorageKeys();
    await this.set(storageKeys.SETTINGS, newSettings);
    return newSettings;
  }

  async resetSettings() {
    const storageKeys = this.getStorageKeys();
    await this.set(storageKeys.SETTINGS, this.getDefaultSettings());
    return this.getDefaultSettings();
  }

  getDefaultSettings() {
    return {
      autoCaptureScreenshots: true,
      screenshotQuality: 0.8,
      maxRecordingDuration: 1800000,
      enableNotifications: true,
      theme: 'light',
      apiBaseUrl: 'http://localhost:3001/api'
    };
  }

  // Authentication helpers
  async isAuthenticated() {
    const storageKeys = this.getStorageKeys();
    const token = await this.get(storageKeys.AUTH_TOKEN);
    const user = await this.get(storageKeys.USER_DATA);
    return !!(token && user);
  }

  async getAuthHeaders() {
    const storageKeys = this.getStorageKeys();
    const token = await this.get(storageKeys.AUTH_TOKEN);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async clearAuth() {
    const storageKeys = this.getStorageKeys();
    await Promise.all([
      this.remove(storageKeys.AUTH_TOKEN),
      this.remove(storageKeys.REFRESH_TOKEN),
      this.remove(storageKeys.USER_DATA)
    ]);
  }

  // Recording state management
  async getRecordingState() {
    const storageKeys = this.getStorageKeys();
    return await this.get(storageKeys.RECORDING_STATE) || {
      isRecording: false,
      startTime: null,
      tabId: null,
      steps: []
    };
  }

  async updateRecordingState(updates) {
    const currentState = await this.getRecordingState();
    const newState = { ...currentState, ...updates };
    const storageKeys = this.getStorageKeys();
    await this.set(storageKeys.RECORDING_STATE, newState);
    return newState;
  }

  async clearRecordingState() {
    const storageKeys = this.getStorageKeys();
    await this.remove(storageKeys.RECORDING_STATE);
  }

  // Data validation helpers
  async validateData(key, schema) {
    const data = await this.get(key);
    if (!data) return { valid: false, errors: ['No data found'] };

    const errors = [];
    // Basic validation - can be extended with proper schema validation
    if (schema.required) {
      schema.required.forEach(field => {
        if (!data[field]) {
          errors.push(`Missing required field: ${field}`);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      data
    };
  }

  // Storage quota management
  async getStorageInfo() {
    return new Promise((resolve) => {
      chrome.storage.local.getBytesInUse((bytesInUse) => {
        chrome.storage.local.getBytesInUse(null, (totalBytesInUse) => {
          chrome.storage.local.QUOTA_BYTES_PER_ITEM = 8192; // 8KB per item
          resolve({
            bytesInUse,
            totalBytesInUse,
            quotaBytes: chrome.storage.local.QUOTA_BYTES,
            usagePercentage: (bytesInUse / chrome.storage.local.QUOTA_BYTES) * 100
          });
        });
      });
    });
  }

  // Cleanup old data
  async cleanupOldData(maxAge = 30 * 24 * 60 * 60 * 1000) { // 30 days
    const allData = await this.getAll();
    const now = Date.now();

    Object.keys(allData).forEach(key => {
      const data = allData[key];
      if (data && data.timestamp && (now - data.timestamp) > maxAge) {
        this.remove(key);
      }
    });
  }

  // Migration helpers
  async migrateStorage() {
    const version = await this.get('storage_version');
    const currentVersion = 1;

    if (version < currentVersion) {
      // Perform migration logic here
      switch (version) {
        case 0: // Initial version
          await this.migrateToV1();
          break;
        // Add future migration cases here
      }

      await this.set('storage_version', currentVersion);
    }
  }

  async migrateToV1() {
    // Migration logic from version 0 to 1
    console.log('Migrating storage to version 1');

    // Example: Rename old keys
    const oldUserData = await this.get('user_data');
    if (oldUserData) {
      const storageKeys = this.getStorageKeys();
      await this.set(storageKeys.USER_DATA, oldUserData);
      await this.remove('user_data');
    }
  }

  // Debug helper
  async exportData() {
    const data = await this.getAll();
    return JSON.stringify(data, null, 2);
  }

  async importData(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      await this.clear();

      // Import data in chunks to avoid quota issues
      const entries = Object.entries(data);
      for (const [key, value] of entries) {
        await this.set(key, value);
      }

      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
}

// Create storage instance
const storage = new StorageManager();

// Export for build process (ES6 modules)
export { StorageManager, storage };
export default StorageManager;

// Make StorageManager and storage instance available globally at runtime
if (typeof window !== 'undefined') {
  window.StorageManager = StorageManager;
  window.storage = storage;
}