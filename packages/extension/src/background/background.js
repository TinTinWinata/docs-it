// Background service worker for Chrome extension
import { storage } from '../shared/storage.js';
import { api } from '../shared/api.js';
import { MESSAGE_TYPES, RECORDING_STATES } from '../shared/constants.js';

class BackgroundService {
  constructor() {
    this.recordingSessions = new Map();
    this.activeTabs = new Map();
    this.isOnline = navigator.onLine;
    this.queuedRequests = [];

    this.init();
  }

  init() {
    console.log('Docs-It background service worker initialized');

    // Set up message listeners
    this.setupMessageListeners();

    // Set up event listeners
    this.setupEventListeners();

    // Check authentication status
    this.checkAuthStatus();

    // Process any queued requests
    this.processQueuedRequests();

    // Set up periodic health checks
    this.startHealthChecks();
  }

  setupMessageListeners() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('Background service received message:', message.type);

      switch (message.type) {
        case MESSAGE_TYPES.START_RECORDING:
          this.handleStartRecording(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.STOP_RECORDING:
          this.handleStopRecording(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.PAUSE_RECORDING:
          this.handlePauseRecording(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.RESUME_RECORDING:
          this.handleResumeRecording(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.SCREENSHOT_CAPTURED:
          this.handleScreenshotCaptured(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.DOM_ACTION_RECORDED:
          this.handleDomActionRecorded(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.RECORDING_STARTED:
          this.handleRecordingStarted(message, sender, sendResponse);
          break;
        case MESSAGE_TYPES.RECORDING_STOPPED:
          this.handleRecordingStopped(message, sender, sendResponse);
          break;
        case 'LOGIN_SUCCESS':
          this.handleLoginSuccess(message, sender, sendResponse);
          break;
        case 'SIGNUP_SUCCESS':
          this.handleSignupSuccess(message, sender, sendResponse);
          break;
        case 'LOGOUT':
          this.handleLogout(message, sender, sendResponse);
          break;
        case 'GET_AUTH_STATUS':
          this.handleGetAuthStatus(message, sender, sendResponse);
          break;
        case 'GET_RECORDING_STATE':
          this.handleGetRecordingState(message, sender, sendResponse);
          break;
        case 'OPEN_SIDE_PANEL':
          this.handleOpenSidePanel(message, sender, sendResponse);
          break;
        default:
          console.warn('Unknown message type:', message.type);
          sendResponse({ success: false, error: 'Unknown message type' });
      }

      // Return true for async response
      return true;
    });
  }

  setupEventListeners() {
    // Listen for tab updates
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url) {
        this.handleTabUpdate(tabId, tab);
      }
    });

    // Listen for tab removal
    chrome.tabs.onRemoved.addListener((tabId) => {
      this.handleTabRemoved(tabId);
    });

    // Listen for online/offline events (service worker compatible)
    // Note: Service workers don't have window object, so we use navigator.onLine
    // and check periodically instead of event listeners

    // Listen for extension startup
    chrome.runtime.onStartup.addListener(() => {
      this.handleStartup();
    });

    chrome.runtime.onInstalled.addListener((details) => {
      this.handleInstall(details);
    });

    // Handle extension icon click
    chrome.action?.onClicked.addListener(async (tab) => {
      try {
        // Check if Side Panel API is available
        if (chrome.sidePanel) {
          await chrome.sidePanel.open({ windowId: tab.windowId });
        } else {
          console.error('Side Panel API not available - extension cannot function without side panel support');
        }
      } catch (error) {
        console.error('Error opening side panel:', error);
      }
    });
  }

