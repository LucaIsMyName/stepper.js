import { MultiStepConfig, Step, ValidationError, MultiStepFormAPI, NavigationButton, AnimationConfig } from "./types";
import { safeQuerySelector, scrollToElement, createElement, getFormFields, getFormDataAsObject } from "./utils";
import { validateStepHTML5, validateRequiredFields, validateStepCustom, displayServerErrors, clearAllErrors } from "./validation";
import { injectAnimationStyles, removeAnimationStyles, animateStepTransition, getDefaultAnimationConfig } from "./animations";

/**
 * MultiStepForm - A lightweight, TypeScript-first multi-step form library
 */
export class MultiStepForm implements MultiStepFormAPI {
  private config: MultiStepConfig;
  private form!: HTMLFormElement;
  private steps: Step[] = [];
  private currentStepIndex: number = 0;
  private navigationElements: Map<HTMLElement, HTMLElement> = new Map();
  private isDestroyed: boolean = false;
  private animationConfig: AnimationConfig;
  private isAnimating: boolean = false;

  constructor(config: MultiStepConfig) {
    this.config = {
      autoScroll: true,
      scrollOffset: 20,
      ...config,
    };

    // Set up animation configuration
    this.animationConfig = config.animation || getDefaultAnimationConfig();
    
    // ALWAYS inject animation styles - even for 'none' type
    // The CSS classes are needed to hide/show steps properly
    injectAnimationStyles();

    this.init();
  }

  /**
   * Initialize the multi-step form
   */
  private init(): void {
    // Find form element
    const formElement = safeQuerySelector<HTMLFormElement>(this.config.formSelector);
    if (!formElement) {
      throw new Error(`Form not found: "${this.config.formSelector}". Please check that the form exists in the DOM and the selector is correct.`);
    }
    this.form = formElement;

    // Initialize steps
    this.initializeSteps();

    // Validate we have at least one step
    if (this.steps.length === 0) {
      const selectors = this.config.steps.map(s => s.selector).join(', ');
      throw new Error(`No valid steps found. None of these selectors matched any elements: ${selectors}. Please verify that the step containers exist in the DOM.`);
    }

    // Set up initial state
    this.showStep(0);
    this.createNavigation();

    // Add form submit handler
    this.form.addEventListener("submit", this.handleFormSubmit.bind(this));
  }

  /**
   * Initialize step elements
   */
  private initializeSteps(): void {
    this.steps = this.config.steps
      .map((stepConfig, index) => {
        const element = safeQuerySelector<HTMLElement>(stepConfig.selector);
        if (!element) {
          console.warn(`Step element not found: ${stepConfig.selector}`);
          return null;
        }

        return {
          element,
          index,
          validate: stepConfig.validate !== false,
          config: stepConfig,
        };
      })
      .filter((step): step is Step => step !== null);

    // Set up animation classes for all steps
    this.steps.forEach((step, index) => {
      step.element.classList.add('stepper-step-container');
      if (index === 0) {
        step.element.classList.add('stepper-step-active');
      } else {
        step.element.classList.add('stepper-step-inactive');
      }
    });
  }

  /**
   * Create navigation buttons for each step
   */
  private createNavigation(): void {
    this.steps.forEach((step, index) => {
      const navContainer = createElement("div", {
        className: `stepper-nav ${this.config.buttonClasses?.container || ""}`.trim(),
      });

      const buttons = this.createNavigationButtons(step, index);
      buttons.forEach((button) => {
        const btnElement = this.createButton(button);
        navContainer.appendChild(btnElement);
      });

      step.element.appendChild(navContainer);
      this.navigationElements.set(step.element, navContainer);
    });
  }

