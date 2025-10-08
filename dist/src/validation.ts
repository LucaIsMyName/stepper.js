import { ValidationError } from "./types";
import { getFormFields, showFieldError, clearFieldError } from "./utils";

/**
 * Validation utilities for MultiStepForm
 */

/**
 * Validate a step container using HTML5 validation
 */
export function validateStepHTML5(container: HTMLElement): boolean {
  const fields = getFormFields(container);
  let isValid = true;

  for (const field of fields) {
    // Clear previous errors
    clearFieldError(field);

    // Check HTML5 validity
    if (!field.checkValidity()) {
      field.reportValidity();
      isValid = false;
      break; // Stop at first invalid field
    }
  }

  return isValid;
}

/**
 * Validate required fields in a step
 */
export function validateRequiredFields(container: HTMLElement): ValidationError[] {
  const fields = getFormFields(container);
  const errors: ValidationError[] = [];

  for (const field of fields) {
    clearFieldError(field);

    if (field.hasAttribute("required")) {
      const value = field.value.trim();

      if (!value) {
        const fieldName = field.name || field.id || field.getAttribute("data-name") || "field";
        errors.push({
          step: -1, // Will be set by caller
          field: fieldName,
          message: `${getFieldLabel(field)} is required`,
        });

        showFieldError(field, `${getFieldLabel(field)} is required`);
      }
    }
  }

  return errors;
}

/**
 * Validate step with custom validation function
 */
export function validateStepCustom(container: HTMLElement, validationFn: (fields: NodeListOf<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => boolean): boolean {
  const fields = getFormFields(container);

  try {
    return validationFn(fields);
  } catch (error) {
    console.error("Custom validation function error:", error);
    return false;
  }
}

/**
 * Display server-side validation errors
 */
export function displayServerErrors(errors: ValidationError[], stepContainers: HTMLElement[]): void {
  // Clear all existing errors first
  stepContainers.forEach((container) => {
    const fields = getFormFields(container);
    fields.forEach((field) => clearFieldError(field));
  });

  // Display new errors
  errors.forEach((error) => {
    const stepContainer = stepContainers[error.step];
    if (!stepContainer) return;

    // Try to find the specific field
    const field = findFieldByName(stepContainer, error.field);
    if (field) {
      showFieldError(field, error.message);
    } else {
      // If field not found, show generic error for the step
      showStepError(stepContainer, error.message);
    }
  });
}

/**
 * Find field by name, id, or data-name attribute
 */
function findFieldByName(container: HTMLElement, fieldName: string): HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null {
  // Try by name attribute
  let field = container.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${fieldName}"]`);

  if (!field) {
    // Try by id
    field = container.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`#${fieldName}`);
  }

  if (!field) {
    // Try by data-name attribute
    field = container.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[data-name="${fieldName}"]`);
  }

  return field;
}

/**
 * Show error message for entire step
 */
function showStepError(container: HTMLElement, message: string): void {
  // Remove existing step errors
  const existingError = container.querySelector(".stepper-step-error");
  if (existingError) {
    existingError.remove();
  }

  // Create error element
  const errorElement = document.createElement("div");
  errorElement.className = "stepper-step-error";
  errorElement.textContent = message;
  errorElement.setAttribute("role", "alert");
  errorElement.setAttribute("aria-live", "polite");

  // Insert at the beginning of the step
  container.insertBefore(errorElement, container.firstChild);
}

/**
 * Get user-friendly label for a field
 */
function getFieldLabel(field: HTMLElement): string {
  // Try to find associated label
  const fieldId = field.id;
  if (fieldId) {
    const label = document.querySelector(`label[for="${fieldId}"]`);
    if (label && label.textContent) {
      return label.textContent.trim().replace(":", "");
    }
  }

  // Try data-label attribute
  const dataLabel = field.getAttribute("data-label");
  if (dataLabel) {
    return dataLabel;
  }

  // Try placeholder
  const placeholder = field.getAttribute("placeholder");
  if (placeholder) {
    return placeholder;
  }

  // Try name attribute (convert to readable format)
  const name = field.getAttribute("name");
  if (name) {
    return name.replace(/[_-]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  }

  // Fallback
  return "This field";
}

/**
 * Clear all validation errors in a container
 */
export function clearAllErrors(container: HTMLElement): void {
  // Clear field errors
  const fields = getFormFields(container);
  fields.forEach((field) => clearFieldError(field));

  // Clear step errors
  const stepErrors = container.querySelectorAll(".stepper-step-error");
  stepErrors.forEach((error) => error.remove());
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number (basic)
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ""));
}

/**
 * Custom validation rules
 */
export const validationRules = {
  email: isValidEmail,
  phone: isValidPhone,
  required: (value: string) => value.trim().length > 0,
  minLength: (value: string, min: number) => value.length >= min,
  maxLength: (value: string, max: number) => value.length <= max,
  pattern: (value: string, pattern: RegExp) => pattern.test(value),
};
