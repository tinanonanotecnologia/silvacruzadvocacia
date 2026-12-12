const cards = [...document.querySelectorAll(".gallery-card")];
const tour = document.querySelector(".gallery-tour");
const grid = document.querySelector(".gallery-grid");
const stage = document.querySelector(".gallery-stage");
const world = stage.querySelector(".gallery-world");
const toolbar = document.querySelector(".gallery-toolbar");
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
const spacing = 355;
const bayDepth = 710;
const bays = [];
const frames = [];
const hallwayStart = 260;
let focused = false;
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

function buildHallway() {
  for (let index = 0; index <= Math.ceil(photos.length * spacing / bayDepth) + 1; index++) {
    const bay = document.createElement("div");
    bay.className = "gallery-bay";
    bay.setAttribute("aria-hidden", "true");
    bay.style.setProperty("--bay-z", (300 - index * bayDepth) + "px");
    for (const className of ["gallery-floor", "gallery-ceiling", "gallery-wall gallery-wall--left", "gallery-wall gallery-wall--right"]) {
      const surface = document.createElement("div");
      surface.className = className;
      bay.append(surface);
    }
    world.append(bay);
    bays.push(bay);
  }

  photos.forEach((photo, index) => {
    const side = index % 2 ? 1 : -1;
    const frame = document.createElement("a");
    const image = document.createElement("img");
    frame.className = "gallery-frame";
    frame.href = photo.url;
    frame.setAttribute("aria-label", "Aproximar de " + photo.title);
    frame.style.setProperty("--frame-x", (side * 246) + "px");
    frame.style.setProperty("--frame-z", (-hallwayStart - index * spacing) + "px");
    frame.style.setProperty("--frame-yaw", (-side * 66) + "deg");
    image.alt = "";
    image.decoding = "async";
    frame.append(image);
    frame.addEventListener("click", (event) => {
      if (dragged) { event.preventDefault(); return; }
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (focused && index === current) openViewer(event, index);
      else {
        event.preventDefault();
        showFrame(index, true);
      }
    });
    world.append(frame);
    frames.push(frame);
  });
}

function showFrame(index, closeUp = false) {
  current = Math.max(0, Math.min(photos.length - 1, index));
  focused = closeUp;
  const side = current % 2 ? 1 : -1;
  world.style.setProperty("--depth", (current * spacing + (focused ? 55 : 0)) + "px");
  world.style.setProperty("--yaw", (focused ? side * 48 : side * 6) + "deg");
  world.style.setProperty("--camera-x", (focused ? -side * 22 : 0) + "px");

  const currentBay = Math.floor(current * spacing / bayDepth);
  bays.forEach((bay, index) => { bay.hidden = index < currentBay - 2 || index > currentBay + 8; });
  frames.forEach((frame, index) => {
    frame.hidden = index < current - 3 || index > current + 9;
    frame.tabIndex = index === current ? 0 : -1;
    if (index === current) frame.setAttribute("aria-current", "true");
    else frame.removeAttribute("aria-current");
    frame.setAttribute("aria-label", (focused && index === current ? "Ampliar " : "Aproximar de ") + photos[index].title);
    if (!frame.hidden && !frame.firstElementChild.hasAttribute("src")) frame.firstElementChild.src = photos[index].url;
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

if (photos.length && CSS.supports("transform-style", "preserve-3d")) {
  buildHallway();
  showFrame(0);
  toolbar.hidden = false;
  viewMode("tour");
}
