for (const group of document.querySelectorAll("[data-article-sections]")) {
  const list = group.querySelector("[data-section-list]");
  const add = group.querySelector("[data-add-section]");
  const count = group.querySelector('[name="secoes"]');
  const template = group.querySelector("template");

  function syncSections() {
    const sections = Array.from(list.children);
    count.value = sections.length;
    add.disabled = sections.length >= 16;
    sections.forEach((block, index) => {
      block.querySelector("legend").textContent = "Seção " + (index + 1);
      block.querySelector('input[type="text"]').name = "titulo-" + index;
      block.querySelector("textarea").name = "texto-" + index;
      block.querySelector('input[type="hidden"]').name = "origem-" + index;
      block.querySelector("[data-remove-section]").disabled = sections.length === 1;
    });
  }

  add.addEventListener("click", () => {
    if (list.childElementCount >= 16) return;
    const block = template.content.firstElementChild.cloneNode(true);
    list.append(block);
    syncSections();
    block.querySelector('input[type="text"]').focus();
  });

  list.addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove-section]");
    if (!remove || list.childElementCount <= 1) return;
    const block = remove.closest("fieldset");
    const neighbor = block.nextElementSibling ?? block.previousElementSibling;
    block.remove();
    syncSections();
    neighbor.querySelector('input[type="text"]').focus();
  });

  syncSections();
}

for (const group of document.querySelectorAll("[data-article-pairs]")) {
  const list = group.querySelector("[data-pair-list]");
  const add = group.querySelector("[data-add-pair]");
  const template = group.querySelector("template");
  add.disabled = list.childElementCount >= 16;
  add.addEventListener("click", () => {
    if (list.childElementCount >= 16) return;
    const item = template.content.firstElementChild.cloneNode(true);
    list.append(item);
    add.disabled = list.childElementCount >= 16;
    item.querySelector("input").focus();
  });
}

for (const form of document.querySelectorAll("[data-delete-article]")) {
  form.addEventListener("submit", (event) => {
    if (!window.confirm("Excluir este artigo do site? Essa ação não pode ser desfeita pelo painel.")) event.preventDefault();
  });
}

for (const form of document.querySelectorAll("[data-delete-banner]")) {
  form.addEventListener("submit", event => {
    if (!window.confirm("Excluir esta foto da abertura do site?")) event.preventDefault();
  });
}

async function reduzirCapa(arquivo, limite) {
  const imagem = await createImageBitmap(arquivo);
  try {
    const canvas = document.createElement("canvas");
    const contexto = canvas.getContext("2d");
    const escala = Math.min(1, 1920 / Math.max(imagem.width, imagem.height));
    for (let tamanho = escala; tamanho >= escala * 0.25; tamanho *= 0.75) {
      canvas.width = Math.max(1, Math.round(imagem.width * tamanho));
      canvas.height = Math.max(1, Math.round(imagem.height * tamanho));
      contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);
      for (const qualidade of [0.9, 0.76, 0.62]) {
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", qualidade));
        if (blob?.size <= limite) {
          const extensao = blob.type === "image/webp" ? "webp" : "png";
          return new File([blob], "capa." + extensao, { type: blob.type });
        }
      }
    }
    throw new Error("Não foi possível reduzir a capa.");
  } finally {
    imagem.close();
  }
}

for (const input of document.querySelectorAll('form input[type="file"][name="capa"], form input[type="file"][name="foto"]')) {
  const form = input.form;
  const status = input.parentElement.querySelector("[data-cover-status]");
  const preview = form.querySelector(".banner-preview");
  const limiteCapa = preview ? 900 * 1024 : 380 * 1024;
  const miniatura = preview ?? input.closest("details")?.querySelector("[data-member-photo]");
  const original = miniatura?.getAttribute("src");
  let fotoLocal;
  let revisao = 0;
  let preparando = false;

  input.addEventListener("change", async () => {
    const atual = ++revisao;
    const arquivo = input.files[0];
    if (preview) preview.closest(".banner-stage").hidden = !arquivo && !original;
    if (miniatura) {
      if (fotoLocal) URL.revokeObjectURL(fotoLocal);
      fotoLocal = arquivo ? URL.createObjectURL(arquivo) : undefined;
      if (fotoLocal || original) miniatura.src = fotoLocal ?? original;
      else miniatura.removeAttribute("src");
    }
    input.setCustomValidity("");
    preparando = Boolean(arquivo && arquivo.size > limiteCapa);
    status.textContent = preparando ? "Preparando a foto…" : "";
    if (!preparando) return;

    try {
      const reduzida = await reduzirCapa(arquivo, limiteCapa);
      if (atual !== revisao) return;
      const dados = new DataTransfer();
      dados.items.add(reduzida);
      input.files = dados.files;
      status.textContent = "Foto pronta para prévia e publicação.";
    } catch {
      if (atual !== revisao) return;
      const mensagem = "Não foi possível preparar a foto. Selecione outra imagem JPEG, PNG ou WebP.";
      input.setCustomValidity(mensagem);
      status.textContent = mensagem;
    } finally {
      if (atual === revisao) preparando = false;
    }
  });

  form.addEventListener("submit", (event) => {
    if (preparando) {
      event.preventDefault();
      status.textContent = "Aguarde a preparação da foto e tente novamente.";
      return;
    }
    const encoder = new TextEncoder();
    let bytes = 0;
    for (const [nome, valor] of new FormData(form)) {
      bytes += 256 + encoder.encode(nome).length;
      bytes += typeof valor === "string" ? encoder.encode(valor.replace(/\r\n|\r|\n/g, "\r\n")).length : valor.size + encoder.encode(valor.name).length;
    }
    if (bytes > 1000 * 1024) {
      event.preventDefault();
      status.textContent = "O formulário excede o limite de envio. Reduza o tamanho dos textos ou selecione uma imagem menor.";
    }
  });
}
