export function setupGallery(root, host = null) {
  const cards = [...root.querySelectorAll(".gallery-card")];
  const tour = root.querySelector(".gallery-tour");
  const grid = root.querySelector(".gallery-grid");
  const stage = root.querySelector(".gallery-stage");
  const world = stage.querySelector(".gallery-world");
  const toolbar = root.querySelector(".gallery-toolbar");
  const viewer = root.querySelector(".gallery-viewer");
  const viewerPrint = viewer.querySelector(".gallery-print");
  const viewerImage = viewer.querySelector("img");
  const viewerTitle = viewer.querySelector("h2");
  const viewerPosition = viewer.querySelector(".gallery-position");
  const viewerPrevious = viewer.querySelector("[data-viewer-previous]");
  const viewerNext = viewer.querySelector("[data-viewer-next]");
  const tourPosition = tour.querySelector(".gallery-position");
  const tourPrevious = tour.querySelector("[data-gallery-previous]");
  const tourNext = tour.querySelector("[data-gallery-next]");
  const photos = cards.map((card) => ({
    url: card.href,
    preview: card.querySelector("img").src,
    title: card.querySelector("span").textContent,
    width: Number(card.dataset.width),
    height: Number(card.dataset.height)
  }));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const spacing = 355;
  const bayDepth = 710;
  const bays = [];
  const frames = [];
  const hallwayStart = 260;
  let current = 0;
  let openPhoto = 0;
  let source;
  let flight;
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
      frame.setAttribute("aria-label", "Ampliar " + photo.title);
      frame.setAttribute("aria-haspopup", "dialog");
      frame.style.setProperty("--frame-x", (side * 234) + "px");
      frame.style.setProperty("--frame-z", (-hallwayStart - index * spacing) + "px");
      frame.style.setProperty("--frame-yaw", (-side * 66) + "deg");
      image.alt = "";
      image.decoding = "sync";
      frame.append(image);
      frame.addEventListener("click", (event) => {
        if (dragged && event.detail) event.preventDefault();
        else openViewer(event, index);
      });
      world.append(frame);
      frames.push(frame);
    });
  }

  function showFrame(index) {
    current = Math.max(0, Math.min(photos.length - 1, index));
    const side = current % 2 ? 1 : -1;
    world.style.setProperty("--depth", (current * spacing) + "px");
    world.style.setProperty("--yaw", (side * 6) + "deg");

    const currentBay = Math.floor(current * spacing / bayDepth);
    bays.forEach((bay, index) => { bay.hidden = index < currentBay - 2 || index > currentBay + 8; });
    frames.forEach((frame, index) => {
      frame.hidden = index < current - 3 || index > current + 9;
      frame.tabIndex = index === current ? 0 : -1;
      if (index === current) frame.setAttribute("aria-current", "true");
      else frame.removeAttribute("aria-current");
      if (!frame.hidden && !frame.firstElementChild.hasAttribute("src")) frame.firstElementChild.src = photos[index].preview;
    });
    tourPosition.textContent = photos[current].title + " · " + (current + 1) + " de " + photos.length;
    tourPrevious.disabled = current === 0;
    tourNext.disabled = current === photos.length - 1;
  }

  function showPhoto(index, origin) {
    openPhoto = index;
    source = origin;
    source.classList.add("is-away");
    const photo = photos[index];
    viewerPrint.style.setProperty("--ratio", photo.width / photo.height);
    viewerPrint.style.setProperty("--native-width", photo.width + "px");
    // The small image remains visible until the original has loaded.
    viewerPrint.style.backgroundImage = 'url("' + photo.preview + '")';
    viewerImage.hidden = true;
    viewerImage.src = photo.url;
    viewerImage.alt = photo.title + " — projeto arquitetônico Silva Cruz Advogados";
    viewerTitle.textContent = photo.title;
    viewerPosition.textContent = (index + 1) + " de " + photos.length;
    viewerPrevious.disabled = index === 0;
    viewerNext.disabled = index === photos.length - 1;
  }

  viewerImage.addEventListener("load", async () => {
    // A new selection can interrupt decoding of the previous image.
    try { await viewerImage.decode(); } catch { return; }
    viewerImage.hidden = false;
    viewerPrint.style.backgroundImage = "";
  });

  // Project the enlarged image onto the exact plane of its original frame.
  // Use the untransformed thumbnail dimensions so object-fit margins stay outside the image.
  function sourceTransform() {
    const thumb = source.querySelector("img");
    const box = viewerPrint.getBoundingClientRect();
    const size = getComputedStyle(thumb);
    const scale = Math.min(parseFloat(size.width) / box.width, parseFloat(size.height) / box.height);
    let x, y, pose = "";
    if (source === frames[openPhoto]) {
      const camera = getComputedStyle(stage);
      const rect = stage.getBoundingClientRect();
      const [px, py] = camera.perspectiveOrigin.split(" ").map(parseFloat);
      x = rect.left + px;
      y = rect.top + py;
      const matrix = new DOMMatrix(getComputedStyle(world).transform)
        .multiply(new DOMMatrix(getComputedStyle(source).transform));
      pose = "perspective(" + camera.perspective + ") " + matrix.toString();
    } else {
      const rect = thumb.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    const dx = x - box.left - box.width / 2;
    const dy = y - box.top - box.height / 2;
    return "translate(" + dx + "px," + dy + "px) " + pose + " scale(" + scale + ")";
  }

  function animatePhoto(returning) {
    if (!viewerPrint.animate || reducedMotion.matches) {
      if (returning) finishClose();
      return;
    }
    const target = sourceTransform();
    flight = viewerPrint.animate({ transform: returning ? ["none", target] : [target, "none"] }, {
      duration: returning ? 480 : 570, easing: "cubic-bezier(.36,0,.2,1)", fill: "both"
    });
    flight.onfinish = returning ? finishClose : stopFlight;
  }

  function stopFlight() {
    if (!flight) return;
    flight.onfinish = null;
    flight.cancel();
    flight = null;
  }

  function openViewer(event, index) {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (viewer.open) return;
    if (!tour.hidden) world.getAnimations({ subtree: true }).forEach((animation) => animation.pause());
    showPhoto(index, event.currentTarget);
    viewer.showModal();
    animatePhoto(false);
    viewer.classList.add("is-open");
  }

  function changePhoto(index) {
    if (!photos[index] || !viewer.classList.contains("is-open")) return;
    stopFlight();
    source.classList.remove("is-away");
    // Keep the destination in view when browsing inside the dialog.
    if (!tour.hidden) {
      showFrame(index);
      world.getAnimations({ subtree: true }).forEach((animation) => animation.finish());
      showPhoto(index, frames[index]);
    } else {
      cards[index].scrollIntoView({ block: "nearest", behavior: "instant" });
      showPhoto(index, cards[index]);
    }
  }

  function closeViewer() {
    if (!viewer.classList.contains("is-open")) return;
    viewer.classList.remove("is-open");
    const rect = source.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
      source.scrollIntoView({ block: "center", behavior: "instant" });
    }
    if (flight) {
      flight.onfinish = finishClose;
      flight.reverse();
    } else {
      animatePhoto(true);
    }
  }

  function finishClose() {
    stopFlight();
    source.classList.remove("is-away");
    viewer.close();
    source.focus({ preventScroll: true });
    if (!tour.hidden) world.getAnimations({ subtree: true }).forEach((animation) => animation.play());
  }

  if (!host) {
    cards.forEach((card, index) => card.addEventListener("click", (event) => openViewer(event, index)));
    toolbar.addEventListener("click", (event) => {
      const button = event.target.closest("[data-gallery-mode]");
      if (button) viewMode(button.dataset.galleryMode);
    });
  }
  tourPrevious.addEventListener("click", () => showFrame(current - 1));
  tourNext.addEventListener("click", () => showFrame(current + 1));
  viewerPrevious.addEventListener("click", () => changePhoto(openPhoto - 1));
  viewerNext.addEventListener("click", () => changePhoto(openPhoto + 1));
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer || event.target.closest("[data-viewer-close]")) closeViewer();
  });
  viewer.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeViewer();
  });

  tour.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showFrame(current + (event.key === "ArrowRight" ? 1 : -1));
  });
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      changePhoto(openPhoto + (event.key === "ArrowRight" ? 1 : -1));
    }
  });

  stage.addEventListener("wheel", (event) => {
    if (viewer.open || event.ctrlKey || event.metaKey) return;
    // Let vertical scrolling continue down the homepage until the card has focus.
    if (host && !host.matches(":focus-within") && !event.shiftKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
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
    if (host) {
      host.querySelector(".office-gallery-cover").replaceWith(tour);
      host.querySelector(".office-gallery-expand").hidden = false;
      document.body.append(viewer);
      const fit = (width) => world.style.setProperty("--hall-scale", width / 406);
      fit(host.clientWidth);
      new ResizeObserver(([entry]) => fit(entry.contentRect.width)).observe(stage);
      tour.hidden = false;
    } else {
      toolbar.hidden = false;
      viewMode("tour");
    }
  }
}

if (document.body.classList.contains("gallery-page")) setupGallery(document);
