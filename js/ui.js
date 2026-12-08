/* Dono do Morro — interface */
(function(){
'use strict';
const G=window.G, M=window.MAPA;
const $=s=>document.querySelector(s);
const el=(h)=>{const d=document.createElement('div'); d.innerHTML=h.trim(); return d.firstChild;};
const fmt=G.fmt; const S=()=>G.S();
const J=()=>S().fac[S().jog];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nomeSold=()=>J().tipo==='policia'?'policiais':J().tipo==='milicia'?'milicianos':'soldados';
const tipoNome={faccao:'Facção',milicia:'Milícia',policia:'Polícia',independente:'Independentes'};
let modo=null; // {tipo:'mover'|'chefe', de}
let autoTimer=null;

/* ---------- toasts e modal ---------- */
function toast(txt,cls){ const t=el(`<div class="toast ${cls||''}">${txt}</div>`); $('#toasts').appendChild(t); setTimeout(()=>t.remove(),3300); while($('#toasts').children.length>3) $('#toasts').firstChild.remove(); }
G.toast=toast;
function modal(html,onBind){ $('#modalC').innerHTML=html; $('#modal').classList.remove('oculto'); if(onBind) onBind($('#modalC')); }
function fecharModal(){ $('#modal').classList.add('oculto'); $('#modalC').innerHTML=''; }
$('#modal').addEventListener('click',e=>{ if(e.target.id==='modal' && !$('#modal').dataset.travado) fecharModal(); });

/* ---------- início ---------- */
function telaInicio(){
  $('#inicio').classList.remove('oculto');
  const sv=G.temSave(); $('#btContinuar').classList.toggle('oculto',!sv);
  if(sv) $('#btContinuar').textContent=`Continuar · ${sv.fac[sv.jog].nome} · dia ${sv.dia}`;
}
$('#btContinuar').onclick=()=>{ G.som.destravar(); G.carregar(); entrarNoJogo(); };
$('#btNovo').onclick=()=>{ G.som.destravar(); telaEscolha(); };
$('#btComo').onclick=()=>comoJogar();

function telaEscolha(){
  const e=$('#escolha'); e.classList.remove('oculto');
  let sel='vermelho', dif='normal', cor=G.CORES_NOVA[0].cor;
  const qtd=k=>M.com.filter(c=>c.dono===k).length;
  const ops=[
    ['vermelho','Normal'],['verde','Normal'],['amarelo','Difícil'],['azul','Fácil'],['policia','Normal'],
  ];
  const render=()=>{
    e.innerHTML=`<h2>ESCOLHA SEU LADO</h2><div class="sub">Cada lado começa com as comunidades da sua cor no mapa.</div>
    ${ops.map(([k,tag])=>{const f=G.FAC[k];return `<button class="opc ${sel===k?'on':''}" data-k="${k}" style="--fc:${f.cor}"><div class="t"><b>${f.nome}</b><span class="tag">${tipoNome[f.tipo].toUpperCase()} · ${tag}</span></div><p>${f.hist}</p><div class="info">${qtd(k)} comunidades no começo${k==='policia'?' · orçamento cresce com a aprovação':k==='azul'?' · renda depende do apoio do morador':' · cuidado com o calor e as operações'}</div></button>`}).join('')}
    <button class="opc ${sel==='nova'?'on':''}" data-k="nova" style="--fc:${cor}"><div class="t"><b>Começar do zero</b><span class="tag">NOVA FACÇÃO · Muito difícil</span></div><p>Você começa com 3 comunidades e poucos soldados. Cresça na moral, no tiro ou na conversa.</p></button>
    ${sel==='nova'?`<div class="card"><div class="lbl">Nome da sua facção</div><input id="nfNome" class="campo" maxlength="22" placeholder="Ex.: Bonde do Edson" value="${esc(window._nfNome||'')}"><div class="lbl">Cor</div><div class="cores">${G.CORES_NOVA.map(c=>`<button data-cor="${c.cor}" class="${c.cor===cor?'on':''}" style="background:${c.cor}" aria-label="${c.nome}"></button>`).join('')}</div></div>`:''}
    <div class="lbl">Seu apelido</div><input id="apelido" class="campo" maxlength="18" placeholder="Ex.: Chefe" value="${esc(window._apelido||'')}">
    <div class="lbl">Dificuldade</div><div class="seg">${['facil','normal','dificil'].map(d=>`<button data-d="${d}" class="${d===dif?'on':''}">${{facil:'Fácil',normal:'Normal',dificil:'Difícil'}[d]}</button>`).join('')}</div>
    <div class="bts"><button class="bt" id="escVoltar">Voltar</button><button class="bt bt-ouro" id="escIr">Começar ▶</button></div>`;
    e.querySelectorAll('.opc').forEach(b=>b.onclick=()=>{ salvarCampos(); sel=b.dataset.k; render(); G.som.clique(); });
    e.querySelectorAll('[data-cor]').forEach(b=>b.onclick=()=>{ salvarCampos(); cor=b.dataset.cor; render(); });
    e.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ salvarCampos(); dif=b.dataset.d; render(); });
    $('#escVoltar').onclick=()=>{ e.classList.add('oculto'); };
    $('#escIr').onclick=()=>{ salvarCampos();
      G.novoJogo({fac:sel,dif,nome:window._nfNome||'Bonde Novo',cor,apelido:window._apelido||'Chefe'});
      e.classList.add('oculto'); entrarNoJogo(true); };
  };
  const salvarCampos=()=>{ const n=$('#nfNome'); if(n) window._nfNome=n.value.trim(); const a=$('#apelido'); if(a) window._apelido=a.value.trim(); };
  render(); e.scrollTop=0;
}

/* ---------- jogo ---------- */
let mapaIniciado=false;
function entrarNoJogo(novo){
  $('#inicio').classList.add('oculto');
  ['#hud','#nav','#botoesMapa','#btDia'].forEach(s=>$(s).classList.remove('oculto'));
  if(!mapaIniciado){ G.iniciarMapa(); mapaIniciado=true; }
  atualizar();
  setTimeout(()=>G.enquadrar(G.areasDe(S().jog)),60);
  if(novo){ setTimeout(()=>introTutorial(),350); }
  else if(S().propostas.length) setTimeout(mostrarProposta,600);
}
function atualizar(){
  const s=S(); if(!s) return; const f=J();
  $('#hudCor').style.background=f.cor; $('#hudCor').style.setProperty('--fc',f.cor); $('#hudCor').textContent=f.sigla;
  $('#hudNome').textContent=f.nome; $('#hudTipo').textContent=tipoNome[f.tipo]+' · '+s.apelido;
  $('#hudDia').textContent='Dia '+s.dia; $('#hudSem').textContent='semana '+(Math.floor((s.dia-1)/7)+1)+' · faltam '+(7-((s.dia-1)%7))+'d';
  const b=G.balanco(s.jog); const ids=G.areasDe(s.jog);
  const calorMed=ids.length?Math.round(ids.reduce((x,id)=>x+s.a[id].calor,0)/ids.length):0;
  let h=`<div class="rc"><span>💵</span><b>${fmt(f.caixa)}</b><small class="${b.liq<0?'neg':''}">${b.liq>=0?'+':''}${Math.round(b.liq)}/dia</small></div>
    <div class="rc"><span>🏘️</span><b>${ids.length}</b></div><div class="rc"><span>${f.tipo==='policia'?'👮':'👥'}</span><b>${G.somaSold(s.jog)}</b></div>`;
  if(f.tipo==='policia') h+=`<div class="rc ${f.aprov<35?'quente':''}"><span>👍</span><b>${Math.round(f.aprov)}%</b><small>aprovação</small></div>`;
  else h+=`<div class="rc ${calorMed>55?'quente':''}"><span>🔥</span><b>${calorMed}</b><small>${f.arrego?'arrego':'calor'}</small></div>`;
  if(f.reforco>0) h+=`<button class="rc pulsa" id="rcRef"><span>🎖️</span><b>${f.reforco}</b><small>reforço</small></button>`;
  if(G.podeTrocar(s.jog)) h+=`<button class="rc pulsa" id="rcCart"><span>🃏</span><b>Trocar</b></button>`;
  else if(f.cartas.length) h+=`<button class="rc" id="rcCart"><span>🃏</span><b>${f.cartas.join('')}</b></button>`;
  $('#hudRec').innerHTML=h;
  const rr=$('#rcRef'); if(rr) rr.onclick=()=>{ toast('Toque numa comunidade sua e use “Colocar reforço”.','ouro'); const fr=ids.filter(id=>G.fronteiraInimiga(id).length); G.destaques=new Set(fr); setTimeout(()=>{G.destaques=new Set();},4000); };
  const rc=$('#rcCart'); if(rc) rc.onclick=()=>abrirPainel('faccao','cartas');
  $('#bDiplo').classList.toggle('oculto',!s.propostas.length); $('#bDiplo').textContent=s.propostas.length;
  const nn=s.noticias.filter(n=>n.d>=s.dia-1&&n.tipo==='grande').length; $('#bNews').classList.toggle('oculto',!nn||painelAtual==='noticias'); $('#bNews').textContent=nn;
  const bf=(f.reforco>0?1:0)+(G.podeTrocar(s.jog)?1:0); $('#bFac').classList.toggle('oculto',!bf); $('#bFac').textContent=bf;
  $('#navFac').textContent=f.tipo==='policia'?'Comando':f.tipo==='milicia'?'Milícia':'Facção';
  missao();
  if(G.selecionada && !$('#sheet').classList.contains('oculto')) abrirArea(G.selecionada,true);
  if(painelAtual) renderPainel(painelAtual);
}
G.atualizar=atualizar;

