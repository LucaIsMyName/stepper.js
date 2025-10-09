/**
 * Animation types for step transitions
 */
export type AnimationType = 'none' | 'fade' | 'slideHorizontal' | 'slideHorizontalReverse' | 'slideVertical';

/**
 * Animation configuration
 */
export interface AnimationConfig {
  /** Type of animation to use */
  type: AnimationType;
  /** Animation duration in milliseconds (default: 300) */
  duration?: number;
  /** CSS easing function (default: 'ease-in-out') */
  easing?: string;
}

/**
 * Configuration for individual step
 */
export interface StepConfig {
  /** CSS selector for the step container */
  selector: string;
  /** Enable/disable validation for this step (default: true) */
  validate?: boolean;
  /** Custom text for previous button on this step */
  prevButton?: string;
  /** Custom text for next button on this step */
  nextButton?: string;
}

/**
 * Global button labels configuration
 */
export interface ButtonLabels {
  /** Default text for next buttons */
  next?: string;
  /** Default text for previous buttons */
  prev?: string;
  /** Text for submit button on final step */
  submit?: string;
}

/**
 * Validation error details
 */
export interface ValidationError {
  /** Step index where error occurred */
  step: number;
  /** Field name or selector that failed validation */
  field: string;
  /** Error message */
  message: string;
  /** Optional error code */
  code?: string;
}

/**
 * Main configuration object for MultiStepForm
 */
export interface MultiStepConfig {
  /** CSS selector for the form container */
  formSelector: string;
  /** Array of step configurations */
  steps: StepConfig[];
  /** Global button label overrides */
  buttonLabels?: ButtonLabels;
  /** Custom validation function for all steps */
  validation?: (fields: NodeListOf<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => boolean;
  /** Callback fired when step changes */
  onStepChange?: (currentStep: number, previousStep: number) => void;
  /** Callback fired when validation fails */
  onValidationError?: (errors: ValidationError[]) => void;
  /** Callback fired before step change (can prevent change by returning false) */
  beforeStepChange?: (currentStep: number, nextStep: number) => boolean | Promise<boolean>;
  /** Auto-scroll to form on step change (default: true) */
  autoScroll?: boolean;
  /** Scroll offset from top in pixels (default: 20) */
  scrollOffset?: number;
  /** CSS classes for navigation buttons */
  buttonClasses?: {
    prev?: string;
    next?: string;
    submit?: string;
    container?: string;
  };
  /** Animation configuration for step transitions */
  animation?: AnimationConfig;
}

/**
 * Internal step representation
 */
export interface Step {
  /** DOM element for the step */
  element: HTMLElement;
  /** Step index */
  index: number;
  /** Whether validation is enabled */
  validate: boolean;
  /** Configuration object */
  config: StepConfig;
}

/**
 * Navigation button configuration
 */
export interface NavigationButton {
  /** Button type */
  type: 'prev' | 'next' | 'submit';
  /** Button text */
  text: string;
  /** CSS classes */
  className: string;
  /** Click handler */
  onClick: () => void;
}

/**
 * Public API methods
 */
export interface MultiStepFormAPI {
  /** Go to specific step by index */
  goToStep(stepIndex: number): boolean;
  /** Go to next step */
  nextStep(): boolean;
  /** Go to previous step */
  prevStep(): boolean;
  /** Get current step index */
  getCurrentStep(): number;
  /** Get total number of steps */
  getTotalSteps(): number;
  /** Validate current step */
  validateCurrentStep(): boolean;
  /** Show server-side validation errors */
  showServerErrors(errors: ValidationError[]): void;
  /** Clear all validation errors */
  clearErrors(): void;
  /** Destroy the stepper instance */
  destroy(): void;
  /** Check if step is valid */
  isStepValid(stepIndex: number): boolean;
  /** Get form data as FormData object */
  getFormData(): FormData;
  /** Get form data as plain object */
  getFormDataObject(): Record<string, any>;
}
