(function () {
  if (!window.multiStepConfig) {
    console.error("multiStepConfig not found.");
    return;
  }

  const cfg = window.multiStepConfig;
  const form = document.querySelector(cfg.formSelector);
  if (!form) {
    console.error("Form not found:", cfg.formSelector);
    return;
  }

  const steps = cfg.steps.map((step, i) => ({
    el: document.querySelector(step.selector),
    validate: step.validate !== false,
    index: i
  })).filter(s => s.el);

  let currentStep = 0;

  // Hide all steps except first
  steps.forEach((s, i) => s.el.style.display = i === 0 ? "" : "none");

  // Default labels
  const labels = Object.assign({
    next: "Next",
    prev: "Back",
    submit: "Submit"
  }, cfg.buttonLabels || {});

  // Add navigation buttons
  steps.forEach((step, i) => {
    const nav = document.createElement("div");
    nav.className = "multistep-nav";

    if (i > 0) {
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.textContent = labels.prev;
      prevBtn.className = "multistep-prev";
      prevBtn.addEventListener("click", () => showStep(i - 1));
      nav.appendChild(prevBtn);
    }

    if (i < steps.length - 1) {
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.textContent = labels.next;
      nextBtn.className = "multistep-next";
      nextBtn.addEventListener("click", () => nextStep(i));
      nav.appendChild(nextBtn);
    } else {
      // Last step
      const submitBtn = document.createElement("button");
      submitBtn.type = "submit";
      submitBtn.textContent = labels.submit;
      submitBtn.className = "multistep-submit";
      nav.appendChild(submitBtn);
    }

    step.el.appendChild(nav);
  });

  function nextStep(i) {
    const step = steps[i];
    const fields = step.el.querySelectorAll("input, select, textarea");

    if (step.validate && typeof cfg.validation === "function") {
      const valid = cfg.validation(fields);
      if (!valid) return;
    } else if (step.validate) {
      // Default HTML5 validation
      for (const f of fields) {
        if (!f.checkValidity()) {
          f.reportValidity();
          return;
        }
      }
    }

    showStep(i + 1);
  }

  function showStep(index) {
    if (index < 0 || index >= steps.length) return;
    steps[currentStep].el.style.display = "none";
    steps[index].el.style.display = "";
    currentStep = index;
    scrollToTop();
  }

  function scrollToTop() {
    const y = form.getBoundingClientRect().top + window.scrollY - 20;
    window.scrollTo({ top: y, behavior: "smooth" });
  }
})();