import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import sharp from "sharp";
import { areas, artigos } from "../blog/conteudo.mjs";
import { renderizarBlog, renderizarSitemap } from "../blog/gerar.mjs";
import { renderizarEmailDeConvite } from "./contato-email.mjs";
import { criarCapaComMarca } from "./capa-artigo.mjs";
import { tela } from "./admin-view.mjs";
import { textoDaSecao } from "./artigo-texto.mjs";

const owner = "gestao@tinano.com.br";
const origin = new URL(process.env.SITE_ORIGIN || "https://www.silvacruzadvocacia.com.br").origin;
const directory = resolve("dist");
const file = process.env.ADMIN_DATA_DIR && resolve(process.env.ADMIN_DATA_DIR, "admin.json");
const secret = process.env.ADMIN_OWNER_PASSWORD || "";
const enabled = Boolean(file && secret.length >= 24);
const cookie = origin.startsWith("https:") ? "__Host-sc-admin" : "sc-admin";
const cookieOptions = "; Path=/; HttpOnly; SameSite=Strict" + (origin.startsWith("https:") ? "; Secure" : "");
const base = await readFile(resolve(directory, "index.html"), "utf8");
const memberCards = /(<div class="member-portrait">)(<img [^>]+>)(<\/div>\s*<div class="member-copy">\s*<h3>)(.*?)<\/h3>\s*<p class="member-role">(.*?)<\/p>\s*<p>(.*?)<\/p>/g;
const cards = [...base.matchAll(memberCards)];
const originalPortraits = cards.map((card) => "/" + card[2].match(/\bsrc="([^"]+)"/)[1]);
const portraitUrl = (fileName) => "/equipe-foto/" + fileName;
const coverLimit = 5 * 1024 * 1024;
const coverTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const coverDir = file && resolve(dirname(file), "capas");
const portraitDir = file && resolve(dirname(file), "retratos");
const bannerDir = file && resolve(dirname(file), "abertura");
const originals = [...base.matchAll(/<img class="hero-slide hero-slide--([\w-]+)" src="([^"]+)"[^>]+alt="([^"]+)"/g)]
  .map(([, id, src, alt]) => ({ id, src: "/" + src, alt }));
