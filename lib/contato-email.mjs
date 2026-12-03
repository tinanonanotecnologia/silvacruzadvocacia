const logo = "https://www.silvacruzadvocacia.com.br/assets/marca-horizontal.png";
const entidades = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escaparHtml(texto) {
  return texto.replace(/[&<>"']/g, (caractere) => entidades[caractere]);
}

export function renderizarEmailDeContato({ nome, email, telefone, area, mensagem }) {
  const endereco = encodeURIComponent(email).replace(/%40/gi, "@");
  const assunto = encodeURIComponent("Re: Novo contato pelo site · " + area);
  const resposta = escaparHtml(`mailto:${endereco}?subject=${assunto}`);
  const corpo = escaparHtml(mensagem).replace(/\r\n|\r|\n/g, "<br>");

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light only">
  <title>Novo contato pelo site | Silva Cruz Advogados</title>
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
              <h1 class="titulo" style="margin:0;color:#f3f4f6;font-family:Georgia,Times New Roman,serif;font-size:38px;font-weight:normal;line-height:46px;">Novo contato pelo site</h1>
              <p style="margin:8px 0 22px;color:#c3c7cc;font-size:15px;line-height:23px;">Você recebeu uma mensagem pelo formulário de contato do escritório.</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1b1e23" style="width:100%;table-layout:fixed;border:1px solid #525861;border-radius:10px;background-color:#1b1e23;">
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
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:19px;">
                <tr>
                  <td align="center" bgcolor="#c3c7cc" style="background-color:#c3c7cc;background-image:linear-gradient(155deg,#f3f4f6,#b4bac2);border-radius:6px;">
                    <a href="${resposta}" style="display:inline-block;padding:12px 18px;border:1px solid #e1e4e8;border-radius:6px;color:#111315;font-size:14px;font-weight:bold;line-height:20px;text-decoration:none;">Responder por e-mail</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="recuo" style="padding:13px 32px 15px;border-top:1px solid #373b42;color:#c3c7cc;font-size:12px;line-height:18px;">Notificação automática do formulário de contato.</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
