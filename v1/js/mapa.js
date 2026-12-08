/* Dono do Morro — desenho do mapa (canvas), câmera e animações */
(function(){
'use strict';
const G=window.G, M=window.MAPA;
const cv=document.getElementById('mapa'); const ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;
const cam={x:M.w*0.62,y:M.h*0.55,z:1}; G.cam=cam;
let zMin=.3,zMax=4;
G.selecionada=null; G.destaques=new Set(); G.alvoMissao=null;
const fx=[]; // efeitos
let tempo=0;
function hex2rgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
const rgba=(h,a)=>{const [r,g,b]=hex2rgb(h);return `rgba(${r},${g},${b},${a})`;};
G.rgba=rgba;
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2.5); W=innerWidth; H=innerHeight;
  cv.width=W*DPR; cv.height=H*DPR; cv.style.width=W+'px'; cv.style.height=H+'px';
  zMin=Math.min(W/M.w,H/M.h)*.9; if(cam.z<zMin) cam.z=zMin;
  precache();
}
window.addEventListener('resize',resize);
/* camada de fundo pré-desenhada */
let bg=null, bgEsc=1;
function precache(){
  bgEsc=Math.min(2, 4096/M.w);
  bg=document.createElement('canvas'); bg.width=Math.round(M.w*bgEsc); bg.height=Math.round(M.h*bgEsc);
  const c=bg.getContext('2d'); c.scale(bgEsc,bgEsc);
  // água
  const gr=c.createLinearGradient(0,0,0,M.h); gr.addColorStop(0,'#08131f'); gr.addColorStop(1,'#050b14'); c.fillStyle=gr; c.fillRect(0,0,M.w,M.h);
  // ondinhas
  c.strokeStyle='rgba(80,140,200,.05)'; c.lineWidth=1;
  for(let y=10;y<M.h;y+=14){ c.beginPath(); for(let x=0;x<M.w;x+=20){ c.lineTo(x,y+Math.sin(x*.05+y)*1.5);} c.stroke(); }
  const path=(rs)=>{c.beginPath(); for(const r of rs){ c.moveTo(r[0][0],r[0][1]); for(let i=1;i<r.length;i++) c.lineTo(r[i][0],r[i][1]); c.closePath(); }};
  // brilho da costa
  path(M.terra); c.save(); c.shadowColor='rgba(70,140,200,.35)'; c.shadowBlur=18; c.fillStyle='#161a21'; c.fill(); c.restore();
  const lg=c.createLinearGradient(0,0,M.w,M.h); lg.addColorStop(0,'#1a1e26'); lg.addColorStop(1,'#141820'); c.fillStyle=lg; path(M.terra); c.fill();
  c.strokeStyle='rgba(120,170,220,.25)'; c.lineWidth=1.2; c.stroke();
  // maciços (morros)
  path(M.macicos); c.fillStyle='#17241d'; c.fill();
  c.save(); path(M.macicos); c.clip(); c.strokeStyle='rgba(120,190,140,.08)'; c.lineWidth=1;
  for(let i=-M.h;i<M.w;i+=7){ c.beginPath(); c.moveTo(i,0); c.lineTo(i+M.h,M.h); c.stroke(); } c.restore();
  // lagoas
  path(M.lagoas); c.fillStyle='#0a1724'; c.fill(); c.strokeStyle='rgba(120,170,220,.2)'; c.stroke();
  // luzes da cidade (pontinhos)
  const sem=n=>{let x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x);};
  for(let i=0;i<2600;i++){ const x=sem(i)*M.w, y=sem(i+.5)*M.h; if(!dentro(x,y)) continue; c.fillStyle=`rgba(255,${190+sem(i+2)*50|0},120,${.05+sem(i+3)*.12})`; c.fillRect(x,y,1.3,1.3); }
  // nomes das regiões e lugares
  c.textAlign='center'; c.font='700 22px Oswald, sans-serif'; c.fillStyle='rgba(255,255,255,.07)';
  const lab=[['ZONA OESTE',560,560],['BAIXADA',900,170],['ZONA NORTE',1380,480],['JACAREPAGUÁ',1180,820],['NITERÓI',2140,700],['SÃO GONÇALO',2230,420],['BAÍA DE GUANABARA',1870,430],['OCEANO ATLÂNTICO',1500,1180]];
  for(const [t,x,y] of lab){ c.fillStyle=t.includes('BAÍA')||t.includes('OCEANO')?'rgba(120,170,230,.12)':'rgba(255,255,255,.07)'; c.fillText(t,x,y); }
}
function dentro(x,y){ // ponto na terra?
  let d=false; for(const r of M.terra){ if(pip(x,y,r)) d=!d; } if(!d) return false;
  for(const r of M.lagoas) if(pip(x,y,r)) return false; return true;
}
function pip(x,y,r){ let ins=false; for(let i=0,j=r.length-1;i<r.length;j=i++){ const xi=r[i][0],yi=r[i][1],xj=r[j][0],yj=r[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi)) ins=!ins; } return ins; }
G.pip=pip;
/* conversões */
const w2s=(x,y)=>[(x-cam.x)*cam.z+W/2,(y-cam.y)*cam.z+H/2];
const s2w=(x,y)=>[(x-W/2)/cam.z+cam.x,(y-H/2)/cam.z+cam.y];
G.w2s=w2s;
function limitar(){ cam.z=Math.max(zMin,Math.min(zMax,cam.z)); cam.x=Math.max(0,Math.min(M.w,cam.x)); cam.y=Math.max(-60,Math.min(M.h+60,cam.y)); }
G.irPara=function(id,z){ const c=G.AREA[id]; const z1=z||Math.max(cam.z,1.6); anim={x0:cam.x,y0:cam.y,z0:cam.z,x1:c.x,y1:c.y+(G.sheetAberta?H*.27/z1:0),z1,t:0}; };
let anim=null;
/* toque e arraste */
const ptrs=new Map(); let arrasto=null, moveu=false, pinch=null;
cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); moveu=false; anim=null;
  if(ptrs.size===1) arrasto={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};
  if(ptrs.size===2){ const [a,b]=[...ptrs.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:cam.z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,w:s2w((a.x+b.x)/2,(a.y+b.y)/2)}; arrasto=null; moveu=true; }
});
cv.addEventListener('pointermove',e=>{ if(!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size===2){ const [a,b]=[...ptrs.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y); cam.z=pinch.z*d/pinch.d; limitar();
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2; cam.x=pinch.w[0]-(mx-W/2)/cam.z; cam.y=pinch.w[1]-(my-H/2)/cam.z; limitar(); }
  else if(arrasto){ const dx=e.clientX-arrasto.x, dy=e.clientY-arrasto.y; if(Math.abs(dx)+Math.abs(dy)>7) moveu=true; if(moveu){ cam.x=arrasto.cx-dx/cam.z; cam.y=arrasto.cy-dy/cam.z; limitar(); } }
});
const fim=e=>{ const tinha=ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if(ptrs.size<2) pinch=null;
  if(tinha&&ptrs.size===0){ if(!moveu&&arrasto){ const [wx,wy]=s2w(e.clientX,e.clientY); tocar(wx,wy); } arrasto=null; } };
