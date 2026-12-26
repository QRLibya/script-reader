/* The whole site is saved on the device at the first visit and works from there with no internet.
   After changing any file other than index.html, raise the number in NAME. */
const NAME='script-reader-3';
const FILES=['./','pdf.min.js','pdf.worker.min.js','manifest.webmanifest','icon-192.png','icon-512.png','fonts/arabic-400.woff2','fonts/arabic-500.woff2','fonts/arabic-600.woff2','fonts/latin-400.woff2','fonts/latin-500.woff2','fonts/latin-600.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('script-reader-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>clients.claim())));
/* The page itself: the newest copy when the internet answers quickly, otherwise the saved one. */
async function page(e){
  const c=await caches.open(NAME),saved=await c.match('./');
  const fresh=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  if(!saved)return fresh;
  return Promise.race([fresh.then(r=>r.ok?r:saved,()=>saved),new Promise(ok=>setTimeout(ok,2500,saved))]);
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(e.request.mode==='navigate')return e.respondWith(page(e));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
