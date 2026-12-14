import { readFile, writeFile } from "node:fs/promises";
import { gerarBlog, incluirTagManager, renderizarSitemap } from "./blog/gerar.mjs";

const [argument] = process.argv.slice(2);
let origin;
try {
  const url = new URL(argument);
  if (
    url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash ||
    url.username || url.password || url.port ||
    !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(url.hostname)
  ) {
    throw new Error("Origem inválida");
  }
  origin = url.origin;
} catch {
  console.error("Informe o endereço HTTPS aprovado, apenas com o domínio, sem caminho ou parâmetros.");
  process.exitCode = 1;
}

if (origin) {
  const publicDirectory = new URL("./dist/", import.meta.url);
  const homepage = new URL("index.html", publicDirectory);
  const html = await readFile(homepage, "utf8");
  const markers = /  <!-- inicio-metadados-publicacao -->[\s\S]*?  <!-- fim-metadados-publicacao -->/g;
  if ([...html.matchAll(markers)].length !== 1) {
    throw new Error("Um único bloco de metadados de publicação é necessário no index.html.");
  }

  const pageUrl = `${origin}/`;
  const sharingImage = `${origin}/assets/compartilhamento.jpg`;
  const metadata = [
    "  <!-- inicio-metadados-publicacao -->",
    `  <link rel="canonical" href="${pageUrl}">`,
    `  <meta property="og:url" content="${pageUrl}">`,
    `  <meta property="og:image" content="${sharingImage}">`,
    '  <meta property="og:image:width" content="1200">',
    '  <meta property="og:image:height" content="630">',
    '  <meta property="og:image:alt" content="Silva Cruz Advogados e fachada do escritório em Ananindeua, Pará">',
    '  <meta name="twitter:card" content="summary_large_image">',
    "  <!-- fim-metadados-publicacao -->",
  ].join("\n");

  if (origin === "https://www.silvacruzadvocacia.com.br") {
    for (const pagina of ["bio/index.html", "galeria/index.html"]) {
      const arquivo = new URL(pagina, publicDirectory);
      await writeFile(arquivo, incluirTagManager(await readFile(arquivo, "utf8")), "utf8");
    }
  }

  const blog = await gerarBlog(html, origin, publicDirectory);

  await writeFile(new URL("sitemap.xml", publicDirectory), renderizarSitemap(origin, blog.paginas), "utf8");
  await writeFile(homepage, blog.html.replace(markers, metadata), "utf8");
  await writeFile(new URL("robots.txt", publicDirectory), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, "utf8");
  console.log(`Metadados e arquivos de busca preparados para ${pageUrl}`);
}
