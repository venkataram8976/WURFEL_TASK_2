
document.addEventListener("DOMContentLoaded", function () {
  initSmoothScroll();
  initHeroVideo();
  initHeader();
  initAnimations();
  initAwardsSlider();
  initTourPopup();
  initTourForm();
});

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;


// Smooth scrolling

function initSmoothScroll() {
  const links = document.querySelectorAll("[data-go]");

  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();

      document.getElementById("tour").scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });
  });
}


// Hero video

function initHeroVideo() {
  const mobileVideo = document.getElementById("heroVid");
  const desktopVideo = document.getElementById("heroVidD");
  const hero = document.getElementById("hero");

  if (!mobileVideo || !desktopVideo || !hero) return;

  const desktop = window.matchMedia("(min-width: 1024px)");

  let activeVideo;
  let visible = true;

  mobileVideo.muted = true;
  desktopVideo.muted = true;

  function playVideo() {
    if (!activeVideo || reducedMotion) return;

    activeVideo.play().catch(function (error) {
      console.warn("Video playback:", error.message);
    });
  }

  function updateVideo() {
    if (desktop.matches) {
      mobileVideo.pause();
      activeVideo = desktopVideo;
    } else {
      desktopVideo.pause();
      activeVideo = mobileVideo;
    }

    if (visible && !document.hidden) {
      playVideo();
    }
  }

  desktop.addEventListener("change", updateVideo);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;

      if (visible && !document.hidden) {
        playVideo();
      } else if (activeVideo) {
        activeVideo.pause();
      }
    });

    observer.observe(hero);
  }

  document.addEventListener("visibilitychange", function () {
    if (!activeVideo) return;

    if (document.hidden) {
      activeVideo.pause();
    } else if (visible) {
      playVideo();
    }
  });

  document.addEventListener("pointerdown", function () {
    if (visible && activeVideo && activeVideo.paused) {
      playVideo();
    }
  });

  updateVideo();
}


// Header scroll effect

function initHeader() {
  const header = document.getElementById("hdr");

  if (!header || reducedMotion) return;

  let lastScroll = window.scrollY;

  window.addEventListener("scroll", function () {
    const currentScroll = window.scrollY;

    if (currentScroll > lastScroll && currentScroll > 200) {
      header.classList.add("hide");
    } else {
      header.classList.remove("hide");
    }

    lastScroll = currentScroll;
  }, { passive: true });

  header.addEventListener("focusin", function () {
    header.classList.remove("hide");
  });
}


// GSAP animations

