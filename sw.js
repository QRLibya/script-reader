/* Keeps the site working with no internet: newest version when online, saved copy when not. */
const NAME='script-reader-1';
const FILES=['./','pdf.min.js','pdf.worker.min.js','manifest.webmanifest','icon-192.png','fonts/arabic-400.woff2','fonts/arabic-500.woff2','fonts/arabic-600.woff2','fonts/latin-400.woff2','fonts/latin-500.woff2','fonts/latin-600.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==NAME).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(NAME).then(x=>x.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));
});
