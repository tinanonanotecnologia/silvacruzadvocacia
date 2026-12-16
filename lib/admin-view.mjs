import { areas } from "../blog/conteudo.mjs";
import { textoDaSecao } from "./artigo-texto.mjs";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
const input = (label, name, value, type = "text", extra = "") =>
  '<label>' + label + '<input name="' + name + '" type="' + type + '" value="' + esc(value) + '" required ' + extra + '></label>';
const area = (label, name, value, required = true) =>
  '<label>' + label + '<textarea name="' + name + '" rows="4"' + (required ? " required" : "") + ">" + esc(value) + "</textarea></label>";
const form = (action, fields, label = "Salvar alterações", upload = false, preview = upload) =>
  '<form method="post" action="/admin/"' + (upload ? ' enctype="multipart/form-data"' : '') + '><input type="hidden" name="acao" value="' + action + '">' + fields +
  '<div class="admin-actions"><button class="button button-primary" type="submit">' + label + '</button>' +
  (preview ? '<button class="button button-plain" type="submit" formaction="/admin/preview/" formtarget="_blank">Prévia</button>' : "") + '</div></form>';
const section = ([title, text, required, original], i) => '<fieldset class="admin-article-section"><legend>Seção ' + (i + 1) + '</legend>' +
  input("Título da seção", "titulo-" + i, title) + area("Texto da seção", "texto-" + i, text, required) +
  '<input type="hidden" name="origem-' + i + '" value="' + esc(original) + '">' +
  '<button class="button button-plain" type="button" data-remove-section>Excluir seção</button></fieldset>';
const sections = (items) => '<div data-article-sections><input type="hidden" name="secoes" value="' + items.length + '">' +
  '<div data-section-list>' + items.map(section).join("") + '</div><template>' + section(["", "", true], 0) + '</template>' +
  '<button class="button button-plain" type="button" data-add-section>Adicionar seção</button></div>';
const pair = (key, labels, values, url) => '<fieldset class="admin-article-section"><legend>' + labels[0] + '</legend>' +
  '<label>' + labels[1] + '<input name="' + key + '-nome" value="' + esc(values[0]) + '" maxlength="220"></label>' +
  (url ? '<label>Link oficial<input type="url" name="' + key + '-valor" value="' + esc(values[1]) + '" maxlength="2048" placeholder="https://"></label>' :
    area("Resposta", key + "-valor", values[1], false)) + "</fieldset>";
const pairs = (key, title, labels, values, url = false) => '<section data-article-pairs><h3>' + title + "</h3>" +
  '<div data-pair-list>' + (values.length ? values : [["", ""]]).map((value) => pair(key, labels, value, url)).join("") + "</div>" +
  "<template>" + pair(key, labels, ["", ""], url) + '</template><button type="button" class="button button-plain" data-add-pair>' + labels[2] + "</button></section>";
const references = (a = {}) => pairs("faq", "Perguntas frequentes", ["Pergunta frequente", "Pergunta", "Adicionar pergunta"], a.perguntas ?? []) +
  pairs("fonte", "Fontes oficiais", ["Fonte oficial", "Nome da fonte", "Adicionar fonte"], a.fontes ?? [], true);
const group = (id, name, content) =>
  '<section id="' + id + '" class="admin-panel"><h2>' + name + '</h2>' + content + '</section>';
const detail = (name, content, type = "", image = "") =>
  '<details class="admin-detail ' + type + '"><summary>' + image + '<span>' + esc(name) +
  '</span></summary><div class="admin-detail-body">' + content + "</div></details>";
