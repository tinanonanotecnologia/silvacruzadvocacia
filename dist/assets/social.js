const embedReel = {
  Instagram(publication) {
    return "https://www.instagram.com/reel/" + publication.dataset.socialReel + "/embed/";
  },
  Facebook(publication, frame) {
    const options = new URLSearchParams({
      href: publication.href,
      show_text: "false",
      width: String(Math.floor(frame.clientWidth)),
    });
    return "https://www.facebook.com/plugins/video.php?" + options;
  },
};

document.querySelectorAll("[data-social-player]").forEach((section) => {
  const platform = section.dataset.socialPlayer;
  const player = section.querySelector("dialog");
  const frame = player.querySelector("iframe");
  const title = player.querySelector("h2");
  const original = player.querySelector(".social-original");

  section.addEventListener("click", (event) => {
    const publication = event.target.closest("[data-social-reel]");
    if (!publication || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        typeof player.showModal !== "function") return;

    event.preventDefault();
    title.textContent = publication.querySelector("h3").textContent;
    frame.title = "Reel do " + platform + ": " + title.textContent;
    original.href = publication.href;
    player.showModal();
    frame.src = embedReel[platform](publication, frame);
  });

  player.addEventListener("close", () => {
    frame.removeAttribute("src");
  });
});
