/* GSAP + ScrollTrigger effektlari. main.js dan OLDIN ulanadi. */
(() => {
  "use strict";
  // GSAP yuklanmasa yoki "kam harakat" yoqilgan bo'lsa, eski animatsiyalar ishlayveradi.
  if (!window.gsap || !window.ScrollTrigger) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("fx");
  const $$ = (s, root = document) => gsap.utils.toArray(s, root);

  // CSS "reveal" o'rniga GSAP boshqaradi
  $$(".reveal").forEach((el) => el.classList.remove("reveal", "reveal-delay"));

  // Matnni so'zlarga ajratish (ichki span'lar saqlanadi)
  function splitWords(el) {
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) return frag.append(part);
          const s = document.createElement("span");
          s.className = "fx-word";
          s.textContent = part;
          frag.append(s);
        });
        node.replaceWith(frag);
      } else if (node.tagName !== "BR") {
        node.classList.add("fx-word");
      }
    });
    return el.querySelectorAll(".fx-word");
  }

  // 1. Yuqoridagi scroll progress chizig'i
  const bar = document.createElement("div");
  bar.className = "fx-progress";
  document.body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  // 2. Hero kirish animatsiyasi (loader'dan keyin)
  const title = document.querySelector(".hero h1");
  if (title) {
    gsap.timeline({ delay: 0.9, defaults: { ease: "power4.out" } })
      .from(splitWords(title), { yPercent: 90, rotateX: -70, opacity: 0, duration: 1.1, stagger: 0.09 })
      .from(".hero .eyebrow, .hero-description, .hero-actions, .hero-meta", { y: 28, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.7")
      .from(".visual-core, .floating-card", { scale: 0.6, opacity: 0, duration: 1, stagger: 0.12, ease: "back.out(1.6)" }, "-=1");
  }

  // 3. Hero parallax
  const heroScroll = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero-copy", { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".hero-visual", { yPercent: 18, scale: 0.9, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".orbit-one", { rotation: 180, ease: "none", scrollTrigger: heroScroll });
  gsap.to(".orbit-two", { rotation: -220, ease: "none", scrollTrigger: heroScroll });

  // 4. Ticker scroll tezligiga qarab tezlashadi
  const track = document.querySelector(".ticker-track");
  const speed = { rate: 1 };
  const applyRate = () => track?.getAnimations?.().forEach((a) => (a.playbackRate = speed.rate));
  ScrollTrigger.create({
    onUpdate(self) {
      const boost = Math.min(Math.abs(self.getVelocity()) / 300, 5);
      gsap.fromTo(speed, { rate: 1 + boost }, { rate: 1, duration: 1, overwrite: true, onUpdate: applyRate });
    }
  });

  // 5. Sarlavhalar pastdan "ochiladi"
  $$(".section-heading h2, .principles-top h2, .contact-copy h2").forEach((h) => {
    gsap.fromTo(h,
      { clipPath: "inset(0 0 100% 0)", y: 60 },
      { clipPath: "inset(0 0 -20% 0)", y: 0, duration: 1.1, ease: "power4.out",
        scrollTrigger: { trigger: h.parentElement, start: "top 82%" } });
  });

  // 6. "Men haqimda" matni scroll bilan so'zma-so'z yonadi
  const lead = document.querySelector(".large-copy");
  if (lead) {
    gsap.fromTo(splitWords(lead), { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: lead, start: "top 85%", end: "bottom 45%", scrub: true }
    });
  }

  // 7. Bloklar navbat bilan chiqadi
  function rise(targets, trigger, from) {
    gsap.from(targets, { opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, ...from,
      scrollTrigger: { trigger, start: "top 85%" } });
  }
  rise(".detail-row", ".about-details", { x: 60 });
  rise(".skills-note", ".skills-layout", { x: -60 });
  rise(".skill-item", ".skill-list", { y: 30 });
  rise(".tech-cloud span", ".tech-cloud", { scale: 0.4, ease: "back.out(2)", stagger: 0.05 });
  rise(".project-card", ".project-grid", { y: 90, rotateX: 12 });
  rise(".principle", ".principle-grid", { y: 60 });

  // 8. Loyiha rasmlarida parallax, aloqa paneli kattalashadi
  $$(".project-art").forEach((art) => {
    const inner = art.querySelector(".art-window, .terminal, .art-word");
    if (inner) gsap.fromTo(inner, { y: 24 }, { y: -24, ease: "none",
      scrollTrigger: { trigger: art, start: "top bottom", end: "bottom top", scrub: true } });
  });
  gsap.from(".contact-panel", { scale: 0.86, borderRadius: 60, ease: "none",
    scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 30%", scrub: true } });

  // 9. Sichqoncha effektlari (faqat kompyuterda)
  if (matchMedia("(pointer: fine)").matches) {
    $$(".project-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        gsap.to(card, { rotateY: (x / r.width - 0.5) * 8, rotateX: (0.5 - y / r.height) * 8,
          transformPerspective: 900, duration: 0.4 });
      });
      card.addEventListener("mouseleave", () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.7 }));
    });
    // Magnit tugmalar
    $$(".button, .header-cta, .round-arrow").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 });
      });
      btn.addEventListener("mouseleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1,0.4)" }));
    });
  }

  addEventListener("load", () => ScrollTrigger.refresh());
})();
