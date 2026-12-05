// Puxa o desempenho dos seus posts (API oficial) e salva em data/insights.json
const { write, graph } = require('./util');
async function main() {
  if (!process.env.META_ACCESS_TOKEN || !process.env.IG_USER_ID) {
    console.log('Sem token da Meta: usando dados SIMULADOS.');
    write('insights.json', { simulado: true, posts: [
      { tipo: 'REELS', legenda: 'Corrida de R$ 8 por 6 km: vale?', alcance: 12400, salvos: 310, compartilhamentos: 190, hora: '18:30' },
      { tipo: 'REELS', legenda: '3 sinais de corrida ruim', alcance: 9800, salvos: 260, compartilhamentos: 150, hora: '07:30' },
      { tipo: 'IMAGE', legenda: 'Tabela: quanto rende o km', alcance: 3100, salvos: 120, compartilhamentos: 40, hora: '12:00' },
      { tipo: 'CAROUSEL_ALBUM', legenda: 'Erros que fazem você perder dinheiro', alcance: 5200, salvos: 340, compartilhamentos: 80, hora: '21:00' },
    ]});
    return;
  }
  const media = await graph(`${process.env.IG_USER_ID}/media`, { params: { fields: 'id,caption,media_type,timestamp', limit: 30 } });
  const posts = [];
  for (const m of media.data) {
    try {
      const ins = await graph(`${m.id}/insights`, { params: { metric: 'reach,saved,shares' } });
      const v = Object.fromEntries(ins.data.map(i => [i.name, i.values[0].value]));
      posts.push({ tipo: m.media_type, legenda: (m.caption || '').slice(0, 120), alcance: v.reach, salvos: v.saved, compartilhamentos: v.shares, hora: m.timestamp.slice(11, 16) });
    } catch (e) { /* métrica indisponível para esse tipo */ }
  }
  write('insights.json', { simulado: false, posts });
  console.log(`Insights de ${posts.length} posts salvos.`);
}
main().catch(e => { console.error('Erro:', e.message); process.exit(1); });