const banners = (data) => data.abertura ?? originals;
function bannerHtml(data) {
  return banners(data).map(({ id, src, alt }, index) => {
    const modifier = originals.some(photo => photo.id === id) ? " hero-slide--" + id : "";
    return '<img class="hero-slide' + modifier + '" src="' + esc(src) + '" alt="' + esc(alt) + '" ' +
      (index ? 'decoding="async"' : 'fetchpriority="high"') + '>';
  }).join("");
}
const defaults = { equipe: cards.map((c) => c.slice(4, 7)), contatos: ["91991617385", "91980195573", "silva.cruzadv@gmail.com"], artigos: {}, usuarios: {}, convites: {} };
let state = defaults;
if (file) {
  try { state = JSON.parse(await readFile(file, "utf8")); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
}
const esc = (value) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const sign = (value) => createHmac("sha256", secret).update(value).digest("hex");
const equal = (a, b) => timingSafeEqual(Buffer.from(digest(a), "hex"), Buffer.from(digest(b), "hex"));
function passwordHash(password, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + scryptSync(password, salt, 32).toString("hex");
}
function authenticated(request) {
  const value = request.headers.cookie?.split(/;\s*/).find((part) => part.startsWith(cookie + "="))?.slice(cookie.length + 1) || "";
  const [email, expires, mac] = value.split("~");
  if (!mac || !equal(mac, sign(email + "~" + expires)) || Number(expires) <= Date.now()) return null;
  return email === owner || Object.hasOwn(state.usuarios, email) ? email : null;
}
function articleContent(data) {
  const added = Object.entries(data.artigos).filter(([, edit]) => edit.novo).reverse().map(([slug, edit]) => ({
    slug, area: edit.area, imagemAlt: edit.imagemAlt, secoes: edit.titulos.map((titulo) => [titulo, ""]),
    perguntas: [], fontes: [], relacionados: artigos.filter((article) => article.area === edit.area).slice(0, 2).map(({ slug }) => slug),
  }));
  return [...added, ...artigos].filter(({ slug }) => !data.artigosExcluidos?.includes(slug)).map((article) => {
    const edit = data.artigos[article.slug];
    if (!edit) return { ...article, origens: article.secoes.map((_, i) => i) };
    const origens = edit.origens ?? edit.titulos.map((_, i) => !edit.novo && article.secoes[i] ? i : null);
    return { origens, ...article, perguntas: edit.perguntas ?? article.perguntas, fontes: edit.fontes ?? article.fontes, capa: edit.capa, imagemAlt: edit.imagemAlt || article.imagemAlt, titulo: edit.titulo, tituloBusca: edit.titulo, resumo: edit.resumo, abertura: edit.abertura,
      secoes: edit.titulos.map((title, i) => [title, edit.textos[i] === null ? article.secoes[origens[i]]?.[1] ?? "" :
        edit.textos[i].split(/\n\s*\n/).map((part) => "<p>" + esc(part).replace(/\n/g, "<br>") + "</p>").join("")]) };
  });
}
function render(data, { previa = false } = {}) {
  const [general, emergency, email] = data.contatos;
  const phone = "(" + general.slice(0, 2) + ") " + general.slice(2, 7) + "-" + general.slice(7);
  let index = 0;
  const home = base.replace(/<figure class="hero-photo">[\s\S]*?<\/figure>/,
    original => data.abertura ? '<figure class="hero-photo">' + bannerHtml(data) + '</figure>' : original
  ).replace(memberCards,
    (original, portraitStart, originalImage, copyStart) => {
      const fields = data.equipe[index];
      const previous = defaults.equipe[index];
      const photo = data.fotosEquipe?.[index++];
      if (!photo && fields.every((field, n) => field === previous[n])) return original;
      const [name, role, bio] = fields.map(esc);
      const image = photo ? '<img src="' + esc(portraitUrl(photo)) + '" alt="" loading="lazy" decoding="async">' : originalImage;
      return portraitStart + image + copyStart + name + '</h3><p class="member-role">' + role + "</p><p>" + bio + "</p>";
    }).replaceAll(/5591991617385|5591980195573|silva\.cruzadv@gmail\.com|\(91\) 99161-7385|\+55-91-99161-7385/g, (match) =>
      ({ "5591991617385": "55" + general, "5591980195573": "55" + emergency, "silva.cruzadv@gmail.com": email,
        "(91) 99161-7385": phone, "+55-91-99161-7385": "+55-" + general.slice(0, 2) + "-" + general.slice(2, 7) + "-" + general.slice(7) })[match]);
  const blog = renderizarBlog(home, origin, articleContent(data), { previa });
  return new Map([["/", blog.html], ["/sitemap.xml", renderizarSitemap(origin, blog.paginas)], ...blog.paginas.map(({ rota, html }) => [rota, html])]);
}
let pages = render(state);
let writes = Promise.resolve();
function save(update) {
  const operation = writes.then(async () => {
    const next = structuredClone(state);
    update(next);
    const rendered = render(next);
    await mkdir(resolve(file, ".."), { recursive: true });
    const temporary = file + ".tmp";
    await writeFile(temporary, JSON.stringify(next), { mode: 0o600 });
    await rename(temporary, file);
    state = next;
    pages = rendered;
  });
  writes = operation.catch(() => {});
  return operation;
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, { "Content-Type": "text/html; charset=utf-8", ...headers });
  response.end(body);
}
function redirect(response, location, headers = {}) {
  send(response, 303, "", { Location: location, ...headers });
}
async function body(request, multipart) {
  const parts = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > (multipart ? coverLimit + 180000 : 180000)) throw new Error("Solicitação muito grande.");
    parts.push(chunk);
  }
  const bytes = Buffer.concat(parts);
  if (multipart) return new Response(bytes, { headers: { "Content-Type": request.headers["content-type"] } }).formData();
  return new URLSearchParams(bytes.toString());
}
async function readImage(upload, processImage, outputExtension, field) {
  if (!(upload instanceof File) || !upload.size) return null;
  if (upload.size > coverLimit) throw new Error(field + " pode ter até 5 MB.");
  const bytes = Buffer.from(await upload.arrayBuffer());
  const extension = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 ? "jpg"
    : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png"
    : bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP" ? "webp" : null;
  if (!extension) throw new Error("Envie uma imagem JPEG, PNG ou WebP.");
  try {
    return { bytes: await processImage(bytes), extension: outputExtension };
  } catch {
    throw new Error("Não foi possível processar a imagem. Envie uma imagem válida de até 40 megapixels.");
  }
}

