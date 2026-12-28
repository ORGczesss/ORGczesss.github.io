/* =========================================================
   JAVOHH.DEV — INTERACTIONS
   Navigation, reveal animations, scroll state and details
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const loader = document.querySelector("#pageLoader");
  const menuToggle = document.querySelector("#menuToggle");
  const mainNav = document.querySelector("#mainNav");
  const navLinks = document.querySelectorAll(".nav-link");
  const backTop = document.querySelector("#backTop");
  const year = document.querySelector("#year");
  const cursorGlow = document.querySelector(".cursor-glow");

  // Set the current year automatically.
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  // Hide the intro loader after the page is ready.
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      loader?.classList.add("is-hidden");
    }, 450);
  });

  // Fallback in case the load event has already fired.
  window.setTimeout(() => {
    loader?.classList.add("is-hidden");
  }, 1800);

  // Mobile navigation open / close.
  function setMenuState(isOpen) {
    if (!menuToggle || !mainNav) return;

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    mainNav.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    setMenuState(isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setMenuState(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuState(false);
    }
  });

  // Reveal content when it enters the viewport.
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -35px 0px"
    });

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  // Animate skill bars only when the skills section is visible.
  const skillItems = document.querySelectorAll(".skill-item");

  if ("IntersectionObserver" in window) {
    const skillObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    skillItems.forEach((item) => skillObserver.observe(item));
  } else {
    skillItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Update the active navigation item while scrolling.
  const sections = document.querySelectorAll("main section[id]");

  function updateActiveNavigation() {
    const scrollPosition = window.scrollY + 160;
    let currentSection = "home";

    sections.forEach((section) => {
      if (scrollPosition >= section.offsetTop) {
        currentSection = section.id;
      }
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("href");
      const isActive = target === `#${currentSection}`;
      link.classList.toggle("active", isActive);
    });
  }

  // Show the back-to-top control after the hero.
  function updateBackTop() {
    const shouldShow = window.scrollY > 500;
    backTop?.classList.toggle("is-visible", shouldShow);
  }

  // Use one scroll listener for all scroll-based UI.
  let scrollTicking = false;

  window.addEventListener("scroll", () => {
    if (scrollTicking) return;

    scrollTicking = true;
    window.requestAnimationFrame(() => {
      updateActiveNavigation();
      updateBackTop();
      scrollTicking = false;
    });
  }, { passive: true });

  updateActiveNavigation();
  updateBackTop();

  backTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  // Soft cursor light on devices with a fine pointer.
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (finePointer && cursorGlow) {
    document.addEventListener("mousemove", (event) => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
      cursorGlow.style.opacity = "1";
    });

    document.addEventListener("mouseleave", () => {
      cursorGlow.style.opacity = "0";
    });
  }

  // Add a subtle tilt to the main hero visual.
  const heroVisual = document.querySelector(".hero-visual");

  if (finePointer && heroVisual) {
    heroVisual.addEventListener("mousemove", (event) => {
      const bounds = heroVisual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;

      heroVisual.style.setProperty("--pointer-x", `${x * 10}px`);
      heroVisual.style.setProperty("--pointer-y", `${y * 10}px`);
    });

    heroVisual.addEventListener("mouseleave", () => {
      heroVisual.style.setProperty("--pointer-x", "0px");
      heroVisual.style.setProperty("--pointer-y", "0px");
    });
  }

  // Prevent empty placeholder links from jumping to the top.
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
  });
});
