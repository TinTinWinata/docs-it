// Advanced screenshot capture system for the browser recorder
import { storage } from '../shared/storage.js';
import { MESSAGE_TYPES } from '../shared/constants.js';
import ScreenshotTools from './screenshot-tools.js';
import ScreenshotManager from './screenshot-manager.js';

class ScreenshotCaptureSystem {
  constructor(recorder) {
    this.recorder = recorder;
    this.captureQueue = [];
    this.isProcessing = false;
    this.lastCaptureTime = 0;
    this.captureThrottle = 100; // Minimum time between captures
    this.screenshots = [];
    this.currentSession = null;
    this.screenshotTools = null;
    this.screenshotManager = null;
    this.optimizationSettings = {
      quality: 0.8,
      maxWidth: 1920,
      maxHeight: 1080,
      format: 'webp',
      enableCompression: true
    };
    this.captureContext = {
      devicePixelRatio: window.devicePixelRatio || 1,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      zoom: this.getBrowserZoom()
    };
    this.errorHandlers = new Map();
    this.retryAttempts = 3;
    this.storageConfig = {
      baseUrl: 'https://api.docs-it.com',
      uploadEndpoint: '/api/screenshots/upload',
      maxFileSize: 10 * 1024 * 1024, // 10MB
      maxConcurrentUploads: 3
    };
  }

  async initialize() {
    console.log('Screenshot capture system initializing');

    // Set up event listeners for automatic capture
    this.setupAutomaticCapture();

    // Initialize optimization workers
    this.initializeOptimizationWorkers();

    // Initialize screenshot tools
    this.screenshotTools = new ScreenshotTools(this);

    // Initialize screenshot manager
    this.screenshotManager = new ScreenshotManager(this);

    // Set up error handling
    this.setupErrorHandling();

    // Load user preferences
    await this.loadUserPreferences();

    console.log('Screenshot capture system initialized');
  }

  setupAutomaticCapture() {
    // Listen for recording events to trigger automatic screenshots
    const captureEvents = [
      'click', 'dblclick', 'contextmenu',
      'change', 'input', 'submit',
      'keydown', 'keyup',
      'scroll', 'resize'
    ];

    captureEvents.forEach(eventType => {
      document.addEventListener(eventType, this.handleCaptureEvent.bind(this), {
        capture: true,
        passive: true
      });
    });

    // Listen for navigation events
    window.addEventListener('popstate', () => this.scheduleScreenshot('navigation'));
    window.addEventListener('hashchange', () => this.scheduleScreenshot('navigation'));

    // Listen for custom recording events
    document.addEventListener('recording:step', (event) => {
      this.scheduleScreenshot('step', event.detail);
    });
  }

  handleCaptureEvent(event) {
    if (!this.recorder || !this.recorder.isRecording()) {
      return;
    }

    // Throttle captures to avoid performance issues
    const now = Date.now();
    if (now - this.lastCaptureTime < this.captureThrottle) {
      return;
    }

    // Determine capture priority based on event type
    const priority = this.getCapturePriority(event);
    const context = this.getCaptureContext(event);

    if (priority > 0) {
      this.scheduleScreenshot('event', {
        type: event.type,
        target: event.target,
        context,
        priority
      });
    }
  }

  getCapturePriority(event) {
    const highPriorityEvents = ['click', 'dblclick', 'submit', 'change'];
    const mediumPriorityEvents = ['input', 'keydown', 'scroll'];
    const lowPriorityEvents = ['mousemove', 'mouseover'];

    if (highPriorityEvents.includes(event.type)) {
      return 3;
    } else if (mediumPriorityEvents.includes(event.type)) {
      return 2;
    } else if (lowPriorityEvents.includes(event.type)) {
      return 1;
    }

    return 0;
  }

