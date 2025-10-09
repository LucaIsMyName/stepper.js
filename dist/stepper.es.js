function safeQuerySelector(selector, context = document) {
  try {
    return context.querySelector(selector);
  } catch (error) {
    console.warn(`Invalid selector: ${selector}`, error);
    return null;
  }
}
function safeQuerySelectorAll(selector, context = document) {
  try {
    return context.querySelectorAll(selector);
  } catch (error) {
    console.warn(`Invalid selector: ${selector}`, error);
    return document.querySelectorAll("");
  }
}
function scrollToElement(element, offset = 20, behavior = "smooth") {
  const elementRect = element.getBoundingClientRect();
  const absoluteElementTop = elementRect.top + window.pageYOffset;
  const top = absoluteElementTop - offset;
  window.scrollTo({
    top,
    behavior
  });
}
function createElement(tagName, options = {}) {
  const element = document.createElement(tagName);
  if (options.className) {
    element.className = options.className;
  }
  if (options.textContent) {
    element.textContent = options.textContent;
  }
  if (options.attributes) {
    Object.entries(options.attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
  }
  if (options.dataset) {
    Object.entries(options.dataset).forEach(([key, value]) => {
      element.dataset[key] = value;
    });
  }
  return element;
}
function getFormFields(container) {
  return container.querySelectorAll("input, select, textarea");
}
function showFieldError(field, message) {
  var _a;
  clearFieldError(field);
  const errorElement = createElement("div", {
    className: "stepper-error-message",
    textContent: message,
    attributes: {
      role: "alert",
      "aria-live": "polite"
    }
  });
  (_a = field.parentNode) == null ? void 0 : _a.insertBefore(errorElement, field.nextSibling);
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", `stepper-error-${Date.now()}`);
}
function clearFieldError(field) {
  var _a;
  const errorElement = (_a = field.parentNode) == null ? void 0 : _a.querySelector(".stepper-error-message");
  if (errorElement) {
    errorElement.remove();
  }
  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
}
function getFormDataAsObject(form) {
  const formData = new FormData(form);
  const data = {};
  for (const [key, value] of formData.entries()) {
    if (data[key]) {
      if (Array.isArray(data[key])) {
        data[key].push(value);
      } else {
        data[key] = [data[key], value];
      }
    } else {
      data[key] = value;
    }
  }
  return data;
}
function validateStepHTML5(container) {
  const fields = getFormFields(container);
  let isValid = true;
  for (const field of fields) {
    clearFieldError(field);
    if (!field.checkValidity()) {
      field.reportValidity();
      isValid = false;
      break;
    }
  }
  return isValid;
}
function validateRequiredFields(container) {
  const fields = getFormFields(container);
  const errors = [];
  for (const field of fields) {
    clearFieldError(field);
    if (field.hasAttribute("required")) {
      const value = field.value.trim();
      if (!value) {
        const fieldName = field.name || field.id || field.getAttribute("data-name") || "field";
        errors.push({
          step: -1,
          // Will be set by caller
          field: fieldName,
          message: `${getFieldLabel(field)} is required`
        });
        showFieldError(field, `${getFieldLabel(field)} is required`);
      }
    }
  }
  return errors;
}
function validateStepCustom(container, validationFn) {
  const fields = getFormFields(container);
  try {
    return validationFn(fields);
  } catch (error) {
    console.error("Custom validation function error:", error);
    return false;
  }
}
function displayServerErrors(errors, stepContainers) {
  stepContainers.forEach((container) => {
    const fields = getFormFields(container);
    fields.forEach((field) => clearFieldError(field));
  });
  errors.forEach((error) => {
    const stepContainer = stepContainers[error.step];
    if (!stepContainer) return;
    const field = findFieldByName(stepContainer, error.field);
    if (field) {
      showFieldError(field, error.message);
    } else {
      showStepError(stepContainer, error.message);
    }
  });
}
function findFieldByName(container, fieldName) {
  let field = container.querySelector(`[name="${fieldName}"]`);
  if (!field) {
    field = container.querySelector(`#${fieldName}`);
  }
  if (!field) {
    field = container.querySelector(`[data-name="${fieldName}"]`);
  }
  return field;
}
function showStepError(container, message) {
  const existingError = container.querySelector(".stepper-step-error");
  if (existingError) {
    existingError.remove();
  }
  const errorElement = document.createElement("div");
  errorElement.className = "stepper-step-error";
  errorElement.textContent = message;
  errorElement.setAttribute("role", "alert");
  errorElement.setAttribute("aria-live", "polite");
  container.insertBefore(errorElement, container.firstChild);
}
function getFieldLabel(field) {
  const fieldId = field.id;
  if (fieldId) {
    const label = document.querySelector(`label[for="${fieldId}"]`);
    if (label && label.textContent) {
      return label.textContent.trim().replace(":", "");
    }
  }
  const dataLabel = field.getAttribute("data-label");
  if (dataLabel) {
    return dataLabel;
  }
  const placeholder = field.getAttribute("placeholder");
  if (placeholder) {
    return placeholder;
  }
  const name = field.getAttribute("name");
  if (name) {
    return name.replace(/[_-]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  }
  return "This field";
}
function clearAllErrors(container) {
  const fields = getFormFields(container);
  fields.forEach((field) => clearFieldError(field));
  const stepErrors = container.querySelectorAll(".stepper-step-error");
  stepErrors.forEach((error) => error.remove());
}
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
function isValidPhone(phone) {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ""));
}
const validationRules = {
  email: isValidEmail,
  phone: isValidPhone,
  required: (value) => value.trim().length > 0,
  minLength: (value, min) => value.length >= min,
  maxLength: (value, max) => value.length <= max,
  pattern: (value, pattern) => pattern.test(value)
};
let stylesInjected = false;
let instanceCount = 0;
function injectAnimationStyles() {
  if (stylesInjected) {
    instanceCount++;
    return;
  }
  const styleId = "stepper-animation-styles";
  if (document.getElementById(styleId)) {
    stylesInjected = true;
    instanceCount++;
    return;
  }
  const styles = `
    /* Base step container styles - NO transitions here! */
    .stepper-step-container {
      position: relative;
    }

    /* Active step - visible and interactive */
    .stepper-step-active {
      opacity: 1;
      pointer-events: auto;
      position: relative !important;
      z-index: 1;
      transform: translateX(0) translateY(0);
    }

    /* Inactive step - hidden and positioned absolutely */
    .stepper-step-inactive {
      opacity: 0;
      pointer-events: none;
      position: absolute !important;
      top: 0;
      left: 0;
      right: 0;
      z-index: 0;
      transform: translateX(0) translateY(0);
    }

    /* Animation states - only applied during actual animation */
    .stepper-animating {
      will-change: transform, opacity;
    }

    /* Slide Horizontal - Forward */
    @keyframes stepperSlideOutLeft {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(-100%);
        opacity: 0;
      }
    }

    @keyframes stepperSlideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    /* Slide Horizontal - Reverse */
    @keyframes stepperSlideOutRight {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }

    @keyframes stepperSlideInLeft {
      from {
        transform: translateX(-100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    /* Slide Vertical */
    @keyframes stepperSlideOutUp {
      from {
        transform: translateY(0);
        opacity: 1;
      }
      to {
        transform: translateY(-100%);
        opacity: 0;
      }
    }

    @keyframes stepperSlideInDown {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    /* Fade */
    @keyframes stepperFadeOut {
      from {
        opacity: 1;
      }
      to {
        opacity: 0;
      }
    }

    @keyframes stepperFadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
  `;
  const styleElement = document.createElement("style");
  styleElement.id = styleId;
  styleElement.textContent = styles;
  document.head.appendChild(styleElement);
  stylesInjected = true;
  instanceCount++;
}
function removeAnimationStyles() {
  instanceCount--;
  if (instanceCount <= 0) {
    const styleElement = document.getElementById("stepper-animation-styles");
    if (styleElement) {
      styleElement.remove();
    }
    stylesInjected = false;
    instanceCount = 0;
  }
}
function getAnimationKeyframes(type, isEntering, direction) {
  if (type === "none") {
    return "";
  }
  if (type === "fade") {
    return isEntering ? "stepperFadeIn" : "stepperFadeOut";
  }
  if (type === "slideHorizontal") {
    if (direction === "forward") {
      return isEntering ? "stepperSlideInRight" : "stepperSlideOutLeft";
    } else {
      return isEntering ? "stepperSlideInLeft" : "stepperSlideOutRight";
    }
  }
  if (type === "slideHorizontalReverse") {
    if (direction === "forward") {
      return isEntering ? "stepperSlideInLeft" : "stepperSlideOutRight";
    } else {
      return isEntering ? "stepperSlideInRight" : "stepperSlideOutLeft";
    }
  }
  if (type === "slideVertical") {
    return isEntering ? "stepperSlideInDown" : "stepperSlideOutUp";
  }
  return "";
}
async function animateStepTransition(oldStep, newStep, config, direction) {
  const duration = config.duration || 300;
  const easing = config.easing || "ease-in-out";
  const type = config.type || "fade";
  if (type === "none") {
    if (oldStep) {
      oldStep.classList.remove("stepper-step-active");
      oldStep.classList.add("stepper-step-inactive");
    }
    newStep.classList.remove("stepper-step-inactive");
    newStep.classList.add("stepper-step-active");
    return Promise.resolve();
  }
  const exitAnimation = oldStep ? getAnimationKeyframes(type, false, direction) : "";
  const enterAnimation = getAnimationKeyframes(type, true, direction);
  newStep.style.position = "absolute";
  newStep.style.top = "0";
  newStep.style.left = "0";
  newStep.style.right = "0";
  newStep.style.opacity = "0";
  newStep.style.pointerEvents = "none";
  newStep.style.zIndex = "2";
  newStep.classList.remove("stepper-step-inactive");
  newStep.classList.add("stepper-animating");
  if (oldStep) {
    oldStep.style.position = "relative";
    oldStep.style.zIndex = "1";
    oldStep.classList.add("stepper-animating");
  }
  void newStep.offsetHeight;
  const promises = [];
  if (oldStep && exitAnimation) {
    const promise = new Promise((resolve) => {
      oldStep.style.animation = `${exitAnimation} ${duration}ms ${easing}`;
      const handleAnimationEnd = () => {
        oldStep.removeEventListener("animationend", handleAnimationEnd);
        oldStep.style.animation = "";
        oldStep.style.position = "";
        oldStep.style.zIndex = "";
        oldStep.classList.remove("stepper-step-active", "stepper-animating");
        oldStep.classList.add("stepper-step-inactive");
        resolve();
      };
      oldStep.addEventListener("animationend", handleAnimationEnd);
    });
    promises.push(promise);
  }
  if (enterAnimation) {
    const promise = new Promise((resolve) => {
      newStep.style.animation = `${enterAnimation} ${duration}ms ${easing}`;
      const handleAnimationEnd = () => {
        newStep.removeEventListener("animationend", handleAnimationEnd);
        newStep.style.animation = "";
        newStep.style.position = "";
        newStep.style.top = "";
        newStep.style.left = "";
        newStep.style.right = "";
        newStep.style.opacity = "";
        newStep.style.pointerEvents = "";
        newStep.style.zIndex = "";
        newStep.classList.remove("stepper-animating");
        newStep.classList.add("stepper-step-active");
        resolve();
      };
      newStep.addEventListener("animationend", handleAnimationEnd);
    });
    promises.push(promise);
  }
  await Promise.all(promises);
  if (oldStep) {
    oldStep.classList.remove("stepper-step-active");
    oldStep.classList.add("stepper-step-inactive");
    oldStep.style.position = "";
    oldStep.style.zIndex = "";
  }
  newStep.classList.remove("stepper-step-inactive");
  newStep.classList.add("stepper-step-active");
  newStep.style.position = "";
  newStep.style.top = "";
  newStep.style.left = "";
  newStep.style.right = "";
  newStep.style.opacity = "";
  newStep.style.pointerEvents = "";
  newStep.style.zIndex = "";
}
function getDefaultAnimationConfig() {
  return {
    type: "none",
    duration: 300,
    easing: "ease-in-out"
  };
}
class MultiStepForm {
  constructor(config) {
    this.steps = [];
    this.currentStepIndex = 0;
    this.navigationElements = /* @__PURE__ */ new Map();
    this.isDestroyed = false;
    this.isAnimating = false;
    this.config = {
      autoScroll: true,
      scrollOffset: 20,
      ...config
    };
    this.animationConfig = config.animation || getDefaultAnimationConfig();
    injectAnimationStyles();
    this.init();
  }
  /**
   * Initialize the multi-step form
   */
  init() {
    const formElement = safeQuerySelector(this.config.formSelector);
    if (!formElement) {
      throw new Error(`Form not found: "${this.config.formSelector}". Please check that the form exists in the DOM and the selector is correct.`);
    }
    this.form = formElement;
    this.initializeSteps();
    if (this.steps.length === 0) {
      const selectors = this.config.steps.map((s) => s.selector).join(", ");
      throw new Error(`No valid steps found. None of these selectors matched any elements: ${selectors}. Please verify that the step containers exist in the DOM.`);
    }
    this.showStep(0);
    this.createNavigation();
    this.form.addEventListener("submit", this.handleFormSubmit.bind(this));
  }
  /**
   * Initialize step elements
   */
  initializeSteps() {
    this.steps = this.config.steps.map((stepConfig, index) => {
      const element = safeQuerySelector(stepConfig.selector);
      if (!element) {
        console.warn(`Step element not found: ${stepConfig.selector}`);
        return null;
      }
      return {
        element,
        index,
        validate: stepConfig.validate !== false,
        config: stepConfig
      };
    }).filter((step) => step !== null);
    this.steps.forEach((step, index) => {
      step.element.classList.add("stepper-step-container");
      if (index === 0) {
        step.element.classList.add("stepper-step-active");
      } else {
        step.element.classList.add("stepper-step-inactive");
      }
    });
  }
  /**
   * Create navigation buttons for each step
   */
  createNavigation() {
    this.steps.forEach((step, index) => {
      var _a;
      const navContainer = createElement("div", {
        className: `stepper-nav ${((_a = this.config.buttonClasses) == null ? void 0 : _a.container) || ""}`.trim()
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
  createNavigationButtons(step, index) {
    var _a, _b, _c, _d, _e, _f;
    const buttons = [];
    if (index > 0) {
      buttons.push({
        type: "prev",
        text: step.config.prevButton || ((_a = this.config.buttonLabels) == null ? void 0 : _a.prev) || "Back",
        className: `stepper-prev ${((_b = this.config.buttonClasses) == null ? void 0 : _b.prev) || ""}`.trim(),
        onClick: () => this.prevStep()
      });
    }
    if (index < this.steps.length - 1) {
      buttons.push({
        type: "next",
        text: step.config.nextButton || ((_c = this.config.buttonLabels) == null ? void 0 : _c.next) || "Next",
        className: `stepper-next ${((_d = this.config.buttonClasses) == null ? void 0 : _d.next) || ""}`.trim(),
        onClick: () => this.nextStep()
      });
    } else {
      buttons.push({
        type: "submit",
        text: ((_e = this.config.buttonLabels) == null ? void 0 : _e.submit) || "Submit",
        className: `stepper-submit ${((_f = this.config.buttonClasses) == null ? void 0 : _f.submit) || ""}`.trim(),
        onClick: () => this.handleSubmit()
      });
    }
    return buttons;
  }
  /**
   * Create a button element
   */
  createButton(buttonConfig) {
    const button = createElement("button", {
      textContent: buttonConfig.text,
      className: buttonConfig.className,
      attributes: {
        type: buttonConfig.type === "submit" ? "submit" : "button"
      }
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
  async showStep(index) {
    var _a;
    if (this.isDestroyed || index < 0 || index >= this.steps.length || this.isAnimating) {
      return false;
    }
    const previousStep = this.currentStepIndex;
    if (previousStep === index) {
      return true;
    }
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
    const direction = index > previousStep ? "forward" : "backward";
    this.isAnimating = true;
    try {
      const oldStepElement = ((_a = this.steps[previousStep]) == null ? void 0 : _a.element) || null;
      const newStepElement = this.steps[index].element;
      await animateStepTransition(
        oldStepElement,
        newStepElement,
        this.animationConfig,
        direction
      );
      this.currentStepIndex = index;
      if (this.config.autoScroll) {
        scrollToElement(this.form, this.config.scrollOffset);
      }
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
  validateCurrentStep() {
    const currentStep = this.steps[this.currentStepIndex];
    if (!currentStep || !currentStep.validate) {
      return true;
    }
    clearAllErrors(currentStep.element);
    if (this.config.validation) {
      getFormFields(currentStep.element);
      const isValid = validateStepCustom(currentStep.element, this.config.validation);
      if (!isValid && this.config.onValidationError) {
        const errors = [
          {
            step: this.currentStepIndex,
            field: "custom",
            message: "Validation failed"
          }
        ];
        this.config.onValidationError(errors);
      }
      return isValid;
    }
    return validateStepHTML5(currentStep.element);
  }
  /**
   * Go to next step
   */
  nextStep() {
    if (!this.validateCurrentStep()) {
      return false;
    }
    this.goToStepAsync(this.currentStepIndex + 1);
    return true;
  }
  /**
   * Go to previous step
   */
  prevStep() {
    this.goToStepAsync(this.currentStepIndex - 1);
    return true;
  }
  /**
   * Go to specific step
   */
  goToStep(stepIndex) {
    let result = false;
    this.showStep(stepIndex).then((success) => {
      result = success;
    }).catch(() => {
      result = false;
    });
    return result;
  }
  /**
   * Go to specific step (async version)
   */
  async goToStepAsync(stepIndex) {
    return await this.showStep(stepIndex);
  }
  /**
   * Get current step index
   */
  getCurrentStep() {
    return this.currentStepIndex;
  }
  /**
   * Get total number of steps
   */
  getTotalSteps() {
    return this.steps.length;
  }
  /**
   * Check if a step is valid
   */
  isStepValid(stepIndex) {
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
  showServerErrors(errors) {
    const stepContainers = this.steps.map((step) => step.element);
    displayServerErrors(errors, stepContainers);
    const firstErrorStep = Math.min(...errors.map((e) => e.step));
    if (firstErrorStep >= 0 && firstErrorStep < this.steps.length) {
      this.goToStepAsync(firstErrorStep).catch(() => {
      });
    }
    if (this.config.onValidationError) {
      this.config.onValidationError(errors);
    }
  }
  /**
   * Clear all validation errors
   */
  clearErrors() {
    this.steps.forEach((step) => {
      clearAllErrors(step.element);
    });
  }
  /**
   * Get form data as FormData object
   */
  getFormData() {
    return new FormData(this.form);
  }
  /**
   * Get form data as plain object
   */
  getFormDataObject() {
    return getFormDataAsObject(this.form);
  }
  /**
   * Handle form submission
   */
  handleSubmit() {
    for (let i = 0; i < this.steps.length; i++) {
      if (!this.isStepValid(i)) {
        this.goToStepAsync(i);
        return;
      }
    }
  }
  /**
   * Handle form submit event
   */
  handleFormSubmit(event) {
    if (!this.validateCurrentStep()) {
      event.preventDefault();
      return;
    }
  }
  /**
   * Destroy the stepper instance
   */
  destroy() {
    if (this.isDestroyed) {
      return;
    }
    this.navigationElements.forEach((navElement, stepElement) => {
      if (navElement.parentNode) {
        navElement.parentNode.removeChild(navElement);
      }
    });
    this.steps.forEach((step) => {
      step.element.classList.remove("stepper-step-container", "stepper-step-active", "stepper-step-inactive", "stepper-animating");
      step.element.style.animation = "";
      step.element.style.position = "";
      step.element.style.opacity = "";
      step.element.style.pointerEvents = "";
    });
    this.clearErrors();
    this.form.removeEventListener("submit", this.handleFormSubmit.bind(this));
    removeAnimationStyles();
    this.navigationElements.clear();
    this.steps = [];
    this.isDestroyed = true;
  }
}
class DynamicFormLoader {
  constructor(config, options = {}) {
    this.config = config;
    this.options = {
      timeout: 1e4,
      // 10 seconds default
      pollInterval: 100,
      // 100ms default
      ...options
    };
  }
  /**
   * Start waiting for form to become available
   */
  start() {
    return new Promise((resolve, reject) => {
      if (this.options.timeout) {
        this.timeoutTimer = setTimeout(() => {
          this.cleanup();
          if (this.options.onTimeout) {
            this.options.onTimeout();
          }
          reject(new Error(`Form not found within ${this.options.timeout}ms`));
        }, this.options.timeout);
      }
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
  stop() {
    this.cleanup();
  }
  /**
   * Get the initialized stepper instance
   */
  getStepper() {
    return this.stepper;
  }
  /**
   * Check if form and all required elements are available
   */
  checkFormAvailability() {
    const form = document.querySelector(this.config.formSelector);
    if (!form) {
      return false;
    }
    for (const step of this.config.steps) {
      const stepElement = document.querySelector(step.selector);
      if (!stepElement) {
        return false;
      }
    }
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
  cleanup() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = void 0;
    }
    if (this.timeoutTimer) {
      clearTimeout(this.timeoutTimer);
      this.timeoutTimer = void 0;
    }
  }
}
function initializeWhenReady(config, options = {}) {
  const loader = new DynamicFormLoader(config, options);
  return loader.start();
}
function initializeOnDOMReady(config, options = {}) {
  return new Promise((resolve, reject) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        initializeWhenReady(config, options).then(resolve).catch(reject);
      });
    } else {
      initializeWhenReady(config, options).then(resolve).catch(reject);
    }
  });
}
function initializeWithObserver(config, options = {}) {
  return new Promise((resolve, reject) => {
    const loader = new DynamicFormLoader(config, options);
    if (loader["checkFormAvailability"]()) {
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
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
          if (loader["checkFormAvailability"]()) {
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
export {
  DynamicFormLoader,
  MultiStepForm,
  animateStepTransition,
  clearAllErrors,
  createElement,
  MultiStepForm as default,
  displayServerErrors,
  getDefaultAnimationConfig,
  getFormDataAsObject,
  getFormFields,
  initializeOnDOMReady,
  initializeWhenReady,
  initializeWithObserver,
  injectAnimationStyles,
  removeAnimationStyles,
  safeQuerySelector,
  safeQuerySelectorAll,
  scrollToElement,
  validateRequiredFields,
  validateStepHTML5,
  validationRules
};
//# sourceMappingURL=stepper.es.js.map