  /**
   * Create navigation buttons for a step
   */
  private createNavigationButtons(step: Step, index: number): NavigationButton[] {
    const buttons: NavigationButton[] = [];

    // Previous button (not on first step)
    if (index > 0) {
      buttons.push({
        type: "prev",
        text: step.config.prevButton || this.config.buttonLabels?.prev || "Back",
        className: `stepper-prev ${this.config.buttonClasses?.prev || ""}`.trim(),
        onClick: () => this.prevStep(),
      });
    }

    // Next or Submit button
    if (index < this.steps.length - 1) {
      buttons.push({
        type: "next",
        text: step.config.nextButton || this.config.buttonLabels?.next || "Next",
        className: `stepper-next ${this.config.buttonClasses?.next || ""}`.trim(),
        onClick: () => this.nextStep(),
      });
    } else {
      buttons.push({
        type: "submit",
        text: this.config.buttonLabels?.submit || "Submit",
        className: `stepper-submit ${this.config.buttonClasses?.submit || ""}`.trim(),
        onClick: () => this.handleSubmit(),
      });
    }

    return buttons;
  }

  /**
   * Create a button element
   */
  private createButton(buttonConfig: NavigationButton): HTMLButtonElement {
    const button = createElement("button", {
      textContent: buttonConfig.text,
      className: buttonConfig.className,
      attributes: {
        type: buttonConfig.type === "submit" ? "submit" : "button",
      },
    });

    button.addEventListener("click", (e) => {
      if (buttonConfig.type !== "submit") {
        e.preventDefault();
      }
      buttonConfig.onClick();
    });

    return button;
  }

  /**
   * Show a specific step
   */
  private async showStep(index: number): Promise<boolean> {
    if (this.isDestroyed || index < 0 || index >= this.steps.length || this.isAnimating) {
      return false;
    }

    const previousStep = this.currentStepIndex;

    // Don't animate if we're already on this step
    if (previousStep === index) {
      return true;
    }

    // Call beforeStepChange hook
    if (this.config.beforeStepChange) {
      try {
        const canChange = await this.config.beforeStepChange(previousStep, index);
        if (!canChange) {
          return false;
        }
      } catch (error) {
        console.error("beforeStepChange hook error:", error);
        return false;
      }
    }

    // Determine animation direction
    const direction: 'forward' | 'backward' = index > previousStep ? 'forward' : 'backward';

    // Set animating flag
    this.isAnimating = true;

    try {
      // Animate transition between steps
      const oldStepElement = this.steps[previousStep]?.element || null;
      const newStepElement = this.steps[index].element;

      await animateStepTransition(
        oldStepElement,
        newStepElement,
        this.animationConfig,
        direction
      );

      // Update current step index
      this.currentStepIndex = index;

      // Auto-scroll if enabled
      if (this.config.autoScroll) {
        scrollToElement(this.form, this.config.scrollOffset);
      }

      // Call onStepChange hook
      if (this.config.onStepChange) {
        try {
          this.config.onStepChange(index, previousStep);
        } catch (error) {
          console.error("onStepChange hook error:", error);
        }
      }

      return true;
    } finally {
      this.isAnimating = false;
    }
  }

  /**
   * Validate current step
   */
  public validateCurrentStep(): boolean {
    const currentStep = this.steps[this.currentStepIndex];
    if (!currentStep || !currentStep.validate) {
      return true;
    }

    // Clear previous errors
    clearAllErrors(currentStep.element);

    // Custom validation function
    if (this.config.validation) {
      const fields = getFormFields(currentStep.element);
      const isValid = validateStepCustom(currentStep.element, this.config.validation);

      if (!isValid && this.config.onValidationError) {
        const errors: ValidationError[] = [
          {
            step: this.currentStepIndex,
            field: "custom",
            message: "Validation failed",
          },
        ];
        this.config.onValidationError(errors);
      }

      return isValid;
    }

    // HTML5 validation
    return validateStepHTML5(currentStep.element);
  }

  /**
   * Go to next step
   */
  public nextStep(): boolean {
    if (!this.validateCurrentStep()) {
      return false;
    }

    // Use async version internally but return synchronously for API compatibility
    this.goToStepAsync(this.currentStepIndex + 1);
    return true;
  }

