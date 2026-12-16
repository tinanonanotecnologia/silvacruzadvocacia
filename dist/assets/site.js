const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#menu-principal");
const sections = navigation.querySelectorAll("a:not(.button)");
const compact = window.matchMedia("(max-width: 57.5rem)");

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
  const slides = Array.from(document.querySelectorAll(".hero-photo > .hero-slide"), photo => {
    const frame = document.createElement("div");
    frame.className = "hero-frame";
    const ambient = photo.cloneNode(false);
    ambient.className = "hero-ambient";
    ambient.alt = "";
    const subject = document.createElement("div");
    subject.className = "hero-subject";
    photo.replaceWith(frame);
    subject.append(photo);
    frame.append(ambient, subject);
    return frame;
  });
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  function rotatePhotos() {
    const duration = slides.length * 7000;
    slides.forEach((slide, index) => {
      slide.getAnimations().forEach(animation => animation.cancel());
      if (motion.matches) slide.animate([
        { opacity: 1, offset: 0 },
        { opacity: 1, offset: 6000 / duration },
        { opacity: 0, offset: 7000 / duration },
        { opacity: 0, offset: 1 - 1000 / duration },
        { opacity: 1, offset: 1 }
      ], { duration, iterations: Infinity, delay: index * 7000 - duration });
    });
  }
  if (slides.length > 1) {
    rotatePhotos();
    motion.addEventListener("change", rotatePhotos);
  }
}
