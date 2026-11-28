(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const year = document.querySelector("[data-current-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const gallery = document.querySelector("[data-gallery]");
  const track = gallery?.querySelector(".gallery-track");
  const dots = [...document.querySelectorAll("[data-gallery-dot]")];
  const originalSlides = track ? [...track.children] : [];
  let galleryOffset = 0;
  let galleryFrame = 0;
  let previousFrameTime = 0;
  let galleryPaused = false;
  let itemStep = 0;
  let loopDistance = 0;

  if (gallery && track && originalSlides.length && !reducedMotion.matches) {
    originalSlides.forEach((slide) => {
      const clone = slide.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("img").forEach((image) => image.setAttribute("alt", ""));
      track.append(clone);
    });

    const measureGallery = () => {
      const first = originalSlides[0];
      const styles = getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      itemStep = first.getBoundingClientRect().width + gap;
      loopDistance = itemStep * originalSlides.length;
      galleryOffset = loopDistance ? galleryOffset % loopDistance : 0;
      renderGallery();
    };

    const renderGallery = () => {
      if (loopDistance > 0) {
        galleryOffset = ((galleryOffset % loopDistance) + loopDistance) % loopDistance;
        track.style.transform = `translate3d(${-galleryOffset}px, 0, 0)`;
        const index = Math.floor((galleryOffset + itemStep * 0.4) / itemStep) % originalSlides.length;
        dots.forEach((dot, dotIndex) => {
          const active = dotIndex === index;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
      }
    };

    const animateGallery = (time) => {
      if (previousFrameTime && !galleryPaused) {
        galleryOffset += Math.min(time - previousFrameTime, 50) * 0.009;
        renderGallery();
      }
      previousFrameTime = time;
      galleryFrame = requestAnimationFrame(animateGallery);
    };

    gallery.addEventListener("mouseenter", () => { galleryPaused = true; });
    gallery.addEventListener("mouseleave", () => { galleryPaused = false; });
    gallery.addEventListener("focusin", () => { galleryPaused = true; });
    gallery.addEventListener("focusout", (event) => {
      if (!gallery.contains(event.relatedTarget)) galleryPaused = false;
    });
    gallery.addEventListener("touchstart", () => { galleryPaused = true; }, { passive: true });
    gallery.addEventListener("touchend", () => { galleryPaused = false; }, { passive: true });
    gallery.addEventListener("touchcancel", () => { galleryPaused = false; }, { passive: true });
    document.querySelector("[data-gallery-prev]")?.addEventListener("click", () => {
      galleryOffset -= itemStep;
      renderGallery();
    });
    document.querySelector("[data-gallery-next]")?.addEventListener("click", () => {
      galleryOffset += itemStep;
      renderGallery();
    });
    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        galleryOffset = itemStep * index;
        renderGallery();
      });
    });

    measureGallery();
    galleryFrame = requestAnimationFrame(animateGallery);
    let galleryResizeTimer;
    window.addEventListener("resize", () => {
      window.clearTimeout(galleryResizeTimer);
      galleryResizeTimer = window.setTimeout(measureGallery, 180);
    }, { passive: true });
  }

  if (reducedMotion.matches) {
    document.querySelectorAll(".gallery-arrow, .gallery-dots").forEach((control) => {
      control.hidden = true;
    });
    return;
  }

  const hero = document.querySelector("#hero-section");
  const heroImage = hero?.querySelector(".hero-image");
  const heroCopy = hero?.querySelector(".hero-copy");
  const heroOverlay = hero?.querySelector(".hero-overlay");
  if (!hero || !heroImage || !heroCopy || !heroOverlay || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add("(min-width: 1000px) and (prefers-reduced-motion: no-preference)", () => {
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: () => `+=${window.innerHeight}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    timeline
      .to(heroImage, { scale: 1.14, yPercent: 4, ease: "none" }, 0)
      .to(heroOverlay, { opacity: 1, ease: "none" }, 0)
      .to(heroCopy, { y: -36, ease: "none" }, 0)
      .to(hero.querySelector(".hero-description"), { opacity: 0.2, ease: "none" }, 0.12)
      .to(hero.querySelector(".hero-cta"), { scale: 0.97, transformOrigin: "left center", ease: "none" }, 0.08)
      .to(hero.querySelector(".hero-trust"), { opacity: 0, ease: "none" }, 0.22)
      .to(hero.querySelector(".hero-scroll"), { opacity: 0, ease: "none" }, 0.08)
      .to(heroImage, { borderRadius: "0 0 24px 24px", ease: "none" }, 0.7)
      .to(heroCopy, { opacity: 0.15, y: -68, ease: "none" }, 0.72);
  });

  const refreshScroll = () => ScrollTrigger.refresh();
  const refreshAfterAssets = () => {
    if (document.fonts?.ready) document.fonts.ready.then(refreshScroll);
    if (heroImage.complete) refreshScroll();
    else heroImage.addEventListener("load", refreshScroll, { once: true });
  };
  refreshAfterAssets();
  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refreshScroll, 220);
  }, { passive: true });

  window.addEventListener("pagehide", () => {
    if (galleryFrame) cancelAnimationFrame(galleryFrame);
    media.revert();
  }, { once: true });
})();
