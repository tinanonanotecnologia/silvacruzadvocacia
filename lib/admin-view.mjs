import { areas } from "../blog/conteudo.mjs";
import { textoDaSecao } from "./artigo-texto.mjs";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
const input = (label, name, value, type = "text", extra = "") =>
  '<label>' + label + '<input name="' + name + '" type="' + type + '" value="' + esc(value) + '" required ' + extra + '></label>';
const area = (label, name, value, required = true) =>
  '<label>' + label + '<textarea name="' + name + '" rows="4"' + (required ? " required" : "") + ">" + esc(value) + "</textarea></label>";
const form = (action, fields, label = "Salvar alterações", upload = false) =>
  '<form method="post" action="/admin/"' + (upload ? ' enctype="multipart/form-data"' : '') + '><input type="hidden" name="acao" value="' + action + '">' + fields +
  '<div class="admin-actions"><button class="button button-primary" type="submit">' + label + '</button>' +
  (upload ? '<button class="button button-plain" type="submit" formaction="/admin/preview/" formtarget="_blank">Prévia</button>' : "") + '</div></form>';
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
  '<section id="' + id + '" class="silver-card admin-panel"><h2>' + name + '</h2>' + content + '</section>';
const detail = (name, content) => "<details><summary>" + esc(name) + "</summary>" + content + "</details>";
export function tela({ email, owner, state, artigos, token, erro, sucesso }) {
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
    content = '<nav aria-label="Seções do painel"><a href="#contatos">Contatos</a><a href="#equipe">Equipe</a><a href="#artigos">Artigos</a>' +
      (email === owner ? '<a href="#administradores">Administradores</a>' : "") + "</nav>" +
      group("contatos", "Contatos públicos", '<p>Os números devem incluir o DDD. O e-mail público exibido aqui é independente do serviço de envio do formulário.</p>' +
        form("contatos", input("WhatsApp geral", "geral", geral, "tel", 'inputmode="numeric" pattern="[0-9]{11}"') +
          input("Plantão Criminal", "plantao", plantao, "tel", 'inputmode="numeric" pattern="[0-9]{11}"') + input("E-mail público", "email", address, "email"))) +
      group("equipe", "Equipe", state.equipe.map(([nome, cargo, bio], i) => detail(nome,
        form("equipe", '<input type="hidden" name="indice" value="' + i + '">' +
          input("Nome", "nome", nome) + input("Cargo", "cargo", cargo) + area("Biografia", "bio", bio)))).join("")) +
      group("artigos", "Artigos", detail("Criar artigo", form("novo-artigo",
        input("Título", "titulo", "") + area("Resumo", "resumo", "") + area("Abertura", "abertura", "") +
        '<label>Área jurídica<select name="area" required><option value="">Selecione</option>' +
        Object.entries(areas).map(([id, value]) => '<option value="' + id + '">' + esc(value.nome) + '</option>').join("") + '</select></label>' +
        sections([["Orientações", "", true]]) + references() +
        '<label>Foto de capa (JPEG, PNG ou WebP, até 5 MB)<input name="capa" type="file" accept="image/jpeg,image/png,image/webp" required><small>A logo será aplicada automaticamente no canto inferior direito. A capa será salva em PNG.</small><small data-cover-status role="status"></small></label>' +
        input("Descrição da imagem", "imagemAlt", ""), "Publicar artigo", true)) +
        artigos.map((a) => detail(a.titulo, '<p><a href="/blog/' + esc(a.slug) + '/" target="_blank" rel="noopener noreferrer">Ver artigo publicado</a></p>' +
          '<img class="admin-cover" alt="' + esc(a.imagemAlt) + '" src="' +
          (a.capa ? "/blog-capa/" + esc(a.capa) : "/assets/blog/" + esc(a.slug) + "-640.webp") + '">' +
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
          '<input type="hidden" name="slug" value="' + esc(a.slug) + '"><button class="button button-plain" type="submit">Excluir artigo</button></form>')).join(""));
    if (email === owner) content += group("administradores", "Administradores", '<p>Proprietário: ' + esc(owner) + '</p>' +
      (Object.keys(state.usuarios).length ? "<ul>" + Object.keys(state.usuarios).map((user) => "<li>" + esc(user) + "</li>").join("") + "</ul>" : "") +
      form("convidar", input("E-mail do novo administrador", "email", "", "email"), "Enviar convite"));
  }
  return '<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow"><title>Administração | Silva Cruz Advogados</title>' +
    '<link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/admin.css?v=3"><script src="/assets/admin-editor.js?v=6" defer></script></head><body class="admin">' +
    '<header class="admin-header"><a href="/"><img src="/assets/marca-horizontal.png" width="220" height="61" alt="Silva Cruz Advogados"></a>' +
    (email ? form("sair", "", "Sair") : "") + '</header><main class="admin-main' + (!email && !(token && state) ? " admin-main--login" : "") + '"><h1>Administração do site</h1>' + message + content + '</main></body></html>';
}
