const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#menu-principal");
const sections = navigation.querySelectorAll("a:not(.button)");
const compact = window.matchMedia(document.querySelector(".sc-top") ? "(max-width: 72rem)" : "(max-width: 57.5rem)");

function setMenu(open) {
  toggle.hidden = !compact.matches;
  toggle.setAttribute("aria-expanded", String(compact.matches && open));
  navigation.hidden = compact.matches && !open;
}

function markCurrentSection() {
  const fragment = location.hash || "#inicio";
  const section = fragment.startsWith("#servico-") ? "#servicos" : fragment;
  const blog = location.pathname.startsWith("/blog/");
  sections.forEach((link) => {
    if (location.pathname === "/galeria/") {
      if (link.pathname === location.pathname) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    } else if (blog && link.pathname === "/blog/") {
      link.setAttribute("aria-current", location.pathname === "/blog/" ? "page" : "true");
    } else if (!blog && link.hash === section) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

setMenu(false);
markCurrentSection();
window.addEventListener("hashchange", markCurrentSection);
compact.addEventListener("change", () => setMenu(false));

toggle.addEventListener("click", () => {
  setMenu(toggle.getAttribute("aria-expanded") === "false");
});

navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !compact.matches) return;

  setMenu(false);
  if (link.origin === location.origin && link.pathname === location.pathname && link.hash) {
    document.getElementById(link.hash.slice(1))?.focus({ preventScroll: true });
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});

const copyNotice = document.createElement("dialog");
copyNotice.className = "copy-notice";
copyNotice.setAttribute("aria-labelledby", "copy-notice-title");
copyNotice.innerHTML = `
  <img src="/assets/marca-horizontal.png" width="370" height="102" alt="Silva Cruz Advogados">
  <h2 id="copy-notice-title"><strong>Conteúdo do site protegido pela Lei nº 9.610/1998, art. 29, inciso I</strong><br>É Proibido copiar</h2>
  <form method="dialog">
    <button class="button button-primary" type="submit" autofocus>Entendi</button>
  </form>
`;
document.body.append(copyNotice);

function blockSiteCopy(event) {
  const target = event.target;
  if (target instanceof Element && (
    target.isContentEditable || target.closest("input, textarea, select")
  )) return;

  event.preventDefault();
  if (!copyNotice.open) copyNotice.showModal();
}

document.addEventListener("contextmenu", blockSiteCopy);
document.addEventListener("copy", blockSiteCopy);
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "c") {
    blockSiteCopy(event);
  }
});

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.scrollingElement;
  if (!root) return;

  let frame = 0;
  let target = 0;
  let position = 0;
  let lastY = 0;
  let previousTime = 0;

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
  }

  function step(time) {
    const elapsed = previousTime ? time - previousTime : 16;
    previousTime = time;
    target = Math.max(0, Math.min(target, root.scrollHeight - root.clientHeight));
    const distance = target - position;
    const finished = Math.abs(distance) < 1;
    position = finished ? target : position + distance * (1 - Math.exp(-elapsed / 115));
    window.scrollTo({ top: position, behavior: "instant" });
    lastY = window.scrollY;
    if (finished) stop();
    else frame = requestAnimationFrame(step);
  }

  window.addEventListener("wheel", (event) => {
    if (reducedMotion.matches || event.defaultPrevented || !event.cancelable ||
        event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) || document.querySelector("dialog[open]")) return;

    for (const element of event.composedPath()) {
      if (element === document.body || element === root) break;
      if (!(element instanceof Element)) continue;
      if (element.matches("input, textarea, select, [contenteditable], iframe")) return;
      if (element.scrollHeight > element.clientHeight &&
          /^(auto|scroll|overlay)$/.test(getComputedStyle(element).overflowY)) return;
    }

    const max = root.scrollHeight - root.clientHeight;
    if (max <= 0) return;
    const current = window.scrollY;
    if (frame && Math.abs(current - lastY) > 1) stop();
    if (!frame) position = target = lastY = current;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1;
    const next = Math.max(0, Math.min(max, target + event.deltaY * unit));
    if (!frame && next === target) return;
    target = next;
    event.preventDefault();
    if (!frame) frame = requestAnimationFrame(step);
  }, { passive: false });

  window.addEventListener("scroll", () => {
    if (frame && Math.abs(window.scrollY - lastY) > 1) stop();
  }, { passive: true });
  window.addEventListener("pointerdown", stop, { passive: true });
  window.addEventListener("keydown", stop);
  window.addEventListener("hashchange", stop);
  reducedMotion.addEventListener("change", stop);
})();

