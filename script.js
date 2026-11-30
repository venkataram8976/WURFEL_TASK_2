document.addEventListener("DOMContentLoaded", () => {
  /* ---------------------------------------------------------
     1. SCROLL REVEAL OBSERVER
     --------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* ---------------------------------------------------------
     2. BODACIOUS-INSPIRED INTERACTIVE PANELS
     --------------------------------------------------------- */
  const panels = document.querySelectorAll("#interactivePanels .panel");

  panels.forEach((panel) => {
    const activatePanel = () => {
      panels.forEach((item) => item.classList.remove("active"));
      panel.classList.add("active");
    };

    panel.addEventListener("mouseenter", activatePanel);
    panel.addEventListener("click", activatePanel);
    panel.addEventListener("focus", activatePanel);
  });

  /* ---------------------------------------------------------
     3. MATERIAL FINISH PILLS
     --------------------------------------------------------- */
  const materialPills = document.querySelectorAll(".material-pills .pill");
  const materialCaption = document.getElementById("materialCaption");

  materialPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      materialPills.forEach((btn) => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");
      materialCaption.textContent = pill.dataset.material;
    });
  });

  /* ---------------------------------------------------------
     4. INTERACTIVE "DRAG" AWARD COMPARISON SLIDER
     --------------------------------------------------------- */
  const compareContainer = document.getElementById("awardCompare");
  const compareOverlay = document.getElementById("compareOverlay");
  const compareDivider = document.getElementById("compareDivider");
  let isDragging = false;

  const updateSliderPosition = (clientX) => {
    const rect = compareContainer.getBoundingClientRect();
    let offsetX = clientX - rect.left;
    offsetX = Math.max(0, Math.min(offsetX, rect.width));
    const percentage = (offsetX / rect.width) * 100;

    compareOverlay.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
    compareDivider.style.left = `${percentage}%`;
  };

  compareContainer.addEventListener("pointerdown", (e) => {
    isDragging = true;
    compareContainer.setPointerCapture(e.pointerId);
    updateSliderPosition(e.clientX);
  });

  compareContainer.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    updateSliderPosition(e.clientX);
  });

  compareContainer.addEventListener("pointerup", () => {
    isDragging = false;
  });

  /* ---------------------------------------------------------
     5. PRIVATE TOUR FORM SUBMISSION
     --------------------------------------------------------- */
  const tourForm = document.getElementById("tourForm");
  const formFeedback = document.getElementById("formFeedback");

  tourForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!tourForm.checkValidity()) {
      formFeedback.textContent = "Please complete all required fields to schedule your private tour.";
      formFeedback.style.color = "#8b2626";
      return;
    }

    const name = tourForm.elements["name"].value.trim();
    formFeedback.textContent = `Thank you, ${name}. Our Würfel Amoré concierge team in New Delhi will contact you shortly.`;
    formFeedback.style.color = "#18201a";
    tourForm.reset();
  });
});