cv.addEventListener('pointerup',fim); cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);arrasto=null;pinch=null;});
cv.addEventListener('wheel',e=>{ e.preventDefault(); const w=s2w(e.clientX,e.clientY); cam.z*=Math.exp(-e.deltaY*.0015); limitar(); cam.x=w[0]-(e.clientX-W/2)/cam.z; cam.y=w[1]-(e.clientY-H/2)/cam.z; limitar(); },{passive:false});
G.zoom=f=>{ anim={x0:cam.x,y0:cam.y,z0:cam.z,x1:cam.x,y1:cam.y,z1:Math.max(zMin,Math.min(zMax,cam.z*f)),t:0}; };
function tocar(wx,wy){
  // célula tocada, senão o marcador mais próximo
  let hit=null;
  for(const c of M.com){ for(const r of c.cel) if(pip(wx,wy,r)) {hit=c.id;break;} if(hit) break; }
  if(!hit){ let best=1e9; for(const c of M.com){ const d=Math.hypot(c.x-wx,c.y-wy); if(d<best){best=d;hit=c.id;} } if(best*cam.z>34) hit=null; }
  G.tocouArea&&G.tocouArea(hit);
}
G.tocarArea=id=>G.tocouArea&&G.tocouArea(id);
/* efeitos */
G.fxTiros=function(de,para,cor,venceu){
  const A=G.AREA[de]||null, B=G.AREA[para];
  const ini=A?[A.x,A.y]:[B.x+ (Math.random()-.5)*80, B.y-70];
  for(let i=0;i<26;i++) fx.push({t:'bala',x0:ini[0],y0:ini[1],x1:B.x+(Math.random()-.5)*22,y1:B.y+(Math.random()-.5)*22,cor,ini:tempo+i*0.045+Math.random()*.06,dur:.32});
  for(let i=0;i<9;i++) fx.push({t:'flash',x:B.x+(Math.random()-.5)*26,y:B.y+(Math.random()-.5)*26,ini:tempo+.15+i*.11,dur:.25});
  fx.push({t:'onda',x:B.x,y:B.y,cor:venceu?cor:'#ffffff',ini:tempo+1.2,dur:.9});
};
G.fxTexto=function(id,txt,cor){ const c=G.AREA[id]; fx.push({t:'txt',x:c.x,y:c.y-14,txt,cor:cor||'#fff',ini:tempo,dur:1.8}); };
G.fxMover=function(de,para,cor){ const A=G.AREA[de],B=G.AREA[para]; for(let i=0;i<6;i++) fx.push({t:'mov',x0:A.x,y0:A.y,x1:B.x,y1:B.y,cor,ini:tempo+i*.08,dur:.7}); };
/* desenho */
function poligono(rs){ ctx.beginPath(); for(const r of rs){ ctx.moveTo(r[0][0],r[0][1]); for(let i=1;i<r.length;i++) ctx.lineTo(r[i][0],r[i][1]); ctx.closePath(); } }
function desenhar(){
  const S=G.S();
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle='#050b14'; ctx.fillRect(0,0,W,H);
  ctx.setTransform(DPR*cam.z,0,0,DPR*cam.z,DPR*(W/2-cam.x*cam.z),DPR*(H/2-cam.y*cam.z));
  if(bg) ctx.drawImage(bg,0,0,M.w,M.h);
  if(!S) return;
  const sel=G.selecionada; const jog=S.jog;
  const vizSel=sel?new Set(G.VIZ[sel]):null;
  // células
  for(const c of M.com){ const ar=S.a[c.id]; const f=S.fac[ar.dono]; const vis=G.visivel(c.id);
    const cor=f.cor; poligono(c.cel);
    let a = ar.dono==='independente'?.14:.30; if(ar.dono===jog) a=.42;
    if(!vis) a*=.55;
    ctx.fillStyle=rgba(cor,a); ctx.fill();
    ctx.lineWidth=1/cam.z*1.2; ctx.strokeStyle=rgba(cor,.55); ctx.stroke();
  }
  // fronteiras do jogador em destaque
  ctx.save(); ctx.lineWidth=2.2/cam.z; ctx.strokeStyle=rgba(S.fac[jog].cor,.95); ctx.shadowColor=S.fac[jog].cor; ctx.shadowBlur=8;
  for(const c of M.com) if(S.a[c.id].dono===jog){ poligono(c.cel); ctx.stroke(); }
  ctx.restore();
  // ligações
  ctx.lineWidth=1/cam.z; ctx.setLineDash([3/cam.z,4/cam.z]);
  for(const [a,b] of M.lig){ const A=G.AREA[a],B=G.AREA[b];
    const destaque = sel&&(a===sel||b===sel);
    const nome=M.ligNomes[a+'|'+b]||M.ligNomes[b+'|'+a];
    ctx.strokeStyle= destaque?'rgba(255,255,255,.7)': nome?'rgba(140,190,255,.35)':'rgba(255,255,255,.10)';
    ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke(); }
  ctx.setLineDash([]);
  if(cam.z>1.1){ ctx.font=`600 ${9/cam.z*1.1}px Inter`; ctx.fillStyle='rgba(150,195,255,.7)'; ctx.textAlign='center';
    for(const k in M.ligNomes){ const [a,b]=k.split('|'); const A=G.AREA[a],B=G.AREA[b]; ctx.fillText(M.ligNomes[k],(A.x+B.x)/2,(A.y+B.y)/2-4/cam.z); } }
  // seleção
  if(sel){ const c=G.AREA[sel]; poligono(c.cel); ctx.save(); ctx.lineWidth=3/cam.z; ctx.strokeStyle='#fff'; ctx.shadowColor='#fff'; ctx.shadowBlur=14; ctx.stroke(); ctx.restore();
    for(const v of G.VIZ[sel]){ const ar=S.a[v]; if(S.a[sel].dono===jog && ar.dono!==jog){ const C=G.AREA[v]; const p=.5+.5*Math.sin(tempo*5);
      ctx.beginPath(); ctx.arc(C.x,C.y,(15+p*5)/Math.sqrt(cam.z),0,7); ctx.strokeStyle=`rgba(255,80,80,${.4+p*.4})`; ctx.lineWidth=2/cam.z; ctx.stroke(); } } }
  for(const id of G.destaques){ const C=G.AREA[id]; const p=.5+.5*Math.sin(tempo*4); ctx.beginPath(); ctx.arc(C.x,C.y,(16+p*4)/Math.sqrt(cam.z),0,7); ctx.strokeStyle=`rgba(120,255,160,${.5+p*.4})`; ctx.lineWidth=2/cam.z; ctx.stroke(); }
  // marcadores
  const rz=Math.max(.55,Math.min(1.6,1/Math.sqrt(cam.z)));
  for(const c of M.com){ const ar=S.a[c.id]; const f=S.fac[ar.dono]; const vis=G.visivel(c.id);
    const r=10*rz*(1+Math.min(.45,c.pop/150));
    ctx.beginPath(); ctx.arc(c.x,c.y,r,0,7); ctx.fillStyle='rgba(8,10,14,.88)'; ctx.fill();
    ctx.lineWidth=2.2*rz; ctx.strokeStyle=f.cor; ctx.stroke();
    if(ar.dono===jog){ ctx.beginPath(); ctx.arc(c.x,c.y,r+3*rz,0,7); ctx.strokeStyle=rgba(f.cor,.5); ctx.lineWidth=1.2*rz; ctx.stroke(); }
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=`800 ${11*rz}px Inter`;
    ctx.fillText(vis?String(ar.sold):'?',c.x,c.y+.5*rz);
    // selos
    let sx=c.x+r*.85, sy=c.y-r*.85;
    if(ar.chefe&&vis){ ctx.font=`${9*rz}px sans-serif`; ctx.fillText('👑',sx,sy); sx+=0; sy-=0; }
    if(ar.dono==='policia'){ ctx.font=`${8*rz}px sans-serif`; ctx.fillText('🛡',c.x-r*.9,c.y-r*.85); }
    if(ar.ocup>0){ ctx.font=`${8*rz}px sans-serif`; ctx.fillText('🚫',c.x-r*.9,c.y+r*.9); }
    if(vis&&ar.calor>65&&f.tipo!=='policia'&&f.tipo!=='independente'){ const p=.5+.5*Math.sin(tempo*6+c.x); ctx.beginPath(); ctx.arc(c.x,c.y,r+5*rz+p*2,0,7); ctx.strokeStyle=`rgba(255,120,40,${.25+p*.3})`; ctx.lineWidth=1.5*rz; ctx.stroke(); }
    if(ar.barric&&vis){ ctx.font=`${7*rz}px sans-serif`; ctx.fillText('🧱',c.x+r*.9,c.y+r*.9); }
    // nome
    if(cam.z>1.35||c.id===sel||(cam.z>.85&&c.pop>=40)){ ctx.font=`700 ${Math.max(8,9.5*rz)}px Inter`; ctx.textBaseline='top';
      ctx.lineWidth=3*rz; ctx.strokeStyle='rgba(0,0,0,.8)'; ctx.strokeText(c.nome,c.x,c.y+r+3*rz); ctx.fillStyle= ar.dono===jog?'#fff':'rgba(235,235,240,.85)'; ctx.fillText(c.nome,c.x,c.y+r+3*rz); }
  }
  // alvo da missão
  if(G.alvoMissao){ const C=G.AREA[G.alvoMissao]; if(C){ const b=Math.sin(tempo*5)*5; ctx.font=`${22*rz}px sans-serif`; ctx.textAlign='center'; ctx.textBaseline='bottom'; ctx.fillText('👇',C.x,C.y-14*rz+b); } }
  // efeitos
  for(let i=fx.length-1;i>=0;i--){ const e=fx[i]; const k=(tempo-e.ini)/e.dur; if(k<0) continue; if(k>1){ fx.splice(i,1); continue; }
    if(e.t==='bala'){ const x=e.x0+(e.x1-e.x0)*k, y=e.y0+(e.y1-e.y0)*k; const tx=e.x0+(e.x1-e.x0)*Math.max(0,k-.25), ty=e.y0+(e.y1-e.y0)*Math.max(0,k-.25);
      ctx.strokeStyle=e.cor; ctx.lineWidth=1.6/Math.sqrt(cam.z); ctx.globalAlpha=1-k*.3; ctx.beginPath(); ctx.moveTo(tx,ty); ctx.lineTo(x,y); ctx.stroke(); ctx.globalAlpha=1; }
    else if(e.t==='flash'){ const r=(4+10*k)/Math.sqrt(cam.z); const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,r); g.addColorStop(0,`rgba(255,240,180,${1-k})`); g.addColorStop(1,'rgba(255,120,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,r,0,7); ctx.fill(); }
    else if(e.t==='onda'){ ctx.beginPath(); ctx.arc(e.x,e.y,(10+50*k)/Math.sqrt(cam.z),0,7); ctx.strokeStyle=rgba(e.cor,1-k); ctx.lineWidth=3/cam.z; ctx.stroke(); }
    else if(e.t==='txt'){ ctx.font=`800 ${13/Math.sqrt(cam.z)}px Inter`; ctx.textAlign='center'; ctx.textBaseline='bottom'; ctx.globalAlpha=1-Math.max(0,k-.6)/.4; ctx.lineWidth=3/Math.sqrt(cam.z); ctx.strokeStyle='#000'; ctx.strokeText(e.txt,e.x,e.y-k*20); ctx.fillStyle=e.cor; ctx.fillText(e.txt,e.x,e.y-k*20); ctx.globalAlpha=1; }
    else if(e.t==='mov'){ const x=e.x0+(e.x1-e.x0)*k, y=e.y0+(e.y1-e.y0)*k; ctx.beginPath(); ctx.arc(x,y,2.6/Math.sqrt(cam.z),0,7); ctx.fillStyle=e.cor; ctx.fill(); }
  }
}
let ult=performance.now();
function loop(t){ const dt=Math.min(.05,(t-ult)/1000); ult=t; tempo+=dt;
  if(anim){ anim.t=Math.min(1,anim.t+dt*2.2); const k=1-Math.pow(1-anim.t,3); cam.x=anim.x0+(anim.x1-anim.x0)*k; cam.y=anim.y0+(anim.y1-anim.y0)*k; cam.z=anim.z0+(anim.z1-anim.z0)*k; limitar(); if(anim.t>=1) anim=null; }
  desenhar(); requestAnimationFrame(loop); }
G.iniciarMapa=function(){ resize(); requestAnimationFrame(loop); };
G.enquadrar=function(ids){ if(!ids.length) return; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const id of ids){const c=G.AREA[id];x0=Math.min(x0,c.x);y0=Math.min(y0,c.y);x1=Math.max(x1,c.x);y1=Math.max(y1,c.y);}
  const z=Math.min(W/(x1-x0+260),(H-260)/(y1-y0+260),2.2); anim={x0:cam.x,y0:cam.y,z0:cam.z,x1:(x0+x1)/2,y1:(y0+y1)/2+20,z1:Math.max(zMin,z),t:0}; };
})();
