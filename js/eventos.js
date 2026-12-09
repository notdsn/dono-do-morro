/* Dono do Morro v3 - acontecimentos do Rio (mudam as regras por alguns dias), missões diárias e semanais e conquistas. */
(function(){
const G=window.G, T=G.T;
const UI=()=>window.UI;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const rnd=()=>G._x.rnd(), pick=a=>a[Math.floor(rnd()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const pol=()=>G.jog().tipo==='policia';
const ehJ=f=>G.S&&f===G.S.jog;

/* ---------------- acontecimentos ---------------- */
const EV={
 carnaval:{n:'Carnaval',img:'carnaval',dur:6,
   txt:'A cidade para. Blocos na rua, desfile na Sapucaí e turista em todo canto. A polícia está concentrada no Centro e na Zona Sul.',
   crime:['Venda nas bocas +40%','Calor sobe 30% mais devagar','Chance de operação -40%','Ataques 10% mais fracos (tropa nos blocos)'],
   pol:['Efetivo no policiamento do Carnaval: operações 10% mais fracas','Verba extra do Estado +20%'],
   mods:{receita:1.4,calor:.7,operacao:.6,ataque:.9,verba:1.2}},
 jogo:{n:'Final no Maracanã',img:'jogo',dur:2,
   txt:'Final do Campeonato Carioca no Maracanã. O morro para na frente da TV e a Grande Tijuca enche de torcida.',
   crime:['Venda +20% (+50% na Grande Tijuca)','Chance de operação -50%'],pol:['Batalhões no entorno do estádio: operações 10% mais fracas'],
   mods:{receita:1.2,receitaZ:{z:'Grande Tijuca',v:1.25},operacao:.5,ataque:.9}},
 copa:{n:'Final da Copa',img:'jogo',dur:3,
   txt:'O Brasil na final da Copa do Mundo. Telão na quadra, churrasco na laje e a cidade inteira parada no dia do jogo.',
   crime:['Venda +30%','Chance de operação -50%','Ataques 15% mais fracos'],pol:['Operações 15% mais fracas','Verba extra +10%'],
   mods:{receita:1.3,operacao:.5,ataque:.85,verba:1.1}},
 enchente:{n:'Temporal e enchente',img:'enchente',dur:3,
   txt:'Chuva forte, deslizamento em encosta e rua alagada. A Defesa Civil está nos morros e ninguém sobe com facilidade.',
   crime:['Venda -35%','Ataques 25% mais fracos','Chance de operação -70%'],pol:['Operações 25% mais fracas','Respeito +3 se ajudar na Defesa Civil'],
   mods:{receita:.65,ataque:.75,operacao:.3}},
 megaop:{n:'Megaoperação do Estado',img:'megaop',dur:4,
   txt:'O governo do Estado lança uma força-tarefa com BOPE, blindados e helicóptero. A zona escolhida vai ter operação todo dia.',
   crime:['Na zona da operação: chance de operação x3 e calor +50%','Fora dela, a polícia está ocupada: operação -30%'],pol:['Força-tarefa: operações 25% mais fortes na zona','Verba extra +50%'],
   mods:{zona:true,verba:1.5}},
 eleicao:{n:'Semana da eleição',img:'eleicao',dur:7,
   txt:'Campanha nas ruas. Candidato sobe o morro pedindo voto e o governo evita operação grande para não virar manchete.',
   crime:['Chance de operação -50%','Vereador oferece dinheiro pelo curral eleitoral','Propostas de acordo +15%'],pol:['Verba extra do Estado +10%'],
   mods:{operacao:.5,proposta:1.15,verba:1.1}},
 reveillon:{n:'Réveillon',img:'reveillon',dur:3,
   txt:'Fogos em Copacabana, cidade lotada e festa em toda laje. A PM está na orla.',
   crime:['Venda +50%','Calor +20%','Chance de operação -50%'],pol:['Efetivo na orla: operações 10% mais fracas','Verba extra +30%'],
   mods:{receita:1.5,calor:1.2,operacao:.5,ataque:.9,verba:1.3}}
};
G.EVRIO=EV;
function agenda(S){ // dias de início
  if(S.rapido) return [{id:'carnaval',d:5},{id:'enchente',d:11},{id:'megaop',d:17},{id:'jogo',d:23},{id:'eleicao',d:28},{id:'reveillon',d:36}];
  return [{id:'carnaval',d:40},{id:'jogo',d:63},{id:'copa',d:194},{id:'eleicao',d:266},{id:'reveillon',d:360}];
}
G.on('normalizar',S=>{ if(!S.evt) S.evt={at:null,feitos:{},ult:0}; if(!S.miss) S.miss={dia:null,sem:null,cont:{}}; if(!S.conq) S.conq={}; if(!S.cont) S.cont={}; });
const at=()=>{ const S=G.S; const e=S&&S.evt&&S.evt.at; return e&&S.dia<=e.fim?e:null; };
G.evAtual=()=>{ const e=at(); return e?Object.assign({def:EV[e.id]},e):null; };
function m(k){ const e=at(); if(!e) return null; const v=EV[e.id].mods[k]; return v==null?null:v; }
G.addMod('receita',(d,i)=>{ if(!ehJ(d)&&!(G.S&&G.S.facs[d]&&G.S.facs[d].ia)) return 1; const e=at(); if(!e) return 1; const M=EV[e.id].mods; let v=M.receita||1; if(M.receitaZ&&T[i].z===M.receitaZ.z) v*=M.receitaZ.v; return v; });
G.addMod('calor',(d,i)=>{ const e=at(); if(!e) return 1; const M=EV[e.id].mods; if(M.zona) return T[i].z===e.z?1.5:1; return M.calor||1; });
G.addMod('operacao',(d,i)=>{ const e=at(); if(!e) return 1; const M=EV[e.id].mods; if(M.zona) return T[i].z===e.z?3:.7; return M.operacao||1; });
G.addMod('ataque',(f,i)=>{ const e=at(); if(!e) return 1; const M=EV[e.id].mods; if(M.zona) return G.S.facs[f].tipo==='policia'&&T[i].z===e.z?1.25:1; return M.ataque||1; });
G.addMod('verba',f=>{ const v=m('verba'); return v||1; });
G.addMod('proposta',()=>m('proposta')||1);
function zonaAlvo(){ const S=G.S,J=G.jog(); const cont={}; const dono=pol()?(i=>S.t[i].d>=0&&!G.ehPolicia(S.t[i].d)):(i=>S.t[i].d===J.id);
  S.t.forEach((t,i)=>{ if(dono(i)) cont[T[i].z]=(cont[T[i].z]||0)+1; }); const L=Object.keys(cont).sort((a,b)=>cont[b]-cont[a]); return L.length?(rnd()<.7?L[0]:pick(L)):'Zona Norte'; }
function iniciarEv(id){ const S=G.S, d=EV[id]; const e={id,ini:S.dia,fim:S.dia+d.dur-1}; if(d.mods.zona) e.z=zonaAlvo(); S.evt.at=e; S.evt.feitos[id]=(S.evt.feitos[id]||0)+1; S.evt.ult=S.dia;
  G._x.log((d.n.toUpperCase())+': '+d.txt+(e.z?' Zona escolhida: '+e.z+'.':''),'evento',{img:d.img,manchete:true});
  S.pend.push({tipo:'rioev',id}); avisoFone(id,e); G.emit('rioEvento',e); }
function avisoFone(id,e){ const F=G.fone; if(!F) return; const P=pol();
  const txt={carnaval:P?'Coronel, todo o efetivo extra vai para o Carnaval. Operação grande só depois da Quarta-feira de Cinzas.':'Chefe, Carnaval chegou. A boca vai vender como nunca. A PM está toda na Sapucaí e nos blocos.',
   jogo:P?'Dia de final no Maracanã. Os batalhões da Tijuca estão no entorno do estádio.':'Final no Maracanã. O morro inteiro na frente da TV. Dia bom pra vender, ruim pra guerra.',
   copa:P?'Final da Copa. O governador pediu cidade calma no dia do jogo.':'Brasil na final! Telão na quadra e churrasco na laje. Ninguém quer guerra hoje.',
   enchente:P?'Defesa Civil pede apoio da PM nas encostas. As operações vão ficar mais difíceis com a chuva.':'Chefe, o temporal derrubou barraco e alagou a entrada. Tá difícil até de vender.',
   megaop:P?'Secretaria confirma: força-tarefa na '+(e.z||'')+' por quatro dias. Verba extra liberada.':'Papo sério: o Estado vai fazer megaoperação na '+(e.z||'')+'. Esconde o que der e reforça a contenção.',
   eleicao:P?'Coronel, semana de eleição. Operação em área de campanha vira escândalo. Cuidado.':'Semana de eleição. Os políticos estão subindo o morro atrás de voto.',
   reveillon:P?'Réveillon: efetivo na orla de Copacabana. Verba extra para horas-extras.':'Réveillon chegando. Festa em toda laje e a venda vai lá em cima.'}[id];
  F.enviar(P?'sec':'braco',txt,{});
  if(id==='eleicao'&&!P){ const v=Math.round((20000+G.terrsDe(G.S.jog).length*2500)/1000)*1000; F.enviar('ver','Preciso dos votos das tuas comunidades. Fecha comigo: '+R$(v)+' agora e meu pessoal faz campanha lá dentro. Ninguém mexe com a tua boca enquanto eu estiver na campanha.',{ops:['Fechar o curral ('+R$(v)+')','Recusar'],ac:'ev',dd:{k:'curral',v},prazo:3}); }
  if(id==='enchente'&&P) F.enviar('sec','A Defesa Civil pede efetivo para ajudar nas encostas. Mandar 10 policiais da reserva?',{ops:['Mandar ajuda','Manter na reserva'],ac:'ev',dd:{k:'defcivil'},prazo:2});
}
if(G.fone&&G.fone.AC){ G.fone.AC.ev=function(m,k){ const S=G.S,J=G.jog(),d=m.dd;
  if(d.k==='curral'){ if(k!==0) return {txt:'Depois não reclama quando a polícia subir.'}; J.caixa+=d.v; G.terrsDe(J.id).forEach(i=>S.t[i].calor=clamp(S.t[i].calor+12,0,100)); G._x.log('Você fechou o curral eleitoral com o Vereador Almeida: '+R$(d.v)+'. As áreas esquentaram com a movimentação.','esquema'); return {txt:'Fechado. O dinheiro chega hoje.',pago:-d.v}; }
  if(d.k==='defcivil'){ if(k!==0) return {}; const q=Math.min(10,J.reserva||0); J.reserva-=q; S.feridos.push({f:J.id,q,dias:3}); J.resp+=3; return {txt:'A população agradece. Respeito +3.',sis:true}; }
  return {}; }; }
G.on('diaNovo',()=>{ const S=G.S; if(!S.evt) return; const e=S.evt.at;
  if(e&&S.dia>e.fim){ G._x.log('Fim de '+EV[e.id].n+'. As regras voltam ao normal.','evento',{img:EV[e.id].img}); S.evt.at=null; }
  if(S.evt.at) return;
  const ag=agenda(S).find(x=>S.dia>=x.d&&S.dia<x.d+EV[x.id].dur&&!S.evt.feitos[x.id]); if(ag) return iniciarEv(ag.id);
  if(S.dia-S.evt.ult<8) return;
  const lim=S.rapido?0:1; // aleatórios
  if(S.dia>=10&&S.dia<=110&&(S.evt.feitos.enchente||0)<2+lim&&rnd()<.035) return iniciarEv('enchente');
  if(S.dia>=30&&rnd()<.022&&(S.evt.feitos.megaop||0)<6) return iniciarEv('megaop');
});

/* ---------------- missões ---------------- */
const MD={ // diárias
 tomar:{c:1,t:'Tome {m} comunidade hoje',m:()=>1,r:()=>6000,xp:40,crime:1},
 rota:{c:1,t:'Vença uma invasão escolhendo a entrada',m:()=>1,r:()=>5000,xp:35},
 lucro:{c:1,t:'Feche o dia com lucro de {r}',m:()=>Math.max(2000,Math.round(Math.abs(G.jog().saldoDia||3000)*1.2/500)*500),r:v=>Math.round(v*.8/500)*500,xp:30,crime:1},
 fone:{c:1,t:'Responda {m} mensagens no celular',m:()=>2,r:()=>3000,xp:20},
 segurar:{c:1,t:'Segure uma operação da polícia',m:()=>1,r:()=>7000,xp:45,crime:1,raro:1},
 operacao:{c:1,t:'Vença {m} operações hoje',m:()=>2,r:()=>6000,xp:40,pol:1},
 apreender:{c:1,t:'Apreenda {m} armas hoje',m:()=>3,r:()=>5000,xp:40,pol:1},
 upp:{c:1,t:'Instale uma UPP',m:()=>1,r:()=>8000,xp:45,pol:1,raro:1}
};
const MS={ // semanais
 tomar5:{t:'Tome {m} comunidades nesta semana',m:()=>5,r:()=>30000,xp:150,crime:1},
 chefe:{t:'Derrube um chefe rival nesta semana',m:()=>1,r:()=>60000,xp:250},
 caixa:{t:'Chegue a {r2} de caixa',m:()=>Math.round((G.jog().caixa*1.5+50000)/10000)*10000,r:()=>25000,xp:120},
 op6:{t:'Vença {m} operações nesta semana',m:()=>6,r:()=>30000,xp:150,pol:1},
 apr15:{t:'Apreenda {m} armas nesta semana',m:()=>15,r:()=>30000,xp:150,pol:1},
 rotas3:{t:'Vença {m} invasões escolhendo a entrada',m:()=>3,r:()=>20000,xp:120},
 ordens:{t:'Cumpra {m} ordem do chefão nesta semana',m:()=>1,r:()=>15000,xp:120,crime:1,hier:1}
};
function serve(d){ if(d.hier&&!(G.superior&&G.superior()>=0)) return false; return pol()?!d.crime:!d.pol; }
function criar(def,id){ const meta=def.m(); const rec=def.r(meta); const txt=def.t.replace('{m}',meta).replace('{r}',R$(meta)).replace('{r2}',R$(meta)); return {id,t:txt,meta,prog:0,rec,xp:def.xp,ok:false}; }
function novasDiarias(){ const S=G.S; const L=Object.keys(MD).filter(k=>serve(MD[k])&&(!MD[k].raro||rnd()<.5)); const esc=[]; while(esc.length<2&&L.length){ const k=L.splice(Math.floor(rnd()*L.length),1)[0]; esc.push(criar(MD[k],k)); } S.miss.dia={d:S.dia,L:esc}; }
function novaSemanal(){ const S=G.S; const L=Object.keys(MS).filter(k=>serve(MS[k])); const k=pick(L); S.miss.sem={ini:S.dia,fim:S.dia+6,L:[criar(MS[k],k)]}; }
function todas(){ const S=G.S; return [].concat(S.miss.dia?S.miss.dia.L:[],S.miss.sem?S.miss.sem.L:[]); }
G.missProg=(id,v)=>prog(id,v);
function prog(id,v,abs){ const S=G.S; if(!S||!S.miss) return; todas().forEach(x=>{ if(x.ok||x.id!==id) return; x.prog=abs?Math.max(x.prog,v):x.prog+v; if(x.prog>=x.meta) cumprir(x); }); }
function cumprir(x){ const S=G.S,J=G.jog(); x.ok=true; x.prog=x.meta; J.caixa+=x.rec; if(G.xp) G.xp(x.xp,'missao'); S.cont.missoes=(S.cont.missoes||0)+1;
  G._x.log(G.vari(['Missão cumprida: ','Serviço feito: ','Meta batida: ','Encomenda entregue: '])+x.t+'. Recompensa: '+R$(x.rec)+' e '+x.xp+' XP.','evento',{img:'dinheiro'});
  const u=UI(); if(u&&u.toast){ som('dinheiro'); u.toast('Missão cumprida: +'+R$(x.rec)+' e '+x.xp+' XP'); } conquistas(); }
G.on('normalizar',S=>{ if(S.miss&&!S.miss.dia){ /* gera na primeira vez */ } });
G.on('diaNovo',()=>{ const S=G.S,J=G.jog(); if(!S.miss) return;
  prog('lucro',J.saldoDia||0,true);
  if(!S.miss.dia||S.miss.dia.d!==S.dia) novasDiarias();
  if(!S.miss.sem||S.dia>S.miss.sem.fim) novaSemanal();
  prog('caixa',J.caixa,true); conquistas(); });
G.on('invasao',res=>{ const S=G.S; if(res.atac!==S.jog||!res.venceu) return; prog('tomar',1); prog('tomar5',1); prog('operacao',1); prog('op6',1); if(res.rota){ prog('rota',1); prog('rotas3',1); }
  if(res.apreendidas&&res.apreendidas.length){ prog('apreender',res.apreendidas.length); prog('apr15',res.apreendidas.length); }
  S.cont.vitorias=(S.cont.vitorias||0)+1; if(res.rota==='mata') S.cont.mata=1; if(res.rota&&res.rodadas===1&&res.perdasA&&res.perdasA.m===0) S.cont.perfeita=1; conquistas(); });
G.on('operacao',res=>{ const S=G.S; if(res.f===S.jog&&!res.venceu){ prog('segurar',1); S.cont.segurou=(S.cont.segurou||0)+1; conquistas(); } });
G.on('upp',d=>{ if(d.f===G.S.jog){ prog('upp',1); conquistas(); } });
G.on('respondeu',d=>{ prog('fone',1); if(d.ac==='x9') G.S.cont.x9=1; });
G.on('chefeCaiu',d=>{ if(d.quem==='jog'){ prog('chefe',1); conquistas(); } });
G.on('diplomacia',d=>{ if(d.f===G.S.jog&&d.aceito){ G.S.cont.acordos=(G.S.cont.acordos||0)+1; conquistas(); } });
G.on('rioEvento',()=>conquistas());
G.missoes=()=>({dia:G.S.miss.dia,sem:G.S.miss.sem});
G.garantirMissoes=()=>{ const S=G.S; if(!S.miss) return; if(!S.miss.dia) novasDiarias(); if(!S.miss.sem) novaSemanal(); };

/* ---------------- conquistas ---------------- */
const CQ=[
 {id:'primeira',n:'Primeira bandeira',d:'Tome a primeira comunidade.',ok:S=>(S.cont.vitorias||0)>=1},
 {id:'dez',n:'Dez morros',d:'Tenha 10 comunidades.',ok:S=>G.terrsDe(S.jog).length>=10},
 {id:'vinte5',n:'Dono da região',d:'Tenha 25 comunidades.',ok:S=>G.terrsDe(S.jog).length>=25},
 {id:'cinquenta',n:'Meio Rio',d:'Tenha 50 comunidades.',ok:S=>G.terrsDe(S.jog).length>=50},
 {id:'chefe1',n:'Cabeça cortada',d:'Derrube um chefe rival.',ok:S=>S.hist&&S.hist.quedas.some(q=>q.quem==='jog')},
 {id:'chefe3',n:'Caçador de chefes',d:'Derrube três chefes.',ok:S=>S.hist&&S.hist.quedas.filter(q=>q.quem==='jog').length>=3},
 {id:'segurou5',n:'Muralha',d:'Segure cinco operações da polícia.',ok:S=>(S.cont.segurou||0)>=5,crime:1},
 {id:'upp5',n:'Pacificador',d:'Instale cinco UPPs.',ok:S=>S.hist&&(S.hist.upps||0)>=5,pol:1},
 {id:'apr100',n:'Paiol do Estado',d:'Apreenda 100 armas.',ok:S=>(S.stats.apreensoes||0)>=100,pol:1},
 {id:'mata',n:'Pela trilha',d:'Vença uma invasão pela mata.',ok:S=>!!S.cont.mata},
 {id:'perfeita',n:'Invasão limpa',d:'Vença em uma rodada sem perder ninguém.',ok:S=>!!S.cont.perfeita},
 {id:'milhao',n:'Milionário',d:'Junte R$ 1.000.000 no caixa.',ok:S=>G.jog().caixa>=1e6},
 {id:'nivel10',n:'Nome feito',d:'Chegue ao nível 10.',ok:S=>S.perso&&S.perso.nivel>=10},
 {id:'nivel20',n:'Lenda viva',d:'Chegue ao nível 20.',ok:S=>S.perso&&S.perso.nivel>=20},
 {id:'carnaval',n:'Rei Momo',d:'Passe por um Carnaval no comando.',ok:S=>!!(S.evt&&S.evt.feitos.carnaval)},
 {id:'reveillon',n:'Ano novo, dono novo',d:'Chegue ao Réveillon.',ok:S=>!!(S.evt&&S.evt.feitos.reveillon)},
 {id:'acordos3',n:'Diplomata',d:'Feche três acordos.',ok:S=>(S.cont.acordos||0)>=3},
 {id:'x9',n:'Ouvido no morro',d:'Compre informação de um X9.',ok:S=>!!S.cont.x9,crime:1},
 {id:'missoes10',n:'Palavra cumprida',d:'Cumpra dez missões.',ok:S=>(S.cont.missoes||0)>=10},
 {id:'dia100',n:'Cem dias',d:'Fique 100 dias no comando.',ok:S=>S.dia>=100},
 {id:'gerente',n:'Promovido',d:'Suba de frente do morro para gerente geral.',ok:S=>!!(S.hier&&(S.hier.rank>=1||S.hier.chefao)),crime:1,hier:1},
 {id:'conselho',n:'Lugar na mesa',d:'Chegue ao conselho da facção.',ok:S=>!!(S.hier&&(S.hier.rank>=2||S.hier.chefao)),crime:1,hier:1},
 {id:'trono',n:'O trono',d:'Vire o chefão da sua facção.',ok:S=>!!(S.hier&&S.hier.chefao),crime:1,hier:1},
 {id:'golpe',n:'Golpe de mestre',d:'Tome o comando com um golpe.',ok:S=>!!(S.hier&&S.hier.golpeOk),crime:1,hier:1}
];
function lista(){ return CQ.filter(c=>(pol()?!c.crime:!c.pol)&&(!c.hier||!!G.S.hier)); }
function conquistas(){ const S=G.S; if(!S||!S.conq) return; lista().forEach(c=>{ if(S.conq[c.id]) return; let ok=false; try{ ok=c.ok(S); }catch(e){} if(ok){ S.conq[c.id]=S.dia; G._x.log('Conquista: '+c.n+'. '+c.d,'evento',{img:'soldado'}); if(G.xp) G.xp(40,'conquista'); const u=UI(); if(u&&u.toast) setTimeout(()=>u.toast('Conquista: '+c.n),1200); } }); }
G.conquistas=conquistas;
window.CONQ={html(){ const S=G.S; const L=lista(); const n=L.filter(c=>S.conq[c.id]).length;
  return '<div class="sec">Conquistas · '+n+' de '+L.length+'</div><div class="cq-grade">'+L.map(c=>'<div class="cq'+(S.conq[c.id]?' on':'')+'"><b>'+esc(c.n)+'</b><small>'+esc(c.d)+'</small>'+(S.conq[c.id]?'<em>Dia '+S.conq[c.id]+'</em>':'')+'</div>').join('')+'</div>'; }};

/* ---------------- tela ---------------- */
window.PEND=window.PEND||{};
const PEND=window.PEND;
PEND.rioev=function(p,depois){ const d=EV[p.id], e=G.S.evt.at||{}; som('radio');
  const L=pol()?d.pol:d.crime;
  UI().modal({img:'img/ev/'+d.img+'.webp',tit:d.n,corpo:'<p>'+esc(d.txt)+(e.z?' <b>Zona: '+esc(e.z)+'.</b>':'')+'</p><div class="ev-regras">'+L.map(x=>'<div>'+esc(x)+'</div>').join('')+'</div><p class="sub">Vale por '+d.dur+' dia'+(d.dur>1?'s':'')+(e.fim?', até o dia '+e.fim:'')+'.</p>',ops:[{t:'Entendi',cls:'pri',fn:depois}],fixo:true}); };
function banner(){ const el=$('evBanner'); if(!el||!G.S) return; const e=at(); if(!e){ el.classList.add('oculto'); return; } const d=EV[e.id]; const rest=e.fim-G.S.dia+1;
  el.classList.remove('oculto'); el.innerHTML='<img src="img/ev/'+d.img+'.webp" alt=""><span><b>'+esc(d.n)+(e.z?' · '+esc(e.z):'')+'</b><small>'+(rest>1?rest+' dias':'último dia')+' · '+esc((pol()?d.pol:d.crime)[0])+'</small></span>';
  el.onclick=()=>PEND.rioev({id:e.id},()=>{}); }
function htmlMiss(){ const S=G.S; G.garantirMissoes(); const lin=x=>'<div class="ms'+(x.ok?' ok':'')+'"><div class="lin"><div class="grow"><b>'+esc(x.t)+'</b><small>'+R$(x.rec)+' · '+x.xp+' XP</small></div><span>'+(x.ok?'Feita':fmtP(x))+'</span></div><div class="barra"><i style="width:'+Math.round(Math.min(1,x.prog/x.meta)*100)+'%"></i></div></div>';
  let h='<div class="sec">Hoje</div>'+S.miss.dia.L.map(lin).join('');
  h+='<div class="sec">Semana · até o dia '+S.miss.sem.fim+'</div>'+S.miss.sem.L.map(lin).join('');
  const e=at(); if(e){ const d=EV[e.id]; h+='<div class="sec">Acontecendo no Rio</div><div class="card"><b>'+esc(d.n)+'</b><div class="sub">'+esc((pol()?d.pol:d.crime).join(' · '))+'</div><div class="sub">Até o dia '+e.fim+'.</div></div>'; }
  const L=lista(); h+='<div class="sub" style="margin-top:10px">Conquistas: '+L.filter(c=>S.conq[c.id]).length+' de '+L.length+'. Veja todas no Perfil.</div>'; return h; }
function fmtP(x){ return x.meta>=1000?Math.round(Math.min(1,x.prog/x.meta)*100)+'%':Math.min(x.prog,x.meta)+'/'+x.meta; }
function abrirMissoes(){ som('clique'); UI().modal({tit:'Missões',corpo:htmlMiss(),ops:[{t:'Abrir o Perfil',fn:()=>window.PERFIL&&PERFIL.abrir()},{t:'Fechar',cls:'pri',fn:()=>{}}]}); }
function badge(){ const b=$('btMiss'); if(!b||!G.S||!G.S.miss) return; G.garantirMissoes(); const n=todas().filter(x=>!x.ok).length; let s=b.querySelector('.badge'); if(n){ if(!s){ s=document.createElement('span'); s.className='badge'; b.appendChild(s);} s.textContent=n; } else if(s) s.remove(); }
window.EVUI={banner,badge,abrir:abrirMissoes};
if(typeof document!=='undefined'){ const b=$('btMiss'); if(b){ b.innerHTML='<svg class="ic" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10l2 2 4-4M8.5 16h7"/></svg>'; b.onclick=abrirMissoes; } }
})();
