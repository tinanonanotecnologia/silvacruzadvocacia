const cards = [...document.querySelectorAll(".gallery-card")];
const tour = document.querySelector(".gallery-tour");
const grid = document.querySelector(".gallery-grid");
const stage = document.querySelector(".gallery-stage");
const frames = [...document.querySelectorAll(".gallery-frame")];
const toolbar = document.querySelector(".gallery-toolbar");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const viewer = document.querySelector(".gallery-viewer");
const viewerImage = viewer.querySelector("img");
const viewerTitle = viewer.querySelector("h2");
const viewerPosition = viewer.querySelector(".gallery-position");
const viewerPrevious = viewer.querySelector("[data-viewer-previous]");
const viewerNext = viewer.querySelector("[data-viewer-next]");
const tourPosition = tour.querySelector(".gallery-position");
const tourPrevious = tour.querySelector("[data-gallery-previous]");
const tourNext = tour.querySelector("[data-gallery-next]");
const photos = cards.map((card) => ({ url: card.href, title: card.querySelector("span").textContent }));
let current = 0;
let openPhoto = 0;
let lastOpener;
let lastWheel = 0;
let drag;
let dragged = false;

function viewMode(mode) {
  tour.hidden = mode !== "tour";
  grid.hidden = mode !== "grid";
  toolbar.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.galleryMode === mode));
  });
}

function showFrame(index) {
  current = Math.max(0, Math.min(photos.length - 1, index));
  frames.forEach((frame, offset) => {
    const index = current + offset - 1;
    const photo = photos[index];
    frame.hidden = !photo;
    if (!photo) return;
    frame.href = photo.url;
    frame.dataset.index = index;
    frame.setAttribute("aria-label", offset === 1 ? "Ampliar " + photo.title : "Ver " + photo.title);
    frame.removeAttribute("aria-hidden");
    frame.querySelector("img").src = photo.url;
    if (!reducedMotion.matches) {
      frame.classList.remove("is-changing");
      requestAnimationFrame(() => frame.classList.add("is-changing"));
    }
  });
  tourPosition.textContent = photos[current].title + " · " + (current + 1) + " de " + photos.length;
  tourPrevious.disabled = current === 0;
  tourNext.disabled = current === photos.length - 1;
}

function showPhoto(index) {
  openPhoto = index;
  const photo = photos[index];
  viewerImage.src = photo.url;
  viewerImage.alt = photo.title + " — projeto arquitetônico Silva Cruz Advogados";
  viewerTitle.textContent = photo.title;
  viewerPosition.textContent = (index + 1) + " de " + photos.length;
  viewerPrevious.disabled = index === 0;
  viewerNext.disabled = index === photos.length - 1;
}

function openViewer(event, index) {
  if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  lastOpener = event.currentTarget;
  showPhoto(index);
  viewer.showModal();
}

cards.forEach((card, index) => card.addEventListener("click", (event) => openViewer(event, index)));
frames.forEach((frame) => frame.addEventListener("click", (event) => {
  if (dragged) { event.preventDefault(); return; }
  const index = Number(frame.dataset.index);
  if (index === current) openViewer(event, index);
  else if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    showFrame(index);
  }
}));
toolbar.addEventListener("click", (event) => {
  const button = event.target.closest("[data-gallery-mode]");
  if (button) viewMode(button.dataset.galleryMode);
});
tourPrevious.addEventListener("click", () => showFrame(current - 1));
tourNext.addEventListener("click", () => showFrame(current + 1));
viewerPrevious.addEventListener("click", () => showPhoto(openPhoto - 1));
viewerNext.addEventListener("click", () => showPhoto(openPhoto + 1));
viewer.addEventListener("close", () => lastOpener?.focus({ preventScroll: true }));

tour.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showFrame(current + (event.key === "ArrowRight" ? 1 : -1));
});
viewer.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" && !viewerPrevious.disabled) showPhoto(openPhoto - 1);
  if (event.key === "ArrowRight" && !viewerNext.disabled) showPhoto(openPhoto + 1);
});

stage.addEventListener("wheel", (event) => {
  if (event.ctrlKey || event.metaKey) return;
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  const next = current + Math.sign(delta);
  if (!photos[next]) return;
  event.preventDefault();
  if (performance.now() - lastWheel < 330) return;
  lastWheel = performance.now();
  showFrame(next);
}, { passive: false });
stage.addEventListener("dragstart", (event) => event.preventDefault());
stage.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  dragged = false;
});
stage.addEventListener("pointercancel", () => { drag = undefined; });
stage.addEventListener("pointerup", (event) => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  drag = undefined;
  if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy)) return;
  dragged = true;
  showFrame(current - Math.sign(dx));
  setTimeout(() => { dragged = false; }, 300);
});

if (photos.length) {
  showFrame(0);
  toolbar.hidden = false;
  viewMode("tour");
}
