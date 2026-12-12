import { access, mkdir, writeFile } from "node:fs/promises";
import { areas, artigos } from "./conteudo.mjs";

const inicio = "<!-- inicio-carrossel-blog -->";
const fim = "<!-- fim-carrossel-blog -->";
const marca = "Silva Cruz Advogados";
const caminhoBlog = "/blog/";
const caminhoLista = caminhoBlog + "#todos-artigos";
const larguraCapa = 1280;
const alturaCapa = 720;
const tituloBlog = "Blog jurídico de Belém e região";
const descricaoBlog = "Guias do Silva Cruz Advogados sobre família, trabalho, INSS, imóveis e outras áreas do Direito em Belém, Ananindeua e região metropolitana.";

function escapar(texto) {
  return texto.replace(/[&<>"']/g, (caractere) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[caractere]);
}

function caminho(artigo) {
  return caminhoBlog + artigo.slug + "/";
}

function caminhoCapa(artigo, miniatura = false) {
  if (artigo.capa) return "/blog-capa/" + artigo.capa;
  return "/assets/blog/" + artigo.slug + (miniatura ? "-640.webp" : ".webp");
}

function card(artigo) {
  const area = areas[artigo.area];
  return `<li class="silver-card blog-card">
    <a href="${caminho(artigo)}" aria-label="${escapar(artigo.titulo)}">
      <img class="blog-card-image" src="${caminhoCapa(artigo, true)}" width="640" height="360"
        alt="${escapar(artigo.imagemAlt)}" loading="lazy" decoding="async">
      <span class="blog-card-top"><span class="line-icon icon-${area.icone}" aria-hidden="true"></span><span class="blog-label">${area.nome}</span></span>
      <h3>${escapar(artigo.titulo)}</h3>
      <p>${escapar(artigo.resumo)}</p>
      <span class="blog-card-link" aria-hidden="true">Ler artigo <span>↗</span></span>
    </a>
  </li>`;
}

function carrossel(artigos) {
  return `<section class="section blog-section" id="blog" aria-labelledby="titulo-blog" tabindex="-1">
    <div class="container">
      <div class="blog-heading">
        <div>
          <p class="blog-label">Silva Cruz Advogados</p>
          <h2 id="titulo-blog">Blog jurídico</h2>
          <p>Direitos, prazos e documentos em guias para quem vive ou trabalha em Belém, Ananindeua e região.</p>
        </div>
        <a class="button button-plain" href="${caminhoLista}">Ver todos os artigos <span aria-hidden="true">→</span></a>
      </div>
      <div data-carousel role="region" aria-roledescription="carrossel" aria-label="Artigos do blog Silva Cruz">
        <ul class="carousel-track" tabindex="0" aria-label="Artigos disponíveis" aria-describedby="ajuda-blog">
          ${artigos.map(card).join("\n          ")}
        </ul>
        <p class="carousel-position" aria-hidden="true">1–3 de ${artigos.length}</p>
        <p class="carousel-help" id="ajuda-blog">O carrossel para quando você interage com ele. Use as setas do teclado ou deslize para ver os artigos.</p>
      </div>
    </div>
  </section>`;
}

function pagina({ origin, titulo, tituloBusca, descricao, rota, artigo, corpo, topo, rodape, artigosDoBlog }) {
  const url = origin + rota;
  const imagem = artigo ? {
    url: origin + caminhoCapa(artigo),
    largura: larguraCapa,
    altura: alturaCapa,
    alt: artigo.imagemAlt,
  } : {
    url: origin + "/assets/compartilhamento.jpg",
    largura: 1200,
    altura: 630,
    alt: "Fachada do escritório Silva Cruz Advogados em Ananindeua",
  };
  const empresa = { "@type": "Organization", name: marca, url: origin + "/", logo: origin + "/assets/logo-original.webp" };
  const migalhas = [
    ["Início", "/"],
    ["Blog", caminhoBlog],
    ...(artigo ? [[artigo.titulo, rota]] : []),
  ];
  const dados = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: migalhas.map(([name, path], index) => ({
          "@type": "ListItem", position: index + 1, name, item: origin + path,
        })),
      },
      artigo ? {
        "@type": "BlogPosting",
        headline: titulo,
        description: descricao,
        url,
        mainEntityOfPage: url,
        image: [imagem.url],
        inLanguage: "pt-BR",
        articleSection: areas[artigo.area].nome,
        author: empresa,
        citation: artigo.fontes.map(([, fonte]) => fonte),
        publisher: empresa,
      } : {
        "@type": "Blog",
        name: titulo,
        description: descricao,
        url,
        inLanguage: "pt-BR",
        publisher: empresa,
        blogPost: artigosDoBlog.map((item) => ({ "@type": "BlogPosting", headline: item.titulo, url: origin + caminho(item) })),
      },
    ],
  };
  const trilha = migalhas.map(([nome, path], index) =>
    index === migalhas.length - 1
      ? `<li aria-current="page">${escapar(nome)}</li>`
      : `<li><a href="${path}">${escapar(nome)}</a></li>`).join("");
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#111315">
  <title>${escapar(tituloBusca)} | Silva Cruz</title>
  <meta name="description" content="${escapar(descricao)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${artigo ? "article" : "website"}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="${marca}">
  <meta property="og:title" content="${escapar(titulo)}">
  <meta property="og:description" content="${escapar(descricao)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${imagem.url}">
  <meta property="og:image:width" content="${imagem.largura}">
  <meta property="og:image:height" content="${imagem.altura}">
  <meta property="og:image:alt" content="${escapar(imagem.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/logo-original.webp" type="image/webp">
  <link rel="stylesheet" href="/assets/site.css?v=19">
  <link rel="stylesheet" href="/assets/blog.css?v=2">
  <script src="/assets/site.js?v=6" defer></script>
  <script type="application/ld+json">${JSON.stringify(dados).replaceAll("<", "\\u003c")}</script>