/* ---------- missões guiadas ---------- */
const MISSOES=[
  {txt:'Toque numa comunidade <b>sua</b> no mapa',ic:'👆',rec:0},
  {txt:'Recrute <b>5 {sold}</b> numa comunidade de fronteira',ic:'👥',rec:300},
  {txt:'<b>Ataque</b> uma comunidade vizinha (as com anel vermelho)',ic:'💥',rec:300},
  {txt:'Toque em <b>PRÓXIMO DIA</b> para o dia passar',ic:'▶',rec:200},
  {txt:'Numa área inimiga, use <b>Espionar → Mandar olheiro</b>',ic:'👀',rec:200},
  {txt:'Abra a <b>Diplomacia</b> e proponha trégua ou aliança',ic:'🤝',rec:300},
  {txt:'Contrate um <b>chefe</b> (toque numa comunidade sua → Pôr chefe)',ic:'👑',rec:400},
];
function missao(){
  const s=S(); const b=$('#missao');
  if(modo){ b.classList.add('oculto'); return; }
  if(s.tut<MISSOES.length){ const m=MISSOES[s.tut];
    b.innerHTML=`<span class="ic">${m.ic}</span><span>${m.txt.replace('{sold}',nomeSold())}${m.rec?` <small style="color:var(--mut)">· +${fmt(m.rec)}</small>`:''}</span>`;
    b.classList.remove('oculto','min');
    const ids=G.areasDe(s.jog);
    if(s.tut===0||s.tut===1){ const fr=ids.filter(id=>G.fronteiraInimiga(id).length).sort((a,c)=>s.a[c].sold-s.a[a].sold); G.alvoMissao=fr[0]||ids[0]; }
    else if(s.tut===2){ let best=null,bv=-1; for(const id of ids) for(const v of G.VIZ[id]) if(s.a[v].dono!==s.jog&&G.podeAtacar(s.jog,s.a[v].dono)){ const r=s.a[id].sold/(s.a[v].sold+1); if(r>bv){bv=r;best=v;} } G.alvoMissao=best; }
    else G.alvoMissao=null;
  } else {
    const [a,t]=G.progressoObj(); G.alvoMissao=null;
    b.innerHTML=`<span class="ic">🎯</span><span><b>Objetivo:</b> ${s.obj.txt} <small style="color:var(--mut)">(${a}/${t})</small></span>`;
    b.classList.remove('oculto'); b.classList.toggle('min',!!s._objMin);
  }
}
$('#missao').onclick=()=>{ const s=S(); if(s.tut>=MISSOES.length){ s._objMin=!s._objMin; missao(); } else if(G.alvoMissao) G.irPara(G.alvoMissao,1.8); };
function cumprir(n){ const s=S(); if(s.tut!==n) return; const m=MISSOES[n]; if(m.rec){ J().caixa+=m.rec; G.som.dinheiro(); toast(`Missão cumprida! +${fmt(m.rec)}`,'ouro'); }
  s.tut++; if(s.tut===MISSOES.length){ setTimeout(()=>modal(`<div class="tut"><div class="big">🎯</div><h2>OBJETIVO SECRETO</h2><p>${s.obj.txt}</p><p class="prog">Agora é com você. Fique de olho no calor, nas operações e nas facções que se juntam contra quem cresce demais.</p><button class="bt bt-ouro" id="okObj">Bora</button></div>`,c=>c.querySelector('#okObj').onclick=fecharModal),900); }
  atualizar(); }

/* ---------- toque no mapa ---------- */
G.tocouArea=function(id){
  const s=S(); if(!s) return;
  if(modo){ tratarModo(id); return; }
  if(!id){ fecharSheet(); return; }
  G.som.clique();
  abrirArea(id);
  if(s.a[id].dono===s.jog) cumprir(0);
};
function tratarModo(id){
  const s=S();
  if(!id) return;
  if(modo.tipo==='mover'){
    if(id===modo.de){ sairModo(); return; }
    if(s.a[id].dono!==s.jog){ toast('Escolha uma comunidade sua.','ruim'); return; }
    if(!G.caminho(modo.de,id,s.jog)){ toast('Não tem caminho pelo seu território.','ruim'); return; }
    const de=modo.de; sairModo(); escolherQtd({titulo:`Mover de ${G.AREA[de].nome} para ${G.AREA[id].nome}`,max:s.a[de].sold-1,ini:Math.ceil((s.a[de].sold-1)/2),bt:'Mover'},n=>{ const r=G.mover(de,id,n); if(r.erro) toast(r.erro,'ruim'); else { G.fxMover(de,id,J().cor); toast(`${n} ${nomeSold()} a caminho.`); } atualizar(); });
  } else if(modo.tipo==='chefe'){
    if(s.a[id].dono!==s.jog){ toast('Escolha uma comunidade sua.','ruim'); return; }
    const r=G.moverChefe(s.jog,modo.de,id); sairModo(); if(r.erro) toast(r.erro,'ruim'); else toast('Chefe mudou de base.','bom'); abrirArea(id);
  }
}
function entrarModo(m,txt){ modo=m; $('#modoTxt').textContent=txt; $('#modoBar').classList.remove('oculto'); fecharSheet(); missao(); const s=S();
  G.selecionada=m.de; G.destaques=new Set(G.areasDe(s.jog).filter(id=>id!==m.de&&(m.tipo!=='mover'||G.caminho(m.de,id,s.jog)))); }
function sairModo(){ modo=null; $('#modoBar').classList.add('oculto'); G.destaques=new Set(); missao(); }
$('#modoX').onclick=sairModo;

