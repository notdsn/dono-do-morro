/* Dono do Morro — regras do jogo (estado, economia, combate, IA). Obra de ficção. */
(function(){
'use strict';
const M = window.MAPA;
const G = window.G = window.G || {};
const rnd = Math.random;
const clamp = (v,a,b)=>v<a?a:v>b?b:v;
const pick = a=>a[Math.floor(rnd()*a.length)];
const fmt = n=>'R$ '+Math.round(n).toLocaleString('pt-BR');
G.fmt = fmt; G.clamp = clamp; G.pick = pick;

/* ---------- facções (fictícias) ---------- */
const FAC = {
  vermelho:{nome:'Comando Rubro',sigla:'CR',cor:'#ef4444',tipo:'faccao',pers:'agressiva',caixa:2500,
    hist:'A facção mais antiga e mais numerosa. Nasceu numa cadeia e cresceu na base da guerra: não aceita dividir fronteira.'},
  verde:{nome:'Terceiro Elo',sigla:'TE',cor:'#22c55e',tipo:'faccao',pers:'economica',caixa:3500,
    hist:'Nasceu de um racha. Rica e organizada, prefere contar dinheiro a trocar tiro, mas quando entra em guerra vem com tudo.'},
  amarelo:{nome:'Aliança da Serra',sigla:'AS',cor:'#facc15',tipo:'faccao',pers:'diplomatica',caixa:2800,
    hist:'Pequena e negociadora. Vive de acordos com os donos de morro e troca de lado quando convém.'},
  azul:{nome:'Liga Patriota',sigla:'LP',cor:'#3b82f6',tipo:'milicia',pers:'oportunista',caixa:3200,
    hist:'Milícia de ex-agentes. Cobra taxa de gás, gatonet e van, e avança onde o morador está descontente.'},
  policia:{nome:'Polícia Militar',sigla:'PM',cor:'#cbd5e1',tipo:'policia',pers:'defensiva',caixa:3000,
    hist:'O Estado. Faz operações onde o crime esquenta e ocupa comunidades com bases fixas.'},
  independente:{nome:'Independentes',sigla:'IND',cor:'#6b7280',tipo:'independente',pers:'defensiva',caixa:0,
    hist:'Donos locais sem facção. Poucos e mal armados, mas conhecem o terreno.'}
};
const PERS = {agressiva:{lim:1.25,atq:3},expansiva:{lim:1.35,atq:3},economica:{lim:1.6,atq:2},diplomatica:{lim:1.8,atq:1},oportunista:{lim:1.4,atq:2},defensiva:{lim:2.2,atq:1}};
G.FAC = FAC;
const CORES_NOVA = [{cor:'#ec4899',nome:'Rosa'},{cor:'#a855f7',nome:'Roxo'},{cor:'#f97316',nome:'Laranja'},{cor:'#06b6d4',nome:'Ciano'}];
G.CORES_NOVA = CORES_NOVA;

/* ---------- chefes (personagens fictícios) ---------- */
const CHEFES = [
  {id:'c1',nome:'Mão de Ferro',hab:'atq',val:.3,custo:1200,desc:'+30% de ataque saindo da comunidade dele',ic:'✊'},
  {id:'c2',nome:'Professor',hab:'renda',val:.35,custo:900,desc:'+35% de renda na comunidade dele',ic:'📒'},
  {id:'c3',nome:'Dona Preta',hab:'def',val:.4,custo:1000,desc:'+40% de defesa na comunidade dele',ic:'🛡️'},
  {id:'c4',nome:'Sombra',hab:'olho',val:.5,custo:800,desc:'Revela os vizinhos e corta pela metade a chance de operação',ic:'👁️'},
  {id:'c5',nome:'Tubarão',hab:'atq',val:.25,custo:1000,desc:'+25% de ataque saindo da comunidade dele',ic:'🦈'},
  {id:'c6',nome:'Coruja',hab:'olho',val:.5,custo:850,desc:'Revela os vizinhos e corta pela metade a chance de operação',ic:'🦉'},
  {id:'c7',nome:'Baixinho',hab:'recr',val:.35,custo:800,desc:'Recrutar na comunidade dele custa 35% menos',ic:'📣'},
  {id:'c8',nome:'Gigante',hab:'def',val:.35,custo:950,desc:'+35% de defesa na comunidade dele',ic:'🧱'},
  {id:'c9',nome:'Doutora',hab:'renda',val:.3,custo:850,desc:'+30% de renda e o morador gosta mais (apoio sobe)',ic:'💼'},
  {id:'c10',nome:'Trovão',hab:'atq',val:.35,custo:1400,desc:'+35% de ataque saindo da comunidade dele',ic:'⚡'},
];
G.CHEFES = CHEFES;

/* ---------- itens especiais (como as armas especiais da guerra) ---------- */
const ITENS = {
  faccao:[{id:'granada',nome:'Granadas',ic:'💣',bon:.25,custo:300,desc:'+25% no ataque'},
          {id:'fuzil',nome:'Fuzis novos',ic:'🔫',bon:.45,custo:650,desc:'+45% no ataque'},
          {id:'drone',nome:'Drone',ic:'🛸',bon:.12,custo:250,desc:'+12% e revela a área antes'}],
  milicia:[{id:'atirador',nome:'Atiradores',ic:'🎯',bon:.25,custo:300,desc:'+25% no ataque'},
           {id:'blindado',nome:'Blindado',ic:'🚙',bon:.45,custo:650,desc:'+45% no ataque'},
           {id:'drone',nome:'Drone',ic:'🛸',bon:.12,custo:250,desc:'+12% e revela a área antes'}],
  policia:[{id:'caveirao',nome:'Caveirão',ic:'🚓',bon:.35,custo:400,desc:'+35% na operação'},
           {id:'heli',nome:'Helicóptero',ic:'🚁',bon:.6,custo:800,desc:'+60%, mas aprovação −3'},
           {id:'elite',nome:'Tropa de elite',ic:'💀',bon:.9,custo:1300,desc:'+90% na operação'}],
};
G.ITENS = ITENS;
/* melhorias (pesquisa) */
const MELH = [
  {id:'arsenal',nome:'Arsenal',ic:'🔫',desc:'+10% de ataque por nível',max:3,custo:[900,1800,3200]},
  {id:'contencao',nome:'Contenção',ic:'🧱',desc:'+10% de defesa por nível',max:3,custo:[800,1600,2800]},
  {id:'caixa',nome:'Contabilidade',ic:'💰',desc:'+12% de renda por nível',max:3,custo:[1000,2000,3500]},
  {id:'olheiros',nome:'Rede de olheiros',ic:'📡',desc:'Vê mais longe e avisa antes das operações',max:2,custo:[700,1600]},
];
G.MELH = MELH;
const CARTAS_TROCA = [4,6,8,10,12,15,20,25];

/* ---------- utilidades do mapa ---------- */
const AREA = {}; M.com.forEach(c=>AREA[c.id]=c); G.AREA = AREA;
const VIZ = {}; M.com.forEach(c=>VIZ[c.id]=[]);
M.lig.forEach(([a,b])=>{VIZ[a].push(b);VIZ[b].push(a);}); G.VIZ = VIZ;
const REG = {}; M.com.forEach(c=>(REG[c.reg]=REG[c.reg]||[]).push(c.id)); G.REG = REG;

let S = null; G.S = ()=>S;
G.ev = {}; // ganchos da interface
const emit = (n,...a)=>{ (G.ev[n]||[]).forEach(f=>{try{f(...a)}catch(e){console.error(e)}}); };
G.on = (n,f)=>(G.ev[n]=G.ev[n]||[]).push(f);

/* ---------- novo jogo ---------- */
G.novoJogo = function(op){
  // op: {fac:'vermelho'|...|'nova', nome, cor, apelido, dif:'facil'|'normal'|'dificil'}
  const fac = {};
  for(const k in FAC){ const f=FAC[k]; fac[k]={id:k,nome:f.nome,sigla:f.sigla,cor:f.cor,tipo:f.tipo,pers:f.pers,caixa:f.caixa,
    vivo:true,cartas:[],chefes:[],itens:{},melh:{arsenal:0,contencao:0,caixa:0,olheiros:0},rel:{},trocas:0,conqSemana:0,reforco:0,aprov:55,arrego:false}; }
  let jog = op.fac;
  if(op.fac==='nova'){
    jog='nova';
    fac.nova={id:'nova',nome:op.nome||'Nova Facção',sigla:(op.nome||'NF').split(/\s+/).map(w=>w[0]).join('').slice(0,3).toUpperCase(),cor:op.cor||'#ec4899',tipo:'faccao',pers:'expansiva',caixa:3200,
      vivo:true,cartas:[],chefes:[],itens:{},melh:{arsenal:0,contencao:0,caixa:0,olheiros:0},rel:{},trocas:0,conqSemana:0,reforco:0,aprov:55,arrego:false};
  }
  const ids = Object.keys(fac);
  ids.forEach(a=>ids.forEach(b=>{ if(a!==b) fac[a].rel[b]={v:a==='policia'||b==='policia'?-30:-10,st:'neutro',ate:0}; }));
  // relações iniciais com cara de Rio
  const setRel=(a,b,v,st)=>{ if(fac[a]&&fac[b]){fac[a].rel[b]={v,st,ate:0};fac[b].rel[a]={v,st,ate:0};} };
  setRel('vermelho','verde',-70,'guerra'); setRel('vermelho','azul',-60,'guerra'); setRel('verde','amarelo',20,'neutro');
  setRel('vermelho','amarelo',-20,'neutro'); setRel('verde','azul',-10,'neutro');
  const a = {};
  M.com.forEach(c=>{
    const base = Math.round(2 + c.pop/7 + (c.morro?1:0));
    a[c.id]={dono:c.dono,sold:c.dono==='independente'?Math.max(2,Math.round(base*.6)):base,nivel:1,barric:0,calor:c.dono==='policia'||c.dono==='independente'?5:15+Math.floor(rnd()*15),
      apoio:50,chefe:null,ocup:0,visto:-99,fundada:0};
  });
  if(jog==='nova'){
    const cand = M.com.filter(c=>c.dono==='independente' && VIZ[c.id].filter(x=>AREA[x].dono==='independente').length>=2);
    const ini = pick(cand);
    a[ini.id].dono='nova'; a[ini.id].sold=14; a[ini.id].apoio=70;
    // um vizinho independente vira seu também, para ter onde crescer
    VIZ[ini.id].filter(x=>a[x].dono==='independente').slice(0,2).forEach(v=>{a[v].dono='nova';a[v].sold=7;});
  }
  const dif = op.dif||'normal';
  const bonusDif = {facil:1.6,normal:1,dificil:.7}[dif];
  fac[jog].caixa = Math.round(fac[jog].caixa*bonusDif);
  S = {v:1,dia:1,jog,dif,fac,a,noticias:[],obj:null,objFeito:false,venceu:false,perdeu:false,tut:0,
    apelido:op.apelido||'Chefe',stats:{conq:0,perd:0,batalhas:0,opsSofridas:0,dias:0},medalhas:{},propostas:[],semDia:0,ultimaRenda:0,ameaca:0};
  if(jog!=='policia') fac[jog].arrego=false;
  S.obj = sortearObjetivo();
  noticia('O dia começa no Rio. '+fac[jog].nome+' tem '+areasDe(jog).length+' comunidades. Seu objetivo secreto chegou.', 'info');
  G.salvar();
  return S;
};

/* ---------- consultas ---------- */
const areasDe = f=>M.com.filter(c=>S.a[c.id].dono===f).map(c=>c.id); G.areasDe = areasDe;
const somaSold = f=>areasDe(f).reduce((s,id)=>s+S.a[id].sold,0); G.somaSold = somaSold;
G.facDe = id=>S.fac[S.a[id].dono];
const ehJog = f=>f===S.jog;
G.relacao = (a,b)=> (S.fac[a]&&S.fac[a].rel[b]) || {v:0,st:'neutro',ate:0};
const podeAtacar = (f,alvoDono)=>{
  if(f===alvoDono) return false;
  const r = G.relacao(f,alvoDono);
  if(r.st==='alianca'||r.st==='tregua') return false;
  return true;
};
G.podeAtacar = podeAtacar;
G.fronteiraInimiga = function(id){ const d=S.a[id].dono; return VIZ[id].filter(v=>S.a[v].dono!==d); };
G.visivel = function(id){
  const f=S.jog; const ar=S.a[id];
  if(ar.dono===f) return true;
  if(ar.visto>=S.dia) return true;
  const alcance = (S.fac[f].melh.olheiros||0);
  for(const v of VIZ[id]){ if(S.a[v].dono===f) return true; }
  if(alcance>=1){ for(const v of VIZ[id]) for(const w of VIZ[v]) if(S.a[w].dono===f) return alcance>=2 || S.a[w].chefe&&chefeHab(S.a[w].chefe)==='olho'; }
  // aliados compartilham informação
  if(S.fac[ar.dono] && G.relacao(f,ar.dono).st==='alianca') return true;
  return false;
};
const chefeInfo = id=>CHEFES.find(c=>c.id===id);
const chefeHab = id=>{const c=chefeInfo(id);return c?c.hab:null;};
G.chefeInfo = chefeInfo;

/* ---------- economia ---------- */
G.rendaArea = function(id){
  const c=AREA[id], ar=S.a[id], f=S.fac[ar.dono]; if(!f||f.tipo==='independente') return 0;
  let r;
  if(f.tipo==='policia') r = 6 + c.pop*.25;
  else r = c.pop*(.55+.32*c.riq);
  r *= [0,1,1.5,2.1][ar.nivel];
  if(f.tipo==='milicia') r *= .55 + ar.apoio/90;
  else if(f.tipo==='faccao') r *= .8 + ar.apoio/250;
  if(ar.ocup>0) r*=.3;
  if(ar.chefe){const ch=chefeInfo(ar.chefe); if(ch.hab==='renda') r*=1+ch.val;}
  r *= 1 + .12*(f.melh.caixa||0);
  return r;
};
G.custoSoldado = function(f,id){ let c = S.fac[f].tipo==='policia'?55:60; if(id&&S.a[id].chefe&&chefeHab(S.a[id].chefe)==='recr') c*=.65; return Math.round(c); };
G.salario = f=> (S.fac[f].tipo==='policia'?1.5:2);
G.custoArrego = f=> Math.round(areasDe(f).length*6 + areasDe(f).reduce((s,id)=>s+S.a[id].nivel,0)*3);
G.balanco = function(f){
  const ids=areasDe(f); let renda=ids.reduce((s,id)=>s+G.rendaArea(id),0);
  const fac=S.fac[f];
  if(fac.tipo==='policia') renda += 100 + fac.aprov*3;
  const sal = somaSold(f)*G.salario(f);
  const arr = fac.arrego? G.custoArrego(f):0;
  return {renda:Math.round(renda),sal:Math.round(sal),arr,liq:Math.round(renda-sal-arr)};
};
G.custoNivel = id=>{ const n=S.a[id].nivel; return n>=3?null:Math.round((n===1?500:1100)*(0.7+AREA[id].pop/60)); };
G.custoBarric = id=>Math.round(350+AREA[id].pop*4);
G.reforcoSemanal = function(f){
  const ids=areasDe(f); let n=Math.max(3,Math.floor(ids.length/3));
  for(const r in REG){ if(REG[r].every(id=>S.a[id].dono===f)) n+=M.regioes[r].bonus; }
  return n;
};
G.regioesDominadas = f=>Object.keys(REG).filter(r=>REG[r].every(id=>S.a[id].dono===f));

/* ---------- combate ---------- */
G.forcaAtaque = function(f,origem,n,item){
  const fac=S.fac[f]; let m=1+.1*(fac.melh.arsenal||0);
  const ch=S.a[origem].chefe; if(ch&&chefeHab(ch)==='atq') m*=1+chefeInfo(ch).val;
  if(item){ const it=(ITENS[fac.tipo]||ITENS.faccao).find(i=>i.id===item); if(it) m*=1+it.bon; }
  if(fac.tipo==='policia') m*= ehJog(f)?1:1.1;
  if(fac.tipo==='independente') m*=.8;
  return m;
};
G.forcaDefesa = function(alvo){
  const ar=S.a[alvo], fac=S.fac[ar.dono]; let m=1;
  if(AREA[alvo].morro) m*=1.25;
  if(ar.barric) m*=1.3;
  if(fac) m*=1+.1*(fac.melh.contencao||0);
  if(ar.chefe&&chefeHab(ar.chefe)==='def') m*=1+chefeInfo(ar.chefe).val;
  if(fac&&fac.tipo==='independente') m*=1.1;
  if(fac&&fac.tipo==='policia') m*=1.15;
  return m;
};
function simular(na,ma,nd,md){
  // rodadas no estilo WAR: até 3 contra 3, quem tem mais força tem mais chance em cada "dado"
  let a=na,d=nd; const p=ma/(ma+md); let r=0;
  while(a>0&&d>0&&r<500){ r++;
    const k=Math.min(3,a,d);
    for(let i=0;i<k;i++){ if(rnd()<p) d--; else a--; if(a<=0||d<=0)break; }
  }
  return {a,d,venceu:d<=0};
}
G.chance = function(f,origem,alvo,n,item){
  const ma=G.forcaAtaque(f,origem,n,item), md=G.forcaDefesa(alvo); const nd=S.a[alvo].sold;
  let w=0; const T=240; for(let i=0;i<T;i++) if(simular(n,ma,nd,md).venceu) w++;
  return w/T;
};
G.atacar = function(f,origem,alvo,n,item,opt){
  opt=opt||{};
  const ao=S.a[origem], aa=S.a[alvo]; const fac=S.fac[f];
  if(ao.dono!==f||!VIZ[origem].includes(alvo)) return {erro:'Essa comunidade não faz fronteira.'};
  n=Math.min(n,ao.sold-1); if(n<1) return {erro:'Precisa deixar pelo menos 1 na comunidade.'};
  const def=aa.dono;
  if(!podeAtacar(f,def)) return {erro:'Vocês estão em '+(G.relacao(f,def).st==='alianca'?'aliança':'trégua')+'. Rompa primeiro na Diplomacia.'};
  if(item){ if(!(fac.itens[item]>0)) item=null; else fac.itens[item]--; }
  const ma=G.forcaAtaque(f,origem,n,item), md=G.forcaDefesa(alvo);
  const nd=aa.sold;
  const r=simular(n,ma,nd,md);
  ao.sold-=n; S.stats.batalhas+= (ehJog(f)||ehJog(def))?1:0;
  // guerra declarada
  if(S.fac[def] && def!=='independente'){ setRel(f,def,Math.min(G.relacao(f,def).v,-40)-15,'guerra'); }
  const perdasA=n-r.a, perdasD=nd-r.d;
  const res={f,def,origem,alvo,n,perdasA,perdasD,venceu:r.venceu,item,chefeCapturado:null};
  ao.calor=clamp(ao.calor+(fac.tipo==='policia'?0:8),0,100);
  aa.apoio=clamp(aa.apoio-6,0,100);
  if(fac.tipo==='policia'){ // bala perdida e aprovação
    const bala = rnd()< .08+AREA[alvo].pop/600 + (item==='heli'?.12:0);
    if(bala){ fac.aprov=clamp(fac.aprov-5,0,100); res.balaPerdida=true; }
    if(item==='heli') fac.aprov=clamp(fac.aprov-3,0,100);
  }
  if(r.venceu){
    // chefe do defensor foge ou cai
    if(aa.chefe){
      const fuga=VIZ[alvo].find(v=>S.a[v].dono===def&&!S.a[v].chefe);
      const ch=aa.chefe; aa.chefe=null;
      if(fuga&&rnd()<.6){ S.a[fuga].chefe=ch; res.chefeFugiu=chefeInfo(ch).nome; }
      else { const df=S.fac[def]; if(df){ df.chefes=df.chefes.filter(x=>x!==ch);} res.chefeCapturado=chefeInfo(ch).nome; }
    }
    aa.dono=f; aa.sold=r.a; aa.calor=clamp(aa.calor+(fac.tipo==='policia'?-30:12),0,100);
    aa.nivel=Math.max(1,aa.nivel-1); aa.barric=0; aa.ocup= fac.tipo==='policia'?0:aa.ocup;
    aa.apoio = fac.tipo==='policia'? clamp(aa.apoio+5,0,100) : clamp(aa.apoio-10,0,100);
    fac.conqSemana++;
    if(ehJog(f)){ S.stats.conq++; if(fac.tipo==='policia') fac.aprov=clamp(fac.aprov+4,0,100); }
    if(ehJog(def)) S.stats.perd++;
    if(S.fac[def] && areasDe(def).length===0 && def!=='independente'){ S.fac[def].vivo=false; res.eliminou=def;
      noticia(S.fac[def].nome+' foi eliminada do mapa!', 'grande'); }
  } else {
    aa.sold=r.d; ao.sold+=r.a; // sobreviventes voltam
    aa.calor=clamp(aa.calor+6,0,100);
  }
  const nomeA=AREA[alvo].nome;
  if(!opt.silencio){
    if(r.venceu) noticia(`${S.fac[f].nome} ${fac.tipo==='policia'?'ocupou':'tomou'} ${nomeA}${def!=='independente'&&S.fac[def]?' de '+S.fac[def].nome:''}.`, ehJog(f)||ehJog(def)?'grande':'guerra', alvo);
    else if(ehJog(f)||ehJog(def)||rnd()<.35) noticia(`Tiroteio em ${nomeA}: ${S.fac[def]?S.fac[def].nome:'os donos'} seguraram ${S.fac[f].nome}.`, 'guerra', alvo);
    if(res.balaPerdida) noticia(`Bala perdida durante a operação em ${nomeA}. A aprovação da polícia caiu.`, 'alerta', alvo);
  }
  emit('batalha',res);
  checarFim();
  return res;
};
function setRel(a,b,v,st,ate){
  if(!S.fac[a]||!S.fac[b]) return;
  S.fac[a].rel[b]={v:clamp(v,-100,100),st,ate:ate||0}; S.fac[b].rel[a]={v:clamp(v,-100,100),st,ate:ate||0};
}
G.setRel=setRel;
G.mover = function(de,para,n){
  const a=S.a[de],b=S.a[para];
  if(a.dono!==b.dono) return {erro:'Só dá para mover entre comunidades suas.'};
  if(!caminho(de,para,a.dono)) return {erro:'Não tem caminho pelo seu território.'};
  n=Math.min(n,a.sold-1); if(n<1) return {erro:'Precisa deixar pelo menos 1.'};
  a.sold-=n; b.sold+=n; emit('mover',{de,para,n,f:a.dono}); return {ok:true,n};
};
function caminho(de,para,f){
  const vis=new Set([de]); const q=[de];
  while(q.length){ const x=q.shift(); if(x===para) return true; for(const v of VIZ[x]) if(!vis.has(v)&&S.a[v].dono===f){vis.add(v);q.push(v);} }
  return false;
}
G.caminho=caminho;
G.recrutar = function(f,id,n){
  const fac=S.fac[f]; const c=G.custoSoldado(f,id)*n;
  if(S.a[id].dono!==f) return {erro:'Não é sua.'};
  if(fac.caixa<c) return {erro:'Falta dinheiro.'};
  fac.caixa-=c; S.a[id].sold+=n; S.a[id].calor=clamp(S.a[id].calor+n*.3,0,100); return {ok:true};
};
G.colocarReforco = function(f,id,n){
  const fac=S.fac[f]; n=Math.min(n,fac.reforco); if(n<1||S.a[id].dono!==f) return {erro:'Sem reforço.'};
  fac.reforco-=n; S.a[id].sold+=n; return {ok:true,n};
};
G.melhorarNegocio = function(f,id){
  const c=G.custoNivel(id); if(c==null) return {erro:'Já está no máximo.'};
  const fac=S.fac[f]; if(fac.caixa<c) return {erro:'Falta dinheiro.'};
  fac.caixa-=c; S.a[id].nivel++; S.a[id].calor=clamp(S.a[id].calor+8,0,100); return {ok:true};
};
G.barricada = function(f,id){
  const c=G.custoBarric(id); const fac=S.fac[f]; if(S.a[id].barric) return {erro:'Já tem.'};
  if(fac.caixa<c) return {erro:'Falta dinheiro.'}; fac.caixa-=c; S.a[id].barric=1; return {ok:true};
};
G.acaoSocial = function(f,id){
  const c=Math.round(200+AREA[id].pop*5); const fac=S.fac[f]; if(fac.caixa<c) return {erro:'Falta dinheiro.'};
  fac.caixa-=c; S.a[id].apoio=clamp(S.a[id].apoio+18,0,100); S.a[id].calor=clamp(S.a[id].calor-4,0,100);
  if(fac.tipo==='policia') fac.aprov=clamp(fac.aprov+2,0,100);
  return {ok:true,c};
};
G.custoAcaoSocial = id=>Math.round(200+AREA[id].pop*5);
G.comprarItem = function(f,item){
  const fac=S.fac[f]; const it=(ITENS[fac.tipo]||ITENS.faccao).find(i=>i.id===item);
  if(!it) return {erro:'?'}; if(fac.caixa<it.custo) return {erro:'Falta dinheiro.'};
  fac.caixa-=it.custo; fac.itens[item]=(fac.itens[item]||0)+1; return {ok:true};
};
G.comprarMelhoria = function(f,id){
  const fac=S.fac[f]; const m=MELH.find(x=>x.id===id); const nv=fac.melh[id]||0;
  if(nv>=m.max) return {erro:'Já está no máximo.'}; const c=m.custo[nv];
  if(fac.caixa<c) return {erro:'Falta dinheiro.'}; fac.caixa-=c; fac.melh[id]=nv+1; return {ok:true};
};
G.contratarChefe = function(f,cid,onde){
  const fac=S.fac[f]; const ch=chefeInfo(cid);
  if(fac.chefes.length>=3) return {erro:'Máximo de 3 chefes.'};
  if(Object.values(S.fac).some(x=>x.chefes.includes(cid))) return {erro:'Esse já trabalha pra alguém.'};
  if(S.a[onde].dono!==f) return {erro:'Escolha uma comunidade sua.'};
  if(S.a[onde].chefe) return {erro:'Já tem chefe aí.'};
  if(fac.caixa<ch.custo) return {erro:'Falta dinheiro.'};
  fac.caixa-=ch.custo; fac.chefes.push(cid); S.a[onde].chefe=cid; return {ok:true};
};
G.moverChefe = function(f,de,para){
  if(S.a[de].dono!==f||S.a[para].dono!==f) return {erro:'Só entre comunidades suas.'};
  if(S.a[para].chefe) return {erro:'Já tem chefe lá.'};
  S.a[para].chefe=S.a[de].chefe; S.a[de].chefe=null; return {ok:true};
};
G.chefeLivre = cid=>!Object.values(S.fac).some(x=>x.chefes.includes(cid));

/* ---------- cartas (estilo WAR) ---------- */
G.podeTrocar = function(f){
  const c=S.fac[f].cartas; if(c.length<3) return null;
  const cont={'▲':0,'■':0,'●':0,'★':0}; c.forEach(x=>cont[x]++);
  const curinga=cont['★'];
  for(const s of ['▲','■','●']) if(cont[s]+curinga>=3) return s;
  const dif=['▲','■','●'].filter(s=>cont[s]>0).length; if(dif+curinga>=3) return 'dif';
  return null;
};
G.valorTroca = f=>CARTAS_TROCA[Math.min(S.fac[f].trocas,CARTAS_TROCA.length-1)] + Math.max(0,S.fac[f].trocas-7)*5;
G.trocarCartas = function(f){
  const tipo=G.podeTrocar(f); if(!tipo) return {erro:'Precisa de 3 iguais ou 3 diferentes.'};
  const fac=S.fac[f]; let tirar=[];
  const c=fac.cartas.slice();
  const tira=s=>{const i=c.indexOf(s); if(i>=0){c.splice(i,1);return true;} return false;};
  if(tipo==='dif'){ for(const s of ['▲','■','●']) if(!tira(s)) tira('★'); }
  else { for(let i=0;i<3;i++) if(!tira(tipo)) tira('★'); }
  fac.cartas=c; const v=G.valorTroca(f); fac.trocas++; fac.reforco+=v; return {ok:true,v};
};

/* ---------- espionagem ---------- */
G.ESPI = {
  olheiro:{nome:'Mandar olheiro',ic:'👀',custo:150,desc:'Revela a comunidade e os vizinhos por 4 dias.',chance:.85},
  x9:{nome:'Dar o X9',ic:'📞',custo:400,desc:'Entrega a posição pra polícia: operação lá amanhã.',chance:.7},
  racha:{nome:'Incitar racha',ic:'🔥',custo:650,desc:'Os soldados de lá rompem com o dono e viram independentes.',chance:null},
};
G.chanceRacha = function(alvo){
  const ar=S.a[alvo]; let p=.55 - ar.apoio/200 - (ar.chefe?.25:0) - (AREA[alvo].pop>40?.1:0);
  const dono=ar.dono; const conect=VIZ[alvo].filter(v=>S.a[v].dono===dono).length; p-=conect*.05;
  if(dono==='independente') return 0;
  return clamp(p,.05,.75);
};
G.espionar = function(f,tipo,alvo){
  const fac=S.fac[f]; const e=G.ESPI[tipo]; const ar=S.a[alvo];
  if(fac.caixa<e.custo) return {erro:'Falta dinheiro.'};
  if(tipo==='x9'&&(ar.dono==='policia'||S.jog==='policia'&&false)) return {erro:'Não dá pra dar o X9 da própria polícia.'};
  fac.caixa-=e.custo;
  const p = tipo==='racha'? G.chanceRacha(alvo) : e.chance;
  const ok = rnd()<p;
  const dono=ar.dono;
  if(!ok){ if(S.fac[dono]&&dono!=='independente') setRel(f,dono,G.relacao(f,dono).v-12,G.relacao(f,dono).st==='alianca'?'neutro':G.relacao(f,dono).st);
    noticia(`O ${tipo==='olheiro'?'olheiro':'espião'} de ${fac.nome} foi descoberto em ${AREA[alvo].nome}.`, 'alerta', alvo);
    return {ok:false}; }
  if(tipo==='olheiro'){ ar.visto=S.dia+4; VIZ[alvo].forEach(v=>S.a[v].visto=Math.max(S.a[v].visto,S.dia+4)); }
  if(tipo==='x9'){ ar.x9=S.dia+1; ar.calor=clamp(ar.calor+35,0,100); }
  if(tipo==='racha'){ const old=dono; ar.dono='independente'; if(ar.chefe){ const df=S.fac[old]; df.chefes=df.chefes.filter(x=>x!==ar.chefe); ar.chefe=null; }
    noticia(`Racha em ${AREA[alvo].nome}: os soldados romperam com ${S.fac[old].nome}.`, 'grande', alvo);
    if(areasDe(old).length===0&&old!=='independente'){S.fac[old].vivo=false;}
    checarFim(); }
  return {ok:true};
};
/* proteção = anexação pacífica de independentes */
G.chanceProtecao = function(f,alvo,oferta){
  const ar=S.a[alvo]; if(ar.dono!=='independente') return 0;
  const minhas=VIZ[alvo].filter(v=>S.a[v].dono===f).length;
  const forca=VIZ[alvo].filter(v=>S.a[v].dono===f).reduce((s,v)=>s+S.a[v].sold,0);
  let p=.15 + oferta/(ar.sold*90+AREA[alvo].pop*25) + forca/(ar.sold*12) + minhas*.05;
  return clamp(p,.03,.92);
};
G.proporProtecao = function(f,alvo,oferta){
  const fac=S.fac[f]; if(fac.caixa<oferta) return {erro:'Falta dinheiro.'};
  if(!VIZ[alvo].some(v=>S.a[v].dono===f)) return {erro:'Precisa fazer fronteira.'};
  const p=G.chanceProtecao(f,alvo,oferta); fac.caixa-=oferta;
  if(rnd()<p){ S.a[alvo].dono=f; S.a[alvo].apoio=clamp(S.a[alvo].apoio+10,0,100); fac.conqSemana++;
    if(ehJog(f)) S.stats.conq++;
    noticia(`Os donos de ${AREA[alvo].nome} aceitaram a proteção de ${fac.nome} sem dar um tiro.`, ehJog(f)?'grande':'info', alvo);
    emit('anexou',{f,alvo}); checarFim(); return {ok:true}; }
  // recusou: ficam com metade do dinheiro e se armam
  S.a[alvo].sold+=1;
  return {ok:false};
};

/* ---------- diplomacia ---------- */
G.chanceDiplo = function(f,outro,tipo){
  const r=G.relacao(f,outro); const fo=S.fac[outro]; if(!fo||!fo.vivo) return 0;
  if(outro==='independente') return 0;
  if(fo.tipo==='policia'||S.fac[f].tipo==='policia') return tipo==='tregua'? clamp(.1+(r.v+100)/400,0,.4):0;
  let p=(r.v+100)/200; // 0..1
  const persB={diplomatica:.25,economica:.1,oportunista:.05,agressiva:-.15,defensiva:.1,expansiva:0}[fo.pers]||0;
  p+=persB;
  // inimigo comum ajuda
  const inimigos=Object.keys(S.fac).filter(k=>k!==f&&k!==outro&&S.fac[k].vivo&&G.relacao(f,k).st==='guerra'&&G.relacao(outro,k).st==='guerra');
  p+=inimigos.length*.15;
  // jogador grande assusta
  if(ehJog(f)) p-=S.ameaca*.5;
  if(tipo==='alianca') p-=.45;
  if(r.recusa&&r.recusa>S.dia) p=0;
  return clamp(p,0,.95);
};
G.diplomacia = function(f,outro,tipo){
  const fac=S.fac[f]; const r=G.relacao(f,outro);
  if(tipo==='guerra'){ const era=r.st; setRel(f,outro,r.v-30,'guerra');
    if(era==='alianca'||era==='tregua'){ noticia(`${fac.nome} rompeu com ${S.fac[outro].nome}.`,'alerta'); }
    else noticia(`${fac.nome} declarou guerra a ${S.fac[outro].nome}.`,'alerta'); return {ok:true}; }
  if(tipo==='acerto'){ const c=500; if(fac.caixa<c) return {erro:'Falta dinheiro.'}; fac.caixa-=c; setRel(f,outro,r.v+18,r.st,r.ate); return {ok:true,msg:'Relação melhorou.'}; }
  const p=G.chanceDiplo(f,outro,tipo);
  if(rnd()<p){
    if(tipo==='tregua') setRel(f,outro,Math.max(r.v,0)+10,'tregua',S.dia+15);
    if(tipo==='alianca') setRel(f,outro,Math.max(r.v,30)+10,'alianca',0);
    noticia(`${fac.nome} e ${S.fac[outro].nome} fecharam ${tipo==='tregua'?'uma trégua de 15 dias':'uma aliança'}.`,'info');
    return {ok:true};
  }
  const rr=G.relacao(f,outro); rr.recusa=S.dia+3; S.fac[outro].rel[f].recusa=S.dia+3;
  return {ok:false};
};
G.pedirAjuda = function(f,aliado,alvo){
  // aliado manda tropas para uma comunidade sua de fronteira
  const fa=S.fac[aliado]; if(G.relacao(f,aliado).st!=='alianca') return {erro:'Só com aliados.'};
  const minhas=areasDe(f); const dele=areasDe(aliado).filter(id=>S.a[id].sold>4);
  if(!dele.length) return {erro:'Eles não têm gente sobrando.'};
  const doa=dele.sort((a,b)=>S.a[b].sold-S.a[a].sold)[0]; const n=Math.max(2,Math.floor(S.a[doa].sold*.3));
  S.a[doa].sold-=n; const destino=alvo||pick(minhas.filter(id=>G.fronteiraInimiga(id).length));
  S.a[destino].sold+=n; setRel(f,aliado,G.relacao(f,aliado).v-6,'alianca');
  return {ok:true,n,destino};
};

/* ---------- objetivo secreto ---------- */
function sortearObjetivo(){
  const f=S.jog; const tipo=S.fac[f].tipo;
  const op=[];
  const regs=Object.keys(REG);
  const r1=pick(regs.filter(r=>r!=='leste')); let r2=pick(regs.filter(r=>r!==r1));
  op.push({tipo:'regioes',regs:[r1,r2],txt:`Domine inteiras: ${M.regioes[r1].nome} e ${M.regioes[r2].nome}.`});
  op.push({tipo:'qtd',n:40,txt:'Tenha 40 comunidades ao mesmo tempo.'});
  op.push({tipo:'pontos',ids:['rocinha','alemao','novaholanda','vilajoao','cdd','jacarezinho'],txt:'Domine Rocinha, Complexo do Alemão, as duas Marés, Cidade de Deus e Jacarezinho.'});
  const rivais=Object.keys(S.fac).filter(k=>k!==f&&k!=='independente'&&k!=='policia'&&S.fac[k].vivo);
  if(rivais.length){ const rv=pick(rivais); op.push({tipo:'eliminar',fac:rv,txt:`Elimine ${S.fac[rv].nome} do mapa.`}); }
  if(tipo==='policia') op.push({tipo:'semFaccao',reg:'sul',txt:'Deixe a Zona Sul e o Centro sem nenhuma facção ou milícia.'});
  return pick(op);
}
G.progressoObj = function(){
  const o=S.obj, f=S.jog;
  if(o.tipo==='regioes'){ const tot=o.regs.reduce((s,r)=>s+REG[r].length,0); const meu=o.regs.reduce((s,r)=>s+REG[r].filter(id=>S.a[id].dono===f).length,0); return [meu,tot]; }
  if(o.tipo==='qtd') return [areasDe(f).length,o.n];
  if(o.tipo==='pontos') return [o.ids.filter(id=>S.a[id].dono===f).length,o.ids.length];
  if(o.tipo==='eliminar'){ const ini=Math.max(1,o.ini||areasDe(o.fac).length); o.ini=ini; return [ini-areasDe(o.fac).length,ini]; }
  if(o.tipo==='semFaccao'){ const ids=[...REG.sul,...REG.centro]; const ok=ids.filter(id=>{const t=S.fac[S.a[id].dono].tipo;return t==='policia'||t==='independente';}).length; return [ok,ids.length]; }
  return [0,1];
};
function checarFim(){
  if(!S) return;
  const f=S.jog;
  if(!S.perdeu && areasDe(f).length===0){ S.perdeu=true; emit('fim',{perdeu:true}); return; }
  if(!S.objFeito){ const [a,b]=G.progressoObj(); if(a>=b){ S.objFeito=true; S.venceu=true; emit('fim',{venceu:true}); } }
}
G.checarFim=checarFim;

/* ---------- notícias ---------- */
function noticia(txt,tipo,area){ S.noticias.unshift({d:S.dia,txt,tipo:tipo||'info',area:area||null}); if(S.noticias.length>80) S.noticias.length=80; emit('noticia',S.noticias[0]); }
G.noticia=noticia;

/* ---------- operações policiais (IA da polícia) ---------- */
function chanceOperacao(id){
  const ar=S.a[id]; const fac=S.fac[ar.dono]; if(!fac||fac.tipo==='policia'||fac.tipo==='independente') return 0;
  let p=(ar.calor/100)*.15;
  if(fac.arrego) p*=.3;
  if(fac.tipo==='milicia') p*=.8;
  if(ar.chefe&&chefeHab(ar.chefe)==='olho') p*=.5;
  if(ar.x9===S.dia) p=1;
  return p;
}
G.chanceOperacao=chanceOperacao;
function operacoesPoliciais(){
  if(S.jog==='policia'||!S.fac.policia.vivo&&areasDe('policia').length===0&&false) return;
  const pol=S.fac.policia;
  const alvos=M.com.map(c=>c.id).filter(id=>chanceOperacao(id)>0);
  let feitas=0; const max=1+Math.floor(S.dia/40);
  alvos.sort((a,b)=>chanceOperacao(b)-chanceOperacao(a));
  for(const id of alvos){ if(feitas>=max) break;
    if(rnd()<chanceOperacao(id)){ feitas++;
      const ar=S.a[id]; const dono=ar.dono; const forca=Math.round(5+ar.calor/6+S.dia/12+(ar.x9===S.dia?6:0));
      const md=G.forcaDefesa(id); const avisado = S.fac[dono].melh.olheiros>0;
      const r=simular(forca,1.25,ar.sold,md*(avisado?1.15:1));
      const perd=ar.sold-r.d; ar.calor=clamp(ar.calor-25,0,100); ar.apoio=clamp(ar.apoio-5,0,100);
      if(ehJog(dono)) S.stats.opsSofridas++;
      const res={f:'policia',def:dono,origem:null,alvo:id,n:forca,perdasA:forca-r.a,perdasD:perd,venceu:r.venceu,operacao:true};
      if(r.venceu){
        const ocupar = AREA[id].pop>=15 && rnd()<.3 && areasDe('policia').length<12;
        if(ar.chefe){ const ch=ar.chefe; ar.chefe=null; S.fac[dono].chefes=S.fac[dono].chefes.filter(x=>x!==ch); res.chefeCapturado=chefeInfo(ch).nome; }
        if(ocupar){ ar.dono='policia'; ar.sold=Math.max(3,Math.round(r.a*.6)); ar.nivel=1; res.ocupou=true;
          noticia(`Megaoperação: a polícia ocupou ${AREA[id].nome} e instalou uma base.`,ehJog(dono)?'grande':'alerta',id);
          if(areasDe(dono).length===0&&dono!=='independente'){S.fac[dono].vivo=false;} }
        else { ar.sold=1; ar.ocup=3; noticia(`Operação policial em ${AREA[id].nome}: ${perd} presos ou mortos. A boca ficou fechada por 3 dias.`,ehJog(dono)?'alerta':'info',id); }
      } else { ar.sold=r.d; noticia(`Operação em ${AREA[id].nome} terminou em tiroteio. ${S.fac[dono].nome} segurou${perd?' mas perdeu '+perd:''}.`,ehJog(dono)?'alerta':'info',id); }
      emit('batalha',res);
    }
  }
}

/* ---------- IA ---------- */
function iaFaccao(f){
  const fac=S.fac[f]; if(!fac.vivo) return;
  const ids=areasDe(f); if(!ids.length){fac.vivo=false;return;}
  const P=PERS[fac.pers]||PERS.expansiva;
  const ameacaJog = S.ameaca;
  // 1. arrego quando está quente
  if(fac.tipo!=='policia'){
    const calorMed=ids.reduce((s,id)=>s+S.a[id].calor,0)/ids.length;
    const b=G.balanco(f); fac.arrego = calorMed>35 && b.liq>G.custoArrego(f)*.5;
  }
  // 2. usa cartas
  if(G.podeTrocar(f)) G.trocarCartas(f);
  // 3. chefes
  if(fac.chefes.length<2 && fac.caixa>2500 && rnd()<.15){
    const livres=CHEFES.filter(c=>G.chefeLivre(c.id)); if(livres.length){ const c=pick(livres);
      const onde=ids.filter(id=>!S.a[id].chefe).sort((a,b)=>G.fronteiraInimiga(b).length-G.fronteiraInimiga(a).length)[0];
      if(onde){ G.contratarChefe(f,c.id,onde); noticia(`${fac.nome} tem um novo chefe: ${c.nome}, em ${AREA[onde].nome}.`,'info',onde);} }
  }
  // 4. melhorias
  if(fac.caixa>4000 && rnd()<.2){ const m=pick(MELH.filter(m=>(fac.melh[m.id]||0)<m.max)); if(m) G.comprarMelhoria(f,m.id); }
  if(fac.caixa>2500 && rnd()<.25){ const it=pick(ITENS[fac.tipo]||ITENS.faccao); G.comprarItem(f,it.id); }
  // 5. ameaça da fronteira: onde reforçar
  const fronteira=ids.filter(id=>G.fronteiraInimiga(id).some(v=>podeAtacar(f,S.a[v].dono)||S.a[v].dono==='independente'));
  const risco=id=>{ const inim=G.fronteiraInimiga(id).filter(v=>S.a[v].dono!=='independente'&&podeAtacar(S.a[v].dono,f)); return inim.reduce((s,v)=>s+S.a[v].sold,0)-S.a[id].sold*G.forcaDefesa(id); };
  fronteira.sort((a,b)=>risco(b)-risco(a));
  // reforço semanal
  while(fac.reforco>0 && fronteira.length){ const alvo=fronteira[Math.floor(rnd()*Math.min(3,fronteira.length))]; const n=Math.min(fac.reforco,Math.ceil(fac.reforco/2)); G.colocarReforco(f,alvo,n); }
  if(fac.reforco>0) G.colocarReforco(f,ids[0],fac.reforco);
  // recrutar
  const gasto = fac.caixa*(fac.pers==='economica'?.45:.6);
  const custo=G.custoSoldado(f); let n=Math.floor(gasto/custo);
  if(G.balanco(f).liq<0) n=Math.min(n,2);
  n=Math.min(n,12);
  if(n>0&&fronteira.length){ for(let i=0;i<n;i++){ G.recrutar(f,fronteira[i%Math.min(3,fronteira.length)],1);} }
  // melhorar negócio em áreas internas
  const internas=ids.filter(id=>!fronteira.includes(id));
  if(fac.caixa>1500&&internas.length&&rnd()<.3){ const id=pick(internas); if(G.custoNivel(id)&&fac.caixa>G.custoNivel(id)*1.5) G.melhorarNegocio(f,id); }
  if(fac.tipo!=='faccao'||rnd()<.15){ const baixo=ids.filter(id=>S.a[id].apoio<35); if(baixo.length&&fac.caixa>1200) G.acaoSocial(f,pick(baixo)); }
  // 6. consolidar: interior manda para a fronteira
  for(const id of internas){ const ar=S.a[id]; if(ar.sold>3){ const destino=VIZ[id].filter(v=>S.a[v].dono===f).sort((a,b)=>risco(b)-risco(a))[0]; if(destino) G.mover(id,destino,ar.sold-2); } }
  // 7. atacar
  let ataques=0; const maxAt=P.atq + (S.dia>40?1:0);
  const opcoes=[];
  for(const id of ids){ const ar=S.a[id]; if(ar.sold<3) continue;
    for(const v of VIZ[id]){ const dv=S.a[v].dono; if(dv===f||!podeAtacar(f,dv)) continue;
      if(dv==='policia' && rnd()<.7) continue;
      const rel=G.relacao(f,dv);
      if(S.fac[dv]&&dv!=='independente'&&rel.st!=='guerra' && rel.v>-30 && rnd()<.8) continue; // não abre guerra à toa
      let defEst=S.a[v].sold*G.forcaDefesa(v)+.5;
      let ratio=(ar.sold-1)*G.forcaAtaque(f,id,ar.sold-1)/defEst;
      let valor=AREA[v].pop/20+AREA[v].riq*.5;
      if(dv==='independente') valor+=1;
      if(ehJog(dv)) valor+= S.dif==='facil'? -1 : Math.max(0,ameacaJog-.3)*8 - (S.dif==='normal'?.5:0);
      // completar região
      const reg=AREA[v].reg; const falta=REG[reg].filter(x=>S.a[x].dono!==f).length; if(falta<=2) valor+=2;
      opcoes.push({id,v,ratio,score:ratio*(1+valor*.25)});
    } }
  opcoes.sort((a,b)=>b.score-a.score);
  const lim = P.lim*(S.dif==='facil'?1.25:S.dif==='dificil'?.9:1);
  let contraJog=0; const capJog={facil:S.dia%2?0:1,normal:1,dificil:2}[S.dif];
  for(const o of opcoes){ if(ataques>=maxAt) break;
    if(ehJog(S.a[o.v].dono)){ if(S.dia<=4||contraJog>=capJog) continue; }
    if(S.a[o.id].dono!==f||S.a[o.v].dono===f||S.a[o.id].sold<3) continue;
    const defEst=S.a[o.v].sold*G.forcaDefesa(o.v)+.5; const ratio=(S.a[o.id].sold-1)*G.forcaAtaque(f,o.id,S.a[o.id].sold-1)/defEst;
    if(ratio<lim) continue;
    let item=null; const its=Object.keys(fac.itens).filter(k=>fac.itens[k]>0); if(its.length&&ratio<lim*1.4) item=its[0];
    // junta tropas vizinhas antes
    for(const w of VIZ[o.id]) if(S.a[w].dono===f&&w!==o.id&&S.a[w].sold>4&&!G.fronteiraInimiga(w).some(x=>x!==o.v&&S.a[x].dono!=='independente')) G.mover(w,o.id,Math.floor(S.a[w].sold/2));
    if(ehJog(S.a[o.v].dono)) contraJog++;
    G.atacar(f,o.id,o.v,S.a[o.id].sold-1,item); ataques++;
    // aliados entram juntos
    if(S.a[o.v].dono!==f) for(const k in S.fac){ if(k===f||G.relacao(f,k).st!=='alianca'||!S.fac[k].vivo||ehJog(k)) continue;
      const base=VIZ[o.v].find(x=>S.a[x].dono===k&&S.a[x].sold>4); const dv=S.a[o.v].dono; if(base&&podeAtacar(k,dv)) { G.atacar(k,base,o.v,S.a[base].sold-2,null,{silencio:true}); } }
  }
  // 8. diplomacia da IA
  if(rnd()<.08){
    const outros=Object.keys(S.fac).filter(k=>k!==f&&k!=='independente'&&S.fac[k].vivo);
    const o=pick(outros); if(o){ const r=G.relacao(f,o);
      if(ehJog(o)){ // propõe ao jogador
        if(S.propostas.length<2 && !S.propostas.some(p=>p.de===f)){
          let tipo=null;
          if(r.st==='guerra'&&r.v>-60&&rnd()<.5) tipo='tregua';
          else if(r.st==='neutro'&&r.v>10) tipo='alianca';
          else if(r.st==='neutro'&&S.ameaca<.25&&rnd()<.4) tipo='acordo';
          if(tipo&&!(S.fac[f].tipo==='policia'||S.fac[o].tipo==='policia')) { S.propostas.push({de:f,tipo,dia:S.dia}); emit('proposta'); }
        }
      } else if(S.fac[o].tipo!=='policia'&&fac.tipo!=='policia'){
        if(r.st==='guerra'&&rnd()<.25&&r.v>-70) { setRel(f,o,r.v+20,'tregua',S.dia+12); noticia(`${fac.nome} e ${S.fac[o].nome} fizeram trégua.`,'info'); }
        else if(r.st==='neutro'&&rnd()<.3){ setRel(f,o,r.v-35,'guerra'); noticia(`Guerra declarada: ${fac.nome} contra ${S.fac[o].nome}.`,'alerta'); }
        else if(r.st==='alianca'&&rnd()<.1){ setRel(f,o,r.v-40,'neutro'); noticia(`${fac.nome} rompeu a aliança com ${S.fac[o].nome}.`,'alerta'); }
      }
    }
  }
  // 9. coalizão contra o jogador quando ele está grande demais
  if(S.ameaca>.38 && !ehJog(f) && S.fac[S.jog].tipo!=='policia'){
    const r=G.relacao(f,S.jog); if(r.st!=='guerra'&&rnd()<.06){ setRel(f,S.jog,r.v-40,'guerra'); noticia(`${fac.nome} entrou na coalizão contra ${S.fac[S.jog].nome}: "ninguém pode ser dono do Rio sozinho".`,'grande'); }
  }
}
function iaIndependentes(){
  for(const c of M.com){ const ar=S.a[c.id]; if(ar.dono!=='independente') continue;
    if(S.dia%3===0 && ar.sold< 2+c.pop/8) ar.sold++;
    ar.calor=clamp(ar.calor-1,0,100);
  }
}
function iaPolicia(){
  const f='policia'; const fac=S.fac[f]; if(S.jog===f) return;
  const ids=areasDe(f);
  if(fac.reforco>0&&ids.length){ const alvo=ids.sort((a,b)=>G.fronteiraInimiga(b).length-G.fronteiraInimiga(a).length); let i=0; while(fac.reforco>0){G.colocarReforco(f,alvo[i%Math.min(3,alvo.length)],1);i++;} }
  if(ids.length && fac.caixa>500){ const n=Math.min(6,Math.floor(fac.caixa*.4/G.custoSoldado(f))); const fr=ids.filter(id=>G.fronteiraInimiga(id).length); for(let i=0;i<n&&fr.length;i++) G.recrutar(f,fr[i%fr.length],1); }
  if(fac.caixa>1500&&rnd()<.2) G.comprarItem(f,'caveirao');
  // às vezes faz ocupação a partir das bases
  if(rnd()<.18){ const ops=[]; for(const id of ids){ if(S.a[id].sold<5) continue; for(const v of VIZ[id]){ const d=S.a[v].dono; if(d==='policia') continue;
        const ratio=(S.a[id].sold-1)*G.forcaAtaque(f,id)/(S.a[v].sold*G.forcaDefesa(v)+.5); if(ratio>1.6) ops.push({id,v,ratio:ratio+S.a[v].calor/40}); } }
    ops.sort((a,b)=>b.ratio-a.ratio); if(ops[0]) G.atacar(f,ops[0].id,ops[0].v,S.a[ops[0].id].sold-1,fac.itens.caveirao>0?'caveirao':null); }
}

/* ---------- passar o dia ---------- */
G.passarDia = function(){
  if(!S||S.perdeu) return;
  const resumo={renda:0,eventos:[]};
  // economia
  for(const k in S.fac){ const fac=S.fac[k]; if(k==='independente') continue; if(!fac.vivo&&areasDe(k).length===0&&k!=='policia') continue;
    const b=G.balanco(k); fac.caixa+=b.liq; if(ehJog(k)) {resumo.renda=b.liq; S.ultimaRenda=b.liq;}
    if(fac.caixa<0){ // sem salário: soldados abandonam
      const ids=areasDe(k).filter(id=>S.a[id].sold>1); const desertam=Math.min(ids.length,Math.ceil(-fac.caixa/50));
      for(let i=0;i<desertam;i++){ S.a[ids[i]].sold--; }
      if(ehJog(k)&&desertam) noticia(`Sem dinheiro pro salário: ${desertam} soldados largaram o serviço.`,'alerta');
      fac.caixa=0; }
  }
  // calor, apoio, ocupação
  for(const c of M.com){ const ar=S.a[c.id]; const fac=S.fac[ar.dono];
    if(ar.ocup>0) ar.ocup--;
    if(fac.tipo==='faccao') ar.calor=clamp(ar.calor+ar.nivel*.8+c.pop/110-(fac.arrego?1.6:0)-1.2,0,100);
    else if(fac.tipo==='milicia') ar.calor=clamp(ar.calor+ar.nivel*.65+c.pop/150-(fac.arrego?1.4:0)-1.0,0,100);
    else ar.calor=clamp(ar.calor-1.5,0,100);
    // apoio volta devagar para 50; chefe "doutora" ajuda
    const alvoApoio = 50 + (ar.chefe==='c9'?20:0) - (fac.tipo==='milicia'?ar.nivel*4:0);
    ar.apoio += (alvoApoio-ar.apoio)*.04;
    // rebelião espontânea
    if(fac.tipo!=='independente' && fac.tipo!=='policia' && ar.apoio<22 && rnd()<.04 && ar.sold<6 && !ar.chefe){
      const old=ar.dono; ar.dono='independente'; ar.apoio=55;
      noticia(`Revolta em ${c.nome}: os moradores e os soldados de lá expulsaram ${S.fac[old].nome}.`,ehJog(old)?'grande':'info',c.id);
      if(areasDe(old).length===0&&old!=='independente') S.fac[old].vivo=false;
    }
  }
  // trégua expira
  for(const k in S.fac) for(const o in S.fac[k].rel){ const r=S.fac[k].rel[o]; if(r.st==='tregua'&&r.ate&&r.ate<=S.dia){ r.st='neutro'; r.ate=0; if(ehJog(k)) noticia(`A trégua com ${S.fac[o].nome} acabou.`,'alerta'); } }
  // ameaça
  const tot=M.com.length; S.ameaca=areasDe(S.jog).length/tot;
  // IA
  const ordem=Object.keys(S.fac).filter(k=>!ehJog(k)&&k!=='independente'&&k!=='policia').sort(()=>rnd()-.5);
  for(const k of ordem) iaFaccao(k);
  iaPolicia(); operacoesPoliciais(); iaIndependentes();
  // fim de semana: reforço e cartas
  S.dia++; S.stats.dias++;
  if((S.dia-1)%7===0){
    for(const k in S.fac){ const fac=S.fac[k]; if(k==='independente'||areasDe(k).length===0) continue;
      fac.reforco+=G.reforcoSemanal(k);
      if(fac.conqSemana>0&&fac.cartas.length<5){ fac.cartas.push(pick(['▲','■','●','▲','■','●','★'])); if(ehJog(k)) resumo.carta=fac.cartas[fac.cartas.length-1]; }
      fac.conqSemana=0;
      if(k==='policia') fac.aprov=clamp(fac.aprov+(fac.aprov<50?1:-1),0,100);
    }
    resumo.semana=true; resumo.reforco=S.fac[S.jog].reforco;
    noticia(`Nova semana. Chegou reforço: ${S.fac[S.jog].reforco} ${S.fac[S.jog].tipo==='policia'?'policiais':'soldados'} para colocar no mapa.`,'info');
  }
  // propostas antigas expiram
  S.propostas=S.propostas.filter(p=>S.dia-p.dia<4);
  medalhas();
  checarFim();
  G.salvar();
  emit('dia',resumo);
  return resumo;
};
G.responderProposta = function(i,aceita){
  const p=S.propostas[i]; if(!p) return; S.propostas.splice(i,1);
  const r=G.relacao(S.jog,p.de);
  if(!aceita){ setRel(S.jog,p.de,r.v-8,r.st,r.ate); return; }
  if(p.tipo==='tregua') setRel(S.jog,p.de,Math.max(r.v,0)+10,'tregua',S.dia+15);
  if(p.tipo==='alianca') setRel(S.jog,p.de,Math.max(r.v,30)+10,'alianca');
  if(p.tipo==='acordo'){ S.fac[S.jog].caixa+=600; setRel(S.jog,p.de,r.v+15,r.st,r.ate); }
  noticia(`Acordo fechado com ${S.fac[p.de].nome}.`,'info');
};

/* ---------- medalhas ---------- */
const MEDALHAS=[
  {id:'primeira',nome:'Primeira conquista',ic:'🥉',teste:()=>S.stats.conq>=1},
  {id:'dez',nome:'10 comunidades',ic:'🥈',teste:()=>areasDe(S.jog).length>=10},
  {id:'vinte',nome:'20 comunidades',ic:'🥇',teste:()=>areasDe(S.jog).length>=20},
  {id:'regiao',nome:'Dono de uma região',ic:'🗺️',teste:()=>G.regioesDominadas(S.jog).length>=1},
  {id:'rocinha',nome:'Dono da Rocinha',ic:'⛰️',teste:()=>S.a.rocinha.dono===S.jog},
  {id:'mare',nome:'A Maré é sua',ic:'🌊',teste:()=>S.a.novaholanda.dono===S.jog&&S.a.vilajoao.dono===S.jog},
  {id:'ponte',nome:'Atravessou a ponte',ic:'🌉',teste:()=>REG.leste.some(id=>S.a[id].dono===S.jog)&&REG.centro.some(id=>S.a[id].dono===S.jog)},
  {id:'tres',nome:'3 chefes',ic:'👑',teste:()=>S.fac[S.jog].chefes.length>=3},
  {id:'rico',nome:'R$ 20 mil em caixa',ic:'💰',teste:()=>S.fac[S.jog].caixa>=20000},
  {id:'mes',nome:'Sobreviveu 30 dias',ic:'📅',teste:()=>S.dia>=30},
];
G.MEDALHAS=MEDALHAS;
function medalhas(){ for(const m of MEDALHAS){ if(!S.medalhas[m.id]&&m.teste()){ S.medalhas[m.id]=S.dia; emit('medalha',m);} } }
G.medalhas=medalhas;

/* ---------- salvar ---------- */
const CHAVE='donoDoMorro.v1';
G.salvar = ()=>{ try{ if(S) localStorage.setItem(CHAVE,JSON.stringify(S)); }catch(e){} };
G.temSave = ()=>{ try{ const s=localStorage.getItem(CHAVE); if(!s) return null; const o=JSON.parse(s); return o&&o.v===1&&!o.perdeu?o:null; }catch(e){return null;} };
G.carregar = ()=>{ const o=G.temSave(); if(o){ S=o; // dados novos que podem faltar
    for(const c of M.com) if(!S.a[c.id]) S.a[c.id]={dono:'independente',sold:3,nivel:1,barric:0,calor:5,apoio:50,chefe:null,ocup:0,visto:-99};
  } return S; };
G.apagarSave = ()=>{ try{localStorage.removeItem(CHAVE);}catch(e){} };
G._set = s=>{S=s;}; G._ia = iaFaccao;
})();
