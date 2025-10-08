/**
 * Utility functions for the MultiStepForm library
 */

/**
 * Safely query selector and return element or null
 */
export function safeQuerySelector<T extends HTMLElement = HTMLElement>(selector: string, context: Document | HTMLElement = document): T | null {
  try {
    return context.querySelector<T>(selector);
  } catch (error) {
    console.warn(`Invalid selector: ${selector}`, error);
    return null;
  }
}

/**
 * Safely query selector all and return NodeList
 */
export function safeQuerySelectorAll<T extends HTMLElement = HTMLElement>(selector: string, context: Document | HTMLElement = document): NodeListOf<T> {
  try {
    return context.querySelectorAll<T>(selector);
  } catch (error) {
    console.warn(`Invalid selector: ${selector}`, error);
    return document.querySelectorAll<T>(""); // Empty NodeList
  }
}

/**
 * Smooth scroll to element with offset
 */
export function scrollToElement(element: HTMLElement, offset: number = 20, behavior: ScrollBehavior = "smooth"): void {
  const elementRect = element.getBoundingClientRect();
  const absoluteElementTop = elementRect.top + window.pageYOffset;
  const top = absoluteElementTop - offset;

  window.scrollTo({
    top,
    behavior,
  });
}

/**
 * Create a DOM element with attributes and classes
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  options: {
    className?: string;
    textContent?: string;
    attributes?: Record<string, string>;
    dataset?: Record<string, string>;
  } = {}
): HTMLElementTagNameMap[K] {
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

/**
 * Debounce function calls
 */
export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(null, args), wait);
  };
}

/**
 * Get all form fields within an element
 */
export function getFormFields(container: HTMLElement): NodeListOf<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> {
  return container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea");
}

/**
 * Check if all required fields in a container are valid
 */
export function validateRequiredFields(container: HTMLElement): boolean {
  const fields = getFormFields(container);

  for (const field of fields) {
    if (field.hasAttribute("required") && !field.value.trim()) {
      return false;
    }

    if (!field.checkValidity()) {
      return false;
    }
  }

  return true;
}

/**
 * Show validation message for a field
 */
export function showFieldError(field: HTMLElement, message: string): void {
  // Remove existing error
  clearFieldError(field);

  const errorElement = createElement("div", {
    className: "stepper-error-message",
    textContent: message,
    attributes: {
      role: "alert",
      "aria-live": "polite",
    },
  });

  field.parentNode?.insertBefore(errorElement, field.nextSibling);
  field.setAttribute("aria-invalid", "true");
  field.setAttribute("aria-describedby", `stepper-error-${Date.now()}`);
}

/**
 * Clear validation error for a field
 */
export function clearFieldError(field: HTMLElement): void {
  const errorElement = field.parentNode?.querySelector(".stepper-error-message");
  if (errorElement) {
    errorElement.remove();
  }

  field.removeAttribute("aria-invalid");
  field.removeAttribute("aria-describedby");
}

/**
 * Get form data as a plain object
 */
export function getFormDataAsObject(form: HTMLFormElement): Record<string, any> {
  const formData = new FormData(form);
  const data: Record<string, any> = {};

  for (const [key, value] of formData.entries()) {
    if (data[key]) {
      // Handle multiple values (checkboxes, multiple selects)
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

/**
 * Check if element is visible
 */
export function isElementVisible(element: HTMLElement): boolean {
  return element.offsetParent !== null && getComputedStyle(element).display !== "none" && getComputedStyle(element).visibility !== "hidden";
}