/* ---------- folha da comunidade ---------- */
function fecharSheet(){ $('#sheet').classList.add('oculto'); G.selecionada=null; G.sheetAberta=false; document.body.classList.remove('sheetaberta'); }
function abrirArea(id,refresh){
  const s=S(); const c=G.AREA[id]; const ar=s.a[id]; const f=s.fac[ar.dono]; const jog=s.jog; const fj=J();
  const meu=ar.dono===jog; const vis=G.visivel(id);
  G.selecionada=id; G.sheetAberta=true; document.body.classList.add('sheetaberta');
  if(!refresh) G.irPara(id);
  const rel=G.relacao(jog,ar.dono);
  const stChip = meu?'<span class="chip meu">Sua</span>': ar.dono==='independente'?'<span class="chip">Sem facção</span>': rel.st==='guerra'?'<span class="chip guerra">Em guerra</span>': rel.st==='alianca'?'<span class="chip ali">Aliado</span>': rel.st==='tregua'?`<span class="chip treg">Trégua até dia ${rel.ate}</span>`:'<span class="chip">Neutro</span>';
  const ch=ar.chefe?G.chefeInfo(ar.chefe):null;
  let h=`<div class="cab"><div class="selo" style="background:${f.cor}">${f.sigla}</div><div><h3>${esc(c.nome)}</h3><div class="sub">${esc(c.bairro)} · ${M.regioes[c.reg].nome}</div></div><button class="x" id="shX">✕</button></div>
  <div class="chips">${stChip}<span class="chip">${f.nome}</span>${c.morro?'<span class="chip">⛰️ Morro +25% defesa</span>':'<span class="chip">🏙️ Plano</span>'}${ar.barric&&vis?'<span class="chip">🧱 Barricada</span>':''}${ar.ocup>0?`<span class="chip guerra">🚫 Fechada ${ar.ocup}d</span>`:''}${ch&&vis?`<span class="chip meu">${ch.ic} ${ch.nome}</span>`:''}</div>
  <div class="stats"><div class="st"><b>${vis?ar.sold:'?'}</b><small>${f.tipo==='policia'?'policiais':'soldados'}</small></div><div class="st"><b>${c.pop}k</b><small>moradores</small></div>
  <div class="st"><b>${'★'.repeat(c.riq)}</b><small>riqueza</small></div><div class="st"><b>${vis?'+'+Math.round(G.rendaArea(id)):'?'}</b><small>R$/dia</small></div></div>`;
  if(vis&&f.tipo!=='independente'){
    h+=`<div class="linha"><span>${f.tipo==='policia'?'Base':'Negócio'} nível ${ar.nivel}/3</span><span>${f.tipo==='milicia'?'taxa de gás, gatonet e van':f.tipo==='policia'?'base fixa':'movimento da boca'}</span></div>`;
    if(f.tipo!=='policia') h+=`<div class="linha"><span>🔥 Calor ${Math.round(ar.calor)} · chance de operação ${Math.round(G.chanceOperacao(id)*100)}%/dia</span></div><div class="barra calor"><i style="width:${ar.calor}%"></i></div>`;
    h+=`<div class="linha"><span>❤️ Apoio do morador ${Math.round(ar.apoio)}%</span></div><div class="barra apoio"><i style="width:${ar.apoio}%"></i></div>`;
  }
  h+=`<div class="acoes" style="margin-top:10px">`;
  if(meu){
    const cs=G.custoSoldado(jog,id);
    if(fj.reforco>0) h+=`<button class="ac ouro full" data-a="ref"><span class="ic">🎖️</span><span>Colocar reforço<small>${fj.reforco} disponíveis (grátis)</small></span></button>`;
    h+=`<button class="ac" data-a="recr"><span class="ic">👥</span><span>Recrutar<small>${fmt(cs)} cada</small></span></button>`;
    h+=`<button class="ac" data-a="mover" ${ar.sold<2?'disabled':''}><span class="ic">🚚</span><span>Mover<small>pelo seu território</small></span></button>`;
    const cn=G.custoNivel(id); h+=`<button class="ac" data-a="nivel" ${cn==null?'disabled':''}><span class="ic">${fj.tipo==='policia'?'🏢':'💸'}</span><span>${cn==null?'Nível máximo':'Subir nível '+(ar.nivel+1)}<small>${cn==null?'':fmt(cn)+' · mais renda'+(fj.tipo==='faccao'?', mais calor':'')}</small></span></button>`;
    h+=`<button class="ac" data-a="barric" ${ar.barric?'disabled':''}><span class="ic">🧱</span><span>${ar.barric?'Tem barricada':'Barricada'}<small>${ar.barric?'+30% defesa':fmt(G.custoBarric(id))+' · +30% defesa'}</small></span></button>`;
    h+=`<button class="ac" data-a="social"><span class="ic">🎁</span><span>${fj.tipo==='policia'?'Projeto social':'Ajudar o morador'}<small>${fmt(G.custoAcaoSocial(id))} · apoio +18</small></span></button>`;
    if(ch) h+=`<button class="ac" data-a="movchefe"><span class="ic">👑</span><span>Mudar ${ch.nome}<small>para outra comunidade sua</small></span></button>`;
    else h+=`<button class="ac" data-a="chefe" ${fj.chefes.length>=3?'disabled':''}><span class="ic">👑</span><span>Pôr chefe<small>${fj.chefes.length}/3 contratados</small></span></button>`;
  } else {
    const minhasViz=G.VIZ[id].filter(v=>s.a[v].dono===jog);
    const pode=G.podeAtacar(jog,ar.dono);
    if(minhasViz.length){
      h+=`<button class="ac forte full" data-a="atacar" ${pode?'':'disabled'}><span class="ic">💥</span><span>${fj.tipo==='policia'?'Fazer operação':'Invadir'}<small>${pode?'de '+minhasViz.map(v=>G.AREA[v].nome).slice(0,2).join(', ')+(minhasViz.length>2?'…':''):'vocês estão em '+(rel.st==='alianca'?'aliança':'trégua')}</small></span></button>`;
      if(ar.dono==='independente') h+=`<button class="ac" data-a="protecao"><span class="ic">🤝</span><span>Oferecer proteção<small>anexar sem tiro</small></span></button>`;
    } else h+=`<div class="ac full" style="opacity:.7"><span class="ic">🧭</span><span>Sem fronteira com você<small>conquiste um vizinho para chegar aqui</small></span></div>`;
    h+=`<button class="ac" data-a="espiao"><span class="ic">🕵️</span><span>Espionar<small>olheiro, X9, racha</small></span></button>`;
    if(f.tipo!=='independente'&&ar.dono!=='policia'||ar.dono==='policia') h+=`<button class="ac" data-a="diplo"><span class="ic">📜</span><span>${f.nome}<small>ver na Diplomacia</small></span></button>`;
  }
  h+=`</div>`;
  if(meu&&fj.tipo!=='policia'&&fj.tipo!=='independente'){
    h+=`<div class="linha" style="margin-top:6px"><span>${fj.arrego?'✅ Pagando arrego à polícia':'Arrego desligado'} (${fmt(G.custoArrego(jog))}/dia: menos operações)</span><button class="chip ${fj.arrego?'meu':''}" data-a="arrego">${fj.arrego?'Parar':'Pagar'}</button></div>`;
  }
  $('#sheetC').innerHTML=h; $('#sheet').classList.remove('oculto');
  $('#shX').onclick=fecharSheet;
  $('#sheetC').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>acaoArea(b.dataset.a,id));
}
function acaoArea(a,id){
  const s=S(); const jog=s.jog; const fj=J(); G.som.clique();
  if(a==='ref'){ escolherQtd({titulo:`Reforço em ${G.AREA[id].nome}`,max:fj.reforco,ini:fj.reforco,bt:'Colocar'},n=>{ G.colocarReforco(jog,id,n); G.fxTexto(id,'+'+n,'#ffd27a'); atualizar(); }); }
  if(a==='recr'){ const cs=G.custoSoldado(jog,id); const max=Math.floor(fj.caixa/cs); if(max<1){ toast('Falta dinheiro.','ruim'); return; }
    escolherQtd({titulo:`Recrutar em ${G.AREA[id].nome}`,max:Math.min(max,60),ini:Math.min(5,max),bt:'Recrutar',custo:cs},n=>{ const r=G.recrutar(jog,id,n); if(r.erro) toast(r.erro,'ruim'); else { G.fxTexto(id,'+'+n,'#4ade80'); G.som.dinheiro(); if(n>=5||s.tut===1) cumprir(1); } atualizar(); }); }
  if(a==='mover'){ entrarModo({tipo:'mover',de:id},`Toque na comunidade sua para onde quer mandar ${nomeSold()}.`); }
  if(a==='nivel'){ const r=G.melhorarNegocio(jog,id); r.erro?toast(r.erro,'ruim'):(toast('Nível subiu: mais renda.','bom'),G.som.dinheiro()); atualizar(); }
  if(a==='barric'){ const r=G.barricada(jog,id); r.erro?toast(r.erro,'ruim'):toast('Barricada montada.','bom'); atualizar(); }
  if(a==='social'){ const r=G.acaoSocial(jog,id); r.erro?toast(r.erro,'ruim'):toast('O morador gostou. Apoio subiu.','bom'); atualizar(); }
  if(a==='arrego'){ fj.arrego=!fj.arrego; toast(fj.arrego?'Arrego pago todo dia: bem menos operação policial.':'Parou de pagar arrego.', fj.arrego?'bom':''); atualizar(); }
  if(a==='chefe') escolherChefe(id);
  if(a==='movchefe') entrarModo({tipo:'chefe',de:id},'Toque na comunidade sua para onde o chefe vai.');
  if(a==='atacar') telaAtaque(id);
  if(a==='protecao') telaProtecao(id);
  if(a==='espiao') telaEspiao(id);
  if(a==='diplo'){ fecharSheet(); abrirPainel('diplo'); }
}
function escolherQtd(o,cb){
  let n=Math.max(1,Math.min(o.ini||1,o.max));
  const render=()=>{ $('#qN').textContent=n; $('#qS').value=n; if(o.custo) $('#qC').textContent=fmt(n*o.custo); };
  modal(`<h2>${esc(o.titulo)}</h2><div class="qtd"><button id="qM">−</button><b id="qN">${n}</b><button id="qP">+</button></div>
    <input type="range" class="slider" id="qS" min="1" max="${o.max}" value="${n}">
    <div class="qtd-atalhos"><button data-q="1">1</button><button data-q="5">5</button><button data-q="half">Metade</button><button data-q="max">Tudo (${o.max})</button></div>
    ${o.custo?`<p style="text-align:center">Custo: <b id="qC">${fmt(n*o.custo)}</b></p>`:''}
    <div class="bts"><button class="bt" id="qX">Cancelar</button><button class="bt bt-ouro" id="qOk">${o.bt}</button></div>`,c=>{
    c.querySelector('#qM').onclick=()=>{n=Math.max(1,n-1);render();}; c.querySelector('#qP').onclick=()=>{n=Math.min(o.max,n+1);render();};
    c.querySelector('#qS').oninput=e=>{n=+e.target.value;render();};
    c.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const q=b.dataset.q; n=q==='max'?o.max:q==='half'?Math.max(1,Math.ceil(o.max/2)):Math.min(o.max,+q); render();});
    c.querySelector('#qX').onclick=fecharModal; c.querySelector('#qOk').onclick=()=>{fecharModal(); cb(n);};
  });
}
/* ---------- ataque ---------- */
function telaAtaque(alvo){
  const s=S(); const jog=s.jog; const fj=J();
  const origens=G.VIZ[alvo].filter(v=>s.a[v].dono===jog&&s.a[v].sold>1).sort((a,b)=>s.a[b].sold-s.a[a].sold);
  if(!origens.length){ toast('Suas comunidades vizinhas precisam de pelo menos 2 '+nomeSold()+'.','ruim'); return; }
  let de=origens[0], n=s.a[de].sold-1, item=null;
  const itens=G.ITENS[fj.tipo]||G.ITENS.faccao;
  const vis=G.visivel(alvo); const ad=s.a[alvo]; const fd=s.fac[ad.dono];
  const render=()=>{
    n=Math.min(n,s.a[de].sold-1);
    const ch=G.chance(jog,de,alvo,n,item);
    const corCh=ch>.7?'var(--grn)':ch>.45?'var(--ac2)':'var(--red)';
    $('#modalC').innerHTML=`<h2>${fj.tipo==='policia'?'OPERAÇÃO':'INVASÃO'}: ${esc(G.AREA[alvo].nome)}</h2>
      <p class="prog">${fd.nome}${G.AREA[alvo].morro?' · morro (+25% defesa)':''}${ad.barric&&vis?' · barricada':''}${ad.chefe&&vis?' · chefe '+G.chefeInfo(ad.chefe).nome:''}</p>
      ${origens.length>1?`<div class="lbl">Sair de</div><div class="itens-sel">${origens.map(o=>`<button data-o="${o}" class="${o===de?'on':''}">${esc(G.AREA[o].nome)} (${s.a[o].sold})</button>`).join('')}</div>`:''}
      <div class="versus"><div class="lado"><small>Você manda</small><b>${n}</b><small>×${G.forcaAtaque(jog,de,n,item).toFixed(2)} força</small></div><div class="vs">VS</div><div class="lado"><small>Defesa</small><b>${vis?ad.sold:'?'}</b><small>×${G.forcaDefesa(alvo).toFixed(2)} força</small></div></div>
      <input type="range" class="slider" id="aS" min="1" max="${s.a[de].sold-1}" value="${n}">
      <div class="lbl">Item especial (opcional)</div>
      <div class="itens-sel">${itens.map(it=>`<button data-it="${it.id}" class="${item===it.id?'on':''}" ${(fj.itens[it.id]||0)>0?'':'disabled'}>${it.ic} ${it.nome} ×${fj.itens[it.id]||0}</button>`).join('')}</div>
      <div class="chance" style="color:${corCh}"><b>${vis?Math.round(ch*100)+'%':'??'}</b>chance de ${fj.tipo==='policia'?'ocupar':'tomar'}${vis?'':' (mande um olheiro para saber)'}</div>
      <div class="bts"><button class="bt" id="aX">Cancelar</button><button class="bt bt-verm" id="aOk">${fj.tipo==='policia'?'🚨 Operação':'💥 Invadir'}</button></div>`;
    const c=$('#modalC');
    c.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{de=b.dataset.o; n=s.a[de].sold-1; render();});
    c.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{item=item===b.dataset.it?null:b.dataset.it; render();});
    c.querySelector('#aS').oninput=e=>{n=+e.target.value; render();};
    c.querySelector('#aX').onclick=fecharModal;
    c.querySelector('#aOk').onclick=()=>{ fecharModal(); executarAtaque(de,alvo,n,item); };
  };
  modal('',()=>{}); render();
}
function executarAtaque(de,alvo,n,item){
  const s=S(); const jog=s.jog; const nomeDef=s.fac[s.a[alvo].dono].nome;
  if(item==='drone'){ s.a[alvo].visto=s.dia+2; }
  const r=G.atacar(jog,de,alvo,n,item);
  if(r.erro){ toast(r.erro,'ruim'); return; }
  cumprir(2);
  setTimeout(()=>{
    modal(`<div class="resultado"><div class="grande ${r.venceu?'win':'lose'}">${r.venceu?(J().tipo==='policia'?'OCUPADA!':'TOMOU!'):'NÃO DEU'}</div>
      <p><b>${esc(G.AREA[alvo].nome)}</b> ${r.venceu?'agora é sua.':'continua com '+esc(nomeDef)+'.'}</p>
      <p class="prog">Você perdeu ${r.perdasA} · eles perderam ${r.perdasD}${r.chefeCapturado?` · chefe ${r.chefeCapturado} caiu`:''}${r.chefeFugiu?` · chefe ${r.chefeFugiu} fugiu`:''}${r.balaPerdida?' · bala perdida: aprovação caiu':''}</p>
      ${r.eliminou?`<p>🏴 <b>${S().fac[r.eliminou].nome}</b> foi eliminada!</p>`:''}
      <button class="bt bt-ouro" id="rOk">Ok</button></div>`,c=>c.querySelector('#rOk').onclick=fecharModal);
    atualizar(); if(r.venceu) abrirArea(alvo,true);
  },1500);
}
G.on('batalha',r=>{
  if(!S()) return; const jog=S().jog; const cor=(S().fac[r.f]||{}).cor||'#fff';
  const envolve=r.f===jog||r.def===jog;
  G.fxTiros(r.origem,r.alvo,cor,r.venceu);
  if(envolve||r.operacao){ G.som.tiroteio(Math.min(2,(r.n||5)/8)); if(r.operacao&&r.def===jog) G.som.sirene(); }
  if(r.venceu) setTimeout(()=>G.fxTexto(r.alvo,r.operacao?'OPERAÇÃO':'TOMADA',cor),1200);
});
/* ---------- proteção / espionagem ---------- */
function telaProtecao(alvo){
  const s=S(); const fj=J(); const base=Math.round(300+s.a[alvo].sold*60+G.AREA[alvo].pop*8);
  let of=Math.min(base,Math.max(100,Math.floor(fj.caixa/50)*50));
  const render=()=>{ const p=G.chanceProtecao(s.jog,alvo,of);
    $('#modalC').innerHTML=`<h2>Proteção: ${esc(G.AREA[alvo].nome)}</h2><p>Os donos de lá são independentes. Ofereça dinheiro e proteção para eles entrarem para ${esc(fj.nome)} sem tiro. Quanto mais forte você estiver nos vizinhos, maior a chance.</p>
    <div class="qtd"><b style="font-size:24px">${fmt(of)}</b></div><input type="range" class="slider" id="pS" min="100" max="${Math.max(100,Math.min(fj.caixa,base*3))}" step="50" value="${of}">
    <div class="chance" style="color:${p>.6?'var(--grn)':p>.35?'var(--ac2)':'var(--red)'}"><b>${Math.round(p*100)}%</b>chance de aceitar</div>
    <p class="prog">Se recusarem, o dinheiro já foi.</p>
    <div class="bts"><button class="bt" id="pX">Cancelar</button><button class="bt bt-ouro" id="pOk" ${fj.caixa<of?'disabled':''}>Oferecer</button></div>`;
    const c=$('#modalC'); c.querySelector('#pS').oninput=e=>{of=+e.target.value;render();}; c.querySelector('#pX').onclick=fecharModal;
    c.querySelector('#pOk').onclick=()=>{ const r=G.proporProtecao(s.jog,alvo,of); fecharModal(); if(r.erro) toast(r.erro,'ruim'); else if(r.ok){ toast(`${G.AREA[alvo].nome} aceitou a proteção!`,'bom'); G.som.vitoria(); G.fxTexto(alvo,'ANEXADA',J().cor); } else toast('Recusaram a proposta.','ruim'); atualizar(); };
  };
  modal('',()=>{}); render();
}
function telaEspiao(alvo){
  const s=S(); const fj=J(); const E=G.ESPI; const ar=s.a[alvo];
  const ops=Object.keys(E).filter(k=>!(k==='x9'&&(ar.dono==='policia'||fj.tipo==='policia'||ar.dono==='independente'))&&!(k==='racha'&&ar.dono==='independente'));
  modal(`<h2>🕵️ Espionagem: ${esc(G.AREA[alvo].nome)}</h2><p class="prog">${s.fac[ar.dono].nome}</p>
    ${ops.map(k=>{const e=E[k]; const p=k==='racha'?G.chanceRacha(alvo):e.chance; return `<button class="ac full" data-e="${k}" style="width:100%;margin-bottom:6px" ${fj.caixa<e.custo?'disabled':''}><span class="ic">${e.ic}</span><span>${e.nome} · ${fmt(e.custo)}<small>${e.desc} Chance ${Math.round(p*100)}%.</small></span></button>`;}).join('')}
    <p class="prog">Se o espião for pego, a relação com eles piora.</p><button class="bt" id="eX">Fechar</button>`,c=>{
    c.querySelector('#eX').onclick=fecharModal;
    c.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ const k=b.dataset.e; const r=G.espionar(s.jog,k,alvo); fecharModal();
      if(r.erro) toast(r.erro,'ruim'); else if(!r.ok) toast('O espião foi descoberto!','ruim');
      else { if(k==='olheiro'){ toast('Olheiro no lugar: você vê a área e os vizinhos por 4 dias.','bom'); cumprir(4); }
        if(k==='x9') toast('X9 feito: a polícia vai aparecer lá amanhã.','bom');
        if(k==='racha'){ toast('Deu racha! A comunidade virou independente.','bom'); G.fxTexto(alvo,'RACHA','#fff'); } }
      atualizar(); });
  });
}
function escolherChefe(onde){
  const s=S(); const fj=J(); const livres=G.CHEFES.filter(c=>G.chefeLivre(c.id));
  modal(`<h2>👑 Pôr chefe em ${esc(G.AREA[onde].nome)}</h2><p class="prog">Até 3 chefes. Se a comunidade cair, ele pode fugir ou ser preso.</p>
    ${livres.length?livres.map(c=>`<div class="card chefe"><div class="av">${avatar(c)}</div><div style="flex:1"><b>${c.nome}</b><small>${c.desc}</small></div><button class="mini-bts" style="margin:0"><span class="bt bt-ouro" data-c="${c.id}" style="padding:8px 10px;font-size:12px;${fj.caixa<c.custo?'opacity:.4':''}">${fmt(c.custo)}</span></button></div>`).join(''):'<p>Nenhum chefe livre agora.</p>'}
    <button class="bt" id="cX">Fechar</button>`,c=>{
      c.querySelector('#cX').onclick=fecharModal;
      c.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ const r=G.contratarChefe(s.jog,b.dataset.c,onde); if(r.erro){toast(r.erro,'ruim');return;} fecharModal(); G.som.dinheiro(); toast(`${G.chefeInfo(b.dataset.c).nome} assumiu ${G.AREA[onde].nome}.`,'ouro'); cumprir(6); atualizar(); });
  });
}
function avatar(c){ return `<img src="img/chefes/${c.id}.webp" alt="" onerror="this.replaceWith(document.createTextNode('${c.ic}'))">`; }
G.avatar=avatar;

