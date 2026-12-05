const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
// carrega .env simples
try {
  for (const l of fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {}
const dataDir = path.join(root, 'data'); fs.mkdirSync(dataDir, { recursive: true });
const file = n => path.join(dataDir, n);
const read = (n, d) => { try { return JSON.parse(fs.readFileSync(file(n), 'utf8')); } catch { return d; } };
const write = (n, v) => fs.writeFileSync(file(n), JSON.stringify(v, null, 2));
const config = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
const GRAPH = 'https://graph.facebook.com/v21.0';
async function graph(p, { method = 'GET', params = {} } = {}) {
  const q = new URLSearchParams({ ...params, access_token: process.env.META_ACCESS_TOKEN });
  const r = await fetch(`${GRAPH}/${p}${method === 'GET' ? '?' + q : ''}`, method === 'GET' ? {} : { method, body: q });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j;
}
module.exports = { read, write, config, graph, root };
