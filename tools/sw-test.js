// Offline worker test in a throw-away headless Chrome: upgrade from an old cache, texts kept once opened, a corrected text arrives,
// and what opens with the server gone. Run by hand after changing sw.js: node tools/sw-test.js
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const root=path.join(__dirname,'..'),P=8771;const over={};const log=[];
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html';log.push(u);const f=path.join(root,u);let b;try{b=over[u]!==undefined?Buffer.from(over[u]):fs.readFileSync(f)}catch(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(u)]||'application/octet-stream','Cache-Control':'max-age=1'});r.end(b)});
const socks=new Set();srv.on('connection',s=>{socks.add(s);s.on('close',()=>socks.delete(s))});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>srv.listen(P,r));
const exe=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const prof=fs.mkdtempSync(path.join(require('os').tmpdir(),'swt-'));const ch=spawn(exe,['--headless=new','--remote-debugging-port=9333','--user-data-dir='+prof,'--no-first-run','--disable-gpu','--no-default-browser-check','about:blank'],{stdio:'ignore'});
let t;ch.on('exit',c=>console.log('browser exit',c));for(let i=0;i<30&&!t;i++){await sleep(300);try{t=(await (await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.type==='page')}catch(e){}}
console.log('page',t&&t.url);if(!t)throw 'no page';const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait={};const errs=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)wait[d.id](d);else if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.text+' '+(d.params.exceptionDetails.exception?.description||''))};
const cmd=(method,params={})=>new Promise((r,no)=>{const k=setTimeout(()=>no('timeout '+method+' '+JSON.stringify(params).slice(0,200)),12000);wait[++id]=d=>{clearTimeout(k);r(d)};ws.send(JSON.stringify({id,method,params}))});
await cmd('Runtime.enable');await cmd('Page.enable');
const ev=async x=>{const d=await cmd('Runtime.evaluate',{expression:'(async()=>{'+x+'})()',awaitPromise:true,returnByValue:true});return d.result.exceptionDetails?'ERR '+d.result.exceptionDetails.exception?.description:d.result.result.value};
const go=async u=>{await cmd('Page.navigate',{url:'http://localhost:'+P+'/'+u});await sleep(1500)};
const DUMP="const o={};for(const k of await caches.keys())o[k]=(await (await caches.open(k)).keys()).map(q=>new URL(q.url).pathname.slice(1));return JSON.stringify(o)";
await go('duaa.html');
await ev("const c=await caches.open('v145');for(const f of ['tiwal.html','data/tiwal.js','ui.js','home.html','data/quran/index.js'])await c.add(f)");
console.log('state',await ev("const r=await navigator.serviceWorker.register('sw.js').catch(e=>'E '+e);if(typeof r=='string')return r;const w=r.installing||r.waiting||r.active;const st=[w&&w.state];w&&w.addEventListener('statechange',()=>st.push(w.state));await new Promise(r=>setTimeout(r,5000));return st.join()"));
console.log('register',await ev("await navigator.serviceWorker.register('sw.js');const r=await navigator.serviceWorker.ready;r.active.postMessage({keep:[location.href,...performance.getEntriesByType('resource').map(x=>x.name)]});await new Promise(r=>setTimeout(r,2500));return !!navigator.serviceWorker.controller"));
let c=JSON.parse(await ev(DUMP));console.log('caches',Object.keys(c).join(),'core',c.v146?.length,'texts',(c.texts||[]).join(' '));
await go('abid.html');await go('tafsir.html');
over['data/abid.js']=fs.readFileSync(root+'/data/abid.js','utf8')+';window.NEWDATA=1;';
await go('abid.html');console.log('2nd open, new data seen now?',await ev('return !!window.NEWDATA'));await sleep(1500);await go('home.html');await go('abid.html');console.log('3rd open, new data seen?',await ev('return !!window.NEWDATA'));
c=JSON.parse(await ev(DUMP));console.log('texts',c.texts.join(' '));
srv.close();for(const s of socks)s.destroy();await sleep(300);
for(const u of ['home.html','abid.html?x=1#read','duaa.html','tiwal.html','library.html','zad.html','tafsir.html']){await go(u);console.log('offline',u||'./',JSON.stringify(await ev("return document.title+' | '+(window.BOOK?'BOOK ok':'')+' '+document.body.innerText.length+' '+document.fonts.size")))}
console.log('page errors',errs.length,errs.slice(0,5).join('\n'));ws.close();ch.kill();setTimeout(()=>process.exit(),500)})().catch(e=>{console.log('FAIL',e,log.slice(-5));process.exitCode=1;setTimeout(()=>process.exit(1),300)});
