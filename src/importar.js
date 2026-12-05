// Importa a resposta (JSON) que o Claude gerou no chat para a fila de aprovação.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { read, write, root } = require('./util');
const f = path.join(root, 'data', 'resposta.json');
if (!fs.existsSync(f)) { console.error('Salve a resposta do Claude em data/resposta.json'); process.exit(1); }
const t = fs.readFileSync(f, 'utf8');
const out = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); // aceita texto em volta do JSON
const fila = read('queue.json', []);
for (const it of out.itens) fila.push({ id: crypto.randomUUID().slice(0, 8), status: 'pendente', midia: '', ...it });
write('queue.json', fila);
write('padrao.json', { padrao: out.padrao, quando: new Date().toISOString() });
console.log(`${out.itens.length} itens importados. Abra o painel: npm run painel`);