</head>
<body class="blog-page">
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  ${topo}
  <main id="conteudo" tabindex="-1">
    <nav class="container blog-breadcrumb" aria-label="Caminho da página"><ol>${trilha}</ol></nav>
    ${corpo}
  </main>
  ${rodape}
</body>
</html>
`;
}

function paginaIndice(artigos) {
  return `<header class="container blog-cover">
    <div>
      <p class="blog-label">${marca}</p>
      <h1>${tituloBlog}</h1>
      <p>Guias sobre direitos, prazos e documentos para quem vive ou trabalha em Belém, Ananindeua e região metropolitana. O escritório Silva Cruz Advogados fica em Ananindeua, no Pará.</p>
    </div>
    <img src="/assets/sala-de-reuniao.webp" alt="Sala de reuniões do escritório Silva Cruz Advogados" decoding="async">
  </header>
  <section class="section blog-index" aria-labelledby="todos-artigos">
    <div class="container">
      <h2 id="todos-artigos" tabindex="-1">Todos os artigos</h2>
      <ul class="blog-grid">${artigos.map(card).join("\n")}</ul>
    </div>
  </section>`;
}

function paginaArtigo(artigo, porSlug) {
  const area = areas[artigo.area];
  const topicos = artigo.secoes.map(([nome], index) => `<li><a href="#topico-${index + 1}">${escapar(nome)}</a></li>`).join("");
  const secoes = artigo.secoes.map(([nome, texto], index) =>
    `<section aria-labelledby="topico-${index + 1}">
      <h2 id="topico-${index + 1}">${escapar(nome)}</h2>
      ${texto.trim()}
    </section>`).join("\n");
  const perguntas = artigo.perguntas.map(([pergunta, resposta]) => `<div><dt>${escapar(pergunta)}</dt><dd>${escapar(resposta)}</dd></div>`).join("\n");
  const fontes = artigo.fontes.map(([nome, url]) => `<li><a class="text-link" href="${escapar(url)}">${escapar(nome)}</a></li>`).join("\n");
  return `<article>
    <header class="container blog-article-header">
      <div>
        <p class="blog-label"><span class="line-icon icon-${area.icone}" aria-hidden="true"></span> ${area.nome}</p>
        <h1>${escapar(artigo.titulo)}</h1>
        <p class="blog-intro">${escapar(artigo.abertura)}</p>
        <p class="blog-byline">${marca} · Conteúdo informativo</p>
      </div>
      <img class="blog-article-image" src="${caminhoCapa(artigo)}"
        srcset="${caminhoCapa(artigo, true)} 640w, ${caminhoCapa(artigo)} ${larguraCapa}w"
        sizes="(max-width: 43rem) 92vw, (max-width: 90rem) 43vw, 38rem"
        width="${larguraCapa}" height="${alturaCapa}"
        alt="${escapar(artigo.imagemAlt)}" fetchpriority="high" decoding="async">
    </header>
    <div class="container blog-article-grid">
      <nav class="silver-card blog-toc" aria-label="Nesta página">
        <p class="blog-label">Neste artigo</p>
        <ul>${topicos}<li${perguntas ? "" : " hidden"}><a href="#perguntas">Perguntas frequentes</a></li><li${fontes ? "" : " hidden"}><a href="#fontes">Fontes oficiais</a></li></ul>
      </nav>
      <div class="blog-prose">
        ${secoes}
        <section aria-labelledby="perguntas"${perguntas ? "" : " hidden"}>
          <h2 id="perguntas">Perguntas frequentes</h2>
          <dl class="blog-questions">${perguntas}</dl>
        </section>
        <section aria-labelledby="fontes"${fontes ? "" : " hidden"}>
          <h2 id="fontes">Fontes oficiais</h2>
          <ul>${fontes}</ul>
        </section>
        <p class="blog-note">Este guia apresenta informações gerais. A aplicação da lei a uma situação concreta depende dos fatos e dos documentos.</p>
        <a class="text-link" href="/#servico-${artigo.area}">Atuação do escritório em ${area.nome} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>
  <section class="section blog-index" aria-labelledby="relacionados">
    <div class="container">
      <h2 id="relacionados">Continue lendo</h2>
      <ul class="blog-grid blog-related">${artigo.relacionados.filter((slug) => porSlug.has(slug)).map((slug) => card(porSlug.get(slug))).join("")}</ul>
      <a class="button button-plain" href="${caminhoLista}">Ver todos os artigos <span aria-hidden="true">→</span></a>
    </div>
  </section>`;
}

const tagManagerHead = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":new Date().getTime(),event:"gtm.js"});
var first=d.getElementsByTagName(s)[0],tag=d.createElement(s),layer=l!=="dataLayer"?"&l="+l:"";
tag.async=true;tag.src="https://www.googletagmanager.com/gtm.js?id="+i+layer;
first.parentNode.insertBefore(tag,first);})(window,document,"script","dataLayer","GTM-M7LDTKWS");</script>
<!-- End Google Tag Manager -->`;
const tagManagerBody = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-M7LDTKWS" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

