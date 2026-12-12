for (const group of document.querySelectorAll("[data-article-sections]")) {
  const list = group.querySelector("[data-section-list]");
  const add = group.querySelector("[data-add-section]");
  const count = group.querySelector('[name="secoes"]');
  const template = group.querySelector("template");
  add.disabled = Number(count.value) >= 16;
  add.addEventListener("click", () => {
    const index = Number(count.value);
    if (index >= 16) return;
    const block = template.content.firstElementChild.cloneNode(true);
    block.querySelector("legend").textContent = "Seção " + (index + 1);
    const title = block.querySelector("input");
    title.name = "titulo-" + index;
    block.querySelector("textarea").name = "texto-" + index;
    list.append(block);
    count.value = index + 1;
    add.disabled = index + 1 >= 16;
    title.focus();
  });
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
