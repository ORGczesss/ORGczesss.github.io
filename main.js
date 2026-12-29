(() => {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

  // Qora tuynuk: kamera pastdan tepaga aylanadi
  if (window.blackHole) {
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { start: 0, end: "max", scrub: 1.2 } })
      .to(window.blackHole, { elev: 0.12, azim: 0.9, shift: 0.28, roll: -0.05 })
      .to(window.blackHole, { elev: 0.5, azim: 1.9, dist: 15, shift: 0.35, roll: 0.12 })
      .to(window.blackHole, { elev: 0.85, azim: 2.8, dist: 21, shift: 0.22, roll: 0.05 })
      .to(window.blackHole, { elev: 1.35, azim: 3.8, dist: 17, shift: 0, roll: 0 });
  }
  if (calm) return;

  function split(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    return words.map((w) => {
      const s = document.createElement("span");
      s.className = "word";
      s.textContent = w;
      el.append(s, " ");
      return s;
    });
  }

  gsap.from(split(document.querySelector("h1")), { y: 80, rotateX: -90, opacity: 0, stagger: 0.12, duration: 1.2, ease: "power4.out" });
  gsap.from(".hero p, .hero .btn", { y: 30, opacity: 0, delay: 0.6, stagger: 0.15, duration: 0.9 });

  gsap.utils.toArray("h2").forEach((h) => {
    gsap.from(h, { z: -500, rotateX: 55, opacity: 0, ease: "none",
      scrollTrigger: { trigger: h, start: "top 95%", end: "top 55%", scrub: true } });
  });
  gsap.fromTo(split(document.querySelector(".lead")), { opacity: 0.1 }, { opacity: 1, stagger: 0.1,
    scrollTrigger: { trigger: ".lead", start: "top 80%", end: "bottom 45%", scrub: true } });

  gsap.utils.toArray(".skills li").forEach((li, i) => {
    const st = { trigger: li, start: "top 95%", end: "top 65%", scrub: true };
    gsap.from(li, { x: i % 2 ? 200 : -200, rotateY: i % 2 ? -35 : 35, opacity: 0, scrollTrigger: st });
    gsap.from(li.querySelector("i"), { scaleX: 0, scrollTrigger: st });
  });

  gsap.from("article", { y: 180, z: -400, rotateY: 60, opacity: 0, stagger: 0.2, ease: "power2.out",
    scrollTrigger: { trigger: ".cards", start: "top 90%", end: "top 35%", scrub: 1 } });

  if (matchMedia("(pointer: fine)").matches) {
    gsap.utils.toArray("article").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        gsap.to(card, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 16,
          rotateX: (0.5 - (e.clientY - r.top) / r.height) * 16, transformPerspective: 900, duration: 0.4 });
      });
      card.addEventListener("pointerleave", () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.8 }));
    });
  }
})();
