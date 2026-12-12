const logo = "https://www.silvacruzadvocacia.com.br/assets/marca-horizontal.png";
const entidades = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escaparHtml(texto) {
  return texto.replace(/[&<>"']/g, (caractere) => entidades[caractere]);
}

function botaoEmail(link, rotulo) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:19px;">
                <tr>
                  <td align="center" bgcolor="#c3c7cc" style="background-color:#c3c7cc;background-image:linear-gradient(155deg,#f3f4f6,#b4bac2);border-radius:6px;">
                    <a href="${link}" style="display:inline-block;padding:12px 18px;border:1px solid #e1e4e8;border-radius:6px;color:#111315;font-size:14px;font-weight:bold;line-height:20px;text-decoration:none;">${rotulo}</a>
                  </td>
                </tr>
              </table>`;
}

function renderizarEmail({ titulo, introducao, conteudo, rodape }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <title>${titulo} | Silva Cruz Advogados</title>
  <style>
    @media screen and (max-width: 480px) {
      .margem-externa { padding: 12px 8px !important; }
      .recuo { padding-left: 20px !important; padding-right: 20px !important; }
      .titulo { font-size: 30px !important; line-height: 36px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#0b0d10;color:#f3f4f6;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0d10" style="background-color:#0b0d10;">
    <tr>
      <td align="center" class="margem-externa" style="padding:32px 12px;">
        <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#15171b" style="width:100%;table-layout:fixed;max-width:620px;border:1px solid #41464e;border-radius:16px;background-color:#15171b;">
          <tr>
            <td height="3" bgcolor="#c3c7cc" style="background-color:#c3c7cc;background-image:linear-gradient(90deg,#5d646d,#f3f4f6,#5d646d);border-radius:15px 15px 0 0;font-size:0;line-height:3px;">&nbsp;</td>
          </tr>
          <tr>
            <td class="recuo" bgcolor="#111315" style="padding:23px 32px 22px;background-color:#111315;border-bottom:1px solid #373b42;">
              <img src="${logo}" width="204" alt="Silva Cruz Advogados" style="display:block;width:204px;max-width:100%;height:auto;border:0;color:#f3f4f6;font-family:Georgia,serif;font-size:18px;line-height:24px;">
            </td>
          </tr>
          <tr>
            <td class="recuo" style="padding:25px 32px 0;">
              <h1 class="titulo" style="margin:0;color:#f3f4f6;font-family:Georgia,Times New Roman,serif;font-size:38px;font-weight:normal;line-height:46px;">${titulo}</h1>
              <p style="margin:8px 0 22px;color:#c3c7cc;font-size:15px;line-height:23px;">${introducao}</p>
              ${conteudo}
          <tr>
            <td class="recuo" style="padding:13px 32px 15px;border-top:1px solid #373b42;color:#c3c7cc;font-size:12px;line-height:18px;">${rodape}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}


export function renderizarEmailDeContato({ nome, email, telefone, area, mensagem }) {
  const endereco = encodeURIComponent(email).replace(/%40/gi, "@");
  const assunto = encodeURIComponent("Re: Novo contato pelo site · " + area);
  const resposta = escaparHtml(`mailto:${endereco}?subject=${assunto}`);
  const corpo = escaparHtml(mensagem).replace(/\r\n|\r|\n/g, "<br>");

  return renderizarEmail({
    titulo: "Novo contato pelo site",
    introducao: "Você recebeu uma mensagem pelo formulário de contato do escritório.",
    conteudo: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1e23" style="width:100%;table-layout:fixed;border:1px solid #525861;border-radius:10px;background-color:#1b1e23;">
                <tr>
                  <td style="padding:13px 16px 12px;border-bottom:1px solid #393e46;">
                    <p style="margin:0 0 4px;color:#c3c7cc;font-size:11px;font-weight:bold;line-height:16px;letter-spacing:1.4px;text-transform:uppercase;">Área de interesse</p>
                    <p style="margin:0;color:#f3f4f6;font-family:Georgia,Times New Roman,serif;font-size:21px;line-height:27px;">${escaparHtml(area)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:13px 16px 14px;font-size:14px;line-height:23px;word-wrap:break-word;overflow-wrap:break-word;">
                    <p style="margin:0 0 5px;color:#f3f4f6;"><strong style="color:#c3c7cc;">Nome</strong>&nbsp; ${escaparHtml(nome)}</p>
                    <p style="margin:0 0 5px;color:#f3f4f6;"><strong style="color:#c3c7cc;">E-mail</strong>&nbsp; <a href="${resposta}" style="color:#f3f4f6;text-decoration:underline;">${escaparHtml(email)}</a></p>
                    <p style="margin:0;color:#f3f4f6;"><strong style="color:#c3c7cc;">WhatsApp</strong>&nbsp; ${telefone ? escaparHtml(telefone) : "Não informado"}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="recuo" style="padding:22px 32px 23px;">
              <h2 style="margin:0 0 9px;color:#f3f4f6;font-family:Georgia,Times New Roman,serif;font-size:23px;font-weight:normal;line-height:29px;">Mensagem</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#111315" style="width:100%;table-layout:fixed;border:1px solid #383d45;border-left:3px solid #a1a8b1;border-radius:8px;background-color:#111315;">
                <tr>
                  <td style="padding:13px 15px;color:#f3f4f6;font-size:15px;line-height:24px;word-wrap:break-word;overflow-wrap:break-word;">${corpo}</td>
                </tr>
              </table>
              ${botaoEmail(resposta, "Responder por e-mail")}
            </td>
          </tr>`,
    rodape: "Notificação automática do formulário de contato.",
  });
}

export function renderizarEmailDeConvite(url) {
  const link = escaparHtml(url);
  return renderizarEmail({
    titulo: "Convite para administrar o site",
    introducao: "Você recebeu um convite para administrar o site da Silva Cruz Advogados.",
    conteudo: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1e23" style="width:100%;border:1px solid #525861;border-radius:10px;background-color:#1b1e23;">
                <tr>
                  <td style="padding:16px;color:#f3f4f6;font-size:15px;line-height:24px;">
                    Use o botão abaixo para aceitar o convite e criar sua senha. O link é de uso único e expira em 24 horas.
                  </td>
                </tr>
              </table>
              ${botaoEmail(link, "Aceitar convite")}
              <p style="margin:16px 0 0;color:#c3c7cc;font-size:13px;line-height:20px;">Se o botão não funcionar, <a href="${link}" style="color:#f3f4f6;text-decoration:underline;">abra o link do convite</a>.</p>
            </td>
          </tr>
          <tr><td height="23" style="font-size:0;line-height:23px;">&nbsp;</td></tr>`,
    rodape: "Convite automático do painel administrativo da Silva Cruz Advogados.",
  });
}
