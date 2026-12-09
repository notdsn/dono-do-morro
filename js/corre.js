/* Dono do Morro v10 - corre grande: assalto planejado em três etapas, com equipe, carro e rota. */
(function(){
const G=window.G, T=G.T, X=G._x;
const CORRE=window.CORRE={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const RR=(a,b)=>a+X.rnd()*(b-a), RI=(a,b)=>Math.floor(RR(a,b+1));
const P=G.POOL;
CORRE.jobs={
 deposito:{nome:'Depósito de distribuidora na Penha',img:'img/obj/dinheiro.webp',rew:[20000,32000],r:[.18,.22,.2],min:8,
  desc:'Um informante garante que o depósito guarda carga de bebida e cigarro e só tem dois vigilantes na madrugada.',
  et:['Levantar o movimento do depósito','Entrar e render os vigilantes','Carregar e sair antes da viatura'],
  ok:[['O levantamento fechou: troca de turno às 4h e câmera quebrada no portão dos fundos.','Dois dias de campana e o horário ficou certo.'],['Os vigilantes largaram as armas sem reagir. A equipe dominou o galpão.','A porta cedeu rápido e ninguém reagiu.'],['A carga foi pro caminhão e a equipe saiu antes de qualquer viatura aparecer.','Tudo carregado em vinte minutos. Ninguém viu a saída.']],
  ko:[['Um morador viu a campana e avisou o depósito. A equipe precisou recuar.'],['Um vigilante estava armado e o tiroteio começou. A equipe saiu no sufoco.'],['A viatura chegou antes da carga estar pronta. Foi cada um por si.']]},
 carga:{nome:'Carga de eletrônicos na Dutra',img:'img/obj/blindado.webp',rew:[30000,50000],r:[.22,.3,.28],min:12,
  desc:'Um caminhão de eletrônicos sai toda semana da zona industrial sem escolta. A janela é curta e a pista é vigiada.',
  et:['Fechar o caminhão na pista','Render o motorista e trocar a carga','Sumir pela estrada'],
  ok:[['O carro cruzou na frente e o caminhão parou sem alarde.','A abordagem foi limpa: o motorista parou ao primeiro sinal.'],['O motorista obedeceu e a carga mudou de mão em poucos minutos.','A troca de carga foi rápida, sem ferido.'],['O comboio sumiu antes de qualquer barreira e a carga chegou em segurança.','Pelas laterais da pista a equipe escapou sem ser vista.']],
  ko:[['O motorista acelerou e o caminhão passou direto. A equipe perdeu o tempo certo.'],['Havia segurança armado dentro da cabine e a abordagem virou tiroteio.'],['Uma blitz da Polícia Rodoviária pegou o comboio na saída.']]},
 forte:{nome:'Carro-forte na Zona Oeste',img:'img/obj/blindado.webp',rew:[60000,90000],r:[.3,.4,.34],min:25,
  desc:'O maior corre do mês: um carro-forte que faz a rota de arrecadação de comércio. Dinheiro vivo, segurança armada e muito risco.',
  et:['Acompanhar o trajeto do carro-forte','Fechar a via e abordar','Fugir com o dinheiro'],
  ok:[['O trajeto foi mapeado durante cinco dias e o ponto de parada ficou certo.','A equipe anotou cada horário e cada parada do carro-forte.'],['A via foi fechada em segundos e o carro-forte ficou sem saída.','A abordagem funcionou: a escolta recuou sem reagir.'],['O dinheiro foi para o carro de apoio e a equipe sumiu pelas vielas.','A fuga seguiu o plano e ninguém foi seguido.']],
  ko:[['A escolta mudou o horário e a equipe passou a manhã errada. O corre foi cancelado.'],['A escolta reagiu com fuzil. O tiroteio foi curto, mas pesado.'],['A polícia fechou as saídas da avenida e a equipe teve que se espalhar.']]}
};
CORRE.carros=[{n:'Sedan roubado',c:0,r:0,d:'Sem custo, mas não segura tiro.'},{n:'Picape reforçada',c:6000,r:-.07,d:'Mais gente e mais chapa na lataria.'},{n:'Blindado alugado',c:18000,r:-.16,d:'Segura fuzil. Caro de alugar.'}];
CORRE.rotas=[{n:'Pela via expressa',c:0,r:.06,rw:1.05,d:'Rápida, mais exposta a blitz.'},{n:'Pela mata',c:0,r:-.08,rw:.9,d:'Lenta e segura. Parte da carga se perde no caminho.'},{n:'Por vias locais',c:2500,r:-.03,rw:1,d:'Contato de morador pelas ruas de dentro.'}];
P['corre.oferta']=['{b}: apareceu um corre grande, chefe. {j}. Se quiser montar, a conversa é na aba Bocas.','Chefe, o {j} dá pra fazer. Precisa de equipe boa. Fala se vai entrar.','Chegou um serviço de peso: {j}. Dá dinheiro, mas dá risco. A decisão é tua.'];
const sobra=()=>{ const S=G.S; let n=0; G.terrsDe(S.jog).forEach(i=>{ n+=Math.max(0,S.t[i].sol-1); }); return n; };
function ofertar(){ const S=G.S,J=G.jog(); const js=Object.keys(CORRE.jobs).filter(k=>S.dia>=CORRE.jobs[k].min); if(!js.length) return; const k=js[Math.floor(X.rnd()*js.length)]; const j=CORRE.jobs[k];
  S.correOferta={job:k,dia:S.dia,ate:S.dia+6}; S.correProx=S.dia+9;
  G.fone.enviar('braco',G.frase('corre.oferta',{b:S.hist&&S.hist.braco||'Chefe',j:j.nome+': '+j.desc.charAt(0).toLowerCase()+j.desc.slice(1)}),{ops:['Vou ver o plano','Passar'],ac:'corre',dd:{job:k},prazo:5}); }
G.fone.AC.corre=function(m,k){ const S=G.S; if(k===0) return {txt:'Fechado, chefe. Na aba Bocas tem o plano pra montar a equipe.'}; delete S.correOferta; S.correProx=S.dia+8; return {txt:'Beleza, a gente passa essa. Aparece outra.'}; };
G.on('diaNovo',()=>{ const S=G.S,J=G.jog(); if(J.tipo==='policia'||S.ausente) return;
  if(S.correOferta&&S.dia>S.correOferta.ate) delete S.correOferta;
  if(!S.correOferta&&!S.correRun&&S.dia>=Math.max(8,S.correProx||0)&&sobra()>=4&&X.rnd()<.14) ofertar(); });
G.on('normalizar',S=>{ if(S.correRun){ const q=S.correRun.eq; const L=G.terrsDe(S.jog); if(L.length) S.t[L[0]].sol+=q; delete S.correRun; } if(!S.corres) S.corres={ok:0,falha:0,total:0}; });
// cálculo do risco
CORRE.riscos=function(j,p){ const S=G.S; const base=CORRE.jobs[j].r; const eq=-.025*(p.eq-4); const car=CORRE.carros[p.car].r; const rota=CORRE.rotas[p.rota].r;
  return base.map((r,k)=>clamp(r+eq+car+(k===2?rota:0),.04,.85)); };
CORRE.chance=(j,p)=>CORRE.riscos(j,p).reduce((a,r)=>a*(1-r),1);
CORRE.html=function(){ const S=G.S; const o=S.correOferta; if(!o||G.ehPolicia(S.jog)||S.correRun) return ''; const j=CORRE.jobs[o.job];
  return '<div class="sec">Corre grande</div><div class="card"><div class="lin"><img class="foto" src="'+j.img+'" alt=""><div class="grow"><div class="nm">'+esc(j.nome)+'</div><div class="sub">'+esc(j.desc)+'</div><div class="sub">Pode render de '+R$(j.rew[0])+' a '+R$(j.rew[1])+'. Proposta vale até o dia '+o.ate+'.</div></div></div><div class="acoes"><button class="bt sm amb" data-act="corre">Montar a corre</button></div></div>'; };
CORRE.abrir=function(p){ const S=G.S,J=G.jog(); const o=S.correOferta; if(!o) return UI.toast('Nenhuma proposta no momento.'); const j=CORRE.jobs[o.job]; const max=Math.min(12,sobra());
  if(max<4) return UI.toast('Precisa de pelo menos 4 soldados sobrando nas comunidades.');
  p=p||{eq:Math.min(4,max),car:0,rota:0}; if(p.eq>max) p.eq=max; CORRE.p=p; const eqs=[4,8,12].filter(n=>n<=max); const ch=Math.round(CORRE.chance(o.job,p)*100); const custo=CORRE.carros[p.car].c+CORRE.rotas[p.rota].c;
  const opt=(arr,key,sel,fmtf)=>'<div class="seg" style="margin:4px 0">'+arr.map((a,k)=>'<button class="cr_'+key+(sel===k?' on':'')+'" data-k="'+k+'">'+fmtf(a,k)+'</button>').join('')+'</div>';
  let h='<p>'+esc(j.desc)+'</p><div class="sub">Equipe (soldados que saem das comunidades)</div><div class="seg" style="margin:4px 0">'+eqs.map(n=>'<button class="cr_eq'+(p.eq===n?' on':'')+'" data-k="'+n+'">'+n+' homens</button>').join('')+'</div>'+
   '<div class="sub">Carro</div>'+opt(CORRE.carros,'car',p.car,a=>esc(a.n)+(a.c?'<br><small>'+R$(a.c)+'</small>':'<br><small>sem custo</small>'))+'<div class="sub">'+esc(CORRE.carros[p.car].d)+'</div>'+
   '<div class="sub" style="margin-top:8px">Rota de fuga</div>'+opt(CORRE.rotas,'rota',p.rota,a=>esc(a.n)+(a.c?'<br><small>'+R$(a.c)+'</small>':'<br><small>sem custo</small>'))+'<div class="sub">'+esc(CORRE.rotas[p.rota].d)+'</div>'+
   '<div class="kv" style="margin-top:10px"><div><small>Chance de dar certo</small><b class="'+(ch>=55?'g':ch<35?'r':'')+'">'+ch+'%</b></div><div><small>Gasto</small><b>'+R$(custo)+'</b></div><div><small>Pode render</small><b class="g">'+R$(j.rew[0])+' +</b></div></div><p class="sub">Se der errado, soldados podem morrer ou ser presos e o calor sobe. A decisão de seguir ou sair vem a cada etapa.</p>';
  UI.modal({img:j.img,tit:j.nome,corpo:h,ops:[{t:'Executar a corre'+(custo?' ('+R$(custo)+')':''),cls:'pri',fn:()=>CORRE.executar()},{t:'Agora não',fn:()=>{}}],fixo:true});
  const cx=document.getElementById('mCaixa'); const re=()=>{ document.getElementById('modal').classList.add('oculto'); CORRE.abrir(CORRE.p); };
  cx.querySelectorAll('.cr_eq').forEach(b=>b.onclick=()=>{ CORRE.p.eq=+b.dataset.k; re(); }); cx.querySelectorAll('.cr_car').forEach(b=>b.onclick=()=>{ CORRE.p.car=+b.dataset.k; re(); }); cx.querySelectorAll('.cr_rota').forEach(b=>b.onclick=()=>{ CORRE.p.rota=+b.dataset.k; re(); }); };
CORRE.executar=function(){ const S=G.S,J=G.jog(),p=CORRE.p,o=S.correOferta; if(!o) return; const custo=CORRE.carros[p.car].c+CORRE.rotas[p.rota].c;
  if(custo>0&&!X.gastar(J.id,custo,'Corre')){ UI.toast('Dinheiro não dá para esse plano.'); return CORRE.abrir(p); }
  // tira a equipe das comunidades com mais soldados
  let falta=p.eq; const orig=[]; G.terrsDe(J.id).sort((a,b)=>S.t[b].sol-S.t[a].sol).forEach(i=>{ if(falta<=0) return; const q=Math.min(falta,Math.max(0,S.t[i].sol-1)); if(q>0){ S.t[i].sol-=q; falta-=q; orig.push([i,q]); } });
  S.correRun={job:o.job,eq:p.eq,orig,custo}; CORRE.run={job:o.job,eq:p.eq,vivos:p.eq,presos:0,mortos:0,p:Object.assign({},p),r:CORRE.riscos(o.job,p),k:0,orig};
  delete S.correOferta; G.salvar(); UI.atualizar(); CORRE.etapa(); };
function devolver(run,vivos){ const S=G.S; let sobra=vivos; run.orig.forEach(([i,q])=>{ if(sobra<=0) return; const n=Math.min(q,sobra); const t=S.t[i]; if(t.d===S.jog){ t.sol+=n; sobra-=n; } }); if(sobra>0){ const L=G.terrsDe(S.jog); if(L.length) S.t[L[0]].sol+=sobra; } }
function origemPop(){ const S=G.S; return G.terrsDe(S.jog).sort((a,b)=>T[b].p-T[a].p)[0]; }
function fechar(ok,parcial,msg,vol){ const S=G.S,J=G.jog(),r=CORRE.run,j=CORRE.jobs[r.job]; let rec=0;
  if(ok||parcial){ rec=Math.round(RR(j.rew[0],j.rew[1])*CORRE.rotas[r.p.rota].rw*(parcial?.35:1)/100)*100; J.caixa+=rec; }
  devolver(r,r.vivos); if(r.presos>0) X.addPresos(J.id,r.presos); const o=origemPop(); if(o!=null) S.t[o].calor=Math.min(100,S.t[o].calor+(ok?6:parcial?10:vol?3:16));
  delete S.correRun; S.correProx=S.dia+8+RI(0,5); S.corres=S.corres||{ok:0,falha:0,total:0}; if(ok||parcial){ S.corres.ok++; S.corres.total+=rec; J.resp+=ok?3:1; if(G.xp) G.xp(ok?120:40,'corre'); } else if(!vol){ S.corres.falha++; J.resp=Math.max(0,J.resp-1); }
  const baixas=r.mortos+r.presos; const resumo=(ok?'Corre concluído: '+j.nome+'. Rendeu '+R$(rec)+(baixas?' e custou '+r.mortos+' morto(s) e '+r.presos+' preso(s).':'.'):(vol?'Corre cancelado antes de começar a agir: '+j.nome+'.':parcial?'Corre interrompido no meio: '+j.nome+'. A equipe saiu com '+R$(rec)+'.':'Corre fracassado: '+j.nome+'. '+r.mortos+' morto(s) e '+r.presos+' preso(s).'));
  X.log(resumo,ok?'queda':'guerra',{manchete:ok&&rec>=40000,img:ok?'dinheiro':'soldado'}); G.salvar(); UI.atualizar();
  UI.modal({img:j.img,tit:ok?'Deu certo':(parcial?'Saiu com parte':(vol?'Equipe recuou':'Deu errado')),corpo:'<p>'+esc(msg)+'</p><div class="kv"><div><small>Entrou</small><b class="'+(rec?'g':'')+'">'+R$(rec)+'</b></div><div><small>Mortos</small><b class="'+(r.mortos?'r':'')+'">'+r.mortos+'</b></div><div><small>Presos</small><b class="'+(r.presos?'r':'')+'">'+r.presos+'</b></div></div>',ops:[{t:'Voltar ao morro',cls:'pri',fn:()=>{}}],fixo:true}); }
CORRE.etapa=function(){ const r=CORRE.run,j=CORRE.jobs[r.job],k=r.k; const ok=X.rnd()>=r.r[k];
  const pick=a=>a[Math.floor(X.rnd()*a.length)];
  if(!ok){ const mort=Math.min(r.vivos-1,RI(1,Math.max(1,Math.floor(r.eq/4))+k)); const pres=k>=1?Math.min(r.vivos-mort-0,RI(0,1)):0; r.mortos+=Math.max(0,mort); r.presos+=pres; r.vivos-=Math.max(0,mort)+pres; return fechar(false,false,j.et[k]+': '+pick(j.ko[k])); }
  // sorte pequena de baixa mesmo quando dá certo
  if(k>=1&&X.rnd()<.12&&r.vivos>2){ r.mortos++; r.vivos--; }
  const txt=pick(j.ok[k]);
  if(k===2) return fechar(true,false,txt);
  UI.modal({img:j.img,tit:'Etapa '+(k+1)+' de 3: '+j.et[k],corpo:'<p>'+esc(txt)+'</p><p class="sub">Equipe: '+r.vivos+' homem(ns).'+(k===1?' Sair agora ainda rende uma parte do que foi pego.':' Sair agora não rende nada, mas ninguém se machuca.')+'</p><p>Próxima etapa: <b>'+esc(j.et[k+1])+'</b>. Risco desta etapa: '+Math.round(r.r[k+1]*100)+'%.</p>',ops:[{t:'Seguir em frente',cls:'pri',fn:()=>{ r.k++; CORRE.etapa(); }},{t:'Sair agora',fn:()=>fechar(false,k===1,k===1?'A equipe saiu com a parte que deu para levar.':'A equipe desistiu antes de se expor.',k===0)}],fixo:true}); };
})();
