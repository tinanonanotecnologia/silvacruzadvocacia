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
    if (blog && link.pathname === "/blog/") {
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
