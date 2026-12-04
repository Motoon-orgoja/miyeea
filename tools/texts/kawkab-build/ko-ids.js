// usage: node ko-ids.js <key> <bookId> <fromId> <toId> — fetch ketabonline pages by page id; saves raw/<key>/ko<id>-ids.json
const https = require('https'), fs = require('fs'), path = require('path');
const get = u => new Promise((ok, no) => https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' } }, r => {
  const b = []; r.on('data', c => b.push(c)); r.on('end', () => ok(Buffer.concat(b).toString('utf8'))); }).on('error', no));
(async () => { const [key, book, a, b] = process.argv.slice(2), pages = [];
  for (let p = +a; p <= +b; p++) { let d = null;
    for (let t = 0; t < 3 && !d; t++) { try { const j = JSON.parse(await get(`https://backend.ketabonline.com/api/v2/books/${book}/pages/${p}`)); d = (j.data || j); if (!d.content) d = null; } catch (e) {} }
    pages.push({ id: p, page: d && d.page, part: d && d.part_name, content: d && d.content }); }
  fs.writeFileSync(path.join(__dirname, '..', 'raw', key, 'ko' + book + '-ids.json'), JSON.stringify({ pages }, null, 1));
  console.log(book, pages.filter(x => x.content).length, '/', pages.length, 'missing', pages.filter(x => !x.content).map(x => x.id).join(','));
})();