async function saveImage(directory, { bytes, extension }) {
  const name = createHash("sha256").update(bytes).digest("hex") + "." + extension;
  await mkdir(directory, { recursive: true });
  try { await writeFile(resolve(directory, name), bytes, { flag: "wx", mode: 0o600 }); }
  catch (error) { if (error.code !== "EEXIST") throw error; }
  return name;
}

const emailFormat = /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const clean = (form, key, maximum) => {
  const value = (form.get(key) || "").trim();
  if (!value || value.length > maximum || value.includes("\0")) throw new Error("Confira o preenchimento dos campos.");
  return value;
};
function pairs(form, key, previous, url = false) {
  const names = form.getAll(key + "-nome");
  const values = form.getAll(key + "-valor");
  if (!names.length && !values.length) return previous;
  if (names.length !== values.length || names.length > 16) throw new Error("Confira a lista de perguntas ou fontes.");
  return names.flatMap((raw, index) => {
    const name = typeof raw === "string" ? raw.trim() : "";
    const value = typeof values[index] === "string" ? values[index].trim() : "";
    if (!name && !value) return [];
    if (!name || !value || name.length > 220 || value.length > (url ? 2048 : 2500)) {
      throw new Error(url ? "Preencha o nome e o link de cada fonte." : "Preencha a pergunta e a resposta de cada item.");
    }
    if (!url) return [[name, value]];
    let link;
    try { link = new URL(value); } catch { throw new Error("Informe um link HTTPS válido para a fonte."); }
    if (link.protocol !== "https:" || link.username || link.password) throw new Error("Informe um link HTTPS válido para a fonte.");
    return [[name, link.href]];
  });
}

