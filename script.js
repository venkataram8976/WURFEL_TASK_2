document.addEventListener("DOMContentLoaded", () => {
  initReveal();
  initHeroVideo();
  initAwardsSlider();
  initLogoScroll();
  initTourForm();
});

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  items.forEach((el) => observer.observe(el));
}

function initHeroVideo() {
  const video = document.getElementById("heroVideo");

  if (!video) return;

  const mobile = window.matchMedia("(max-width: 768px)");

  function updateVideo() {
    const source = mobile.matches
      ? "assets/mobile-video.mp4"
      : "assets/desktop-video.mp4";

    video.muted = true;

    if (video.getAttribute("src") !== source) {
      video.src = source;
      video.load();
    }

    video.play().catch((error) => {
      console.warn("Video playback failed:", error);
    });
  }

  updateVideo();

  mobile.addEventListener("change", updateVideo);

  video.addEventListener("error", () => {
    console.error("Unable to load video:", video.src);
  });
}

function initAwardsSlider() {
  const stage = document.getElementById("awardsStage");
  const divider = document.getElementById("awardsDivider");
  const frontLayer = document.getElementById("awardFrontLayer");
  if (!stage || !divider || !frontLayer) return;

  let dragging = false;

  const getClientX = (e) => (e.touches ? e.touches[0].clientX : e.clientX);

  const updateWipe = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;

    const raw = ((clientX - rect.left) / rect.width) * 100;
    const percent = Math.max(3, Math.min(raw, 97));

    frontLayer.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
    divider.style.left = `${percent}%`;
  };

  const startDrag = (e) => {
    if (e.cancelable) e.preventDefault();
    dragging = true;
    updateWipe(getClientX(e));
  };

  const onDrag = (e) => {
    if (!dragging) return;
    if (e.cancelable) e.preventDefault();
    updateWipe(getClientX(e));
  };

  const stopDrag = () => {
    dragging = false;
  };

  stage.addEventListener("mousedown", startDrag);
  window.addEventListener("mousemove", onDrag);
  window.addEventListener("mouseup", stopDrag);

  stage.addEventListener("touchstart", startDrag, { passive: false });
  window.addEventListener("touchmove", onDrag, { passive: false });
  window.addEventListener("touchend", stopDrag);
}

function initLogoScroll() {
  const logo = document.querySelector(".brand-logo");
  if (!logo) return;

  logo.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initTourForm() {
  const form = document.getElementById("tourForm");
  const feedback = document.getElementById("formFeedback");
  if (!form || !feedback) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      feedback.textContent = "Please complete all required fields to schedule your private tour.";
      feedback.style.color = "#8b2626";
      return;
    }

    const name = form.elements["name"].value.trim();
    feedback.textContent = `Thank you, ${name}. Our Würfel Amoré concierge team in New Delhi will contact you shortly.`;
    feedback.style.color = "#18201a";
    form.reset();
  });
}