/* ---------- painéis ---------- */
let painelAtual=null, painelSec=null;
function abrirPainel(p,sec){
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('ativo',b.dataset.p===p||(p===null&&b.dataset.p==='mapa')));
  if(p==='mapa'||!p){ painelAtual=null; $('#painel').classList.add('oculto'); document.body.classList.remove('painelaberto'); return; }
  fecharSheet(); if(modo) sairModo();
  painelAtual=p; painelSec=sec||null; $('#painel').classList.remove('oculto'); document.body.classList.add('painelaberto');
  renderPainel(p);
  if(sec){ setTimeout(()=>{ const x=document.getElementById('sec-'+sec); if(x) x.scrollIntoView({block:'start'}); },30); } else $('#painelC').scrollTop=0;
  if(p==='diplo') cumprirDiplo=true;
  if(p==='noticias') $('#bNews').classList.add('oculto');
}
let cumprirDiplo=false;
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{ G.som.clique(); abrirPainel(b.dataset.p); });
$('#painelX').onclick=()=>abrirPainel(null);
$('#hudFac').onclick=()=>abrirPainel('faccao');
function renderPainel(p){
  const s=S(); const fj=J(); const jog=s.jog; let h='';
  if(p==='faccao'){
    $('#painelT').textContent=fj.nome;
    const b=G.balanco(jog); const ids=G.areasDe(jog);
    const [oa,ot]=G.progressoObj();
    h+=`<div class="card"><div class="fac-linha"><div class="selo" style="background:${fj.cor}">${fj.sigla}</div><div><b>${esc(s.apelido)}</b><div class="prog">${tipoNome[fj.tipo]} · ${ids.length} comunidades · ${G.somaSold(jog)} ${nomeSold()}</div></div></div>
      <div class="sec">🎯 Objetivo secreto</div><div>${s.obj.txt}</div><div class="barra"><i style="width:${Math.round(oa/ot*100)}%"></i></div><div class="prog">${oa}/${ot}${s.objFeito?' · CUMPRIDO ✅':''}</div></div>`;
    h+=`<div class="sec">💵 Economia por dia</div><div class="card"><div class="linha"><span>Renda das comunidades${fj.tipo==='policia'?' + orçamento':''}</span><b style="color:var(--grn)">+${fmt(b.renda)}</b></div>
      <div class="linha"><span>Salários (${G.somaSold(jog)} × ${fmt(G.salario(jog))})</span><b style="color:var(--red)">−${fmt(b.sal)}</b></div>
      ${fj.tipo!=='policia'?`<div class="linha"><span>Arrego ${fj.arrego?'(ligado)':'(desligado)'}</span><b>${fj.arrego?'−'+fmt(b.arr):'—'}</b></div>`:`<div class="linha"><span>Aprovação</span><b>${Math.round(fj.aprov)}%</b></div>`}
      <div class="linha"><span><b>Saldo</b></span><b style="color:${b.liq>=0?'var(--grn)':'var(--red)'}">${b.liq>=0?'+':''}${fmt(b.liq)}</b></div>
      ${fj.tipo!=='policia'?`<div class="mini-bts"><button id="btArrego" class="${fj.arrego?'':'ouro'}">${fj.arrego?'Parar de pagar arrego':'Pagar arrego ('+fmt(G.custoArrego(jog))+'/dia)'}</button></div><div class="prog" style="margin-top:6px">Arrego corta muito a chance de operação policial nas suas comunidades.</div>`:''}</div>`;
    const regs=G.regioesDominadas(jog);
    h+=`<div class="sec">🎖️ Reforço semanal</div><div class="card"><div class="linha"><span>Próximo reforço (a cada 7 dias)</span><b>${G.reforcoSemanal(jog)}</b></div><div class="prog">1 a cada 3 comunidades (mínimo 3) + bônus por região inteira: ${Object.keys(M.regioes).map(r=>`${M.regioes[r].nome} +${M.regioes[r].bonus}${regs.includes(r)?' ✅':''}`).join(' · ')}</div>${fj.reforco?`<div class="mini-bts"><button class="ouro" id="btRefMapa">Colocar ${fj.reforco} no mapa</button></div>`:''}</div>`;
    // cartas
    const tro=G.podeTrocar(jog);
    h+=`<div class="sec" id="sec-cartas">🃏 Cartas (estilo WAR)</div><div class="card"><div class="cartas">${[0,1,2,3,4].map(i=>fj.cartas[i]?`<div class="carta">${fj.cartas[i]}</div>`:'<div class="carta vazia"></div>').join('')}</div>
      <div class="prog">Conquistou pelo menos 1 comunidade na semana? Ganha 1 carta. 3 iguais ou 3 diferentes (★ vale qualquer uma) trocam por reforço: agora vale <b>${G.valorTroca(jog)}</b>.</div>
      <div class="mini-bts"><button class="ouro" id="btTroca" ${tro?'':'disabled'}>Trocar por ${G.valorTroca(jog)} ${nomeSold()}</button></div></div>`;
    // chefes
    h+=`<div class="sec">👑 Chefes (${fj.chefes.length}/3)</div>`;
    if(!fj.chefes.length) h+=`<div class="card prog">Nenhum chefe ainda. Toque numa comunidade sua e use “Pôr chefe”. Cada chefe dá um bônus forte onde estiver.</div>`;
    for(const cid of fj.chefes){ const c=G.chefeInfo(cid); const onde=ids.find(id=>s.a[id].chefe===cid);
      h+=`<div class="card chefe"><div class="av">${avatar(c)}</div><div style="flex:1"><b>${c.nome}</b><small>${c.desc}</small><small>📍 ${onde?G.AREA[onde].nome:'sem base'}</small></div>${onde?`<button class="x" data-ir="${onde}">📍</button>`:''}</div>`; }
    // itens
    const itens=G.ITENS[fj.tipo]||G.ITENS.faccao;
    h+=`<div class="sec">🧰 Equipamento especial</div><div class="grade">${itens.map(it=>`<div class="item"><div class="ic">${it.ic}</div><b>${it.nome}</b><div class="prog">${it.desc}</div><div class="q">×${fj.itens[it.id]||0}</div><button data-item="${it.id}" ${fj.caixa<it.custo?'disabled':''}>${fmt(it.custo)}</button></div>`).join('')}</div><div class="prog" style="margin-top:4px">Use na tela de ${fj.tipo==='policia'?'operação':'invasão'}. Um por ataque.</div>`;
    // melhorias
    h+=`<div class="sec">📈 Melhorias</div><div class="grade">${G.MELH.map(m=>{const nv=fj.melh[m.id]||0; const c=m.custo[nv]; return `<div class="item"><div class="ic">${m.ic}</div><b>${m.nome}</b><div class="prog">${m.desc}</div><div class="q">${nv}/${m.max}</div><button data-mel="${m.id}" ${nv>=m.max||fj.caixa<c?'disabled':''}>${nv>=m.max?'Máximo':fmt(c)}</button></div>`;}).join('')}</div>`;
    $('#painelC').innerHTML=h;
    const c=$('#painelC');
    const ba=c.querySelector('#btArrego'); if(ba) ba.onclick=()=>{ fj.arrego=!fj.arrego; atualizar(); };
    const br=c.querySelector('#btRefMapa'); if(br) br.onclick=()=>{ abrirPainel(null); const fr=ids.filter(id=>G.fronteiraInimiga(id).length); G.destaques=new Set(fr); toast('Toque numa comunidade verde-claro e use “Colocar reforço”.','ouro'); setTimeout(()=>G.destaques=new Set(),5000); };
    c.querySelector('#btTroca').onclick=()=>{ const r=G.trocarCartas(jog); if(r.erro) toast(r.erro,'ruim'); else { toast(`+${r.v} de reforço!`,'ouro'); G.som.dinheiro(); } atualizar(); };
    c.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{ abrirPainel(null); G.tocarArea(b.dataset.ir); });
    c.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{ const r=G.comprarItem(jog,b.dataset.item); r.erro?toast(r.erro,'ruim'):G.som.dinheiro(); atualizar(); });
    c.querySelectorAll('[data-mel]').forEach(b=>b.onclick=()=>{ const r=G.comprarMelhoria(jog,b.dataset.mel); r.erro?toast(r.erro,'ruim'):(G.som.dinheiro(),toast('Melhoria comprada.','bom')); atualizar(); });
  }
  if(p==='diplo'){
    $('#painelT').textContent='Diplomacia';
    if(s.propostas.length){ h+=`<div class="sec">📨 Propostas</div>`; s.propostas.forEach((pr,i)=>{ const f=s.fac[pr.de]; h+=`<div class="card"><div class="fac-linha"><div class="selo" style="background:${f.cor}">${f.sigla}</div><div><b>${f.nome}</b><div class="prog">${pr.tipo==='tregua'?'propõe trégua de 15 dias':pr.tipo==='alianca'?'propõe aliança':'propõe um acerto: R$ 600 pra você agora'}</div></div></div><div class="mini-bts"><button class="ouro" data-pr="${i}" data-ok="1">Aceitar</button><button data-pr="${i}" data-ok="0">Recusar</button></div></div>`; }); }
    h+=`<div class="sec">🏴 Lados</div>`;
    for(const k in s.fac){ if(k===jog||k==='independente') continue; const f=s.fac[k]; const n=G.areasDe(k).length; if(!n&&!f.vivo) { h+=`<div class="card" style="opacity:.4"><div class="fac-linha"><div class="selo" style="background:${f.cor}">${f.sigla}</div><b>${f.nome}</b><div class="rt">eliminada</div></div></div>`; continue; }
      const r=G.relacao(jog,k); const st=r.st==='guerra'?'<span class="chip guerra">Guerra</span>':r.st==='alianca'?'<span class="chip ali">Aliança</span>':r.st==='tregua'?`<span class="chip treg">Trégua até dia ${r.ate}</span>`:'<span class="chip">Neutro</span>';
      const policia=k==='policia'||fj.tipo==='policia';
      h+=`<div class="card"><div class="fac-linha"><div class="selo" style="background:${f.cor}">${f.sigla}</div><div><b>${f.nome}</b><div class="prog">${tipoNome[f.tipo]} · ${n} comunidades · ${G.somaSold(k)} armados · ${f.chefes.length} chefes</div></div><div class="rt">${st}<br>relação ${Math.round(r.v)}</div></div>
        <div class="barra"><i style="width:${(r.v+100)/2}%;background:${r.v<0?'linear-gradient(90deg,#ef4444,#f59e0b)':'linear-gradient(90deg,#22c55e,#86efac)'}"></i></div>
        <div class="mini-bts">
        ${r.st==='guerra'?`<button data-d="${k}" data-t="tregua">Trégua (${Math.round(G.chanceDiplo(jog,k,'tregua')*100)}%)</button>`:''}
        ${!policia&&r.st!=='alianca'?`<button data-d="${k}" data-t="alianca">Aliança (${Math.round(G.chanceDiplo(jog,k,'alianca')*100)}%)</button>`:''}
        ${!policia?`<button data-d="${k}" data-t="acerto" ${fj.caixa<500?'disabled':''}>Acerto R$ 500 (+relação)</button>`:''}
        ${r.st==='alianca'?`<button class="ouro" data-d="${k}" data-t="ajuda">🆘 Pedir reforço</button>`:''}
        ${r.st!=='guerra'?`<button class="verm" data-d="${k}" data-t="guerra">${r.st==='neutro'?'Declarar guerra':'Romper'}</button>`:''}
        </div>${r.recusa&&r.recusa>s.dia?`<div class="prog">Recusaram há pouco. Tente de novo no dia ${r.recusa}.</div>`:''}</div>`;
    }
    h+=`<div class="prog">Aliados não se atacam, entram juntos na guerra e mandam reforço. Quem cresce demais vira alvo: as outras se juntam contra você. Ameaça atual: <b>${Math.round(s.ameaca*100)}%</b> do mapa.</div>`;
    $('#painelC').innerHTML=h;
    const c=$('#painelC');
    c.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{ G.responderProposta(+b.dataset.pr,b.dataset.ok==='1'); if(b.dataset.ok==='1'){ toast('Fechado.','bom'); cumprir(5);} atualizar(); });
    c.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ const k=b.dataset.d,t=b.dataset.t;
      if(t==='ajuda'){ const r=G.pedirAjuda(jog,k); if(r.erro) toast(r.erro,'ruim'); else { toast(`${s.fac[k].nome} mandou ${r.n} para ${G.AREA[r.destino].nome}.`,'bom'); G.fxTexto(r.destino,'+'+r.n,s.fac[k].cor); } atualizar(); return; }
      if(t==='guerra'){ modal(`<h2>Tem certeza?</h2><p>${t==='guerra'?'Guerra com '+s.fac[k].nome+'. Eles vão atacar suas fronteiras.':''}</p><div class="bts"><button class="bt" id="gX">Não</button><button class="bt bt-verm" id="gOk">Guerra</button></div>`,cc=>{ cc.querySelector('#gX').onclick=fecharModal; cc.querySelector('#gOk').onclick=()=>{ G.diplomacia(jog,k,'guerra'); fecharModal(); atualizar(); }; }); return; }
      const r=G.diplomacia(jog,k,t); if(r.erro) toast(r.erro,'ruim'); else if(r.ok){ toast(r.msg||'Aceitaram!','bom'); if(t!=='acerto') cumprir(5); } else toast('Recusaram.','ruim');
      atualizar(); });
  }
  if(p==='noticias'){
    $('#painelT').textContent='Notícias';
    h+=`<div class="jornal-cab"><h3>O GRITO DO RIO</h3><small>Dia ${s.dia} · as notícias da guerra nas comunidades (jornal fictício)</small></div>`;
    h+=s.noticias.map(n=>`<div class="noticia ${n.tipo}" ${n.area?`data-ir="${n.area}"`:''}><div class="d">Dia ${n.d}</div><div class="t">${esc(n.txt)}${n.area?' <span style="color:var(--mut)">📍</span>':''}</div></div>`).join('')||'<p class="prog">Nada ainda.</p>';
    $('#painelC').innerHTML=h;
    $('#painelC').querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>{ abrirPainel(null); G.tocarArea(b.dataset.ir); });
  }
  if(p==='menu'){
    $('#painelT').textContent='Menu';
    const med=G.MEDALHAS;
    h+=`<div class="card"><div class="linha"><span>Som</span><button class="chip ${G.som.ligado?'meu':''}" id="mSom">${G.som.ligado?'🔊 Ligado':'🔇 Desligado'}</button></div>
      <div class="linha"><span>Dificuldade</span><b>${{facil:'Fácil',normal:'Normal',dificil:'Difícil'}[s.dif]}</b></div>
      <div class="linha"><span>Batalhas · conquistas · perdas</span><b>${s.stats.batalhas} · ${s.stats.conq} · ${s.stats.perd}</b></div>
      <div class="linha"><span>Operações sofridas</span><b>${s.stats.opsSofridas}</b></div></div>
      <div class="sec">🏅 Medalhas (${Object.keys(s.medalhas).length}/${med.length})</div><div class="medalhas">${med.map(m=>`<div class="med ${s.medalhas[m.id]?'':'off'}"><span class="ic">${m.ic}</span><span>${m.nome}${s.medalhas[m.id]?`<div class="prog">dia ${s.medalhas[m.id]}</div>`:''}</span></div>`).join('')}</div>
      <div class="sec">Jogo</div>
      <button class="bt" id="mComo">❓ Como jogar</button><div style="height:8px"></div>
      <button class="bt" id="mNovo">🔄 Novo jogo</button><div style="height:8px"></div>
      <button class="bt" id="mInicio">🏠 Tela inicial</button>
      <p class="aviso" style="text-align:center">Dono do Morro · obra de ficção. Facções, chefes e jornal são inventados; as comunidades são reais e aparecem só como cenário, em posições aproximadas. Contorno do mapa: IBGE.</p>`;
    $('#painelC').innerHTML=h; const c=$('#painelC');
    c.querySelector('#mSom').onclick=()=>{ G.som.alternar(); G.som.clique(); renderPainel('menu'); };
    c.querySelector('#mComo').onclick=comoJogar;
    c.querySelector('#mNovo').onclick=()=>modal(`<h2>Começar de novo?</h2><p>O jogo atual será apagado.</p><div class="bts"><button class="bt" id="nX">Não</button><button class="bt bt-verm" id="nOk">Apagar e começar</button></div>`,cc=>{ cc.querySelector('#nX').onclick=fecharModal; cc.querySelector('#nOk').onclick=()=>{ fecharModal(); pararAuto(); G.apagarSave(); abrirPainel(null); telaInicio(); telaEscolha(); }; });
    c.querySelector('#mInicio').onclick=()=>{ pararAuto(); G.salvar(); abrirPainel(null); telaInicio(); };
  }
}

