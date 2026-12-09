/* Dono do Morro v3 - tela do celular: conversas com escolhas, chefes rivais e a história. */
(function(){
const G=window.G, UI=window.UI, T=window.TERR.t;
const $=id=>document.getElementById(id);
const fmt=v=>Math.round(v).toLocaleString('pt-BR');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function dataDo(d){ const x=new Date(2026,0,4+d); return x.getDate()+' '+MESES[x.getMonth()]; }
const ICO={
 voltar:'<path d="M15 5l-7 7 7 7"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
 fone:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.5h3"/>',
 lido:'<path d="M2 13l4 4 8-9M10 16l1 1 8-9"/>'
};
const ic=n=>'<svg class="ic" viewBox="0 0 24 24">'+ICO[n]+'</svg>';
let tela='lista', aba='conversas', chat=null;
const F={};
window.FONE=F;
function som(n){ try{ G.som&&G.som[n]&&G.som[n](); }catch(e){} }
F.badge=function(){ const b=$('btFone'); if(!b||!G.S) return; const n=G.fone.naoLidas(); let s=b.querySelector('.badge'); if(n){ if(!s){ s=document.createElement('span'); s.className='badge'; b.appendChild(s); } s.textContent=n>9?'9+':n; b.classList.add('tem'); } else { if(s) s.remove(); b.classList.remove('tem'); } };
F.abrir=function(c){ som('clique'); $('fone').classList.remove('oculto'); if(c){ chat=c; tela='chat'; } else tela='lista'; render(); };
F.fechar=function(){ $('fone').classList.add('oculto'); F.badge(); UI.atualizar&&UI.atualizar(); };
F.avisarNovas=function(){ const S=G.S; if(!S||!S.fone) return; const n=S.fone.novas||0; if(!n) return; S.fone.novas=0; const c=S.fone.ultimo; const inf=c?G.fone.info(c):null;
  som('vibra'); F.badge(); const b=$('btFone'); if(b){ b.classList.remove('vibra'); void b.offsetWidth; b.classList.add('vibra'); }
  if(inf) UI.toast((n>1?n+' mensagens novas. Última: ':'Mensagem de ')+inf.n); };
function hora(){ const S=G.S; return S&&S.noite?'22:40':'09:15'; }
function render(){
  const S=G.S; if(!S) return; $('fnHora').textContent=hora();
  const el=$('fnTela');
  if(tela==='chat'&&chat){ el.innerHTML=htmlChat(chat); ligarChat(); return; }
  el.innerHTML=htmlLista(); ligarLista();
}
function htmlLista(){
  const S=G.S; let h='<div class="fn-top"><div class="fn-tit">Mensagens</div><button class="fn-bt" id="fnFechar" aria-label="Fechar">'+ic('x')+'</button></div>';
  h+='<div class="fn-abas">'+[['conversas','Conversas'],['chefes','Chefes'],['historia','História']].map(([k,t])=>'<button data-a="'+k+'" class="'+(aba===k?'on':'')+'">'+t+(k==='conversas'&&G.fone.naoLidas()?' <i>'+G.fone.naoLidas()+'</i>':'')+'</button>').join('')+'</div><div class="fn-corpo">';
  if(aba==='conversas'){
    const L=Object.keys(S.fone.c).map(k=>({k,ch:S.fone.c[k]})).filter(x=>x.ch.m.length).sort((a,b)=>b.ch.u-a.ch.u);
    if(!L.length) h+='<div class="fn-vazio">Nenhuma conversa ainda. Os recados chegam aqui conforme os dias passam.</div>';
    L.forEach(({k,ch})=>{ const inf=G.fone.info(k); const u=ch.m[ch.m.length-1]; const pend=ch.m.some(m=>m.ops&&m.r==null);
      h+='<button class="fn-item" data-c="'+k+'"><img src="'+inf.f+'" alt=""><div class="fn-it"><div class="fn-l1"><b>'+esc(inf.n)+'</b><small class="'+(ch.nl?'g':'')+'">'+(u.d===S.dia?u.h:'Dia '+u.d)+'</small></div><div class="fn-l2"><span>'+(u.de===1?ic('lido'):'')+esc(u.t.length>70?u.t.slice(0,70)+'…':u.t)+'</span>'+(ch.nl?'<i>'+ch.nl+'</i>':(pend?'<em>responder</em>':''))+'</div></div></button>'; });
  } else if(aba==='chefes') h+=htmlChefes();
  else h+=htmlHistoria();
  return h+'</div>';
}
function htmlChefes(){
  const S=G.S; const J=G.jog(); let h='<div class="fn-nota">Cada chefe tem um jeito e lembra do que você fez. Ódio alto vira vingança. Tome o QG de um chefe para derrubá-lo.</div>';
  Object.keys(S.chefes).map(Number).forEach(f=>{ const C=S.chefes[f], Fa=S.facs[f]; if(!Fa.viva&&!C.vivo) return; const P=G.PERS[C.per]||{nome:C.per,desc:''};
    h+='<div class="fn-chefe'+(C.vivo?'':' caiu')+'"><div class="fn-ch1"><img src="img/chefes2/c'+C.foto+'.webp" alt="" style="--fc:'+Fa.cor+'"><div><b>'+esc(C.nome)+'</b><small style="color:'+Fa.cor+'">'+esc(Fa.nome)+'</small><span class="fn-per">'+esc(P.nome)+(C.ger>1?' · '+C.ger+'º chefe':'')+'</span></div></div>';
    if(!C.vivo){ h+='<div class="fn-sub">Fora do comando. '+(C.caos>0?'A facção está em disputa: '+C.caos+' dia(s) até alguém assumir.':'')+'</div></div>'; return; }
    h+='<div class="fn-sub">'+esc(C.bio||P.desc)+'</div><div class="fn-sub">'+esc(P.desc)+'</div>';
    h+='<div class="fn-odio"><span>Ódio de você</span><div class="barra"><i style="width:'+Math.round(C.rancor)+'%"></i></div><b>'+Math.round(C.rancor)+'</b></div>';
    if(C.furia>0) h+='<div class="fn-sub r"><b>Em fúria: '+C.furia+' dia(s). Vai atacar você.</b></div>';
    if(C.qg>=0) h+='<div class="fn-sub">QG: <a href="#" data-qg="'+C.qg+'">'+esc(T[C.qg].n)+'</a>'+(S.t[C.qg].d===f?'':'')+'</div>';
    if(C.mem.length) h+='<div class="fn-mem">'+C.mem.slice(-3).reverse().map(m=>'<div>Dia '+m.d+': '+esc(m.t)+'</div>').join('')+'</div>';
    h+='<button class="fn-bt2" data-c="f'+f+'">Abrir conversa</button></div>'; });
  if(window.NEM) h+=NEM.html();
  return h;
}
function htmlHistoria(){
  const S=G.S; const L=G.arco(); let h='<div class="fn-nota">Os capítulos da sua história. Cada um abre com um acontecimento importante.</div>';
  L.forEach((c,k)=>{ const feito=S.hist.feitos[c.id]; const atual=k===S.hist.cap; h+='<div class="fn-cap'+(feito?' ok':(atual?' at':''))+'"><span>'+(k+1)+'</span><div><b>'+esc(c.tit)+'</b><small>'+(feito?'Dia '+feito+' · ':'')+(feito||atual?esc(c.txt):'Ainda bloqueado.')+'</small></div></div>'; });
  if(S.hist.quedas.length){ h+='<div class="fn-sec">Chefes que caíram</div>'; S.hist.quedas.slice().reverse().forEach(q=>{ h+='<div class="fn-sub">Dia '+q.d+': '+esc(q.nome)+' ('+esc(S.facs[q.f].sigla)+') '+(q.modo==='preso'?'preso':'perdeu o comando')+(q.quem==='jog'?' por você':'')+'.</div>'; }); }
  return h;
}
function ligarLista(){
  $('fnFechar').onclick=F.fechar;
  document.querySelectorAll('#fnTela .fn-abas button').forEach(b=>b.onclick=()=>{ aba=b.dataset.a; som('clique'); render(); });
  document.querySelectorAll('#fnTela [data-c]').forEach(b=>b.onclick=()=>{ chat=b.dataset.c; tela='chat'; som('clique'); render(); });
  document.querySelectorAll('#fnTela [data-qg]').forEach(a=>a.onclick=e=>{ e.preventDefault(); F.fechar(); UI.verNoMapa(+a.dataset.qg); });
}
function htmlChat(c){
  const S=G.S; const inf=G.fone.info(c); G.fone.ler(c); const ch=S.fone.c[c]||{m:[]};
  let h='<div class="fn-top chat"><button class="fn-bt" id="fnVoltar" aria-label="Voltar">'+ic('voltar')+'</button><img src="'+inf.f+'" alt=""><div class="fn-ct"><b>'+esc(inf.n)+'</b><small>'+esc(inf.sub||'')+'</small></div><button class="fn-bt" id="fnFechar" aria-label="Fechar">'+ic('x')+'</button></div><div class="fn-msgs" id="fnMsgs">';
  let dia=-1;
  ch.m.forEach(m=>{ if(m.d!==dia){ dia=m.d; h+='<div class="fn-dia">Dia '+m.d+' · '+dataDo(m.d)+'</div>'; }
    if(m.de===2){ h+='<div class="fn-sis">'+esc(m.t)+'</div>'; return; }
    h+='<div class="fn-b '+(m.de===1?'eu':'eles')+'"><p>'+esc(m.t)+'</p><small>'+m.h+(m.de===1?' '+ic('lido'):'')+'</small></div>';
    if(m.ops&&m.r==null) h+='<div class="fn-ops">'+m.ops.map((o,k)=>'<button data-m="'+m.id+'" data-k="'+k+'">'+esc(o)+'</button>').join('')+'<small>Sem resposta até o dia '+m.ate+', vale: '+esc(m.ops[m.pad])+'.</small></div>'; });
  h+='</div><div class="fn-rodape">'+(ch.m.some(m=>m.ops&&m.r==null)?'Escolha uma resposta acima.':'Só dá para responder quando chega uma proposta.')+'</div>';
  return h;
}
function ligarChat(){
  $('fnVoltar').onclick=()=>{ tela='lista'; som('clique'); render(); };
  $('fnFechar').onclick=F.fechar;
  const box=$('fnMsgs'); box.scrollTop=box.scrollHeight;
  document.querySelectorAll('#fnTela .fn-ops button').forEach(b=>b.onclick=()=>{
    som('clique'); const r=G.fone.responder(chat,+b.dataset.m,+b.dataset.k);
    render(); UI.atualizar&&UI.atualizar(); F.badge();
    if(r&&r.res){ if(r.res.tipo==='apoio') UI.mostrarApoio(r.res.r,r.res.p,()=>{ render(); }); else if(r.res.tipo==='foco') UI.toast('Veja '+T[r.res.i].n+' no mapa.'); }
    if(r&&r.pago) som('dinheiro');
  });
}
function iniciar(){
  const b=$('btFone'); if(b){ b.innerHTML=ic('fone'); b.onclick=()=>F.abrir(); }
}
iniciar();
})();
