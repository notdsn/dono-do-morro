const V='ddm-v11';
const ARQ=['./','index.html','css/style.css?v=11','js/vendor/leaflet.css?v=11','js/vendor/leaflet.js?v=11','js/territorios.js?v=11','js/dados.js?v=11','js/motor.js?v=11','js/som.js?v=11','js/mapa.js?v=11','js/ui.js?v=11','js/historia.js?v=11','js/fone.js?v=11','js/combate.js?v=11','js/perfil.js?v=11','js/eventos.js?v=11','manifest.json','icon-192.png','img/fundo.webp',
'img/obj/dinheiro.webp','img/obj/soldado.webp','img/obj/caveirao.webp','img/obj/bope.webp','img/obj/barricada.webp','img/obj/helicoptero.webp','img/obj/blindado.webp',
'img/armas/pistola380.webp','img/armas/glock.webp','img/armas/doze.webp','img/armas/sub.webp','img/armas/ar15.webp','img/armas/ak47.webp','img/armas/fal.webp','img/armas/ponto50.webp','img/armas/granada.webp','img/armas/colete.webp','img/armas/radio.webp','img/armas/drone.webp',
'img/chefes2/c1.webp','img/chefes2/c2.webp','img/chefes2/c3.webp','img/chefes2/c4.webp','img/chefes2/c5.webp','img/chefes2/c6.webp','img/chefes2/c7.webp','img/chefes2/c8.webp','img/chefes2/c9.webp','img/chefes2/c10.webp',
'img/chefes2/c11.webp','img/chefes2/c12.webp','img/chefes2/c13.webp','img/chefes2/c14.webp','img/chefes2/c15.webp','img/chefes2/c16.webp','img/chefes2/c17.webp','img/chefes2/c18.webp','img/chefes2/c19.webp','img/ct/braco.webp','img/ct/corregedoria.webp','img/ct/sargento.webp','img/ct/secretario.webp','img/ct/vereador.webp','img/ct/x9.webp','img/ev/carnaval.webp','img/ev/eleicao.webp','img/ev/enchente.webp','img/ev/jogo.webp','img/ev/megaop.webp','img/ev/queda.webp','img/ev/reveillon.webp','img/ev/rota_frentes.webp','img/ev/rota_madrugada.webp','img/ev/rota_mata.webp','img/ev/rota_principal.webp','fonts/inter-latin-400-normal.woff2','fonts/inter-latin-600-normal.woff2','fonts/inter-latin-800-normal.woff2','fonts/oswald-latin-500-normal.woff2','fonts/oswald-latin-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='ddm-v1-arquivo'&&k!=='ddm-tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET') return; const u=new URL(e.request.url);
  if(u.origin===location.origin&&u.pathname.includes('/v1/')) return; // a v1 tem o próprio service worker
  if(u.origin!==location.origin){ // azulejos do mapa: rede primeiro, cópia pequena para usar sem internet
    if(/arcgisonline|basemaps\.cartocdn/.test(u.host)){ e.respondWith(fetch(e.request).then(r=>{ if(r.ok){ const cp=r.clone(); caches.open('ddm-tiles').then(c=>c.put(e.request,cp)); } return r; }).catch(()=>caches.match(e.request))); }
    return; }
  e.respondWith(fetch(e.request).then(r=>{ const cp=r.clone(); if(r.ok) caches.open(V).then(c=>c.put(e.request,cp)); return r; }).catch(()=>caches.match(e.request,{ignoreSearch:false}).then(r=>r||caches.match(e.request,{ignoreSearch:true}))));
});