/* ---------- passar o dia ---------- */
function proximoDia(){
  const s=S(); if(!s||s.perdeu) return;
  if(!$('#modal').classList.contains('oculto')) return;
  const antes=G.areasDe(s.jog).length;
  const r=G.passarDia();
  cumprir(3);
  const depois=G.areasDe(s.jog).length;
  if(r&&r.semana){ toast(`🎖️ Nova semana: ${J().reforco} ${nomeSold()} de reforço${r.carta?' · ganhou carta '+r.carta:''}`,'ouro'); G.som.dinheiro(); }
  else if(r) toast(`Dia ${s.dia}: ${r.renda>=0?'+':''}${fmt(r.renda)}${depois<antes?` · perdeu ${antes-depois} comunidade${antes-depois>1?'s':''}!`:''}`, depois<antes?'ruim':'');
  atualizar();
  if(s.propostas.length && !autoTimer) mostrarProposta();
  if(depois<antes && autoTimer){ pararAuto(); toast('Pausado: você perdeu território.','ruim'); }
}
$('#btDia').onclick=()=>{ G.som.clique(); proximoDia(); };
function pararAuto(){ if(autoTimer){ clearInterval(autoTimer); autoTimer=null; } $('#btAuto').classList.remove('on'); }
$('#btAuto').onclick=()=>{ if(autoTimer){ pararAuto(); toast('Pausado.'); } else { autoTimer=setInterval(()=>{ if($('#modal').classList.contains('oculto')) proximoDia(); },2600); $('#btAuto').classList.add('on'); toast('Os dias passam sozinhos. Toque de novo para pausar.'); } };
function mostrarProposta(){ const s=S(); if(!s.propostas.length||!$('#modal').classList.contains('oculto')) return; const pr=s.propostas[0]; const f=s.fac[pr.de];
  modal(`<div class="tut"><div class="big">📨</div><h2>${f.nome}</h2><p>${pr.tipo==='tregua'?'quer uma trégua de 15 dias.':pr.tipo==='alianca'?'quer fechar aliança com você: um não ataca o outro e vocês lutam juntos.':'oferece um acerto: R$ 600 agora e relação melhor.'}</p>
    <div class="bts"><button class="bt" id="prN">Recusar</button><button class="bt bt-ouro" id="prS">Aceitar</button></div></div>`,c=>{
    c.querySelector('#prN').onclick=()=>{ G.responderProposta(0,false); fecharModal(); atualizar(); };
    c.querySelector('#prS').onclick=()=>{ G.responderProposta(0,true); fecharModal(); toast('Fechado.','bom'); cumprir(5); atualizar(); };
  }); }
