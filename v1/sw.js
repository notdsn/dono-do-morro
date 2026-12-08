const V='ddm-v1-arquivo';
const ARQ=['./','index.html','css/style.css?v=2','js/mapa-dados.js?v=2','js/jogo.js?v=2','js/som.js?v=2','js/mapa.js?v=2','js/ui.js?v=2','img/skyline.svg','manifest.json','icon-192.png',
'fonts/inter-latin-400-normal.woff2','fonts/inter-latin-600-normal.woff2','fonts/inter-latin-800-normal.woff2','fonts/oswald-latin-500-normal.woff2','fonts/oswald-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return;
  e.respondWith(fetch(e.request).then(r=>{ const cp=r.clone(); if(r.ok&&new URL(e.request.url).origin===location.origin) caches.open(V).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request,{ignoreSearch:false}).then(r=>r||caches.match(e.request,{ignoreSearch:true}))));
});
