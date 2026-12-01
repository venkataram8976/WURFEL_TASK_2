document.addEventListener("DOMContentLoaded", function () {
  initReveal();
  initHeroVideo();
  initAwardsSlider();
  initLogoScroll();
  initTourForm();
});

function initReveal() {
  const items = document.querySelectorAll(".reveal");

  function revealItems() {
    for (let i = 0; i < items.length; i++) {
      const position = items[i].getBoundingClientRect().top;
      const screenHeight = window.innerHeight;

      if (position < screenHeight - 50) {
        items[i].classList.add("visible");
      }
    }
  }

  window.addEventListener("scroll", revealItems);

  revealItems();
}


function initHeroVideo() {
  const video = document.getElementById("heroVideo");

  if (!video) {
    return;
  }

  function updateVideo() {
    let source;

    if (window.innerWidth <= 768) {
      source = "assets/mobile-video.mp4";
    } else {
      source = "assets/desktop-video.mp4";
    }

    if (video.getAttribute("src") !== source) {
      video.src = source;
      video.muted = true;
      video.load();
    }
  }

  video.addEventListener("canplay", function () {
    video.play().catch(function (error) {
      console.error("Playback error:", error);
    });
  });

  window.addEventListener("resize", updateVideo);

  updateVideo();
}


function initAwardsSlider() {
  const stage = document.getElementById("awardsStage");
  const divider = document.getElementById("awardsDivider");
  const frontLayer = document.getElementById("awardFrontLayer");

  if (!stage || !divider || !frontLayer) {
    return;
  }

  let dragging = false;

  function moveSlider(clientX) {
    const rect = stage.getBoundingClientRect();

    if (rect.width === 0) {
      return;
    }

    let percent = (clientX - rect.left) / rect.width * 100;

    if (percent < 3) {
      percent = 3;
    }

    if (percent > 97) {
      percent = 97;
    }

    frontLayer.style.clipPath =
      "inset(0 " + (100 - percent) + "% 0 0)";

    divider.style.left = percent + "%";
  }

  stage.style.touchAction = "none";

  stage.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    moveSlider(e.clientX);
  });

  stage.addEventListener("pointermove", function (e) {
    if (dragging === true) {
      moveSlider(e.clientX);
    }
  });

  stage.addEventListener("pointerup", function () {
    dragging = false;
  });

  stage.addEventListener("pointercancel", function () {
    dragging = false;
  });
}


function initLogoScroll() {
  const logo = document.querySelector(".brand-logo");

  if (!logo) {
    return;
  }

  logo.addEventListener("click", function (e) {
    e.preventDefault();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}


function initTourForm() {
  const form = document.getElementById("tourForm");
  const feedback = document.getElementById("formFeedback");

  if (!form || !feedback) {
    return;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (form.checkValidity() === false) {
      feedback.textContent =
        "Please complete all required fields to schedule your private tour.";

      feedback.style.color = "#8b2626";

      return;
    }

    const name = form.elements["name"].value.trim();

    feedback.textContent =
      "Thank you, " + name +
      ". Our Würfel Amoré concierge team in New Delhi will contact you shortly.";

    feedback.style.color = "#18201a";

    form.reset();
  });
}
