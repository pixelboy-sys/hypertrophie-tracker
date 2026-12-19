// Offline-Betrieb: App-Dateien im Cache halten.
// index.html wird zuerst aus dem Netz geholt, ohne Browser-Zwischenspeicher, damit Updates sofort ankommen; ohne Netz kommt sie aus dem Cache.
const CACHE='hypertrophie-v1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];

self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // Seite selbst: Netz zuerst, sonst Cache
  if(req.mode==='navigate'||(url.origin===location.origin&&url.pathname.endsWith('/index.html'))){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return r})
      .catch(()=>caches.match('./index.html')));
    return;
  }
  // Schriften von Google und eigene Dateien: Cache zuerst, sonst Netz und merken
  if(url.origin===location.origin||url.hostname==='fonts.googleapis.com'||url.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c));return r})));
  }
});
