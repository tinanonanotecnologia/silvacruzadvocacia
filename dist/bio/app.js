const controls = document.querySelector(".app-tools");
const installButton = document.querySelector("#instalar-app");
const fullscreenButton = document.querySelector("#tela-cheia");
const hint = document.querySelector("#app-hint");
const modes = ["standalone", "minimal-ui", "fullscreen"].map((mode) => matchMedia("(display-mode: " + mode + ")"));
const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installPrompt;
let installedDuringVisit = false;

function updateControls() {
  const installed = installedDuringVisit || navigator.standalone || modes.slice(0,2).some((m) => m.matches) ||
    (modes[2].matches && !document.fullscreenElement);
  installButton.hidden = installed || Boolean(document.fullscreenElement);
  fullscreenButton.hidden = !document.fullscreenEnabled;
  fullscreenButton.textContent = document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia";
  if (modes[2].matches && !document.fullscreenElement) fullscreenButton.hidden = true;
  controls.hidden = installButton.hidden && fullscreenButton.hidden;
  if (installed) hint.hidden = true;
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  updateControls();
});
window.addEventListener("appinstalled", () => {
  installPrompt = undefined;
  installedDuringVisit = true;
  updateControls();
});

installButton.addEventListener("click", async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === "accepted") installedDuringVisit = true;
      updateControls();
      return;
    } catch { /* Show the browser-specific instructions below. */ }
  }

  hint.textContent = appleMobile
    ? "No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início."
    : "Abra o menu do navegador e escolha Instalar aplicativo ou Adicionar à tela inicial.";
  hint.hidden = false;
});

fullscreenButton.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    hint.textContent = "O navegador não conseguiu abrir em tela cheia. Você pode instalar o cartão para abri-lo em uma janela própria.";
    hint.hidden = false;
  }
});
document.addEventListener("fullscreenchange", updateControls);
for (const mode of modes) mode.addEventListener("change", updateControls);
updateControls();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/bio/sw.js", { scope: "/bio/" }).catch(console.error);
}
