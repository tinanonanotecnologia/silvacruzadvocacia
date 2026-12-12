const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[c]);
const input = (label, name, value, type = "text", extra = "") =>
  '<label>' + label + '<input name="' + name + '" type="' + type + '" value="' + esc(value) + '" required ' + extra + '></label>';
const area = (label, name, value, required = true) =>
  '<label>' + label + '<textarea name="' + name + '" rows="4"' + (required ? " required" : "") + ">" + esc(value) + "</textarea></label>";
const form = (action, fields, label = "Salvar alterações") =>
  '<form method="post" action="/admin/"><input type="hidden" name="acao" value="' + action + '">' + fields +
  '<button class="button button-primary" type="submit">' + label + '</button></form>';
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
      group("artigos", "Artigos existentes", '<p>Altere os textos mantendo o endereço, a capa e as fontes. Para usar o texto original de uma seção, deixe seu campo de texto em branco.</p>' +
        artigos.map((a) => detail(a.titulo, form("artigo", '<input type="hidden" name="slug" value="' + esc(a.slug) + '">' +
          input("Título", "titulo", a.titulo) + area("Resumo", "resumo", a.resumo) + area("Abertura", "abertura", a.abertura) +
          a.secoes.map(([title], i) => input("Título da seção " + (i + 1), "titulo-" + i, title) +
            area("Novo texto da seção " + (i + 1), "texto-" + i, state.artigos[a.slug]?.textos[i], false)).join("")))).join(""));
    if (email === owner) content += group("administradores", "Administradores", '<p>Proprietário: ' + esc(owner) + '</p>' +
      (Object.keys(state.usuarios).length ? "<ul>" + Object.keys(state.usuarios).map((user) => "<li>" + esc(user) + "</li>").join("") + "</ul>" : "") +
      form("convidar", input("E-mail do novo administrador", "email", "", "email"), "Enviar convite"));
  }
  return '<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="robots" content="noindex,nofollow"><title>Administração | Silva Cruz Advogados</title>' +
    '<link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/admin.css"></head><body class="admin">' +
    '<header class="admin-header"><a href="/"><img src="/assets/marca-horizontal.png" width="220" height="61" alt="Silva Cruz Advogados"></a>' +
    (email ? form("sair", "", "Sair") : "") + '</header><main class="admin-main"><h1>Administração do site</h1>' + message + content + '</main></body></html>';
}