function incluirTagManager(html) {
  if (html.includes(tagManagerHead)) return html;
  return html.replace("<head>", () => "<head>\n" + tagManagerHead)
    .replace(/<body\b[^>]*>/, (body) => body + "\n" + tagManagerBody);
}
export function renderizarBlog(html, origin, artigos, { previa = false } = {}) {
  const usarTagManager = !previa && origin === "https://www.silvacruzadvocacia.com.br";
  const porSlug = new Map(artigos.map((artigo) => [artigo.slug, artigo]));
  const marcadores = /<!-- inicio-carrossel-blog -->[\s\S]*?<!-- fim-carrossel-blog -->/g;
  if ([...html.matchAll(marcadores)].length !== 1) throw new Error("O index.html precisa de um bloco para o carrossel do blog.");
  if (porSlug.size !== artigos.length) throw new Error("Dois artigos têm o mesmo endereço.");

  const topo = html.match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0];
  const rodape = html.match(/<footer class="site-footer"[\s\S]*?<\/footer>/)?.[0];
  if (!topo || !rodape) throw new Error("Cabeçalho ou rodapé do site ausente.");
  const linksCompartilhados = (trecho) => trecho.replace(/(src|href)="assets\//g, '$1="/assets/').replaceAll('href="#', 'href="/#');
  const layout = {
    origin,
    topo: linksCompartilhados(topo)
      .replace(' aria-current="location"', "")
      .replace('href="/#blog"', 'href="/blog/" aria-current="true"'),
    rodape: linksCompartilhados(rodape),
  };
  const paginas = [
    {
      titulo: tituloBlog,
      tituloBusca: "Blog de advocacia em Belém e região",
      descricao: descricaoBlog,
      rota: caminhoBlog,
      corpo: paginaIndice(artigos),
    },
    ...artigos.map((artigo) => ({
      titulo: artigo.titulo,
      tituloBusca: artigo.tituloBusca,
      descricao: artigo.resumo,
      rota: caminho(artigo),
      artigo,
      corpo: paginaArtigo(artigo, porSlug),
    })),
  ];
  const guiasPorArea = new Map();
  for (const artigo of artigos) {
    if (!guiasPorArea.has(artigo.area)) guiasPorArea.set(artigo.area, artigo);
  }
  const homeComGuias = html.replace(/(<li id="servico-([a-z]+)"[^>]*>[\s\S]*?)(?:<!-- inicio-guia-area -->[\s\S]*?<!-- fim-guia-area -->)?(<\/li>)/g,
    (_item, inicioItem, area, fimItem) => {
      const guia = guiasPorArea.get(area);
      const link = guia ? `<!-- inicio-guia-area --><a class="service-guide" href="${caminho(guia)}">${escapar(guia.titulo)}</a><!-- fim-guia-area -->` : "";
      return inicioItem + link + fimItem;
    });
  const capaDoSite = homeComGuias.replace(marcadores, () => `${inicio}\n  ${artigos.length ? carrossel(artigos) : ""}\n  ${fim}`);
  return {
    html: usarTagManager ? incluirTagManager(capaDoSite) : capaDoSite,
    paginas: paginas.map((config) => {
      const conteudo = pagina({ ...config, ...layout, artigosDoBlog: artigos });
      return {
        rota: config.rota,
        imagem: config.artigo && caminhoCapa(config.artigo),
        html: usarTagManager ? incluirTagManager(conteudo) : conteudo,
      };
    }),
  };
}

export async function gerarBlog(html, origin, publicDirectory) {
  const blog = renderizarBlog(html, origin, artigos);
  await Promise.all(artigos.flatMap((artigo) => [false, true].map((miniatura) =>
    access(new URL("." + caminhoCapa(artigo, miniatura), publicDirectory)),
  )));
  await Promise.all(blog.paginas.map(async ({ rota, html }) => {
    const diretorio = new URL("." + rota, publicDirectory);
    await mkdir(diretorio, { recursive: true });
    await writeFile(new URL("index.html", diretorio), html, "utf8");
  }));
  return blog;
}

export function renderizarSitemap(origin, paginas) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    `  <url><loc>${origin}/</loc></url>`,
    ...paginas.map(({ rota, imagem }) => {
      const capa = imagem ? `<image:image><image:loc>${origin}${imagem}</image:loc></image:image>` : "";
      return `  <url><loc>${origin}${rota}</loc>${capa}</url>`;
    }),
    "</urlset>",
    "",
  ].join("\n");
}
