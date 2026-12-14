export function setupGallery(root, host = null) {
  const cards = [...root.querySelectorAll(".gallery-card")];
  const tour = root.querySelector(".gallery-tour");
  const grid = root.querySelector(".gallery-grid");
  const stage = root.querySelector(".gallery-stage");
  const cardHint = host && stage.querySelector(".gallery-stage-hint");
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
  const framesAhead = 9;
  const bays = [];
  const frames = [];
  const hallwayStart = 260;
  let current = -1;
  let position = 0;
  let target = 0;
  let speed = 0;
  let yaw = -6;
  let motion = 0;
  let previousTime = 0;
  let settleAt = 0;
  let openPhoto = 0;
  let source;
  let flight;
  let drag;
  let dragged = false;

  function viewMode(mode) {
    if (mode === "grid") stopMotion();
    tour.hidden = mode !== "tour";
    grid.hidden = mode !== "grid";
    toolbar.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.galleryMode === mode));
    });
  }

  function buildHallway() {
    const lastBay = Math.ceil(photos.length * spacing / bayDepth) + 1;
    for (let index = 0; index <= lastBay; index++) {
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

    // Keep the logo beyond the most distant visible photo, then approach the end wall.
    const endWall = document.createElement("div");
    endWall.className = "gallery-end-wall";
    endWall.style.setProperty("--end-z", (300 - (lastBay + .5) * bayDepth) + "px");
    endWall.style.setProperty("--far-z", (-hallwayStart - (framesAhead + 1) * spacing) + "px");
    const logo = document.createElement("img");
    logo.src = "/assets/marca-vertical.png";
    logo.alt = "Silva Cruz Advogados";
    logo.draggable = false;
    endWall.append(logo);
    world.append(endWall);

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
      image.decoding = "async";
      frame.append(image);
      frame.addEventListener("click", (event) => {
        if (dragged && event.detail) event.preventDefault();
        else openViewer(event, index);
      });
      world.append(frame);
      frames.push(frame);
    });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function renderCamera() {
    world.style.setProperty("--depth", (position * spacing).toFixed(3) + "px");
    world.style.setProperty("--yaw", yaw.toFixed(4) + "deg");
    const nearest = Math.round(position);
    if (nearest === current) return;
    current = nearest;

    const currentBay = Math.floor(current * spacing / bayDepth);
    bays.forEach((bay, index) => { bay.hidden = index < currentBay - 2 || index > currentBay + 8; });
    frames.forEach((frame, index) => {
      frame.hidden = index < current - 3 || index > current + framesAhead;
      frame.tabIndex = index === current ? 0 : -1;
      if (index === current) frame.setAttribute("aria-current", "true");
      else frame.removeAttribute("aria-current");
      if (!frame.hidden && !frame.firstElementChild.hasAttribute("src")) frame.firstElementChild.src = photos[index].preview;
    });
    tourPosition.textContent = photos[current].title + " · " + (current + 1) + " de " + photos.length;
    tourPrevious.disabled = current === 0;
    tourNext.disabled = current === photos.length - 1;
  }

  function stopMotion() {
    cancelAnimationFrame(motion);
    motion = 0;
    previousTime = 0;
    settleAt = 0;
    speed = 0;
    target = position;
    drag = undefined;
  }

  function showFrame(index) {
    stopMotion();
    position = target = index;
    yaw = index % 2 ? 6 : -6;
    renderCamera();
  }

  function animateCamera(time) {
    motion = 0;
    const dt = clamp((time - previousTime) / 1000, 0, .05);
    previousTime = time;
    if (settleAt && time >= settleAt) {
      settleAt = 0;
      target = Math.round(target);
    }

    // Critically damped motion keeps velocity continuous across wheel events.
    // Limit the lead on a fast fling so the camera never skips a whole room.
    const rate = drag?.moving ? 32 : 10;
    const offset = clamp(position - target, -1.1, 1.1);
    const decay = Math.exp(-rate * dt);
    const step = (speed + rate * offset) * dt;
    position = clamp(position + (offset + step) * decay - offset, 0, photos.length - 1);
    speed = (speed - rate * step) * decay;

    // Look straight ahead at speed, then gently turn toward the nearest photo.
    const angle = -6 * Math.cos(Math.PI * position) / (1 + .18 * speed * speed);
    yaw += (angle - yaw) * (1 - Math.exp(-11 * dt));
    const resting = !settleAt && Math.abs(target - position) < .0005 &&
      Math.abs(speed) < .005 && Math.abs(angle - yaw) < .01;
    if (resting) {
      position = target;
      speed = 0;
      yaw = -6 * Math.cos(Math.PI * position);
    } else {
      motion = requestAnimationFrame(animateCamera);
    }
    renderCamera();
  }

  function moveTo(index, settle = false) {
    target = clamp(index, 0, photos.length - 1);
    if (cardHint && !cardHint.hidden && target !== position) cardHint.hidden = true;
    if (reducedMotion.matches) {
      position = Math.round(target);
      yaw = position % 2 ? 6 : -6;
      renderCamera();
      return;
    }
    settleAt = settle ? performance.now() + 140 : 0;
    if (!motion) {
      previousTime = performance.now();
      motion = requestAnimationFrame(animateCamera);
    }
  }

  function advance(direction) {
    moveTo(Math.round(target) + direction);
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
    stopMotion();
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
  }

  cards.forEach((card, index) => card.addEventListener("click", (event) => openViewer(event, index)));
  if (!host) {
    toolbar.addEventListener("click", (event) => {
      const button = event.target.closest("[data-gallery-mode]");
      if (button) viewMode(button.dataset.galleryMode);
    });
  }
  tourPrevious.addEventListener("click", () => advance(-1));
  tourNext.addEventListener("click", () => advance(1));
  reducedMotion.addEventListener("change", () => {
    if (current >= 0) showFrame(current);
  });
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
    advance(event.key === "ArrowRight" ? 1 : -1);
  });
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      changePhoto(openPhoto + (event.key === "ArrowRight" ? 1 : -1));
    }
  });

  (host || stage).addEventListener("wheel", (event) => {
    if (viewer.open || event.ctrlKey || event.metaKey || !event.cancelable) return;
    const unit = event.deltaMode === 1 ? 1 / 3 : event.deltaMode === 2 ? 1 : 1 / 110;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (!delta) return;
    // Hand scrolling back to the page at either end, without needing a click.
    const edge = delta < 0 ? 0 : photos.length - 1;
    if (target === edge && Math.abs(position - edge) < .025) return;
    event.preventDefault();
    if (target === edge) return;
    const reversing = !reducedMotion.matches && (target - position) * delta < 0;
    const from = reversing ? position : target;
    const distance = clamp(delta * unit, -2, 2);
    moveTo(clamp(from + distance, position - 3, position + 3), true);
  }, { passive: false });
  stage.addEventListener("dragstart", (event) => event.preventDefault());
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
    dragged = false;
  });
  stage.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!event.buttons) return endDrag(event);
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moving) {
      if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(dy)) return;
      stage.setPointerCapture(event.pointerId);
      dragged = drag.moving = true;
      drag.start = position;
      drag.stride = Math.min(230, stage.clientWidth * .42);
    }
    moveTo(drag.start - dx / drag.stride);
  });
  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const gesture = drag;
    drag = undefined;
    if (!gesture.moving) return;
    const distance = gesture.x - event.clientX;
    let next = Math.round(target);
    if (event.type === "pointerup" && Math.abs(distance) >= 42 && next === Math.round(gesture.start)) {
      next += Math.sign(distance);
    }
    speed = clamp(speed, -4, 4);
    moveTo(next);
    setTimeout(() => { dragged = false; }, 300);
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("lostpointercapture", (event) => {
    // Touch first belongs to the image, then the stage captures the drag.
    if (event.target === stage) endDrag(event);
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
      tour.after(grid);
    }
    {
      const mobile = matchMedia("(max-width: 740px), (hover: none) and (max-height: 520px)");
      const first = cards.findIndex(card => card.href.endsWith("/reuniao-01.webp"));
      cards.slice(0, Math.max(0, first)).forEach(card => card.parentElement.style.order = "1");
      let timer;
      let touching = false;
      let visible = false;
      function schedule() {
        clearTimeout(timer);
        if (!mobile.matches || !visible || reducedMotion.matches || touching || document.hidden || viewer.open || grid.contains(document.activeElement)) return;
        timer = setTimeout(() => {
          const width = grid.clientWidth;
          if (!width) return;
          const next = (Math.round(grid.scrollLeft / width) + 1) % cards.length;
          grid.scrollTo({ left: next * width, behavior: next ? "smooth" : "instant" });
          schedule();
        }, 5000);
      }
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(grid);
      grid.addEventListener("scroll", schedule, { passive: true });
      grid.addEventListener("touchstart", () => { touching = true; schedule(); }, { passive: true });
      for (const type of ["touchend", "touchcancel"]) grid.addEventListener(type, () => { touching = false; schedule(); });
      grid.addEventListener("focusin", schedule);
      grid.addEventListener("focusout", () => queueMicrotask(schedule));
      document.addEventListener("visibilitychange", schedule);
      reducedMotion.addEventListener("change", schedule);
      const adapt = () => {
        if (viewer.open) return;
        viewMode(mobile.matches ? "grid" : "tour");
        if (host) host.querySelector(".office-gallery-expand").hidden = mobile.matches;
        schedule();
      };
      adapt();
      mobile.addEventListener("change", adapt);
      viewer.addEventListener("close", adapt);
    }
  }
}

if (document.body.classList.contains("gallery-page")) setupGallery(document);
