/* Dono do Morro v9 - rivais brigando entre si: rachas, traições, alianças novas e comunidades fracas sobrando. */
(function(){
const G=window.G, T=G.T, X=G._x;
const P=G.POOL;
P['racha']=['RACHA em {f}: dissidentes tomaram {n} comunidades e deixaram {a} sem dono forte. Quem chegar primeiro leva.','{f} se dividiu. {n} comunidades ficaram na mão de um bonde dissidente, fracas e sem comando.','Briga interna em {f}: {n} comunidades saíram do controle da facção e estão à venda na bala.'];
P['traicao']=['{a} rompeu a aliança com {b} e declarou guerra aberta.','Traição: {a} virou as costas para {b}. A aliança acabou e o tiroteio começou.','{b} acusa {a} de quebrar o acordo. A aliança entre as duas facções caiu.'];
P['alianca.ia']=['{a} e {b} selaram uma aliança. As duas passam a dividir informação e a respeitar as divisas.','Acordo fechado: {a} e {b} agora são aliadas e miram nos mesmos inimigos.','{a} e {b} se uniram. O mapa das alianças mudou.'];
function ias(){ return G.S.facs.filter(F=>F.viva&&F.ia&&F.tipo!=='policia'&&F.id!==G.S.jog); }
G.on('diaNovo',()=>{ const S=G.S; if(S.ausente&&false) return; const L=ias(); const rnd=X.rnd;
  // racha: facção grande se divide
  L.forEach(F=>{ const ts=G.terrsDe(F.id); if(ts.length>=12&&S.dia>10&&rnd()<.012){ const livres=ts.filter(i=>!S.t[i].casa&&!S.t[i].qg); const n=Math.max(2,Math.floor(ts.length*.22)); const esc=livres.sort(()=>rnd()-.5).slice(0,n);
      esc.forEach(i=>{ const t=S.t[i]; t.d=-1; t.def=Math.max(2,Math.round(T[i].p/3000)); t.sol=0; t.vap=Math.floor(t.vap/2); t.ger=0; t.olh=0; t.fraca=S.dia+7; });
      X.log(G.frase('racha',{f:F.nome,n:esc.length,a:F.sigla}),'guerra',{f:F.id,manchete:true,img:'barricada'}); F.resp=Math.max(0,F.resp-6); } });
  // alianças que racham e alianças novas entre as IAs
  for(let a=0;a<L.length;a++) for(let b=a+1;b<L.length;b++){ const A=L[a],B=L[b]; const r=G.rel(A.id,B.id);
    if(r==='alianca'&&rnd()<.012){ const [x,y]=rnd()<.5?[A,B]:[B,A]; G.setRel(x.id,y.id,'guerra'); X.log(G.frase('traicao',{a:x.nome,b:y.nome}),'guerra',{manchete:true,img:'barricada'}); }
    else if(r==='tregua'&&rnd()<.01&&A.tipo===B.tipo){ G.setRel(A.id,B.id,'alianca'); X.log(G.frase('alianca.ia',{a:A.nome,b:B.nome}),'diplomacia'); } }
  S.t.forEach(t=>{ if(t.fraca&&(S.dia>t.fraca||t.d>=0)) delete t.fraca; }); });
const ee=G.estiloMapa; G.estiloMapa=function(i){ const x=ee&&ee(i); if(x) return x; const t=G.S.t[i]; if(t.fraca&&t.d<0) return {sc:'#9be37b',w:2.6}; return null; };
const ch=G.chipsExtra; G.chipsExtra=function(i){ const t=G.S.t[i]; let h=ch?ch(i):''; if(t.fraca&&t.d<0) h+='<span class="chip" style="background:#1f3b1a">Sem comando forte até o dia '+t.fraca+'</span>'; return h; };
})();
