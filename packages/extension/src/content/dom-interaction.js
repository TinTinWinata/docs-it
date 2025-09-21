// Advanced DOM interaction handling for the browser recorder
class DOMInteractionHandler {
  constructor(recorder) {
    this.recorder = recorder;
    this.mutationObserver = null;
    this.resizeObserver = null;
    this.intersectionObserver = null;
    this.activeObservers = new Set();
  }

  setupAdvancedObservers() {
    this.setupMutationObserver();
    this.setupResizeObserver();
    this.setupIntersectionObserver();
    this.setupCustomEventListeners();
  }

  setupMutationObserver() {
    // Advanced mutation observer for comprehensive DOM change tracking
    this.mutationObserver = new MutationObserver((mutations) => {
      const significantChanges = this.processMutations(mutations);
      if (significantChanges.length > 0) {
        this.recorder.addStep({
          type: 'dom_mutation',
          timestamp: Date.now(),
          data: {
            mutations: significantChanges,
            url: window.location.href,
            viewport: {
              width: window.innerWidth,
              height: window.innerHeight
            }
          }
        });
      }
    });

    this.mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeOldValue: true,
      characterData: true,
      characterDataOldValue: true,
      childList: true,
      subtree: true,
      attributeFilter: ['class', 'style', 'hidden', 'disabled', 'readonly']
    });

    this.activeObservers.add(this.mutationObserver);
  }

  setupResizeObserver() {
    // Monitor element size changes
    this.resizeObserver = new ResizeObserver((entries) => {
      const significantResizes = entries.filter(entry => {
        const widthChange = Math.abs(entry.contentRect.width - (entry.prevContentRect?.width || 0));
        const heightChange = Math.abs(entry.contentRect.height - (entry.prevContentRect?.height || 0));
        return widthChange > 10 || heightChange > 10; // Only significant changes
      });

      if (significantResizes.length > 0) {
        this.recorder.addStep({
          type: 'element_resize',
          timestamp: Date.now(),
          data: {
            elements: significantResizes.map(entry => ({
              element: this.recorder.getElementInfo(entry.target),
              oldSize: entry.prevContentRect ? {
                width: entry.prevContentRect.width,
                height: entry.prevContentRect.height
              } : null,
              newSize: {
                width: entry.contentRect.width,
                height: entry.contentRect.height
              }
            }))
          }
        });
      }
    });

    // Observe important dynamic elements
    this.observeDynamicElements(this.resizeObserver);
    this.activeObservers.add(this.resizeObserver);
  }

  setupIntersectionObserver() {
    // Track element visibility changes
    this.intersectionObserver = new IntersectionObserver((entries) => {
      const visibilityChanges = entries.filter(entry => {
        return entry.isIntersecting !== entry.prevIsIntersecting;
      });

      if (visibilityChanges.length > 0) {
        this.recorder.addStep({
          type: 'visibility_change',
          timestamp: Date.now(),
          data: {
            changes: visibilityChanges.map(entry => ({
              element: this.recorder.getElementInfo(entry.target),
              isVisible: entry.isIntersecting,
              intersectionRatio: entry.intersectionRatio,
              boundingRect: entry.boundingClientRect
            }))
          }
        });
      }

      // Update previous intersection state
      visibilityChanges.forEach(entry => {
        entry.prevIsIntersecting = entry.isIntersecting;
      });
    }, {
      threshold: [0, 0.1, 0.5, 0.9, 1.0],
      rootMargin: '50px'
    });

    // Observe important elements for visibility
    this.observeImportantElements(this.intersectionObserver);
    this.activeObservers.add(this.intersectionObserver);
  }

  setupCustomEventListeners() {
    // Listen for custom application events
    const customEvents = [
      'app:routeChange', 'app:modalOpen', 'app:modalClose',
      'app:notification', 'app:error', 'app:success',
      'app:loadingStart', 'app:loadingEnd'
    ];

    customEvents.forEach(eventName => {
      document.addEventListener(eventName, this.handleCustomEvent.bind(this), true);
    });

    // Listen for framework-specific events
    this.setupFrameworkListeners();
  }

  setupFrameworkListeners() {
    // React specific events
    if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
      console.log('React detected, setting up React-specific listeners');
      // Additional React-specific monitoring can be added here
    }

    // Vue specific events
    if (window.__VUE__) {
      console.log('Vue detected, setting up Vue-specific listeners');
      // Additional Vue-specific monitoring can be added here
    }

    // Angular specific events
    if (window.getAllAngularTestabilities) {
      console.log('Angular detected, setting up Angular-specific listeners');
      // Additional Angular-specific monitoring can be added here
    }
  }

  handleCustomEvent(event) {
    this.recorder.addStep({
      type: 'custom_event',
      timestamp: Date.now(),
      data: {
        eventName: event.type,
        detail: this.sanitizeEventDetail(event.detail),
        target: this.recorder.getElementInfo(event.target),
        bubbles: event.bubbles,
        cancelable: event.cancelable
      }
    });
  }

  processMutations(mutations) {
    const significantChanges = [];

    mutations.forEach(mutation => {
      // Skip mutations on our own UI elements
      if (this.isRecorderUIElement(mutation.target)) return;

      const change = {
        type: mutation.type,
        target: this.recorder.getElementSelector(mutation.target),
        timestamp: Date.now()
      };

      switch (mutation.type) {
        case 'attributes':
          if (this.isSignificantAttributeChange(mutation)) {
            change.attributeName = mutation.attributeName;
            change.oldValue = mutation.oldValue;
            change.newValue = mutation.target.getAttribute(mutation.attributeName);
            significantChanges.push(change);
          }
          break;

        case 'childList':
          const addedNodes = Array.from(mutation.addedNodes).filter(node =>
            node.nodeType === Node.ELEMENT_NODE && !this.isRecorderUIElement(node)
          );

          const removedNodes = Array.from(mutation.removedNodes).filter(node =>
            node.nodeType === Node.ELEMENT_NODE && !this.isRecorderUIElement(node)
          );

          if (addedNodes.length > 0 || removedNodes.length > 0) {
            change.addedNodes = addedNodes.map(node => this.recorder.getElementInfo(node));
            change.removedNodes = removedNodes.map(node => ({
              tagName: node.tagName.toLowerCase(),
              id: node.id || '',
              className: node.className || ''
            }));
            significantChanges.push(change);
          }
          break;

        case 'characterData':
          if (mutation.target.textContent && mutation.target.textContent.trim().length > 0) {
            change.oldValue = mutation.oldValue;
            change.newValue = mutation.target.textContent;
            significantChanges.push(change);
          }
          break;
      }
    });

    return significantChanges;
  }

  isSignificantAttributeChange(mutation) {
    const significantAttributes = ['class', 'style', 'hidden', 'disabled', 'readonly', 'aria-hidden'];
    return significantAttributes.includes(mutation.attributeName);
  }

  isRecorderUIElement(element) {
    return element.closest && (
      element.closest('#docs-it-recording-enhanced') ||
      element.closest('[data-docs-it-ui]') ||
      element.closest('.docs-it-overlay')
    );
  }

  sanitizeEventDetail(detail) {
    if (!detail) return null;

    // Remove sensitive information and large objects
    if (typeof detail === 'object') {
      const sanitized = {};
      for (const [key, value] of Object.entries(detail)) {
        if (typeof value === 'string' && value.length < 1000) {
          sanitized[key] = value;
        } else if (typeof value === 'number' || typeof value === 'boolean') {
          sanitized[key] = value;
        }
      }
      return sanitized;
    }

    return detail;
  }

  observeDynamicElements(observer) {
    // Observe elements that are likely to change size
    const dynamicSelectors = [
      '.modal', '.dialog', '.popover', '.dropdown',
      '[data-role="dynamic"]', '.dynamic-content',
      '.sidebar', '.panel', '.widget'
    ];

    dynamicSelectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        observer.observe(element);
      });
    });
  }

  observeImportantElements(observer) {
    // Observe elements that are important for user interaction
    const importantSelectors = [
      'button', 'input', 'select', 'textarea', 'a',
      '[role="button"]', '[role="link"]', '[role="dialog"]',
      '.notification', '.alert', '.toast'
    ];

    importantSelectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(element => {
        observer.observe(element);
      });
    });
  }

  handleFormValidation(form) {
    // Monitor form validation events
    form.addEventListener('invalid', (event) => {
      this.recorder.addStep({
        type: 'form_validation',
        timestamp: Date.now(),
        data: {
          element: this.recorder.getElementInfo(event.target),
          validationMessage: event.target.validationMessage,
          validity: {
            valid: event.target.validity.valid,
            valueMissing: event.target.validity.valueMissing,
            typeMismatch: event.target.validity.typeMismatch,
            patternMismatch: event.target.validity.patternMismatch,
            tooLong: event.target.validity.tooLong,
            tooShort: event.target.validity.tooShort,
            rangeUnderflow: event.target.validity.rangeUnderflow,
            rangeOverflow: event.target.validity.rangeOverflow,
            stepMismatch: event.target.validity.stepMismatch,
            badInput: event.target.validity.badInput
          }
        }
      });
    }, true);
  }

  handleDragAndDrop() {
    // Handle drag and drop interactions
    const dragEvents = ['dragstart', 'dragend', 'dragover', 'drop'];

    dragEvents.forEach(eventName => {
      document.addEventListener(eventName, (event) => {
        if (!this.recorder.shouldRecordEvent(event)) return;

        const dataTransfer = {
          effectAllowed: event.dataTransfer?.effectAllowed,
          dropEffect: event.dataTransfer?.dropEffect,
          files: event.dataTransfer?.files?.length || 0,
          types: Array.from(event.dataTransfer?.types || [])
        };

        this.recorder.addStep({
          type: 'drag_drop',
          timestamp: Date.now(),
          data: {
            eventName,
            element: this.recorder.getElementInfo(event.target),
            dataTransfer,
            x: event.clientX,
            y: event.clientY
          }
        });
      }, true);
    });
  }

  handleKeyboardShortcuts() {
    // Record common keyboard shortcuts
    const shortcuts = {
      'Control+c': 'copy',
      'Control+v': 'paste',
      'Control+x': 'cut',
      'Control+z': 'undo',
      'Control+y': 'redo',
      'Control+s': 'save',
      'Control+f': 'find',
      'Control+a': 'select_all',
      'Escape': 'escape',
      'Enter': 'enter',
      'Tab': 'tab'
    };

    document.addEventListener('keydown', (event) => {
      if (!this.recorder.shouldRecordEvent(event)) return;

      const key = event.key;
      const modifiers = [];
      if (event.ctrlKey) modifiers.push('Control');
      if (event.shiftKey) modifiers.push('Shift');
      if (event.altKey) modifiers.push('Alt');
      if (event.metaKey) modifiers.push('Meta');

      const shortcut = [...modifiers, key].join('+');

      if (shortcuts[shortcut]) {
        this.recorder.addStep({
          type: 'keyboard_shortcut',
          timestamp: Date.now(),
          data: {
            shortcut,
            action: shortcuts[shortcut],
            element: this.recorder.getElementInfo(event.target)
          }
        });
      }
    }, true);
  }

  handleMediaEvents() {
    // Handle video/audio events
    const mediaElements = document.querySelectorAll('video, audio');

    mediaElements.forEach(media => {
      const mediaEvents = ['play', 'pause', 'ended', 'seeked', 'volumechange'];

      mediaEvents.forEach(eventName => {
        media.addEventListener(eventName, (event) => {
          this.recorder.addStep({
            type: 'media_event',
            timestamp: Date.now(),
            data: {
              eventName,
              element: this.recorder.getElementInfo(event.target),
              currentTime: event.target.currentTime,
              duration: event.target.duration,
              volume: event.target.volume,
              paused: event.target.paused
            }
          });
        }, true);
      });
    });
  }

  cleanup() {
    // Clean up all observers
    this.activeObservers.forEach(observer => {
      if (observer && typeof observer.disconnect === 'function') {
        observer.disconnect();
      }
    });
    this.activeObservers.clear();
  }

  // Public API for external components
  observeElement(element, observerType = 'mutation') {
    switch (observerType) {
      case 'mutation':
        if (this.mutationObserver) {
          this.mutationObserver.observe(element, {
            attributes: true,
            childList: true,
            subtree: false
          });
        }
        break;
      case 'resize':
        if (this.resizeObserver) {
          this.resizeObserver.observe(element);
        }
        break;
      case 'intersection':
        if (this.intersectionObserver) {
          this.intersectionObserver.observe(element);
        }
        break;
    }
  }

  unobserveElement(element, observerType = 'all') {
    if (observerType === 'all' || observerType === 'mutation') {
      this.mutationObserver?.unobserve(element);
    }
    if (observerType === 'all' || observerType === 'resize') {
      this.resizeObserver?.unobserve(element);
    }
    if (observerType === 'all' || observerType === 'intersection') {
      this.intersectionObserver?.unobserve(element);
    }
  }
}

export default DOMInteractionHandler;