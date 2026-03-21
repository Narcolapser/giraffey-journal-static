(() => {
  const carousels = document.querySelectorAll("[data-carousel]");
  if (!carousels.length) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  carousels.forEach((carousel) => {
    const track = carousel.querySelector("[data-carousel-track]");
    const slides = track ? Array.from(track.children) : [];
    const prevButton = carousel.querySelector("[data-carousel-prev]");
    const nextButton = carousel.querySelector("[data-carousel-next]");
    const dotsContainer = carousel.querySelector("[data-carousel-dots]");

    if (!track || slides.length === 0) return;

    let index = 0;
    let slideWidth = slides[0].getBoundingClientRect().width;
    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    let lastTranslate = 0;
    let autoAdvanceId = null;
    const autoAdvanceDelay = 5000;

    const setTransition = (enabled) => {
      track.style.transition =
        enabled && !prefersReducedMotion ? "transform 0.45s ease" : "none";
    };

    const updateDots = () => {
      if (!dotsContainer) return;
      const dots = Array.from(dotsContainer.children);
      dots.forEach((dot, dotIndex) => {
        dot.classList.toggle("is-active", dotIndex === index);
      });
    };

    const moveTo = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;
      const translate = -index * slideWidth;
      lastTranslate = translate;
      track.style.transform = `translateX(${translate}px)`;
      updateDots();
    };

    const stopAutoAdvance = () => {
      if (autoAdvanceId !== null) {
        window.clearInterval(autoAdvanceId);
        autoAdvanceId = null;
      }
    };

    const startAutoAdvance = () => {
      if (prefersReducedMotion) return;
      stopAutoAdvance();
      autoAdvanceId = window.setInterval(() => {
        moveTo(index + 1);
      }, autoAdvanceDelay);
    };

    const resetAutoAdvance = () => {
      stopAutoAdvance();
      startAutoAdvance();
    };

    const buildDots = () => {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = "";
      slides.forEach((_, dotIndex) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot";
        dot.setAttribute("aria-label", `Go to slide ${dotIndex + 1}`);
        dot.addEventListener("click", () => {
          moveTo(dotIndex);
          resetAutoAdvance();
        });
        dotsContainer.appendChild(dot);
      });
      updateDots();
    };

    const updateDimensions = () => {
      slideWidth = slides[0].getBoundingClientRect().width;
      moveTo(index);
    };

    const handlePointerDown = (event) => {
      isDragging = true;
      startX = event.clientX;
      currentX = startX;
      setTransition(false);
      carousel.classList.add("is-dragging");
      stopAutoAdvance();
      track.setPointerCapture(event.pointerId);
    };

    const handlePointerMove = (event) => {
      if (!isDragging) return;
      currentX = event.clientX;
      const delta = currentX - startX;
      track.style.transform = `translateX(${lastTranslate + delta}px)`;
    };

    const handlePointerUp = (event) => {
      if (!isDragging) return;
      isDragging = false;
      carousel.classList.remove("is-dragging");
      setTransition(true);
      const delta = currentX - startX;
      if (Math.abs(delta) > slideWidth * 0.2) {
        moveTo(index + (delta < 0 ? 1 : -1));
      } else {
        moveTo(index);
      }
      track.releasePointerCapture(event.pointerId);
      resetAutoAdvance();
    };

    buildDots();
    setTransition(true);
    moveTo(0);
    startAutoAdvance();

    prevButton?.addEventListener("click", () => {
      moveTo(index - 1);
      resetAutoAdvance();
    });
    nextButton?.addEventListener("click", () => {
      moveTo(index + 1);
      resetAutoAdvance();
    });

    track.addEventListener("pointerdown", handlePointerDown);
    track.addEventListener("pointermove", handlePointerMove);
    track.addEventListener("pointerup", handlePointerUp);
    track.addEventListener("pointerleave", handlePointerUp);
    track.addEventListener("pointercancel", handlePointerUp);

    carousel.addEventListener("pointerenter", stopAutoAdvance);
    carousel.addEventListener("pointerleave", startAutoAdvance);
    carousel.addEventListener("focusin", stopAutoAdvance);
    carousel.addEventListener("focusout", startAutoAdvance);

    window.addEventListener("resize", updateDimensions);
  });
})();