(() => {
  if (!("IntersectionObserver" in window) ||
      !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

  const titles = document.querySelectorAll([
    "main h1",
    'main h2[id^="titulo-"]',
    "main h2.institutional-title",
    ".blog-index h2",
    ".blog-prose h2",
  ].join(","));

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("text-mask-reveal");
      observer.unobserve(target);
    }
  }, { threshold: 0.15 });

  for (const title of titles) observer.observe(title);
})();

{
  const gallery = document.querySelector(".hero-photo");
  const photos = Array.from(gallery?.querySelectorAll(".hero-slide") ?? []);
  if (photos.length) {
    const order = ["dc85bb9296cdab70", "abertura-fachada-projeto", "00a35350ec0a411f"];
    const rank = photo => order.findIndex(id => photo.src.includes(id)) + 1 || 4;
    photos.sort((a,b) => rank(a) - rank(b));
    const stack = document.createElement("div");
    stack.className = "hero-stack";
    gallery.append(stack);
    gallery.setAttribute("aria-label", "Fotos do escritório e da equipe");
    const frames = photos.map(photo => {
      const frame = document.createElement("div");
      frame.className = "hero-frame";
      const subject = document.createElement("div");
      subject.className = "hero-subject";
      photo.draggable = false;
      subject.append(photo);
      frame.append(subject);
      stack.append(frame);
      return frame;
    });
    const controls = document.createElement("div");
    controls.className = "hero-controls";
    let current = 0;
    let timer;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    function schedule() {
      clearTimeout(timer);
      if (frames.length > 1 && motion.matches && !document.hidden && !gallery.querySelector(":focus-visible") &&
          !(matchMedia("(hover:hover)").matches && gallery.matches(":hover")))
        timer = setTimeout(() => show(current + 1), 7000);
    }
    function show(index) {
      current = (index + frames.length) % frames.length;
      frames.forEach((frame,i) => {
        frame.dataset.depth = (i - current + frames.length) % frames.length;
        frame.setAttribute("aria-hidden", String(i !== current));
        dots[i].setAttribute("aria-current", String(i === current));
      });
      schedule();
    }
    function button(label, action, arrow = false) {
      const item = document.createElement("button");
      item.type = "button";
      item.setAttribute("aria-label", label);
      if (arrow) item.className = "hero-arrow";
      item.addEventListener("click", action);
      controls.append(item);
      return item;
    }
    button("Foto anterior", () => show(current - 1), true);
    const dots = photos.map((photo,i) => button("Mostrar foto " + (i + 1), () => show(i)));
    button("Próxima foto", () => show(current + 1), true);
    if (frames.length > 1) {
      gallery.append(controls);
      for (const event of ["mouseenter","mouseleave","focusin","focusout"])
        gallery.addEventListener(event, () => requestAnimationFrame(schedule));
      document.addEventListener("visibilitychange", schedule);
      motion.addEventListener("change", schedule);
      let start;
      stack.addEventListener("pointerdown", e => { start = e.clientX; stack.setPointerCapture(e.pointerId); });
      stack.addEventListener("pointerup", e => {
        if (Math.abs(e.clientX - start) > 40) show(current + (e.clientX < start ? 1 : -1));
      });
    }
    show(0);
  }
}
