const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupCarousel(carousel) {
  const track = carousel.querySelector(".carousel-track");
  const cards = [...track.children];
  const status = carousel.querySelector(".carousel-position");
  if (cards.length < 2) return;

  let inView = false;
  let hovered = false;
  let manuallyPaused = false;
  let timer;

  function updatePosition() {
    const left = track.scrollLeft;
    const right = left + track.clientWidth;
    const visible = cards
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.offsetLeft + card.offsetWidth / 2 >= left && card.offsetLeft + card.offsetWidth / 2 <= right);

    if (visible.length) {
      const start = visible[0].index + 1;
      const end = visible.at(-1).index + 1;
      const position = (start === end ? start : start + "–" + end) + " de " + cards.length;
      if (status.textContent !== position) status.textContent = position;
    }
  }

  function advance() {
    const end = track.scrollWidth - track.clientWidth;
    if (end <= 2) return;
    if (track.scrollLeft >= end - 2) {
      track.scrollTo({ left: 0, behavior: "instant" });
      return;
    }
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    if (!step) return;
    const index = Math.round(track.scrollLeft / step);
    track.scrollTo({
      left: Math.min(end, (index + 1) * step),
      behavior: "smooth"
    });
  }

  function updatePlayback() {
    window.clearInterval(timer);
    if (inView && !hovered && !manuallyPaused && !reducedMotion.matches && !document.hidden) {
      timer = window.setInterval(advance, 7000);
    }
  }

  function pauseForInteraction() {
    manuallyPaused = true;
    updatePlayback();
  }

  track.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    updatePlayback();
  });
  track.addEventListener("pointerleave", () => {
    hovered = false;
    updatePlayback();
  });
  track.addEventListener("pointerdown", pauseForInteraction);
  track.addEventListener("focusin", pauseForInteraction);
  track.addEventListener("scroll", updatePosition, { passive: true });
  document.addEventListener("visibilitychange", updatePlayback);
  reducedMotion.addEventListener("change", updatePlayback);

  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.5;
    updatePlayback();
  }, { threshold: 0.5 }).observe(track);

  new ResizeObserver(updatePosition).observe(track);
  updatePosition();
}

document.querySelectorAll("[data-carousel]").forEach(setupCarousel);
