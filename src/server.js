// Painel local de aprovação: http://localhost:3000
const http = require('http');
const { read, write } = require('./util');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = () => {
  const q = read('queue.json', []), p = read('padrao.json', {});
  const cards = q.map(i => `<form class="c ${i.status}" method="post" action="/salvar/${i.id}">
  <b>${esc(i.tipo)}</b> · ${esc(i.dia)} ${esc(i.hora)} · <em>${esc(i.status)}</em>
  <p><b>Gancho:</b> ${esc(i.gancho)}</p>
  <label>Roteiro/arte<textarea name="roteiro">${esc(i.roteiro)}</textarea></label>
  <label>Legenda<textarea name="legenda">${esc(i.legenda)}</textarea></label>
  <label>Arquivo de mídia (nome em /midia, ex: reel1.mp4)<input name="midia" value="${esc(i.midia)}"></label>
  <button name="acao" value="aprovado">✅ Aprovar</button> <button name="acao" value="pendente">💾 Salvar</button> <button name="acao" value="rejeitado">🗑 Rejeitar</button></form>`).join('');
  return `<!doctype html><meta charset=utf-8><title>Painel</title><style>body{font:15px system-ui;max-width:760px;margin:20px auto;padding:0 12px}
  .c{border:1px solid #ccc;border-radius:8px;padding:12px;margin:12px 0}.aprovado{background:#e8f8ec}.rejeitado{opacity:.4}.publicado{background:#e8f0fe}
  textarea,input{width:100%;box-sizing:border-box;margin:4px 0}textarea{height:80px}button{padding:6px 10px;cursor:pointer}</style>
  <h1>Conteúdo da semana</h1><p><b>Padrão detectado:</b> ${esc(p.padrao || '—')}</p>${cards || '<p>Fila vazia. Rode npm run semana.</p>'}`;
};
http.createServer((req, res) => {
  const m = req.url.match(/^\/salvar\/(\w+)/);
  if (req.method === 'POST' && m) {
    let b = ''; req.on('data', d => b += d); req.on('end', () => {
      const f = Object.fromEntries(new URLSearchParams(b));
      const q = read('queue.json', []), it = q.find(x => x.id === m[1]);
      if (it && it.status !== 'publicado') { it.roteiro = f.roteiro; it.legenda = f.legenda; it.midia = f.midia; it.status = f.acao; write('queue.json', q); }
      res.writeHead(303, { Location: '/' }).end();
    }); return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page());
}).listen(process.env.PORT || 3000, '127.0.0.1', () => console.log('Painel em http://localhost:' + (process.env.PORT || 3000)));
