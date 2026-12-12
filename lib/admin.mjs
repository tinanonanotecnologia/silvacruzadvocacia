import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import { artigos } from "../blog/conteudo.mjs";
import { renderizarBlog } from "../blog/gerar.mjs";
import { tela } from "./admin-view.mjs";

const owner = "gestao@tinano.com.br";
const origin = new URL(process.env.SITE_ORIGIN || "https://www.silvacruzadvocacia.com.br").origin;
const directory = resolve("dist");
const file = process.env.ADMIN_DATA_DIR && resolve(process.env.ADMIN_DATA_DIR, "admin.json");
const secret = process.env.ADMIN_OWNER_PASSWORD || "";
const enabled = Boolean(file && secret.length >= 24);
const cookie = origin.startsWith("https:") ? "__Host-sc-admin" : "sc-admin";
const cookieOptions = "; Path=/; HttpOnly; SameSite=Strict" + (origin.startsWith("https:") ? "; Secure" : "");
const base = await readFile(resolve(directory, "index.html"), "utf8");
const cards = [...base.matchAll(/(<div class="member-copy">\s*<h3>)(.*?)<\/h3>\s*<p class="member-role">(.*?)<\/p>\s*<p>(.*?)<\/p>/g)];
const defaults = { equipe: cards.map((c) => c.slice(2, 5)), contatos: ["91991617385", "91980195573", "silva.cruzadv@gmail.com"], artigos: {}, usuarios: {}, convites: {} };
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
  return artigos.map((article) => {
    const edit = data.artigos[article.slug];
    if (!edit) return article;
    return { ...article, titulo: edit.titulo, tituloBusca: edit.titulo, resumo: edit.resumo, abertura: edit.abertura,
      secoes: article.secoes.map(([title, html], i) => [edit.titulos[i], edit.textos[i] === null ? html :
        edit.textos[i].split(/\n\s*\n/).map((part) => "<p>" + esc(part).replace(/\n/g, "<br>") + "</p>").join("")]) };
  });
}
function render(data) {
  const [general, emergency, email] = data.contatos;
  const phone = "(" + general.slice(0, 2) + ") " + general.slice(2, 7) + "-" + general.slice(7);
  let index = 0;
  const home = base.replace(/(<div class="member-copy">\s*<h3>)(.*?)<\/h3>\s*<p class="member-role">(.*?)<\/p>\s*<p>(.*?)<\/p>/g,
    (original, start) => {
      const fields = data.equipe[index];
      const previous = defaults.equipe[index++];
      if (fields.every((field, n) => field === previous[n])) return original;
      const [name, role, bio] = fields.map(esc);
      return start + name + '</h3><p class="member-role">' + role + "</p><p>" + bio + "</p>";
    }).replaceAll(/5591991617385|5591980195573|silva\.cruzadv@gmail\.com|\(91\) 99161-7385|\+55-91-99161-7385/g, (match) =>
      ({ "5591991617385": "55" + general, "5591980195573": "55" + emergency, "silva.cruzadv@gmail.com": email,
        "(91) 99161-7385": phone, "+55-91-99161-7385": "+55-" + general.slice(0, 2) + "-" + general.slice(2, 7) + "-" + general.slice(7) })[match]);
  const blog = renderizarBlog(home, origin, articleContent(data));
  return new Map([["/", blog.html], ...blog.paginas.map(({ rota, html }) => [rota, html])]);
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
async function body(request) {
  const parts = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 180000) throw new Error("Solicitação muito grande.");
    parts.push(chunk);
  }
  return new URLSearchParams(Buffer.concat(parts).toString());
}
const emailFormat = /^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const clean = (form, key, maximum) => {
  const value = (form.get(key) || "").trim();
  if (!value || value.length > maximum || value.includes("\0")) throw new Error("Confira o preenchimento dos campos.");
  return value;
};
let failures = 0;
let retryAt = 0;
async function admin(request, response, url) {
  const out = (status, html) => send(response, status, html);
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Robots-Tag", "noindex, nofollow");
  response.setHeader("Referrer-Policy", "strict-origin");
  response.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  if (!enabled) return out(503, tela({ erro: "O acesso administrativo ainda não está configurado." }));
  const email = authenticated(request);
  const token = url.searchParams.get("convite");
  const view = (details = {}) => tela({ email, owner, state, artigos: articleContent(state), token, ...details });
  if (request.method === "GET") return out(200, view({ sucesso: url.searchParams.has("salvo") }));
  if (request.method !== "POST") return out(405, "");
  if (request.headers.origin !== origin || !request.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) return out(403, view({ erro: "Solicitação recusada." }));
  const form = await body(request);
  try {
    const action = form.get("acao");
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
    } else if (action === "equipe") {
      const index = Number(form.get("indice"));
      if (!Number.isInteger(index) || !state.equipe[index]) throw new Error("Integrante inválido.");
      const fields = [clean(form, "nome", 100), clean(form, "cargo", 160), clean(form, "bio", 2000)];
      await save((next) => { next.equipe[index] = fields; });
    } else if (action === "artigo") {
      const article = artigos.find(({ slug }) => slug === form.get("slug"));
      if (!article) throw new Error("Artigo inválido.");
      const titulo = clean(form, "titulo", 160);
      const resumo = clean(form, "resumo", 350);
      const abertura = clean(form, "abertura", 1500);
      const titulos = article.secoes.map((_, i) => clean(form, "titulo-" + i, 160));
      const textos = article.secoes.map((_, i) => {
        const value = (form.get("texto-" + i) || "").trim();
        if (value.length > 9000) throw new Error("Reduza o tamanho da seção.");
        return value || null;
      });
      await save((next) => { next.artigos[article.slug] = { titulo, resumo, abertura, titulos, textos }; });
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
      try {
        await nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 6000, socketTimeout: 9000,
          auth: { user: defaults.contatos[2], pass: smtpPassword } }).sendMail({
          from: defaults.contatos[2], to: address, subject: "Convite para administrar o site Silva Cruz",
          text: "Para criar sua senha e aceitar o convite, abra o link de uso único nas próximas 24 horas:\n" + origin + "/admin/?convite=" + raw,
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
  if (route === "/admin/") return await admin(request, response, url);
  if (state !== defaults && ["GET", "HEAD"].includes(request.method)) {
    if (!route.endsWith("/") && pages.has(route + "/")) return redirect(response, route + "/");
    if (pages.has(route)) {
      return send(response, 200, request.method === "HEAD" ? "" : pages.get(route), { "Cache-Control": "no-cache" });
    }
  }
  next();
}
