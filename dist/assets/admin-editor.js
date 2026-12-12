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