  getCaptureContext(event) {
    const element = event.target;
    const rect = element.getBoundingClientRect();

    return {
      element: this.recorder.getElementInfo(element),
      position: {
        x: event.clientX,
        y: event.clientY
      },
      elementBounds: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      },
      scrollPosition: {
        x: window.pageXOffset,
        y: window.pageYOffset
      },
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight
      },
      timestamp: Date.now()
    };
  }

  scheduleScreenshot(trigger, context = {}) {
    const screenshotRequest = {
      id: this.generateScreenshotId(),
      trigger,
      context,
      timestamp: Date.now(),
      priority: context.priority || 1,
      attempts: 0,
      status: 'queued'
    };

    this.captureQueue.push(screenshotRequest);
    this.processCaptureQueue();
  }

  async processCaptureQueue() {
    if (this.isProcessing || this.captureQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.captureQueue.length > 0) {
      // Sort by priority and timestamp
      this.captureQueue.sort((a, b) => {
        if (a.priority !== b.priority) {
          return b.priority - a.priority;
        }
        return a.timestamp - b.timestamp;
      });

      const request = this.captureQueue.shift();

      try {
        await this.captureScreenshot(request);
        this.lastCaptureTime = Date.now();
      } catch (error) {
        console.error('Screenshot capture failed:', error);

        // Retry logic
        if (request.attempts < this.retryAttempts) {
          request.attempts++;
          request.status = 'retry';
          this.captureQueue.push(request);
          await this.delay(1000 * request.attempts); // Exponential backoff
        } else {
          request.status = 'failed';
          request.error = error.message;
          this.handleCaptureError(request, error);
        }
      }
    }

    this.isProcessing = false;
  }

  async captureScreenshot(request) {
    request.status = 'capturing';

    // Capture the screenshot
    const captureData = await this.performCapture(request);

    // Process and optimize the screenshot
    const optimizedData = await this.optimizeScreenshot(captureData);

    // Store the screenshot
    const storedScreenshot = await this.storeScreenshot(optimizedData, request);

    // Update session data
    if (this.recorder.recordingSession) {
      this.recorder.recordingSession.screenshots.push(storedScreenshot);
    }

    // Notify about successful capture
    this.notifyCaptureComplete(storedScreenshot);

    return storedScreenshot;
  }

  async performCapture(request) {
    // Use Chrome extension's captureVisibleTab API
    return new Promise((resolve, reject) => {
      try {
        chrome.tabs.captureVisibleTab(
          null,
          { format: 'png', quality: 100 },
          (dataUrl) => {
            if (chrome.runtime.lastError) {
              reject(new Error(chrome.runtime.lastError.message));
              return;
            }

            if (!dataUrl) {
              reject(new Error('Failed to capture screenshot'));
              return;
            }

            resolve({
              dataUrl,
              timestamp: Date.now(),
              context: request.context,
              captureSettings: {
                devicePixelRatio: this.captureContext.devicePixelRatio,
                viewport: this.captureContext.viewport,
                zoom: this.captureContext.zoom
              }
            });
          }
        );
      } catch (error) {
        reject(error);
      }
    });
  }

  async optimizeScreenshot(captureData) {
    if (!this.optimizationSettings.enableCompression) {
      return captureData;
    }

    try {
      // Create image element for processing
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = captureData.dataUrl;
      });

      // Create canvas for processing
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Calculate optimal dimensions
      let { width, height } = this.calculateOptimalDimensions(
        img.width,
        img.height
      );

      canvas.width = width;
      canvas.height = height;

      // Apply scaling with high quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      // Get optimized data URL
      const optimizedDataUrl = canvas.toDataURL(
        `image/${this.optimizationSettings.format}`,
        this.optimizationSettings.quality
      );

      return {
        ...captureData,
        dataUrl: optimizedDataUrl,
        optimizedDimensions: { width, height },
        originalDimensions: { width: img.width, height: img.height },
        format: this.optimizationSettings.format,
        quality: this.optimizationSettings.quality,
        fileSize: this.getDataUrlSize(optimizedDataUrl)
      };
    } catch (error) {
      console.warn('Screenshot optimization failed, using original:', error);
      return captureData;
    }
  }

  calculateOptimalDimensions(originalWidth, originalHeight) {
    const { maxWidth, maxHeight } = this.optimizationSettings;
    let width = originalWidth;
    let height = originalHeight;

    // Scale down if exceeds maximum dimensions
    if (width > maxWidth) {
      height = (height * maxWidth) / width;
      width = maxWidth;
    }

    if (height > maxHeight) {
      width = (width * maxHeight) / height;
      height = maxHeight;
    }

    return {
      width: Math.round(width),
      height: Math.round(height)
    };
  }

  async storeScreenshot(screenshotData, request) {
    const screenshot = {
      id: request.id,
      sessionId: this.recorder.recordingSession?.id,
      dataUrl: screenshotData.dataUrl,
      timestamp: screenshotData.timestamp,
      context: screenshotData.context,
      dimensions: screenshotData.optimizedDimensions || screenshotData.originalDimensions,
      format: screenshotData.format || 'png',
      quality: screenshotData.quality || 1.0,
      fileSize: screenshotData.fileSize || 0,
      trigger: request.trigger,
      metadata: {
        url: window.location.href,
        title: document.title,
        scrollPosition: screenshotData.context.scrollPosition,
        elementInfo: screenshotData.context.element,
        captureSettings: screenshotData.captureSettings
      },
      status: 'local'
    };

    // Upload to S3 if online
    if (navigator.onLine) {
      try {
        const uploadResult = await this.uploadToS3(screenshot);
        screenshot.s3Key = uploadResult.s3Key;
        screenshot.url = uploadResult.url;
        screenshot.status = 'uploaded';
      } catch (error) {
        console.warn('S3 upload failed, keeping local:', error);
        screenshot.status = 'upload_failed';
        screenshot.uploadError = error.message;
      }
    }

    this.screenshots.push(screenshot);
    return screenshot;
  }

  async uploadToS3(screenshot) {
    // Convert data URL to blob
    const blob = this.dataUrlToBlob(screenshot.dataUrl);

    // Get pre-signed URL from API
    const presignedUrl = await this.getPresignedUrl({
      filename: `${screenshot.id}.${screenshot.format}`,
      contentType: `image/${screenshot.format}`,
      fileSize: blob.size
    });

    // Upload to S3
    const uploadResponse = await fetch(presignedUrl.url, {
      method: 'PUT',
      headers: {
        'Content-Type': `image/${screenshot.format}`,
        'Content-Length': blob.size.toString()
      },
      body: blob
    });

    if (!uploadResponse.ok) {
      throw new Error(`S3 upload failed: ${uploadResponse.statusText}`);
    }

    return {
      s3Key: presignedUrl.s3Key,
      url: presignedUrl.publicUrl
    };
  }

  async getPresignedUrl(uploadData) {
    const response = await fetch(`${this.storageConfig.baseUrl}${this.storageConfig.uploadEndpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(uploadData)
    });

    if (!response.ok) {
      throw new Error(`Failed to get presigned URL: ${response.statusText}`);
    }

    return response.json();
  }

  dataUrlToBlob(dataUrl) {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new Blob([u8arr], { type: mime });
  }

  getDataUrlSize(dataUrl) {
    // Rough estimation of data URL size
    return Math.round((dataUrl.length * 3) / 4);
  }

  notifyCaptureComplete(screenshot) {
    // Show visual feedback
    this.showCaptureFeedback();

    // Notify recorder
    if (this.recorder && typeof this.recorder.onScreenshotCaptured === 'function') {
      this.recorder.onScreenshotCaptured(screenshot);
    }

    // Send message to background script
    chrome.runtime.sendMessage({
      type: MESSAGE_TYPES.SCREENSHOT_CAPTURED,
      screenshot: {
        id: screenshot.id,
        timestamp: screenshot.timestamp,
        url: screenshot.url,
        dimensions: screenshot.dimensions
      }
    });

    console.log('Screenshot captured:', screenshot.id);
  }

  showCaptureFeedback() {
    const feedback = document.createElement('div');
    feedback.className = 'docs-it-screenshot-feedback';
    feedback.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #4CAF50;
      color: white;
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 14px;
      z-index: 2147483647;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease-out;
    `;
    feedback.textContent = '📸 Screenshot captured';

    document.body.appendChild(feedback);

    setTimeout(() => {
      if (document.body.contains(feedback)) {
        document.body.removeChild(feedback);
      }
    }, 2000);
  }

  handleCaptureError(request, error) {
    console.error('Screenshot capture failed:', request.id, error);

    // Log error for debugging
    this.logError({
      type: 'screenshot_capture_failed',
      requestId: request.id,
      error: error.message,
      context: request.context,
      timestamp: Date.now()
    });

    // Show user feedback
    this.showCaptureError();
  }

  showCaptureError() {
    const error = document.createElement('div');
    error.className = 'docs-it-screenshot-error';
    error.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #f44336;
      color: white;
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 14px;
      z-index: 2147483647;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    `;
    error.textContent = '❌ Screenshot failed';

    document.body.appendChild(error);

    setTimeout(() => {
      if (document.body.contains(error)) {
        document.body.removeChild(error);
      }
    }, 3000);
  }

  async initializeOptimizationWorkers() {
    // Initialize Web Workers for parallel image processing
    if (window.Worker) {
      try {
        // Worker code would be loaded from a separate file
        // For now, we'll process in the main thread
        console.log('Screenshot optimization workers initialized (main thread)');
      } catch (error) {
        console.warn('Failed to initialize optimization workers:', error);
      }
    }
  }

  setupErrorHandling() {
    // Handle storage quota exceeded
    this.errorHandlers.set('QUOTA_EXCEEDED', async (error) => {
      console.warn('Storage quota exceeded, cleaning up old screenshots');
      await this.cleanupOldScreenshots();
    });

    // Handle network errors
    this.errorHandlers.set('NETWORK_ERROR', (error) => {
      console.warn('Network error during screenshot upload:', error);
      // Will retry later when online
    });

    // Handle invalid image data
    this.errorHandlers.set('INVALID_IMAGE', (error) => {
      console.error('Invalid image data:', error);
    });
  }

  async loadUserPreferences() {
    try {
      const preferences = await storage.get('screenshot_preferences');
      if (preferences) {
        Object.assign(this.optimizationSettings, preferences.optimization);
        Object.assign(this.storageConfig, preferences.storage);
      }
    } catch (error) {
      console.warn('Failed to load screenshot preferences:', error);
    }
  }

  async cleanupOldScreenshots() {
    // Remove oldest screenshots if storage is full
    const maxScreenshots = 100;
    if (this.screenshots.length > maxScreenshots) {
      this.screenshots.splice(0, this.screenshots.length - maxScreenshots);
    }
  }

  getBrowserZoom() {
    // Estimate browser zoom level
    return window.outerWidth / window.innerWidth;
  }

  generateScreenshotId() {
    return `screenshot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  logError(errorData) {
    // Send error to logging service or store locally
    console.error('Screenshot system error:', errorData);
  }

  // Public API
  async captureManualScreenshot(options = {}) {
    const request = {
      id: this.generateScreenshotId(),
      trigger: 'manual',
      context: options.context || {},
      priority: 5, // Highest priority for manual captures
      timestamp: Date.now(),
      attempts: 0,
      status: 'queued'
    };

    this.captureQueue.unshift(request); // Add to front of queue
    this.processCaptureQueue();

    return request.id;
  }

  async captureElementScreenshot(element, options = {}) {
    const rect = element.getBoundingClientRect();
    const context = {
      element: this.recorder.getElementInfo(element),
      elementBounds: {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      },
      type: 'element'
    };

    return this.captureManualScreenshot({ context, ...options });
  }

  async captureAreaScreenshot(x, y, width, height, options = {}) {
    const context = {
      area: { x, y, width, height },
      type: 'area'
    };

    return this.captureManualScreenshot({ context, ...options });
  }

  getScreenshots() {
    return this.screenshots;
  }

  getScreenshot(id) {
    return this.screenshots.find(s => s.id === id);
  }

  deleteScreenshot(id) {
    const index = this.screenshots.findIndex(s => s.id === id);
    if (index !== -1) {
      const screenshot = this.screenshots[index];
      this.screenshots.splice(index, 1);

      // Remove from session if exists
      if (this.recorder.recordingSession) {
        const sessionIndex = this.recorder.recordingSession.screenshots.findIndex(s => s.id === id);
        if (sessionIndex !== -1) {
          this.recorder.recordingSession.screenshots.splice(sessionIndex, 1);
        }
      }

      return screenshot;
    }
    return null;
  }

  updateSettings(settings) {
    Object.assign(this.optimizationSettings, settings);
    // Save preferences
    storage.set('screenshot_preferences', {
      optimization: this.optimizationSettings,
      storage: this.storageConfig
    });
  }

  getStats() {
    return {
      totalScreenshots: this.screenshots.length,
      queueSize: this.captureQueue.length,
      isProcessing: this.isProcessing,
      lastCaptureTime: this.lastCaptureTime,
      storageUsage: this.screenshots.reduce((total, s) => total + (s.fileSize || 0), 0)
    };
  }

  showScreenshotTools() {
    if (this.screenshotTools) {
      this.screenshotTools.show();
    }
  }

  hideScreenshotTools() {
    if (this.screenshotTools) {
      this.screenshotTools.hide();
    }
  }

  showScreenshotManager() {
    if (this.screenshotManager) {
      this.screenshotManager.show();
    }
  }

  hideScreenshotManager() {
    if (this.screenshotManager) {
      this.screenshotManager.hide();
    }
  }

  cleanup() {
    // Clean up event listeners and resources
    this.captureQueue = [];
    this.isProcessing = false;
    this.screenshots = [];

    // Clean up screenshot tools
    if (this.screenshotTools) {
      this.screenshotTools.clearSelections();
      this.screenshotTools = null;
    }

    // Clean up screenshot manager
    if (this.screenshotManager) {
      this.screenshotManager = null;
    }
  }
}

export default ScreenshotCaptureSystem;