G.on('proposta',()=>{ if(S()) setTimeout(()=>atualizar(),0); });
G.on('medalha',m=>{ setTimeout(()=>toast(`🏅 Medalha: ${m.ic} ${m.nome}`,'ouro'),400); });
G.on('fim',e=>{ pararAuto(); setTimeout(()=>{ const s=S();
  if(e.venceu){ G.som.vitoria(); modal(`<div class="tut"><div class="big">👑</div><h2>OBJETIVO CUMPRIDO!</h2><p>${s.obj.txt}</p><p>${esc(s.apelido)}, ${J().nome} é dona do Rio em ${s.dia} dias.</p><p class="prog">${G.areasDe(s.jog).length} comunidades · ${s.stats.conq} conquistas · ${Object.keys(s.medalhas).length} medalhas</p><button class="bt bt-ouro" id="fOk">Continuar jogando</button></div>`,c=>c.querySelector('#fOk').onclick=()=>{fecharModal();atualizar();}); }
  else { modal(`<div class="tut"><div class="big">🪦</div><h2>PERDEU TUDO</h2><p>${J().nome} foi varrida do mapa no dia ${s.dia}.</p><div class="bts"><button class="bt" id="fIni">Tela inicial</button><button class="bt bt-ouro" id="fNovo">Jogar de novo</button></div></div>`,c=>{ c.querySelector('#fIni').onclick=()=>{fecharModal();G.apagarSave();telaInicio();}; c.querySelector('#fNovo').onclick=()=>{fecharModal();G.apagarSave();telaInicio();telaEscolha();}; }); }
 },1700); });

