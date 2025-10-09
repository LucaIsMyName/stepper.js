import { AnimationConfig, AnimationType } from "./types";

/**
 * Animation utilities for MultiStepForm
 */

let stylesInjected = false;
let instanceCount = 0;

/**
 * Inject CSS styles for animations into the document head
 */
export function injectAnimationStyles(): void {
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

/**
 * Remove injected styles when no instances remain
 */
export function removeAnimationStyles(): void {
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

/**
 * Get animation keyframes based on type and direction
 */
function getAnimationKeyframes(
  type: AnimationType,
  isEntering: boolean,
  direction: 'forward' | 'backward'
): string {
  if (type === 'none') {
    return '';
  }

  if (type === 'fade') {
    return isEntering ? 'stepperFadeIn' : 'stepperFadeOut';
  }

  if (type === 'slideHorizontal') {
    if (direction === 'forward') {
      return isEntering ? 'stepperSlideInRight' : 'stepperSlideOutLeft';
    } else {
      return isEntering ? 'stepperSlideInLeft' : 'stepperSlideOutRight';
    }
  }

  if (type === 'slideHorizontalReverse') {
    if (direction === 'forward') {
      return isEntering ? 'stepperSlideInLeft' : 'stepperSlideOutRight';
    } else {
      return isEntering ? 'stepperSlideInRight' : 'stepperSlideOutLeft';
    }
  }

  if (type === 'slideVertical') {
    return isEntering ? 'stepperSlideInDown' : 'stepperSlideOutUp';
  }

  return '';
}

/**
 * Animate transition between steps
 */
export async function animateStepTransition(
  oldStep: HTMLElement | null,
  newStep: HTMLElement,
  config: AnimationConfig,
  direction: 'forward' | 'backward'
): Promise<void> {
  const duration = config.duration || 300;
  const easing = config.easing || 'ease-in-out';
  const type = config.type || 'fade';

  // TYPE: NONE - Instant swap, no animation at all
  if (type === 'none') {
    if (oldStep) {
      oldStep.classList.remove('stepper-step-active');
      oldStep.classList.add('stepper-step-inactive');
    }
    newStep.classList.remove('stepper-step-inactive');
    newStep.classList.add('stepper-step-active');
    return Promise.resolve();
  }

  // Get animation keyframes
  const exitAnimation = oldStep ? getAnimationKeyframes(type, false, direction) : '';
  const enterAnimation = getAnimationKeyframes(type, true, direction);

  // STEP 1: Prepare the new step with correct positioning BEFORE making it visible
  // This prevents layout shift - the new step is positioned absolutely at the start
  newStep.style.position = 'absolute';
  newStep.style.top = '0';
  newStep.style.left = '0';
  newStep.style.right = '0';
  newStep.style.opacity = '0';
  newStep.style.pointerEvents = 'none';
  newStep.style.zIndex = '2'; // Above the old step during animation
  
  // Remove inactive class but don't add active yet
  newStep.classList.remove('stepper-step-inactive');
  newStep.classList.add('stepper-animating');

  // STEP 2: Prepare old step if it exists
  if (oldStep) {
    oldStep.style.position = 'relative';
    oldStep.style.zIndex = '1';
    oldStep.classList.add('stepper-animating');
  }

  // Force reflow to ensure styles are applied
  void newStep.offsetHeight;

  // STEP 3: Start animations
  const promises: Promise<void>[] = [];

  // Animate old step out
  if (oldStep && exitAnimation) {
    const promise = new Promise<void>((resolve) => {
      oldStep.style.animation = `${exitAnimation} ${duration}ms ${easing}`;
      
      const handleAnimationEnd = () => {
        oldStep.removeEventListener('animationend', handleAnimationEnd);
        oldStep.style.animation = '';
        oldStep.style.position = '';
        oldStep.style.zIndex = '';
        oldStep.classList.remove('stepper-step-active', 'stepper-animating');
        oldStep.classList.add('stepper-step-inactive');
        resolve();
      };

      oldStep.addEventListener('animationend', handleAnimationEnd);
    });
    promises.push(promise);
  }

  // Animate new step in
  if (enterAnimation) {
    const promise = new Promise<void>((resolve) => {
      newStep.style.animation = `${enterAnimation} ${duration}ms ${easing}`;
      
      const handleAnimationEnd = () => {
        newStep.removeEventListener('animationend', handleAnimationEnd);
        newStep.style.animation = '';
        newStep.style.position = '';
        newStep.style.top = '';
        newStep.style.left = '';
        newStep.style.right = '';
        newStep.style.opacity = '';
        newStep.style.pointerEvents = '';
        newStep.style.zIndex = '';
        newStep.classList.remove('stepper-animating');
        newStep.classList.add('stepper-step-active');
        resolve();
      };

      newStep.addEventListener('animationend', handleAnimationEnd);
    });
    promises.push(promise);
  }

  // STEP 4: Wait for all animations to complete
  await Promise.all(promises);

  // STEP 5: Ensure final state is correct (cleanup)
  if (oldStep) {
    oldStep.classList.remove('stepper-step-active');
    oldStep.classList.add('stepper-step-inactive');
    oldStep.style.position = '';
    oldStep.style.zIndex = '';
  }
  
  newStep.classList.remove('stepper-step-inactive');
  newStep.classList.add('stepper-step-active');
  newStep.style.position = '';
  newStep.style.top = '';
  newStep.style.left = '';
  newStep.style.right = '';
  newStep.style.opacity = '';
  newStep.style.pointerEvents = '';
  newStep.style.zIndex = '';
}

/**
 * Get default animation config
 */
export function getDefaultAnimationConfig(): AnimationConfig {
  return {
    type: 'none',
    duration: 300,
    easing: 'ease-in-out'
  };
}
