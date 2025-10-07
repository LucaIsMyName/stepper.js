# StepperJS 🚀

A lightweight, TypeScript-first multi-step form library that works with any existing form. Zero dependencies, framework-agnostic, and designed to be completely non-intrusive.

[![npm version](https://badge.fury.io/js/%40lucamack%2Fstepper-js.svg)](https://badge.fury.io/js/%40lucamack%2Fstepper-js)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## ✨ Features

- **🎯 Drop-in compatibility** - Works with any existing form without modifications
- **📱 Framework agnostic** - Vanilla JS/TS, works with React, Vue, Angular, etc.
- **🔧 TypeScript-first** - Full type safety and IntelliSense support
- **🪶 Lightweight** - <5KB gzipped, zero dependencies
- **🎨 Unstyled** - Bring your own CSS, works with any design system
- **✅ Validation ready** - HTML5 validation + custom validation support
- **🔄 Server-side errors** - Handle and display backend validation errors
- **♿ Accessible** - ARIA attributes and keyboard navigation
- **📊 Progress tracking** - Built-in step completion tracking

## 🚀 Quick Start

### Installation

```bash
npm install @lucamack/stepper-js
```

### Basic Usage

```typescript
import { MultiStepForm } from '@lucamack/stepper-js';

const stepper = new MultiStepForm({
  formSelector: '#my-form',
  steps: [
    { selector: '.step-1', validate: true },
    { selector: '.step-2', validate: true },
    { selector: '.step-3', validate: false }
  ],
  buttonLabels: {
    next: 'Continue',
    prev: 'Go Back',
    submit: 'Complete'
  }
});
```

### HTML Structure

```html
<form id="my-form">
  <div class="step-1">
    <h2>Personal Info</h2>
    <input type="text" name="firstName" required>
    <input type="email" name="email" required>
  </div>
  
  <div class="step-2">
    <h2>Address</h2>
    <input type="text" name="street" required>
    <input type="text" name="city" required>
  </div>
  
  <div class="step-3">
    <h2>Confirmation</h2>
    <p>Please review your information...</p>
  </div>
</form>
```

## 📖 API Reference

### Configuration Options

```typescript
interface MultiStepConfig {
  formSelector: string;              // CSS selector for form
  steps: StepConfig[];               // Array of step configurations
  buttonLabels?: ButtonLabels;       // Global button text overrides
  validation?: ValidationFunction;   // Custom validation function
  onStepChange?: StepChangeCallback; // Step change event handler
  onValidationError?: ErrorCallback; // Validation error handler
  beforeStepChange?: BeforeChangeCallback; // Pre-step-change hook
  autoScroll?: boolean;              // Auto-scroll on step change (default: true)
  scrollOffset?: number;             // Scroll offset in pixels (default: 20)
  buttonClasses?: ButtonClasses;     // Custom CSS classes for buttons
}
```

### Public Methods

```typescript
// Navigation
stepper.goToStep(2);                    // Go to specific step
stepper.nextStep();                     // Go to next step
stepper.prevStep();                     // Go to previous step

// Validation
stepper.validateCurrentStep();          // Validate current step
stepper.isStepValid(1);                // Check if step is valid
stepper.showServerErrors(errors);       // Display server errors
stepper.clearErrors();                  // Clear all errors

// Data
stepper.getFormData();                  // Get FormData object
stepper.getFormDataObject();            // Get plain object

// State
stepper.getCurrentStep();               // Get current step index
stepper.getTotalSteps();               // Get total number of steps

// Lifecycle
stepper.destroy();                      // Clean up and destroy instance
```

## 🎨 Styling

StepperJS is completely unstyled by default. It adds these CSS classes that you can style:

```css
.stepper-nav          /* Navigation container */
.stepper-prev         /* Previous button */
.stepper-next         /* Next button */
.stepper-submit       /* Submit button */
.stepper-error-message /* Field error message */
.stepper-step-error   /* Step-level error message */
```

## 🔧 Advanced Usage

### Custom Validation

```typescript
const stepper = new MultiStepForm({
  formSelector: '#form',
  steps: [{ selector: '.step-1' }],
  validation: (fields) => {
    // Custom validation logic
    for (const field of fields) {
      if (field.name === 'email' && !isValidEmail(field.value)) {
        return false;
      }
    }
    return true;
  }
});
```

### Server-Side Validation

```typescript
// Handle form submission
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      body: stepper.getFormData()
    });
    
    if (!response.ok) {
      const errors = await response.json();
      stepper.showServerErrors(errors.validationErrors);
    }
  } catch (error) {
    console.error('Submission failed:', error);
  }
});
```

### Event Handling

```typescript
const stepper = new MultiStepForm({
  formSelector: '#form',
  steps: [/* ... */],
  onStepChange: (current, previous) => {
    console.log(`Step changed: ${previous} → ${current}`);
    updateProgressBar(current);
  },
  beforeStepChange: async (current, next) => {
    // Async validation or data fetching
    if (next === 2) {
      const isValid = await validateWithServer();
      return isValid; // Return false to prevent step change
    }
    return true;
  },
  onValidationError: (errors) => {
    // Custom error handling
    showNotification('Please fix the errors before continuing');
  }
});
```

## 🌟 Examples

Check out the `/examples` directory for complete working examples:

- **Basic Example** - Simple 3-step form with validation
- **Advanced Example** - Custom validation, server errors, progress bar
- **Framework Examples** - Integration with React, Vue, Angular

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT © [Luca Mack](https://github.com/LucaIsMyName)

## 🔗 Links

- [GitHub Repository](https://github.com/LucaIsMyName/stepper.js)
- [NPM Package](https://www.npmjs.com/package/@lucamack/stepper-js)
- [Documentation](https://github.com/LucaIsMyName/stepper.js#readme)
