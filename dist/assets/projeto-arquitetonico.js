const officeSlideshow = document.querySelector(".office-slideshow");
const officeSlides = [...officeSlideshow.querySelectorAll(".office-slide")];
const officeReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeOfficeSlide = 0;
let officeVisible = false;
let officeTimer;

function scheduleOfficeSlide() {
  clearTimeout(officeTimer);
  if (!officeVisible || officeReducedMotion.matches || document.hidden || officeSlideshow.matches(":hover")) return;
  officeTimer = setTimeout(async () => {
    const next = (activeOfficeSlide + 1) % officeSlides.length;
    const nextSlide = officeSlides[next];
    if (!nextSlide.hasAttribute("src")) nextSlide.src = nextSlide.dataset.src;
    try { await nextSlide.decode(); } catch { return; }
    if (!officeVisible || officeReducedMotion.matches || document.hidden || officeSlideshow.matches(":hover")) return;
    officeSlides[activeOfficeSlide].classList.remove("is-active");
    officeSlides[activeOfficeSlide].setAttribute("aria-hidden", "true");
    officeSlides[next].classList.add("is-active");
    officeSlides[next].removeAttribute("aria-hidden");
    activeOfficeSlide = next;
    scheduleOfficeSlide();
  }, 5000);
}

new IntersectionObserver(([entry]) => {
  officeVisible = entry.isIntersecting;
  scheduleOfficeSlide();
}).observe(officeSlideshow);
officeSlideshow.addEventListener("pointerenter", scheduleOfficeSlide);
officeSlideshow.addEventListener("pointerleave", scheduleOfficeSlide);
document.addEventListener("visibilitychange", scheduleOfficeSlide);
officeReducedMotion.addEventListener("change", scheduleOfficeSlide);
