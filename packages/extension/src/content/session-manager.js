// Recording session management for the browser recorder
import { storage } from '../shared/storage.js';

class RecordingSessionManager {
  constructor(recorder) {
    this.recorder = recorder;
    this.currentSession = null;
    this.sessionHistory = [];
    this.autoSaveTimer = null;
    this.performanceMonitor = null;
  }

  async createSession(options = {}) {
    const sessionId = options.sessionId || this.generateSessionId();

    this.currentSession = {
      id: sessionId,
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
        screen: {
          width: screen.width,
          height: screen.height,
          colorDepth: screen.colorDepth,
          pixelRatio: window.devicePixelRatio
        },
        timestamp: new Date().toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language,
        platform: navigator.platform,
        connection: this.getConnectionInfo(),
        features: this.getBrowserFeatures()
      },
      performance: {
        memory: this.getMemoryInfo(),
        navigation: this.getNavigationTiming(),
        resources: []
      },
      context: {
        referrer: document.referrer,
        cookieEnabled: navigator.cookieEnabled,
        doNotTrack: navigator.doNotTrack,
        online: navigator.onLine
      }
    };

    // Start performance monitoring
    this.startPerformanceMonitoring();

    // Start auto-save timer
    this.startAutoSave();

    // Initialize session context
    await this.initializeSessionContext();

