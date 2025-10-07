# Third-Party Form Integration Guide

## 🎯 Your Use Case: FundraisingBox Integration

Based on your requirements, StepperJS now fully supports third-party forms like FundraisingBox. Here's how it addresses your specific needs:

### ✅ **Problem Solved**
- **FundraisingBox forms** don't have multi-step functionality
- **CSS and JS inserts** are limited in the backend
- **Solution**: Insert StepperJS via CDN and define steps based on `#id`s

### 🚀 **Implementation for FundraisingBox**

#### 1. **CDN Integration** (No build step required)
```html
<!-- Add to your FundraisingBox template -->
<script src="https://unpkg.com/@lucamack/stepper-js@latest/dist/stepper.umd.js"></script>
<script>
  // Wait for FundraisingBox form to load
  const { initializeWhenReady } = window.StepperJS;
  
  initializeWhenReady({
    formSelector: '#fbPaymentForm',
    steps: [
      { selector: '#amountBox', validate: true },
      { selector: '#donorData', validate: true },
      { selector: '#publicData', validate: false },
      { selector: '#paymentMethodBox', validate: true },
      { selector: '#additionalSettings', validate: true }
    ]
  }, {
    timeout: 5000, // Wait up to 5 seconds for form
    waitForSelectors: ['#payment_amount'] // Ensure key fields exist
  });
</script>
```

#### 2. **Dynamic Loading Handling**
The library automatically:
- **Waits** for the FundraisingBox form to be injected
- **Polls** for form availability (configurable interval)
- **Validates** all step containers exist before initializing
- **Handles timeouts** gracefully

#### 3. **FundraisingBox-Specific Features**
```javascript
const stepper = await initializeWhenReady({
  formSelector: '#fbPaymentForm',
  steps: [
    { 
      selector: '#amountBox', 
      validate: true,
      nextButton: 'Weiter zu Kontaktdaten' // German labels
    },
    { 
      selector: '#donorData', 
      validate: true,
      nextButton: 'Weiter zu Zahlungsweise',
      prevButton: 'Zurück zu Spendenbetrag'
    },
    // ... more steps
  ],
  
  // Custom validation for donation-specific logic
  validation: (fields) => {
    for (const field of fields) {
      // Validate donation amount
      if (field.id === 'payment_amount') {
        const amount = parseFloat(field.value);
        if (isNaN(amount) || amount < 1) {
          return false;
        }
      }
      
      // Validate email format
      if (field.type === 'email' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
          return false;
        }
      }
    }
    return true;
  },
  
  // Handle step changes
  onStepChange: (current, previous) => {
    // Update payment methods based on country selection
    if (current === 3) { // Payment method step
      triggerPaymentMethodUpdate();
    }
  },
  
  // Async validation before step changes
  beforeStepChange: async (current, next) => {
    if (current === 0) { // Amount step
      const amount = document.getElementById('payment_amount')?.value;
      if (!amount || parseFloat(amount) < 1) {
        showError('Bitte geben Sie einen gültigen Spendenbetrag ein');
        return false;
      }
    }
    return true;
  }
});
```

## 🔧 **Technical Implementation**

### **Dynamic Form Detection**
```javascript
// The library uses multiple strategies:
1. **Polling**: Checks every 100ms for form existence
2. **MutationObserver**: Watches for DOM changes (more efficient)
3. **Timeout handling**: Fails gracefully if form doesn't load
4. **Element validation**: Ensures all step containers exist
```

### **FundraisingBox Form Structure Support**
Based on your example form, the library automatically handles:

- ✅ **`#amountBox`** - Donation amount and project selection
- ✅ **`#donorData`** - Personal information (name, email, etc.)
- ✅ **`#publicData`** - Optional public message
- ✅ **`#paymentMethodBox`** - Payment method selection
- ✅ **`#additionalSettings`** - Newsletter, privacy settings

### **Complex Field Handling**
- **Stripe iframes** - Works with existing payment integrations
- **Dynamic payment methods** - Respects country-based visibility
- **Conditional fields** - Company name toggle, etc.
- **Existing validation** - Preserves FundraisingBox validation logic

## 🎨 **Styling Integration**

### **Non-Intrusive Design**
The library only adds navigation elements and doesn't interfere with:
- FundraisingBox CSS classes
- Existing form styling
- Third-party integrations (Stripe, animations)
- Responsive design

### **Customizable Navigation**
```css
/* Style the navigation buttons to match your design */
.stepper-nav {
  margin-top: 20px;
  padding: 20px 0;
  border-top: 1px solid #ddd;
}

.stepper-next, .stepper-submit {
  background-color: #your-brand-color;
  /* Match FundraisingBox button styling */
}
```

## 📊 **Real-World Benefits**

### **For NGOs using FundraisingBox:**
1. **Improved UX** - Break long donation forms into digestible steps
2. **Higher conversion** - Reduce form abandonment
3. **Better validation** - Step-by-step error handling
4. **Mobile friendly** - Easier navigation on small screens
5. **Accessibility** - ARIA attributes and keyboard navigation

### **Implementation Effort:**
- **Zero backend changes** required
- **Simple script insertion** in FundraisingBox template
- **Works with existing** CSS and validation
- **No form restructuring** needed

## 🚀 **Getting Started**

1. **Add the script** to your FundraisingBox template
2. **Define your steps** using existing `#id` selectors
3. **Customize validation** if needed
4. **Style navigation** to match your brand
5. **Test thoroughly** with your specific form

The library is production-ready and handles all the edge cases you mentioned, including server-side validation errors and complex third-party integrations.

## 📞 **Support**

For FundraisingBox-specific questions or integration help, check the examples in `/examples/fundraisingbox-example.html` or open an issue on GitHub.