/* ---------- tutorial ---------- */
const SLIDES=[
  {ic:'🗺️',t:'O MAPA É O RIO',p:'Cada bolinha é uma comunidade de verdade: Rocinha, Alemão, Maré, Cidade de Deus… O número é quantos armados tem lá. A cor mostra quem manda.'},
  {ic:'💥',t:'ESTILO WAR',p:'Toque numa comunidade sua e depois numa vizinha para invadir. O jogo mostra a chance de vencer. Morro defende melhor. Toda semana chega reforço, e quem conquista ganha cartas.'},
  {ic:'🔥',t:'CALOR E POLÍCIA',p:'Quanto mais movimento, mais calor. Calor alto traz operação policial. Pague arrego, ajude o morador e espalhe olheiros. Na Polícia, você ocupa e precisa manter a aprovação.'},
  {ic:'🤝',t:'CONVERSA TAMBÉM GANHA',p:'Faça trégua e aliança, ofereça proteção a quem não tem facção, contrate chefes e use espiões para dar o X9 ou provocar racha no inimigo.'},
];
function introTutorial(){ let i=0; const r=()=>{ const sl=SLIDES[i];
  modal(`<div class="tut"><div class="big">${sl.ic}</div><h2>${sl.t}</h2><p>${sl.p}</p><div class="pontos">${SLIDES.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>
    <div class="bts"><button class="bt" id="tPular">Pular</button><button class="bt bt-ouro" id="tProx">${i<SLIDES.length-1?'Próximo':'Começar'}</button></div></div>`,c=>{
    c.querySelector('#tPular').onclick=()=>{ fecharModal(); depoisTut(); };
    c.querySelector('#tProx').onclick=()=>{ i++; if(i>=SLIDES.length){ fecharModal(); depoisTut(); } else r(); };
  }); }; $('#modal').dataset.travado='1'; r(); }
