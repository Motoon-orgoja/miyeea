// Bump VERSION whenever any cached file changes so phones pick up the new copy
const VERSION = 'v155';
const FILES = ['./', 'ruya.html', 'data/ruya.js', 'atima.html', 'data/atima.js', 'istidhan.html', 'data/istidhan.js', 'raqaq.html', 'data/raqaq.js', 'fadailquran.html', 'data/fadailquran.js', 'muthaqqib.html', 'data/muthaqqib.js', 'saqt.html', 'data/saqt.js', 'muwatta.html', 'data/muwatta.js', 'asha.html', 'data/asha.js', 'zaynabiyya.html', 'data/zaynabiyya.js', 'hassan.html', 'data/hassan.js', 'ibnzaydun.html', 'data/ibnzaydun.js', 'buhturi.html', 'data/buhturi.js', 'adabmufrad.html', 'data/adabmufrad.js', 'duaa.html', 'data/duaa.js', 'tiwal.html', 'data/tiwal.js', 'hisn.html', 'data/hisn.js', 'qudsi40.html', 'data/qudsi40.js', 'shamail.html', 'data/shamail.js', 'journey.html', 'journey.js', 'play.js', 'library.html', 'library.js', 'circles.html', 'progress.js', 'mutammima.html', 'data/mutammima.js', 'sanusiyya.html', 'data/sanusiyya.js', 'kawkab.html', 'data/kawkab.js', 'alfiyyasuyuti.html', 'data/alfiyyasuyuti.js', 'khazrajiyya.html', 'data/khazrajiyya.js', 'tuhfatullab.html', 'data/tuhfatullab.js', 'alfiyyasira.html', 'data/alfiyyasira.js', 'nazimatuzzahr.html', 'data/nazimatuzzahr.js', 'humma.html', 'data/humma.js', 'ibnrumi.html', 'data/ibnrumi.js', 'tihami.html', 'data/tihami.js', 'barada.html', 'data/barada.js', 'umariyya.html', 'data/umariyya.js', 'shabbi.html', 'data/shabbi.js', 'urwa.html', 'data/urwa.js', 'quss.html', 'data/quss.js', 'afwah.html', 'data/afwah.js', 'laqit.html', 'data/laqit.js', 'abid.html', 'data/abid.js', 'nabigha.html', 'data/nabigha.js', 'jamsahihayn.html', 'data/jamsahihayn.js', 'muharrar.html', 'data/muharrar.js', 'data/index.js', 'lulu.html', 'data/lulu.js', 'mundhiri.html', 'data/mundhiri.js', 'tajrid.html', 'data/tajrid.js', 'awam.html', 'data/awam.js', 'shabrawi.html', 'data/shabrawi.js', 'kalim.html', 'data/kalim.js', 'likullimri.html', 'data/likullimri.js', 'muallim.html', 'data/muallim.js', 'lughatuna.html', 'data/lughatuna.js', 'hamasa.html', 'data/hamasa.js', 'taiyyaqadar.html', 'data/taiyyaqadar.js', 'sayrsaadi.html', 'data/sayrsaadi.js', 'muthallath.html', 'data/muthallath.js', 'maqsura.html', 'data/maqsura.js', 'thana.html', 'data/thana.js', 'khansa.html', 'data/khansa.js', 'abudhuayb.html', 'data/abudhuayb.js', 'ibnzurayq.html', 'data/ibnzurayq.js', 'maarri.html', 'data/maarri.js', 'farazdaq.html', 'data/farazdaq.js', 'mimiyya.html', 'data/mimiyya.js', 'kalwadhaniyya.html', 'data/kalwadhaniyya.js', 'sakhawiyya.html', 'data/sakhawiyya.js', 'khaqaniyya.html', 'data/khaqaniyya.js', 'madaih.html', 'data/madaih.js', 'waharraqalbah.html', 'data/waharraqalbah.js', 'munfarija.html', 'data/munfarija.js', 'malikrayb.html', 'data/malikrayb.js', 'abufiras.html', 'data/abufiras.js', 'ammuriyya.html', 'data/ammuriyya.js', 'samawal.html', 'data/samawal.js', 'ibnabb.html', 'data/ibnabb.js', 'mustarshidin.html', 'data/mustarshidin.js', 'ayyuhalwalad.html', 'data/ayyuhalwalad.js', 'banatsuad.html', 'data/banatsuad.js', 'bidaya.html', 'data/bidaya.js', 'shafiidiwan.html', 'data/shafiidiwan.js', 'mutanabbihikam.html', 'data/mutanabbihikam.js', 'zuhdabulatahiya.html', 'data/zuhdabulatahiya.js', 'rundiyya.html', 'data/rundiyya.js', 'bustiyya.html', 'data/bustiyya.js', 'lamiyyatajam.html', 'data/lamiyyatajam.js', 'wasiyyasughra.html', 'data/wasiyyasughra.js', 'ilbiri.html', 'data/ilbiri.js', 'lamiyyatarab.html', 'data/lamiyyatarab.js', 'labid.html', 'data/labid.js', 'zuhayr.html', 'data/zuhayr.js', 'tarafa.html', 'data/tarafa.js', 'imru.html', 'data/imru.js', 'harith.html', 'data/harith.js', 'antara.html', 'data/antara.js', 'amr.html', 'data/amr.js', 'maqsud.html', 'data/maqsud.js', 'qawaidirab.html', 'data/qawaidirab.js', 'durarlawami.html', 'data/durarlawami.js', 'miatmaani.html', 'data/miatmaani.js', 'isaghuji.html', 'data/isaghuji.js', 'sullamwusul.html', 'data/sullamwusul.js', 'lamiyyataymiyya.html', 'data/lamiyyataymiyya.js', 'rajab.html', 'data/rajab.js', 'aqila.html', 'data/aqila.js', 'sharhsunna.html', 'data/sharhsunna.js', 'usulsunna.html', 'data/usulsunna.js', 'kashf.html', 'data/kashf.js', 'usulsitta.html', 'data/usulsitta.js', 'shurut.html', 'data/shurut.js', 'nawaqid.html', 'data/nawaqid.js', 'shudhur.html', 'data/shudhur.js', 'qahtaniyya.html', 'data/qahtaniyya.js', 'dalil.html', 'data/dalil.js', 'umdasalik.html', 'data/umdasalik.js', 'bina.html', 'data/bina.js', 'jawharmaknun.html', 'data/jawharmaknun.js', 'qurra.html', 'data/qurra.js', 'durrabahiyya.html', 'data/durrabahiyya.js', 'adab.html', 'data/adab.js', 'usultafsir.html', 'data/usultafsir.js', 'lumaa.html', 'data/lumaa.js', 'hairiyya.html', 'data/hairiyya.js', 'wasitiyya.html', 'data/wasitiyya.js', 'tawhid.html', 'data/tawhid.js', 'iraqi.html', 'data/iraqi.js', 'safariniyya.html', 'data/safariniyya.js', 'qawaidarba.html', 'data/qawaidarba.js', 'thalatha.html', 'data/thalatha.js', 'maraqi.html', 'data/maraqi.js', 'hadramiyya.html', 'data/hadramiyya.js', 'kanz.html', 'data/kanz.js', 'tuhfamuluk.html', 'data/tuhfamuluk.js', 'safina.html', 'data/safina.js', 'zad.html', 'data/zad.js', 'risala.html', 'data/risala.js', 'siraji.html', 'data/siraji.js', 'akhsar.html', 'data/akhsar.js', 'qawaidusul.html', 'data/qawaidusul.js', 'ashmawiyya.html', 'data/ashmawiyya.js', 'tafsir.html', 'tafsir.js', 'data/quran/index.js', 'umdafiqh.html', 'data/umdafiqh.js', 'ibnashir.html', 'data/ibnashir.js', 'nukhba.html', 'data/nukhba.js', 'tayyiba.html', 'data/tayyiba.js', 'wardiyya.html', 'data/wardiyya.js', 'qawaid.html', 'data/qawaid.js', 'bulugh.html', 'data/bulugh.js', 'nuridah.html', 'data/nuridah.js', 'abushuja.html', 'data/abushuja.js', 'imriti.html', 'data/imriti.js', 'waraqat.html', 'data/waraqat.js', 'mulha.html', 'data/mulha.js', 'amali.html', 'data/amali.js', 'jawhara.html', 'data/jawhara.js', 'tahawiyya.html', 'data/tahawiyya.js', 'gharami.html', 'data/gharami.js', 'kharida.html', 'data/kharida.js', 'zamzami.html', 'data/zamzami.js', 'akhdari.html', 'data/akhdari.js', 'qatr.html', 'data/qatr.js', 'lamiyya.html', 'data/lamiyya.js', 'sullam.html', 'data/sullam.js', 'alfiyya.html', 'data/alfiyya.js', 'durra.html', 'data/durra.js', 'rahabiyya.html', 'data/rahabiyya.js', 'umda.html', 'data/umda.js', 'usul.html', 'data/usul.js', 'zubad.html', 'data/zubad.js', 'i18n.js', 'i18n/en.js', 'i18n/fus.js', 'sync.js', 'circles.js', 'ajurrumiyya.html', 'data/ajurrumiyya.js', 'nawawi.html', 'data/nawawi.js', 'bayquniyya.html', 'data/bayquniyya.js', 'tuhfa.html', 'data/tuhfa.js', 'data/media.js', 'voice.js', 'annot.js', 'fonts/Amiri-400.woff2', 'fonts/Amiri-700.woff2', 'fonts/NotoKufiArabic-400.woff2', 'fonts/NotoKufiArabic-500_800.woff2', 'srs.js', 'ui.js', 'ui.css', 'home.html', 'home.js', 'index.html', 'munajat.html', 'shatibiyya.html', 'jazariyya.html', 'data/jazariyya.js', 'qudouri.html', 'prose.css', 'prose-engine.js', 'data/riyad.js', 'data/shatibiyya.js', 'data/qudouri.js', 'app.css', 'engine.js', 'data/miyeea.js', 'data/munajat.js', 'data/munajat-expl.js', 'riyad.html', 'fonts.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

// The app itself is stored with every version. The texts are not: each one is stored once it has been opened (cache «TEXTS»),
// stays there across versions, and is refreshed quietly the next time it is opened online.
const TEXTS = 'texts';
const PAGES = ['./', 'index.html', 'home.html', 'library.html', 'journey.html', 'circles.html', 'tafsir.html'];
const isCore = f => PAGES.includes(f) || f === 'data/index.js' || f === 'data/quran/index.js' || !/\.html$|^data\//.test(f);
const rel = url => { const u = new URL(url); return u.pathname.slice(new URL(self.registration.scope).pathname.length) || './'; };

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.filter(isCore).map(f => new Request(f, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const texts = await caches.open(TEXTS);
    for (const k of await caches.keys()) {
      if (k === VERSION || k === TEXTS) continue;
      // versions up to v145 stored the texts too: what the phone already has moves over instead of being downloaded again
      try {
        const old = await caches.open(k);
        for (const req of await old.keys()) {
          if (isCore(rel(req.url)) || await texts.match(req)) continue;
          const res = await old.match(req);
          if (res) await texts.put(req, res);
        }
      } catch (x) {}
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

// the first visit loads its page before this worker is in charge: the page names its files so they are kept as well
self.addEventListener('message', e => {
  const urls = e.data && e.data.keep;
  if (!Array.isArray(urls)) return;
  e.waitUntil((async () => {
    const texts = await caches.open(TEXTS);
    for (const u of urls) {
      try {
        if (new URL(u).origin !== location.origin || isCore(rel(u)) || /\.mp4$/.test(u) || await texts.match(u)) continue;
        const res = await fetch(u);
        if (res.ok) await texts.put(u, res);
      } catch (x) {}
    }
  })());
});

// a cheer from a friend in «حلقاتي», pushed by the sync-worker: {t: title, b: text, u: page to open}
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.t || 'حفظ المتون', { body: m.b || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', lang: 'ar', dir: 'rtl', data: m.u || 'home.html' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data || 'home.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(w => w.url.startsWith(self.registration.scope));
    return w ? w.focus().then(w => w.navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url);
  }));
});

