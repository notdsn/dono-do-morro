/* Dono do Morro v10 - bandeira e cor da facção: cor do mapa distinta das rivais, desenho em canvas e uso na HQ. */
(function(){
const G=window.G, D=window.DADOS;
const BAND=window.BAND={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
BAND.cores=[['Vinho','#8e1b3a'],['Laranja','#ef7d22'],['Lima','#9ccc3c'],['Esmeralda','#1fa56b'],['Turquesa','#16b2b2'],['Azul-claro','#4fc3f7'],['Índigo','#5c4fd1'],['Roxo','#9c3fc9'],['Rosa','#e8458f'],['Marrom','#8d6e4a'],['Gelo','#e6ebf0'],['Ouro velho','#b8860b']];
BAND.fundos=[['Preto','#101114'],['Chumbo','#2b2f36'],['Branco','#f1f1f1']];
BAND.desenhos=['Estrela','Faixa diagonal','Listras','Xis','Círculo','Losango','Triângulo','Moldura'];
const rgb=h=>{ h=h.replace('#',''); return [0,2,4].map(k=>parseInt(h.substr(k,2),16)); };
const dist=(a,b)=>{ const x=rgb(a),y=rgb(b); return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]); };
BAND.emUso=function(cor){ const S=G.S; return S.facs.some(F=>F.id!==S.jog&&F.viva!==false&&dist(F.cor,cor)<70); };
function estrela(c,cx,cy,r){ c.beginPath(); for(let k=0;k<10;k++){ const a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*.4:r; c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); } c.closePath(); c.fill(); }
BAND.desenhar=function(c,x,y,w,h,b){ b=b||(G.S&&G.S.bandeira)||{cor:'#d32f2f',des:0,fundo:0}; const cor=b.cor,fu=BAND.fundos[b.fundo||0][1],ct=(b.fundo===2)?'#101114':'#f1f1f1';
  c.save(); c.translate(x,y); c.beginPath(); c.rect(0,0,w,h); c.clip(); c.fillStyle=fu; c.fillRect(0,0,w,h); c.fillStyle=cor; c.strokeStyle=cor;
  switch(b.des|0){
   case 0: estrela(c,w/2,h/2+h*.03,h*.38); c.lineWidth=h*.03; c.strokeStyle=ct; c.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12); break;
   case 1: c.beginPath(); c.moveTo(0,h*.62); c.lineTo(0,h*.2); c.lineTo(w*.35,0); c.lineTo(w*.65,0); c.lineTo(0,h*.9); c.closePath(); c.moveTo(w,h*.1); c.lineTo(w,h*.8); c.lineTo(w*.7,h); c.lineTo(w*.35,h); c.closePath(); c.fill(); c.fillStyle=ct; c.fillRect(w*.47,h*.42,w*.06,h*.16); break;
   case 2: for(let k=0;k<5;k++){ if(k%2===0){ c.fillStyle=cor; c.fillRect(0,k*h/5,w,h/5); } } c.fillStyle=ct; c.fillRect(0,0,w*.28,h*.6); estrela(c,w*.14,h*.3,h*.17); break;
   case 3: c.lineWidth=h*.2; c.beginPath(); c.moveTo(0,0); c.lineTo(w,h); c.moveTo(w,0); c.lineTo(0,h); c.stroke(); c.fillStyle=ct; c.beginPath(); c.arc(w/2,h/2,h*.12,0,7); c.fill(); break;
   case 4: c.beginPath(); c.arc(w/2,h/2,h*.34,0,7); c.fill(); c.lineWidth=h*.05; c.strokeStyle=ct; c.beginPath(); c.arc(w/2,h/2,h*.42,0,7); c.stroke(); c.fillStyle=fu; c.beginPath(); c.arc(w/2,h/2,h*.14,0,7); c.fill(); break;
   case 5: c.beginPath(); c.moveTo(w/2,h*.06); c.lineTo(w*.86,h/2); c.lineTo(w/2,h*.94); c.lineTo(w*.14,h/2); c.closePath(); c.fill(); c.fillStyle=ct; c.beginPath(); c.moveTo(w/2,h*.3); c.lineTo(w*.64,h/2); c.lineTo(w/2,h*.7); c.lineTo(w*.36,h/2); c.closePath(); c.fill(); break;
   case 6: c.beginPath(); c.moveTo(0,0); c.lineTo(w*.62,h/2); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle=ct; c.fillRect(w*.7,h*.3,w*.3,h*.1); c.fillRect(w*.7,h*.6,w*.3,h*.1); break;
   default: c.lineWidth=h*.14; c.strokeRect(h*.07,h*.07,w-h*.14,h-h*.14); c.fillRect(w*.38,h*.32,w*.24,h*.36); c.fillStyle=ct; c.fillRect(w*.46,h*.44,w*.08,h*.12);
  }
  c.restore(); c.save(); c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=Math.max(1,h*.012); c.strokeRect(x,y,w,h); c.restore(); };
