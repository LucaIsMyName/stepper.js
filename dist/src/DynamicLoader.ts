/**
 * Dynamic loader utilities for handling third-party forms
 */

import { MultiStepForm } from './MultiStepForm';
import { MultiStepConfig } from './types';

/**
 * Options for dynamic form initialization
 */
export interface DynamicLoaderOptions {
  /** Maximum time to wait for form to appear (ms) */
  timeout?: number;
  /** Polling interval to check for form existence (ms) */
  pollInterval?: number;
  /** Callback when form is found and initialized */
  onInitialized?: (stepper: MultiStepForm) => void;
  /** Callback when timeout is reached */
  onTimeout?: () => void;
  /** Additional selectors to wait for before initializing */
  waitForSelectors?: string[];
}

/**
 * Initialize MultiStepForm when third-party form becomes available
 */
export class DynamicFormLoader {
  private config: MultiStepConfig;
  private options: DynamicLoaderOptions;
  private pollTimer?: NodeJS.Timeout;
  private timeoutTimer?: NodeJS.Timeout;
  private stepper?: MultiStepForm;

  constructor(config: MultiStepConfig, options: DynamicLoaderOptions = {}) {
    this.config = config;
    this.options = {
      timeout: 10000, // 10 seconds default
      pollInterval: 100, // 100ms default
      ...options
    };
  }

  /**
   * Start waiting for form to become available
   */
  public start(): Promise<MultiStepForm> {
    return new Promise((resolve, reject) => {
      // Set timeout
      if (this.options.timeout) {
        this.timeoutTimer = setTimeout(() => {
          this.cleanup();
          if (this.options.onTimeout) {
            this.options.onTimeout();
          }
          reject(new Error(`Form not found within ${this.options.timeout}ms`));
        }, this.options.timeout);
      }

      // Start polling
      this.pollTimer = setInterval(() => {
        if (this.checkFormAvailability()) {
          this.cleanup();
          try {
            this.stepper = new MultiStepForm(this.config);
            if (this.options.onInitialized) {
              this.options.onInitialized(this.stepper);
            }
            resolve(this.stepper);
          } catch (error) {
            reject(error);
          }
        }
      }, this.options.pollInterval);
    });
  }

  /**
   * Stop waiting and cleanup
   */
  public stop(): void {
    this.cleanup();
  }

  /**
   * Get the initialized stepper instance
   */
  public getStepper(): MultiStepForm | undefined {
    return this.stepper;
  }

  /**
   * Check if form and all required elements are available
   */
  private checkFormAvailability(): boolean {
    // Check main form
    const form = document.querySelector(this.config.formSelector);
    if (!form) {
      return false;
    }

    // Check all step selectors
    for (const step of this.config.steps) {
      const stepElement = document.querySelector(step.selector);
      if (!stepElement) {
        return false;
      }
    }

    // Check additional selectors if specified
    if (this.options.waitForSelectors) {
      for (const selector of this.options.waitForSelectors) {
        const element = document.querySelector(selector);
        if (!element) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Cleanup timers
   */
  private cleanup(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = undefined;
    }
    if (this.timeoutTimer) {
      clearTimeout(this.timeoutTimer);
      this.timeoutTimer = undefined;
    }
  }
}

/**
 * Utility function for easy dynamic initialization
 */
export function initializeWhenReady(
  config: MultiStepConfig,
  options: DynamicLoaderOptions = {}
): Promise<MultiStepForm> {
  const loader = new DynamicFormLoader(config, options);
  return loader.start();
}

/**
 * Initialize with DOM ready state checking
 */
export function initializeOnDOMReady(
  config: MultiStepConfig,
  options: DynamicLoaderOptions = {}
): Promise<MultiStepForm> {
  return new Promise((resolve, reject) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        initializeWhenReady(config, options).then(resolve).catch(reject);
      });
    } else {
      initializeWhenReady(config, options).then(resolve).catch(reject);
    }
  });
}

/**
 * Initialize with MutationObserver for better performance
 */
export function initializeWithObserver(
  config: MultiStepConfig,
  options: DynamicLoaderOptions = {}
): Promise<MultiStepForm> {
  return new Promise((resolve, reject) => {
    // Check if already available
    const loader = new DynamicFormLoader(config, options);
    if (loader['checkFormAvailability']()) {
      try {
        const stepper = new MultiStepForm(config);
        if (options.onInitialized) {
          options.onInitialized(stepper);
        }
        resolve(stepper);
        return;
      } catch (error) {
        reject(error);
        return;
      }
    }

    // Use MutationObserver for better performance
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          if (loader['checkFormAvailability']()) {
            observer.disconnect();
            try {
              const stepper = new MultiStepForm(config);
              if (options.onInitialized) {
                options.onInitialized(stepper);
              }
              resolve(stepper);
              return;
            } catch (error) {
              reject(error);
              return;
            }
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Fallback timeout
    if (options.timeout) {
      setTimeout(() => {
        observer.disconnect();
        if (options.onTimeout) {
          options.onTimeout();
        }
        reject(new Error(`Form not found within ${options.timeout}ms`));
      }, options.timeout);
    }
  });
}
