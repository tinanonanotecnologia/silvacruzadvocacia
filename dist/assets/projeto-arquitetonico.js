const officeSlideshow = document.querySelector(".office-slideshow");
const officeSlides = [...officeSlideshow.querySelectorAll(".office-slide")];
const officeReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeOfficeSlide = 0;
let nextOfficeSlide = 0;
let officeVisible = false;
let officeTimer;
let officeChanging = false;

function canAdvanceOfficeSlide() {
  return officeVisible && !officeReducedMotion.matches && !document.hidden && !officeSlideshow.matches(":hover");
}

function showOfficeSlide(index) {
  officeSlides[activeOfficeSlide].classList.remove("is-active");
  officeSlides[activeOfficeSlide].setAttribute("aria-hidden", "true");
  officeSlides[index].classList.add("is-active");
  officeSlides[index].removeAttribute("aria-hidden");
  activeOfficeSlide = index;
}

async function transitionOfficeSlide(index) {
  if (typeof document.startViewTransition !== "function" || document.querySelector("dialog[open]")) {
    showOfficeSlide(index);
    return;
  }

  const root = document.documentElement;
  root.classList.add("office-view-transition");
  let transition;
  const skip = () => transition?.skipTransition();
  const listeners = new AbortController();
  const passive = { passive: true, signal: listeners.signal };
  try {
    transition = document.startViewTransition(() => showOfficeSlide(index));
    transition.ready.catch(() => {});
    window.addEventListener("scroll", skip, passive);
    window.addEventListener("pointerdown", skip, passive);
    window.addEventListener("keydown", skip, passive);
    officeReducedMotion.addEventListener("change", skip, { signal: listeners.signal });
    await transition.finished;
  } catch {
    if (activeOfficeSlide !== index) showOfficeSlide(index);
  } finally {
    listeners.abort();
    root.classList.remove("office-view-transition");
  }
}

function scheduleOfficeSlide() {
  clearTimeout(officeTimer);
  if (officeChanging || officeSlides.length < 2 || !canAdvanceOfficeSlide()) return;
  officeTimer = setTimeout(async () => {
    officeChanging = true;
    const next = (nextOfficeSlide + 1) % officeSlides.length;
    try {
      const nextSlide = officeSlides[next];
      if (!nextSlide.hasAttribute("src")) nextSlide.src = nextSlide.dataset.src;
      await nextSlide.decode();
      if (!canAdvanceOfficeSlide()) return;
      nextOfficeSlide = next;
      if (activeOfficeSlide !== next) await transitionOfficeSlide(next);
    } catch {
      nextOfficeSlide = next;
    } finally {
      officeChanging = false;
      scheduleOfficeSlide();
    }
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
