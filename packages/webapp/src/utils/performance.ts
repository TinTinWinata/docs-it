/**
 * Performance Monitoring Utilities
 * Tools for monitoring 60fps animation performance
 */

// Frame rate monitoring
export class FrameRateMonitor {
  private frames: number = 0;
  private lastTime: number = performance.now();
  private fps: number = 0;
  private callback?: (fps: number) => void;
  private animationId?: number;

  constructor(callback?: (fps: number) => void) {
    this.callback = callback;
  }

  start() {
    this.tick();
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  private tick = () => {
    this.frames++;
    const currentTime = performance.now();

    if (currentTime >= this.lastTime + 1000) {
      this.fps = Math.round((this.frames * 1000) / (currentTime - this.lastTime));
      this.frames = 0;
      this.lastTime = currentTime;

      if (this.callback) {
        this.callback(this.fps);
      }
    }

    this.animationId = requestAnimationFrame(this.tick);
  };

  getFPS(): number {
    return this.fps;
  }
}

// Animation performance optimizer
export class AnimationOptimizer {
  private static instance: AnimationOptimizer;
  private performanceMode: 'auto' | 'high' | 'low' = 'auto';
  private frameRateMonitor: FrameRateMonitor;
  private lowPerformanceThreshold = 30;
  private highPerformanceThreshold = 55;

  constructor() {
    this.frameRateMonitor = new FrameRateMonitor(this.handleFrameRate);
    this.detectPerformanceMode();
  }

  static getInstance(): AnimationOptimizer {
    if (!AnimationOptimizer.instance) {
      AnimationOptimizer.instance = new AnimationOptimizer();
    }
    return AnimationOptimizer.instance;
  }

  private detectPerformanceMode() {
    // Check device capabilities
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');

    if (!gl) {
      this.performanceMode = 'low';
      return;
    }

    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.performanceMode = 'low';
      return;
    }

    // Check hardware concurrency
    const cores = navigator.hardwareConcurrency || 2;
    if (cores < 4) {
      this.performanceMode = 'low';
      return;
    }

    // Start monitoring frame rate
    this.frameRateMonitor.start();
  }

  private handleFrameRate = (fps: number) => {
    if (fps < this.lowPerformanceThreshold) {
      this.performanceMode = 'low';
    } else if (fps > this.highPerformanceThreshold) {
      this.performanceMode = 'high';
    }
  };

  getPerformanceMode(): 'auto' | 'high' | 'low' {
    return this.performanceMode;
  }

  shouldUseHighQualityAnimations(): boolean {
    return this.performanceMode === 'high' || this.performanceMode === 'auto';
  }

  shouldUseParticleEffects(): boolean {
    return this.performanceMode === 'high';
  }

  shouldUseComplexAnimations(): boolean {
    return this.performanceMode !== 'low';
  }

  getAnimationDuration(baseDuration: number): number {
    switch (this.performanceMode) {
      case 'low':
        return baseDuration * 0.5; // Faster animations for low-end devices
      case 'high':
        return baseDuration;
      default:
        return baseDuration * 0.8;
    }
  }

  cleanup() {
    this.frameRateMonitor.stop();
  }
}

// Intersection Observer for lazy animations
export class LazyAnimationObserver {
  private observer: IntersectionObserver;
  private elements: Map<Element, () => void> = new Map();

  constructor(options: IntersectionObserverInit = {}) {
    this.observer = new IntersectionObserver(this.handleIntersection, {
      threshold: 0.1,
      rootMargin: '50px',
      ...options,
    });
  }

  private handleIntersection = (entries: IntersectionObserverEntry[]) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const callback = this.elements.get(entry.target);
        if (callback) {
          callback();
          this.unobserve(entry.target);
        }
      }
    });
  };

  observe(element: Element, callback: () => void) {
    this.elements.set(element, callback);
    this.observer.observe(element);
  }

  unobserve(element: Element) {
    this.elements.delete(element);
    this.observer.unobserve(element);
  }

  disconnect() {
    this.observer.disconnect();
    this.elements.clear();
  }
}

// Performance metrics collector
export class PerformanceMetrics {
  private static metrics: Map<string, number> = new Map();

  static mark(name: string) {
    performance.mark(name);
    this.metrics.set(name, performance.now());
  }

  static measure(name: string, startMark: string, endMark?: string) {
    if (endMark) {
      performance.measure(name, startMark, endMark);
    } else {
      performance.measure(name, startMark);
    }

    const entry = performance.getEntriesByName(name, 'measure')[0];
    return entry ? entry.duration : 0;
  }

  static getMetric(name: string): number | undefined {
    return this.metrics.get(name);
  }

  static getAllMetrics(): Map<string, number> {
    return new Map(this.metrics);
  }

  static clearMetrics() {
    performance.clearMarks();
    performance.clearMeasures();
    this.metrics.clear();
  }
}

// Animation frame scheduler
export class AnimationScheduler {
  private callbacks: Set<() => void> = new Set();
  private running = false;

  add(callback: () => void) {
    this.callbacks.add(callback);
    if (!this.running) {
      this.start();
    }
  }

  remove(callback: () => void) {
    this.callbacks.delete(callback);
    if (this.callbacks.size === 0) {
      this.stop();
    }
  }

  private start() {
    this.running = true;
    this.tick();
  }

  private stop() {
    this.running = false;
  }

  private tick = () => {
    if (!this.running) return;

    this.callbacks.forEach((callback) => {
      try {
        callback();
      } catch (error) {
        console.error('Animation callback error:', error);
      }
    });

    if (this.callbacks.size > 0) {
      requestAnimationFrame(this.tick);
    } else {
      this.running = false;
    }
  };
}

// Utility functions
export const optimizeForPerformance = {
  // Debounce resize events
  debounceResize: (callback: () => void, delay = 100) => {
    let timeoutId: NodeJS.Timeout;
    return () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(callback, delay);
    };
  },

  // Throttle scroll events
  throttleScroll: (callback: () => void, delay = 16) => {
    let lastCall = 0;
    return () => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        callback();
        lastCall = now;
      }
    };
  },

  // Check if element is in viewport
  isInViewport: (element: Element, threshold = 0): boolean => {
    const rect = element.getBoundingClientRect();
    const viewHeight = Math.max(document.documentElement.clientHeight, window.innerHeight);
    const viewWidth = Math.max(document.documentElement.clientWidth, window.innerWidth);

    return (
      rect.bottom >= threshold &&
      rect.right >= threshold &&
      rect.top <= viewHeight - threshold &&
      rect.left <= viewWidth - threshold
    );
  },

  // Preload critical resources
  preloadResource: (href: string, as: string, type?: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = href;
      link.as = as;
      if (type) link.type = type;

      link.onload = () => resolve();
      link.onerror = reject;

      document.head.appendChild(link);
    });
  },
};

// Export singleton instance
export const animationOptimizer = AnimationOptimizer.getInstance();