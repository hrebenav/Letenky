// Nejdřív síť (ať je vidět poslední verze), bez signálu uložená kopie.
const C='malajsie2026-v1';
const F=['./','style.css','data.js','app.js','manifest.webmanifest','icon-192.png','singapur-stromy.jpg','singapur-marina.jpg',
 ...['bricolage-grotesque','instrument-sans'].flatMap(f=>['latin','latin-ext'].map(s=>`fonts/${f}-${s}-wght-normal.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('malajsie2026-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
  const slow=new Promise((_,no)=>setTimeout(no,4000));
  e.respondWith(Promise.race([net,slow]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||net)));
});
