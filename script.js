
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


// Popup controls

const modalFocus = new WeakMap();

function openModal(modal) {
  if (!modal) return;

  if (!modal.classList.contains("open")) {
    modalFocus.set(modal, document.activeElement);
  }

  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("mdl-lock");

  modal.getBoundingClientRect();
  modal.classList.add("open");

  const input = modal.querySelector(
    "input:not([type='hidden'])"
  );

  if (input) {
    input.focus();
  }
}

function closeModal(modal) {
  if (!modal) return;

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  modal.hidden = true;

  if (!document.querySelector(".mdl.open")) {
    document.body.classList.remove("mdl-lock");
  }

  const previous = modalFocus.get(modal);

  if (previous && previous.getClientRects().length) {
    previous.focus();
  }
}


// Enquiry popup

function initTourPopup() {
  const modal = document.getElementById("tourModal");

  if (!modal) return;

  let shown = false;

  try {
    shown = sessionStorage.getItem("tourPopupShown") === "true";
  } catch (error) {
    shown = false;
  }

  if (!shown) {
    setTimeout(function () {
      const form = document.getElementById("tourForm");

      if (document.querySelector(".mdl.open")) return;

      if (form && form.contains(document.activeElement)) return;

      openModal(modal);

      try {
        sessionStorage.setItem("tourPopupShown", "true");
      } catch (error) {
        // Session storage is unavailable.
      }
    }, 7000);
  }

  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.closest("[data-mdl-close]")) {
      closeModal(modal);
    }
  });

  document.addEventListener("keydown", function (e) {
    const modals = document.querySelectorAll(".mdl.open");
    const active = modals[modals.length - 1];

    if (!active) return;

    if (e.key === "Escape") {
      if (active.id === "otpModal") {
        active.querySelector("[data-otp-close]").click();
      } else {
        closeModal(active);
      }
    }

    if (e.key === "Tab") {
      const elements = active.querySelectorAll(
        "button:not([disabled]), input:not([type='hidden']):not([disabled]), select:not([disabled])"
      );

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (!first || !last) return;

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


// Tour form and OTP

function initTourForm() {
  const forms = document.querySelectorAll("#tourForm, #tourFormModal");
  const modal = document.getElementById("otpModal");

  if (!modal) return;

  const otpForm = document.getElementById("otpForm");
  const code = modal.querySelector(".otp-input");
  const verify = modal.querySelector("[data-otp-submit]");
  const resend = modal.querySelector("[data-resend-otp]");
  const timer = modal.querySelector("[data-otp-timer]");
  const status = modal.querySelector("[data-otp-status]");
  const number = modal.querySelector("[data-otp-mobile]");

  let currentForm = null;
  let enquiryData = null;
  let countdown;
  let busy = false;
  let seconds = 0;

  function showStatus(message, type = "") {
    status.textContent = message;
    status.className = "otp-status " + type;
  }

  function updateButtons() {
    verify.disabled = busy || code.value.length !== 4;
    resend.disabled = busy || seconds > 0;
  }

  function startTimer() {
    clearInterval(countdown);

    seconds = 30;
    timer.textContent = "Resend in " + seconds + "s";
    updateButtons();

    countdown = setInterval(function () {
      seconds--;

      if (seconds <= 0) {
        clearInterval(countdown);
        seconds = 0;
        timer.textContent = "";
      } else {
        timer.textContent = "Resend in " + seconds + "s";
      }

      updateButtons();
    }, 1000);
  }

  function closeOtp() {
    if (busy) return;

    clearInterval(countdown);
    seconds = 0;
    timer.textContent = "";
    code.value = "";
    enquiryData = null;
    currentForm = null;

    closeModal(modal);
    updateButtons();
  }

  async function sendOtp(form) {
    if (busy) return;

    const mobile = form.elements["mobile"].value.trim();
    const button = form.querySelector("button[type='submit']");
    const feedback = form.querySelector(".form-feedback");

    busy = true;
    button.disabled = true;
    updateButtons();

    try {
      await wurfelSendOtp(mobile);

      currentForm = form;

      enquiryData = Object.fromEntries(new FormData(form));

      number.textContent = mobile;
      otpForm.elements["mobile"].value = mobile;

      code.value = "";
      showStatus("");

      if (feedback) {
        feedback.textContent = "";
      }

      openModal(modal);
      startTimer();

    } catch (error) {
      const message = error.message || "Could not send OTP.";

      if (modal.classList.contains("open")) {
        showStatus(message, "err");
      } else if (feedback) {
        feedback.textContent = message;
        feedback.style.color = "#a33";
      }

    } finally {
      busy = false;
      button.disabled = false;
      updateButtons();
    }
  }

  forms.forEach(function (form) {
    const mobile = form.elements["mobile"];

    mobile.addEventListener("input", function () {
      mobile.value = mobile.value.replace(/\D/g, "").slice(0, 10);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      if (!form.reportValidity()) return;

      sendOtp(form);
    });
  });

  code.addEventListener("input", function () {
    code.value = code.value.replace(/\D/g, "").slice(0, 4);

    showStatus("");
    updateButtons();
  });

  otpForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (busy || !currentForm || !enquiryData) return;

    if (code.value.length !== 4) {
      showStatus("Please enter the 4-digit OTP.", "err");
      return;
    }

    busy = true;
    updateButtons();
    showStatus("Verifying...");

    try {
      const valid = await wurfelVerifyOtp(
        enquiryData.mobile,
        code.value
      );

      if (!valid) {
        showStatus("Incorrect OTP. Please try again.", "err");
        code.value = "";
        code.focus();
        return;
      }

      enquiryData.otp = code.value;

      await wurfelSaveEnquiry(enquiryData);

      const submittedForm = currentForm;
      const feedback = submittedForm.querySelector(".form-feedback");

      busy = false;

      closeOtp();

      if (submittedForm.id === "tourFormModal") {
        closeModal(document.getElementById("tourModal"));
      }

      submittedForm.reset();

      if (feedback) {
        feedback.textContent = "Your enquiry has been submitted successfully.";
        feedback.style.color = "#181818";
      }

      if (submittedForm.id === "tourFormModal") {
        alert("Your enquiry has been submitted successfully.");
      }

    } catch (error) {
      showStatus(error.message || "Verification failed.", "err");

    } finally {
      busy = false;
      updateButtons();
    }
  });

  resend.addEventListener("click", function () {
    if (!busy && seconds === 0 && currentForm) {
      sendOtp(currentForm);
    }
  });

  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.closest("[data-otp-close]")) {
      closeOtp();
    }
  });

  updateButtons();
}


// PHP backend integration
// Set API_URL to your PHP server URL.
// GitHub Pages cannot execute PHP or send SMS OTPs.

const API_URL = "";

async function apiRequest(file, data) {
  if (!API_URL) {
    throw new Error("OTP service is not configured yet.");
  }

  const response = await fetch(API_URL + "/" + file, {
    method: "POST",
    body: new URLSearchParams(data)
  });

  if (!response.ok) {
    throw new Error("Server error. Please try again.");
  }

  return response.json();
}

async function wurfelSendOtp(mobile) {
  const result = await apiRequest("send-otp.php", {
    mobile: mobile
  });

  if (!result.ok) {
    throw new Error(result.message || "Could not send OTP.");
  }
}

async function wurfelVerifyOtp(mobile, code) {
  const result = await apiRequest("verify-otp.php", {
    mobile: mobile,
    otp: code
  });

  return result.ok === true;
}

async function wurfelSaveEnquiry(data) {
  const result = await apiRequest("save-enquiry.php", data);

  if (!result.ok) {
    throw new Error(result.message || "Could not save enquiry.");
  }
}

// The PHP server must validate all fields, enforce OTP expiry,
// rate-limit requests and verify OTP before saving enquiries.
// Frontend animations and popup behaviour require browser testing.
