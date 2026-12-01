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
    { threshold: 0.12 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  /* ---------------------------------------------------------
     2. SIDE-BY-SIDE AWARDS DRAG RESIZER
     --------------------------------------------------------- */
  const awardsStage = document.getElementById("awardsStage");
  const awardsDivider = document.getElementById("awardsDivider");
  let isDragging = false;

  if (awardsStage && awardsDivider) {
    const moveDivider = (clientX) => {
      const rect = awardsStage.getBoundingClientRect();
      let percentage = ((clientX - rect.left) / rect.width) * 100;
      percentage = Math.max(15, Math.min(percentage, 85));
      awardsStage.style.setProperty("--split", `${percentage}%`);
    };

    // Mouse & Touch / Pointer drag on the handle and line
    awardsDivider.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      isDragging = true;
      moveDivider(e.clientX);
    });

    // Also allow clicking/dragging anywhere inside the awards box
    awardsStage.addEventListener("pointerdown", (e) => {
      isDragging = true;
      moveDivider(e.clientX);
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      moveDivider(e.clientX);
    });

    window.addEventListener("pointerup", () => {
      isDragging = false;
    });

    window.addEventListener("pointercancel", () => {
      isDragging = false;
    });
  }

  /* ---------------------------------------------------------
     3. PRIVATE TOUR FORM SUBMISSION
     --------------------------------------------------------- */
  const tourForm = document.getElementById("tourForm");
  const formFeedback = document.getElementById("formFeedback");

  if (tourForm && formFeedback) {
    tourForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!tourForm.checkValidity()) {
        formFeedback.textContent =
          "Please complete all required fields to schedule your private tour.";
        formFeedback.style.color = "#8b2626";
        return;
      }

      const name = tourForm.elements["name"].value.trim();
      formFeedback.textContent = `Thank you, ${name}. Our Würfel Amoré concierge team in New Delhi will contact you shortly.`;
      formFeedback.style.color = "#18201a";
      tourForm.reset();
    });
  }
});