let failures = 0;
let retryAt = 0;
async function admin(request, response, url) {
  const out = (status, html) => send(response, status, html);
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Robots-Tag", "noindex, nofollow");
  response.setHeader("Referrer-Policy", "strict-origin");
  response.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self' data: blob:; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  if (!enabled) return out(503, tela({ erro: "O acesso administrativo ainda não está configurado." }));
  const email = authenticated(request);
  const token = url.searchParams.get("convite");
  const view = (details = {}) => tela({ email, owner, state, abertura: banners(state), artigos: articleContent(state), retratos: originalPortraits.map((src, i) => state.fotosEquipe?.[i] ? portraitUrl(state.fotosEquipe[i]) : src), token, ...details });
  const preview = url.pathname === "/admin/preview/";
  if (request.method === "GET" && !preview) return out(200, view({ sucesso: url.searchParams.has("salvo") }));
  if (request.method !== "POST") return out(405, "");
  const contentType = request.headers["content-type"] || "";
  const multipart = contentType.startsWith("multipart/form-data;");
  if (request.headers.origin !== origin || (!multipart && !contentType.startsWith("application/x-www-form-urlencoded"))) return out(403, view({ erro: "Solicitação recusada." }));
  if (multipart && !email) return out(401, view({ erro: "Entre novamente para continuar." }));
  try {
    const form = await body(request, multipart);
    const action = form.get("acao");
    if (preview && (!email || !["artigo", "novo-artigo"].includes(action))) return out(403, view({ erro: "Prévia não autorizada." }));
    if (action === "entrar") {
      if (Date.now() < retryAt) return out(429, view({ erro: "Aguarde um minuto antes de tentar novamente." }));
      const login = clean(form, "email", 254).toLowerCase();
      const password = clean(form, "senha", 256);
      const record = emailFormat.test(login) && Object.hasOwn(state.usuarios, login) ? state.usuarios[login] : null;
      const valid = login === owner ? equal(password, secret) :
        record ? equal(passwordHash(password, record.split(":")[0]), record) : false;
      if (!valid) {
        if (++failures >= 8) { failures = 0; retryAt = Date.now() + 60000; }
        return out(401, view({ erro: "E-mail ou senha incorretos." }));
      }
      failures = 0;
      const value = login + "~" + (Date.now() + 8 * 3600000);
      return redirect(response, "/admin/", { "Set-Cookie": cookie + "=" + value + "~" + sign(value) + cookieOptions + "; Max-Age=28800" });
    }
    if (action === "aceitar") {
      const key = digest(clean(form, "convite", 128));
      const password = clean(form, "senha", 256);
      if (password.length < 14) throw new Error("Use uma senha com pelo menos 14 caracteres.");
      await save((next) => {
        const invite = next.convites[key];
        if (!invite || invite.expires <= Date.now() || Object.hasOwn(next.usuarios, invite.email)) throw new Error("Convite inválido, expirado ou já utilizado.");
        next.usuarios[invite.email] = passwordHash(password);
        delete next.convites[key];
      });
      return redirect(response, "/admin/?salvo");
    }
    if (!email) return out(401, view({ erro: "Entre novamente para continuar." }));
    if (action === "sair") return redirect(response, "/admin/", { "Set-Cookie": cookie + "=" + cookieOptions + "; Max-Age=0" });
    if (action === "contatos") {
      const general = clean(form, "geral", 11);
      const emergency = clean(form, "plantao", 11);
      const address = clean(form, "email", 254);
      if (!/^\d{11}$/.test(general) || !/^\d{11}$/.test(emergency) || !emailFormat.test(address)) throw new Error("Informe números com DDD e um e-mail válido.");
      await save((next) => { next.contatos = [general, emergency, address]; });
    } else if (action === "abertura" || action === "excluir-abertura") {
      const id = clean(form, "id", 80);
      let photo;
      if (action === "abertura") {
        const upload = await readImage(form.get("foto"), bytes => sharp(bytes, { limitInputPixels: 40_000_000 })
          .autoOrient().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 92 }).toBuffer(), "webp", "A foto");
        if (!upload) throw new Error("Selecione uma foto.");
        const name = await saveImage(bannerDir, upload);
        photo = { id: name, src: "/abertura-foto/" + name, alt: String(form.get("alt") || "").trim().slice(0, 180) };
      }
      await save(next => {
        const list = next.abertura ??= structuredClone(originals);
        const index = list.findIndex(item => item.id === id);
        if (index < 0 && !(photo && id === "nova")) throw new Error("Foto já alterada. Atualize o painel.");
        if (photo && list.some((item, i) => item.id === photo.id && i !== index)) throw new Error("Essa foto já está na abertura.");
        if (!photo) list.splice(index, 1);
        else if (index < 0) list.push(photo);
        else list[index] = photo;
      });
      return redirect(response, "/admin/?salvo#abertura");
    } else if (action === "equipe") {
      const index = Number(form.get("indice"));
      if (!Number.isInteger(index) || !state.equipe[index]) throw new Error("Integrante inválido.");
      const fields = [clean(form, "nome", 100), clean(form, "cargo", 160), clean(form, "bio", 2000)];
      const upload = await readImage(form.get("foto"), (bytes) => sharp(bytes, { limitInputPixels: 40_000_000 })
        .autoOrient().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer(), "webp", "A foto");
      const restore = form.get("restaurar-foto") === "1";
      if (upload && restore) throw new Error("Escolha uma nova foto ou restaure a original.");
      const photo = upload && await saveImage(portraitDir, upload);
      await save((next) => {
        next.equipe[index] = fields;
        if (photo) (next.fotosEquipe ??= {})[index] = photo;
        if (restore && next.fotosEquipe) delete next.fotosEquipe[index];
      });
      return redirect(response, "/admin/?salvo#equipe");
    } else if (action === "excluir-artigo") {
      const slug = form.get("slug");
      await save((next) => {
        if (!articleContent(next).some((article) => article.slug === slug)) throw new Error("Artigo inválido ou já excluído.");
        (next.artigosExcluidos ??= []).push(slug);
        delete next.artigos[slug];
      });
      return redirect(response, "/admin/?salvo#artigos");
    } else if (action === "artigo" || action === "novo-artigo") {
      const novo = action === "novo-artigo";
      const titulo = clean(form, "titulo", 160);
      const slug = novo ? titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : form.get("slug");
      const article = articleContent(state).find((item) => item.slug === slug);
      if (novo ? !slug || article : !article) throw new Error(novo ? "O título precisa gerar um endereço único." : "Artigo inválido.");
      const area = novo ? form.get("area") : article.area;
      if (!Object.hasOwn(areas, area)) throw new Error("Selecione a área jurídica do artigo.");
      const resumo = clean(form, "resumo", 350);
      const abertura = clean(form, "abertura", 1500);
      const original = artigos.find((item) => item.slug === slug);
      const count = Number(form.get("secoes") || (novo ? 1 : article.secoes.length));
      if (!Number.isInteger(count) || count < 1 || count > 16) throw new Error("O artigo deve ter de 1 a 16 seções.");
      const indices = Array.from({ length: count }, (_, i) => i);
      const origens = indices.map((i) => {
        const value = form.get("origem-" + i);
        if (value === null) return article?.origens[i] ?? null;
        if (value === "") return null;
        const index = Number(value);
        if (!/^\d+$/.test(value) || !original?.secoes[index]) throw new Error("Seção original inválida.");
        return index;
      });
      const titulos = indices.map((i) => clean(form, "titulo-" + i, 160));
      const textos = indices.map((i) => {
        const value = (form.get("texto-" + i) || "").trim();
        if (value.length > 9000) throw new Error("Reduza o tamanho da seção.");
        const originalHtml = original?.secoes[origens[i]]?.[1];
        const normalized = value.replace(/\r\n/g, "\n");
        if (!normalized && !originalHtml) throw new Error("Preencha o texto de todas as novas seções.");
        return !normalized || (originalHtml && normalized === textoDaSecao(originalHtml)) ? null : normalized;
      });
      const existing = state.artigos[slug];
      const imagemAlt = clean(form, "imagemAlt", 220);
      if ((novo || existing?.novo) && textos.some((text) => !text)) throw new Error("Preencha o texto do artigo.");
      const perguntas = pairs(form, "faq", article?.perguntas ?? []);
      const fontes = pairs(form, "fonte", article?.fontes ?? [], true);
      const upload = await readImage(form.get("capa"), criarCapaComMarca, "png", "A capa");
      if (novo && !upload) throw new Error("Adicione a foto de capa.");
      if (preview) {
        const draft = structuredClone(state);
        draft.artigos[slug] = { novo: novo || Boolean(existing?.novo), area, titulo, resumo, abertura, titulos, textos, origens, perguntas, fontes,
          capa: upload ? "previa." + upload.extension : existing?.capa, imagemAlt };
        let html = render(draft, { previa: true }).get("/blog/" + slug + "/");
        if (upload) html = html.replaceAll("/blog-capa/previa." + upload.extension,
          "data:" + coverTypes[upload.extension] + ";base64," + upload.bytes.toString("base64"));
        return out(200, html);
      }
      const capa = upload ? await saveImage(coverDir, upload) : existing?.capa;
      await save((next) => {
        if (next.artigosExcluidos?.includes(slug)) throw new Error("O endereço pertence a um artigo excluído.");
        if (novo && Object.hasOwn(next.artigos, slug)) throw new Error("Já existe um artigo com esse título.");
        next.artigos[slug] = { novo: novo || Boolean(existing?.novo), area, titulo, resumo, abertura, titulos, textos, origens, perguntas, fontes, capa, imagemAlt };
      });
    } else if (action === "convidar" && email === owner) {
      const address = clean(form, "email", 254).toLowerCase();
      if (!emailFormat.test(address) || address === owner || Object.hasOwn(state.usuarios, address)) throw new Error("Informe um e-mail de um novo administrador.");
      const smtpPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
      if (!smtpPassword) throw new Error("O serviço de envio de convites ainda não está configurado.");
      const raw = randomBytes(32).toString("hex");
      const key = digest(raw);
      await save((next) => {
        for (const [id, invite] of Object.entries(next.convites)) if (invite.expires <= Date.now() || invite.email === address) delete next.convites[id];
        next.convites[key] = { email: address, expires: Date.now() + 24 * 3600000 };
      });
      const conviteUrl = origin + "/admin/?convite=" + raw;
      try {
        await nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 6000, socketTimeout: 9000,
          auth: { user: defaults.contatos[2], pass: smtpPassword } }).sendMail({
          from: defaults.contatos[2], to: address, subject: "Convite para administrar o site Silva Cruz",
          text: "Para criar sua senha e aceitar o convite, abra o link de uso único nas próximas 24 horas:\n" + conviteUrl,
          html: renderizarEmailDeConvite(conviteUrl),
        });
      } catch {
        await save((next) => { delete next.convites[key]; });
        throw new Error("O e-mail de convite não foi enviado. Confira a configuração de envio.");
      }
    } else return out(403, view({ erro: "Ação não autorizada." }));
    return redirect(response, "/admin/?salvo");
  } catch (error) {
    return out(400, view({ erro: error.code ? "Não foi possível salvar. Tente novamente." : error.message }));
  }
}