const navigation = (isOwner) => '<nav class="admin-nav" aria-label="Seções do painel">' +
  [["artigos", "Artigos", "M5 3h12l2 2v16H5z M8 8h8 M8 12h8 M8 16h5"],
   ["abertura", "Fotos de fundo", "M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h1"],
   ["contatos", "Contatos", "M3 5h18v14H3z M3 6l9 7 9-7"],
   ["equipe", "Equipe", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M22 21v-2a4 4 0 0 0-3-4 M17 3a4 4 0 0 1 0 8"],
   ...(isOwner ? [["administradores", "Administradores", "M12 2l8 4v6c0 5-8 10-8 10S4 17 4 12V6z M8 12l3 3 5-6"]] : []),
  ].map(([id, label, path]) => '<a href="#' + id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>' + label + "</a>").join("") + "</nav>";
const shortcut = (id, label, value) => '<a class="admin-shortcut" href="#' + id + '"><span>' + label +
  '</span><strong>' + value + '</strong><span class="admin-shortcut-arrow" aria-hidden="true">↗</span></a>';
function framedPhoto(photo, preview = false) {
  const src = photo ? ' src="' + esc(photo.src) + '"' : "";
  return '<div class="' + (preview ? 'banner-stage' : 'banner-thumb') + '"' + (photo ? '' : ' hidden') + '>' +
    '<div class="hero-frame" data-depth="0"><div class="hero-subject"><img class="hero-slide' +
    (preview ? ' banner-preview' : '') + '"' + src + ' alt="' + (preview ? 'Prévia da foto no carrossel' : '') +
    '"></div></div></div>';
}
function bannerEditor(photo, i) {
  const key = '<input type="hidden" name="id" value="' + esc(photo?.id ?? "nova") + '">';
  return detail(photo ? "Foto " + (i + 1) : "Adicionar foto",
    form("abertura", key + '<label>Nova foto<input name="foto" type="file" accept="image/jpeg,image/png,image/webp" required><small data-cover-status role="status"></small></label>' +
      framedPhoto(photo, true) +
      '<label>Descrição da nova foto (opcional)<input name="alt" maxlength="180"></label>',
      photo ? "Substituir foto" : "Publicar foto", true, false) +
    (photo ? '<form method="post" action="/admin/" data-delete-banner><input type="hidden" name="acao" value="excluir-abertura">' + key +
      '<button class="button button-plain" type="submit">Excluir foto</button></form>' : ""),
    photo ? "admin-detail--article" : "admin-detail--create",
    photo ? framedPhoto(photo) : "");
}
export function tela({ abertura, email, owner, state, artigos, retratos, token, erro, sucesso }) {
  const message = erro ? '<p role="alert">' + esc(erro) + '</p>' : sucesso ? '<p role="status">Operação concluída.</p>' : "";
  let content;
  if (token && state) {
    content = group("convite", "Aceitar convite", form("aceitar",
      '<input type="hidden" name="convite" value="' + esc(token) + '">' +
      input("Nova senha", "senha", "", "password", 'autocomplete="new-password" minlength="14" maxlength="256"'), "Criar senha"));
  } else if (!email) {
    content = state ? group("login", "Entrar no painel", form("entrar",
      input("E-mail", "email", "", "email", 'autocomplete="username" maxlength="254"') +
      input("Senha", "senha", "", "password", 'autocomplete="current-password" maxlength="256"'), "Entrar")) : "";
  } else {
    const [geral, plantao, address] = state.contatos;
    content = '<div class="admin-shortcuts" aria-label="Atalhos do painel">' + shortcut("artigos", "Artigos publicados", artigos.length) +
      shortcut("equipe", "Integrantes da equipe", state.equipe.length) + shortcut("contatos", "Canais de contato", state.contatos.length) + "</div>" +
      group("artigos", "Artigos", detail("Criar artigo", form("novo-artigo",
        input("Título", "titulo", "") + area("Resumo", "resumo", "") + area("Abertura", "abertura", "") +
        '<label>Área jurídica<select name="area" required><option value="">Selecione</option>' +
        Object.entries(areas).map(([id, value]) => '<option value="' + id + '">' + esc(value.nome) + '</option>').join("") + '</select></label>' +
        sections([["Orientações", "", true]]) + references() +
        '<label>Foto de capa (JPEG, PNG ou WebP, até 5 MB)<input name="capa" type="file" accept="image/jpeg,image/png,image/webp" required><small>A logo será aplicada automaticamente no canto inferior direito. A capa será salva em PNG.</small><small data-cover-status role="status"></small></label>' +
        input("Descrição da imagem", "imagemAlt", ""), "Publicar artigo", true), "admin-detail--create") +
        artigos.map((a) => detail(a.titulo, '<p><a href="/blog/' + esc(a.slug) + '/" target="_blank" rel="noopener noreferrer">Ver artigo publicado</a></p>' +
          form("artigo", '<input type="hidden" name="slug" value="' + esc(a.slug) + '">' +
          input("Título", "titulo", a.titulo) + area("Resumo", "resumo", a.resumo) + area("Abertura", "abertura", a.abertura) +
          '<label>Trocar foto de capa (opcional)<input name="capa" type="file" accept="image/jpeg,image/png,image/webp"><small>A nova capa será salva em PNG com a logo no canto inferior direito.</small><small data-cover-status role="status"></small></label>' +
          input("Descrição da imagem", "imagemAlt", a.imagemAlt) +
          '<p>Os textos publicados já estão preenchidos. Para restaurar o texto original de uma seção editada, deixe seu campo em branco.</p>' +
          sections(a.secoes.map(([title, html], i) => {
              const original = a.origens?.[i] ?? null;
              return [title, state.artigos[a.slug]?.textos[i] ?? textoDaSecao(html), original === null, original];
            })) + references(a),
            "Salvar artigo", true) +
          '<form method="post" action="/admin/" data-delete-article><input type="hidden" name="acao" value="excluir-artigo">' +
          '<input type="hidden" name="slug" value="' + esc(a.slug) + '"><button class="button button-plain" type="submit">Excluir artigo</button></form>', "admin-detail--article",
          '<img class="admin-cover" alt="" loading="lazy" width="96" height="54" src="' +
          (a.capa ? "/blog-capa/" + esc(a.capa) : "/assets/blog/" + esc(a.slug) + "-640.webp") + '">')).join("")) +
      group("abertura", "Fotos de fundo da página inicial",
        '<p>Envie uma foto em JPEG, PNG ou WebP. A moldura prateada é aplicada automaticamente. Confira a prévia antes de publicar. Fotos quadradas aproveitam melhor o espaço.</p>' +
        bannerEditor() + abertura.map(bannerEditor).join("")) +
      group("contatos", "Contatos públicos", '<p>Os números devem incluir o DDD. O e-mail público exibido aqui é independente do serviço de envio do formulário.</p>' +
        form("contatos", input("WhatsApp geral", "geral", geral, "tel", 'inputmode="numeric" pattern="[0-9]{11}"') +
          input("Plantão Criminal", "plantao", plantao, "tel", 'inputmode="numeric" pattern="[0-9]{11}"') + input("E-mail público", "email", address, "email"))) +
      group("equipe", "Equipe", state.equipe.map(([nome, cargo, bio], i) => detail(nome,
        form("equipe", '<input type="hidden" name="indice" value="' + i + '">' +
          input("Nome", "nome", nome) + input("Cargo", "cargo", cargo) + area("Biografia", "bio", bio) +
          '<label>Trocar foto (JPEG, PNG ou WebP)<input name="foto" type="file" accept="image/jpeg,image/png,image/webp"><small data-cover-status role="status"></small></label>' +
          (state.fotosEquipe?.[i] ? '<label class="admin-restore"><input name="restaurar-foto" type="checkbox" value="1"> Restaurar foto original</label>' : ""),
          "Salvar integrante", true, false), "admin-detail--member",
          '<img class="admin-member-photo" alt="" loading="lazy" width="56" height="56" data-member-photo src="' + esc(retratos[i]) + '">')).join(""));
    if (email === owner) content += group("administradores", "Administradores", '<p>Proprietário: ' + esc(owner) + '</p>' +
      (Object.keys(state.usuarios).length ? "<ul>" + Object.keys(state.usuarios).map((user) => "<li>" + esc(user) + "</li>").join("") + "</ul>" : "") +
      form("convidar", input("E-mail do novo administrador", "email", "", "email"), "Enviar convite"));
  }
  const dashboard = Boolean(email && !(token && state));
  const title = "<h1>Administração do site</h1>";
  const brand = '<a class="admin-brand" href="/" aria-label="Silva Cruz Advogados — site oficial"><img src="/assets/marca-horizontal.png" width="220" height="61" alt="Silva Cruz Advogados"></a>';
  return '<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow"><title>Administração | Silva Cruz Advogados</title>' +
    '<link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/moldura.css?v=1"><link rel="stylesheet" href="/assets/admin.css?v=7"><script src="/assets/admin-editor.js?v=9" defer></script></head>' +
    '<body class="admin ' + (dashboard ? "admin--dashboard" : "admin--auth") + '">' +
    (dashboard ? '<aside class="admin-sidebar">' + brand + navigation(email === owner) +
      '<div class="admin-account"><span>' + esc(email) + '</span><div><a href="/">Ver site ↗</a>' + form("sair", "", "Sair") + '</div></div></aside>' : "") +
    '<main class="admin-main">' + (dashboard ? '<header class="admin-heading">' + title + "</header>" : brand + title) +
    message + content + "</main></body></html>";
}