const NOT_YET = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>بدون نت</title><body style="font-family:system-ui;max-width:26rem;margin:22vh auto;padding:0 1.5rem;line-height:1.9;text-align:center"><h1 style="font-size:1.3rem">ما في نت هسا</h1><p>هالصفحة لسا ما انفتحت على جهازك. افتحها مرة وإنت متصل، وبعدها بتشتغل بدون نت.</p><p><a href="home.html">رجوع للرئيسية</a></p></body></html>';

// Network first for the page (so updates arrive when online), cache first for the rest
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const path = rel(req.url);
  // the welcome video streams straight from the network (Safari needs its range requests answered as they are)
  if (/^media\/[^/]+\.mp4$/.test(path)) return;
  const core = isCore(path), store = core ? VERSION : TEXTS;
  if (req.mode === 'navigate') {
    // each page is stored under its own address, without the part after «?»
    const key = req.url.split(/[?#]/)[0];
    e.respondWith(fetch(req)
      .then(res => { if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(store).then(c => c.put(key, copy)).catch(() => {})); } return res; })
      .catch(() => caches.match(key, { ignoreSearch: true }).then(hit => hit || new Response(NOT_YET, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return;
  }
  // big shared data (commentaries, the Quran, tafsirs) hardly ever changes and is not asked for again on each opening
  const steady = /^data\/([a-z]+-sharh|sharh|quran|tafsir)\//.test(path);
  e.respondWith((async () => {
    const hit = await caches.match(req);
    const get = r => fetch(r).then(async res => {
      if (!core && res.ok) { const copy = res.clone(); try { await (await caches.open(TEXTS)).put(req, copy); } catch (x) {} }
      return res;
    });
    if (!hit) return get(req);
    if (!core && (!steady || Math.random() < .1)) e.waitUntil(get(new Request(req.url, { cache: 'no-cache' })).catch(() => {}));
    return hit;
  })());
});