  /**
   * Go to previous step
   */
  public prevStep(): boolean {
    // Use async version internally but return synchronously for API compatibility
    this.goToStepAsync(this.currentStepIndex - 1);
    return true;
  }

  /**
   * Go to specific step
   */
  public goToStep(stepIndex: number): boolean {
    // For synchronous API compatibility, we'll handle async internally
    let result = false;
    this.showStep(stepIndex).then(success => {
      result = success;
    }).catch(() => {
      result = false;
    });
    return result;
  }

  /**
   * Go to specific step (async version)
   */
  public async goToStepAsync(stepIndex: number): Promise<boolean> {
    return await this.showStep(stepIndex);
  }

  /**
   * Get current step index
   */
  public getCurrentStep(): number {
    return this.currentStepIndex;
  }

  /**
   * Get total number of steps
   */
  public getTotalSteps(): number {
    return this.steps.length;
  }

  /**
   * Check if a step is valid
   */
  public isStepValid(stepIndex: number): boolean {
    const step = this.steps[stepIndex];
    if (!step || !step.validate) {
      return true;
    }

    if (this.config.validation) {
      return validateStepCustom(step.element, this.config.validation);
    }

    return validateStepHTML5(step.element);
  }

  /**
   * Show server-side validation errors
   */
  public showServerErrors(errors: ValidationError[]): void {
    const stepContainers = this.steps.map((step) => step.element);
    displayServerErrors(errors, stepContainers);

    // Jump to first step with errors
    const firstErrorStep = Math.min(...errors.map((e) => e.step));
    if (firstErrorStep >= 0 && firstErrorStep < this.steps.length) {
      this.goToStepAsync(firstErrorStep).catch(() => {});
    }

    // Call validation error hook
    if (this.config.onValidationError) {
      this.config.onValidationError(errors);
    }
  }

  /**
   * Clear all validation errors
   */
  public clearErrors(): void {
    this.steps.forEach((step) => {
      clearAllErrors(step.element);
    });
  }

  /**
   * Get form data as FormData object
   */
  public getFormData(): FormData {
    return new FormData(this.form);
  }

  /**
   * Get form data as plain object
   */
  public getFormDataObject(): Record<string, any> {
    return getFormDataAsObject(this.form);
  }

  /**
   * Handle form submission
   */
  private handleSubmit(): void {
    // Validate all steps before submission
    for (let i = 0; i < this.steps.length; i++) {
      if (!this.isStepValid(i)) {
        this.goToStepAsync(i);
        return;
      }
    }

    // Form is valid, allow submission
    // The actual submission will be handled by the form's submit event
  }

  /**
   * Handle form submit event
   */
  private handleFormSubmit(event: Event): void {
    // Final validation before submission
    if (!this.validateCurrentStep()) {
      event.preventDefault();
      return;
    }

    // Let the form submit naturally or handle with custom logic
  }

  /**
   * Destroy the stepper instance
   */
  public destroy(): void {
    if (this.isDestroyed) {
      return;
    }

    // Remove navigation elements
    this.navigationElements.forEach((navElement, stepElement) => {
      if (navElement.parentNode) {
        navElement.parentNode.removeChild(navElement);
      }
    });

    // Remove animation classes and restore original state
    this.steps.forEach((step) => {
      step.element.classList.remove('stepper-step-container', 'stepper-step-active', 'stepper-step-inactive', 'stepper-animating');
      step.element.style.animation = '';
      step.element.style.position = '';
      step.element.style.opacity = '';
      step.element.style.pointerEvents = '';
    });

    // Clear errors
    this.clearErrors();

    // Remove form submit handler
    this.form.removeEventListener("submit", this.handleFormSubmit.bind(this));

    // Always remove animation styles (they're always injected now)
    removeAnimationStyles();

    // Clear references
    this.navigationElements.clear();
    this.steps = [];
    this.isDestroyed = true;
  }
}