    console.log(`Recording session created: ${sessionId}`);
    return this.currentSession;
  }

  async initializeSessionContext() {
    // Capture initial page state
    this.currentSession.initialState = {
      url: window.location.href,
      title: document.title,
      forms: this.captureFormStates(),
      inputs: this.captureInputStates(),
      urlParams: this.captureURLParameters(),
      cookies: this.captureCookies(),
      localStorage: this.captureLocalStorage(),
      sessionStorage: this.captureSessionStorage()
    };

    // Set up page context monitoring
    this.setupContextMonitoring();
  }

  captureFormStates() {
    const forms = Array.from(document.querySelectorAll('form'));
    return forms.map(form => ({
      id: form.id || '',
      action: form.action || '',
      method: form.method || 'GET',
      enctype: form.enctype || 'application/x-www-form-urlencoded',
      inputs: Array.from(form.querySelectorAll('input, select, textarea')).map(input => ({
        type: input.type || input.tagName.toLowerCase(),
        name: input.name || '',
        value: this.isSensitiveField(input) ? '[REDACTED]' : (input.value || ''),
        checked: input.checked || false,
        selected: input.selected || false,
        disabled: input.disabled || false,
        readonly: input.readonly || false,
        required: input.required || false
      }))
    }));
  }

  captureInputStates() {
    const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
    return inputs.map(input => ({
      type: input.type || input.tagName.toLowerCase(),
      name: input.name || '',
      id: input.id || '',
      value: this.isSensitiveField(input) ? '[REDACTED]' : (input.value || ''),
      checked: input.checked || false,
      selected: input.selected || false,
      disabled: input.disabled || false,
      readonly: input.readonly || false,
      required: input.required || false,
      placeholder: input.placeholder || ''
    }));
  }

  captureURLParameters() {
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (const [key, value] of params) {
      result[key] = value;
    }
    return result;
  }

  captureCookies() {
    try {
      return document.cookie.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        if (key && value) {
          // Skip sensitive cookies
          if (!this.isSensitiveCookie(key)) {
            acc[key] = value;
          }
        }
        return acc;
      }, {});
    } catch (error) {
      console.warn('Could not capture cookies:', error);
      return {};
    }
  }

  captureLocalStorage() {
    try {
      const result = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && !this.isSensitiveStorageKey(key)) {
          try {
            const value = localStorage.getItem(key);
            if (value && value.length < 1000) { // Only store small values
              result[key] = value;
            }
          } catch (error) {
            console.warn(`Could not access localStorage key: ${key}`);
          }
        }
      }
      return result;
    } catch (error) {
      console.warn('Could not capture localStorage:', error);
      return {};
    }
  }

  captureSessionStorage() {
    try {
      const result = {};
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && !this.isSensitiveStorageKey(key)) {
          try {
            const value = sessionStorage.getItem(key);
            if (value && value.length < 1000) {
              result[key] = value;
            }
          } catch (error) {
            console.warn(`Could not access sessionStorage key: ${key}`);
          }
        }
      }
      return result;
    } catch (error) {
      console.warn('Could not capture sessionStorage:', error);
      return {};
    }
  }

  isSensitiveField(element) {
    const sensitiveTypes = ['password', 'creditcard', 'ssn'];
    const sensitivePatterns = [/password/i, /credit/i, /card/i, /ssn/i, /security/i];

    if (sensitiveTypes.includes(element.type)) return true;
    if (sensitivePatterns.some(pattern =>
        pattern.test(element.name) ||
        pattern.test(element.id) ||
        pattern.test(element.placeholder))) {
      return true;
    }

    return false;
  }

  isSensitiveCookie(key) {
    const sensitivePatterns = [/session/i, /token/i, /auth/i, /password/i, /credit/i];
    return sensitivePatterns.some(pattern => pattern.test(key));
  }

  isSensitiveStorageKey(key) {
    const sensitivePatterns = [/password/i, /token/i, /auth/i, /credit/i, /session/i];
    return sensitivePatterns.some(pattern => pattern.test(key));
  }

  setupContextMonitoring() {
    // Monitor for context changes
    const observer = new MutationObserver((mutations) => {
      const hasSignificantChange = mutations.some(mutation => {
        return mutation.type === 'childList' &&
               (mutation.addedNodes.length > 0 || mutation.removedNodes.length > 0) &&
               !this.isRecorderUIElement(mutation.target);
      });

      if (hasSignificantChange) {
        this.updateSessionContext();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  isRecorderUIElement(element) {
    return element.closest && (
      element.closest('#docs-it-recording-enhanced') ||
      element.closest('[data-docs-it-ui]')
    );
  }

  updateSessionContext() {
    if (!this.currentSession) return;

    this.currentSession.context.currentState = {
      url: window.location.href,
      title: document.title,
      forms: this.captureFormStates(),
      timestamp: Date.now()
    };
  }

  addStep(step) {
    if (!this.currentSession) return;

    // Assign sequential ID
    step.id = this.currentSession.steps.length + 1;
    step.sessionId = this.currentSession.id;
    step.timestamp = step.timestamp || Date.now();

    // Add performance data
    if (this.performanceMonitor) {
      step.performance = {
        memory: this.getMemoryInfo(),
        timing: this.getRelativeTiming()
      };
    }

    this.currentSession.steps.push(step);
    this.lastStepTime = Date.now();

    // Check for session size limits
    this.checkSessionLimits();
  }

  checkSessionLimits() {
    const maxSteps = 10000; // Maximum steps per session
    const maxDuration = 2 * 60 * 60 * 1000; // 2 hours

    if (this.currentSession.steps.length >= maxSteps) {
      console.warn(`Session step limit reached (${maxSteps})`);
      this.recorder.pauseRecording({ reason: 'step_limit_reached' });
    }

    const duration = Date.now() - this.currentSession.startTime;
    if (duration >= maxDuration) {
      console.warn(`Session duration limit reached (${maxDuration}ms)`);
      this.recorder.pauseRecording({ reason: 'duration_limit_reached' });
    }

    // Memory usage check
    if (performance.memory) {
      const memoryMB = performance.memory.usedJSHeapSize / 1024 / 1024;
      if (memoryMB > 100) { // 100MB limit
        console.warn(`Memory usage high: ${memoryMB.toFixed(2)}MB`);
        this.recorder.pauseRecording({ reason: 'memory_limit_reached' });
      }
    }
  }

  startPerformanceMonitoring() {
    this.performanceMonitor = {
      startTime: performance.now(),
      memorySamples: [],
      timingSamples: []
    };

    // Sample memory usage every 5 seconds
    this.memoryInterval = setInterval(() => {
      const memoryInfo = this.getMemoryInfo();
      this.performanceMonitor.memorySamples.push({
        timestamp: Date.now(),
        ...memoryInfo
      });
    }, 5000);

    // Sample timing information
    this.timingInterval = setInterval(() => {
      const timingInfo = this.getRelativeTiming();
      this.performanceMonitor.timingSamples.push({
        timestamp: Date.now(),
        ...timingInfo
      });
    }, 1000);
  }

  stopPerformanceMonitoring() {
    if (this.memoryInterval) {
      clearInterval(this.memoryInterval);
    }
    if (this.timingInterval) {
      clearInterval(this.timingInterval);
    }
  }

  getMemoryInfo() {
    if (performance.memory) {
      return {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit,
        usedMB: (performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(2)
      };
    }
    return null;
  }

  getNavigationTiming() {
    if (performance.getEntriesByType) {
      const navigation = performance.getEntriesByType('navigation')[0];
      if (navigation) {
        return {
          domComplete: navigation.domComplete,
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
          loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
          firstPaint: navigation.responseEnd,
          total: navigation.loadEventEnd
        };
      }
    }
    return null;
  }

  getRelativeTiming() {
    const now = performance.now();
    const sessionStart = this.performanceMonitor?.startTime || now;
    return {
      relativeTime: now - sessionStart,
      absoluteTime: now
    };
  }

  getConnectionInfo() {
    if (navigator.connection) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt,
        saveData: navigator.connection.saveData
      };
    }
    return null;
  }

  getBrowserFeatures() {
    return {
      localStorage: typeof(Storage) !== "undefined",
      sessionStorage: typeof(Storage) !== "undefined",
      webWorkers: typeof(Worker) !== "undefined",
      serviceWorkers: 'serviceWorker' in navigator,
      notifications: 'Notification' in window,
      geolocation: 'geolocation' in navigator,
      webGL: !!document.createElement('canvas').getContext('webgl'),
      webGL2: !!document.createElement('canvas').getContext('webgl2'),
      websockets: 'WebSocket' in window,
      indexedDB: 'indexedDB' in window,
      webRTC: 'RTCPeerConnection' in window,
      webAssembly: typeof WebAssembly === 'object'
    };
  }

  startAutoSave() {
    // Auto-save every 30 seconds or every 100 steps
    this.autoSaveTimer = setInterval(() => {
      this.autoSave();
    }, 30000);
  }

  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  async autoSave() {
    if (!this.currentSession) return;

    try {
      await storage.updateRecordingState({
        session: this.currentSession,
        lastSaved: Date.now()
      });
      console.log('Session auto-saved');
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  }

  async pauseSession(reason = 'user_paused') {
    if (!this.currentSession) return;

    this.currentSession.pausedAt = Date.now();
    this.currentSession.pauseReason = reason;

    // Stop performance monitoring during pause
    this.stopPerformanceMonitoring();

    // Save pause state
    await this.autoSave();
  }

  async resumeSession() {
    if (!this.currentSession) return;

    const pauseDuration = this.currentSession.pausedAt ?
      Date.now() - this.currentSession.pausedAt : 0;

    this.currentSession.totalPausedTime = (this.currentSession.totalPausedTime || 0) + pauseDuration;
    this.currentSession.resumedAt = Date.now();
    delete this.currentSession.pausedAt;
    delete this.currentSession.pauseReason;

    // Restart performance monitoring
    this.startPerformanceMonitoring();
  }

  async endSession() {
    if (!this.currentSession) return null;

    // Stop monitoring
    this.stopPerformanceMonitoring();
    this.stopAutoSave();

    // Finalize session data
    this.currentSession.endTime = Date.now();
    this.currentSession.duration = this.currentSession.endTime - this.currentSession.startTime - (this.currentSession.totalPausedTime || 0);
    this.currentSession.stepCount = this.currentSession.steps.length;
    this.currentSession.screenshotCount = this.currentSession.screenshots.length;

    // Add final performance summary
    this.currentSession.performanceSummary = this.generatePerformanceSummary();

    // Add final context
    this.updateSessionContext();

    // Move to history
    this.sessionHistory.push(this.currentSession);

    const completedSession = { ...this.currentSession };
    this.currentSession = null;

    console.log(`Recording session ended: ${completedSession.id}`);
    return completedSession;
  }

  generatePerformanceSummary() {
    if (!this.performanceMonitor) return null;

    const memorySamples = this.performanceMonitor.memorySamples;
    const timingSamples = this.performanceMonitor.timingSamples;

    return {
      memory: {
        average: memorySamples.length > 0 ?
          memorySamples.reduce((sum, sample) => sum + sample.used, 0) / memorySamples.length : 0,
        peak: Math.max(...memorySamples.map(s => s.used)),
        samples: memorySamples.length
      },
      timing: {
        averageInterval: timingSamples.length > 1 ?
          timingSamples.reduce((sum, sample, i) => {
            if (i === 0) return 0;
            return sum + (sample.timestamp - timingSamples[i-1].timestamp);
          }, 0) / (timingSamples.length - 1) : 0,
        samples: timingSamples.length
      }
    };
  }

  getSessionStats() {
    if (!this.currentSession) return null;

    const now = Date.now();
    const activeDuration = now - this.currentSession.startTime - (this.currentSession.totalPausedTime || 0);

    return {
      sessionId: this.currentSession.id,
      duration: activeDuration,
      stepCount: this.currentSession.steps.length,
      screenshotCount: this.currentSession.screenshots.length,
      pausedTime: this.currentSession.totalPausedTime || 0,
      memoryUsage: this.getMemoryInfo()?.usedMB || 'unknown'
    };
  }

  exportSession() {
    if (!this.currentSession) return null;

    return {
      session: this.currentSession,
      stats: this.getSessionStats(),
      timestamp: Date.now()
    };
  }

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default RecordingSessionManager;