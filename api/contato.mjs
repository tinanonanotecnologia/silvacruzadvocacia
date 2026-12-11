import nodemailer from "nodemailer";
import { areas } from "../blog/conteudo.mjs";
import { renderizarEmailDeContato } from "../lib/contato-email.mjs";

const destinatario = process.env.VERCEL_ENV === "preview"
  ? process.env.CONTACT_TEST_EMAIL?.trim()
  : "silva.cruzadv@gmail.com";
const senha = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
export const tamanhoMaximo = 18_000;
const avisoIndisponivel = "O envio está indisponível no momento. Você pode usar o e-mail do escritório.";

function responder(status, mensagem, headers) {
  return Response.json({ ok: status === 200, mensagem }, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function campo(dados, nome) {
  const valores = dados.getAll(nome);
  return valores.length === 1 ? valores[0].trim() : "";
}

async function enviarPeloGmail(mensagem) {
  if (!senha) return false;

  const transporte = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: destinatario, pass: senha },
    connectionTimeout: 6_000,
    greetingTimeout: 5_000,
    socketTimeout: 9_000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const resultado = await transporte.sendMail(mensagem);
  if (!resultado.accepted.includes(destinatario)) throw new Error("Entrega recusada pelo servidor de e-mail");
  return true;
}

export function criarFormulario(enviarMensagem, contaConfigurada = true) {
  const disponivel = Boolean(destinatario && contaConfigurada);
  return {
    async fetch(request) {
      if (request.method === "GET") {
        return Response.json({ disponivel }, { headers: { "Cache-Control": "no-store" } });
      }
      if (request.method !== "POST") {
        return responder(405, "Use o formulário para enviar uma mensagem.", { Allow: "GET, POST" });
      }
      if (request.headers.get("origin") !== new URL(request.url).origin) {
        return responder(403, "Abra o formulário no site do escritório e tente novamente.");
      }
      if (!disponivel) return responder(503, avisoIndisponivel);

      const tipo = request.headers.get("content-type")?.split(";")[0].trim();
      if (tipo !== "application/x-www-form-urlencoded") {
        return responder(415, "Preencha o formulário para enviar sua mensagem.");
      }
      if (Number(request.headers.get("content-length")) > tamanhoMaximo) {
        return responder(413, "Reduza o tamanho da mensagem e tente novamente.");
      }

      let corpo;
      try {
        corpo = await request.text();
      } catch {
        return responder(400, "Confira os campos preenchidos e tente novamente.");
      }
      if (Buffer.byteLength(corpo, "utf8") > tamanhoMaximo) {
        return responder(413, "Reduza o tamanho da mensagem e tente novamente.");
      }

      const dados = new URLSearchParams(corpo);
      if (!dados.has("site") || dados.getAll("site").some((valor) => valor.trim())) {
        return responder(400, "Confira os campos preenchidos e tente novamente.");
      }

      const nome = campo(dados, "nome");
      const email = campo(dados, "email");
      const telefone = campo(dados, "telefone");
      const area = campo(dados, "area");
      const mensagem = campo(dados, "mensagem");

      if (!nome || nome.length > 100 || /\r|\n|\u0000/.test(nome)
        || email.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@[a-z0-9.-]+\.[a-z0-9-]+$/i.test(email)
        || !Object.hasOwn(areas, area) || !mensagem || mensagem.length > 1200) {
        return responder(400, "Confira nome, e-mail, área de interesse e mensagem.");
      }
      if (telefone && (telefone.length > 25 || !/^\+?[\d ().-]+$/.test(telefone)
        || !/^\d{7,16}$/.test(telefone.replace(/\D/g, "")))) {
        return responder(400, "Confira o número do WhatsApp ou deixe esse campo em branco.");
      }

      const assunto = areas[area].nome;
      try {
        const enviado = await enviarMensagem({
          from: { name: "Site Silva Cruz Advogados", address: destinatario },
          to: destinatario,
          replyTo: { address: email },
          subject: "Novo contato pelo site · " + assunto,
          html: renderizarEmailDeContato({ nome, email, telefone, area: assunto, mensagem }),
          text: [
            "Nome: " + nome,
            "E-mail: " + email,
            ...(telefone ? ["WhatsApp: " + telefone] : []),
            "Área de interesse: " + assunto,
            "",
            mensagem,
          ].join("\n"),
        });
        if (!enviado) return responder(503, avisoIndisponivel);
        return responder(200, "Mensagem enviada. O escritório responderá pelos dados informados.");
      } catch (erro) {
        const codigo = typeof erro?.code === "string" && /^[A-Z][A-Z0-9]{2,19}$/.test(erro.code)
          ? erro.code
          : "DESCONHECIDO";
        const respostaSmtp = Number.isInteger(erro?.responseCode) ? erro.responseCode : 0;
        console.error(`Não foi possível entregar o e-mail do formulário. Código: ${codigo}. SMTP: ${respostaSmtp}.`);
        return responder(502, avisoIndisponivel);
      }
    },
  };
}

export default criarFormulario(enviarPeloGmail, Boolean(senha));
