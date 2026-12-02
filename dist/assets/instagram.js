const instagramSection = document.querySelector("#instagram");
const instagramPlayer = instagramSection.querySelector("#instagram-player");
const instagramFrame = instagramPlayer.querySelector("iframe");
const instagramTitle = instagramPlayer.querySelector("h2");
const instagramOriginal = instagramPlayer.querySelector(".instagram-original");

instagramSection.addEventListener("click", (event) => {
  const publication = event.target.closest("[data-instagram-reel]");
  if (!publication || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      typeof instagramPlayer.showModal !== "function") return;

  event.preventDefault();
  const title = publication.querySelector("h3").textContent;
  instagramTitle.textContent = title;
  instagramFrame.title = "Reel do Instagram: " + title;
  instagramOriginal.href = publication.href;
  instagramFrame.src = "https://www.instagram.com/reel/" + publication.dataset.instagramReel + "/embed/";
  instagramPlayer.showModal();
});

instagramPlayer.addEventListener("close", () => {
  instagramFrame.removeAttribute("src");
});
