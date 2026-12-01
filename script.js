/* =========================================================
   CSL – Crafting Series Lifestyle
   Asset loading, graceful fallbacks and smart video autoplay.

   HOW TO EDIT
   - Logo:    assets/csl-logo.png
   - Banner:  assets/hero-desktop.jpg  (+ optional assets/hero-mobile.jpg)
   - Videos:  assets/instagram.mp4, assets/facebook.mp4, assets/youtube.mp4
   - Links:   change the href of each .video-card in index.html
              (and the "sameAs" list in the JSON-LD block).
   ========================================================= */

(function () {
  "use strict";

  /* ---- Logo: fall back to a serif wordmark if the image is missing ---- */
  var logoImg = document.getElementById("logo-img");
  var logoText = document.getElementById("logo-text");

  function showWordmark() {
    if (logoImg) logoImg.hidden = true;
    if (logoText) logoText.hidden = false;
  }
  if (logoImg) {
    logoImg.addEventListener("error", showWordmark);
    if (logoImg.complete && logoImg.naturalWidth === 0) showWordmark();
  }

  /* ---- Hero: keep the brown block if the banner is missing ---- */
  var heroImg = document.getElementById("hero-img");
  if (heroImg) {
    heroImg.addEventListener("error", function () {
      heroImg.style.visibility = "hidden";
    });
  }

  /* ---- Videos ---- */
  var videos = Array.prototype.slice.call(document.querySelectorAll(".video-card video"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadVideo(video) {
    if (video.dataset.loaded) return;
    var src = video.getAttribute("data-src");
    var poster = video.getAttribute("data-poster");
    if (!src) return;
    video.dataset.loaded = "true";

    // Muted attributes are required for autoplay on iOS / Chrome
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.controls = false;
    video.removeAttribute("controls");

    if (poster) video.poster = poster;
    video.src = src;
    video.load();
  }

  function play(video) {
    if (!video.src || reduceMotion) return;
    var p = video.play();
    if (p && typeof p.catch === "function") p.catch(function () { /* autoplay blocked – ignore */ });
  }

  function pause(video) {
    if (!video.paused) video.pause();
  }

  videos.forEach(function (video) {
    video.addEventListener("error", function () {
      // Missing file: leave the brown card in place without console noise
      video.removeAttribute("src");
    });
  });

  if ("IntersectionObserver" in window) {
    // Load shortly before entering view; play only while visible (saves data & battery)
    var loader = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          loadVideo(entry.target);
          loader.unobserve(entry.target);
        }
      });
    }, { rootMargin: "300px 0px" });

    var player = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) play(entry.target);
        else pause(entry.target);
      });
    }, { threshold: 0.25 });

    videos.forEach(function (video) {
      loader.observe(video);
      player.observe(video);
    });
  } else {
    videos.forEach(function (video) { loadVideo(video); play(video); });
  }

  // Resume playback when the tab becomes visible again
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    videos.forEach(function (video) {
      var r = video.getBoundingClientRect();
      var inView = r.bottom > 0 && r.top < window.innerHeight;
      if (inView) play(video);
    });
  });


  // current year

  document.getElementById("year").textContent = new Date().getFullYear()
})();