export async function painel(request, response, next) {
  const url = new URL(request.originalUrl, origin);
  const route = url.pathname;
  if (route === "/admin") return redirect(response, "/admin/");
  if (route === "/admin/" || route === "/admin/preview/") return await admin(request, response, url);
  const image = route.match(/^\/(blog-capa|equipe-foto|abertura-foto)\/([a-f0-9]{64}\.(jpg|png|webp))$/);
  if (image && ["GET", "HEAD"].includes(request.method)) {
    const [, kind, name, extension] = image;
    const isPortrait = kind === "equipe-foto";
    const directory = kind === "abertura-foto" ? bannerDir : isPortrait ? portraitDir : coverDir;
    const published = kind === "abertura-foto" ? banners(state).some(item => item.id === name) : isPortrait ? Object.values(state.fotosEquipe ?? {}).includes(name) :
      Object.values(state.artigos).some((article) => article.capa === name);
    if (!directory || !published) return send(response, 404, "Imagem não encontrada.");
    try {
      const bytes = await readFile(resolve(directory, name));
      return send(response, 200, request.method === "HEAD" ? "" : bytes, { "Content-Type": coverTypes[extension], "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=86400" });
    } catch (error) { if (error.code !== "ENOENT") throw error; return send(response, 404, "Imagem não encontrada."); }
  }
  if (state !== defaults && ["GET", "HEAD"].includes(request.method)) {
    const slug = route.match(/^\/blog\/([a-z0-9-]+)(?:\/index\.html|\/)?$/)?.[1];
    if (slug && state.artigosExcluidos?.includes(slug)) {
      if (request.accepts("html")) return redirect(response, "/", { "Cache-Control": "no-store" });
      return send(response, 404, request.method === "HEAD" ? "" : "Artigo não encontrado.", { "Cache-Control": "no-cache" });
    }
    if (!route.endsWith("/") && pages.has(route + "/")) return redirect(response, route + "/");
    if (pages.has(route)) {
      return send(response, 200, request.method === "HEAD" ? "" : pages.get(route), { "Cache-Control": "no-cache", ...(route === "/sitemap.xml" ? { "Content-Type": "application/xml; charset=utf-8" } : {}) });
    }
  }
  next();
}
