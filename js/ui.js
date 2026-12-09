/* Dono do Morro v2 - interface. */
(function(){
const G=window.G, D=window.DADOS, M=window.M, T=window.TERR.t, BAT=window.TERR.bat;
const $=id=>document.getElementById(id);
const fmt=v=>Math.round(v).toLocaleString('pt-BR');
const R$=v=>(v<0?'- ':'')+'R$ '+fmt(Math.abs(v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P={
 mapa:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
 bocas:'<path d="M3 10h18l-2-6H5l-2 6z"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
 tropa:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
 arsenal:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 diplo:'<path d="M4 12l4-4 4 3 4-3 4 4"/><path d="M8 8 4 12l5 5 3-2 3 2 5-5-4-4"/>',
 comando:'<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 jornal:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2V5z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12h7M7 15h4"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 play:'<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
 ff:'<path d="M4 6l8 6-8 6zM12 6l8 6-8 6z" fill="currentColor"/>',
 pause:'<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/>',
 camadas:'<path d="M12 3 2 8l10 5 10-5-10-5z"/><path d="M2 13l10 5 10-5"/>',
 alvo:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
 som:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
 mudo:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'
};
const ic=(n,cls)=>'<svg class="ic '+(cls||'')+'" viewBox="0 0 24 24">'+P[n]+'</svg>';
let aba='mapa', fichaI=-1, auto=null, fila=[];
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function dataDo(d){ const x=new Date(2026,0,4+d); return x.getDate()+' '+MESES[x.getMonth()]; }
function toast(t){ const el=$('toast'); el.textContent=t; el.classList.add('on'); clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove('on'),2200); }
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const foto=n=>'img/chefes2/c'+n+'.webp';
const J=()=>G.jog();
const pl=(n,a,b)=>n+' '+(n===1?a:b);
const ehPol=()=>J().tipo==='policia';
const ehMil=()=>J().tipo==='milicia';
const nomeVapor=f=>G.S.facs[f].tipo==='milicia'?'Cobrador':'Vapor';
const nomeVapores=f=>G.S.facs[f].tipo==='milicia'?'cobradores':'vapores';
const nomeBoca=f=>G.S.facs[f].tipo==='milicia'?'Ponto de cobrança':'Boca';
function nomeDono(d){ return d<0?'Independente':G.S.facs[d].nome; }
function chipDono(d){ return '<span class="chip"><i style="background:'+M.cor(d)+'"></i>'+esc(d<0?'Independente':G.S.facs[d].sigla==='EU'?G.S.facs[d].nome:G.S.facs[d].sigla)+'</span>'; }
function imgObj(n){ return {caveirao:'img/obj/caveirao.webp',bope:'img/obj/bope.webp',barricada:'img/obj/barricada.webp',dinheiro:'img/obj/dinheiro.webp',soldado:'img/obj/soldado.webp',helicoptero:'img/obj/helicoptero.webp',blindado:'img/obj/blindado.webp'}[n]||(n&&/^[a-z_]+$/.test(n)&&EV_IMG.includes(n)?'img/ev/'+n+'.webp':'img/obj/barricada.webp'); }
const EV_IMG=['queda','carnaval','eleicao','jogo','enchente','megaop','reveillon','rota_principal','rota_mata','rota_madrugada','rota_frentes'];

/* ---------------- início ---------------- */
function inicio(){
  $('inicio').classList.remove('oculto');
  $('btContinuar').classList.toggle('oculto',!G.temSave());
  $('btContinuar').onclick=()=>{ som('destravar'); if(G.carregar()) entrar(); else toast('Não deu para abrir o jogo salvo.'); };
  $('btNovo').onclick=()=>{ som('destravar'); novoJogo(); };
  $('btAjuda').onclick=ajuda;
  if(window.LEG&&LEG.total()){ let e=$('legInfo'); if(!e){ e=document.createElement('div'); e.id='legInfo'; e.className='sub'; e.style.cssText='margin:10px 14px;text-align:center'; $('btNovo').parentNode.insertBefore(e,$('btNovo').nextSibling); } e.textContent='Legado ativo na próxima história: '+LEG.lista().join(', ')+'.'; }
}
let op={};
function novoJogo(){
  op={modo:'zero',tipoZero:'trafico',dif:'normal',foto:4,nome:D.NOMES_JOGADOR[Math.floor(Math.random()*D.NOMES_JOGADOR.length)],chefe:D.CHEFES_NOMES[3]};
  $('novo').classList.remove('oculto'); passo1();
}
function passo1(){
  if(!op.seed) op.seed=1+Math.floor(Math.random()*1e9);
  G.novo({modo:'faccao',fac:0,preview:true,seed:op.seed}); // só para ler o mapa inicial das facções (mesma semente do jogo)
  const fs=D.FAC;
  const cont=f=>G.terrsDe(f).length;
  let h='<h1>Novo jogo</h1><div class="mu" style="margin-bottom:12px">Como você entra nessa?</div>';
  h+='<div class="sec">Começar de baixo</div>';
  h+=opc('zero:trafico','img/obj/soldado.webp','Do zero no tráfico','Uma boca pequena numa comunidade independente. Cresça invadindo, sem chamar a polícia.');
  h+=opc('zero:milicia','img/obj/blindado.webp','Do zero na milícia','Cobra taxa em vez de vender. Esquenta menos e o arrego sai mais barato.');
  h+='<div class="sec">Entrar numa facção</div>';
  fs.filter(f=>f.tipo!=='policia').forEach(f=>{ h+=opc('hier:'+f.id,foto(f.foto),f.nome+(f.tipo==='milicia'?': encarregado de área':': frente do morro'),'Comece mandando em uma '+(f.tipo==='milicia'?'área':'favela')+' e respondendo ao chefão. Pague a caixinha, cumpra as ordens e suba na hierarquia.'); });
  h+='<div class="sec">Já como chefão (modo livre)</div>';
  fs.forEach(f=>{ h+=opc('fac:'+f.id,foto(f.foto),f.nome,(f.tipo==='policia'?'Polícia: faça operações, instale UPPs e decida se aceita arrego. ':f.tipo==='milicia'?'Milícia. ':'Facção do tráfico. ')+cont(f.id)+' comunidades no início.'); });
  h+='<div class="sec">Dificuldade</div><div class="seg" id="segDif"><button data-v="facil">Fácil</button><button data-v="normal">Normal</button><button data-v="dificil">Difícil</button></div>';
  h+='<div style="display:flex;gap:8px;margin-top:16px"><button class="bt" id="nVoltar">Voltar</button><button class="bt pri" style="flex:1" id="nSeguir">Seguir</button></div>';
  $('novoCorpo').innerHTML=h;
  const marcar=()=>{ document.querySelectorAll('#novoCorpo .opc').forEach(b=>b.classList.toggle('on',b.dataset.k===(op.modo==='zero'?'zero:'+op.tipoZero:(op.modo==='hier'?'hier:':'fac:')+op.fac))); document.querySelectorAll('#segDif button').forEach(b=>b.classList.toggle('on',b.dataset.v===op.dif)); };
  document.querySelectorAll('#novoCorpo .opc').forEach(b=>b.onclick=()=>{ const [a,v]=b.dataset.k.split(':'); if(a==='zero'){op.modo='zero';op.tipoZero=v;} else if(a==='hier'){op.modo='hier';op.fac=+v;} else {op.modo='faccao';op.fac=+v;} som('clique'); marcar(); });
  document.querySelectorAll('#segDif button').forEach(b=>b.onclick=()=>{op.dif=b.dataset.v;marcar();});
  marcar();
  $('nVoltar').onclick=()=>{ $('novo').classList.add('oculto'); G.S=null; };
  $('nSeguir').onclick=()=>{ if(op.modo==='zero'||op.modo==='hier') passo2(); else { G.novo(op); $('novo').classList.add('oculto'); entrar(); } };
}
function opc(k,img,t,s){ return '<button class="opc" data-k="'+k+'"><img src="'+img+'" alt=""><span><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span></button>'; }
function passo2(){
  const hiM=op.modo==='hier'; let h='<h1>Seu nome no crime</h1><div class="mu">'+(hiM?'Quem vai ser o novo frente?':'Quem vai comandar?')+'</div><div class="sec">'+(hiM?'Rosto':'Chefe')+'</div><div class="fotos">';
  for(let n=1;n<=10;n++) h+='<button data-n="'+n+'"><img src="'+foto(n)+'" alt="Chefe '+n+'"></button>';
  h+='</div><div class="sec">'+(hiM?'Apelido':'Apelido do chefe')+'</div><input class="campo" id="inChefe" maxlength="18" value="'+esc(op.chefe)+'">';
  const hi=op.modo==='hier';
  if(!hi) h+='<div class="sec">Nome da '+(op.tipoZero==='milicia'?'milícia':'facção')+'</div><input class="campo" id="inNome" maxlength="24" value="'+esc(op.nome)+'">';
  else h+='<div class="sub" style="margin-top:8px">Você entra em '+esc(D.FAC[op.fac].nome)+' como '+(D.FAC[op.fac].tipo==='milicia'?'encarregado de uma área':'frente de um morro')+'. Quem manda é o chefão.</div>';
  h+='<div style="display:flex;gap:8px;margin-top:10px"><button class="bt" id="nVoltar">Voltar</button><button class="bt pri" style="flex:1" id="nSeguir">'+(hi?'Escolher a favela':'Escolher a comunidade')+'</button></div>';
  $('novoCorpo').innerHTML=h;
  const mf=()=>document.querySelectorAll('.fotos button').forEach(b=>b.classList.toggle('on',+b.dataset.n===op.foto));
  document.querySelectorAll('.fotos button').forEach(b=>b.onclick=()=>{op.foto=+b.dataset.n; op.chefe=D.CHEFES_NOMES[op.foto-1]; $('inChefe').value=op.chefe; mf();}); mf();
  $('nVoltar').onclick=passo1;
  $('nSeguir').onclick=()=>{ op.chefe=$('inChefe').value.trim()||'Chefe'; op.nome=$('inNome')?($('inNome').value.trim()||'Tropa do Morro'):op.nome; passo3(); };
}
function candidatosInicio(){
  const S=G.S; const mil=op.tipoZero==='milicia';
  if(op.modo==='hier'){ const C=S.chefes&&S.chefes[op.fac]; const qg=C?C.qg:-1; return G.terrsDe(op.fac).filter(i=>i!==qg&&T[i].p>=1500&&T[i].p<=16000).sort((a,b)=>T[b].p-T[a].p); }
  return T.map((t,i)=>i).filter(i=>S.t[i].d<0&&T[i].p>=2000&&T[i].p<=9000&&(!mil||['Zona Oeste','Jacarepaguá e Barra','Baixada'].includes(T[i].z))).sort((a,b)=>T[b].p-T[a].p);
}
function passo3(){
  $('novo').classList.add('oculto'); $('inicio').classList.add('oculto');
  const lista=candidatosInicio();
  M.modoEscolha(lista,i=>escolherInicio(i)); M.atualizar(); M.verTodos(lista);
  let h='<div class="lin"><div class="grow"><h3 style="font-size:18px">Onde você começa?</h3><div class="sub">Toque numa comunidade em amarelo no mapa ou escolha na lista.</div></div><button class="bt-ic" id="eVoltar">'+ic('x')+'</button></div><div class="lista">';
  lista.forEach(i=>{ h+='<div class="eqp" data-i="'+i+'"><div class="grow"><b>'+esc(T[i].n)+'</b><small>'+esc(T[i].m==='Rio de Janeiro'?T[i].z:T[i].m)+' · '+fmt(T[i].p)+' moradores</small></div><button class="bt sm" data-i="'+i+'">Ver</button></div>'; });
  h+='</div>'; const bar=$('escolhaBar'); bar.innerHTML=h; bar.classList.remove('oculto');
  bar.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>escolherInicio(+b.dataset.i));
  $('eVoltar').onclick=()=>{ bar.classList.add('oculto'); M.modoEscolha(null); $('inicio').classList.remove('oculto'); $('novo').classList.remove('oculto'); passo2(); };
}
function escolherInicio(i){
  M.focar(i,14);
  const t=T[i]; const viz=t.v.map(j=>T[j].n).slice(0,5).join(', ');
  modal({img:'img/fundo.webp',tit:t.n,corpo:'<p>'+esc(t.m==='Rio de Janeiro'?t.z+', Rio de Janeiro':t.m)+' · '+fmt(t.p)+' moradores (estimativa'+(t.f==='datario'?' IPP':' IBGE')+').</p>'+(t.s.length?'<p class="sub">Inclui: '+esc(t.s.join(', '))+'</p>':'')+'<p class="sub">Área do '+esc(BAT[t.b].n+' ('+BAT[t.b].a+')')+'. Vizinhas: '+esc(viz)+'.</p>',
    ops:[{t:'Começar aqui',cls:'pri',fn:()=>{ op.inicio=i; $('escolhaBar').classList.add('oculto'); M.modoEscolha(null); G.novo(op); entrar(); }},{t:'Ver outra',fn:()=>{}}]});
}
/* ---------------- jogo ---------------- */
function entrar(){
  $('inicio').classList.add('oculto'); $('novo').classList.add('oculto');
  ['hud','mapCtl','btDia','btAuto','nav'].forEach(id=>$(id).classList.remove('oculto'));
  montarNav(); M.atualizar(); atualizarHud();
  const minhas=G.terrsDe(G.S.jog); if(minhas.length) setTimeout(()=>M.enquadrar(minhas.length>12?minhas.slice(0,12):minhas),60);
  if(G.S.dia===1&&!G.S.boasVindas){ G.S.boasVindas=true; G.salvar(); setTimeout(boasVindas,500); }
}
function boasVindas(){
  const F=J(); const pol=F.tipo==='policia';
  modal({img:pol?'img/obj/bope.webp':'img/fundo.webp',tit:pol?'Comando assumido':'A boca é sua',corpo:pol?
    '<p>Você comanda a PM nas operações. Use o efetivo para entrar nas comunidades, apreender armas e instalar UPPs. Cada facção vai oferecer arrego: aceitar dá dinheiro, mas a Corregedoria pode pegar.</p>':
    '<p>Comece pequeno. Contrate '+nomeVapores(F.id)+' para vender, soldados para segurar o morro e olheiros com rádio para avisar quando a polícia subir.</p><p>Cada venda esquenta a área. Pague o arrego do batalhão ou esfrie a boca. Quando estiver forte, invada as vizinhas.</p>',
    ops:[{t:'Bora',cls:'pri',fn:()=>{}}].concat(pol||!window.BAND?[]:[{t:'Escolher bandeira e cor',fn:()=>BAND.abrir()}])});
}
function montarNav(){
  const L=[['mapa','Mapa'],['bocas',ehPol()?'Bases':(ehMil()?'Áreas':'Bocas')],['tropa',ehPol()?'Efetivo':'Tropa'],['comando',window.HIER&&HIER.aba()?'Facção':'Comando'],['arsenal','Arsenal'],['diplo',ehPol()?'Arrego':'Acordos'],['jornal','Jornal']];
  $('nav').innerHTML=L.map(([k,t])=>'<button data-k="'+k+'" class="'+(k===aba?'on':'')+'">'+ic(k)+'<span>'+t+'</span></button>').join('');
  $('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{ som('clique'); abrirAba(b.dataset.k); });
  $('btMenu').innerHTML=ic('menu'); $('btMenu').onclick=menu;
  $('pFechar').innerHTML=ic('x'); $('pFechar').onclick=()=>abrirAba('mapa');
  $('btEstilo').innerHTML=ic('camadas'); $('btEstilo').onclick=()=>{ const e=M.estilo(); toast(e==='sat'?'Mapa de satélite':'Mapa de ruas'); };
  $('btMinhas').innerHTML=ic('alvo'); $('btMinhas').onclick=()=>{ const m=G.terrsDe(G.S.jog); if(m.length) M.verTodos(m); };
  $('zMais').onclick=()=>M.zoom(1); $('zMenos').onclick=()=>M.zoom(-1);
  $('btDia').innerHTML=ic('play')+'<span>Passar o dia</span>'; $('btDia').onclick=()=>{ som('destravar'); passarDia(); };
  $('btAuto').innerHTML=ic('ff'); $('btAuto').onclick=alternarAuto;
  $('hudChefe').onclick=()=>{ if(window.PERFIL) PERFIL.abrir(); else abrirAba('tropa'); };
}
function abrirAba(k){
  aba=k; fecharFicha();
  $('nav').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  botoesDia();
  if(k==='mapa'){ $('painel').classList.add('oculto'); return; }
  $('painel').classList.remove('oculto');
  const tit={bocas:ehPol()?'Bases e UPPs':(ehMil()?'Áreas e cobrança':'Bocas e negócios'),tropa:ehPol()?'Efetivo':'Tropa e equipe',arsenal:'Arsenal',comando:ehPol()?'Comando de operações':(window.HIER&&HIER.aba()?'Facção e esquadrões':'Comando e esquadrões'),diplo:ehPol()?'Arrego e corregedoria':'Acordos e arrego',jornal:'Jornal'}[k];
  $('pTit').textContent=tit; renderAba();
}
function renderAba(){ const c=$('pCorpo'); if(aba==='bocas') c.innerHTML=htmlBocas(); else if(aba==='tropa') c.innerHTML=htmlTropa(); else if(aba==='arsenal') c.innerHTML=htmlArsenal(); else if(aba==='diplo') c.innerHTML=htmlDiplo(); else if(aba==='jornal') c.innerHTML=htmlJornal(60); else if(aba==='comando'){ if(window.COMANDO){ c.innerHTML=COMANDO.html(); COMANDO.ligar(c,renderAba); } else c.innerHTML=''; }
  c.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>acao(b.dataset.act,b.dataset)); }
function atualizarHud(){
  const S=G.S,F=J(); if(window.FONE) FONE.badge(); if(window.EVUI){ EVUI.banner(); EVUI.badge(); } if(window.RAPIDO) RAPIDO.hud();
  $('hudFoto').src=foto(F.foto); $('hudChefe').style.setProperty('--fc',F.cor);
  $('hudNome').textContent=F.chefe+' · '+F.nome; $('hudPat').textContent=window.PERFIL&&S.perso?PERFIL.rotulo():G.patente(F.id); $('hudChefe').classList.toggle('pontos',!!(S.perso&&S.perso.pontos>0));
  $('hudDia').textContent='Dia '+S.dia; $('hudData').textContent=dataDo(S.dia);
  $('hudCaixa').textContent=R$(F.caixa); const sd=F.saldoDia||0; $('hudSaldo').innerHTML=S.dia>1?('<span class="'+(sd>=0?'g':'r')+'">'+(sd>=0?'+':'')+fmt(sd)+'</span> ontem'):'caixa';
  $('hudTropa').textContent=G.soldadosFac(F.id); $('hudTropaS').textContent=ehPol()?'policiais':'tropa';
  $('hudForca').textContent=G.poderMedio(F.id).toFixed(1).replace('.',',');
  const ts=G.terrsDe(F.id); const cal=ts.length?Math.round(ts.reduce((a,i)=>a+S.t[i].calor,0)/ts.length):0;
  $('hudCalor').textContent=ehPol()?(G.terrsDe(F.id).length+' UPP'):('Calor '+cal); $('hudCalorB').style.width=(ehPol()?0:cal)+'%';
  const pend=S.jornal.filter(n=>n.dia===S.dia-1).length; const nb=$('nav').querySelector('[data-k=jornal]'); if(nb){ let b=nb.querySelector('.badge'); if(pend&&aba!=='jornal'){ if(!b){b=document.createElement('span');b.className='badge';nb.appendChild(b);} b.textContent=pend; } else if(b) b.remove(); }
}
/* ---------------- ficha da comunidade ---------------- */
M.onClique=i=>{ som('clique'); abrirFicha(i); };
M.onVazio=()=>{ if(fichaI>=0) fecharFicha(); };
function botoesDia(){ const ver=aba==='mapa'&&fichaI<0; $('btDia').classList.toggle('oculto',!ver); $('btAuto').classList.toggle('oculto',!ver); }
function abrirFicha(i){ fichaI=i; M.selecionar(i); renderFicha(); $('ficha').classList.remove('oculto'); botoesDia(); }
function fecharFicha(){ fichaI=-1; $('ficha').classList.add('oculto'); M.selecionar(-1); botoesDia(); }
function estimativa(q,i){ const F=J(); if((F.eq.drone||0)>0) return String(q); const h=G.S.hist; if(i!=null&&h&&h.intel&&h.intel.i===i&&G.S.dia<=h.intel.ate) return String(q); if(q<=2) return '0 a 3'; const a=Math.max(0,Math.round(q*.7)), b=Math.round(q*1.35); return a+' a '+b; }
function renderFicha(){
  const i=fichaI; if(i<0) return; const S=G.S,t=S.t[i],ti=T[i],F=J(); const meu=t.d===F.id;
  let h='<div class="puxa"></div><div class="lin"><div class="grow"><h2>'+esc(ti.n)+'</h2><div class="subs">'+esc(ti.m==='Rio de Janeiro'?ti.z+' · Rio':ti.m)+' · '+fmt(ti.p)+' moradores</div></div><button class="bt-ic" id="fFechar">'+ic('x')+'</button></div>';
  if(ti.s.length) h+='<div class="subs">Inclui: '+esc(ti.s.join(', '))+'</div>';
  h+='<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">'+chipDono(t.d)+'<span class="chip">'+esc(BAT[ti.b].n+' · '+BAT[ti.b].a)+'</span>'+(window.ESQ?ESQ.chips(i):'')+(t.ocup>0?'<span class="chip" style="background:#163052">Ocupada pela PM: '+t.ocup+' dias</span>':'')+(G.chipsExtra?G.chipsExtra(i):'')+(G.temArrego(F.id,ti.b)?'<span class="chip" style="background:#3b3112">Arrego pago</span>':'')+(t.qg&&G.S.chefes&&G.S.chefes[t.d]&&G.S.chefes[t.d].vivo&&G.S.chefes[t.d].qg===i?'<span class="chip qg">QG de '+esc(G.S.chefes[t.d].nome)+'</span>':'')+(G.S.hist&&G.S.hist.intel&&G.S.hist.intel.i===i&&G.S.dia<=G.S.hist.intel.ate?'<span class="chip" style="background:#173a2a">Informação do X9</span>':'')+'</div>'+(t.qg&&t.d!==F.id&&G.S.chefes&&G.S.chefes[t.d]&&G.S.chefes[t.d].vivo&&G.S.chefes[t.d].qg===i?'<div class="sub" style="margin-top:6px">Base do chefe. Defesa 35% mais forte. Se cair, '+esc(G.S.chefes[t.d].nome)+' perde o comando.</div>':'');
  if(meu&&F.tipo!=='policia'){
    const rec=G.receitaTerr(i,true), fol=G.folhaTerr(i);
    h+='<div class="kv"><div><small>Rende/dia</small><b class="g">'+R$(rec)+'</b></div><div><small>Folha/dia</small><b class="r">'+R$(fol)+'</b></div><div><small>Calor</small><b>'+Math.round(t.calor)+'</b><div class="barra"><i style="width:'+t.calor+'%"></i></div></div></div>';
    const sl=G.slots(i);
    h+=linhaEq('gerente','Gerente',t.ger?'Contratado':'Sem gerente',D.EQUIPE.gerente.desc+' Contratar: '+R$(D.CONTRATO.gerente)+'. '+R$(D.EQUIPE.gerente.sal)+'/dia.',t.ger,1);
    if(t.ger&&window.GER) h+=GER.htmlFicha(i);
    h+=linhaEq('vapor',F.tipo==='milicia'?'Cobradores':'Vapores',t.vap+' de '+sl,(S.autoVap===false?'':'Completa sozinho. ')+R$(D.EQUIPE.vapor.sal)+'/dia cada. '+nomeBoca(F.id)+' nível '+t.boca+'.',t.vap,sl);
    h+=linhaEq('soldado','Soldados',t.sol,'Contratar: '+R$(D.CONTRATO.soldado)+'. '+R$(D.EQUIPE.soldado.sal)+'/dia.',t.sol,999);
    h+=linhaEq('olheiro','Olheiros',t.olh,R$(D.EQUIPE.olheiro.sal)+'/dia. Precisam de rádio.',t.olh,9);
    h+='<div class="sec" style="margin-top:10px">Negócios de fachada</div><div class="sub" style="margin:0 2px 4px">Rendem todo dia, não vendem droga e ainda esfriam a área.</div>';
    D.RACKET_ORDEM.filter(k=>!D.RACKET[k].so||D.RACKET[k].so===F.tipo).forEach(k=>{ const r=D.RACKET[k]; const tem=G.racketsDe(i).includes(k); const ret=G.retornoRacket(i,k); const peq=ti.p<r.pop;
      h+='<div class="eqp"><div class="grow"><b>'+esc(r.nome)+(tem?': ativo':'')+'</b><small>'+(peq?'Precisa de '+fmt(r.pop)+' moradores.':(tem?'Rende cerca de '+R$(ret)+'/dia.':r.desc+' Custa '+R$(G.custoRacket(i,k))+', rende cerca de '+R$(ret)+'/dia.'))+'</small></div>'+(tem||peq?'':'<div style="flex:none;margin-left:8px"><button class="bt sm amb" style="min-width:84px;white-space:nowrap" data-act="racket" data-k="'+k+'">Montar</button></div>')+'</div>'; });
    if(window.LEI) h+=LEI.htmlFicha(i);
    if(window.DEF) h+=DEF.html(i);
    h+='<div class="acoes">';
    h+=t.boca<5?'<button class="bt sm amb" data-act="boca">Melhorar '+nomeBoca(F.id).toLowerCase()+' ('+R$(D.BOCA[t.boca].custo)+')</button>':'';
    h+='<button class="bt sm" data-act="esfriar">'+(t.esfr?'Voltar a vender normal':'Esfriar (vender menos)')+'</button>';
    h+='<button class="bt sm" data-act="arrego" data-b="'+ti.b+'">'+(G.temArrego(F.id,ti.b)?'Arrego pago ('+G.S.arrego[F.id][ti.b]+' dias)':'Pagar arrego ('+R$(G.custoArrego(F.id,ti.b))+'/semana)')+'</button>';
    const amigas=ti.v.filter(j=>S.t[j].d===F.id); if(amigas.length&&t.sol>0) h+='<button class="bt sm" data-act="mover">Mandar soldados</button>';
    h+='</div>';
  } else if(meu){
    h+='<div class="kv"><div><small>Policiais</small><b>'+t.sol+'</b></div><div><small>Custo/dia</small><b class="r">'+R$(G.folhaTerr(i))+'</b></div><div><small>Reserva</small><b>'+F.reserva+'</b></div></div>';
    h+='<div class="acoes"><button class="bt sm" data-act="reforcar">Reforçar (+5)</button><button class="bt sm" data-act="retirar">Retirar 5</button></div>';
  } else {
    const def=t.d<0?t.def:t.sol;
    h+='<div class="kv"><div><small>'+(t.d<0?'Bonde local':(G.ehPolicia(t.d)?'Policiais':'Soldados'))+'</small><b>'+estimativa(def,i)+'</b></div><div><small>'+(t.d>=0&&!G.ehPolicia(t.d)?nomeVapores(t.d):'Vapores')+'</small><b>'+(t.d<0||G.ehPolicia(t.d)?'-':t.vap)+'</b></div><div><small>Relação</small><b>'+(t.d<0?'-':relTxt(G.rel(F.id,t.d)))+'</b></div></div>';
    const pode=G.podeAtacar(F.id,i);
    if(pode) h+='<div class="acoes"><button class="bt pri full" data-act="invadir">'+(F.tipo==='policia'?'Fazer operação':'Invadir')+'</button></div>';
    else if(F.tipo==='policia'&&t.d>=0&&F.esquema[t.d]){ h+='<div class="sub" style="margin-top:6px">Você aceitou o arrego de '+esc(G.S.facs[t.d].nome)+'. Corte o esquema para operar aqui.</div>'; }
    else if(F.tipo!=='policia'){ const r=G.rel(F.id,t.d); h+='<div class="sub" style="margin-top:6px">'+(r==='tregua'||r==='alianca'?'Vocês estão em '+relTxt(r).toLowerCase()+'. Rompa o acordo para atacar.':'Não faz divisa com nenhuma comunidade sua com soldados.')+'</div>'; }
  }
  $('ficha').innerHTML=h; $('fFechar').onclick=fecharFicha;
  $('ficha').querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>acao(b.dataset.act,b.dataset));
}
function linhaEq(papel,nome,val,desc,q,max){ return '<div class="eqp"><div class="grow"><b>'+esc(nome)+': '+val+'</b><small>'+esc(desc)+'</small></div><div class="stp"><button class="bt" data-act="menos" data-p="'+papel+'">&minus;</button><button class="bt" data-act="mais" data-p="'+papel+'">+</button></div></div>'; }
function relTxt(r){ return {guerra:'Guerra',neutro:'Neutra',tregua:'Trégua',alianca:'Aliança',eu:'Você'}[r]||r; }
/* ---------------- ações ---------------- */
function acao(a,ds){
  const S=G.S,F=J(),i=fichaI; let r=null;
  if(a==='mais') r=G.contratar(i,ds.p==='vapor'?'vapor':ds.p);
  else if(a==='menos') r=G.demitir(i,ds.p);
  else if(a==='boca') r=G.melhorarBoca(i);
  else if(a==='gerAg'||a==='gerPro'||a==='gerTroca'){ r=G.gerenteAcao(i,{gerAg:'agrado',gerPro:'promover',gerTroca:'trocar'}[a]); if(r.ok&&r.msg) toast(r.msg); }
  else if(a==='racket'){ r=G.comprarRacket(i,ds.k); if(r.ok){ som('dinheiro'); toast(D.RACKET[ds.k].nome+' montado em '+T[i].n+'.'); } }
  else if(a==='defesa'){ r=DEF.comprar(i,ds.k); if(r.ok){ som('dinheiro'); toast(r.msg); } }
  else if(a==='lei'){ if(ds.pre){ LEI.preset(ds.pre); toast('Leis aplicadas: '+LEI.pre[ds.pre].nome+'.'); } else LEI.aplicar(i,ds.k,+ds.v); r={ok:true}; }
  else if(a==='jv'){ jv=ds.v; r={ok:true}; }
  else if(a==='bandeira'){ BAND.abrir(); return; }
  else if(a==='corre'){ CORRE.abrir(); return; }
  else if(a==='esfriar') r=G.esfriar(i);
  else if(a==='arrego'){ const b=+ds.b; if(G.temArrego(F.id,b)) return; r=G.pagarArrego(F.id,b); if(r.ok){ som('dinheiro'); toast('Arrego acertado com o '+BAT[b].n+'. Uma semana de paz.'); } }
  else if(a==='caixa'){ if(window.CAIXA) CAIXA.abrir(); return; }
  else if(a==='vapTodos'){ const n=window.CAIXA?CAIXA.completarVapores():0; toast(n?n+' vapores contratados, sem custo.':'As bocas já estão cheias.'); r={ok:true}; }
  else if(a==='mover') return modalMover(i);
  else if(a==='invadir') return modalInvadir(i);
  else if(a==='reforcar'){ const q=Math.min(5,F.reserva); F.reserva-=q; S.t[i].sol+=q; r={ok:true}; }
  else if(a==='retirar'){ const q=Math.min(5,S.t[i].sol-1); if(q>0){ S.t[i].sol-=q; F.reserva+=q; } r={ok:true}; }
  else if(a==='comprar'){ r=G.comprar(F.id,ds.id,+ds.q||1); if(r.ok) som('dinheiro'); }
  else if(a==='vender'){ r=G.vender(F.id,ds.id); }
  else if(a==='central'){ r=G.central(F.id,ds.k); }
  else if(a==='formar'){ r=G.formar(F.id,+ds.q); }
  else if(a==='propor') return modalPropor(+ds.f);
  else if(a==='guerra'){ r=G.propor(F.id,+ds.f,'guerra'); toast('Guerra declarada.'); }
  else if(a==='esquema'){ r=G.aceitarEsquema(F.id,+ds.f,ds.on==='1'); }
  else if(a==='proporApoio') return modalProporApoio();
  else if(a==='verT'){ abrirAba('mapa'); M.focar(+ds.i,14); abrirFicha(+ds.i); return; }
  else if(a==='arregoB'){ const b=+ds.b; r=G.pagarArrego(F.id,b); if(r.ok){ som('dinheiro'); toast('Arrego pago: '+R$(r.custo)); } }
  if(r&&!r.ok&&r.msg) toast(r.msg);
  G.salvar(); atualizarHud(); M.atualizar(); if(fichaI>=0) renderFicha(); if(aba!=='mapa') renderAba();
}
function modalMover(i){
  const S=G.S,t=S.t[i]; const amigas=T[i].v.filter(j=>S.t[j].d===S.jog);
  let q=Math.ceil(t.sol/2), dest=amigas[0];
  const corpo=()=>'<p>Mandar soldados de <b>'+esc(T[i].n)+'</b> para uma vizinha sua.</p><select class="campo" id="mvDest">'+amigas.map(j=>'<option value="'+j+'"'+(j===dest?' selected':'')+'>'+esc(T[j].n)+' ('+S.t[j].sol+' soldados)</option>').join('')+'</select><div class="chance" id="mvQ">'+q+'</div><input type="range" id="mvR" min="1" max="'+t.sol+'" value="'+q+'">';
  modal({img:'img/obj/soldado.webp',tit:'Mover tropa',corpo:corpo(),ops:[{t:'Mandar',cls:'pri',fn:()=>{ G.mover(i,dest,q); G.salvar(); M.atualizar(); renderFicha(); toast(q+' soldados foram para '+T[dest].n); }},{t:'Cancelar',fn:()=>{}}]});
  $('mvR').oninput=e=>{ q=+e.target.value; $('mvQ').textContent=q; }; $('mvDest').onchange=e=>dest=+e.target.value;
}
function modalInvadir(i){
  const S=G.S,F=J(); const pol=F.tipo==='policia';
  const orig=pol?[]:G.origensPara(F.id,i); const max=pol?F.reserva:orig.reduce((a,j)=>a+S.t[j].sol,0);
  if(max<=0) return toast(pol?'Sem efetivo na reserva.':'Sem soldados nas vizinhas.');
  if(F.invHoje>=G.maxInvasoes(F.id)) return toast('A tropa já fez '+F.invHoje+' ataques hoje. Passe o dia.');
  let n=Math.max(1,Math.min(max,Math.round(max*.8)));
  const dono=S.t[i].d;
  const atual=()=>{ const pv=G.previsao(F.id,i,n); $('ivQ').textContent=n+(pol?' policiais':' soldados'); $('ivP').textContent=Math.round(pv.p*100)+'%'; $('ivP').style.color=pv.p>=.6?'#7bd77f':(pv.p>=.4?'#e0a526':'#ff4d3d'); };
  const gran=(F.eq.granada||0)>=Math.ceil(n/5);
  modal({img:pol?'img/obj/caveirao.webp':'img/obj/barricada.webp',tit:(pol?'Operação em ':'Invadir ')+T[i].n,
    corpo:'<p class="sub">Defesa: '+esc(nomeDono(dono))+' · '+(dono<0?'bonde local':'soldados')+' '+estimativa(dono<0?S.t[i].def:S.t[i].sol,i)+(dono>=0&&G.rel(F.id,dono)!=='guerra'?' · <span class="r">atacar declara guerra</span>':'')+'</p>'+
      (pol?'':'<p class="sub">Saem de: '+esc(orig.map(j=>T[j].n+' ('+S.t[j].sol+')').join(', '))+'</p>')+
      '<div class="chance" id="ivP">-</div><div style="text-align:center" class="sub">chance de vitória</div><div style="text-align:center;font-weight:700;margin-top:8px" id="ivQ"></div><input type="range" id="ivR" min="1" max="'+max+'" value="'+n+'">'+
      '<p class="sub">Arsenal: poder médio '+G.poderMedio(F.id).toFixed(1).replace('.',',')+(gran?' · granadas':'')+((F.eq.drone||0)>0?' · drone':'')+((F.eq.blindado||0)>0?' · picape blindada':'')+((F.eq.caveirao||0)>0&&pol?' · caveirão':'')+((F.eq.helicoptero||0)>0&&pol?' · helicóptero':'')+'</p><div id="ivUni"></div>',
    ops:[{t:(pol?'Subir o morro':'Invadir')+': escolher a entrada',cls:'pri',fn:()=>{ if(window.COMBATE) setTimeout(()=>COMBATE.escolherRota(i,n),50); else executarInvasao(i,n); }},{t:'Resolver automático',fn:()=>executarInvasao(i,n)}].concat(!pol&&!G.temApoioJog(i)&&!G.ehPolicia(dono)?[{t:'Pagar o '+BAT[T[i].b].n+' para apoiar (a partir de '+R$(Math.round(G.precoApoio(F.id,i)*.5/1000)*1000)+')',cls:'amb',fn:()=>setTimeout(()=>modalApoioBatalhao(i,n),50)}]:[]).concat([{t:'Cancelar',fn:()=>{}}])});
  if(!pol&&G.temApoioJog(i)) $('#mCaixa .mcorpo').insertAdjacentHTML('beforeend','<p class="g"><b>O batalhão já enfraqueceu este alvo.</b> Seu ataque está 30% mais forte.</p>');
  if(window.TATICO&&TATICO.montar) TATICO.montar(i,()=>n,atual);
  $('ivR').oninput=e=>{ n=+e.target.value; atual(); }; atual();
}
function executarInvasao(i,n,ctl){
  const F=J(); const res=G.invadir(F.id,i,n,undefined,ctl); if(res.ok&&ctl){ res.rodadas=ctl.rodadas; res.como=ctl.como; res.ctrl=ctl.ctrl; }
  if(!res.ok){ toast(res.msg||'Não deu.'); return; }
  som('tiroteio',Math.min(2,n/15)); M.efeito(i,F.tipo==='policia'?'operacao':'tiro');
  setTimeout(()=>{ if(res.venceu) som('vitoria'); mostrarResultado(res); },900);
  if(G.S.apoioJog&&G.S.apoioJog.i===i) G.S.apoioJog=null;
  G.salvar(); M.atualizar(); atualizarHud(); fecharFicha();
}
function mostrarResultado(res){
  const F=J(), i=res.alvo, pol=F.tipo==='policia';
  const tit=res.venceu?(pol?'Operação concluída':'Morro tomado'):(pol?'Operação recuada':'Invasão repelida');
  let c=(res.rota&&G.ROTAS?'<p class="sub">Entrada: '+esc(pol?G.ROTAS[res.rota].np:G.ROTAS[res.rota].n)+' · '+pl(res.rodadas||0,'rodada','rodadas')+' · controle '+(res.ctrl||0)+'%'+(res.como==='recuou'?' · você mandou recuar':(res.como==='fugiram'?' · a contenção fugiu':''))+'</p>':'')+'<p>'+(res.venceu?(pol?'A tropa dominou '+esc(T[i].n)+'.':esc(T[i].n)+' agora é sua.'):'O bonde de '+esc(T[i].n)+' segurou a invasão.')+'</p>';
  c+='<div class="placar"><div><b>Sua tropa</b><small>'+pl(res.perdasA.m,'morto','mortos')+' · '+pl(res.perdasA.f,'ferido','feridos')+''+(res.perdasA.p?' · '+pl(res.perdasA.p,'preso','presos')+'':'')+'</small></div><div><b>'+esc(res.def<0?'Bonde local':G.S.facs[res.def].sigla==='EU'?'Você':G.S.facs[res.def].sigla)+'</b><small>'+pl(res.perdasD.m,'morto','mortos')+' · '+pl(res.perdasD.f,'ferido','feridos')+''+(res.perdasD.p?' · '+pl(res.perdasD.p,'preso','presos')+'':'')+'</small></div></div>';
  if(pol&&res.apreendidas&&res.apreendidas.length) c+='<p><b>Apreensão:</b> '+esc(G.textoArmas(res.apreendidas))+'. <span class="sub">Foram para o arsenal da PM (aba Arsenal, Apreendidas) e podem ser usadas nas próximas operações.'+(res.grat?' Gratificação: '+R$(res.grat)+'.':'')+'</span></p>';
  if(window.ESPOLIO&&res.esp) c+=ESPOLIO.html(res);
  else if(res.armasPegas) c+='<p>'+(pol?res.armasPegas+' armas apreendidas.':'Vocês pegaram '+res.armasPegas+' armas'+(res.dinheiro?' e '+R$(res.dinheiro)+' do caixa deles':'')+'.')+'</p>';
  const ops=[{t:'Ok',cls:res.venceu?'pri':'',fn:()=>{ if(G.S.pend.some(p=>p.tipo==='queda'||(window.PEND&&PEND[p.tipo]))) return processarPendentes(()=>{ if(window.FONE) FONE.avisarNovas(); }); if(res.venceu&&!pol){ M.focar(i,14); abrirFicha(i); } if(window.FONE) FONE.avisarNovas(); }}];
  if(pol&&res.venceu&&res.podeOcupar&&G.S.t[i].d!==F.id) ops.unshift({t:'Instalar UPP aqui',cls:'amb',fn:()=>{ const r=G.ocupar(i,F.id,Math.min(F.reserva,8+Math.round(T[i].p/4000))); if(!r.ok) toast(r.msg); else if(r.apreendidas&&r.apreendidas.length) toast('UPP instalada. Apreensão: '+G.textoArmas(r.apreendidas)); G.salvar(); M.atualizar(); atualizarHud(); }});
  if(pol&&res.venceu&&G.ocuparChoque&&res.uni&&res.uni.includes('choque')&&G.S.t[i].d!==F.id&&!G.S.t[i].choque) ops.unshift({t:'Ocupar com o Choque (vira UPP em 6 dias)',cls:'amb',fn:()=>{ const r=G.ocuparChoque(i); toast(r.ok?'O Choque ocupou a comunidade.':r.msg); M.atualizar(); atualizarHud(); }});
  if(window.TATICO&&TATICO.resultado) c+=TATICO.resultado(res);
  modal({img:res.venceu?(pol?'img/obj/bope.webp':'img/obj/soldado.webp'):'img/obj/barricada.webp',tit,corpo:c,ops});
}
function modalProporApoio(){
  const S=G.S; const facs=S.facs.filter(o=>o.viva&&o.ia&&o.tipo!=='policia');
  if(!facs.length) return toast('Nenhuma facção disponível.');
  let a=facs[0].id; let alvos=G.alvosApoio(a); let i=alvos[0]; let preco=i!=null?G.precoApoio(a,i):0;
  const corpo=()=>{
    const optsF=facs.map(o=>'<option value="'+o.id+'"'+(o.id===a?' selected':'')+'>'+esc(o.nome)+' (caixa '+R$(o.caixa)+')</option>').join('');
    const optsA=alvos.map(x=>'<option value="'+x+'"'+(x===i?' selected':'')+'>'+esc(T[x].n)+' · '+(S.t[x].d<0?'independente':esc(S.facs[S.t[x].d].sigla))+'</option>').join('');
    return '<p class="sub">A facção paga para a PM enfraquecer o alvo. Depois ela tenta invadir.</p><div class="sec">Facção que paga</div><select class="campo" id="paF">'+optsF+'</select><div class="sec">Comunidade alvo</div><select class="campo" id="paA">'+(optsA||'<option>Nenhum alvo que ela alcance</option>')+'</select>'+
      '<div class="sec">Preço</div><div class="chance" id="paV">'+R$(preco)+'</div><input type="range" id="paR" min="'+Math.round(preco*.5/1000)*1000+'" max="'+Math.round(preco*2/1000)*1000+'" step="1000" value="'+preco+'">'+
      '<div style="text-align:center" class="sub">Sugerido: '+R$(i!=null?G.precoApoio(a,i):0)+' · chance de aceitarem: <b id="paC"></b></div>';
  };
  modal({img:'img/obj/dinheiro.webp',tit:'Propor esquema de invasão',corpo:corpo(),ops:[{t:'Mandar a proposta',cls:'amb',fn:()=>{
      if(i==null) return toast('Sem alvo.');
      const r=G.proporApoioPM(a,i,preco);
      if(!r.aceito){ toast(G.S.facs[a].nome+' recusou pagar '+R$(preco)+'.'); atualizarHud(); renderAba(); return; }
      mostrarApoio(r,{pagador:a,alvo:i},()=>{ atualizarHud(); M.atualizar(); if(aba!=='mapa') renderAba(); });
    }},{t:'Cancelar',fn:()=>{}}]});
  const upd=()=>{ $('paV').textContent=R$(preco); $('paC').textContent=i!=null?Math.round(G.chanceAceiteApoio(a,i,preco)*100)+'%':'-'; };
  $('paF').onchange=e=>{ a=+e.target.value; alvos=G.alvosApoio(a); i=alvos[0]; preco=i!=null?G.precoApoio(a,i):0; const sel=$('paA'); sel.innerHTML=alvos.map(x=>'<option value="'+x+'">'+esc(T[x].n)+' · '+(S.t[x].d<0?'independente':esc(S.facs[S.t[x].d].sigla))+'</option>').join('')||'<option>Nenhum alvo</option>'; const rg=$('paR'); rg.min=Math.round(preco*.5/1000)*1000; rg.max=Math.round(preco*2/1000)*1000; rg.value=preco; upd(); };
  $('paA').onchange=e=>{ i=+e.target.value; preco=G.precoApoio(a,i); const rg=$('paR'); rg.min=Math.round(preco*.5/1000)*1000; rg.max=Math.round(preco*2/1000)*1000; rg.value=preco; upd(); };
  $('paR').oninput=e=>{ preco=+e.target.value; upd(); };
  upd();
}
function modalApoioBatalhao(i,n){
  const S=G.S,F=J(); const sug=G.precoApoio(F.id,i); let preco=sug;
  const b=BAT[T[i].b];
  modal({img:'img/obj/bope.webp',tit:'Pagar o '+b.n,
    corpo:'<p>Pagar o '+esc(b.n)+' ('+esc(b.a)+') para entrar antes em <b>'+esc(T[i].n)+'</b>, enfraquecer a defesa e apreender armas. Depois você invade com 30% a mais de força.</p>'+
      '<div class="chance" id="abV">'+R$(preco)+'</div><input type="range" id="abR" min="'+Math.round(sug*.5/1000)*1000+'" max="'+Math.max(Math.round(sug*.5/1000)*1000,Math.min(Math.round(sug*2/1000)*1000,Math.floor(F.caixa/1000)*1000))+'" step="1000" value="'+Math.min(preco,Math.floor(F.caixa/1000)*1000)+'">'+
      '<div style="text-align:center" class="sub">Sugerido: '+R$(sug)+' · arrego semanal dessa área: '+R$(G.custoArrego(F.id,b?T[i].b:0))+' · chance de o batalhão aceitar: <b id="abC"></b></div><p class="sub">Seu caixa: '+R$(F.caixa)+'. Se o batalhão recusar, devolve metade. Vazamentos aumentam a cada esquema.</p>',
    ops:[{t:'Pagar',cls:'amb',fn:()=>{ const r=G.pagarApoioBatalhao(i,preco); atualizarHud(); M.atualizar();
        if(!r.ok){ toast(r.msg); return; }
        if(!r.aceito){ toast('O batalhão não aceitou. Metade do dinheiro voltou.'); return; }
        let c='<p>A polícia entrou antes em <b>'+esc(T[i].n)+'</b>: '+pl(r.bat.perdas.m,'morto','mortos')+', '+pl(r.bat.perdas.p,'preso','presos')+'.</p>'+(r.bat.apreendidas.length?'<p><b>Apreensão da polícia:</b> '+esc(G.textoArmas(r.bat.apreendidas))+'.</p>':'')+'<p>Agora invada: seu ataque está 30% mais forte.</p>'+(r.risco&&r.risco.traicao?'<p class="r">Vazou que você pagou o batalhão. Suas comunidades ficaram mais quentes.</p>':'');
        modal({img:'img/obj/caveirao.webp',tit:'Batalhão apoiou',corpo:c,ops:[{t:'Invadir agora',cls:'pri',fn:()=>setTimeout(()=>modalInvadir(i),50)},{t:'Depois',fn:()=>{}}]});
      }},{t:'Cancelar',fn:()=>{}}]});
  preco=Math.min(preco,Math.floor(F.caixa/1000)*1000);
  const upd=()=>{ $('abV').textContent=R$(preco); $('abC').textContent=Math.round(G.chanceApoioBatalhao(i,preco)*100)+'%'; };
  $('abR').oninput=e=>{ preco=+e.target.value; upd(); }; upd();
}
function modalPropor(o){
  const F=J(),O=G.S.facs[o]; let pres=0; const r=G.rel(F.id,o); const tipo=r==='tregua'?'alianca':'tregua';
  const corpo='<div class="lin"><img class="foto" src="'+foto(O.foto)+'" style="--fc:'+O.cor+'"><div class="grow"><b>'+esc(O.chefe)+'</b><div class="sub">'+esc(O.nome)+' · '+relTxt(r)+'</div></div></div>'+
    '<p>'+(tipo==='tregua'?'Propor trégua de 12 dias. Ninguém invade ninguém.':'Fechar aliança. Se eles forem maiores, você paga 10% do faturamento como contribuição.')+'</p><div class="sec">Presente para convencer</div><div class="chance" id="ppV">R$ 0</div><input type="range" id="ppR" min="0" max="'+Math.max(0,Math.min(60000,Math.floor(F.caixa/1000)*1000))+'" step="1000" value="0"><div style="text-align:center" class="sub">Chance: <b id="ppC"></b></div>';
  modal({img:'img/obj/dinheiro.webp',tit:tipo==='tregua'?'Propor trégua':'Fechar aliança',corpo,ops:[{t:'Mandar o recado',cls:'pri',fn:()=>{ const x=G.propor(F.id,o,tipo,pres); if(!x.ok) toast(x.msg); else toast(x.aceito?O.nome+' aceitou.':O.nome+' recusou.'); G.salvar(); renderAba(); atualizarHud(); }},{t:'Cancelar',fn:()=>{}}]});
  const upd=()=>{ $('ppV').textContent=R$(pres); $('ppC').textContent=Math.round(G.chanceProposta(F.id,o,tipo,pres)*100)+'%'; };
  $('ppR').oninput=e=>{pres=+e.target.value;upd();}; upd();
}
/* ---------------- abas ---------------- */
function htmlBocas(){
  const S=G.S,F=J(); const ts=G.terrsDe(F.id).sort((a,b)=>T[b].p-T[a].p);
  let rec=0; ts.forEach(i=>rec+=G.receitaTerr(i,true));
  if(F.tipo==='policia') rec=G.verbaPolicia(F.id)+Object.values(F.esquema).reduce((a,b)=>a+b,0);
  let h='<div class="kv"><div><small>'+(F.tipo==='policia'?'Verba/dia':'Faturamento/dia')+'</small><b class="g">'+R$(rec)+'</b></div><div><small>Folha/dia</small><b class="r">'+R$(G.folha(F.id))+'</b></div><div><small>Comunidades</small><b>'+ts.length+'</b></div></div>';
  if(F.tipo!=='policia') h+='<div class="acoes"><button class="bt sm amb" data-act="caixa">Caixa do dia</button><button class="bt sm" data-act="vapTodos">Completar vapores</button></div>';
  h+='<div class="sub">Dominando '+(G.share(F.id)*100).toFixed(1).replace('.',',')+'% dos moradores de favela do mapa. Meta para virar Rei do Rio: '+Math.round(D.VITORIA*100)+'%.</div>';
  if(window.CORRE) h+=CORRE.html();
  if(window.DES) h+=DES.htmlCard();
  if(window.BAND) h+=BAND.htmlCard();
  if(window.RET) h+=RET.html();
  if(window.LEI) h+=LEI.htmlGeral();
  if(window.REG) h+=REG.html();
  h+='<div class="sec">'+(F.tipo==='policia'?'UPPs':'Suas comunidades')+'</div>';
  if(!ts.length) h+='<div class="card sub">Nenhuma comunidade.</div>';
  ts.forEach(i=>{ const t=S.t[i]; h+='<div class="card"><div class="lin"><div class="grow"><div class="nm">'+esc(T[i].n)+'</div><div class="sub">'+(F.tipo==='policia'?t.sol+' policiais':R$(G.receitaTerr(i,true))+'/dia · '+t.vap+'/'+G.slots(i)+' '+nomeVapores(F.id)+' · '+t.sol+' soldados')+(t.ocup>0?' · ocupada':'')+'</div>'+(F.tipo==='policia'?'':'<div class="barra" style="margin-top:5px"><i style="width:'+t.calor+'%"></i></div>')+'</div><button class="bt sm" data-act="verT" data-i="'+i+'">Abrir</button></div></div>'; });
  return h;
}
function htmlTropa(){
  const S=G.S,F=J(); const pol=F.tipo==='policia';
  let h='<div class="card"><div class="lin"><img class="foto" style="--fc:'+F.cor+'" src="'+foto(F.foto)+'"><div class="grow"><div class="nm os" style="font-size:18px">'+esc(F.chefe)+'</div><div class="sub">'+esc(F.nome)+' · '+esc(G.patente(F.id))+' · respeito '+Math.round(F.resp)+'</div></div></div></div>';
  let ger=0,vap=0,sol=0,olh=0; G.terrsDe(F.id).forEach(i=>{const t=S.t[i];ger+=t.ger;vap+=t.vap;sol+=t.sol;olh+=t.olh;});
  if(pol){ h+='<div class="kv"><div><small>Reserva</small><b>'+F.reserva+'</b></div><div><small>Nas UPPs</small><b>'+sol+'</b></div><div><small>Ataques hoje</small><b>'+F.invHoje+'/'+G.maxInvasoes(F.id)+'</b></div></div>';
    h+='<div class="acoes"><button class="bt amb" data-act="formar" data-q="5">Formar 5 policiais ('+R$(3000)+')</button><button class="bt" data-act="formar" data-q="20">Formar 20 ('+R$(12000)+')</button></div><div class="sub" style="margin-top:6px">Para fazer operação, toque em qualquer comunidade no mapa.</div>'; }
  else h+='<div class="kv"><div><small>Soldados</small><b>'+sol+'</b></div><div><small>'+(F.tipo==='milicia'?'Cobradores':'Vapores')+'</small><b>'+vap+'</b></div><div><small>Gerentes</small><b>'+ger+'</b></div><div><small>Olheiros</small><b>'+olh+'</b></div><div><small>Ataques hoje</small><b>'+F.invHoje+'/'+G.maxInvasoes(F.id)+'</b></div><div><small>Folha/dia</small><b class="r">'+R$(G.folha(F.id))+'</b></div></div>';
  if(!pol&&window.GER) h+=GER.htmlLista();
  h+='<div class="sec">Equipe de confiança</div>';
  for(const k in D.CENTRAL){ const c=D.CENTRAL[k]; h+='<div class="card"><div class="lin"><div class="grow"><div class="nm">'+c.nome+' <span class="sub">R$ '+c.sal+'/dia</span></div><div class="sub">'+c.desc+'</div></div><button class="bt sm '+(F.central[k]?'amb':'')+'" data-act="central" data-k="'+k+'">'+(F.central[k]?'Demitir':'Contratar')+'</button></div></div>'; }
  const pr=S.presos.filter(p=>p.f===F.id), fe=S.feridos.filter(p=>p.f===F.id);
  h+='<div class="sec">Presos e feridos</div><div class="card sub">'+(pr.length?pr.map(p=>p.q+' preso(s), saem em '+p.dias+' dias').join('<br>'):'Ninguém preso.')+'<br>'+(fe.length?fe.map(p=>p.q+' ferido(s), voltam em '+p.dias+' dias').join('<br>'):'Ninguém ferido.')+'</div>';
  h+='<div class="sec">Números</div><div class="card sub">Invasões: '+S.stats.inv+' · vitórias: '+S.stats.vit+' · mortos na guerra (todos): '+S.stats.mortos+' · apreensões: '+S.stats.apreensoes+(F.tipo==='policia'?' · armas apreendidas no arsenal: '+Object.values(F.apr||{}).reduce((a,b)=>a+b,0)+' (total '+((S.aprTotal)||0)+')':'')+'</div>';
  h+='<div class="sec">Som</div><button class="bt" id="btSom">'+ic('som')+' Ligar/desligar som</button>';
  setTimeout(()=>{ const b=$('btSom'); if(b) b.onclick=()=>{ const on=G.som&&G.som.alternar(); toast(on?'Som ligado':'Som desligado'); }; },0);
  return h;
}
function htmlArsenal(){
  const F=J(); const L=F.tipo==='policia'?D.ARMAS_POL:D.ARMAS; const n=G.soldadosFac(F.id), q=G.totalArmas(F.id);
  let h='<div class="kv"><div><small>Armas</small><b>'+q+'</b></div><div><small>'+(F.tipo==='policia'?'Policiais':'Soldados')+'</small><b>'+n+'</b></div><div><small>Poder médio</small><b>'+G.poderMedio(F.id).toFixed(1).replace('.',',')+'</b></div></div>';
  h+='<div class="sub">'+(q<n?'<span class="r">'+(n-q)+' sem arma.</span> ':'')+'As melhores armas vão para quem está na linha de frente. Arma perdida em combate não volta.</div>';
  h+='<div class="sec">Armas</div><div class="grade">';
  L.forEach(a=>{ const t=F.ars[a.id]||0; h+='<div class="arma"><img src="'+a.img+'" alt="'+esc(a.nome)+'" loading="lazy"><div class="in"><b>'+esc(a.nome)+'</b><div class="q">'+a.tipo+' · poder '+String(a.poder).replace('.',',')+' · tem '+t+'</div><div class="q a">'+R$(a.preco)+'</div><button class="bt sm pri" data-act="comprar" data-id="'+a.id+'">Comprar</button>'+(t>0?'<button class="bt sm" data-act="vender" data-id="'+a.id+'">Vender por '+R$(a.preco*.5)+'</button>':'')+'</div></div>'; });
  h+='</div>';
  if(F.tipo==='policia'){
    const ap=F.apr||{}; const ids=Object.keys(ap).filter(id=>ap[id]>0);
    h+='<div class="sec">Apreendidas</div>';
    if(!ids.length) h+='<div class="card sub">Nenhuma arma apreendida ainda. Armas tomadas em operações, batidas e ocupações entram aqui e os policiais usam como as compradas.</div>';
    else { h+='<div class="sub" style="margin-bottom:6px">Armas tomadas do crime. Os policiais usam como as compradas. Total apreendido no jogo: '+(G.S.aprTotal||0)+'.</div><div class="grade">';
      ids.forEach(id=>{ const a=G.infoArma(id); h+='<div class="arma"><img src="'+a.img+'" alt="'+esc(a.nome)+'" loading="lazy"><div class="in"><b>'+esc(a.nome)+'</b><div class="q">'+esc(a.tipo||'')+' · poder '+String(a.poder).replace('.',',')+'</div><div class="q a">Apreendidas: '+ap[id]+'</div></div></div>'; });
      h+='</div>'; }
  }
  h+='<div class="sec">Equipamento</div><div class="grade">';
  D.EQUIP.filter(e=>!e.so||(e.so==='policia')===(F.tipo==='policia')).forEach(e=>{ const t=F.eq[e.id]||0; h+='<div class="arma"><img src="'+e.img+'" alt="'+esc(e.nome)+'" loading="lazy"><div class="in"><b>'+esc(e.nome)+'</b><div class="q">'+esc(e.desc)+' Tem '+t+'.</div><div class="q a">'+R$(e.preco)+'</div><button class="bt sm pri" data-act="comprar" data-id="'+e.id+'">Comprar</button>'+(e.preco<5000?'<button class="bt sm" data-act="comprar" data-id="'+e.id+'" data-q="5">Comprar 5</button>':'')+'</div></div>'; });
  return h+'</div>';
}
function chefeLinha(f){ const C=G.S.chefes&&G.S.chefes[f]; if(!C) return ''; if(!C.vivo) return '<div class="sub r">Sem comando: disputa interna</div>'; const P=G.PERS[C.per]||{nome:C.per}; return '<div class="sub">'+esc(P.nome)+' · ódio de você <b class="'+(C.rancor>=50?'r':'a')+'">'+Math.round(C.rancor)+'</b>'+(C.furia>0?' · <b class="r">em fúria</b>':'')+'</div>'; }
function htmlDiplo(){
  const S=G.S,F=J(); let h='';
  if(F.tipo==='policia'){
    h+='<div class="sub">As facções oferecem arrego para a PM não entrar nas comunidades delas. Aceitar dá dinheiro todo dia, mas cada esquema aumenta a chance da Corregedoria pegar.</div><div class="sec">Ofertas</div>';
    S.facs.filter(o=>o.id!==F.id&&o.viva).forEach(o=>{ const on=!!F.esquema[o.id], of=F.esquema[o.id]||F.ofertas[o.id];
      h+='<div class="card"><div class="lin"><img class="foto" style="--fc:'+o.cor+'" src="'+foto(o.foto)+'"><div class="grow"><div class="nm">'+esc(o.nome)+'</div><div class="sub">'+G.terrsDe(o.id).length+' comunidades · '+(of?(on?'pagando ':'oferece ')+R$(of)+'/dia':'sem oferta agora')+'</div></div>'+(of?'<button class="bt sm '+(on?'':'amb')+'" data-act="esquema" data-f="'+o.id+'" data-on="'+(on?0:1)+'">'+(on?'Cortar':'Aceitar')+'</button>':'')+'</div></div>'; });
    h+='<div class="sec">Ajudar uma facção numa invasão</div><div class="sub" style="margin-bottom:6px">Uma facção paga para a PM enfraquecer uma comunidade rival antes de ela invadir. O valor é bem maior que o arrego semanal, mas cada esquema aumenta o risco de Corregedoria, derruba a confiança pública e deixa a facção atacada hostil à PM.</div>';
    h+='<button class="bt amb full" data-act="proporApoio">Propor esquema: escolher facção, alvo e preço</button>';
    const k=(S.corrup&&S.corrup.policia)||0; if(k) h+='<div class="sub" style="margin-top:6px">Esquemas de invasão feitos: '+k+' · escândalos: '+((S.corrup&&S.corrup.escandalos)||0)+'</div>';
    return h;
  }
  const hd=G.hierDiplo?G.hierDiplo():null; if(hd!=null) h+=hd; if(hd==null||G.S.hier.rank>=2){ if(hd==null) h+='<div class="sec">Facções</div>';
  S.facs.filter(o=>o.id!==F.id&&o.viva&&o.tipo!=='policia'&&!(G.superior&&o.id===G.superior())).forEach(o=>{ const r=G.rel(F.id,o.id); const dias=(S.rel[[F.id,o.id].sort((a,b)=>a-b).join('-')]||{}).dias;
    const Cf=G.S.chefes&&G.S.chefes[o.id]; h+='<div class="card"><div class="lin"><img class="foto" style="--fc:'+o.cor+'" src="'+foto(Cf?Cf.foto:o.foto)+'"><div class="grow"><div class="nm">'+esc(o.nome)+'</div><div class="sub">'+esc(Cf?Cf.nome:o.chefe)+' · '+G.terrsDe(o.id).length+' comunidades · '+G.soldadosFac(o.id)+' soldados</div><div class="sub"><b class="'+(r==='guerra'?'r':(r==='alianca'?'g':'a'))+'">'+relTxt(r)+'</b>'+(r==='tregua'&&dias?' · '+dias+' dias':'')+'</div>'+chefeLinha(o.id)+'</div></div><div class="acoes">'+
      (r!=='alianca'?'<button class="bt sm" data-act="propor" data-f="'+o.id+'">'+(r==='tregua'?'Propor aliança':'Propor trégua')+'</button>':'')+(r!=='guerra'?'<button class="bt sm" data-act="guerra" data-f="'+o.id+'">Declarar guerra</button>':'')+'</div></div>'; }); }
  h+='<div class="sec">Arrego com a polícia</div><div class="sub" style="margin-bottom:6px">O arrego vale 7 dias para todas as suas comunidades na área do batalhão e corta muito a chance de operação.</div>';
  const bats=[...new Set(G.terrsDe(F.id).map(i=>T[i].b))];
  if(!bats.length) h+='<div class="card sub">Nenhum batalhão.</div>';
  bats.forEach(b=>{ const on=G.temArrego(F.id,b); const qs=G.terrsDe(F.id).filter(i=>T[i].b===b); h+='<div class="card"><div class="lin"><img class="foto" src="img/obj/bope.webp"><div class="grow"><div class="nm">'+esc(BAT[b].n+' · '+BAT[b].a)+'</div><div class="sub">'+qs.length+' comunidade(s): '+esc(qs.map(i=>T[i].n).slice(0,3).join(', '))+'</div><div class="sub">'+(on?'<b class="g">Pago: '+S.arrego[F.id][b]+' dias</b>':'Sem arrego')+'</div></div>'+(on?'':'<button class="bt sm amb" data-act="arregoB" data-b="'+b+'">'+R$(G.custoArrego(F.id,b))+'</button>')+'</div></div>'; });
  return h;
}
function juntar(L){ const o=[],m={}; L.forEach(x=>{ const k=x.dia+'|'+x.tipo+'|'+x.txt; if(m[k]){ m[k].n++; } else { m[k]=Object.assign({n:1},x); o.push(m[k]); } }); return o; }
let jv='capa';
const PADRAO_IMG={pacote:'caveirao',operacao:'caveirao',invasao:'barricada',upp:'bope',arrego:'dinheiro',esquema:'dinheiro',corregedoria:'bope',diplomacia:'dinheiro',guerra:'barricada',presos:'soldado',queda:'queda',capitulo:'soldado'};
function htmlJornal(n){
  const S=G.S; const L=juntar(S.jornal.slice(-n).reverse()); const H={img:imgObj,data:dataDo,padrao:PADRAO_IMG};
  let h='<div class="seg jtab"><button data-act="jv" data-v="capa" class="'+(jv==='capa'?'on':'')+'">Capa</button><button data-act="jv" data-v="redes" class="'+(jv==='redes'?'on':'')+'">Redes</button><button data-act="jv" data-v="lista" class="'+(jv==='lista'?'on':'')+'">Tudo</button></div>';
  if(window.JORNAL){ if(jv==='redes') return h+JORNAL.redes(L,H); if(jv==='capa'){ const mais=listaJornal(L,5,true); return h+JORNAL.capa(L,H)+(mais?'<div class="sec">Mais notícias</div>'+mais:''); } }
  return h+listaJornal(L);
}
function listaJornal(L,max,vazio){
  let h='', dia=-1; if(max) L=L.filter(x=>x.dia<G.S.dia-2).slice(0,max*3);
  L.forEach(x=>{ if(x.dia!==dia){ dia=x.dia; h+='<div class="sec">Dia '+dia+' · '+dataDo(dia)+'</div>'; }
    h+='<div class="news'+(x.manchete?' manchete':'')+'"><img src="'+imgObj(x.img||({pacote:'caveirao',operacao:'caveirao',invasao:'barricada',upp:'bope',arrego:'dinheiro',esquema:'dinheiro',corregedoria:'bope',diplomacia:'dinheiro',guerra:'barricada',presos:'soldado',queda:'queda',capitulo:'soldado'}[x.tipo]||'soldado'))+'" alt=""><div>'+(x.manchete?'<em>'+(x.tipo==='capitulo'?'Capítulo':'Manchete')+'</em>':'')+'<p>'+esc(x.txt)+(x.n>1?' (x'+x.n+')':'')+'</p>'+(x.t!=null?'<small><a href="#" data-act="verT" data-i="'+x.t+'" style="color:#bdb9ae">Ver no mapa</a></small>':'')+'</div></div>'; });
  return h||(vazio?'':'<div class="sub">Nada ainda.</div>');
}
/* ---------------- dia ---------------- */
function passarDia(){
  if(G.S.fim) return fimDeJogo();
  if(G.S.pend.length) return processarPendentes(()=>{});
  const dia=G.S.dia; const minhasAntes=new Set(G.terrsDe(G.S.jog));
  G.S.ataquesSofridos=[]; G.S.ultimaOperacao=null;
  G.passarDia();
  M.atualizar(); atualizarHud(); fecharFicha();
  const perdidas=[...minhasAntes].filter(i=>G.S.t[i].d!==G.S.jog);
  perdidas.forEach(i=>M.efeito(i,'tiro'));
  if(perdidas.length) som('tiroteio',1);
  processarPendentes(()=>{ if(!auto) resumoDia(dia,perdidas); else if(G.S.fim) fimDeJogo(); if(window.FONE) FONE.avisarNovas(); });
}
function processarPendentes(fim){
  const S=G.S; const p=S.pend[0]; if(!p){ M.atualizar(); atualizarHud(); fim(); return; }
  if(auto&&p.tipo==='evento'){ G.resolverPendente(p.ops.length-1); return processarPendentes(fim); }
  pararAuto();
  if(p.tipo==='operacao'){
    som('sirene'); setTimeout(()=>som('radio'),300); M.focar(p.t,13); M.efeito(p.t,'operacao');
    modal({img:p.bope?'img/obj/bope.webp':'img/obj/caveirao.webp',tit:(p.bope?'BOPE subindo':'Polícia subindo'),
      corpo:'<p>O olheiro avisou no rádio: o '+esc(BAT[p.b].n)+(p.uni&&p.uni.nomes&&p.uni.nomes.length?' com '+esc(p.uni.nomes.join(', ')):(p.bope?' com o BOPE':''))+' está entrando em <b>'+esc(T[p.t].n)+'</b> com uns '+p.n+' policiais e blindado.</p><p class="sub">Você tem '+S.t[p.t].sol+' soldados lá. O que faz?</p>',
      ops:[{t:'Trocar tiro',cls:'pri',fn:()=>{ som('tiroteio',1.5); const r=G.resolverPendente('trocar'); setTimeout(()=>{ mostrarOperacao(r,()=>processarPendentes(fim)); },700); }},
           {t:'Esconder tudo (perde carga)',fn:()=>{ const r=G.resolverPendente('esconder'); toast('A polícia levou '+R$(r.perda)+' em carga.'); processarPendentes(fim); }},
           {t:'Pagar na hora ('+R$(p.custo)+')'+(p.uni&&p.uni.bope?' · o BOPE quase nunca aceita':''),cls:'amb',fn:()=>{ const r=G.resolverPendente('pagar'); if(r&&r.pago){ som('dinheiro'); toast('Pago. A viatura foi embora.'); processarPendentes(fim); } else { if(p.uni&&p.uni.bope) toast('O BOPE recusou o acerto.'); som('tiroteio',1.5); setTimeout(()=>mostrarOperacao(r,()=>processarPendentes(fim)),700); } }}],fixo:true});
  } else if(p.tipo==='ofertaApoio'){
    const S2=G.S, F=S2.facs[p.pagador], dono=S2.t[p.alvo].d; const k=((S2.corrup&&S2.corrup.policia)||0)+1;
    const risco=Math.round(Math.min(.6,.06+.07*(k-1))*G.mod('risco',G.S.jog)*100);
    modal({img:'img/obj/dinheiro.webp',tit:'Proposta de '+F.nome,
      corpo:'<div class="lin"><img class="foto" style="--fc:'+F.cor+'" src="'+foto(F.foto)+'"><div class="grow"><b>'+esc(F.chefe)+'</b><div class="sub">'+esc(F.nome)+'</div></div></div>'+
        '<p>'+esc(F.nome)+' oferece <b class="a">'+R$(p.preco)+'</b> para a PM entrar antes em <b>'+esc(T[p.alvo].n)+'</b> ('+esc(dono<0?'independente':S2.facs[dono].nome)+') e enfraquecer a defesa. Depois eles invadem.</p>'+
        '<p class="sub">Arrego semanal de referência nessa área: '+R$(G.custoArrego(p.pagador,T[p.alvo].b))+'. Risco de a Corregedoria pegar este esquema: '+risco+'%. Também derruba a confiança pública'+(dono>=0?' e deixa '+esc(S2.facs[dono].sigla)+' hostil à PM':'')+'.</p>',
      ops:[{t:'Aceitar '+R$(p.preco),cls:'amb',fn:()=>{ const r=G.resolverPendente('aceitar'); som('dinheiro'); mostrarApoio(r,p,()=>processarPendentes(fim)); }},
           {t:'Recusar',fn:()=>{ G.resolverPendente('recusar'); processarPendentes(fim); }}],fixo:true});
  } else if(p.tipo==='pacote'){
    modal({img:'img/obj/caveirao.webp',tit:'Pacote do Estado',
      corpo:'<p>O governo mandou armas e equipamento para a PM.'+(p.cortado?' <span class="r">O pacote veio cortado por causa das denúncias de corrupção.</span>':'')+'</p><div class="grade">'+
        p.itens.map(it=>'<div class="arma"><img src="'+it.img+'" alt=""><div class="in"><b>'+esc(it.nome)+'</b><div class="q a">'+it.q+'</div></div></div>').join('')+'</div><p class="sub" style="margin-top:8px">O tamanho do pacote depende do desempenho: apreensões e UPPs, menos escândalos.</p>',
      ops:[{t:'Receber',cls:'pri',fn:()=>{ G.resolverPendente(0); processarPendentes(fim); }}],fixo:true});
  } else if(window.PEND&&PEND[p.tipo]){
    S.pend.shift(); PEND[p.tipo](p,()=>processarPendentes(fim));
  } else if(p.tipo==='queda'){
    S.pend.shift(); mostrarQueda(p,()=>processarPendentes(fim));
  } else if(p.tipo==='evento'){
    modal({img:imgObj(p.img),tit:p.tit,corpo:'<p>'+esc(p.txt)+'</p>',ops:p.ops.map((t,k)=>({t,cls:k===0?'pri':'',fn:()=>{ const r=G.resolverPendente(k); toast(r.msg); atualizarHud(); processarPendentes(fim); }})),fixo:true});
  }
}
function mostrarQueda(p,depois){
  const S=G.S,F=S.facs[p.f]; const pol=ehPol(); som('sirene'); setTimeout(()=>som('vitoria'),600);
  if(p.i!=null&&p.i>=0){ M.focar(p.i,13); M.efeito(p.i,pol?'operacao':'tiro'); }
  const c='<div class="queda"><div class="qd-foto"><img src="'+foto(p.foto)+'" alt=""><span>'+(p.modo==='preso'?'PRESO':'FORA DO COMANDO')+'</span></div>'+
   '<div class="qd-txt"><em>'+esc(F.nome)+'</em><h3>'+esc(p.nome)+' '+(p.modo==='preso'?'foi preso':'fugiu e perdeu o comando')+'</h3><p>'+(p.i!=null&&p.i>=0?'A queda de <b>'+esc(T[p.i].n)+'</b>, o QG da facção, derrubou o chefe. ':'')+'A notícia corre o Rio inteiro.</p></div></div>'+
   '<div class="kv"><div><small>Debandada</small><b class="r">'+p.perd+' soldados</b></div><div><small>'+(pol?'Tirado do caixa deles':'Caixa tomado')+'</small><b class="g">'+R$(p.ganho)+'</b></div><div><small>Respeito</small><b class="a">+'+(pol?12:10)+'</b></div></div>'+
   (p.apr&&p.apr.length?'<p><b>Apreensão:</b> '+esc(G.textoArmas(p.apr))+'.</p>':'')+
   '<p class="sub">'+esc(F.nome)+' fica sem comando por quatro dias e não ataca ninguém. Depois disso, '+esc(p.suc)+' assume. E vai lembrar de quem derrubou o antigo chefe.</p>';
  modal({img:'img/ev/queda.webp',tit:'Caiu um chefe',corpo:c,ops:[{t:'Continuar',cls:'pri',fn:depois}],fixo:true});
}
function mostrarOperacao(r,depois){
  if(!r||!r.operacao){ depois(); return; }
  M.atualizar(); atualizarHud();
  const c='<p>'+(r.venceu?'A polícia dominou '+esc(T[r.t].n)+'.':'Seus soldados seguraram '+esc(T[r.t].n)+'.')+'</p><div class="placar"><div><b>Sua tropa</b><small>'+pl(r.perdasD.m,'morto','mortos')+' · '+pl(r.perdasD.f,'ferido','feridos')+' · '+pl(r.perdasD.p,'preso','presos')+'</small></div><div><b>Polícia</b><small>'+pl(r.pm.m,'policial morto','policiais mortos')+' · '+pl(r.pm.f,'ferido','feridos')+'</small></div></div>'+
    (r.apreendidas&&r.apreendidas.length?'<p class="sub"><b>Apreensão da polícia:</b> '+esc(G.textoArmas(r.apreendidas))+'.</p>':'')+(r.venceu?'<p class="sub">'+(r.apreendidas&&r.apreendidas.length?'':r.armas+' armas apreendidas')+(r.din?', '+R$(r.din)+' levados':'')+(r.vaporesPresos?', '+r.vaporesPresos+' '+nomeVapores(G.S.jog)+' presos':'')+(r.gerentePreso?', gerente preso':'')+'. '+(r.upp?'A PM instalou uma UPP. A comunidade não é mais sua.':'A comunidade fica ocupada por alguns dias.')+'</p>':'<p class="sub">A área vai continuar quente.</p>');
  modal({img:r.venceu?'img/obj/bope.webp':'img/obj/barricada.webp',tit:r.venceu?'Operação: perdeu':'Operação: segurou',corpo:c,ops:[{t:'Ok',cls:'pri',fn:depois}],fixo:true});
}
function mostrarApoio(r,p,depois){
  M.atualizar(); atualizarHud();
  if(!r||!r.ok){ toast((r&&r.msg)||'Não deu.'); depois&&depois(); return; }
  const F=G.S.facs[p.pagador]; const b=r.bat||{}, inv=r.inv||{};
  let c='<p>'+esc(F.nome)+' pagou <b class="a">'+R$(r.preco)+'</b>. A PM entrou antes em <b>'+esc(T[p.alvo].n)+'</b>: '+pl(b.perdas.m,'morto','mortos')+', '+pl(b.perdas.p,'preso','presos')+'.</p>';
  if(b.apreendidas&&b.apreendidas.length) c+='<p><b>Apreensão:</b> '+esc(G.textoArmas(b.apreendidas))+' <span class="sub">(foi para o arsenal da PM)</span></p>';
  c+='<p>'+(inv.ok?(inv.venceu?esc(F.nome)+' invadiu logo depois e tomou '+esc(T[p.alvo].n)+'.':esc(F.nome)+' tentou invadir depois e não conseguiu.'):esc(F.nome)+' não tinha tropa perto para invadir.')+'</p>';
  if(r.risco&&r.risco.corregedoria) c+='<p class="r"><b>A Corregedoria descobriu o esquema.</b> Você perdeu '+R$(r.risco.perda)+' e o próximo pacote do Estado vem cortado.</p>';
  else c+='<p class="sub">Esquema número '+((r.risco&&r.risco.k)||1)+'. O risco de escândalo aumenta a cada esquema.</p>';
  modal({img:r.risco&&r.risco.corregedoria?'img/obj/bope.webp':'img/obj/caveirao.webp',tit:'Esquema cumprido',corpo:c,ops:[{t:'Ok',cls:'pri',fn:depois}],fixo:true});
}
function resumoDia(dia,perdidas){
  const S=G.S,F=J(); const hoje=S.jornal.filter(x=>x.dia===dia);
  const meus=hoje.filter(x=>x.f===F.id||x.d===F.id||(x.t!=null&&(S.t[x.t].d===F.id||perdidas.includes(x.t)))||['alerta','presos','arrego','evento','esquema','corregedoria','vitoria','fim','espolio'].includes(x.tipo));
  const outros=hoje.filter(x=>!meus.includes(x)).slice(-5);
  const lu=S.livro&&S.livro.ult; const op=(F.ultRec||0)-(F.ultFolha||0);
  let c='<div class="kv"><div><small>Entrou</small><b class="g">'+R$(F.ultRec||0)+'</b></div><div><small>Folha</small><b class="r">'+R$(F.ultFolha||0)+'</b></div><div><small>Saldo</small><b class="'+(op<0?'r':'g')+'">'+(op>=0?'+':'')+fmt(op)+'</b></div></div><div class="sub" style="margin:-4px 2px 8px">Caixa: '+R$(F.caixa)+(lu&&lu.gTot?' · você gastou '+R$(lu.gTot)+' no dia':'')+'</div>';
  if(perdidas.length) c+='<p class="r"><b>Perdeu: '+esc(perdidas.map(i=>T[i].n).join(', '))+'</b></p>';
  const linha=x=>'<div class="news"><img src="'+imgObj(x.img||({pacote:'caveirao',operacao:'caveirao',invasao:'barricada',upp:'bope'}[x.tipo]||'soldado'))+'" alt=""><div><p>'+esc(x.txt)+'</p></div></div>';
  if(meus.length) c+='<div class="sec">Com você</div>'+meus.map(linha).join('');
  if(outros.length) c+='<div class="sec">Pela cidade</div>'+outros.map(linha).join('');
  if(!meus.length&&!outros.length) c+='<p class="sub">'+esc(G.frase('calmo'))+'</p>';
  modal({img:perdidas.length?'img/obj/barricada.webp':'img/fundo.webp',tit:'Dia '+dia+' · '+dataDo(dia),corpo:c,ops:[{t:'Ver caixa do dia',fn:()=>{ if(window.CAIXA) CAIXA.abrir(); }},{t:'Seguir',cls:'pri',fn:()=>{ if(S.fim) fimDeJogo(); else if(S.vitoriaNova){ S.vitoriaNova=false; G.salvar(); vitoria(); } }}]});
}
function vitoria(){ if(window.RAPIDO&&G.S.rapido) return RAPIDO.vitoria(); som('vitoria'); const F=J(); modal({img:'img/fundo.webp',tit:G.patente(F.id),corpo:'<p>'+esc(F.chefe)+' e '+esc(F.nome)+' mandam em '+(G.share(F.id)*100).toFixed(0)+'% das comunidades do mapa. A cidade é sua.</p><p class="sub">Você pode continuar jogando.</p>',ops:[{t:'Biografia em HQ',fn:()=>{ if(window.HQ) HQ.abrir(); }},{t:'Deixar legado',fn:()=>{ if(window.LEG) LEG.abrir(vitoria); }},{t:'Continuar',cls:'pri',fn:()=>{}}]}); }
function fimDeJogo(){ pararAuto(); if(window.RAPIDO&&G.S.rapido) return RAPIDO.fim(); modal({img:'img/obj/bope.webp',tit:'Fim da linha',corpo:'<p>'+(G.S.fim==='cobrado'?'A facção veio te cobrar no dia '+G.S.dia+'. Quem deve, paga.':'Você perdeu sua última comunidade no dia '+G.S.dia+'.')+'</p>',ops:[{t:'Biografia em HQ',fn:()=>{ if(window.HQ) HQ.abrir(fimDeJogo); }},{t:'Deixar legado',fn:()=>{ if(window.LEG) LEG.abrir(fimDeJogo); }},{t:'Novo jogo',cls:'pri',fn:()=>{ G.apagar(); location.reload(); }}],fixo:true}); }
function alternarAuto(){ if(auto) return pararAuto(); if(G.S.fim) return; auto=setInterval(()=>{ if(!$('modal').classList.contains('oculto')) return; if(G.S.pend.length||G.S.fim){ pararAuto(); passarDia(); return; } passarDia(); },900); $('btAuto').classList.add('on'); $('btAuto').innerHTML=ic('pause'); toast('Passando os dias sozinho. Para quando a polícia subir. Toque de novo para parar.'); }
function pararAuto(){ if(auto){ clearInterval(auto); auto=null; } $('btAuto').classList.remove('on'); $('btAuto').innerHTML=ic('ff'); }
/* ---------------- modal ---------------- */
function modal(o){
  const m=$('modal'); const cx=$('mCaixa');
  cx.innerHTML=(o.img?'<div class="mimg"><img src="'+o.img+'" alt=""><h2>'+esc(o.tit)+'</h2></div>':'<div class="mcorpo"><h2>'+esc(o.tit)+'</h2></div>')+'<div class="mcorpo">'+o.corpo+'<div class="mops">'+(o.ops||[]).map((b,k)=>'<button class="bt full '+(b.cls||'')+'" data-k="'+k+'">'+esc(b.t)+'</button>').join('')+'</div></div>';
  m.classList.remove('oculto');
  cx.querySelectorAll('.mops button').forEach(b=>b.onclick=()=>{ m.classList.add('oculto'); som('clique'); const f=o.ops[+b.dataset.k].fn; f&&f(); });
  cx.querySelectorAll('[data-act=verT]').forEach(b=>b.onclick=e=>{ e.preventDefault(); m.classList.add('oculto'); acao('verT',b.dataset); });
  m.onclick=e=>{ if(e.target===m&&!o.fixo){ m.classList.add('oculto'); } };
}
function menu(){
  modal({tit:'Menu',corpo:'<p class="sub">Dia '+G.S.dia+' · '+esc(J().nome)+'. O jogo salva sozinho neste aparelho.</p>',ops:[{t:'Biografia em HQ',fn:()=>{ if(window.HQ) HQ.abrir(); }},{t:'Desafio da semana',fn:()=>{ if(window.DES) DES.abrir(); }},{t:'Bandeira e cor da facção',fn:()=>{ if(window.BAND) BAND.abrir(); }},{t:'Encerrar e deixar legado',fn:()=>{ if(window.LEG) LEG.abrir(); }},{t:'Como jogar',fn:ajuda},{t:'Ligar ou desligar som',fn:()=>{ const on=G.som&&G.som.alternar(); toast(on?'Som ligado':'Som desligado'); }},{t:'Novo jogo (apaga este)',cls:'pri',fn:()=>{ modal({tit:'Apagar o jogo?',corpo:'<p>O jogo atual será apagado.</p>',ops:[{t:'Apagar e começar outro',cls:'pri',fn:()=>{ G.apagar(); location.reload(); }},{t:'Cancelar',fn:()=>{}}]}); }},{t:'Fechar',fn:()=>{}}]});
}
function ajuda(){
  modal({img:'img/fundo.webp',tit:'Como jogar',corpo:'<div class="ajuda"><p><b>O mapa é o Rio de verdade.</b> As áreas coloridas são os limites reais das favelas e complexos (IPP/Data.Rio e IBGE). Toque numa comunidade para ver quem manda e o que dá para fazer.</p><p><b>Dinheiro:</b> '+'vapores vendem na boca (na milícia, cobradores cobram taxa). Quanto mais rica a região, mais rende. Gerente aumenta a venda. Melhore a boca para caber mais gente.</p><p><b>Folha:</b> todo mundo recebe por dia. Se faltar dinheiro, a tropa abandona.</p><p><b>Calor:</b> cada venda esquenta a área. Com calor alto o batalhão faz operação. Olheiro com rádio avisa e você escolhe: trocar tiro, esconder tudo ou pagar na hora. O arrego semanal do batalhão segura a polícia.</p><p><b>Guerra:</b> invada comunidades vizinhas com seus soldados. As armas do arsenal definem a força. Granada, drone e picape blindada ajudam. Mortos não voltam, feridos voltam em 3 dias, presos em 10 (5 com advogado).</p><p><b>Acordos:</b> feche trégua ou aliança com outras facções para não lutar em duas frentes.</p><p><b>Objetivo:</b> subir de dono de boca até Rei do Rio, mandando em '+Math.round(D.VITORIA*100)+'% dos moradores de favela do mapa.</p><p class="sub">Ficção. Facções, chefes e fatos são inventados.</p></div>',ops:[{t:'Entendi',cls:'pri',fn:()=>{}}]});
}
/* ---------------- boot ---------------- */
M.init('mapa');
window.addEventListener('resize',()=>M.invalidar());
inicio();
window.UI={passarDia,abrirAba,abrirFicha,modal,toast,executarInvasao,entrar,mostrarApoio,processarPendentes,
  atualizar:()=>{ atualizarHud(); M.atualizar(); if(fichaI>=0) renderFicha(); if(aba!=='mapa') renderAba(); },
  verNoMapa:i=>{ abrirAba('mapa'); M.focar(i,14); abrirFicha(i); }};
})();
