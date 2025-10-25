// Import shared utilities
import { API_BASE_URL, STORAGE_KEYS } from '../shared/constants.js';
import { storage } from '../shared/storage.js';
import { api } from '../shared/api.js';

class SidePanel {
  constructor() {
    this.isAuthenticated = false;
    this.currentUser = null;
    this.isRecording = false;
    this.recordingStartTime = null;
    this.currentSection = 'dashboard';
    this.documents = [];
    this.filteredDocuments = [];
    this.recordingInterval = null;

    this.init();
  }

  async init() {
    // Check if Side Panel API is available
    if (!chrome.sidePanel) {
      this.showError('Side Panel API not available. Please update to Chrome 116+ for the full experience.');
      return;
    }

    this.setupEventListeners();
    await this.checkAuthStatus();
    await this.loadUserData();
    this.setupKeyboardShortcuts();
    this.startAutoRefresh();
    this.restoreCollapseStates();
  }

  // Helper method to send messages with timeout
  async sendMessageWithTimeout(message, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Message timeout - no response received'));
      }, timeoutMs);

      chrome.runtime.sendMessage(message, (response) => {
        clearTimeout(timeout);
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  async sendMessageToTab(tabId, message, timeoutMs = 5000) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Tab message timeout - no response received'));
      }, timeoutMs);

      chrome.tabs.sendMessage(tabId, message, (response) => {
        clearTimeout(timeout);
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const section = e.currentTarget.dataset.section;
        if (section) {
          this.navigateToSection(section);
        }
      });
    });

    // Auth buttons
    document.getElementById('loginBtn')?.addEventListener('click', () => this.handleLogin());
    document.getElementById('signupBtn')?.addEventListener('click', () => this.handleSignup());
    document.getElementById('logoutNav')?.addEventListener('click', (e) => {
      e.preventDefault();
      this.handleLogout();
    });

    // Recording controls
    document.getElementById('startRecordingBtn')?.addEventListener('click', () => this.startRecording());
    document.getElementById('stopRecordingBtn')?.addEventListener('click', () => this.stopRecording());

    // Quick actions
    document.getElementById('screenshotBtn')?.addEventListener('click', () => this.takeScreenshot());
    document.getElementById('quickScreenshot')?.addEventListener('click', () => this.takeScreenshot());
    document.getElementById('burstModeBtn')?.addEventListener('click', () => this.takeBurstScreenshots());

    // Document management
    document.getElementById('viewAllDocs')?.addEventListener('click', () => this.navigateToSection('documents'));
    document.getElementById('documentSearch')?.addEventListener('input', (e) => this.filterDocuments(e.target.value));
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
    });
    document.getElementById('sortDocuments')?.addEventListener('change', (e) => this.sortDocuments(e.target.value));

    // Settings
    document.getElementById('autoSave')?.addEventListener('change', (e) => this.updateSetting('autoSave', e.target.checked));
    document.getElementById('showNotifications')?.addEventListener('change', (e) => this.updateSetting('showNotifications', e.target.checked));
    document.getElementById('videoQuality')?.addEventListener('change', (e) => this.updateSetting('videoQuality', e.target.value));
    document.getElementById('frameRate')?.addEventListener('change', (e) => this.updateSetting('frameRate', e.target.value));

    // Recording options
    document.getElementById('recordAudio')?.addEventListener('change', (e) => this.updateRecordingOption('recordAudio', e.target.checked));
    document.getElementById('highlightClicks')?.addEventListener('change', (e) => this.updateRecordingOption('highlightClicks', e.target.checked));
    document.getElementById('autoScroll')?.addEventListener('change', (e) => this.updateRecordingOption('autoScroll', e.target.checked));

    // Collapsible sections
    document.querySelectorAll('.collapse-toggle').forEach(toggle => {
      toggle.addEventListener('click', (e) => this.toggleCollapse(e.target.closest('.collapse-toggle').dataset.target));
    });
  }

  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl/Cmd + R: Start/Stop recording
      if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        if (this.isRecording) {
          this.stopRecording();
        } else {
          this.startRecording();
        }
      }

      // Ctrl/Cmd + S: Take screenshot
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        this.takeScreenshot();
      }

      // Ctrl/Cmd + D: Navigate to documents
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        this.navigateToSection('documents');
      }

      // Escape: Stop recording or go to dashboard
      if (e.key === 'Escape') {
        if (this.isRecording) {
          this.stopRecording();
        } else {
          this.navigateToSection('dashboard');
        }
      }
    });
  }

  startAutoRefresh() {
    // Refresh data every 30 seconds
    setInterval(async () => {
      if (this.isAuthenticated) {
        await this.loadUserData();
      }
    }, 30000);
  }

  navigateToSection(section) {
    if (!this.isAuthenticated && section !== 'auth') {
      section = 'auth';
    }

    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`)?.classList.add('active');

    // Update content sections
    document.querySelectorAll('.content-section').forEach(sec => {
      sec.style.display = 'none';
    });
    document.getElementById(`${section}Section`).style.display = 'flex';

    this.currentSection = section;
    this.updateSectionData();
  }

  updateSectionData() {
    switch (this.currentSection) {
      case 'dashboard':
        this.updateRecordingUI();
        break;
      case 'documents':
        this.loadDocuments();
        break;
      case 'recording':
        this.updateRecordingOptions();
        break;
      case 'settings':
        this.loadSettings();
        break;
    }
  }

  async checkAuthStatus() {
    try {
      const token = await storage.get(STORAGE_KEYS.AUTH_TOKEN);
      const user = await storage.get(STORAGE_KEYS.USER_DATA);

      if (token && user) {
        this.isAuthenticated = true;
        this.currentUser = user;
        this.showMainInterface();
      } else {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.showAuthInterface();
      }

      this.updateUserStatus();
    } catch (error) {
      console.error('Error checking auth status:', error);
      this.showAuthInterface();
    }
  }

  showAuthInterface() {
    this.navigateToSection('auth');
    document.getElementById('logoutNav').style.display = 'none';
  }

  showMainInterface() {
    this.navigateToSection('dashboard');
    document.getElementById('logoutNav').style.display = 'flex';
  }

  updateUserStatus() {
    const statusIndicator = document.querySelector('.status-indicator');
    const statusText = document.querySelector('.status-text');

    if (this.isAuthenticated) {
      statusIndicator.classList.add('online');
      statusIndicator.classList.remove('offline');
      statusText.textContent = this.currentUser?.email || 'Connected';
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
        this.updateUsageInfo();
      }

      // Load documents if in documents section
      if (this.currentSection === 'documents') {
        await this.loadDocuments();
      }

      // Update recording status
      this.updateRecordingUI();
    } catch (error) {
      console.error('Error loading user data:', error);
      this.showAuthInterface();
    }
  }

  updateUsageInfo() {
    if (this.currentUser?.usage) {
      document.getElementById('docsThisMonth').textContent = this.currentUser.usage.currentPeriodUsage || 0;
      document.getElementById('planType').textContent = this.currentUser.subscription.plan || 'Free';
    }
  }

  updateRecordingUI() {
    const statusCard = document.getElementById('recordingStatus');
    const statusDot = statusCard.querySelector('.status-dot');
    const statusText = statusCard.querySelector('.status-text');
    const startBtn = document.getElementById('startRecordingBtn');
    const stopBtn = document.getElementById('stopRecordingBtn');
    const timer = document.getElementById('recordingTimer');
    const timerText = document.getElementById('recordingTime');

    if (this.isRecording) {
      statusDot.classList.remove('idle');
      statusDot.classList.add('recording');
      statusText.textContent = 'Recording';
      startBtn.style.display = 'none';
      stopBtn.style.display = 'flex';
      timer.style.display = 'flex';

      // Update timer
      if (this.recordingStartTime) {
        this.recordingInterval = setInterval(() => {
          const elapsed = Math.floor((Date.now() - this.recordingStartTime) / 1000);
          const minutes = Math.floor(elapsed / 60);
          const seconds = elapsed % 60;
          timerText.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
      }
    } else {
      statusDot.classList.add('idle');
      statusDot.classList.remove('recording');
      statusText.textContent = 'Ready';
      startBtn.style.display = 'flex';
      stopBtn.style.display = 'none';
      timer.style.display = 'none';

      if (this.recordingInterval) {
        clearInterval(this.recordingInterval);
        this.recordingInterval = null;
      }
    }
  }

  async handleLogin() {
    this.showLoading('Connecting...');
    try {
      const loginUrl = `${API_BASE_URL}/auth/chrome-login`;
      chrome.tabs.create({ url: loginUrl });

      await this.waitForAuth('LOGIN_SUCCESS');
      this.hideLoading();
    } catch (error) {
      console.error('Error initiating login:', error);
      this.hideLoading();
      this.showToast('Failed to initiate login. Please try again.', 'error');
    }
  }

  async handleSignup() {
    this.showLoading('Creating account...');
    try {
      const signupUrl = `${API_BASE_URL}/auth/chrome-signup`;
      chrome.tabs.create({ url: signupUrl });

      await this.waitForAuth('SIGNUP_SUCCESS');
      this.hideLoading();
    } catch (error) {
      console.error('Error initiating signup:', error);
      this.hideLoading();
      this.showToast('Failed to initiate signup. Please try again.', 'error');
    }
  }

  async waitForAuth(expectedType) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Auth timeout'));
      }, 300000); // 5 minutes

      const checkAuth = () => {
        chrome.tabs.query({}, (tabs) => {
          const authTab = tabs.find(tab =>
            tab.url && (tab.url.includes('/auth/chrome-login') || tab.url.includes('/auth/chrome-signup'))
          );

          if (authTab) {
            chrome.scripting.executeScript({
              target: { tabId: authTab.id },
              func: () => {
                const authData = localStorage.getItem('chrome_extension_auth');
                return authData ? JSON.parse(authData) : null;
              }
            }, (results) => {
              if (results && results[0] && results[0].result) {
                const authData = results[0].result;
                if (authData.type === expectedType) {
                  this.handleLoginSuccess(authData.data);
                  chrome.tabs.remove(authTab.id);
                  clearTimeout(timeout);
                  resolve();
                  return;
                }
              }
              setTimeout(checkAuth, 1000);
            });
          } else {
            setTimeout(checkAuth, 1000);
          }
        });
      };

      setTimeout(checkAuth, 1000);
    });
  }

  async handleLoginSuccess(userData) {
    await storage.set(STORAGE_KEYS.AUTH_TOKEN, userData.accessToken);
    await storage.set(STORAGE_KEYS.REFRESH_TOKEN, userData.refreshToken);
    await storage.set(STORAGE_KEYS.USER_DATA, userData.user);

    this.isAuthenticated = true;
    this.currentUser = userData.user;

    this.showMainInterface();
    this.updateUserStatus();
    await this.loadUserData();
    this.showToast('Successfully connected!', 'success');
  }

  async handleLogout() {
    try {
      await storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      await storage.remove(STORAGE_KEYS.REFRESH_TOKEN);
      await storage.remove(STORAGE_KEYS.USER_DATA);

      this.isAuthenticated = false;
      this.currentUser = null;
      this.isRecording = false;

      this.showAuthInterface();
      this.updateUserStatus();
      this.updateRecordingUI();
      this.showToast('Successfully logged out', 'info');
    } catch (error) {
      console.error('Error during logout:', error);
      this.showToast('Error during logout. Please try again.', 'error');
    }
  }

  async startRecording() {
    this.showLoading('Starting recording...');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Send START_RECORDING message to background script first
      const response = await this.sendMessageWithTimeout({
        type: 'START_RECORDING',
        tabId: tab.id,
        url: tab.url
      });

      if (response && response.success) {
        this.isRecording = true;
        this.recordingStartTime = Date.now();
        this.updateRecordingUI();

        this.showToast('Recording started!', 'success');
      } else {
        throw new Error(response?.error || 'Failed to start recording');
      }
      this.hideLoading();
    } catch (error) {
      console.error('Error starting recording:', error);
      this.hideLoading();

      if (error.message.includes('Could not establish connection') ||
          error.message.includes('Receiving end does not exist') ||
          error.message.includes('Message timeout')) {
        await this.injectContentScript();
        this.showToast('Extension not responding. Please refresh the page and try again.', 'error');
      } else {
        this.showToast(`Failed to start recording: ${error.message}`, 'error');
      }
    }
  }

  async stopRecording() {
    this.showLoading('Stopping recording...');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

      // Send STOP_RECORDING message to content script first
      let response;
      try {
        response = await this.sendMessageToTab(tab.id, {
          type: 'STOP_RECORDING'
        });
      } catch (contentError) {
        console.warn('Content script communication failed during stop:', contentError);
        response = { success: true, data: null }; // Assume success if we can't communicate
      }

      if (response && response.success) {
        this.isRecording = false;
        this.recordingStartTime = null;
        this.updateRecordingUI();


        await this.loadUserData();
        this.showToast('Recording saved successfully!', 'success');
      } else {
        throw new Error(response?.error || 'Failed to stop recording');
      }
      this.hideLoading();
    } catch (error) {
      console.error('Error stopping recording:', error);
      this.hideLoading();
      this.showToast(`Failed to stop recording: ${error.message}`, 'error');
    }
  }

  async takeScreenshot() {
    this.showLoading('Taking screenshot...');
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const dataUrl = await chrome.tabs.captureVisibleTab();

      try {
        await this.sendMessageWithTimeout({
          type: 'SCREENSHOT_CAPTURED',
          tabId: tab.id,
          screenshot: dataUrl
        });
      } catch (messageError) {
        console.warn('Failed to send screenshot to background:', messageError);
        // Continue anyway since screenshot was captured
      }

      this.showToast('Screenshot captured!', 'success');
      this.hideLoading();
    } catch (error) {
      console.error('Error taking screenshot:', error);
      this.hideLoading();
      this.showToast('Failed to take screenshot. Please try again.', 'error');
    }
  }

  async takeBurstScreenshots() {
    this.showLoading('Taking burst screenshots...');
    try {
      for (let i = 0; i < 5; i++) {
        await new Promise(resolve => setTimeout(resolve, 500));
        await this.takeScreenshot();
      }
      this.hideLoading();
      this.showToast('5 screenshots captured!', 'success');
    } catch (error) {
      console.error('Error taking burst screenshots:', error);
      this.hideLoading();
      this.showToast('Failed to take burst screenshots.', 'error');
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

  async loadDocuments() {
    try {
      const response = await api.get('/documents', {
        page: 1,
        limit: 50
      });

      if (response.success) {
        this.documents = response.data.data;
        this.filteredDocuments = [...this.documents];
        this.updateDocumentsCount();
        this.renderDocuments();
      }
    } catch (error) {
      console.error('Error loading documents:', error);
      this.showToast('Failed to load documents.', 'error');
    }
  }

  updateDocumentsCount() {
    const badge = document.getElementById('documentsCount');
    if (badge) {
      badge.textContent = this.documents.length;
      badge.style.display = this.documents.length > 0 ? 'block' : 'none';
    }
  }

  filterDocuments(query) {
    if (!query.trim()) {
      this.filteredDocuments = [...this.documents];
    } else {
      const lowercaseQuery = query.toLowerCase();
      this.filteredDocuments = this.documents.filter(doc =>
        doc.title.toLowerCase().includes(lowercaseQuery) ||
        doc.description?.toLowerCase().includes(lowercaseQuery)
      );
    }
    this.renderDocuments();
  }

  setFilter(filter) {
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

    if (filter === 'all') {
      this.filteredDocuments = [...this.documents];
    } else {
      this.filteredDocuments = this.documents.filter(doc => doc.status === filter);
    }
    this.renderDocuments();
  }

  sortDocuments(sortBy) {
    switch (sortBy) {
      case 'newest':
        this.filteredDocuments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        this.filteredDocuments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'title':
        this.filteredDocuments.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    this.renderDocuments();
  }

  renderDocuments() {
    const container = document.getElementById('documentsList');

    if (this.filteredDocuments.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <span class="empty-icon">📄</span>
          <p>No documents found</p>
          <p class="empty-sublabel">Try adjusting your search or filters</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.filteredDocuments.map(doc => `
      <div class="document-item" data-id="${doc.id}">
        <div class="document-thumbnail">
          <div class="thumbnail-placeholder">
            <span class="thumbnail-icon">📄</span>
            <span class="thumbnail-duration">${doc.duration || '0s'}</span>
          </div>
        </div>
        <div class="document-content">
          <div class="document-title">${doc.title}</div>
          <div class="document-meta">
            <span class="status-badge status-${doc.status}">${doc.status}</span>
            <span class="meta-separator">•</span>
            <span class="meta-item">${new Date(doc.createdAt).toLocaleDateString()}</span>
            <span class="meta-separator">•</span>
            <span class="meta-item">${doc.screenshotCount || 0} screenshots</span>
          </div>
          <div class="document-preview">
            <span class="preview-text">${doc.description || 'No description available'}</span>
          </div>
        </div>
        <div class="document-actions">
          <button class="action-btn" title="Open Document" data-action="open">
            <span class="action-icon">🔗</span>
            <span class="action-label">Open</span>
          </button>
          <button class="action-btn" title="Download" data-action="download">
            <span class="action-icon">⬇️</span>
            <span class="action-label">Download</span>
          </button>
          <button class="action-btn" title="Share" data-action="share">
            <span class="action-icon">📤</span>
            <span class="action-label">Share</span>
          </button>
          <button class="action-btn danger" title="Delete" data-action="delete">
            <span class="action-icon">🗑️</span>
            <span class="action-label">Delete</span>
          </button>
        </div>
      </div>
    `).join('');

    // Add click handlers
    container.querySelectorAll('.document-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (!e.target.closest('.document-actions')) {
          const docId = item.dataset.id;
          this.openDocument(docId);
        }
      });

      // Add action handlers
      const actions = item.querySelectorAll('.action-btn');
      actions.forEach(action => {
        action.addEventListener('click', (e) => {
          e.stopPropagation();
          const actionType = action.dataset.action;
          const docId = item.dataset.id;
          this.handleDocumentAction(docId, actionType);
        });
      });
    });
  }

  openDocument(docId) {
    const url = `${API_BASE_URL}/documents/${docId}`;
    chrome.tabs.create({ url });
  }

  async downloadDocument(docId) {
    try {
      this.showLoading('Preparing download...');
      const response = await api.get(`/documents/${docId}/download`);
      if (response.success) {
        chrome.downloads.download({
          url: response.data.downloadUrl,
          filename: response.data.filename
        });
        this.showToast('Download started!', 'success');
      }
      this.hideLoading();
    } catch (error) {
      console.error('Error downloading document:', error);
      this.hideLoading();
      this.showToast('Failed to download document.', 'error');
    }
  }

  async handleDocumentAction(docId, actionType) {
    switch (actionType) {
      case 'open':
        this.openDocument(docId);
        break;
      case 'download':
        await this.downloadDocument(docId);
        break;
      case 'share':
        await this.shareDocument(docId);
        break;
      case 'delete':
        await this.deleteDocument(docId);
        break;
      default:
        console.warn('Unknown document action:', actionType);
    }
  }

  async shareDocument(docId) {
    try {
      this.showLoading('Generating share link...');
      const response = await api.post(`/documents/${docId}/share`);
      if (response.success) {
        const shareUrl = response.data.shareUrl;
        await navigator.clipboard.writeText(shareUrl);
        this.showToast('Share link copied to clipboard!', 'success');
      }
      this.hideLoading();
    } catch (error) {
      console.error('Error sharing document:', error);
      this.hideLoading();
      this.showToast('Failed to share document.', 'error');
    }
  }

  async deleteDocument(docId) {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      this.showLoading('Deleting document...');
      const response = await api.delete(`/documents/${docId}`);
      if (response.success) {
        this.documents = this.documents.filter(doc => doc.id !== docId);
        this.filteredDocuments = this.filteredDocuments.filter(doc => doc.id !== docId);
        this.renderDocuments();
        this.updateDocumentsCount();
        this.showToast('Document deleted successfully!', 'success');
      }
      this.hideLoading();
    } catch (error) {
      console.error('Error deleting document:', error);
      this.hideLoading();
      this.showToast('Failed to delete document.', 'error');
    }
  }

  updateRecordingOptions() {
    // Load saved recording options
    chrome.storage.local.get(['recordingOptions'], (result) => {
      const options = result.recordingOptions || {};

      document.getElementById('recordAudio').checked = options.recordAudio !== false;
      document.getElementById('highlightClicks').checked = options.highlightClicks !== false;
      document.getElementById('autoScroll').checked = options.autoScroll !== false;
    });
  }

  updateRecordingOption(option, value) {
    chrome.storage.local.get(['recordingOptions'], (result) => {
      const options = result.recordingOptions || {};
      options[option] = value;
      chrome.storage.local.set({ recordingOptions: options });
    });
  }

  loadSettings() {
    chrome.storage.local.get(['settings'], (result) => {
      const settings = result.settings || {};

      document.getElementById('autoSave').checked = settings.autoSave !== false;
      document.getElementById('showNotifications').checked = settings.showNotifications !== false;
      document.getElementById('videoQuality').value = settings.videoQuality || 'medium';
      document.getElementById('frameRate').value = settings.frameRate || '30';
    });
  }

  updateSetting(setting, value) {
    chrome.storage.local.get(['settings'], (result) => {
      const settings = result.settings || {};
      settings[setting] = value;
      chrome.storage.local.set({ settings: settings });
    });
  }

  showLoading(text = 'Loading...') {
    const overlay = document.getElementById('loadingOverlay');
    const loadingText = overlay.querySelector('.loading-text');
    loadingText.textContent = text;
    overlay.style.display = 'flex';
  }

  hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
  }

  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 3000);
  }

  toggleCollapse(targetId) {
    const content = document.getElementById(targetId);
    const toggle = document.querySelector(`[data-target="${targetId}"]`);

    if (content.classList.contains('expanded')) {
      content.classList.remove('expanded');
      content.classList.add('collapsed');
      toggle.classList.add('collapsed');
    } else {
      content.classList.remove('collapsed');
      content.classList.add('expanded');
      toggle.classList.remove('collapsed');
    }

    // Save collapse state
    const collapsedSections = JSON.parse(localStorage.getItem('collapsedSections') || '[]');
    if (content.classList.contains('collapsed')) {
      if (!collapsedSections.includes(targetId)) {
        collapsedSections.push(targetId);
      }
    } else {
      const index = collapsedSections.indexOf(targetId);
      if (index > -1) {
        collapsedSections.splice(index, 1);
      }
    }
    localStorage.setItem('collapsedSections', JSON.stringify(collapsedSections));
  }

  restoreCollapseStates() {
    const collapsedSections = JSON.parse(localStorage.getItem('collapsedSections') || '[]');
    collapsedSections.forEach(sectionId => {
      const content = document.getElementById(sectionId);
      const toggle = document.querySelector(`[data-target="${sectionId}"]`);
      if (content && toggle) {
        content.classList.remove('expanded');
        content.classList.add('collapsed');
        toggle.classList.add('collapsed');
      }
    });
  }

  showError(message) {
    // Hide main interface and show error
    document.querySelectorAll('.content-section').forEach(section => {
      section.style.display = 'none';
    });

    const mainContent = document.querySelector('.main-content');
    mainContent.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <h2>Side Panel Not Available</h2>
        <p>${message}</p>
        <div class="error-actions">
          <button class="btn btn-secondary" onclick="window.close()">Close</button>
          <button class="btn btn-primary" onclick="chrome.tabs.create({url: 'https://www.google.com/chrome/'})">
            Update Chrome
          </button>
        </div>
      </div>
    `;
  }
}

// Initialize side panel when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new SidePanel();
});