function initAnimations() {
  if (!window.gsap || !window.ScrollTrigger || reducedMotion) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero .ln > span", {
    yPercent: 100,
    duration: 1.2,
    stagger: 0.15,
    ease: "power3.out"
  });

  gsap.from(".hero .rl", {
    y: 25,
    opacity: 0,
    duration: 1,
    delay: 0.6,
    stagger: 0.15,
    ease: "power3.out"
  });

  document.querySelectorAll(".rl").forEach(function (item) {
    if (item.closest(".hero")) return;

    gsap.from(item, {
      y: 44,
      opacity: 0,
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 88%",
        once: true
      }
    });
  });

  document.querySelectorAll(".rv").forEach(function (box) {
    const image = box.querySelector("img");

    gsap.from(box, {
      clipPath: "inset(14% 0 0 0)",
      opacity: 0,
      duration: 1.3,
      ease: "power3.out",
      scrollTrigger: {
        trigger: box,
        start: "top 90%",
        once: true
      }
    });

    if (image && !box.classList.contains("collage")) {
      gsap.fromTo(image, {
        scale: 1.12,
        yPercent: -3
      }, {
        scale: 1.08,
        yPercent: 3,
        ease: "none",
        scrollTrigger: {
          trigger: box,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    }
  });

  document.querySelectorAll(".cl .ph img").forEach(function (image) {
    gsap.fromTo(image, {
      filter: "grayscale(1)"
    }, {
      filter: "grayscale(0)",
      duration: 1.6,
      ease: "power2.out",
      scrollTrigger: {
        trigger: image,
        start: "top 78%",
        once: true
      }
    });
  });
}


// Awards drag slider

function initAwardsSlider() {
  const slider = document.getElementById("cmp");
  const front = document.getElementById("cmpA");
  const handle = document.getElementById("cmpH");
  const awardA = document.getElementById("awA");
  const awardB = document.getElementById("awB");

  if (!slider || !front || !handle || !awardA || !awardB) {
    return;
  }

  let percent = 55;
  let dragging = false;
  let animation;
  let interacted = false;

  function setSlider(value) {
    const circle = handle.querySelector("i");
    const width = slider.clientWidth || 1;
    const radius = circle ? circle.offsetWidth / 2 : 26;
    const limit = Math.min(45, (radius + 2) / width * 100);

    percent = Math.max(limit, Math.min(100 - limit, value));

    front.style.clipPath =
      "inset(0 " + (100 - percent) + "% 0 0)";

    handle.style.left = percent + "%";

    slider.setAttribute("aria-valuenow", Math.round(percent));

    awardA.classList.toggle("on", percent >= 50);
    awardB.classList.toggle("on", percent < 50);
  }

  function moveSlider(e) {
    const rect = slider.getBoundingClientRect();

    if (!rect.width) return;

    setSlider((e.clientX - rect.left) / rect.width * 100);
  }

  function stopAnimation() {
    interacted = true;

    if (animation) {
      animation.kill();
    }
  }

  slider.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;

    e.preventDefault();
    stopAnimation();

    dragging = true;

    slider.focus({ preventScroll: true });
    slider.setPointerCapture(e.pointerId);

    moveSlider(e);
  });

  slider.addEventListener("pointermove", function (e) {
    if (dragging) {
      moveSlider(e);
    }
  });

  ["pointerup", "pointercancel", "lostpointercapture"].forEach(
    function (event) {
      slider.addEventListener(event, function () {
        dragging = false;
      });
    }
  );

  slider.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stopAnimation();
      setSlider(percent - 5);
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      stopAnimation();
      setSlider(percent + 5);
    }
  });

  window.addEventListener("resize", function () {
    setSlider(percent);
  });

  setSlider(55);

  if (
    window.innerWidth < 1024 &&
    !reducedMotion &&
    window.gsap &&
    "IntersectionObserver" in window
  ) {
    setSlider(92);

    const observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;

      observer.disconnect();

      if (interacted) return;

      const position = { value: percent };

      animation = gsap.to(position, {
        value: 62,
        duration: 1.4,
        ease: "power2.inOut",
        onUpdate: function () {
          setSlider(position.value);
        }
      });
    }, {
      threshold: 0.4
    });

    observer.observe(slider);
  }
}


// Enquiry popup

function initTourPopup() {
  const modal = document.getElementById("tourModal");

  if (!modal) return;

  const closeButton = modal.querySelector("[data-mdl-close]");
  let previousFocus;

  function openPopup() {
    previousFocus = document.activeElement;

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("mdl-lock");

    modal.getBoundingClientRect();
    modal.classList.add("open");

    modal.querySelector("input").focus();
  }

  function closePopup() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modal.hidden = true;

    document.body.classList.remove("mdl-lock");

    if (previousFocus) {
      previousFocus.focus();
    }
  }

  let shown = false;

  try {
    shown = sessionStorage.getItem("tourPopupShown") === "true";
  } catch (error) {
    shown = false;
  }

  if (!shown) {
    setTimeout(function () {
      const form = document.getElementById("tourForm");

      if (form && form.contains(document.activeElement)) return;

      openPopup();

      try {
        sessionStorage.setItem("tourPopupShown", "true");
      } catch (error) {
        console.warn("Session storage unavailable.");
      }
    }, 7000);
  }

  closeButton.addEventListener("click", closePopup);

  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      closePopup();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("open")) return;

    if (e.key === "Escape") {
      closePopup();
    }

    if (e.key === "Tab") {
      const elements = modal.querySelectorAll(
        "button:not([disabled]), input:not([disabled]), select:not([disabled])"
      );

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}


// Enquiry form

function initTourForm() {
  const forms = document.querySelectorAll(
    "#tourForm, #tourFormModal"
  );

  forms.forEach(function (form) {
    const mobile = form.elements["mobile"];
    const feedback = form.querySelector(".form-feedback");

    mobile.addEventListener("input", function () {
      mobile.value = mobile.value.replace(/\D/g, "").slice(0, 10);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.reportValidity()) return;

      const name = form.elements["name"].value.trim();

      if (feedback) {
        feedback.textContent =
          "Thank you, " + name +
          ". Your details are valid. Enquiry submission is not connected yet.";

        feedback.style.color = "#181818";
      }
    });
  });
}
