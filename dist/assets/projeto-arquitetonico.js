import { setupGallery } from "/galeria/galeria.js?v=10";

const host = document.querySelector(".office-gallery");

async function mountOfficeGallery() {
  // Reuse the gallery's catalog and viewer without activating its page scripts or loading the grid.
  try {
    const response = await fetch("/galeria/");
    if (!response.ok) return;
    const page = document.createElement("template");
    page.innerHTML = await response.text();
    setupGallery(page.content, host);
  } catch (error) {
    // The linked cover remains usable if the gallery is unavailable.
    console.warn("Não foi possível carregar a galeria do escritório.", error);
  }
}

if (host && "ResizeObserver" in window && CSS.supports("transform-style", "preserve-3d")) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    mountOfficeGallery();
  }, { rootMargin: "400px" });
  observer.observe(host);
}
