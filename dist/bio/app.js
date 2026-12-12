const notice = document.querySelector("#aviso-instalacao");
const card = document.querySelector(".card");
const installButton = notice.querySelector(".install-action");
const closeButton = notice.querySelector(".install-close");
const copy = notice.querySelector("#texto-instalacao");
const desktopModes = ["standalone", "minimal-ui", "fullscreen"];
const displayModes = desktopModes.map((mode) => matchMedia("(display-mode: " + mode + ")"));
const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const dismissedKey = "silva-cruz-install-notice-dismissed";
let promptEvent;
let dismissed = false;
let installed = false;

try { dismissed = sessionStorage.getItem(dismissedKey) === "yes"; } catch {}

function refreshNotice() {
  notice.hidden = dismissed || installed || navigator.standalone || displayModes.some((mode) => mode.matches);
  card.classList.toggle("has-install-notice", !notice.hidden);
  installButton.hidden = !promptEvent;
  copy.textContent = promptEvent
    ? "Instale o cartão e abra pelo ícone da tela inicial, Esses são os contatos oficiais da Silva Cruz Advogados"
    : appleMobile
      ? "No Safari, toque em Compartilhar e em Adicionar à Tela de Início. Depois, abra pelo ícone do cartão."
      : "No menu do navegador, escolha Instalar aplicativo ou Adicionar à tela inicial. Depois, abra pelo ícone do cartão.";
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  promptEvent = event;
  refreshNotice();
});
window.addEventListener("appinstalled", () => {
  installed = true;
  promptEvent = undefined;
  refreshNotice();
});

closeButton.addEventListener("click", () => {
  dismissed = true;
  try { sessionStorage.setItem(dismissedKey, "yes"); } catch {}
  refreshNotice();
});

installButton.addEventListener("click", async () => {
  const prompt = promptEvent;
  if (!prompt) return;
  promptEvent = undefined;
  installButton.disabled = true;
  try {
    await prompt.prompt();
    installed = (await prompt.userChoice).outcome === "accepted";
  } catch {
    // The notice falls back to the browser menu instructions.
  } finally {
    installButton.disabled = false;
    refreshNotice();
  }
});

for (const mode of displayModes) mode.addEventListener("change", refreshNotice);
if ("ResizeObserver" in window) {
  new ResizeObserver(() => {
    if (!notice.hidden) card.style.setProperty("--install-notice-space", (notice.offsetHeight + 20) + "px");
  }).observe(notice);
}
refreshNotice();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/bio/sw.js", { scope: "/bio/" }).catch(console.error);
}
