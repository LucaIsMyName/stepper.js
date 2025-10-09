/**
 * StepperJS - A lightweight, TypeScript-first multi-step form library
 * 
 * @author Luca Mack
 * @version 0.1.0
 * @license MIT
 */

// Export main class
export { MultiStepForm } from './MultiStepForm';

// Export types for TypeScript users
export type {
  MultiStepConfig,
  StepConfig,
  ButtonLabels,
  ValidationError,
  MultiStepFormAPI,
  Step,
  NavigationButton,
  AnimationType,
  AnimationConfig
} from './types';

// Export validation utilities
export {
  validateStepHTML5,
  validateRequiredFields,
  displayServerErrors,
  clearAllErrors,
  validationRules
} from './validation';

// Export utility functions
export {
  safeQuerySelector,
  safeQuerySelectorAll,
  scrollToElement,
  createElement,
  getFormFields,
  getFormDataAsObject
} from './utils';

// Export animation utilities
export {
  injectAnimationStyles,
  removeAnimationStyles,
  animateStepTransition,
  getDefaultAnimationConfig
} from './animations';

// Export dynamic loader utilities
export {
  DynamicFormLoader,
  initializeWhenReady,
  initializeOnDOMReady,
  initializeWithObserver
} from './DynamicLoader';

export type {
  DynamicLoaderOptions
} from './DynamicLoader';

// Default export for convenience
export { MultiStepForm as default } from './MultiStepForm';
