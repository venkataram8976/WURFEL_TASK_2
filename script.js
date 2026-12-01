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
     2. HERO VIDEO (AUTO-SWAP DESKTOP & MOBILE VIDEOS)
     --------------------------------------------------------- */
  const heroVideo = document.getElementById("heroVideo");

  if (heroVideo) {
    let activeMode = null;

    const playSafely = () => {
      heroVideo.defaultMuted = true;
      heroVideo.muted = true;
      heroVideo.playsInline = true;
      heroVideo.play().catch(() => {});
    };

    const syncHeroVideo = () => {
      const nextMode = window.innerWidth <= 768 ? "mobile" : "desktop";
      const targetSrc =
        nextMode === "mobile"
          ? heroVideo.dataset.mobile
          : heroVideo.dataset.desktop;

      if (activeMode !== nextMode && targetSrc) {
        activeMode = nextMode;
        heroVideo.setAttribute("src", targetSrc);
        heroVideo.load();
      }

      playSafely();
    };

    heroVideo.addEventListener("error", () => {
      console.warn("Could not load video:", heroVideo.getAttribute("src"));
    });

    heroVideo.addEventListener("loadeddata", playSafely);
    heroVideo.addEventListener("canplay", playSafely);

    // Run on page load
    syncHeroVideo();

    // Re-check cleanly when resizing or switching responsive mode
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncHeroVideo, 150);
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) playSafely();
    });

    // Fallback unlock on first touch/click
    window.addEventListener("pointerdown", playSafely, { once: true });
    window.addEventListener("touchstart", playSafely, { once: true });
  }

  /* ---------------------------------------------------------
     3. FULL-WIDTH AWARDS DRAG WIPE SLIDER
     --------------------------------------------------------- */
  const awardsStage = document.getElementById("awardsStage");
  const awardsDivider = document.getElementById("awardsDivider");
  const awardFrontLayer = document.getElementById("awardFrontLayer");

  if (awardsStage && awardsDivider && awardFrontLayer) {
    let isDragging = false;

    const updateWipe = (clientX) => {
      const rect = awardsStage.getBoundingClientRect();
      if (!rect.width) return;

      let percent = ((clientX - rect.left) / rect.width) * 100;
      percent = Math.max(3, Math.min(percent, 97));

      awardFrontLayer.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
      awardsDivider.style.left = `${percent}%`;
    };

    const startDrag = (e) => {
      e.preventDefault();
      isDragging = true;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updateWipe(clientX);
    };

    const onDrag = (e) => {
      if (!isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updateWipe(clientX);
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
     4. LOGO CLICK -> SMOOTH SCROLL TO TOP
     --------------------------------------------------------- */
  const brandLogo = document.querySelector(".brand-logo");
  if (brandLogo) {
    brandLogo.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------
     5. PRIVATE TOUR FORM SUBMISSION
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
