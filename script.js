document.addEventListener("DOMContentLoaded", () => {
  /* ---------------------------------------------------------
     1. SCROLL REVEAL OBSERVER
     --------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("visible"));
  }

  /* ---------------------------------------------------------
     2. SIDE-BY-SIDE AWARDS DRAG RESIZER
     --------------------------------------------------------- */
  const awardsStage = document.getElementById("awardsStage");
  const awardsDivider = document.getElementById("awardsDivider");
  const leftSide = document.querySelector(".award-side-left");
  const rightSide = document.querySelector(".award-side-right");

  if (awardsStage && awardsDivider) {
    let isDragging = false;

    const updatePosition = (clientX) => {
      const rect = awardsStage.getBoundingClientRect();
      if (!rect.width) return;

      let percent = ((clientX - rect.left) / rect.width) * 100;
      percent = Math.max(15, Math.min(percent, 85));

      awardsStage.style.gridTemplateColumns = `${percent}% ${100 - percent}%`;
      awardsDivider.style.left = `${percent}%`;

      if (leftSide && rightSide) {
        if (percent > 56) {
          leftSide.style.opacity = "1";
          leftSide.style.transform = "scale(1.04)";
          rightSide.style.opacity = "0.4";
          rightSide.style.transform = "scale(0.95)";
        } else if (percent < 44) {
          rightSide.style.opacity = "1";
          rightSide.style.transform = "scale(1.04)";
          leftSide.style.opacity = "0.4";
          leftSide.style.transform = "scale(0.95)";
        } else {
          leftSide.style.opacity = "1";
          leftSide.style.transform = "scale(1)";
          rightSide.style.opacity = "1";
          rightSide.style.transform = "scale(1)";
        }
      }
    };

    const startDrag = (e) => {
      e.preventDefault();
      isDragging = true;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updatePosition(clientX);
    };

    const onDrag = (e) => {
      if (!isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updatePosition(clientX);
    };

    const stopDrag = () => {
      isDragging = false;
    };

    awardsDivider.addEventListener("mousedown", startDrag);
    awardsStage.addEventListener("mousedown", startDrag);
    window.addEventListener("mousemove", onDrag);
    window.addEventListener("mouseup", stopDrag);

    awardsDivider.addEventListener("touchstart", startDrag, { passive: false });
    awardsStage.addEventListener("touchstart", startDrag, { passive: false });
    window.addEventListener("touchmove", onDrag, { passive: false });
    window.addEventListener("touchend", stopDrag);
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