function depoisTut(){ delete $('#modal').dataset.travado; const s=S(); setTimeout(()=>modal(`<div class="tut"><div class="big">🎯</div><h2>SEU OBJETIVO SECRETO</h2><p>${s.obj.txt}</p><p class="prog">Siga as missões no topo da tela para aprender. Cada uma dá dinheiro.</p><button class="bt bt-ouro" id="okO">Bora</button></div>`,c=>c.querySelector('#okO').onclick=()=>{fecharModal(); atualizar(); if(G.alvoMissao) G.irPara(G.alvoMissao,1.6);}),200); }
function comoJogar(){
  modal(`<h2>Como jogar</h2>
  ${SLIDES.map(s=>`<p><b>${s.ic} ${s.t}</b><br>${s.p}</p>`).join('')}
  <p><b>▶ Próximo dia</b> passa o tempo: entra a renda, sai o salário, as outras facções jogam e a polícia age. O botão ⏵⏵ faz os dias passarem sozinhos.</p>
  <p><b>Vitória:</b> cumpra o objetivo secreto. Se perder todas as comunidades, acabou.</p>
  <button class="bt bt-ouro" id="cjOk">Entendi</button>`,c=>c.querySelector('#cjOk').onclick=fecharModal);
}
/* botões do mapa */
$('#zMais').onclick=()=>G.zoom(1.5); $('#zMenos').onclick=()=>G.zoom(1/1.5);
$('#zCasa').onclick=()=>G.enquadrar(G.areasDe(S().jog));
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ G.salvar(); pararAuto(); } });
telaInicio();
// para testes
window.__ui={proximoDia,abrirPainel,abrirArea,telaAtaque,executarAtaque,fecharModal,acaoArea};
})();
