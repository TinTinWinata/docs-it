// Advanced browser recording engine
import { storage } from '../shared/storage.js';
import { MESSAGE_TYPES, RECORDING_STATES } from '../shared/constants.js';
import ScreenshotCaptureSystem from './screenshot.js';
import DocumentGenerator from './document-generator.js';
import DocumentEditor from './document-editor.js';

class BrowserRecorder {
  constructor() {
    this.recordingState = RECORDING_STATES.IDLE;
    this.recordingSession = null;
    this.eventListeners = new Map();
    this.observerInstances = new Set();
    this.iframeObservers = new Map();
    this.shadowRootObservers = new Set();
    this.currentStepId = 0;
    this.pauseStartTime = null;
    this.totalPausedTime = 0;
    this.lastActionTime = null;
    this.scrollDebounceTimer = null;
    this.navigationObserver = null;
    this.screenshotSystem = null;
    this.documentGenerator = null;
    this.documentEditor = null;

    this.init();
  }

  init() {
    console.log('Browser Recorder initialized');
    this.setupMessageListener();
    this.createRecordingUI();
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      switch (message.type) {
        case MESSAGE_TYPES.START_RECORDING:
          this.startRecording(message).then(sendResponse);
          return true;
        case MESSAGE_TYPES.STOP_RECORDING:
          this.stopRecording(message).then(sendResponse);
          return true;
        case MESSAGE_TYPES.PAUSE_RECORDING:
          this.pauseRecording(message).then(sendResponse);
          return true;
        case MESSAGE_TYPES.RESUME_RECORDING:
          this.resumeRecording(message).then(sendResponse);
          return true;
        case MESSAGE_TYPES.GET_RECORDING_STATE:
          sendResponse(this.getRecordingState());
          return true;
        default:
          return false;
      }
    });
  }

  createRecordingUI() {
    // Create enhanced recording indicator with controls
    this.recordingIndicator = document.createElement('div');
    this.recordingIndicator.id = 'docs-it-recording-enhanced';
    this.recordingIndicator.innerHTML = `
      <div class="recording-header">
        <div class="recording-status">
          <span class="recording-dot"></span>
          <span class="recording-text">Recording</span>
        </div>
        <div class="recording-timer">00:00</div>
      </div>
      <div class="recording-controls">
        <button class="control-btn pause-btn" title="Pause Recording">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="4" y="2" width="3" height="12"/>
            <rect x="9" y="2" width="3" height="12"/>
          </svg>
        </button>
        <button class="control-btn stop-btn" title="Stop Recording">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <rect x="2" y="2" width="12" height="12"/>
          </svg>
        </button>
      </div>
      <div class="recording-stats">
        <span class="step-count">0 steps</span>
      </div>
    `;

    this.recordingIndicator.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      z-index: 2147483647;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      min-width: 200px;
      display: none;
    `;

    // Add CSS for animation
    const style = document.createElement('style');
    style.textContent = `
      #docs-it-recording-enhanced .recording-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }

      #docs-it-recording-enhanced .recording-status {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      #docs-it-recording-enhanced .recording-dot {
        width: 8px;
        height: 8px;
        background: #ef4444;
        border-radius: 50%;
        animation: recordingPulse 2s infinite;
      }

      #docs-it-recording-enhanced .recording-controls {
        display: flex;
        gap: 8px;
        margin: 8px 0;
      }

      #docs-it-recording-enhanced .control-btn {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: white;
        border-radius: 4px;
        padding: 4px 8px;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      #docs-it-recording-enhanced .control-btn:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      #docs-it-recording-enhanced .control-btn.pause-btn:hover {
        background: rgba(251, 191, 36, 0.3);
        border-color: rgba(251, 191, 36, 0.5);
      }

      #docs-it-recording-enhanced .control-btn.stop-btn:hover {
        background: rgba(239, 68, 68, 0.3);
        border-color: rgba(239, 68, 68, 0.5);
      }

      #docs-it-recording-enhanced .recording-stats {
        font-size: 11px;
        opacity: 0.8;
        text-align: center;
      }

      @keyframes recordingPulse {
        0% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.5; transform: scale(1.2); }
        100% { opacity: 1; transform: scale(1); }
      }

      @keyframes highlightFlash {
        0% { background: rgba(251, 191, 36, 0.3); }
        50% { background: rgba(251, 191, 36, 0.6); }
        100% { background: rgba(251, 191, 36, 0.3); }
      }
    `;

    document.head.appendChild(style);
    document.body.appendChild(this.recordingIndicator);

    // Add event listeners for controls
    this.recordingIndicator.querySelector('.pause-btn').addEventListener('click', () => {
      this.pauseRecording();
    });

    this.recordingIndicator.querySelector('.stop-btn').addEventListener('click', () => {
      this.stopRecording();
    });
  }

  async startRecording(message = {}) {
    try {
      if (this.recordingState !== RECORDING_STATES.IDLE) {
        throw new Error('Recording already in progress');
      }

      console.log('Starting browser recording');

      // Initialize screenshot system
      this.screenshotSystem = new ScreenshotCaptureSystem(this);
      await this.screenshotSystem.initialize();

      // Initialize document generator
      this.documentGenerator = new DocumentGenerator(this);
      await this.documentGenerator.initialize();

      // Initialize document editor
      this.documentEditor = new DocumentEditor(this.documentGenerator);

      // Initialize recording session
      this.recordingSession = {
        id: message.sessionId || this.generateSessionId(),
        startTime: Date.now(),
        url: window.location.href,
        title: document.title,
        steps: [],
        screenshots: [],
        metadata: {
          userAgent: navigator.userAgent,
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight
          },
          timestamp: new Date().toISOString()
        }
      };

      this.recordingState = RECORDING_STATES.RECORDING;
      this.currentStepId = 0;
      this.totalPausedTime = 0;
      this.lastActionTime = Date.now();

      // Set up event listeners
      this.setupEventListeners();
      this.setupNavigationObserver();
      this.setupMutationObservers();

      // Show recording UI
      this.showRecordingUI();
      this.startTimer();

      // Add initial step
      await this.addStep({
        type: 'recording_started',
        timestamp: Date.now(),
        data: {
          url: window.location.href,
          title: document.title,
          sessionId: this.recordingSession.id
        }
      });

      // Store recording state
      await this.saveRecordingState();

      console.log('Recording started successfully');
      return { success: true, sessionId: this.recordingSession.id };

    } catch (error) {
      console.error('Error starting recording:', error);
      return { success: false, error: error.message };
    }
  }

  async stopRecording(message = {}) {
    try {
      if (this.recordingState === RECORDING_STATES.IDLE) {
        throw new Error('No recording in progress');
      }

      console.log('Stopping browser recording');

      // Add final step
      await this.addStep({
        type: 'recording_stopped',
        timestamp: Date.now(),
        data: {
          duration: Date.now() - this.recordingSession.startTime - this.totalPausedTime,
          totalSteps: this.recordingSession.steps.length,
          sessionId: this.recordingSession.id
        }
      });

      // Clean up screenshot system
      if (this.screenshotSystem) {
        this.screenshotSystem.cleanup();
        this.screenshotSystem = null;
      }

      // Clean up document generator and editor
      if (this.documentEditor) {
        this.documentEditor.cleanup();
        this.documentEditor = null;
      }

      if (this.documentGenerator) {
        this.documentGenerator = null;
      }

      // Clean up
      this.cleanupEventListeners();
      this.cleanupObservers();
      this.hideRecordingUI();
      this.stopTimer();

      // Update recording state
      this.recordingState = RECORDING_STATES.IDLE;

      // Send recording data to background
      const recordingData = {
        sessionId: this.recordingSession.id,
        steps: this.recordingSession.steps,
        screenshots: this.recordingSession.screenshots,
        metadata: this.recordingSession.metadata,
        startTime: this.recordingSession.startTime,
        endTime: Date.now(),
        duration: Date.now() - this.recordingSession.startTime - this.totalPausedTime
      };

      // Notify background script
      chrome.runtime.sendMessage({
        type: MESSAGE_TYPES.RECORDING_STOPPED,
        data: recordingData
      });

      // Clear local storage
      await storage.clearRecordingState();

      console.log('Recording stopped successfully');
      return { success: true, data: recordingData };

    } catch (error) {
      console.error('Error stopping recording:', error);
      return { success: false, error: error.message };
    }
  }

  async pauseRecording(message = {}) {
    try {
      if (this.recordingState !== RECORDING_STATES.RECORDING) {
        throw new Error('No active recording to pause');
      }

      console.log('Pausing browser recording');

      this.recordingState = RECORDING_STATES.PAUSED;
      this.pauseStartTime = Date.now();

      // Pause event listeners
      this.pauseEventListeners();

      // Update UI
      this.updateRecordingUI();

      // Add pause step
      await this.addStep({
        type: 'recording_paused',
        timestamp: Date.now(),
        data: {
          sessionId: this.recordingSession.id,
          reason: message.reason || 'user_paused'
        }
      });

      console.log('Recording paused successfully');
      return { success: true };

    } catch (error) {
      console.error('Error pausing recording:', error);
      return { success: false, error: error.message };
    }
  }

  async resumeRecording(message = {}) {
    try {
      if (this.recordingState !== RECORDING_STATES.PAUSED) {
        throw new Error('No paused recording to resume');
      }

      console.log('Resuming browser recording');

      // Calculate paused time
      if (this.pauseStartTime) {
        this.totalPausedTime += Date.now() - this.pauseStartTime;
        this.pauseStartTime = null;
      }

      this.recordingState = RECORDING_STATES.RECORDING;

      // Resume event listeners
      this.resumeEventListeners();

      // Update UI
      this.updateRecordingUI();

      // Add resume step
      await this.addStep({
        type: 'recording_resumed',
        timestamp: Date.now(),
        data: {
          sessionId: this.recordingSession.id,
          pausedDuration: this.totalPausedTime
        }
      });

      console.log('Recording resumed successfully');
      return { success: true };

    } catch (error) {
      console.error('Error resuming recording:', error);
      return { success: false, error: error.message };
    }
  }

  setupEventListeners() {
    // Remove existing listeners
    this.cleanupEventListeners();

    // Core interaction events
    this.addEventListener(document, 'click', this.handleClick.bind(this), true);
    this.addEventListener(document, 'mousedown', this.handleMouseDown.bind(this), true);
    this.addEventListener(document, 'mouseup', this.handleMouseUp.bind(this), true);
    this.addEventListener(document, 'dblclick', this.handleDoubleClick.bind(this), true);
    this.addEventListener(document, 'contextmenu', this.handleContextMenu.bind(this), true);

    // Form and input events
    this.addEventListener(document, 'focus', this.handleFocus.bind(this), true);
    this.addEventListener(document, 'blur', this.handleBlur.bind(this), true);
    this.addEventListener(document, 'input', this.handleInput.bind(this), true);
    this.addEventListener(document, 'change', this.handleChange.bind(this), true);
    this.addEventListener(document, 'submit', this.handleSubmit.bind(this), true);
    this.addEventListener(document, 'keydown', this.handleKeyDown.bind(this), true);
    this.addEventListener(document, 'keyup', this.handleKeyUp.bind(this), true);

    // Scroll events (debounced)
    this.addEventListener(window, 'scroll', this.handleScroll.bind(this), { passive: true });
    this.addEventListener(window, 'wheel', this.handleWheel.bind(this), { passive: true });

    // Navigation events
    this.addEventListener(window, 'popstate', this.handlePopState.bind(this));
    this.addEventListener(window, 'hashchange', this.handleHashChange.bind(this));

    // Page visibility
    this.addEventListener(document, 'visibilitychange', this.handleVisibilityChange.bind(this));
  }

  setupNavigationObserver() {
    // Monitor navigation changes for SPAs
    this.navigationObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.initiatorType === 'navigation') {
          this.handleNavigation(entry);
        }
      }
    });

    try {
      this.navigationObserver.observe({ entryTypes: ['navigation'] });
    } catch (error) {
      console.warn('Navigation observer not supported');
    }
  }

  setupMutationObservers() {
    // Monitor DOM changes for dynamic content
    const mutationObserver = new MutationObserver((mutations) => {
      this.handleMutations(mutations);
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeOldValue: true
    });

    this.observerInstances.add(mutationObserver);

    // Monitor iframes
    this.setupIframeObservers();
  }

  setupIframeObservers() {
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach((iframe, index) => {
      try {
        // Try to access iframe content (same-origin only)
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        if (iframeDoc) {
          const iframeObserver = new MutationObserver((mutations) => {
            this.handleIframeMutations(iframe, mutations);
          });

          iframeObserver.observe(iframeDoc.body, {
            childList: true,
            subtree: true,
            attributes: true
          });

          this.iframeObservers.set(iframe, iframeObserver);
        }
      } catch (error) {
        // Cross-origin iframe, skip
        console.debug(`Cannot observe iframe ${index}: cross-origin`);
      }
    });
  }

  addEventListener(target, event, handler, options = {}) {
    target.addEventListener(event, handler, options);
    this.eventListeners.set(`${event}_${handler.name}`, { target, event, handler, options });
  }

  pauseEventListeners() {
    // Store current state and pause active listeners
    this.eventListeners.forEach(({ target, event, handler }) => {
      target.removeEventListener(event, handler);
    });
  }

  resumeEventListeners() {
    // Restore event listeners
    this.eventListeners.forEach(({ target, event, handler, options }) => {
      target.addEventListener(event, handler, options);
    });
  }

  cleanupEventListeners() {
    this.eventListeners.forEach(({ target, event, handler }) => {
      target.removeEventListener(event, handler);
    });
    this.eventListeners.clear();
  }

  // Document Generation Methods
  async generateDocument(options = {}) {
    if (!this.recordingSession) {
      throw new Error('No recording session available for document generation');
    }

    try {
      const document = await this.documentGenerator.generateDocument(this.recordingSession, options);
      console.log('Document generated successfully:', document.id);
      return document;
    } catch (error) {
      console.error('Document generation failed:', error);
      throw error;
    }
  }

  editDocument(document = null) {
    if (this.documentEditor) {
      this.documentEditor.show(document);
    }
  }

  previewDocument(document = null) {
    if (this.documentEditor) {
      this.documentEditor.show(document);
      this.documentEditor.showPreview();
    }
  }

  exportDocument(format = 'html') {
    if (!this.documentGenerator) {
      throw new Error('Document generator not available');
    }

    const currentDocument = this.documentGenerator.getCurrentDocument();
    if (!currentDocument) {
      throw new Error('No document available for export');
    }

    return this.documentGenerator.exportDocument(currentDocument, format);
  }

  cleanupObservers() {
    // Clean up mutation observers
    this.observerInstances.forEach(observer => observer.disconnect());
    this.observerInstances.clear();

    // Clean up iframe observers
    this.iframeObservers.forEach((observer, iframe) => {
      observer.disconnect();
    });
    this.iframeObservers.clear();

    // Clean up navigation observer
    if (this.navigationObserver) {
      this.navigationObserver.disconnect();
    }
  }

  // Event Handlers
  async handleClick(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'click',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        x: event.clientX,
        y: event.clientY,
        button: event.button,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        metaKey: event.metaKey
      }
    });

    // Visual feedback
    this.highlightElement(element);
  }

  async handleMouseDown(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'mousedown',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        button: event.button,
        x: event.clientX,
        y: event.clientY
      }
    });
  }

  async handleMouseUp(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'mouseup',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        button: event.button,
        x: event.clientX,
        y: event.clientY
      }
    });
  }

  async handleDoubleClick(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'double_click',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        x: event.clientX,
        y: event.clientY
      }
    });

    this.highlightElement(element);
  }

  async handleContextMenu(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'context_menu',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        x: event.clientX,
        y: event.clientY
      }
    });
  }

  async handleFocus(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'focus',
      timestamp: Date.now(),
      data: {
        element: elementInfo
      }
    });
  }

  async handleBlur(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    await this.addStep({
      type: 'blur',
      timestamp: Date.now(),
      data: {
        element: elementInfo
      }
    });
  }

  async handleInput(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    // Don't record sensitive information
    const isSensitive = this.isSensitiveField(element);
    const value = isSensitive ? '[REDACTED]' : element.value;

    await this.addStep({
      type: 'input',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        value: value,
        inputType: event.inputType || 'unknown',
        selectionStart: element.selectionStart,
        selectionEnd: element.selectionEnd,
        isSensitive: isSensitive
      }
    });
  }

  async handleChange(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    let value = '';
    let changeType = 'unknown';

    if (element.type === 'checkbox' || element.type === 'radio') {
      value = element.checked;
      changeType = 'checkbox_toggle';
    } else if (element.tagName === 'SELECT') {
      if (element.multiple) {
        value = Array.from(element.selectedOptions).map(option => option.value);
      } else {
        value = element.value;
      }
      changeType = 'select_change';
    } else {
      const isSensitive = this.isSensitiveField(element);
      value = isSensitive ? '[REDACTED]' : element.value;
      changeType = 'value_change';
    }

    await this.addStep({
      type: 'change',
      timestamp: Date.now(),
      data: {
        element: elementInfo,
        value: value,
        changeType: changeType
      }
    });
  }

  async handleSubmit(event) {
    if (!this.shouldRecordEvent(event)) return;

    const form = event.target;
    const formInfo = this.getElementInfo(form);

    await this.addStep({
      type: 'submit',
      timestamp: Date.now(),
      data: {
        element: formInfo,
        action: form.action || '',
        method: form.method || 'GET',
        enctype: form.enctype || 'application/x-www-form-urlencoded'
      }
    });
  }

  async handleKeyDown(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    // Record special keys only
    const specialKeys = [
      'Enter', 'Tab', 'Escape', 'Backspace', 'Delete',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'PageUp', 'PageDown', 'Home', 'End'
    ];

    if (specialKeys.includes(event.key)) {
      await this.addStep({
        type: 'keydown',
        timestamp: Date.now(),
        data: {
          element: elementInfo,
          key: event.key,
          code: event.code,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
          metaKey: event.metaKey
        }
      });
    }
  }

  async handleKeyUp(event) {
    if (!this.shouldRecordEvent(event)) return;

    const element = event.target;
    const elementInfo = this.getElementInfo(element);

    // Record key releases for special keys
    const specialKeys = ['Enter', 'Tab', 'Escape'];
    if (specialKeys.includes(event.key)) {
      await this.addStep({
        type: 'keyup',
        timestamp: Date.now(),
        data: {
          element: elementInfo,
          key: event.key,
          code: event.code
        }
      });
    }
  }

  handleScroll(event) {
    // Debounce scroll events
    clearTimeout(this.scrollDebounceTimer);
    this.scrollDebounceTimer = setTimeout(async () => {
      if (this.recordingState !== RECORDING_STATES.RECORDING) return;

      await this.addStep({
        type: 'scroll',
        timestamp: Date.now(),
        data: {
          x: window.scrollX,
          y: window.scrollY,
          scrollTarget: 'window',
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight
          },
          document: {
            height: document.documentElement.scrollHeight,
            width: document.documentElement.scrollWidth
          }
        }
      });
    }, 100);
  }

  handleWheel(event) {
    // Record mouse wheel events for scrolling
    if (this.recordingState !== RECORDING_STATES.RECORDING) return;

    this.addStep({
      type: 'wheel',
      timestamp: Date.now(),
      data: {
        deltaX: event.deltaX,
        deltaY: event.deltaY,
        deltaZ: event.deltaZ,
        deltaMode: event.deltaMode,
        x: event.clientX,
        y: event.clientY
      }
    });
  }

  handlePopState(event) {
    this.addStep({
      type: 'navigation',
      timestamp: Date.now(),
      data: {
        url: window.location.href,
        trigger: 'popstate',
        state: event.state
      }
    });
  }

  handleHashChange(event) {
    this.addStep({
      type: 'hash_change',
      timestamp: Date.now(),
      data: {
        oldUrl: event.oldURL,
        newUrl: event.newURL,
        hash: window.location.hash
      }
    });
  }

  handleVisibilityChange() {
    this.addStep({
      type: 'visibility_change',
      timestamp: Date.now(),
      data: {
        hidden: document.hidden,
        visibilityState: document.visibilityState
      }
    });
  }

  handleNavigation(entry) {
    this.addStep({
      type: 'page_navigation',
      timestamp: Date.now(),
      data: {
        url: entry.name,
        duration: entry.duration,
        type: entry.type,
        domContentLoaded: entry.domContentLoadedEventEnd - entry.domContentLoadedEventStart,
        loadComplete: entry.loadEventEnd - entry.loadEventStart
      }
    });
  }

  handleMutations(mutations) {
    // Record significant DOM changes
    const significantChanges = mutations.filter(mutation => {
      return mutation.type === 'childList' &&
             (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0) &&
             !this.isUIElement(mutation.target);
    });

    if (significantChanges.length > 0) {
      this.addStep({
        type: 'dom_mutation',
        timestamp: Date.now(),
        data: {
          mutations: significantChanges.map(mutation => ({
            type: mutation.type,
            addedNodes: mutation.addedNodes.length,
            removedNodes: mutation.removedNodes.length,
            target: this.getElementSelector(mutation.target)
          }))
        }
      });
    }
  }

  handleIframeMutations(iframe, mutations) {
    // Handle iframe-specific mutations
    this.addStep({
      type: 'iframe_mutation',
      timestamp: Date.now(),
      data: {
        iframe: this.getElementSelector(iframe),
        mutations: mutations.map(mutation => ({
          type: mutation.type,
          addedNodes: mutation.addedNodes.length,
          removedNodes: mutation.removedNodes.length
        }))
      }
    });
  }

  // Screenshot Integration
  onScreenshotCaptured(screenshot) {
    // Handle screenshot capture events from the screenshot system
    if (this.recordingSession && screenshot) {
      // Link screenshot to current step if applicable
      const lastStep = this.recordingSession.steps[this.recordingSession.steps.length - 1];
      if (lastStep && !lastStep.screenshotId) {
        lastStep.screenshotId = screenshot.id;
        lastStep.screenshotUrl = screenshot.url;
      }
    }
  }

  // Helper Methods
  shouldRecordEvent(event) {
    if (this.recordingState !== RECORDING_STATES.RECORDING) return false;

    // Don't record events on our own UI elements
    if (event.target.closest('#docs-it-recording-enhanced') ||
        event.target.closest('[data-docs-it-ui]')) {
      return false;
    }

    // Don't record events on password fields
    if (event.target.type === 'password') {
      return false;
    }

    return true;
  }

  isSensitiveField(element) {
    const sensitiveTypes = ['password', 'creditcard', 'ssn'];
    const sensitiveNames = ['password', 'credit', 'card', 'ssn', 'security'];
    const sensitiveAttributes = ['autocomplete="off"', 'type="password"'];

    if (sensitiveTypes.includes(element.type)) return true;
    if (sensitiveNames.some(name =>
        element.name?.toLowerCase().includes(name) ||
        element.id?.toLowerCase().includes(name))) return true;

    return false;
  }

  isUIElement(element) {
    return element.closest('#docs-it-recording-enhanced') ||
           element.closest('[data-docs-it-ui]') ||
           element.closest('.docs-it-overlay');
  }

  getElementInfo(element) {
    const info = {
      tagName: element.tagName.toLowerCase(),
      id: element.id || '',
      className: element.className || '',
      type: element.type || '',
      name: element.name || '',
      value: this.isSensitiveField(element) ? '[REDACTED]' : (element.value || ''),
      placeholder: element.placeholder || '',
      href: element.href || '',
      src: element.src || '',
      alt: element.alt || '',
      title: element.title || '',
      textContent: element.textContent?.trim().substring(0, 100) || '',
      xpath: this.getXPath(element),
      cssSelector: this.getCSSSelector(element),
      attributes: {}
    };

    // Capture important attributes
    const importantAttributes = ['disabled', 'readonly', 'required', 'multiple', 'checked', 'selected'];
    importantAttributes.forEach(attr => {
      if (element.hasAttribute(attr)) {
        info.attributes[attr] = element.getAttribute(attr);
      }
    });

    // Add form-specific fields
    if (element.form) {
      info.formAction = element.form.action;
      info.formMethod = element.form.method;
    }

    // Add position information
    const rect = element.getBoundingClientRect();
    info.position = {
      x: rect.left + window.scrollX,
      y: rect.top + window.scrollY,
      width: rect.width,
      height: rect.height
    };

    return info;
  }

  getXPath(element) {
    if (element.id) {
      return `//*[@id="${element.id}"]`;
    }

    const paths = [];
    while (element.nodeType === Node.ELEMENT_NODE) {
      let selector = element.tagName.toLowerCase();

      if (element.className) {
        selector += `[contains(@class, "${element.className.trim().split(/\s+/)[0]}")]`;
      }

      let sibling = element;
      let nth = 1;
      while (sibling = sibling.previousSibling) {
        if (sibling.nodeType === Node.ELEMENT_NODE && sibling.tagName === element.tagName) {
          nth++;
        }
      }

      if (nth > 1) {
        selector += `[${nth}]`;
      }

      paths.unshift(selector);
      element = element.parentNode;
    }

    return '/' + paths.join('/');
  }

  getCSSSelector(element) {
    if (element.id) {
      return `#${element.id}`;
    }

    const path = [];
    while (element && element.nodeType === Node.ELEMENT_NODE) {
      let selector = element.tagName.toLowerCase();

      if (element.className) {
        selector += '.' + element.className.trim().replace(/\s+/g, '.');
      }

      let sibling = element;
      let nth = 1;
      while (sibling = sibling.previousElementSibling) {
        if (sibling.tagName === element.tagName) {
          nth++;
        }
      }

      if (nth > 1) {
        selector += `:nth-of-type(${nth})`;
      }

      path.unshift(selector);
      element = element.parentElement;
    }

    return path.join(' > ');
  }

  getElementSelector(element) {
    return {
      xpath: this.getXPath(element),
      css: this.getCSSSelector(element)
    };
  }

  highlightElement(element) {
    const overlay = document.createElement('div');
    overlay.className = 'docs-it-highlight-overlay';
    overlay.style.cssText = `
      position: absolute;
      border: 3px solid #fbbf24;
      background: rgba(251, 191, 36, 0.2);
      pointer-events: none;
      z-index: 2147483646;
      animation: highlightFlash 0.5s ease-in-out;
    `;

    const rect = element.getBoundingClientRect();
    overlay.style.left = rect.left + window.scrollX + 'px';
    overlay.style.top = rect.top + window.scrollY + 'px';
    overlay.style.width = rect.width + 'px';
    overlay.style.height = rect.height + 'px';

    document.body.appendChild(overlay);

    setTimeout(() => {
      document.body.removeChild(overlay);
    }, 500);
  }

  async addStep(step) {
    if (!this.recordingSession) return;

    step.id = ++this.currentStepId;
    step.sessionId = this.recordingSession.id;
    step.timestamp = step.timestamp || Date.now();

    this.recordingSession.steps.push(step);
    this.lastActionTime = Date.now();

    // Update UI
    this.updateRecordingStats();

    // Save to storage periodically
    if (this.recordingSession.steps.length % 10 === 0) {
      await this.saveRecordingState();
    }

    // Send to background script
    chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.DOM_ACTION_RECORDED,
      data: step
    }).catch(error => {
      console.warn('Failed to send step to background:', error);
    });
  }

  showRecordingUI() {
    this.recordingIndicator.style.display = 'block';
    this.updateRecordingUI();
  }

  hideRecordingUI() {
    this.recordingIndicator.style.display = 'none';
  }

  updateRecordingUI() {
    const isRecording = this.recordingState === RECORDING_STATES.RECORDING;
    const isPaused = this.recordingState === RECORDING_STATES.PAUSED;

    const statusText = this.recordingIndicator.querySelector('.recording-text');
    const recordingDot = this.recordingIndicator.querySelector('.recording-dot');
    const pauseBtn = this.recordingIndicator.querySelector('.pause-btn');

    if (isPaused) {
      statusText.textContent = 'Paused';
      recordingDot.style.background = '#fbbf24';
      recordingDot.style.animation = 'none';
      pauseBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <polygon points="3,3 13,8 3,13"/>
        </svg>
      `;
      pauseBtn.title = 'Resume Recording';
    } else {
      statusText.textContent = 'Recording';
      recordingDot.style.background = '#ef4444';
      recordingDot.style.animation = 'recordingPulse 2s infinite';
      pauseBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="4" y="2" width="3" height="12"/>
          <rect x="9" y="2" width="3" height="12"/>
        </svg>
      `;
      pauseBtn.title = 'Pause Recording';
    }
  }

  updateRecordingStats() {
    const stepCount = this.recordingIndicator.querySelector('.step-count');
    stepCount.textContent = `${this.recordingSession.steps.length} steps`;
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      if (this.recordingState === RECORDING_STATES.PAUSED) return;

      const elapsed = Date.now() - this.recordingSession.startTime - this.totalPausedTime;
      const minutes = Math.floor(elapsed / 60000);
      const seconds = Math.floor((elapsed % 60000) / 1000);

      const timer = this.recordingIndicator.querySelector('.recording-timer');
      timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  async saveRecordingState() {
    if (!this.recordingSession) return;

    await storage.updateRecordingState({
      isRecording: this.recordingState === RECORDING_STATES.RECORDING,
      isPaused: this.recordingState === RECORDING_STATES.PAUSED,
      sessionId: this.recordingSession.id,
      startTime: this.recordingSession.startTime,
      steps: this.recordingSession.steps,
      url: this.recordingSession.url,
      totalPausedTime: this.totalPausedTime
    });
  }

  getRecordingState() {
    return {
      state: this.recordingState,
      sessionId: this.recordingSession?.id,
      stepCount: this.recordingSession?.steps.length || 0,
      startTime: this.recordingSession?.startTime,
      url: this.recordingSession?.url
    };
  }

  generateSessionId() {
    return `recording_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Initialize recorder when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.docsItRecorder = new BrowserRecorder();
  });
} else {
  window.docsItRecorder = new BrowserRecorder();
}

// Export for testing
export default BrowserRecorder;