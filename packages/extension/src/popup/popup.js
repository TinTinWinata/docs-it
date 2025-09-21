// Import shared utilities
import { API_BASE_URL, STORAGE_KEYS } from '../shared/constants.js';
import { storage } from '../shared/storage.js';
import { api } from '../shared/api.js';

class Popup {
  constructor() {
    this.isAuthenticated = false;
    this.currentUser = null;
    this.isRecording = false;
    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.checkAuthStatus();
    await this.loadUserData();
  }

  setupEventListeners() {
    // Auth buttons
    document.getElementById('loginBtn')?.addEventListener('click', () => this.handleLogin());
    document.getElementById('signupBtn')?.addEventListener('click', () => this.handleSignup());
    document.getElementById('logoutLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.handleLogout();
    });

    // Recording controls
    document.getElementById('startRecordingBtn')?.addEventListener('click', () => this.startRecording());
    document.getElementById('stopRecordingBtn')?.addEventListener('click', () => this.stopRecording());

    // Quick actions
    document.getElementById('screenshotBtn')?.addEventListener('click', () => this.takeScreenshot());
    document.getElementById('settingsBtn')?.addEventListener('click', () => this.openSettings());

    // Footer links
    document.getElementById('helpLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.openHelp();
    });
    document.getElementById('feedbackLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.openFeedback();
    });
  }

  async checkAuthStatus() {
    try {
      const token = await storage.get(STORAGE_KEYS.AUTH_TOKEN);
      const user = await storage.get(STORAGE_KEYS.USER_DATA);

      if (token && user) {
        this.isAuthenticated = true;
        this.currentUser = user;
        this.showMainSection();
      } else {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.showAuthSection();
      }

      this.updateUserStatus();
    } catch (error) {
      console.error('Error checking auth status:', error);
      this.showAuthSection();
    }
  }

  showAuthSection() {
    document.getElementById('authSection').style.display = 'flex';
    document.getElementById('mainSection').style.display = 'none';
    document.getElementById('logoutLink').style.display = 'none';
  }

  showMainSection() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('mainSection').style.display = 'block';
    document.getElementById('logoutLink').style.display = 'inline';
  }

  updateUserStatus() {
    const statusIndicator = document.querySelector('.status-indicator');
    const statusText = document.querySelector('.status-text');

    if (this.isAuthenticated) {
      statusIndicator.classList.add('online');
      statusIndicator.classList.remove('offline');
      statusText.textContent = `Connected as ${this.currentUser?.email || 'User'}`;
    } else {
      statusIndicator.classList.remove('online');
      statusIndicator.classList.add('offline');
      statusText.textContent = 'Not Connected';
    }
  }

  async loadUserData() {
    if (!this.isAuthenticated) return;

    try {
      // Load user data
      const userResponse = await api.get('/users/me');
      if (userResponse.success) {
        this.currentUser = userResponse.data;
        await storage.set(STORAGE_KEYS.USER_DATA, this.currentUser);
      }

      // Load recent documents
      await this.loadRecentDocuments();

      // Update usage info
      this.updateUsageInfo();
    } catch (error) {
      console.error('Error loading user data:', error);
      this.showAuthSection();
    }
  }

  async loadRecentDocuments() {
    try {
      const response = await api.get('/documents', {
        page: 1,
        limit: 5
      });

      const documentsList = document.getElementById('documentsList');

      if (response.success && response.data.data.length > 0) {
        const documents = response.data.data;
        documentsList.innerHTML = documents.map(doc => `
          <div class="document-item" data-id="${doc.id}">
            <div class="document-title">${doc.title}</div>
            <div class="document-meta">
              ${doc.status} • ${new Date(doc.createdAt).toLocaleDateString()}
            </div>
          </div>
        `).join('');

        // Add click handlers
        documentsList.querySelectorAll('.document-item').forEach(item => {
          item.addEventListener('click', () => {
            const docId = item.dataset.id;
            this.openDocument(docId);
          });
        });
      } else {
        documentsList.innerHTML = `
          <div class="empty-state">
            <p>No documents yet. Start recording to create your first documentation!</p>
          </div>
        `;
      }
    } catch (error) {
      console.error('Error loading documents:', error);
      document.getElementById('documentsList').innerHTML = `
        <div class="empty-state">
          <p>Unable to load documents. Please try again.</p>
        </div>
      `;
    }
  }

  updateUsageInfo() {
    if (this.currentUser?.usage) {
      document.getElementById('usageCount').textContent = this.currentUser.usage.currentPeriodUsage;
      document.getElementById('planType').textContent = this.currentUser.subscription.plan;
    }
  }

  async handleLogin() {
    try {
      // Open login page in new tab
      const loginUrl = `${API_BASE_URL}/auth/chrome-login`;
      chrome.tabs.create({ url: loginUrl });

      // Set up listener for login success (with timeout)
      const checkLoginStatus = () => {
        // Check if the login tab is still open and poll for auth data
        chrome.tabs.query({}, (tabs) => {
          const loginTab = tabs.find(tab => tab.url && tab.url.includes('/auth/chrome-login'));
          if (loginTab) {
            // Inject content script to check localStorage
            chrome.scripting.executeScript({
              target: { tabId: loginTab.id },
              func: () => {
                const authData = localStorage.getItem('chrome_extension_auth');
                return authData ? JSON.parse(authData) : null;
              }
            }, (results) => {
              if (results && results[0] && results[0].result) {
                const authData = results[0].result;
                if (authData.type === 'LOGIN_SUCCESS') {
                  this.handleLoginSuccess(authData.data);
                  chrome.tabs.remove(loginTab.id);
                }
              } else {
                // Continue polling
                setTimeout(checkLoginStatus, 1000);
              }
            });
          }
        });
      };

      // Start polling after a short delay
      setTimeout(checkLoginStatus, 1000);
    } catch (error) {
      console.error('Error initiating login:', error);
    }
  }

  async handleSignup() {
    try {
      // Open signup page in new tab
      const signupUrl = `${API_BASE_URL}/auth/chrome-signup`;
      chrome.tabs.create({ url: signupUrl });

      // Set up listener for signup success (with timeout)
      const checkSignupStatus = () => {
        // Check if the signup tab is still open and poll for auth data
        chrome.tabs.query({}, (tabs) => {
          const signupTab = tabs.find(tab => tab.url && tab.url.includes('/auth/chrome-signup'));
          if (signupTab) {
            // Inject content script to check localStorage
            chrome.scripting.executeScript({
              target: { tabId: signupTab.id },
              func: () => {
                const authData = localStorage.getItem('chrome_extension_auth');
                return authData ? JSON.parse(authData) : null;
              }
            }, (results) => {
              if (results && results[0] && results[0].result) {
                const authData = results[0].result;
                if (authData.type === 'SIGNUP_SUCCESS') {
                  this.handleLoginSuccess(authData.data);
                  chrome.tabs.remove(signupTab.id);
                }
              } else {
                // Continue polling
                setTimeout(checkSignupStatus, 1000);
              }
            });
          }
        });
      };

      // Start polling after a short delay
      setTimeout(checkSignupStatus, 1000);
    } catch (error) {
      console.error('Error initiating signup:', error);
    }
  }

  async handleLoginSuccess(userData) {
    await storage.set(STORAGE_KEYS.AUTH_TOKEN, userData.accessToken);
    await storage.set(STORAGE_KEYS.REFRESH_TOKEN, userData.refreshToken);
    await storage.set(STORAGE_KEYS.USER_DATA, userData.user);

    this.isAuthenticated = true;
    this.currentUser = userData.user;

    this.showMainSection();
    this.updateUserStatus();
    await this.loadUserData();
  }

  async handleLogout() {
    try {
      await storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      await storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
      await storage.remove(STORAGE_KEYS.USER_DATA);

      this.isAuthenticated = false;
      this.currentUser = null;

      this.showAuthSection();
      this.updateUserStatus();
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  async startRecording() {
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Send message to content script to start recording
      const response = await chrome.tabs.sendMessage(tab.id, {
        type: 'START_RECORDING'
      });

      if (response && response.success) {
        this.isRecording = true;
        this.updateRecordingUI();

        // Notify background script
        chrome.runtime.sendMessage({
          type: 'RECORDING_STARTED',
          tabId: tab.id,
          url: tab.url
        });
      }
    } catch (error) {
      console.error('Error starting recording:', error);

      // If content script is not injected, inject it
      if (error.message.includes('Could not establish connection')) {
        await this.injectContentScript();
        setTimeout(() => this.startRecording(), 500);
      }
    }
  }

  async stopRecording() {
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Send message to content script to stop recording
      const response = await chrome.tabs.sendMessage(tab.id, {
        type: 'STOP_RECORDING'
      });

      if (response && response.success) {
        this.isRecording = false;
        this.updateRecordingUI();

        // Notify background script
        chrome.runtime.sendMessage({
          type: 'RECORDING_STOPPED',
          tabId: tab.id,
          recordingData: response.data
        });

        // Reload recent documents
        await this.loadRecentDocuments();
      }
    } catch (error) {
      console.error('Error stopping recording:', error);
    }
  }

  updateRecordingUI() {
    const startBtn = document.getElementById('startRecordingBtn');
    const stopBtn = document.getElementById('stopRecordingBtn');

    if (this.isRecording) {
      startBtn.style.display = 'none';
      stopBtn.style.display = 'inline-flex';
    } else {
      startBtn.style.display = 'inline-flex';
      stopBtn.style.display = 'none';
    }
  }

  async takeScreenshot() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Take screenshot
      const dataUrl = await chrome.tabs.captureVisibleTab();

      // Send to background script for processing
      chrome.runtime.sendMessage({
        type: 'SCREENSHOT_CAPTURED',
        tabId: tab.id,
        screenshot: dataUrl
      });
    } catch (error) {
      console.error('Error taking screenshot:', error);
    }
  }

  async injectContentScript() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content/content.js']
      });
    } catch (error) {
      console.error('Error injecting content script:', error);
    }
  }

  openSettings() {
    chrome.runtime.openOptionsPage();
  }

  openDocument(docId) {
    const url = `${API_BASE_URL}/documents/${docId}`;
    chrome.tabs.create({ url });
  }

  openHelp() {
    const url = `${API_BASE_URL}/help`;
    chrome.tabs.create({ url });
  }

  openFeedback() {
    const url = `${API_BASE_URL}/feedback`;
    chrome.tabs.create({ url });
  }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new Popup();
});