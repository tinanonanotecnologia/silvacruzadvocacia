(() => {
  const key = "silvacruz.consentimento.v1";
  const denied = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (typeof value?.analytics === "boolean" && typeof value?.ads === "boolean") return value;
    } catch {}
    return null;
  }
  function signals(choice) {
    const ads = choice.ads ? "granted" : "denied";
    return { analytics_storage: choice.analytics ? "granted" : "denied", ad_storage: ads, ad_user_data: ads, ad_personalization: ads };
  }
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  let choice = read();
  gtag("consent", "default", choice ? signals(choice) : denied);
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const loader = document.createElement("script");
  loader.async = true;
  loader.src = "https://www.googletagmanager.com/gtm.js?id=GTM-52MTJ2L8";
  document.head.append(loader);

  let analyticsStarted = false;
  function startAnalyticsIfAllowed() {
    if (!choice?.analytics || analyticsStarted) return;
    analyticsStarted = true;
    gtag("config", "G-VEWPHLW8WM");
  }
  startAnalyticsIfAllowed();

  document.addEventListener("DOMContentLoaded", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const ui = host.attachShadow({ mode: "open" });
    ui.innerHTML = `
      <style>
        :host { font: 15px/1.45 system-ui,sans-serif; color:#f9f8f6; }
        section { position:fixed; z-index:2147483646; bottom:max(12px,env(safe-area-inset-bottom)); left:12px; }
        section { box-sizing:border-box; width:min(410px,calc(100% - 24px)); max-height:80dvh; overflow:auto; padding:18px; background:#191c21; border:1px solid #626872; border-radius:10px; box-shadow:0 8px 32px #0006; }
        h2 { margin:0; font:500 22px/1.2 Georgia,serif; } p { margin:8px 0 14px; }
        button { cursor:pointer; background:#252930; color:#fff; border:1px solid #89919c; border-radius:6px; padding:9px 12px; font:inherit; }
        .actions { display:flex; flex-wrap:wrap; gap:6px; }
        label { display:block; margin-bottom:8px; } [hidden] { display:none!important; }
      </style>

      <section role="region" aria-labelledby="title" hidden>
        <h2 id="title" tabindex="-1">Preferências de cookies</h2>
        <p>Escolha se permite o uso de cookies para medir visitas e para publicidade. Você pode mudar sua escolha a qualquer momento.</p>
        <div id="options" hidden>
          <label><input type="checkbox" id="analytics"> Estatísticas de visita</label>
          <label><input type="checkbox" id="ads"> Publicidade e anúncios personalizados</label>
        </div>
        <div class="actions">
          <button id="accept">Aceitar todos</button><button id="reject">Recusar todos</button>
          <button id="custom">Personalizar</button><button id="save" hidden>Salvar escolhas</button>
        </div>
      </section>`;
    const el = id => ui.getElementById(id);
    const panel = ui.querySelector("section");
    function show(edit) {
      panel.hidden = false;
      el("options").hidden = el("save").hidden = !edit;
      el("custom").hidden = edit;
      el("analytics").checked = choice?.analytics ?? false;
      el("ads").checked = choice?.ads ?? false;
    }
    function close() {
      panel.hidden = true;
    }
    function save(analytics, ads) {
      choice = { analytics, ads };
      gtag("consent", "update", signals(choice));
      startAnalyticsIfAllowed();
      try { localStorage.setItem(key, JSON.stringify(choice)); } catch {}
      close();

    }
    document.querySelector("[data-cookie-settings]")?.addEventListener("click", () => { show(true); el("title").focus(); });
    el("custom").onclick = () => { show(true); el("analytics").focus(); };
    el("accept").onclick = () => save(true, true);
    el("reject").onclick = () => save(false, false);
    el("save").onclick = () => save(el("analytics").checked, el("ads").checked);
    window.addEventListener("storage", event => {
      if (event.key !== key && event.key !== null) return;
      choice = read();
      gtag("consent", "update", choice ? signals(choice) : denied);
      startAnalyticsIfAllowed();
      if (choice) close(); else show(false);
    });
    if (choice) close(); else show(false);
  });
})();
