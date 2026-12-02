import { mkdir, writeFile } from "node:fs/promises";
import { areas, artigos } from "./conteudo.mjs";

const inicio = "<!-- inicio-carrossel-blog -->";
const fim = "<!-- fim-carrossel-blog -->";
const marca = "Silva Cruz Advogados";
const caminhoBlog = "/blog/";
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

function card(artigo) {
  const area = areas[artigo.area];
  return `<li class="silver-card blog-card">
    <a href="${caminho(artigo)}">
      <span class="blog-card-top"><span class="line-icon icon-${area.icone}" aria-hidden="true"></span><span class="blog-label">${area.nome}</span></span>
      <h3>${escapar(artigo.titulo)}</h3>
      <p>${escapar(artigo.resumo)}</p>
      <span class="blog-card-link" aria-hidden="true">Ler artigo <span>↗</span></span>
    </a>
  </li>`;
}

function carrossel() {
  return `<section class="section blog-section" id="blog" aria-labelledby="titulo-blog" tabindex="-1">
    <div class="container">
      <div class="blog-heading">
        <div>
          <p class="blog-label">Silva Cruz Advogados</p>
          <h2 id="titulo-blog">Blog jurídico</h2>
          <p>Direitos, prazos e documentos em guias para quem vive ou trabalha em Belém, Ananindeua e região.</p>
        </div>
        <a class="button button-plain" href="${caminhoBlog}">Ver todos os artigos <span aria-hidden="true">→</span></a>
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

function pagina({ origin, titulo, tituloBusca, descricao, rota, artigo, corpo, topo, rodape }) {
  const url = origin + rota;
  const imagem = origin + "/assets/compartilhamento.jpg";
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
        image: [imagem],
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
        blogPost: artigos.map((item) => ({ "@type": "BlogPosting", headline: item.titulo, url: origin + caminho(item) })),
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
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${artigo ? "article" : "website"}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="${marca}">
  <meta property="og:title" content="${escapar(titulo)}">
  <meta property="og:description" content="${escapar(descricao)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${imagem}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Fachada do escritório Silva Cruz Advogados em Ananindeua">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/logo-original.webp" type="image/webp">
  <link rel="stylesheet" href="/assets/site.css?v=7">
  <link rel="stylesheet" href="/assets/blog.css?v=1">
  <script src="/assets/site.js?v=4" defer></script>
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

function paginaIndice() {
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
      <h2 id="todos-artigos">Todos os artigos</h2>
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
  const fontes = artigo.fontes.map(([nome, url]) => `<li><a class="text-link" href="${url}">${escapar(nome)}</a></li>`).join("\n");
  return `<article>
    <header class="container blog-article-header">
      <p class="blog-label"><span class="line-icon icon-${area.icone}" aria-hidden="true"></span> ${area.nome}</p>
      <h1>${escapar(artigo.titulo)}</h1>
      <p class="blog-intro">${escapar(artigo.abertura)}</p>
      <p class="blog-byline">${marca} · Conteúdo informativo</p>
    </header>
    <div class="container blog-article-grid">
      <nav class="silver-card blog-toc" aria-label="Nesta página">
        <p class="blog-label">Neste artigo</p>
        <ul>${topicos}<li><a href="#perguntas">Perguntas frequentes</a></li><li><a href="#fontes">Fontes oficiais</a></li></ul>
      </nav>
      <div class="blog-prose">
        ${secoes}
        <section aria-labelledby="perguntas">
          <h2 id="perguntas">Perguntas frequentes</h2>
          <dl class="blog-questions">${perguntas}</dl>
        </section>
        <section aria-labelledby="fontes">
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
      <ul class="blog-grid blog-related">${artigo.relacionados.map((slug) => card(porSlug.get(slug))).join("")}</ul>
      <a class="button button-plain" href="${caminhoBlog}">Ver todos os artigos <span aria-hidden="true">→</span></a>
    </div>
  </section>`;
}

export async function gerarBlog(html, origin, publicDirectory) {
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
      corpo: paginaIndice(),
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
  await Promise.all(paginas.map(async (config) => {
    const diretorio = new URL("." + config.rota, publicDirectory);
    await mkdir(diretorio, { recursive: true });
    await writeFile(new URL("index.html", diretorio), pagina({ ...config, ...layout }), "utf8");
  }));

  return {
    html: html.replace(marcadores, () => `${inicio}\n  ${carrossel()}\n  ${fim}`),
    rotas: paginas.map(({ rota }) => rota),
  };
}
