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
     2. HERO VIDEO AUTOPLAY & RESPONSIVE PLAYBACK LOCK
     --------------------------------------------------------- */
  const heroVideo = document.getElementById("heroVideo");

  if (heroVideo) {
    const forcePlayVideo = () => {
      heroVideo.defaultMuted = true;
      heroVideo.muted = true;
      heroVideo.playsInline = true;
      heroVideo.setAttribute("muted", "");
      heroVideo.setAttribute("playsinline", "");

      if (heroVideo.paused) {
        const playPromise = heroVideo.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            // Will retry automatically on first user gesture below
          });
        }
      }
    };

    // Log a clear message in F12 Console if the video path or format fails
    heroVideo.addEventListener("error", () => {
      console.warn(
        "Hero video could not load. Check that assets/hero-tour.mp4 exists and is H.264 MP4."
      );
    });

    // Play on initial load and as soon as browser decodes frames
    forcePlayVideo();
    heroVideo.addEventListener("loadeddata", forcePlayVideo);
    heroVideo.addEventListener("canplay", forcePlayVideo);

    // Debounced re-play after viewport resize or responsive toggle
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(forcePlayVideo, 120);
    });

    // Re-play if breakpoint changes or user switches back to tab
    const mq = window.matchMedia("(max-width: 768px)");
    if (mq.addEventListener) {
      mq.addEventListener("change", forcePlayVideo);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) forcePlayVideo();
    });

    // Fallback unlock on first touch/click if browser paused autoplay
    const unlockOnGesture = () => {
      forcePlayVideo();
      window.removeEventListener("pointerdown", unlockOnGesture);
      window.removeEventListener("touchstart", unlockOnGesture);
    };
    window.addEventListener("pointerdown", unlockOnGesture, { once: true });
    window.addEventListener("touchstart", unlockOnGesture, { once: true });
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