BAND.url=function(w,h,b){ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; BAND.desenhar(cv.getContext('2d'),0,0,w,h,b); return cv.toDataURL('image/png'); };
function padrao(){ const S=G.S,F=S.facs[S.jog]; let i=Math.max(0,BAND.cores.findIndex(c=>c[1]===F.cor)); return {cor:F.cor,des:S.jog%BAND.desenhos.length,fundo:0}; }
G.on('normalizar',S=>{ if(S.jog>=0&&!S.bandeira&&S.facs[S.jog]&&S.facs[S.jog].tipo!=='policia') S.bandeira={cor:S.facs[S.jog].cor,des:S.jog%8,fundo:0}; });
BAND.aplicar=function(b){ const S=G.S,F=S.facs[S.jog]; S.bandeira=Object.assign({},b); F.cor=b.cor; G.salvar(); };
BAND.htmlCard=function(){ const S=G.S; if(!S.bandeira||G.ehPolicia(S.jog)) return ''; const b=S.bandeira;
  return '<div class="card"><div class="lin"><img src="'+BAND.url(120,80,b)+'" alt="Bandeira" style="width:60px;height:40px;border-radius:5px;flex:none"><div class="grow"><div class="nm">Bandeira de '+esc(S.facs[S.jog].nome)+'</div><div class="sub">Desenho: '+BAND.desenhos[b.des]+'. Cor no mapa: <i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+b.cor+'"></i></div></div><button class="bt sm" data-act="bandeira">Mudar</button></div></div>'; };
BAND.abrir=function(tmp){ const S=G.S; if(G.ehPolicia(S.jog)) return; const b=tmp||Object.assign({},S.bandeira||padrao()); BAND.tmp=b;
  let h='<div style="text-align:center"><img id="bdPrev" src="'+BAND.url(300,200,b)+'" style="width:200px;height:133px;border-radius:8px" alt="Bandeira"></div><div class="sub" style="margin:8px 0 4px">Cor da facção (a cor do mapa). Cores parecidas com as de rivais ficam bloqueadas.</div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">';
  BAND.cores.forEach(([n,c])=>{ const uso=BAND.emUso(c); h+='<button class="bdc" data-c="'+c+'" '+(uso?'disabled':'')+' title="'+n+(uso?' (em uso)':'')+'" aria-label="'+n+(uso?' (em uso)':'')+'" style="height:40px;border-radius:8px;background:'+c+';border:3px solid '+(b.cor===c?'#fff':'transparent')+';opacity:'+(uso?.25:1)+'"></button>'; });
  h+='</div><div class="sub" style="margin:10px 0 4px">Desenho</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
  BAND.desenhos.forEach((n,k)=>{ h+='<button class="bdd" data-d="'+k+'" style="padding:3px;border-radius:8px;border:2px solid '+(b.des===k?'#fff':'#2a2d33')+';background:#1a1c20"><img src="'+BAND.url(96,64,Object.assign({},b,{des:k}))+'" style="width:100%;border-radius:4px;display:block" alt="'+n+'"></button>'; });
  h+='</div><div class="sub" style="margin:10px 0 4px">Fundo</div><div class="seg">'+BAND.fundos.map(([n],k)=>'<button class="bdf'+(b.fundo===k?' on':'')+'" data-f="'+k+'">'+n+'</button>').join('')+'</div>';
  UI.modal({tit:'Bandeira da facção',corpo:h,ops:[{t:'Salvar bandeira',cls:'pri',fn:()=>{ BAND.aplicar(BAND.tmp); UI.atualizar(); UI.toast('Nova bandeira no mapa.'); }},{t:'Cancelar',fn:()=>{}}],fixo:true});
  const cx=document.getElementById('mCaixa'); const rf=()=>{ UI.modal._reabre=1; };
  const reabrir=()=>{ document.getElementById('modal').classList.add('oculto'); BAND.abrir(BAND.tmp); };
  cx.querySelectorAll('.bdc').forEach(e=>e.onclick=()=>{ BAND.tmp.cor=e.dataset.c; reabrir(); });
  cx.querySelectorAll('.bdd').forEach(e=>e.onclick=()=>{ BAND.tmp.des=+e.dataset.d; reabrir(); });
  cx.querySelectorAll('.bdf').forEach(e=>e.onclick=()=>{ BAND.tmp.fundo=+e.dataset.f; reabrir(); }); };
})();
