import { fileURLToPath } from 'node:url';
import { posix } from 'node:path';
import express from 'express';
import { painel } from './lib/admin.mjs';
import contato, { tamanhoMaximo } from './api/contato.mjs';

const site = express();
const origem = process.env.SITE_ORIGIN || 'https://www.silvacruzadvocacia.com.br';
const urlContato = new URL('/api/contato', origem);
const porta = Number(process.env.PORT || 8080);
const diretorioPublico = fileURLToPath(new URL('./dist/', import.meta.url));

site.disable('x-powered-by');
site.enable('case sensitive routing');

site.use((req, res, next) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && /^\/{2,}bio\/?$/.test(req.path)) {
    return res.redirect(308, '/bio/');
  }
  return next();
});

site.all('/api/contato', express.raw({ type: '*/*', limit: tamanhoMaximo, inflate: false }), async (req, res) => {
  const request = new Request(urlContato, {
    method: req.method,
    headers: req.headers,
    body: req.method === 'POST' ? req.body : undefined,
  });

  const resposta = await contato.fetch(request);
  res.status(resposta.status).set(Object.fromEntries(resposta.headers));
  res.send(Buffer.from(await resposta.arrayBuffer()));
});

site.use(painel);

site.use(express.static(diretorioPublico, { dotfiles: 'deny' }));

site.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  const caminho = req.path;
  const extensao = posix.extname(caminho).toLowerCase();
  const rotaTecnica = /^\/(?:api|admin|assets|blog-capa|equipe-foto|abertura-foto)(?:\/|$)/i.test(caminho);
  if (caminho === '/' || rotaTecnica || (extensao && extensao !== '.html') || !req.accepts('html')) return next();

  return res.set('Cache-Control', 'no-store').redirect(302, '/');
});

site.use((erro, _req, res, _next) => {
  res.set('Cache-Control', 'no-store');
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, mensagem: 'Reduza o tamanho da mensagem e tente novamente.' });
  }
  if (erro.type === 'encoding.unsupported') {
    return res.status(415).json({ ok: false, mensagem: 'Preencha o formulário para enviar sua mensagem.' });
  }
  if (erro.status === 400) {
    return res.status(400).json({ ok: false, mensagem: 'Confira os campos preenchidos e tente novamente.' });
  }
  res.status(500).json({ ok: false, mensagem: 'Não foi possível atender a solicitação.' });
});

site.listen(porta, '0.0.0.0');
