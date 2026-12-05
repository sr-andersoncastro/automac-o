// Publica itens APROVADOS cuja mídia esteja definida. Use --dry para simular.
const { read, write, graph, config } = require('./util');
const dry = process.argv.includes('--dry');
async function esperar(id) { for (let i = 0; i < 30; i++) { const s = await graph(id, { params: { fields: 'status_code' } }); if (s.status_code === 'FINISHED') return; if (s.status_code === 'ERROR') throw new Error('Processamento falhou'); await new Promise(r => setTimeout(r, 5000)); } throw new Error('Timeout'); }
async function main() {
  const q = read('queue.json', []);
  const prontos = q.filter(i => i.status === 'aprovado');
  if (!prontos.length) return console.log('Nada aprovado para publicar.');
  const tags = i => (i.hashtags || []).join(' ');
  for (const i of prontos) {
    if (!i.midia) { console.log(`[${i.id}] sem mídia definida, pulando.`); continue; }
    const url = `${process.env.MEDIA_BASE_URL || 'https://SEU-DOMINIO/midia'}/${i.midia}`;
    const caption = `${i.legenda}\n\n${tags(i)}`.trim();
    if (dry || !process.env.META_ACCESS_TOKEN) { console.log(`[DRY] ${i.tipo} ${url}\n${caption}\n`); continue; }
    try {
      const params = i.tipo === 'REELS' ? { media_type: 'REELS', video_url: url, caption } : { image_url: url, caption };
      const c = await graph(`${process.env.IG_USER_ID}/media`, { method: 'POST', params });
      if (i.tipo === 'REELS') await esperar(c.id);
      await graph(`${process.env.IG_USER_ID}/media_publish`, { method: 'POST', params: { creation_id: c.id } });
      if (process.env.FB_PAGE_ID && i.tipo === 'IMAGE') await graph(`${process.env.FB_PAGE_ID}/photos`, { method: 'POST', params: { url, caption } });
      i.status = 'publicado'; console.log(`[${i.id}] publicado.`);
    } catch (e) { console.error(`[${i.id}] erro: ${e.message}`); i.status = 'erro'; i.erro = e.message; }
    write('queue.json', q);
  }
}
main().catch(e => { console.error(e.message); process.exit(1); });