  async checkAuthStatus() {
    try {
      const isAuthenticated = await storage.isAuthenticated();
      if (isAuthenticated) {
        // Verify token is still valid by making a test API call
        const user = await api.getCurrentUser();
        if (user.success) {
          await storage.set('user_data', user.data);
        } else {
          // Token is invalid, clear auth
          await storage.clearAuth();
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    }
  }

  async handleStartRecording(message, sender, sendResponse) {
    try {
      const { tabId, url } = message;

      // Check if user is authenticated
      const isAuthenticated = await storage.isAuthenticated();
      if (!isAuthenticated) {
        sendResponse({ success: false, error: 'Authentication required' });
        return;
      }

      // Create recording session
      const sessionId = this.generateSessionId();
      const session = {
        id: sessionId,
        tabId,
        url,
        startTime: Date.now(),
        status: RECORDING_STATES.RECORDING,
        steps: []
      };

      this.recordingSessions.set(sessionId, session);
      this.activeTabs.set(tabId, sessionId);

      // Start recording on server
      try {
        const recordingData = {
          url,
          title: `Recording at ${new Date().toLocaleString()}`,
          startTime: session.startTime
        };

        const response = await api.startRecording(recordingData);
        if (response.success) {
          session.recordingId = response.data.recordingId;
        }
      } catch (error) {
        console.warn('Failed to start recording on server:', error);
        // Continue with local recording
      }

      try {
        await chrome.tabs.sendMessage(tabId, {
          type: MESSAGE_TYPES.START_RECORDING,
          sessionId: sessionId,
          url: url
        });
        console.log('Started recording session:', sessionId);
      } catch (contentError) {
        console.warn('Failed to start content script recording:', contentError);
      }

      sendResponse({ success: true, sessionId });
    } catch (error) {
      console.error('Error starting recording:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleStopRecording(message, sender, sendResponse) {
    try {
      const { tabId, recordingData } = message;
      const sessionId = this.activeTabs.get(tabId);

      if (!sessionId) {
        sendResponse({ success: false, error: 'No active recording session' });
        return;
      }

      const session = this.recordingSessions.get(sessionId);
      if (!session) {
        sendResponse({ success: false, error: 'Recording session not found' });
        return;
      }

      // Send STOP_RECORDING to content script first
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: MESSAGE_TYPES.STOP_RECORDING,
          sessionId: sessionId
        });
      } catch (contentError) {
        console.warn('Failed to stop content script recording:', contentError);
      }

      // Stop recording on server
      if (session.recordingId) {
        try {
          const stopData = {
            ...recordingData,
            endTime: Date.now(),
            duration: Date.now() - session.startTime,
            steps: session.steps
          };

          await api.stopRecording(session.recordingId, stopData);
        } catch (error) {
          console.warn('Failed to stop recording on server:', error);
        }
      }

      // Clean up session
      this.recordingSessions.delete(sessionId);
      this.activeTabs.delete(tabId);

      console.log('Stopped recording session:', sessionId);
      sendResponse({ success: true, sessionId });
    } catch (error) {
      console.error('Error stopping recording:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handlePauseRecording(message, sender, sendResponse) {
    try {
      const { tabId } = message;
      const sessionId = this.activeTabs.get(tabId);

      if (sessionId) {
        const session = this.recordingSessions.get(sessionId);
        if (session) {
          session.status = RECORDING_STATES.PAUSED;
          session.pauseTime = Date.now();
        }
      }

      sendResponse({ success: true });
    } catch (error) {
      console.error('Error pausing recording:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleResumeRecording(message, sender, sendResponse) {
    try {
      const { tabId } = message;
      const sessionId = this.activeTabs.get(tabId);

      if (sessionId) {
        const session = this.recordingSessions.get(sessionId);
        if (session) {
          session.status = RECORDING_STATES.RECORDING;
          if (session.pauseTime) {
            session.pausedDuration = (session.pausedDuration || 0) + (Date.now() - session.pauseTime);
            session.pauseTime = null;
          }
        }
      }

      sendResponse({ success: true });
    } catch (error) {
      console.error('Error resuming recording:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleScreenshotCaptured(message, sender, sendResponse) {
    try {
      const { tabId, screenshot, screenshotId } = message;
      const sessionId = this.activeTabs.get(tabId);

      if (!sessionId) {
        sendResponse({ success: false, error: 'No active recording session' });
        return;
      }

      const session = this.recordingSessions.get(sessionId);
      if (!session) {
        sendResponse({ success: false, error: 'Recording session not found' });
        return;
      }

      // Upload screenshot to server
      let screenshotUrl = screenshot; // fallback to data URL
      try {
        const screenshotData = {
          imageData: screenshot,
          timestamp: Date.now(),
          tabId,
          sessionId
        };

        const response = await api.uploadScreenshot(screenshotData);
        if (response.success) {
          screenshotUrl = response.data.url;
        }
      } catch (error) {
        console.warn('Failed to upload screenshot:', error);
      }

      // Add screenshot step to session
      const screenshotStep = {
        type: 'screenshot',
        timestamp: Date.now(),
        data: {
          screenshotId: screenshotId || this.generateScreenshotId(),
          url: screenshotUrl
        }
      };

      session.steps.push(screenshotStep);

      // Notify content script
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: MESSAGE_TYPES.SCREENSHOT_CAPTURED,
          screenshotId: screenshotStep.data.screenshotId,
          screenshotUrl: screenshotStep.data.url
        });
      } catch (error) {
        console.warn('Failed to notify content script:', error);
      }

      sendResponse({ success: true, screenshotId: screenshotStep.data.screenshotId });
    } catch (error) {
      console.error('Error handling screenshot:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleDomActionRecorded(message, sender, sendResponse) {
    try {
      const { tabId, data: stepData } = message;
      const sessionId = this.activeTabs.get(tabId);

      if (!sessionId) {
        sendResponse({ success: false, error: 'No active recording session' });
        return;
      }

      const session = this.recordingSessions.get(sessionId);
      if (!session) {
        sendResponse({ success: false, error: 'Recording session not found' });
        return;
      }

      // Add step to session
      session.steps.push(stepData);

      // Send step to server if we're online
      if (this.isOnline && session.recordingId) {
        try {
          await api.addRecordingStep(session.recordingId, stepData);
        } catch (error) {
          console.warn('Failed to send step to server:', error);
          // Queue for later if server is unavailable
          this.queueRequest({
            type: 'addRecordingStep',
            sessionId,
            stepData
          });
        }
      } else {
        // Queue for when we're back online
        this.queueRequest({
          type: 'addRecordingStep',
          sessionId,
          stepData
        });
      }

      sendResponse({ success: true });
    } catch (error) {
      console.error('Error handling DOM action:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  handleRecordingStarted(message, sender, sendResponse) {
    console.log('Recording started:', message);
    sendResponse({ success: true });
  }

  handleRecordingStopped(message, sender, sendResponse) {
    console.log('Recording stopped:', message);
    sendResponse({ success: true });
  }

  async handleLoginSuccess(message, sender, sendResponse) {
    try {
      const { data } = message;
      await storage.set('auth_token', data.accessToken);
      await storage.set('refresh_token', data.refreshToken);
      await storage.set('user_data', data.user);

      // Process any queued requests
      this.processQueuedRequests();

      sendResponse({ success: true });
    } catch (error) {
      console.error('Error handling login success:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleSignupSuccess(message, sender, sendResponse) {
    try {
      const { data } = message;
      await storage.set('auth_token', data.accessToken);
      await storage.set('refresh_token', data.refreshToken);
      await storage.set('user_data', data.user);

      sendResponse({ success: true });
    } catch (error) {
      console.error('Error handling signup success:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleLogout(message, sender, sendResponse) {
    try {
      await storage.clearAuth();

      // Clear all recording sessions
      this.recordingSessions.clear();
      this.activeTabs.clear();
      this.queuedRequests = [];

      sendResponse({ success: true });
    } catch (error) {
      console.error('Error handling logout:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleGetAuthStatus(message, sender, sendResponse) {
    try {
      const isAuthenticated = await storage.isAuthenticated();
      const user = await storage.get('user_data');

      sendResponse({
        success: true,
        data: {
          isAuthenticated,
          user
        }
      });
    } catch (error) {
      console.error('Error getting auth status:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleGetRecordingState(message, sender, sendResponse) {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const sessionId = tab ? this.activeTabs.get(tab.id) : null;
      const session = sessionId ? this.recordingSessions.get(sessionId) : null;

      sendResponse({
        success: true,
        data: {
          isRecording: !!session,
          session: session ? {
            id: session.id,
            startTime: session.startTime,
            status: session.status,
            stepsCount: session.steps.length
          } : null
        }
      });
    } catch (error) {
      console.error('Error getting recording state:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  handleTabUpdate(tabId, tab) {
    // Handle tab URL changes during recording
    const sessionId = this.activeTabs.get(tabId);
    if (sessionId) {
      const session = this.recordingSessions.get(sessionId);
      if (session && session.url !== tab.url) {
        // Add navigation step
        session.steps.push({
          type: 'navigation',
          timestamp: Date.now(),
          data: {
            from: session.url,
            to: tab.url
          }
        });
        session.url = tab.url;
      }
    }
  }

  handleTabRemoved(tabId) {
    // Clean up recording session if tab is closed
    const sessionId = this.activeTabs.get(tabId);
    if (sessionId) {
      const session = this.recordingSessions.get(sessionId);
      if (session) {
        // Add tab closed step
        session.steps.push({
          type: 'tab_closed',
          timestamp: Date.now(),
          data: {
            tabId
          }
        });

        // Auto-stop recording
        this.handleStopRecording({ tabId, recordingData: session.steps });
      }
    }
  }

  handleOnline() {
    console.log('Extension is back online');
    this.isOnline = true;
    this.processQueuedRequests();
  }

  handleOffline() {
    console.log('Extension is offline');
    this.isOnline = false;
  }

  handleStartup() {
    console.log('Extension started up');
    this.checkAuthStatus();
    this.processQueuedRequests();
  }

  handleInstall(details) {
    console.log('Extension installed/updated:', details.reason);

    if (details.reason === 'install') {
      // First-time installation
      this.openWelcomePage();
    }
  }

  async openWelcomePage() {
    try {
      await chrome.tabs.create({
        url: chrome.runtime.getURL('welcome.html')
      });
    } catch (error) {
      console.error('Error opening welcome page:', error);
    }
  }

  queueRequest(request) {
    this.queuedRequests.push({
      ...request,
      timestamp: Date.now()
    });
  }

  async processQueuedRequests() {
    if (!this.isOnline || this.queuedRequests.length === 0) {
      return;
    }

    const requests = [...this.queuedRequests];
    this.queuedRequests = [];

    for (const request of requests) {
      try {
        await this.processQueuedRequest(request);
      } catch (error) {
        console.error('Error processing queued request:', error);
        // Re-queue if it's a temporary failure
        this.queueRequest(request);
      }
    }
  }

  async processQueuedRequest(request) {
    switch (request.type) {
      case 'addRecordingStep':
        const session = this.recordingSessions.get(request.sessionId);
        if (session && session.recordingId) {
          await api.addRecordingStep(session.recordingId, request.stepData);
        }
        break;
      default:
        console.warn('Unknown queued request type:', request.type);
    }
  }

  startHealthChecks() {
    // Perform health check every 5 minutes
    setInterval(async () => {
      try {
        await api.healthCheck();
      } catch (error) {
        console.warn('Health check failed:', error);
      }
    }, 5 * 60 * 1000);
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateScreenshotId() {
    return `screenshot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async handleOpenSidePanel(message, sender, sendResponse) {
    try {
      // Check if Side Panel API is available
      if (!chrome.sidePanel) {
        console.error('Side Panel API not available - extension cannot function without side panel support');
        sendResponse({ success: false, error: 'Side Panel API not available' });
        return;
      }

      // Open the side panel
      await chrome.sidePanel.open({ windowId: message.windowId });
      sendResponse({ success: true });
    } catch (error) {
      console.error('Error opening side panel:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
}

// Initialize background service when the service worker starts
let backgroundService;

// Service worker compatible initialization
try {
  backgroundService = new BackgroundService();
  console.log('Background service initialized successfully');
} catch (error) {
  console.error('Failed to initialize background service:', error);
}

// Export for testing
if (typeof self !== 'undefined') {
  self.docsItBackgroundService = backgroundService;
}