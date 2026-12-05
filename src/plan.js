// Gera a semana de conteúdo ORIGINAL com base no que performou. Salva como "pendente".
const { read, write, config } = require('./util');
const crypto = require('crypto');

function ordenar(posts) { return [...posts].sort((a, b) => (b.salvos + b.compartilhamentos * 2) / (b.alcance || 1) - (a.salvos + a.compartilhamentos * 2) / (a.alcance || 1)); }

function montarPrompt(ins) {
  return `Você é o estrategista de conteúdo de "${config.marca}".
Produto: ${config.produto}
Público: ${config.publico}
Tom: ${config.tom}
Regras obrigatórias:\n- ${config.regras.join('\n- ')}

Desempenho recente (do melhor para o pior):\n${JSON.stringify(ordenar(ins.posts), null, 1)}

Descubra o padrão do que funcionou (formato, gancho, tema, horário) e crie conteúdo NOVO e ORIGINAL que repita esse padrão.
Crie ${config.posts_por_semana.reels} Reels e ${config.posts_por_semana.posts} posts de feed.
Responda SOMENTE um JSON: {"padrao":"resumo em 2 frases","itens":[{"tipo":"REELS|IMAGE","dia":"seg|ter|qua|qui|sex|sab|dom","hora":"HH:MM","gancho":"primeiros 3s ou título da arte","roteiro":"cena a cena (Reels) ou texto da arte (post)","legenda":"legenda completa com CTA","hashtags":["..."]}]}`;
}

async function viaClaude(ins) {
  const prompt = montarPrompt(ins);
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: config.modelo, max_tokens: 4000, messages: [{ role: 'user', content: prompt }] }),
  });
  const j = await r.json(); if (j.error) throw new Error(j.error.message);
  const txt = j.content[0].text; return JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
}

function simulado() {
  const dias = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
  const itens = [];
  for (let i = 0; i < config.posts_por_semana.reels + config.posts_por_semana.posts; i++) {
    const reel = i < config.posts_por_semana.reels;
    itens.push({ tipo: reel ? 'REELS' : 'IMAGE', dia: dias[i % 7], hora: config.horarios_padrao[i % 4],
      gancho: reel ? 'Essa corrida paga? Faz a conta em 5 segundos' : 'Quanto rende seu km de verdade',
      roteiro: '(SIMULADO — configure ANTHROPIC_API_KEY para gerar roteiros reais)',
      legenda: `Exemplo de legenda ${i + 1}. Teste grátis no ${config.marca}! 🚗`, hashtags: ['#motoristadeaplicativo', '#uber', '#99'] });
  }
  return { padrao: 'SIMULADO: Reels no fim da tarde com gancho de conta rápida tiveram melhor alcance.', itens };
}

async function main() {
  const ins = read('insights.json'); if (!ins) throw new Error('Rode "npm run insights" antes.');
  if (process.argv.includes('--demo')) return salvar(simulado());
  if (!process.env.ANTHROPIC_API_KEY) {
    // MODO GRÁTIS: gera o pedido para você colar no Claude (plano que você já tem)
    require('fs').writeFileSync(require('path').join(require('./util').root, 'data', 'prompt.txt'), montarPrompt(ins));
    console.log('Modo grátis: cole o conteúdo de data/prompt.txt no Claude, salve a resposta (JSON) em data/resposta.json e rode: npm run importar');
    return;
  }
  salvar(await viaClaude(ins));
}
function salvar(out) {
  const fila = read('queue.json', []);
  for (const it of out.itens) fila.push({ id: crypto.randomUUID().slice(0, 8), status: 'pendente', ...it, midia: '' });
  write('queue.json', fila);
  write('padrao.json', { padrao: out.padrao, quando: new Date().toISOString() });
  console.log(`Padrão: ${out.padrao}\n${out.itens.length} itens na fila. Abra o painel: npm run painel`);
}
if (require.main === module) main().catch(e => { console.error('Erro:', e.message); process.exit(1); });
