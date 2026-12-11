const tabs = [...document.querySelectorAll(".institutional-tablist [role=tab]")];
for (const [index, tab] of tabs.entries()) {
  function selectTab(next, focus = false) {
    tabs.forEach((item, position) => {
      const selected = position === next;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
    });
    if (focus) tabs[next].focus();
  }
  tab.addEventListener("click", () => selectTab(index));
  tab.addEventListener("keydown", (event) => {
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(next, true);
  });
}
