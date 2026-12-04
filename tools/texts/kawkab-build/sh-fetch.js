// usage: node sh-fetch.js <key> <bookId> <from> <to> — saves shamela.ws/book/<id>/<p> pages as raw/<key>/shamela-<id>-p<p>.html (skips existing)
const https = require('https'), fs = require('fs'), path = require('path');
const get = (u, n = 0) => new Promise((ok, no) => https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && n < 5) { r.resume(); return ok(get(new URL(r.headers.location, u).href, n + 1)); }
  const b = []; r.on('data', c => b.push(c)); r.on('end', () => ok(Buffer.concat(b).toString('utf8')));
}).on('error', no));
(async () => {
  const [key, id, a, b] = process.argv.slice(2), dir = path.join(__dirname, '..', 'raw', key); fs.mkdirSync(dir, { recursive: true });
  for (let p = +a; p <= +b; p++) { const f = path.join(dir, `shamela-${id}-p${p}.html`); if (fs.existsSync(f)) continue;
    for (let t = 0; t < 3; t++) { try { const d = await get(`https://shamela.ws/book/${id}/${p}`); if (d.includes('nass')) { fs.writeFileSync(f, d); break; } } catch (e) {} }
  }
  console.log('done', id);
})();
