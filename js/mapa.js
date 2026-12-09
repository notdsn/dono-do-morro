/* Dono do Morro v2 - mapa real (Leaflet) com os limites das comunidades. */
(function(){
const G=window.G, T=window.TERR.t;
const M={};
let map, rend, polys=[], pontos=[], rotulos=[], camadaRot, base, ruas, nomes, estilo='sat', escolha=null, sel=-1;
function dec(fl){ const out=[]; let a=0,b=0; for(let k=0;k<fl.length;k+=2){ a+=fl[k]; b+=fl[k+1]; out.push([a/1e5,b/1e5]); } return out; }
const SAT='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const TRANS='https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}';
const LUG='https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
const CARTO='https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
M.cor=function(d){ if(d<0) return '#8a8f98'; return G.S.facs[d].cor; };
M.init=function(el){
  map=L.map(el,{zoomControl:false,preferCanvas:true,minZoom:9,maxZoom:18,maxBounds:[[-23.2,-43.95],[-22.55,-42.75]],maxBoundsViscosity:.8,attributionControl:true,tap:true,inertia:true,zoomSnap:.5});
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  rend=L.canvas({padding:.4,tolerance:6});
  base=L.tileLayer(SAT,{maxZoom:18,maxNativeZoom:18,className:'t-sat',attribution:'Imagens Esri, Maxar, Earthstar Geographics | Limites: IPP/Data.Rio 2022, IBGE 2019, OSM'}).addTo(map);
  ruas=L.tileLayer(TRANS,{maxZoom:18,className:'t-ruas',opacity:.55}).addTo(map);
  nomes=L.tileLayer(LUG,{maxZoom:18,className:'t-nomes',opacity:.7}).addTo(map);
  map.setView([-22.885,-43.33],11);
  camadaRot=L.layerGroup().addTo(map);
  T.forEach((t,i)=>{
    const rings=t.g.map(dec);
    const pg=L.polygon(rings,{renderer:rend,weight:1.2,color:'#fff',fillOpacity:.42,smoothFactor:.5,bubblingMouseEvents:false});
    pg.on('click',()=>clique(i)); pg.addTo(map); polys.push(pg);
    const r=Math.max(4,Math.min(11,2.5+Math.sqrt(t.p)/34));
    const cm=L.circleMarker(t.c,{renderer:rend,radius:r,weight:1.5,color:'#0b0c0e',fillOpacity:.95,bubblingMouseEvents:false});
    cm.on('click',()=>clique(i)); cm.addTo(map); pontos.push(cm);
    const lb=L.marker(t.c,{interactive:false,keyboard:false,icon:L.divIcon({className:'rot',html:'<span>'+esc(t.n)+'</span>',iconSize:null})});
    rotulos.push(lb);
  });
  map.on('zoomend',atualizarRotulos);
  map.on('click',()=>{ if(!escolha&&M.onVazio) M.onVazio(); });
  M.atualizar(); atualizarRotulos();
  return map;
};
function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function clique(i){ if(escolha){ if(escolha.ok.has(i)) escolha.cb(i); return; } if(M.onClique) M.onClique(i); }
M.atualizar=function(){
  if(!G.S) return; const jog=G.S.jog;
  T.forEach((t,i)=>{ const s=G.S.t[i]; let cor=M.cor(s.d); let fo=.42, w=1.1, sc='rgba(255,255,255,.55)';
    if(escolha){ const ok=escolha.ok.has(i); cor=ok?'#e0a526':'#3a3d44'; fo=ok?.55:.18; sc=ok?'#fff2c2':'rgba(255,255,255,.2)'; }
    else { if(s.d===jog){ w=2.2; sc='#ffffff'; } if(s.ocup>0) sc='#9ec5ff'; const ex=G.estiloMapa&&G.estiloMapa(i); if(ex){ sc=ex.sc; w=ex.w; if(ex.fo) fo=ex.fo; } }
    if(s.fora&&!escolha){ fo=.1; sc='rgba(255,255,255,.12)'; w=.6; }
    if(i===sel){ w=3.2; sc='#ffe082'; }
    polys[i].setStyle({fillColor:cor,color:sc,weight:w,fillOpacity:fo});
    pontos[i].setStyle({fillOpacity:s.fora&&!escolha?.25:.95,fillColor:cor,color:(i===sel)?'#ffe082':(s.d===jog&&!escolha?'#ffffff':'#0b0c0e'),weight:(s.d===jog||i===sel)?2.5:1.5});
  });
  atualizarRotulos();
};
function atualizarRotulos(){
  if(!map) return; const z=map.getZoom(); const jog=G.S?G.S.jog:-1;
  rotulos.forEach((lb,i)=>{ const p=T[i].p; const mine=G.S&&G.S.t[i].d===jog;
    const ver= escolha? (escolha.ok.has(i)&&(z>=12||p>5000)) : (z>=13.5 || (z>=12.5&&p>6000) || (z>=11.5&&p>14000) || (z>=10.5&&p>40000) || (mine&&z>=11) || i===sel);
    const tem=camadaRot.hasLayer(lb); if(ver&&!tem) camadaRot.addLayer(lb); else if(!ver&&tem) camadaRot.removeLayer(lb); });
}
M.selecionar=function(i){ sel=i; M.atualizar(); };
M.enquadrar=function(lista){ map.stop(); let b=bb(lista[0]); lista.forEach(i=>b.extend(polys[i].getBounds())); map.fitBounds(b.pad(.6),{maxZoom:15,animate:false}); };
function bb(i){ const x=polys[i].getBounds(); return L.latLngBounds(x.getSouthWest(),x.getNorthEast()); }
M.bounds=bb;
M.focar=function(i,zoom){ if(!map) return; map.stop(); const b=polys[i].getBounds(); const z=Math.max(map.getZoom(),zoom||14); map.flyTo(b.getCenter(),Math.min(16,z),{duration:.8}); };
M.verTodos=function(lista){ if(!lista.length) return; map.stop(); let b=bb(lista[0]); lista.forEach(i=>b.extend(polys[i].getBounds())); map.flyToBounds(b.pad(.25),{duration:.8,maxZoom:15}); };
M.modoEscolha=function(lista,cb){ escolha=lista?{ok:new Set(lista),cb}:null; M.atualizar(); };
M.efeito=function(i,tipo){ if(!map) return; const c=T[i].c;
  const cls=tipo==='operacao'?'fx-sirene':(tipo==='vitoria'?'fx-vitoria':'fx-tiro');
  const mk=L.marker(c,{interactive:false,icon:L.divIcon({className:'fx '+cls,html:'<i></i><i></i><i></i><b></b>',iconSize:[90,90]})}).addTo(map);
  setTimeout(()=>map.removeLayer(mk),2600); };
M.estilo=function(){ estilo=estilo==='sat'?'ruas':'sat';
  if(estilo==='ruas'){ map.removeLayer(base); map.removeLayer(ruas); map.removeLayer(nomes); base=L.tileLayer(CARTO,{maxZoom:18,subdomains:'abcd',className:'t-carto',attribution:'&copy; OpenStreetMap, &copy; CARTO | Limites: IPP/Data.Rio 2022, IBGE 2019, OSM'}).addTo(map); base.bringToBack(); }
  else { map.removeLayer(base); base=L.tileLayer(SAT,{maxZoom:18,className:'t-sat',attribution:'Imagens Esri, Maxar, Earthstar Geographics | Limites: IPP/Data.Rio 2022, IBGE 2019, OSM'}).addTo(map); ruas.addTo(map); nomes.addTo(map); base.bringToBack(); }
  return estilo; };
M.zoom=d=>map&&map.setZoom(map.getZoom()+d);
M.invalidar=()=>map&&map.invalidateSize();
M.map=()=>map;
window.M=M;
})();
