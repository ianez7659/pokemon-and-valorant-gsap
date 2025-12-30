import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/all.js";

window.addEventListener("DOMContentLoaded", () => {
  const title = document.getElementById("home-title");
  const titleText = title.textContent;
  title.innerHTML = [...titleText]
    .map((char, i) => {
      const color = `hsl(${i * 20}, 80%, 60%)`;
      return `<span class=\"letter\" style=\"color:${color}; text-shadow: 2px 2px 4px #000, 0 0 8px ${color};\">${char}</span>`;
    })
    .join("");

  gsap.from(".letter", {
    y: -60,
    opacity: 0,
    duration: 1,
    ease: "bounce.out",
    stagger: 0.05,
  });

  gsap.from(".nav-image-btn", {
    y: 40,
    opacity: 0,
    scale: 1,
    stagger: 0.2,
    delay: 0.8,
    duration: 1.5,
    ease: "elastic.out(1, 0.4)",
  });

  const buttons = document.querySelectorAll(".nav-image-btn");
  const rotations = [-10, 10];

  buttons.forEach((btn, i) => {
    gsap.to(btn, {
      rotate: rotations[i],
      duration: 0.5,
      delay: 0.5,
      ease: "power2.out",
    });

    btn.dataset.rotation = rotations[i];

    btn.addEventListener("mouseenter", () => {
      gsap.to(btn, {
        rotate: 0,
        scale: 1.8,
        duration: 0.2,
        ease: "power2.out",
      });
    });

    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, {
        rotate: btn.dataset.rotation,
        scale: 1,
        duration: 0.2,
        ease: "power2.inOut",
      });
    });
  });

  const bg = document.getElementById("hover-bg");

  buttons.forEach((btn) => {
    const bgUrl = btn.getAttribute("data-bg");

    btn.addEventListener("mouseenter", () => {
      bg.style.backgroundImage = `url('${bgUrl}')`;
      gsap.fromTo(
        bg,
        { opacity: 0, scale: 3 },
        { opacity: 0.5, scale: 1, duration: 0.6, ease: "expo.out" }
      );
    });

    btn.addEventListener("mouseleave", () => {
      gsap.to(bg, { opacity: 0, duration: 0.5, ease: "power2.inOut" });
    });
  });
});
