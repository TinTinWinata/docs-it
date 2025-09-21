// Content script for DOM interaction and recording
import { SELECTORS, RECORDING_STATES, MESSAGE_TYPES } from '../shared/constants.js';
import { storage } from '../shared/storage.js';
import BrowserRecorder from './recorder.js';

class ContentScript {
  constructor() {
    this.recorder = null;
    this.init();
  }

  async init() {
    console.log('Docs-It content script initialized');

    // Initialize the advanced recorder
    this.recorder = new BrowserRecorder();

    // Set up basic message listener for compatibility
    this.setupMessageListener();

    // Create UI overlays for basic interactions
    this.createOverlays();

    // Check if we should be recording
    await this.checkRecordingState();
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      console.log('Content script received message:', message);

      // Basic fallback handling for screenshot messages
      switch (message.type) {
        case MESSAGE_TYPES.SCREENSHOT_CAPTURED:
          this.handleScreenshotCaptured(message);
          break;
        case MESSAGE_TYPES.GET_RECORDING_STATE:
          sendResponse(this.recorder?.getRecordingState() || null);
          return true;
        default:
          // The recorder handles its own message listeners
          console.debug('Message handled by recorder:', message.type);
      }

      return true;
    });
  }

  setupDOMListeners() {
    // The recorder handles all DOM event listeners
    console.log('DOM listeners handled by recorder module');
  }

  createOverlays() {
    // The recorder handles its own UI overlays
    console.log('Overlays handled by recorder module');
  }

  async checkRecordingState() {
    const recordingState = await storage.getRecordingState();
    if (recordingState.isRecording || recordingState.isPaused) {
      // Restore recording state using the recorder
      if (this.recorder && this.recorder.recordingSession) {
        console.log('Recording state already restored by recorder');
      } else {
        console.log('Recording state detected, but recorder not initialized');
      }
    }
  }

  handleScreenshotCaptured(message) {
    console.log('Screenshot captured');
    // Flash screen to indicate screenshot
    this.showScreenshotFlash();
  }

  showScreenshotFlash() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(255, 255, 255, 0.8);
      pointer-events: none;
      z-index: 2147483647;
    `;
    document.body.appendChild(overlay);

    setTimeout(() => {
      if (document.body.contains(overlay)) {
        document.body.removeChild(overlay);
      }
    }, 200);
  }
}

// Initialize content script when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new ContentScript();
  });
} else {
  new ContentScript();
}

// Export for testing
window.docsItContentScript = ContentScript;
window.docsItRecorder = BrowserRecorder;