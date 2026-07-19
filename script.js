// =====================================================
// AT-TAKALLUM ONLINE — main interactions
// =====================================================
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Navbar blur/shrink on scroll ---------- */
  var navbar = document.getElementById("navbar");
  var backToTop = document.getElementById("backToTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (y > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    if (y > 700) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  navToggle.addEventListener("click", function () {
    var isOpen = navToggle.classList.toggle("active");
    navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navToggle.classList.remove("active");
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Animated counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var isDecimalTarget = String(target).indexOf(".") !== -1;
    var duration = 1600;
    var startTime = null;

    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      var current = target * eased;
      el.textContent = isDecimalTarget ? current.toFixed(1) : Math.round(current).toLocaleString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = isDecimalTarget ? target.toFixed(1) : target.toLocaleString();
      }
    }
    if (prefersReducedMotion) {
      el.textContent = isDecimalTarget ? target.toFixed(1) : target.toLocaleString();
    } else {
      requestAnimationFrame(step);
    }
  }

  if ("IntersectionObserver" in window) {
    var counterIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach(function (el) { counterIO.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Hero laptop screen overlay — cycling mini "app" ---------- */
  var overlay = document.getElementById("screenOverlay");
  if (overlay) {
    var cards = overlay.querySelectorAll(".overlay-card");
    var idx = 0;
    function cycleCards() {
      cards[idx].classList.remove("active");
      idx = (idx + 1) % cards.length;
      cards[idx].classList.add("active");
    }
    if (!prefersReducedMotion) {
      setInterval(cycleCards, 3200);
    }
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll(".faq-item");

  function setFaqHeight(item, open) {
    var answer = item.querySelector(".faq-a");
    answer.style.maxHeight = open ? answer.scrollHeight + "px" : "0px";
  }

  faqItems.forEach(function (item) {
    var btn = item.querySelector(".faq-q");
    setFaqHeight(item, item.classList.contains("open"));

    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      // close all others
      faqItems.forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        setFaqHeight(other, false);
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        setFaqHeight(item, true);
      }
    });
  });
  // Recalculate open item's max-height on resize
  window.addEventListener("resize", function () {
    var openItem = document.querySelector(".faq-item.open");
    if (openItem) setFaqHeight(openItem, true);
  });

  /* ---------- Subtle mouse-parallax on hero image ---------- */
  var heroWrap = document.querySelector(".hero-image-wrap");
  var heroSection = document.querySelector(".hero");
  if (heroWrap && heroSection && !prefersReducedMotion && window.matchMedia("(min-width: 981px)").matches) {
    heroSection.addEventListener("mousemove", function (e) {
      var rect = heroSection.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      var rotateY = -4 + x * 4;
      var rotateX = 1 - y * 4;
      heroWrap.style.transform =
        "perspective(1400px) rotateY(" + rotateY.toFixed(2) + "deg) rotateX(" + rotateX.toFixed(2) + "deg)";
    });
    heroSection.addEventListener("mouseleave", function () {
      heroWrap.style.transform = "perspective(1400px) rotateY(-4deg) rotateX(1deg)";
    });
  }

  /* ---------- Institutions marquee: pause on hover ---------- */
  var marquee = document.querySelector(".inst-marquee-track");
  if (marquee) {
    marquee.addEventListener("mouseenter", function () {
      marquee.style.animationPlayState = "paused";
    });
    marquee.addEventListener("mouseleave", function () {
      marquee.style.animationPlayState = "running";
    });
  }
})();