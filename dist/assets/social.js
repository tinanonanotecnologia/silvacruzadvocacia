const embedSocial = {
  Instagram(publication) {
    return "https://www.instagram.com/reel/" + publication.dataset.socialReel + "/embed/";
  },
  Facebook(publication, frame) {
    const options = new URLSearchParams({
      href: "https://www.facebook.com/photo/?fbid=" + publication.dataset.socialPost,
      show_text: "true",
      width: String(Math.floor(frame.clientWidth)),
    });
    return "https://www.facebook.com/plugins/post.php?" + options;
  },
};

document.querySelectorAll("[data-social-player]").forEach((section) => {
  const platform = section.dataset.socialPlayer;
  const player = section.querySelector("dialog");
  const frame = player.querySelector("iframe");
  const title = player.querySelector("h2");
  const original = player.querySelector(".social-original");

  section.addEventListener("click", (event) => {
    const publication = event.target.closest("[data-social-reel], [data-social-post]");
    if (!publication || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        typeof player.showModal !== "function") return;

    event.preventDefault();
    title.textContent = publication.querySelector("h3").textContent;
    const media = platform === "Facebook" ? "Publicação" : "Reel";
    frame.title = media + " do " + platform + ": " + title.textContent;
    original.href = publication.href;
    player.showModal();
    frame.src = embedSocial[platform](publication, frame);
  });

  player.addEventListener("close", () => {
    frame.removeAttribute("src");
  });
});
