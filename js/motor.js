/* Dono do Morro v2 - motor do jogo (regras, IA, polícia, eventos). Sem dependência de interface. */
(function(){
const D=window.DADOS, TR=window.TERR, T=TR.t, BAT=TR.bat;
const CHAVE='donoDoMorro.v2';
const G={S:null,T,BAT,ouvintes:[]};
const POP_TOTAL=T.reduce((a,t)=>a+t.p,0);
G.POP_TOTAL=POP_TOTAL;
let rnd=Math.random;
G.semente=function(s){ let x=s>>>0||1; rnd=()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296;}; };
const R=(a,b)=>a+rnd()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), pick=a=>a[Math.floor(rnd()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
G.R=R; G.pick=pick;
function relK(a,b){return a<b?a+'-'+b:b+'-'+a;}
G.rel=function(a,b){ if(a===b) return 'eu'; if(a<0||b<0) return 'guerra'; const r=G.S.rel[relK(a,b)]; return r?r.e:'neutro'; };
function setRel(a,b,e,dias){ G.S.rel[relK(a,b)]={e,dias:dias||0}; }
G.setRel=setRel;
G.fac=id=>G.S.facs[id];
G.jog=()=>G.S.facs[G.S.jog];
G.terr=i=>G.S.t[i];
G.donoDe=i=>G.S.t[i].d;
G.terrsDe=f=>{const r=[];G.S.t.forEach((t,i)=>{if(t.d===f)r.push(i);});return r;};
G.ehPolicia=f=>f>=0&&G.S.facs[f].tipo==='policia';
G.ehCrime=f=>f>=0&&G.S.facs[f].tipo!=='policia';
function armaPorId(f,id){ return G.armasDe(f).find(a=>a.id===id); }
function log(txt,tipo,extra){ const S=G.S; S.jornal.push(Object.assign({dia:S.dia,txt,tipo:tipo||'info'},extra||{})); if(S.jornal.length>400) S.jornal.splice(0,S.jornal.length-400); }
G.log=log;
// ganchos: módulos (história, celular, missões) escutam o que acontece no jogo
G.ganchos={}; G.on=(e,fn)=>{ (G.ganchos[e]=G.ganchos[e]||[]).push(fn); };
// modificadores: cada módulo multiplica um valor (habilidades, eventos, noite, informação)
G.mods={}; G.addMod=(n,fn)=>{ (G.mods[n]=G.mods[n]||[]).push(fn); };
G.mod=(n,a,b,c)=>{ let v=1; const L=G.mods[n]; if(L) for(const fn of L){ let x=1; try{ x=fn(a,b,c); }catch(err){ console.error('mod '+n,err); } if(typeof x==='number'&&isFinite(x)) v*=x; } return v; };
G.emit=(e,d)=>{ (G.ganchos[e]||[]).forEach(fn=>{ try{ fn(d); }catch(err){ console.error('gancho '+e,err); } }); };
G.slots=function(i){ const t=G.S.t[i]; return Math.min(D.BOCA[t.boca-1].slots, Math.max(2,Math.ceil(T[i].p/900))); };
G.soldadosFac=function(f){ let s=0; G.S.t.forEach(t=>{if(t.d===f)s+=t.sol;}); if(G.S.facs[f].tipo==='policia') s+=G.S.facs[f].reserva||0; return s; };
G.poderMedio=function(f){
  const F=G.S.facs[f]; const n=G.soldadosFac(f); if(n<=0) return 1;
  const lista=[]; G.armasDe(f).forEach(a=>{ const q=G.qArma(f,a.id); for(let k=0;k<q&&lista.length<n+50;k++) lista.push(a.poder); });
  lista.sort((a,b)=>b-a); let s=0; for(let k=0;k<n;k++) s+= k<lista.length?lista[k]:1;
  return s/n;
};
G.totalArmas=f=>{return G.armasDe(f).reduce((a,x)=>a+G.qArma(f,x.id),0);};
// armas apreendidas pela PM que ela pode usar (catálogo da PM + armas do crime apreendidas)
G.temApreendidas=f=>{ const F=G.S.facs[f]; return !!F.apr && Object.values(F.apr).some(q=>q>0); };
G.armasDe=function(f){
  if(G.S.facs[f].tipo!=='policia'||!G.temApreendidas(f)) return D[G.S.facs[f].tipo==='policia'?'ARMAS_POL':'ARMAS'];
  const L=D.ARMAS_POL.slice(); D.ARMAS.forEach(a=>{ if(!L.some(x=>x.id===a.id)&&((G.S.facs[f].apr||{})[a.id]||0)>0) L.push(a); }); return L;
};
G.qArma=function(f,id){ const F=G.S.facs[f]; return (F.ars[id]||0)+((F.apr||{})[id]||0); };
G.infoArma=id=>D.ARMAS.concat(D.ARMAS_POL).find(a=>a.id===id)||{id,nome:id,poder:2,img:'img/armas/pistola380.webp'};
G.textoArmas=function(lista){ const c={}; (lista||[]).forEach(id=>c[id]=(c[id]||0)+1); return Object.keys(c).map(id=>c[id]+' '+G.infoArma(id).nome).join(', '); };
// PM recebe armas apreendidas no arsenal de apreendidas; elas contam para o poder como as compradas
function receberApreendidas(lista){
  const S=G.S; const pol=S.facs.find(F=>F.tipo==='policia'); if(!pol||!lista.length) return;
  pol.apr=pol.apr||{}; lista.forEach(id=>{ pol.apr[id]=(pol.apr[id]||0)+1; });
  S.aprTotal=(S.aprTotal||0)+lista.length;
}
G.forcaDefesa=function(i){
  const S=G.S,t=S.t[i];
  if(t.d<0) return (t.def||0)*2.6*1.25 + 2;
  const F=S.facs[t.d]; let p=t.sol*G.poderMedio(t.d)*1.25 + t.olh*0.5 + (t.ger?1:0);
  if(F.central&&F.central.braco) p*=1.1;
  if(F.tipo==='policia') p*=1.1;
  if(t.casa) p*=1.8;
  if(t.qg) p*=1.35;
  p*=G.mod('defesa',i,t.d);
  return p;
};
G.forcaAtaque=function(f,n,opt){
  const F=G.S.facs[f]; let p=n*G.poderMedio(f);
  if((F.eq.granada||0)>=Math.ceil(n/5)) p*=1.25;
  if((F.eq.drone||0)>0) p*=1.1;
  if(F.tipo==='policia'){ if((F.eq.caveirao||0)>0) p*=1.25; if((F.eq.helicoptero||0)>0) p*=1.35; }
  else if((F.eq.blindado||0)>0 && (F.invHoje||0)<(F.eq.blindado*3)) p*=1.15;
  return p;
};
G.chance=function(a,d){ if(a<=0) return 0; const A=a*a, B=d*d; return clamp(A/(A+B),0.02,0.98); };
G.maxInvasoes=f=>{ const F=G.S.facs[f]; let m=2+Math.floor(G.terrsDe(f).length/6); if(F.tipo==='policia'&&(F.eq.helicoptero||0)>0) m+=1; return Math.min(m,6); };
G.receitaTerr=function(i,semAleatorio){
  const S=G.S,t=S.t[i]; if(t.d<0||t.ocup>0) return 0; const F=S.facs[t.d]; const ti=T[i];
  if(F.tipo==='policia') return 0;
  const ativos=Math.min(t.vap,G.slots(i));
  const mil=F.tipo==='milicia';
  const base=(mil?36:45)+(mil?24:30)*ti.r;
  const dem=0.8+Math.min(0.6,ti.p/60000);
  let v=ativos*base*dem;
  if(mil&&ativos>0) v+=Math.min(400,ti.p*0.008*ti.r)*Math.min(1,ativos/3);
  v*=(t.ger?1.2*(G.fatorGer?G.fatorGer(i):1):1)*(t.esfr?0.45:1)*(t.baile?1.8:1);
  v*=G.mod('receita',t.d,i);
  if(!semAleatorio) v*=R(.85,1.15);
  return Math.round(v)+G.receitaRacket(i);
};
// rackets: negócios extras (gás, gatonet, vans). Rendem por morador; zeram se a área trocar de dono.
G.receitaRacket=function(i){
  const t=G.S.t[i]; if(!t.rk||t.d<0||t.ocup>0) return 0;
  if(t.rkd!==t.d){ t.rk={}; t.rkd=t.d; return 0; }
  const F=G.S.facs[t.d]; if(F.tipo==='policia') return 0;
  let v=0; for(const k in t.rk){ const r=D.RACKET[k]; if(r&&t.rk[k]) v+=Math.min(T[i].p,30000)*r.taxa; }
  if(!v) return 0;
  v*=(F.tipo==='milicia'?1.35:1)*(t.esfr?0.6:1)*G.mod('receita',t.d,i);
  return Math.round(v);
};
G.racketsDe=function(i){ const t=G.S.t[i]; if(!t.rk||t.rkd!==t.d) return []; return Object.keys(t.rk).filter(k=>t.rk[k]&&D.RACKET[k]); };
G.comprarRacket=function(i,k){ const S=G.S,t=S.t[i],r=D.RACKET[k]; if(!r||t.d!==S.jog) return {ok:false};
  if(S.facs[t.d].tipo==='policia') return {ok:false,msg:'A polícia não explora racket.'};
  if(t.ocup>0) return {ok:false,msg:'Comunidade ocupada pela polícia.'};
  if(r.so&&S.facs[t.d].tipo!==r.so) return {ok:false,msg:'Esse negócio é só da milícia.'};
  if(T[i].p<r.pop) return {ok:false,msg:'Comunidade pequena demais para '+r.nome+' (mínimo '+r.pop+' moradores).'};
  if(t.rkd!==t.d){ t.rk={}; t.rkd=t.d; } if(t.rk[k]) return {ok:false,msg:'Você já explora isso aqui.'};
  if(!gastar(t.d,G.custoRacket(i,k),'Negócios de fachada')) return {ok:false,msg:'Sem dinheiro.'}; t.rk[k]=1; return {ok:true}; };
G.custoRacket=function(i,k){ return Math.round(D.RACKET[k].custo*Math.max(.7,Math.min(6,T[i].p/4000))/100)*100; };
G.retornoRacket=function(i,k){ const r=D.RACKET[k]; const F=G.S.facs[G.S.t[i].d]; return Math.round(Math.min(T[i].p,30000)*r.taxa*(F&&F.tipo==='milicia'?1.35:1)); };
G.folhaTerr=function(i){ const t=G.S.t[i]; if(t.d<0) return 0; const F=G.S.facs[t.d];
  if(F.tipo==='policia') return t.sol*15;
  return t.ger*D.EQUIPE.gerente.sal + t.vap*D.EQUIPE.vapor.sal + t.sol*D.EQUIPE.soldado.sal + t.olh*D.EQUIPE.olheiro.sal; };
// folha detalhada por tipo de gente (já com o desconto do contador e os modificadores)
G.folhaDet=function(f){ const F=G.S.facs[f]; const d={soldados:0,vapores:0,olheiros:0,gerentes:0,central:0,policia:0};
  G.S.t.forEach((t,i)=>{ if(t.d!==f) return; if(F.tipo==='policia'){ d.policia+=t.sol*15; return; }
    d.soldados+=t.sol*D.EQUIPE.soldado.sal; d.vapores+=t.vap*D.EQUIPE.vapor.sal; d.olheiros+=t.olh*D.EQUIPE.olheiro.sal; d.gerentes+=t.ger*D.EQUIPE.gerente.sal; });
  if(F.tipo==='policia') d.policia+=(F.reserva||0)*15;
  for(const k in D.CENTRAL) if(F.central[k]) d.central+=D.CENTRAL[k].sal;
  const m=(F.central.contador?0.9:1)*G.mod('folha',f); for(const k in d) d[k]=d[k]*m; return d; };
// as IAs seguem com os custos antigos (salários e bocas mais caros), só o jogador ganhou a tabela reduzida
// controle diluído: depois de umas 24 comunidades, cada nova rende menos para quem joga (as IAs ficam como estavam)
G.fatorExpansao=function(f){ const S=G.S; if(!S||f!==S.jog) return 1; let n=0; for(const t of S.t) if(t.d===f) n++; return n>24?1/(1+0.015*(n-24)):1; };
G.addMod('receita',f=>G.fatorExpansao(f));
G.addMod('folha',f=>{ const S=G.S; if(!S||f===S.jog) return 1; return S.facs[f]&&S.facs[f].tipo!=='policia'?1.36:1; });
G.folha=function(f){ const d=G.folhaDet(f); return Math.round(d.soldados+d.vapores+d.olheiros+d.gerentes+d.central+d.policia); };
G.verbaPolicia=f=>3000+260*G.terrsDe(f).length;
G.custoArrego=function(f,b){ let s=1200; G.S.t.forEach((t,i)=>{ if(t.d===f&&T[i].b===b) s+=(T[i].p*0.05+t.calor*14)*(G.donoReg&&G.donoReg(i,f)?0.85:1); });
  if(G.S.facs[f].tipo==='milicia') s*=0.5; s*=G.mod('arrego',f,b); return Math.round(s/100)*100; };
G.temArrego=(f,b)=>((G.S.arrego[f]||{})[b]||0)>0;
G.popDe=f=>{let s=0;G.S.t.forEach((t,i)=>{if(t.d===f)s+=T[i].p;});return s;};
G.patente=function(f){ const F=G.S.facs[f]; const sh=G.popDe(f)/POP_TOTAL; const L=F.tipo==='policia'?D.PATENTES_POL:D.PATENTES; let p=L[0]; L.forEach(x=>{if(sh>=x.min)p=x;}); return p.nome; };
G.share=f=>G.popDe(f)/POP_TOTAL;

/* ---------------- novo jogo ---------------- */
G.novo=function(op){
  // op: {modo:'zero'|'faccao'|'hier', tipoZero:'trafico'|'milicia', fac:id, inicio:i, nome, chefe, foto, dif, seed}
  if(op.seed) G.semente(op.seed);
  const S={v:2,dia:1,dif:op.dif||'normal',jog:-1,facs:[],t:[],rel:{},arrego:{},presos:[],feridos:[],jornal:[],pend:[],fim:null,venceu:false,stats:{inv:0,vit:0,mortos:0,presos:0,apreensoes:0}};
  G.S=S;
  D.FAC.forEach(fd=>{ S.facs.push(novaFac(fd)); });
  T.forEach((ti,i)=>S.t.push({d:-1,ger:0,vap:0,sol:0,olh:0,boca:1,calor:0,ocup:0,esfr:false,def:2+Math.round(ti.p/2500)}));
  // espalha facções a partir das sementes (busca em largura)
  const fila=[];
  D.FAC.forEach(fd=>fd.sementes.forEach(n=>{ const i=T.findIndex(t=>t.n===n); if(i>=0&&S.t[i].d<0){ S.t[i].d=fd.id; fila.push([i,fd.id]); } }));
  const cont={}; D.FAC.forEach(fd=>cont[fd.id]=G.terrsDe(fd.id).length);
  let guard=0;
  while(fila.length&&guard++<5000){
    const [i,f]=fila.shift(); if(cont[f]>=D.FAC[f].alvo) continue;
    const viz=T[i].v.filter(j=>S.t[j].d<0 && !(D.FAC[f].tipo==='trafico'&&T[j].z==='Zona Oeste'&&rnd()<.6));
    viz.forEach(j=>{ if(cont[f]<D.FAC[f].alvo && S.t[j].d<0 && rnd()<.75){ S.t[j].d=f; cont[f]++; fila.push([j,f]); } });
  }
  S.t.forEach((t,i)=>{ if(t.d>=0) equiparInicial(i); });
  // relações iniciais
  setRel(0,1,'guerra'); setRel(0,2,'guerra'); setRel(1,2,'tregua',30); setRel(0,3,'guerra'); setRel(1,3,'neutro'); setRel(2,3,'neutro');
  [0,1,2,3].forEach(f=>setRel(f,4,'guerra'));
  if(op.modo==='zero'){
    const tipo=op.tipoZero||'trafico';
    const F=novaFac({id:S.facs.length,sigla:'EU',nome:op.nome||'Tropa do Morro',tipo,cor:'#e8eaee',chefe:op.chefe||'Chefe',foto:op.foto||4,caixa:7000});
    F.ia=false; S.facs.push(F); S.jog=F.id;
    const i=op.inicio; const t=S.t[i]; t.d=F.id; t.casa=true; t.sol=5; t.vap=3; t.olh=2; t.ger=0; t.boca=1; t.def=0;
    F.ars={pistola380:5,doze:1}; F.eq.radio=2; F.eq.granada=0;
    // vizinhos independentes ficam mais fracos no começo
    T[i].v.forEach(j=>{ if(S.t[j].d<0) S.t[j].def=Math.max(2,Math.round(S.t[j].def*.7)); });
    for(let f=0;f<5;f++) setRel(F.id,f, f===4?'guerra':'neutro');
    log('Você assumiu a boca de '+T[i].n+'. Cinco soldados, três vapores e umas pistolas. O resto é com você.','inicio',{t:i});
  } else if(op.modo==='hier'){
    const P=S.facs[op.fac]; let i=op.inicio;
    if(i!=null&&S.t[i].d!==P.id){ S.t[i].d=P.id; equiparInicial(i); }
    if(i==null){ const ts=G.terrsDe(P.id).filter(j=>T[j].p>=2000&&T[j].p<=15000); i=ts.length?ts[Math.floor(rnd()*ts.length)]:G.terrsDe(P.id)[0]; }
    const F=novaFac({id:S.facs.length,sigla:P.sigla,nome:P.nome+' · '+(op.chefe||'Frente'),tipo:P.tipo,cor:clarear(P.cor),chefe:op.chefe||'Frente',foto:op.foto||4,caixa:6000});
    F.ia=false; F.sub=P.id; S.facs.push(F); S.jog=F.id;
    const t=S.t[i]; t.d=F.id; t.casa=true; t.sol=Math.max(t.sol,6); t.olh=Math.max(1,t.olh);
    F.ars={pistola380:t.sol,ar15:2,doze:1}; F.eq.radio=t.olh+1; F.eq.granada=2; F.eq.colete=1;
    for(let f=0;f<S.facs.length-1;f++){ if(f===P.id) setRel(F.id,f,'alianca'); else setRel(F.id,f,G.rel(P.id,f)); }
    S.hierIni={fac:P.id,i};
    log('Você é o novo frente do morro em '+T[i].n+'. Quem manda em '+P.nome+' é o chefão. Mostre serviço e suba.','inicio',{t:i});
  } else {
    S.jog=op.fac; const F=S.facs[op.fac]; F.ia=false; S.lider=true;
    log('Você está no comando: '+F.nome+'. '+G.terrsDe(F.id).length+' comunidades.','inicio');
  }
  S.facs.forEach(F=>{ if(F.tipo==='policia'){ F.reserva=F.ia?60:40; F.ars.p40=(F.ars.p40||0)+60; F.ars.ia2=(F.ars.ia2||0)+40; F.eq.caveirao=F.ia?2:1; } });
  log('Comunidades no mapa: '+T.length+'. Faça dinheiro, monte a tropa e cresça sem chamar atenção.','inicio');
  normalizar(S);
  if(!op.preview) salvar(); return S;
};
function clarear(c){ const n=parseInt(String(c).slice(1),16); if(isNaN(n)) return '#e8eaee'; const r=n>>16&255,g=n>>8&255,b=n&255,m=v=>Math.round(v+(255-v)*.45).toString(16).padStart(2,'0'); return '#'+m(r)+m(g)+m(b); }
function novaFac(fd){ return {id:fd.id,sigla:fd.sigla,nome:fd.nome,tipo:fd.tipo,cor:fd.cor,chefe:fd.chefe,foto:fd.foto,caixa:fd.caixa,ars:{},eq:{granada:0,colete:0,radio:0,drone:0,blindado:0,caveirao:0,helicoptero:0},central:{contador:false,advogado:false,braco:false},resp:10,ia:true,viva:true,esquema:{},invHoje:0,ofertas:{},reserva:0}; }
function equiparInicial(i){
  const S=G.S,t=S.t[i],ti=T[i],F=S.facs[t.d];
  if(F.tipo==='policia'){ t.sol=8+Math.round(ti.p/3000); t.olh=0; t.vap=0; return; }
  t.boca=clamp(1+Math.floor(ti.p/9000),1,4);
  t.vap=Math.min(G.slots(i),2+Math.round(ti.p/4000));
  t.sol=3+Math.round(ti.p/3500); t.olh=1+Math.round(ti.p/12000); t.ger=ti.p>4000?1:0;
  const q=t.sol; F.ars.pistola380=(F.ars.pistola380||0)+Math.ceil(q*.5); F.ars.ar15=(F.ars.ar15||0)+Math.ceil(q*.25); F.ars.ak47=(F.ars.ak47||0)+Math.ceil(q*.15);
  F.eq.radio+=t.olh; F.eq.colete+=Math.ceil(q*.2); F.eq.granada+=Math.ceil(q*.3);
}

/* ---------------- ações do jogador ---------------- */
function gastar(f,v,cat){ const F=G.S.facs[f]; if(F.caixa<v) return false; F.caixa-=v; if(cat) G.nota(f,cat,v); return true; }
// anota um gasto do jogador na categoria (aparece no Caixa do dia)
G.nota=function(f,cat,v){ const S=G.S; if(!S||f!==S.jog||!(v>0)) return; const L=G.livro(); L.hoje[cat]=(L.hoje[cat]||0)+v; };
G.livro=function(){ const S=G.S; if(!S.livro) S.livro={hoje:{},fim:G.jog().caixa,ult:null,hist:[]}; return S.livro; };
G.contratar=function(i,papel,q){
  const S=G.S,t=S.t[i]; const f=t.d; q=q||1; if(f<0||t.ocup>0) return {ok:false,msg:'Comunidade ocupada pela polícia.'};
  const F=S.facs[f];
  if(papel==='gerente'){ if(t.ger) return {ok:false,msg:'Já tem gerente.'}; if(!gastar(f,D.CONTRATO.gerente,'Contratações')) return {ok:false,msg:'Sem dinheiro.'}; t.ger=1; delete t.gn; return {ok:true}; }
  if(papel==='vapor'){ const liv=G.slots(i)-t.vap; if(liv<=0) return {ok:false,msg:'A boca está cheia. Melhore a boca.'}; t.vap+=Math.min(q,liv); return {ok:true}; }
  if(papel==='olheiro'){ if(t.olh>=Math.max(2,Math.ceil(T[i].p/3000))) return {ok:false,msg:'Já tem olheiro suficiente aqui.'}; t.olh+=1; return {ok:true}; }
  if(papel==='soldado'){ const c=(F.tipo==='policia'?600:D.CONTRATO.soldado)*q; if(!gastar(f,c,'Contratações')) return {ok:false,msg:'Sem dinheiro.'}; if(F.tipo==='policia') F.reserva+=q; else t.sol+=q; return {ok:true}; }
  return {ok:false};
};
G.formar=function(f,q){ const F=G.S.facs[f]; if(F.tipo!=='policia') return {ok:false}; if(!gastar(f,600*q)) return {ok:false,msg:'Sem verba.'}; F.reserva+=q; return {ok:true}; };
G.demitir=function(i,papel){ const t=G.S.t[i]; if(papel==='gerente'&&t.ger){ t.ger=0; delete t.gn; } else if(papel==='vapor'&&t.vap>0) t.vap--; else if(papel==='olheiro'&&t.olh>0) t.olh--; else if(papel==='soldado'&&t.sol>0) t.sol--; return {ok:true}; };
G.melhorarBoca=function(i){ const t=G.S.t[i]; if(t.boca>=5) return {ok:false,msg:'Boca no nível máximo.'}; const c=D.BOCA[t.boca].custo; if(!gastar(t.d,c,'Melhorias de boca')) return {ok:false,msg:'Sem dinheiro.'}; t.boca++; return {ok:true}; };
G.esfriar=function(i){ const t=G.S.t[i]; t.esfr=!t.esfr; return {ok:true}; };
G.comprar=function(f,id,q){ q=q||1; const F=G.S.facs[f]; const a=armaPorId(f,id); const e=D.EQUIP.find(x=>x.id===id);
  const it=a||e; if(!it) return {ok:false}; const c=it.preco*q; if(!gastar(f,c,'Armas e equipamento')) return {ok:false,msg:'Sem dinheiro.'};
  if(a) F.ars[id]=(F.ars[id]||0)+q; else F.eq[id]=(F.eq[id]||0)+q; return {ok:true}; };
G.vender=function(f,id){ const F=G.S.facs[f]; const a=armaPorId(f,id); if(!a) return {ok:false}; if(F.ars[id]>0) F.ars[id]--; else if(F.apr && F.apr[id]>0) F.apr[id]--; else return {ok:false}; F.caixa+=Math.round(a.preco*.5); return {ok:true}; };
G.central=function(f,k){ const F=G.S.facs[f]; F.central[k]=!F.central[k]; return {ok:true}; };
G.mover=function(a,b,n){ const S=G.S; if(S.t[a].d!==S.t[b].d) return {ok:false}; n=Math.min(n,S.t[a].sol); S.t[a].sol-=n; S.t[b].sol+=n; return {ok:true}; };
G.pagarArrego=function(f,b){ const c=G.custoArrego(f,b); if(!gastar(f,c,'Arrego')) return {ok:false,msg:'Sem dinheiro.'}; G.S.arrego[f]=G.S.arrego[f]||{}; G.S.arrego[f][b]=7; return {ok:true,custo:c}; };
G.podeAtacar=function(f,i){
  const S=G.S,t=S.t[i]; if(t.d===f||t.fora) return false;
  const r=G.rel(f,t.d); if(r==='tregua'||r==='alianca') return false;
  if(S.facs[f].tipo==='policia') return t.d!==f && !(t.d>=0&&S.facs[f].esquema[t.d]);
  return T[i].v.some(j=>S.t[j].d===f&&S.t[j].sol>0);
};
G.origensPara=function(f,i){ return T[i].v.filter(j=>G.S.t[j].d===f&&G.S.t[j].sol>0); };

/* invasão / operação */
G.previsao=function(f,i,n,rota){ const a=G.forcaAtaque(f,n)*((f===G.S.jog&&G.temApoioJog(i))?1.3:1)*G.mod('ataque',f,i,rota), d=G.forcaDefesa(i)*G.mod('defRota',i,rota,f); return {a,d,p:G.chance(a,d)}; };
G.invadir=function(f,i,n,origem,ctl){
  if(G.S.ausente&&G.S.t[i].d===G.S.jog&&f!==G.S.jog) return {ok:false,msg:'O jogador está fora.'};
  const S=G.S,F=S.facs[f],t=S.t[i],ti=T[i];
  if(F.invHoje>=G.maxInvasoes(f)) return {ok:false,msg:'Sua tropa já fez todas as invasões de hoje.'};
  if(!G.podeAtacar(f,i)) return {ok:false,msg:'Não dá pra atacar daqui.'};
  let fontes=[];
  if(F.tipo==='policia'){ n=Math.min(n,F.reserva); if(n<=0) return {ok:false,msg:'Sem efetivo disponível.'}; F.reserva-=n; }
  else {
    const orig=origem!=null?[origem]:G.origensPara(f,i); let falta=n;
    orig.sort((a,b)=>S.t[b].sol-S.t[a].sol).forEach(j=>{ const q=Math.min(falta,S.t[j].sol); if(q>0){ S.t[j].sol-=q; falta-=q; fontes.push([j,q]); } });
    n=n-falta; if(n<=0) return {ok:false,msg:'Sem soldados nas comunidades vizinhas.'};
  }
  const defDono=t.d; const r=G.rel(f,defDono); const defSol0=t.sol; const mov0=defDono>=0?G.receitaTerr(i,true):0;
  if(defDono>=0&&r!=='guerra'){ setRel(f,defDono,'guerra'); log(F.nome+' rompeu com '+S.facs[defDono].nome+'. Agora é guerra.','guerra'); }
  F.invHoje++;
  const bonusApoio=((f===S.jog&&G.temApoioJog(i))?1.3:1)*G.mod('ataque',f,i,ctl&&ctl.rota);
  const mDef=G.mod('defRota',i,ctl&&ctl.rota,f);
  const ataque=G.forcaAtaque(f,n)*bonusApoio*R(.85,1.15), defesa=G.forcaDefesa(i)*mDef*R(.85,1.15);
  const p=G.chance(G.forcaAtaque(f,n)*bonusApoio,G.forcaDefesa(i)*mDef);
  if((F.eq.granada||0)>=Math.ceil(n/5)) F.eq.granada-=Math.ceil(n/5);
  const venceu=ctl&&ctl.venceu!=null?ctl.venceu:rnd()<G.chance(ataque,defesa);
  const res={ok:true,venceu,p,rota:ctl&&ctl.rota,alvo:i,atac:f,def:defDono,n,perdasA:{m:0,f:0,p:0},perdasD:{m:0,f:0,p:0},armasPegas:0,dinheiro:0,grat:0,apreendidas:[]};
  const defSol=defDono<0?t.def:t.sol;
  // baixas
  const razao=defesa/(ataque+defesa);
  let baixaA=venceu?Math.round(n*R(.05,.3)*razao*1.6):Math.round(n*R(.35,.7));
  if(ctl&&ctl.baixaA!=null) baixaA=ctl.baixaA; else baixaA=Math.round(baixaA*G.mod('baixas',f,ctl&&ctl.rota));
  baixaA=Math.min(n,baixaA);
  let baixaD=venceu?defSol:Math.round(defSol*R(.1,.3));
  if(ctl&&ctl.baixaD!=null&&!venceu) baixaD=Math.min(defSol,ctl.baixaD);
  dividirBaixas(f,baixaA,res.perdasA, F.tipo==='policia'?0:0);
  if(defDono>=0) dividirBaixas(defDono,baixaD,res.perdasD, F.tipo==='policia'?.35:0); else { res.perdasD.m=Math.round(baixaD*.6); res.perdasD.f=baixaD-res.perdasD.m; }
  S.stats.mortos+=res.perdasA.m+res.perdasD.m;
  const sobrev=n-baixaA;
  perderArmas(f,res.perdasA.m+res.perdasA.p);
  if(venceu){
    // armas tomadas / apreendidas
    res.apreendidas=[];
    if(defDono>=0){ const perdeu=perderArmas(defDono,res.perdasD.m+res.perdasD.p); const pegas=F.tipo==='policia'?Math.min(perdeu.length,4):Math.round(perdeu.length*.4);
      if(G.espolio&&F.tipo!=='policia'){ res.armasCai=perdeu; } // espólio novo: decide depois (js/espolio.js)
      else { perdeu.slice(0,pegas).forEach(id=>{ if(F.tipo==='policia'){ res.apreendidas.push(id); res.grat+=Math.round(G.infoArma(id).poder*200); S.stats.apreensoes++; } else { if(armaPorId(f,id)) F.ars[id]=(F.ars[id]||0)+1; } });
      res.armasPegas=pegas; }
      if(F.tipo==='policia'){
        // paiol da comunidade ocupada: parte das armas fica para trás
        const extras=res.apreendidas.length<4?perderArmas(defDono,Math.min(2,Math.round((res.perdasD.m+res.perdasD.p)*0.2))):[];
        extras.forEach(id=>{ res.apreendidas.push(id); res.grat+=Math.round(G.infoArma(id).poder*200); S.stats.apreensoes++; });
        res.armasPegas=res.apreendidas.length;
        const din=Math.round(G.receitaTerr(i,true)*2); S.facs[defDono].caixa=Math.max(0,S.facs[defDono].caixa-din); res.apreensaoDin=din;
        receberApreendidas(res.apreendidas); res.dinheiro+=res.grat;
      }
      else if(!G.espolio){ const din=Math.round(Math.min(S.facs[defDono].caixa*.08, 15000)); S.facs[defDono].caixa-=din; res.dinheiro=din; }
      else res.espPend=true;
      if(!res.espPend) F.caixa+=res.dinheiro;
    }
    if(F.tipo==='policia'&&defDono<0){ const b=armasDoBonde(i,Math.min(3,Math.round(baixaD*R(.2,.4)))); b.forEach(id=>{ res.apreendidas.push(id); res.grat+=Math.round(G.infoArma(id).poder*200); });
        if(b.length){ receberApreendidas(b); S.stats.apreensoes+=b.length; res.armasPegas=b.length; res.dinheiro+=res.grat; } }
    if(F.tipo==='policia'){
      res.policia=true; res.podeOcupar=sobrev>=6;
      t.sol=0; t.olh=0; const presosV=Math.round(t.vap*.6); t.vap-=presosV; res.perdasD.p+=presosV; if(t.ger&&rnd()<.5){t.ger=0;res.gerentePreso=true;}
      if(defDono>=0) addPresos(defDono,presosV+(res.gerentePreso?1:0));
      t.ocup=RI(3,6); t.calor=5;
      res.sobrev=sobrev; G.S.ultimaOp={i,f,sobrev};
      F.reserva+=sobrev; // volta pra base; pode ocupar depois
      if(F.ia&&res.podeOcupar&&T[i].p>5000&&G.terrsDe(f).length<14&&rnd()<.3) G.ocupar(i,f,Math.min(sobrev,10+Math.round(T[i].p/4000)));
    } else {
    if(G.espolio&&F.tipo!=='policia'&&defDono<0) res.espPend=true;
      t.d=f; t.sol=sobrev; t.olh=0; t.ger=0; if(f===S.jog){ t.vap=Math.ceil(t.vap*.7); t.boca=t.boca>2?t.boca-1:t.boca; } else { t.vap=Math.floor(t.vap/2); t.boca=Math.max(1,t.boca-1); } t.esfr=false; t.ocup=0; t.def=0;
      if(defDono>=0&&S.facs[defDono].tipo==='policia'){ t.calor=90; } else t.calor=clamp(t.calor+25,0,100);
      // quem fugiu vai pra vizinha amiga
      if(defDono>=0){ const fug=Math.min(defSol,defSol-baixaD+(G.rotaFuga&&G.rotaFuga(i,defDono)?Math.round(defSol*.45):0)); const amiga=T[i].v.find(j=>S.t[j].d===defDono); if(fug>0&&amiga!=null) S.t[amiga].sol+=fug; }
    }
    F.resp+=2+Math.round(T[i].p/4000);
    if(defDono>=0){ S.facs[defDono].resp=Math.max(0,S.facs[defDono].resp-2); checarMorte(defDono); }
  } else {
    if(F.tipo==='policia') F.reserva+=sobrev; else { fontes.forEach(([j,q])=>{ const vol=Math.round(sobrev*q/n); S.t[j].sol+=vol; }); }
    if(defDono<0) t.def=Math.max(0,t.def-baixaD); else t.sol=Math.max(0,t.sol-baixaD);
    t.calor=clamp(t.calor+15,0,100);
    F.resp=Math.max(0,F.resp-1);
  }
  if(f===S.jog||defDono===S.jog){ S.stats.inv++; if(venceu&&f===S.jog) S.stats.vit++; }
  const nomeA=F.nome, nomeD=defDono<0?'o bonde local':S.facs[defDono].nome;
  if(F.tipo==='policia') log((venceu?'Operação em ':'Operação fracassa em ')+ti.n+'. '+(venceu?(pln(res.perdasD.m,'morto','mortos')+', '+pln(res.perdasD.p,'preso','presos')+', '+(res.apreendidas&&res.apreendidas.length?'apreensão: '+G.textoArmas(res.apreendidas):'nenhuma arma apreendida')+'.'):('A '+nomeD+' segurou o morro. '+res.perdasA.m+' policiais baleados.')),'operacao',{t:i,f,venceu,img:'caveirao'});
  else { const vv={a:nomeA,d:nomeD,t:ti.n,ma:res.perdasA.m,md:res.perdasD.m};
    const txt=G.frase?G.frase(venceu?'inv.ok':'inv.falha',vv):(venceu?(nomeA+' tomou '+ti.n+' (antes: '+nomeD+'). Mortos: '+res.perdasA.m+' x '+res.perdasD.m+'.'):(nomeA+' tentou invadir '+ti.n+' e voltou. Quem segurou: '+nomeD+'. Mortos: '+res.perdasA.m+' x '+res.perdasD.m+'.'));
    const ex={t:i,f,d:defDono,venceu,img:'barricada'};
    if(f!==S.jog&&defDono!==S.jog&&S.movHoje) S.movHoje.push({txt,ex,v:venceu,a:nomeA,dn:nomeD}); else log(txt,'invasao',ex); }
  if(res.espPend){ res.espPend=false; res.defSol0=defSol0; res.mov0=mov0; if(G.espolio) try{ G.espolio(res); }catch(e){ console.error('espolio',e); } }
  G.emit('invasao',res);
  return res;
};
G.ocupar=function(i,f,n){ const S=G.S,t=S.t[i],F=S.facs[f]; n=Math.min(n,F.reserva); if(n<4) return {ok:false,msg:'Precisa de ao menos 4 policiais.'};
  const ant=t.d; F.reserva-=n; t.d=f; t.sol=n; t.vap=0; t.olh=0; t.ger=0; t.ocup=0; t.calor=0; t.boca=1;
  let apr=[];
  if(ant>=0&&S.facs[ant].tipo!=='policia') apr=perderArmas(ant,RI(1,3)); else if(ant<0&&(t.def||0)>0) apr=armasDoBonde(i,RI(0,2));
  receberApreendidas(apr);
  log('Polícia instala base de ocupação (UPP) em '+T[i].n+'.'+(apr.length?' Na ocupação, apreensão: '+G.textoArmas(apr)+'.':''),'upp',{t:i,f,img:'bope'}); F.resp+=3; if(ant>=0) checarMorte(ant); G.emit('upp',{i,f,ant}); return {ok:true,apreendidas:apr}; };
function dividirBaixas(f,q,obj,fPreso){
  if(q<=0) return; const F=G.S.facs[f]; const sold=Math.max(1,G.soldadosFac(f)); const cob=Math.min(1,(F.eq.colete||0)/sold);
  const pm=(0.55-0.3*cob)*(1-fPreso)*G.mod('morte',f); obj.m=Math.round(q*pm); obj.p=Math.round(q*fPreso); obj.f=Math.max(0,q-obj.m-obj.p);
  if(obj.p>0) addPresos(f,obj.p);
  if(obj.f>0){ G.S.feridos.push({f,q:obj.f,dias:3}); }
  if((F.eq.colete||0)>0) F.eq.colete=Math.max(0,F.eq.colete-Math.round(obj.m*cob));
}
function armasDoBonde(i,q){ const out=[]; const pool=['pistola380','pistola380','pistola380','doze','glock','sub']; q=Math.min(q,Math.ceil((G.S.t[i].def||0)/2)); for(let k=0;k<q;k++) out.push(pick(pool)); return out; }
function addPresos(f,q){ if(q<=0||f<0) return; const F=G.S.facs[f]; G.S.presos.push({f,q,dias:F.central.advogado?5:10}); G.S.stats.presos+=q; }
function perderArmas(f,q){ const F=G.S.facs[f]; const fora=[]; if(q<=0) return fora;
  const tot=G.totalArmas(f); for(let k=0;k<q&&k<tot;k++){ const L=G.armasDe(f).filter(a=>G.qArma(f,a.id)>0); if(!L.length) break;
    // perde preferencialmente as melhores (quem está na linha de frente)
    L.sort((a,b)=>b.poder-a.poder); const a=rnd()<.6?L[0]:pick(L);
    if((F.ars[a.id]||0)>0) F.ars[a.id]--; else F.apr[a.id]--;
    fora.push(a.id); }
  return fora; }
function checarMorte(f){ const F=G.S.facs[f]; if(F.viva&&G.terrsDe(f).length===0&&!(F.tipo==='policia')){ F.viva=false; log(F.nome+' perdeu sua última comunidade e saiu do mapa.','queda',{f}); G.emit('faccaoCaiu',{f}); } }

/* diplomacia */
G.poderFac=f=>G.soldadosFac(f)*G.poderMedio(f);
G.propor=function(f,o,tipo,presente){
  const S=G.S,F=S.facs[f],O=S.facs[o]; presente=presente||0;
  if(presente>0&&!gastar(f,presente)) return {ok:false,msg:'Sem dinheiro.'};
  if(presente>0) O.caixa+=presente;
  const pf=G.poderFac(f)+1,po=G.poderFac(o)+1; const r=G.rel(f,o);
  if(tipo==='guerra'){ setRel(f,o,'guerra'); log(F.nome+' declarou guerra a '+O.nome+'.','guerra'); F.resp+=1; return {ok:true,aceito:true}; }
  let p=0;
  if(tipo==='tregua'){ p=.25+.4*(pf/(pf+po))+presente/40000; if(r==='guerra') p-=.1; }
  if(tipo==='alianca'){ if(r!=='tregua') return {ok:false,msg:'Primeiro feche uma trégua.'}; if(O.tipo!==F.tipo&&!(O.tipo!=='policia'&&F.tipo!=='policia')) return {ok:false,msg:'Eles não fecham com vocês.'}; p=.15+.5*(pf/(pf+po))+presente/60000+F.resp/400; }
  p*=G.mod('proposta',f,o);
  p=clamp(p,.05,.9);
  const aceito=rnd()<p;
  if(aceito){ setRel(f,o,tipo,tipo==='tregua'?12:0); log(O.nome+' aceitou '+(tipo==='tregua'?'uma trégua':'fechar aliança')+' com '+F.nome+'.','diplomacia');
    if(tipo==='alianca'&&po>pf){ G.S.facs[f].tributo=o; } }
  else log(O.nome+' recusou a proposta de '+F.nome+'.','diplomacia');
  G.emit('diplomacia',{f,o,tipo,aceito,presente});
  return {ok:true,aceito,p};
};
G.chanceProposta=function(f,o,tipo,presente){ const pf=G.poderFac(f)+1,po=G.poderFac(o)+1; const r=G.rel(f,o); presente=presente||0; const F=G.S.facs[f];
  let p= tipo==='tregua'? .25+.4*(pf/(pf+po))+presente/40000-(r==='guerra'?.1:0) : .15+.5*(pf/(pf+po))+presente/60000+F.resp/400; p*=G.mod('proposta',f,o); return clamp(p,.05,.9); };
// polícia: aceitar esquema
G.aceitarEsquema=function(pol,f,on){ const P=G.S.facs[pol]; if(on){ P.esquema[f]=P.ofertas[f]||3000; log('Você aceitou o arrego de '+G.S.facs[f].nome+'.','esquema'); } else delete P.esquema[f]; return {ok:true}; };

/* ---------------- livro-caixa do jogador ---------------- */
G.fecharLivro=function(l,var0,hoje0,cxEcon){ const S=G.S,J=S.facs[S.jog],L=G.livro(); if(!l) return;
  const d=l.det; const ent=[],sai=[];
  const vend=l.rec-l.rk; ent.push(['Vendas e taxas das bocas',vend]); if(l.rk>0) ent.push(['Rackets (gás, gatonet, vans)',l.rk]);
  if(L.trib>0) ent.push(['Tributo de aliado',L.trib]);
  const f=(k,v)=>{ if(v>0) sai.push([k,Math.round(v)]); };
  f('Soldados',d.soldados); f('Vapores',d.vapores); f('Olheiros',d.olheiros); f('Gerentes',d.gerentes); f('Equipe central',d.central); f('Policiais',d.policia); f('Tributo ao aliado',l.trib);
  const opIn=ent.reduce((a,x)=>a+x[1],0), opOut=sai.reduce((a,x)=>a+x[1],0);
  const gastos=[]; let gTot=0; for(const k in hoje0){ gastos.push([k,Math.round(hoje0[k])]); gTot+=hoje0[k]; }
  gastos.sort((a,b)=>b[1]-a[1]);
  // o que sobrou sem categoria (eventos, multas, apreensões, missões, caixinha): antes da virada + depois da economia
  const total=Math.round(J.caixa-L.fim); const outros=Math.round(total-(opIn-opOut)+gTot);
  const ult={dia:S.dia-1,ent,sai,opIn:Math.round(opIn),opOut:Math.round(opOut),op:Math.round(opIn-opOut),gastos,gTot:Math.round(gTot),outros,total};
  L.ult=ult; L.hist.push({d:ult.dia,op:ult.op,total:ult.total}); if(L.hist.length>14) L.hist.shift();
  L.fim=J.caixa; L.hoje={}; L.trib=0; L.hoje2=0; };
// resumo do que mudou de mãos longe do jogador: uma linha só em vez de dezenas
G.resumoMovimento=function(){ const S=G.S; const L=S.movHoje||[]; S.movHoje=[]; if(!L.length) return;
  const T2=G.T;
  if(L.length<=2){ L.forEach(m=>log(m.txt,'invasao',m.ex)); return; }
  const gan={},per={}; L.filter(m=>m.v).forEach(m=>{ gan[m.a]=(gan[m.a]||0)+1; if(m.dn) per[m.dn]=(per[m.dn]||0)+1; });
  const nom=o=>Object.keys(o).sort((a,b)=>o[b]-o[a]).slice(0,3).map(k=>k+' ('+o[k]+')').join(', ');
  const n=L.filter(m=>m.v).length, fal=L.length-n;
  const txt=G.frase?G.frase('mov',{n:n,fal:fal,gan:nom(gan)||'ninguém',per:nom(per)||'ninguém',tot:L.length,cs:n===1?'comunidade mudou':'comunidades mudaram'}):('Movimento na cidade: '+n+' comunidades trocaram de mãos.');
  log(txt,'invasao',{img:'barricada',resumo:true}); };
/* ---------------- passar o dia ---------------- */
G.passarDia=function(){
  const S=G.S; if(S.fim) return;
  const antes=S.facs.map(F=>F.caixa);
  S.facs.forEach(F=>F.invHoje=0);
  const LV=G.livro(); const var0=S.facs[S.jog].caixa-LV.fim; const hoje0=Object.assign({},LV.hoje); S.movHoje=[]; let cxEcon=null,ledg=null;
  // equipe de vapores automática: contratar vapor é de graça, então a facção do jogador completa sozinha as bocas
  if(S.autoVap!==false&&S.facs[S.jog].tipo!=='policia') G.terrsDe(S.jog).forEach(i=>{ const t=S.t[i]; if(t.ocup>0) return; const l=G.slots(i)-t.vap; if(l>0) t.vap+=Math.min(2,l); });
  // IA age
  S.facs.forEach(F=>{ if(F.ia&&F.viva) iaDia(F.id); });
  // economia
  S.facs.forEach(F=>{ if(!F.viva) return; let rec=0;
    S.t.forEach((t,i)=>{ if(t.d===F.id){ rec+=G.receitaTerr(i); } });
    if(F.tipo==='policia'){ rec+=G.verbaPolicia(F.id)*G.mod('verba',F.id); for(const k in F.esquema){ if(S.facs[k]&&S.facs[k].viva) rec+=F.esquema[k]*G.mod('arregoRec',F.id); } }
    let trib=0; const rkTot=F.id===S.jog?S.t.reduce((a,t,i)=>a+(t.d===F.id?G.receitaRacket(i):0),0):0;
    if(F.tributo!=null&&G.rel(F.id,F.tributo)==='alianca'){ const tr=Math.round(rec*.1); rec-=tr; trib=tr; S.facs[F.tributo].caixa+=tr; if(F.tributo===S.jog) LV.trib=(LV.trib||0)+tr; }
    const folha=G.folha(F.id); F.caixa+=rec-folha; F.ultRec=rec; F.ultFolha=folha;
    if(F.id===S.jog){ cxEcon=F.caixa; ledg={rec:rec+trib,rk:rkTot,trib,det:G.folhaDet(F.id)}; }
    if(F.caixa<0){ // sem dinheiro: tropa abandona
      const perdas=Math.max(1,Math.round(G.soldadosFac(F.id)*.08)); let r=perdas; S.t.forEach(t=>{ if(t.d===F.id&&r>0&&t.sol>0){const q=Math.min(r,Math.ceil(t.sol*.1));t.sol-=q;r-=q;} });
      if(F.id===S.jog) log('Faltou dinheiro pra folha. '+perdas+' soldados largaram a tropa.','alerta');
      F.caixa=Math.max(F.caixa,-5000);
    }
  });
  // calor
  S.t.forEach((t,i)=>{ if(t.d<0){ if(S.dia%5===0) t.def=Math.min(t.def+1,3+Math.round(T[i].p/1800)); t.calor=Math.max(0,t.calor-4); return; }
    const F=S.facs[t.d]; if(F.tipo==='policia'){ t.calor=0; return; }
    const ativos=Math.min(t.vap,G.slots(i)); let up=ativos*.55*(t.esfr?.3:1)*(F.tipo==='milicia'?.5:1)*(t.baile?2:1)*G.mod('calor',t.d,i);
    let down=3+(t.esfr?6:0)+(G.temArrego(t.d,T[i].b)?5:0)+0.6*G.racketsDe(i).length;
    t.calor=clamp(t.calor+up-down,0,100); if(t.ocup>0) t.ocup--; t.baile=false; });
  // polícia
  operacoesPoliciais();
  // presos e feridos
  S.presos.forEach(p=>p.dias--); S.presos.filter(p=>p.dias<=0).forEach(p=>{ const F=S.facs[p.f]; if(!F.viva) return; const ts=G.terrsDe(p.f); if(ts.length){ S.t[pick(ts)].sol+=p.q; if(p.f===S.jog) log(G.frase?G.frase('presos',{q:p.q,s:p.q===1?'saiu':'saíram'}):p.q+' dos seus saíram da cadeia e voltaram pra tropa.','presos'); } });
  S.presos=S.presos.filter(p=>p.dias>0);
  S.feridos.forEach(p=>p.dias--); S.feridos.filter(p=>p.dias<=0).forEach(p=>{ const F=S.facs[p.f]; if(F.tipo==='policia'){F.reserva+=p.q;return;} const ts=G.terrsDe(p.f); if(ts.length) S.t[pick(ts)].sol+=p.q; });
  S.feridos=S.feridos.filter(p=>p.dias>0);
  // arrego vence
  for(const f in S.arrego){ for(const b in S.arrego[f]){ S.arrego[f][b]--; if(S.arrego[f][b]<=0){ delete S.arrego[f][b]; if(+f===S.jog){ log('O arrego com o '+BAT[b].n+' ('+BAT[b].a+') venceu.','arrego'); G.emit('arregoVenceu',{b:+b}); } } } }
  // tréguas expiram
  for(const k in S.rel){ const r=S.rel[k]; if(r.e==='tregua'&&r.dias>0){ r.dias--; if(r.dias<=0){ r.e='neutro'; const [a,b]=k.split('-').map(Number); if(a===S.jog||b===S.jog) log('Acabou a trégua com '+S.facs[a===S.jog?b:a].nome+'.','diplomacia'); } } }
  // polícia jogadora: corregedoria
  const J=S.facs[S.jog];
  if(J.tipo==='policia'){ const n=Object.keys(J.esquema).length; if(n&&rnd()<.025*n){ const perda=Math.round(J.caixa*.4); J.caixa-=perda; J.esquema={}; J.resp=Math.max(0,J.resp-20); J.pacoteCorte=(J.pacoteCorte||0)+1; S.corrup=S.corrup||{pol:0,fac:0,escandalos:0}; S.corrup.escandalos++; log('Corregedoria abriu investigação sobre o arrego. Você perdeu R$ '+fmt(perda)+' e cortou todos os esquemas.','corregedoria',{img:'bope'}); } 
    S.facs.forEach(F=>{ if(F.tipo!=='policia'&&F.viva&&F.ia&&!J.esquema[F.id]&&rnd()<.15){ const novo=!J.ofertas[F.id]; J.ofertas[F.id]=Math.round((800+G.terrsDe(F.id).length*110)/100)*100; if(novo) G.emit('ofertaArrego',{f:F.id,v:J.ofertas[F.id]}); } }); }
  // ofertas de apoio pago à PM jogadora e pacote do Estado
  gerarOfertaApoio();
  pacoteEstado();
  if(S.apoioJog&&S.dia-S.apoioJog.dia>=1) S.apoioJog=null;
  // eventos do jogador
  if(J.viva&&S.dia>1&&rnd()<.36) sortearEvento();
  // fim de jogo
  const minhas=G.terrsDe(S.jog).length;
  if(minhas===0&&!(J.tipo==='policia'&&J.reserva>0)){ S.fim='derrota'; log('Você perdeu tudo. A cidade tem novos donos.','fim'); }
  else if(!S.venceu&&(G.vitoriaOk?G.vitoriaOk():G.share(S.jog)>=D.VITORIA)){ S.venceu=true; S.vitoriaNova=true; log('Você virou '+G.patente(S.jog)+'. A cidade é sua.','vitoria'); }
  G.emit('dia');
  S.dia++;
  S.facs.forEach((F,k)=>F.saldoDia=F.caixa-antes[k]);
  G.fecharLivro(ledg,var0,hoje0,cxEcon);
  G.resumoMovimento();
  G.emit('diaNovo');
  salvar();
};
function operacoesPoliciais(){
  const S=G.S; const pol=S.facs.find(F=>F.tipo==='policia'); if(!pol) return; if(!pol.ia) return;
  const difm={facil:.6,normal:1,dificil:1.35}[S.dif]||1;
  for(let b=0;b<BAT.length;b++){
    let cand=-1,best=0;
    S.t.forEach((t,i)=>{ if(T[i].b!==b||t.d<0||t.ocup>0||G.ehPolicia(t.d)||(S.ausente&&t.d===S.jog)) return; if(t.calor>best){best=t.calor;cand=i;} });
    if(cand<0||best<20) continue;
    const t=S.t[cand]; let p=(best/100)*.28*difm;
    if(G.temArrego(t.d,b)&&G.mod('arregoVale',t.d,b)>=1) p*=.15;
    p*=G.mod('operacao',t.d,cand);
    if(t.d===S.jog&&S.dia<=4) p*=.3;
    if(rnd()>=p) continue;
    const bope=best>80&&rnd()<.5;
    const n=Math.min(70,10+Math.round(T[cand].p/5000)+Math.floor(S.dia/6))*(bope?1.4:1)|0;
    const uni=G.uniIA?G.uniIA(cand,bope,pol.id):null;
    if(t.d===S.jog){
      const temRadio=(S.facs[S.jog].eq.radio||0)>0;
      if((t.olh>0&&(temRadio||rnd()<.35))||G.mod('aviso',cand)>1){ S.pend.push({tipo:'operacao',t:cand,b,n,bope,uni,custo:Math.round((3000+T[cand].p*.3+t.calor*120)*(uni&&uni.bope?3:1)/100)*100}); continue; }
      log('Sem aviso: o '+BAT[b].n+' entrou em '+T[cand].n+' de surpresa.','alerta',{t:cand});
      resolverOperacao(cand,b,n,bope,'surpresa',uni);
    } else resolverOperacao(cand,b,n,bope,'ia',uni);
  }
}
function resolverOperacao(i,b,n,bope,modo,uni){
  const S=G.S,t=S.t[i],f=t.d,F=S.facs[f]; const pol=S.facs.find(x=>x.tipo==='policia');
  const apm=n*5.2*(T[i].p>8000?1.25:1)*(bope?1.5:1)*((uni&&uni.mult)||1)*R(.85,1.15);
  let def=G.forcaDefesa(i)*R(.85,1.15); if(modo==='surpresa') def*=.7; if(modo==='trocar') def*=1.15;
  const venceu=rnd()<G.chance(apm,def);
  const res={operacao:true,t:i,b,n,bope,uni,venceu,perdasD:{m:0,f:0,p:0},pm:{m:0,f:0},armas:0,din:0,f};
  if(venceu){ const q=Math.round(t.sol*R(.5,.8)); const fugiram=t.sol-q; dividirBaixas(f,q,res.perdasD,.35); const ar=perderArmas(f,Math.round((res.perdasD.m+res.perdasD.p)*0.7)+RI(0,1)); res.armas=ar.length; res.apreendidas=ar.slice(); receberApreendidas(ar); S.stats.apreensoes+=ar.length;
    const vp=Math.round(t.vap*R(.3,.7)); t.vap-=vp; res.vaporesPresos=vp; addPresos(f,vp); if(t.ger&&rnd()<.4){t.ger=0;res.gerentePreso=true;addPresos(f,1);}
    t.sol=fugiram; res.fugiram=fugiram; t.ocup=RI(3,6); t.calor=8; const din=Math.min(F.caixa,Math.round(G.receitaTerr(i,true)*2.5)); F.caixa-=din; res.din=din;
    res.pm.f=RI(0,3);
    const protegida=f===S.jog&&(t.casa||G.terrsDe(f).length<=2);
    if(!protegida&&T[i].p>6000&&G.terrsDe(pol.id).length<12&&rnd()<.12){ t.d=pol.id; t.sol=10+Math.round(T[i].p/5000); t.vap=0; t.olh=0; t.ger=0; t.ocup=0; res.upp=true; checarMorte(f); }
  } else { const q=Math.round(t.sol*R(.1,.3)); dividirBaixas(f,q,res.perdasD,.2); const ar=perderArmas(f,res.perdasD.m); res.apreendidas=ar.slice(); receberApreendidas(ar); res.armas=ar.length; S.stats.apreensoes+=ar.length; res.pm.m=RI(0,2); res.pm.f=RI(1,5); t.calor=clamp(t.calor+15,0,100); F.resp+=2; }
  S.stats.mortos+=res.perdasD.m;
  const nm=(uni&&uni.nomes&&uni.nomes.length?uni.nomes.join(', ')+' e ':(bope?'BOPE e ':''))+BAT[b].n+' ('+BAT[b].a+')';
  log(venceu?('Operação do '+nm+' em '+T[i].n+': '+pln(res.perdasD.m,'morto','mortos')+', '+pln(res.perdasD.p,'preso','presos')+', '+(res.apreendidas&&res.apreendidas.length?'apreensão: '+G.textoArmas(res.apreendidas):res.armas+' armas apreendidas')+(res.upp?'. A PM instalou uma UPP.':'.')):('Operação do '+nm+' em '+T[i].n+' termina sem prisões. Tiroteio durou horas.'),'operacao',{t:i,f,venceu,img:bope?'bope':'caveirao',res});
  if(f===S.jog) S.ultimaOperacao=res;
  G.emit('operacao',res);
  return res;
}
G.resolverPendente=function(escolha){
  const S=G.S; const pd=S.pend.shift(); if(!pd) return null;
  if(pd.tipo==='operacao'){
    const t=S.t[pd.t]; const F=S.facs[t.d];
    if(t.d!==S.jog) return {cancelado:true};
    if(escolha==='pagar'&&pd.uni&&pd.uni.bope&&rnd()<.65){ log('O BOPE não aceita acerto. A operação em '+T[pd.t].n+' seguiu.','alerta',{t:pd.t,img:'bope'}); escolha='trocar'; }
    if(escolha==='pagar'){ if(F.caixa>=pd.custo){ F.caixa-=pd.custo; G.nota(F.id,'Arrego',pd.custo); t.calor=Math.max(0,t.calor-20); log('Você pagou R$ '+fmt(pd.custo)+' e a viatura deu meia-volta em '+T[pd.t].n+'.','arrego',{t:pd.t}); salvar(); return {pago:true,custo:pd.custo}; } escolha='trocar'; }
    if(escolha==='esconder'){ const perda=Math.min(F.caixa,Math.round(G.receitaTerr(pd.t,true)*1.5)); F.caixa-=perda; const vp=Math.min(t.vap,RI(0,1)); t.vap-=vp; addPresos(S.jog,vp); t.ocup=2; t.calor=Math.max(0,t.calor-35);
      log('Você mandou esconder tudo em '+T[pd.t].n+'. A polícia levou carga e R$ '+fmt(perda)+'. '+vp+' preso(s).','operacao',{t:pd.t,img:'caveirao'}); salvar(); return {escondeu:true,perda,presos:vp}; }
    const r=resolverOperacao(pd.t,pd.b,pd.n,pd.bope,'trocar',pd.uni); salvar(); return r;
  }
  if(pd.tipo==='ofertaApoio'){
    if(escolha==='aceitar'){ const r=G.executarApoio({pagador:pd.pagador,alvo:pd.alvo,preco:pd.preco,quem:'policia'}); return r; }
    log('Você recusou a proposta de '+S.facs[pd.pagador].nome+': R$ '+fmt(pd.preco)+' para ajudar a tomar '+T[pd.alvo].n+'.','esquema',{t:pd.alvo}); salvar(); return {recusou:true};
  }
  if(pd.tipo==='pacote') return {pacote:true};
  if(pd.tipo==='evento'){ const ev=EVENTOS.find(e=>e.id===pd.id); const op=ev.ops[escolha|0]; const msg=op.fx(pd)||op.t; log(ev.tit+': '+msg,'evento',{t:pd.t,img:ev.img}); salvar(); return {msg}; }
};
/* eventos */
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); G.fmt=fmt;
const pln=(n,a,b)=>n+' '+(n===1?a:b);
const FR=(k,p,v)=>G.frase(k,Object.assign({t:p&&p.t!=null?T[p.t].n:''},v||{}));
const EVENTOS=[
 {id:'x9',img:'soldado',cond:()=>G.terrsDe(G.S.jog).length>0&&G.jog().tipo!=='policia',tit:'Tem X9 na área',txt:p=>FR('ev.x9',p),
  ops:[{t:'Pagar R$ 2.000 pra descobrir quem é',fx:p=>{const J=G.jog(); if(J.caixa<2000) return 'Sem dinheiro. O X9 continua lá e a pressão aumentou.'; J.caixa-=2000; return FR('ev.x9.a',p);}},
       {t:'Deixar pra lá',fx:p=>{G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+30,0,100); return FR('ev.x9.b',p);}}]},
 {id:'desvio',img:'blindado',cond:()=>G.jog().tipo!=='policia'&&G.jog().caixa>25000,tit:'Fuzis desviados',txt:()=>FR('ev.desvio'),
  ops:[{t:'Comprar os 3 fuzis',fx:()=>{const J=G.jog(); if(J.caixa<36000) return 'Faltou dinheiro, o contato vendeu pra outro.'; J.caixa-=36000; J.ars.ak47=(J.ars.ak47||0)+3; return 'Três AK-47 chegaram no paiol.';}},{t:'Recusar',fx:()=>'Você recusou. Pode ser armadilha.'}]},
 {id:'baile',img:'barricada',cond:()=>G.jog().tipo==='trafico',tit:'Baile no fim de semana',txt:p=>FR('ev.baile',p),
  ops:[{t:'Bancar o baile (R$ 3.000)',fx:p=>{const J=G.jog(); if(J.caixa<3000) return 'Sem dinheiro pro baile.'; J.caixa-=3000; G.S.t[p.t].baile=true; J.resp+=2; return FR('ev.baile.a',p);}},{t:'Hoje não',fx:()=>'Sem baile essa semana.'}]},
 {id:'gerente',img:'dinheiro',cond:()=>G.terrsDe(G.S.jog).some(i=>G.S.t[i].ger),tit:'Gerente desviando',txt:p=>FR('ev.gerente',p),
  ops:[{t:'Tirar o gerente',fx:p=>{G.S.t[p.t].ger=0; return 'O gerente foi afastado de '+T[p.t].n+'.';}},{t:'Dar outra chance',fx:p=>{const J=G.jog(); const v=Math.min(J.caixa,RI(2000,6000)); J.caixa-=v; return 'Ele sumiu com mais R$ '+fmt(v)+' essa semana.';}}]},
 {id:'tv',img:'helicoptero',cond:()=>true,tit:'Equipe de TV',txt:p=>FR('ev.tv',p),
  ops:[{t:'Deixar gravar',fx:p=>{G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+15,0,100); G.jog().resp+=3; return 'A reportagem foi ao ar. Todo mundo falou de '+T[p.t].n+'.';}},{t:'Não deixar entrar',fx:()=>'A equipe foi embora sem gravar.'}]},
 {id:'politico',img:'dinheiro',cond:()=>G.jog().tipo!=='policia',tit:'Candidato quer entrar',txt:()=>FR('ev.politico'),
  ops:[{t:'Aceitar o dinheiro',fx:()=>{G.jog().caixa+=15000; return 'Fechado. Só ele faz campanha nas suas áreas.';}},{t:'Recusar',fx:()=>{G.jog().resp+=1; return 'Você recusou o político.';}}]},
 {id:'temporal',img:'barricada',cond:()=>true,tit:'Temporal',txt:p=>FR('ev.temporal',p),
  ops:[{t:'Ajudar os moradores (R$ 4.000)',fx:p=>{const J=G.jog(); if(J.caixa<4000) return 'Sem dinheiro pra ajudar.'; J.caixa-=4000; J.resp+=4; G.S.t[p.t].olh+=1; return 'A comunidade não esquece. Ganhou mais um olheiro.';}},{t:'Não é problema seu',fx:p=>{G.jog().resp=Math.max(0,G.jog().resp-2); return 'Os moradores ficaram revoltados.';}}]},
 {id:'traira',img:'soldado',cond:()=>G.jog().tipo!=='policia'&&G.terrsDe(G.S.jog).length>2,tit:'Proposta da milícia',txt:p=>FR('ev.traira',p,{v:fmt(T[p.t].p*1.2+8000)}),
  ops:[{t:'Não vende',fx:()=>'Você mandou o recado: aqui não tem venda.'},{t:'Vender a comunidade',fx:p=>{const J=G.jog(); if(G.terrsDe(J.id).length<=1) return 'É sua única comunidade. Você não vendeu.'; const v=Math.round(T[p.t].p*1.2+8000); J.caixa+=v; const t=G.S.t[p.t]; t.d=3; t.vap=Math.floor(t.vap/2); t.sol=4; t.ger=0; return 'Você vendeu '+T[p.t].n+' para a Liga por R$ '+fmt(v)+'.';}}]},
 {id:'feira',img:'dinheiro',cond:()=>G.jog().tipo!=='policia',tit:'Comerciantes querem pagar',txt:p=>FR('ev.feira',p),
  ops:[{t:'Aceitar o pagamento adiantado',fx:p=>{const J=G.jog(); const v=Math.round(Math.min(7000,Math.max(2000,T[p.t].p*.9))/100)*100; J.caixa+=v; return 'Os comerciantes de '+T[p.t].n+' pagaram R$ '+fmt(v)+' adiantados pela segurança do mês.';}},{t:'Cobrar só no fim do mês',fx:p=>'Combinado: a taxa de '+T[p.t].n+' fica para o fim do mês.'}]},
 {id:'carga',img:'blindado',cond:()=>G.jog().tipo!=='policia',tit:'Carga parada',txt:p=>FR('ev.carga',p),
  ops:[{t:'Fechar o acerto',fx:p=>{const J=G.jog(); const v=RI(3500,8500); J.caixa+=v; G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+10,0,100); return 'Acerto fechado por R$ '+fmt(v)+'. O caminhão passou, mas a área em '+T[p.t].n+' esquentou um pouco.';}},{t:'Deixar passar',fx:()=>'O caminhão seguiu viagem sem problema e sem acerto.'}]},
 {id:'festa',img:'barricada',cond:()=>G.jog().caixa>4000,tit:'Pedido de patrocínio',txt:p=>FR('ev.festa',p),
  ops:[{t:'Patrocinar (R$ 1.500)',fx:p=>{const J=G.jog(); if(J.caixa<1500) return 'Sem dinheiro pra patrocinar.'; J.caixa-=1500; J.resp+=3; G.S.t[p.t].calor=clamp(G.S.t[p.t].calor-6,0,100); return 'A festa de '+T[p.t].n+' foi um sucesso e o nome da facção ficou bem visto.';}},{t:'Não dá agora',fx:()=>'A festa saiu sem o seu apoio.'}]},
 {id:'lavagem',img:'dinheiro',cond:()=>G.jog().tipo!=='policia'&&G.terrsDe(G.S.jog).length>2,tit:'Proposta de lavagem',txt:p=>FR('ev.lavagem',p),
  ops:[{t:'Aceitar a parceria',fx:p=>{const J=G.jog(); const v=RI(5000,11000); J.caixa+=v; G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+8,0,100); return 'A parceria rendeu R$ '+fmt(v)+' na primeira remessa. Em '+T[p.t].n+' o movimento chamou atenção.';}},{t:'Recusar',fx:()=>'Você recusou. Dinheiro de terceiro dá problema.'}]},
 {id:'obra',img:'blindado',cond:()=>G.jog().tipo!=='policia',tit:'Obra da prefeitura',txt:p=>FR('ev.obra',p),
  ops:[{t:'Cobrar o pedágio da obra',fx:p=>{const J=G.jog(); const v=Math.round(RI(4000,9000)/100)*100; J.caixa+=v; G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+6,0,100); return 'A empreiteira pagou R$ '+fmt(v)+' pra trabalhar em '+T[p.t].n+'.';}},{t:'Liberar a obra',fx:p=>{G.jog().resp+=3; return 'Os moradores de '+T[p.t].n+' gostaram do saneamento e da sua postura.';}}]},
 {id:'gas',img:'dinheiro',cond:()=>G.jog().tipo!=='policia',tit:'Parceria do gás',txt:p=>FR('ev.gas',p),
  ops:[{t:'Fechar a parceria',fx:p=>{const t=G.S.t[p.t]; if(T[p.t].p<D.RACKET.gas.pop) {G.jog().caixa+=2500; return 'A comunidade é pequena para a revenda, mas o distribuidor deixou R$ 2.500 de adiantamento.';} if(t.rkd!==t.d){ t.rk={}; t.rkd=t.d; } if(t.rk.gas) {G.jog().caixa+=2500; return 'Você já revende gás em '+T[p.t].n+'. O distribuidor pagou R$ 2.500 só pelo acordo.';} t.rk.gas=1; return 'A revenda de gás em '+T[p.t].n+' começou sem custo pra você.';}},{t:'Recusar',fx:()=>'Você ficou fora do negócio do gás.'}]},
 {id:'briga',img:'soldado',cond:()=>G.terrsDe(G.S.jog).some(i=>G.S.t[i].vap>3)&&G.jog().tipo!=='policia',tit:'Briga na boca',txt:p=>FR('ev.briga',p),
  ops:[{t:'Pagar o tratamento (R$ 1.500)',fx:p=>{const J=G.jog(); if(J.caixa<1500) return 'Sem dinheiro pro tratamento. Um vapor desistiu.'; J.caixa-=1500; J.resp+=1; return 'Os dois voltaram pra boca de '+T[p.t].n+' em poucos dias.';}},{t:'Deixar se resolver',fx:p=>{const t=G.S.t[p.t]; if(t.vap>0) t.vap--; return 'Um dos vapores largou a boca de '+T[p.t].n+'.';}}]},
 {id:'jogo',img:'dinheiro',cond:()=>G.jog().tipo!=='policia',tit:'Ponto de jogo',txt:p=>FR('ev.jogo',p),
  ops:[{t:'Liberar o ponto',fx:p=>{const J=G.jog(); const v=RI(2500,5000); J.caixa+=v; G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+5,0,100); return 'O ponto de jogo em '+T[p.t].n+' pagou R$ '+fmt(v)+' de entrada.';}},{t:'Não liberar',fx:()=>'Você barrou o jogo na comunidade.'}]},
 {id:'midia_pol',img:'bope',cond:()=>G.jog().tipo==='policia',tit:'Pressão da mídia',txt:()=>'Os jornais cobram resultado contra o crime. O governador quer ação.',
  ops:[{t:'Prometer uma operação grande',fx:()=>{G.jog().caixa+=12000; return 'O governo liberou R$ 12.000 de verba extra.';}},{t:'Ignorar',fx:()=>{G.jog().resp=Math.max(0,G.jog().resp-2); return 'A cobrança continua.';}}]}
];
function sortearEvento(){ const S=G.S; S.evHist=S.evHist||[]; let L=EVENTOS.filter(e=>e.cond()); if(!L.length) return; const L2=L.filter(e=>!S.evHist.includes(e.id)); if(L2.length) L=L2; const ev=pick(L); S.evHist.push(ev.id); if(S.evHist.length>5) S.evHist.shift(); const ts=G.terrsDe(S.jog); if(!ts.length) return;
  const p={tipo:'evento',id:ev.id,t:pick(ts)}; if(G.leiEvento&&G.leiEvento(p)) return; p.tit=ev.tit; p.txt=ev.txt(p); p.ops=ev.ops.map(o=>o.t); p.img=ev.img; if(G.foneEvento&&G.foneEvento(p,ev)) return; S.pend.push(p); }

/* ---------------- IA ---------------- */
function iaDia(f){
  const S=G.S,F=S.facs[f]; const ts=G.terrsDe(f);
  if(F.tipo==='policia'){ iaPolicia(f); return; }
  const folha=G.folha(f)+1;
  // equipe
  ts.forEach(i=>{ const t=S.t[i]; if(t.ocup>0) return;
    if(t.vap<G.slots(i)&&F.caixa>folha*3) t.vap++;
    if(!t.ger&&T[i].p>4000&&F.caixa>folha*6+1500){ F.caixa-=1500; t.ger=1; }
    if(t.olh<1&&F.caixa>folha*2) t.olh=1;
    const front=T[i].v.some(j=>S.t[j].d!==f);
    const alvo=3+Math.round(T[i].p/5000)+(front?4:0)+Math.floor(S.dia/12);
    if(t.sol<alvo&&F.caixa>folha*4+400){ F.caixa-=400; t.sol++; }
    if(t.vap>=G.slots(i)&&t.boca<5&&F.caixa>D.BOCA[t.boca].custo*5+folha*5&&rnd()<.3){ F.caixa-=D.BOCA[t.boca].custo*1.8; t.boca++; }
    if(t.calor>70) t.esfr=true; else if(t.calor<35) t.esfr=false;
  });
  // armas
  const sol=G.soldadosFac(f), arm=G.totalArmas(f);
  if(F.caixa>folha*6){ const top=[...D.ARMAS].reverse().find(a=>a.preco<F.caixa*.15&&a.poder>=3); if(top&&(arm<sol*1.1||rnd()<.3)) { F.caixa-=top.preco; F.ars[top.id]=(F.ars[top.id]||0)+1; } }
  if(F.caixa>20000&&(F.eq.colete||0)<sol*.5){ F.caixa-=3000; F.eq.colete++; }
  if(F.caixa>15000&&(F.eq.granada||0)<sol*.3){ F.caixa-=1500; F.eq.granada++; }
  if(F.caixa>12000&&(F.eq.radio||0)<ts.length){ F.caixa-=600; F.eq.radio++; }
  // arrego
  if(rnd()<.35){ let bmax=-1,cmax=0; ts.forEach(i=>{ const b=T[i].b; if(!G.temArrego(f,b)&&S.t[i].calor>cmax){cmax=S.t[i].calor;bmax=b;} });
    if(bmax>=0&&cmax>35){ const c=G.custoArrego(f,bmax); if(F.caixa>c*3+folha*3) G.pagarArrego(f,bmax); } }
  // rebalancear tropa: interior manda para a fronteira
  ts.forEach(i=>{ const t=S.t[i]; const front=T[i].v.some(j=>S.t[j].d!==f); if(!front&&t.sol>3){ const dest=T[i].v.find(j=>S.t[j].d===f&&T[j].v.some(k=>S.t[k].d!==f)); if(dest!=null){ const q=t.sol-3; t.sol-=q; S.t[dest].sol+=q; } } });
  // diplomacia IA entre si
  if(rnd()<.03){ const o=pick(S.facs.filter(x=>x.viva&&x.id!==f&&x.tipo!=='policia'&&x.ia)); if(o){ const r=G.rel(f,o.id); if(r==='guerra'&&rnd()<.4){ setRel(f,o.id,'tregua',12); log(F.nome+' e '+o.nome+' fecharam trégua.','diplomacia'); } else if(r==='neutro'&&rnd()<.3){ setRel(f,o.id,'guerra'); log(F.nome+' declarou guerra a '+o.nome+'.','guerra'); } } }
  // invasões
  const max=Math.min(G.maxInvasoes(f),1+Math.floor(ts.length/12));
  const difm={facil:.7,normal:1,dificil:1.3}[S.dif]||1;
  let contraJog=0; const nJ=G.terrsDe(S.jog).length; const limJog=S.rapido?(S.dia<5?0:(S.dia<20?1:2)):((S.dia<12||(nJ<4&&S.dia<45))?0:(S.dia<40||nJ<7?1:2));
  for(let k=0;k<(G.caos&&G.caos(f)?0:max);k++){
    let best=null;
    ts.forEach(i=>{ const t=S.t[i]; if(t.sol<4) return; T[i].v.forEach(j=>{ const tj=S.t[j]; if(tj.d===f||tj.fora) return; const r=G.rel(f,tj.d);
      if(r==='tregua'||r==='alianca') return; if(r==='neutro'&&rnd()<.85) return;
      const fur=G.furia&&G.furia(f);
      if(tj.d===S.jog&&!fur&&(contraJog>=limJog||rnd()<.45)) return;
      if(G.ehPolicia(tj.d)&&rnd()<((S.odioPM&&S.odioPM[f])?.35:.8)) return;
      const n=t.sol-2; const pr=G.chance(G.forcaAtaque(f,n)*difm,G.forcaDefesa(j));
      const val=pr*(1+T[j].p/20000)*(tj.d<0?1.1:1)*(G.medo?G.medo(j,f):1);
      const lim=tj.d===S.jog?(fur?.55:(S.dif==='dificil'?.65:S.dif==='facil'?.85:.76)):.62;
      if(pr>lim&&(!best||val*(fur&&tj.d===S.jog?2:1)>best.val)) best={i,j,n,val:val*(fur&&tj.d===S.jog?2:1)}; }); });
    if(!best||rnd()<.35) break;
    if(S.t[best.j].d===S.jog) contraJog++;
    const r=G.invadir(f,best.j,best.n,best.i);
    if(r&&r.ok&&r.def===S.jog){ S.ataquesSofridos=(S.ataquesSofridos||[]); S.ataquesSofridos.push(r); }
  }
}
function iaPolicia(f){
  const S=G.S,F=S.facs[f];
  if(F.reserva<40&&F.caixa>5000){ F.reserva+=2; F.caixa-=1200; }
  if(F.caixa>30000&&rnd()<.3){ F.ars.ia2=(F.ars.ia2||0)+1; F.caixa-=8500; }
}
G._ia=iaDia; G._resolverOperacao=resolverOperacao;

/* ---------------- apoio da polícia pago (esquema de invasão) ---------------- */
function polId(){ return G.S.facs.findIndex(F=>F.tipo==='policia'); }
G.precoApoio=function(pagador,i){
  const S=G.S, ti=T[i], t=S.t[i];
  const def=t.d<0?(t.def||0)*2.6:t.sol*G.poderMedio(t.d);
  let v=12000 + ti.p*1.1 + ti.r*4000 + def*350;
  const arr=pagador>=0?G.custoArrego(pagador,ti.b):0;
  v=Math.max(v, arr*4);
  if(pagador>=0){ const cx=Math.max(0,S.facs[pagador].caixa); if(cx>0) v=Math.min(v,Math.max(30000,cx*0.45)); }
  return Math.round(Math.max(v,25000)/1000)*1000;
};
// alvos que a facção A pode querer tomar e que a PM pode operar (vizinhos de A, de rivais)
G.alvosApoio=function(a){
  const S=G.S, r=[];
  S.t.forEach((t,i)=>{ if(t.d===a) return; if(G.ehPolicia(t.d)) return; const rel=G.rel(a,t.d); if(rel==='alianca'||rel==='tregua') return;
    if(!T[i].v.some(j=>S.t[j].d===a&&S.t[j].sol>0)) return; r.push(i); });
  return r.sort((x,y)=>T[y].p-T[x].p);
};
function soldadosPerto(a,i){ return T[i].v.filter(j=>G.S.t[j].d===a).reduce((s,j)=>s+G.S.t[j].sol,0); }
// a PM entra antes: enfraquece os defensores e apreende armas
function batidaDeApoio(i){
  const S=G.S,t=S.t[i]; const dono=t.d; const res={t:i,dono,perdas:{m:0,f:0,p:0},apreendidas:[]};
  if(dono<0){ const q=Math.max(1,Math.round((t.def||0)*R(.35,.55))); res.perdas.m=Math.round(q*.6); res.perdas.f=q-res.perdas.m; t.def=Math.max(0,t.def-q); res.apreendidas=armasDoBonde(i,Math.round(q*.5)); }
  else { const q=Math.max(t.sol>0?1:0,Math.round(t.sol*R(.35,.55))); dividirBaixas(dono,q,res.perdas,.3); t.sol=Math.max(0,t.sol-q); res.apreendidas=perderArmas(dono,Math.min(3,Math.round((res.perdas.m+res.perdas.p)*.7))); }
  receberApreendidas(res.apreendidas); S.stats.apreensoes+=res.apreendidas.length;
  t.ocup=Math.max(t.ocup,1); t.calor=clamp(t.calor+20,0,100);
  return res;
}
// a facção A entra logo depois; sem apoio, a invasão é normal
function invasaoApoiadora(a,i,apoio){
  const S=G.S,t=S.t[i]; const res={a,t:i,ok:false,venceu:false,antes:t.d};
  if(t.d===a) return res;
  const n=soldadosPerto(a,i); const usar=Math.max(0,n-1); if(usar<3) return res;
  const rel=G.rel(a,t.d); if(t.d>=0&&(rel==='tregua'||rel==='alianca')) return res;
  const pa=G.forcaAtaque(a,usar)*(apoio?1.25:1), pd=G.forcaDefesa(i);
  res.ok=true; res.p=G.chance(pa,pd);
  if(rnd()>=res.p){ const q=Math.round(usar*R(.15,.35)); const orig=G.origensPara(a,i).sort((x,y)=>S.t[y].sol-S.t[x].sol); let r=q; orig.forEach(j=>{const k=Math.min(r,S.t[j].sol);S.t[j].sol-=k;r-=k;}); return res; }
  res.venceu=true;
  const orig=G.origensPara(a,i).sort((x,y)=>S.t[y].sol-S.t[x].sol); let falta=usar; const mov=[];
  orig.forEach(j=>{ const k=Math.min(falta,S.t[j].sol); if(k>0){ S.t[j].sol-=k; falta-=k; mov.push(k);} });
  const baixas=Math.round(usar*R(.05,.25)); const entram=usar-baixas;
  const ant=t.d;
  if(ant>=0){ const fug=Math.max(0,t.sol-Math.round(t.sol*R(.3,.6))); const amiga=T[i].v.find(j=>S.t[j].d===ant); if(fug>0&&amiga!=null) S.t[amiga].sol+=fug; }
  t.d=a; t.sol=entram; t.olh=0; t.ger=0; if(a===S.jog){ t.vap=Math.ceil(t.vap*.7); t.boca=t.boca>2?t.boca-1:t.boca; } else { t.vap=Math.floor(t.vap/2); t.boca=Math.max(1,t.boca-1); } t.ocup=0; t.def=0; t.calor=clamp(t.calor+30,0,100);
  if(ant>=0){ if(G.rel(a,ant)!=='guerra') setRel(a,ant,'guerra'); checarMorte(ant); }
  return res;
}
function riscoEsquema(tipo,alvoDono,valor){
  // tipo: 'policia' (PM jogadora ajudou facção) ou 'faccao' (facção jogadora pagou batalhão)
  const S=G.S, J=G.jog(); S.corrup=S.corrup||{pol:0,fac:0,escandalos:0};
  S.corrup[tipo]=(S.corrup[tipo]||0)+1; const k=S.corrup[tipo];
  const out={k,corregedoria:false,perda:0};
  J.resp=Math.max(0,J.resp-(tipo==='policia'?6+2*k:3));
  if(tipo==='policia'){
    if(alvoDono>=0&&alvoDono!==J.id){ S.odioPM=S.odioPM||{}; S.odioPM[alvoDono]=(S.odioPM[alvoDono]||0)+1; }
    const p=Math.min(.6,.06+.07*(k-1))*G.mod('risco',G.S.jog);
    if(rnd()<p){ out.corregedoria=true; out.perda=Math.round(Math.min(J.caixa*.25, valor*.8)); J.caixa-=out.perda; S.corrup.escandalos++; J.pacoteCorte=(J.pacoteCorte||0)+1;
      J.esquema={};
      log('ESCÂNDALO: a Corregedoria descobriu que a PM recebeu dinheiro para ajudar uma facção numa invasão. Você devolveu R$ '+fmt(out.perda)+' e o próximo pacote do Estado vem cortado.','corregedoria',{img:'bope'}); }
  } else {
    const p=Math.min(.5,.05+.07*(k-1));
    if(rnd()<p){ out.traicao=true;
      log('Vazou: o jornal conta que você pagou o batalhão para ajudar na invasão. A polícia vai ficar de olho em você.','corregedoria',{img:'bope'});
      G.terrsDe(J.id).forEach(i=>{ S.t[i].calor=clamp(S.t[i].calor+15,0,100); }); }
  }
  return out;
}
// PM jogadora aceita oferta de facção OU proposta feita por ela; facção jogadora paga o batalhão
G.executarApoio=function(op){
  // op: {pagador, alvo, preco, quem:'policia'|'faccao'}
  const S=G.S, P=S.facs[op.pagador], i=op.alvo;
  if(!P||P.caixa<op.preco) return {ok:false,msg:'A facção não tem esse dinheiro.'};
  if(S.t[i].d===op.pagador) return {ok:false,msg:'Essa comunidade já é deles.'};
  P.caixa-=op.preco; const pol=S.facs[polId()]; pol.caixa+=op.preco;
  if(op.quem==='faccao'){ /* facção pagou, PM recebe (se PM for IA, ok) */ }
  const alvoDono=S.t[i].d;
  const bat=batidaDeApoio(i);
  const inv=invasaoApoiadora(op.pagador,i,true);
  const risco=riscoEsquema(op.quem,alvoDono,op.preco);
  const nomeP=P.nome, alvoNome=T[i].n, donoNome=alvoDono<0?'o bonde local':S.facs[alvoDono].nome;
  const txt='ESQUEMA: '+nomeP+' pagou R$ '+fmt(op.preco)+' para a PM enfraquecer '+alvoNome+' ('+donoNome+'). A PM entrou antes: '+pln(bat.perdas.m,'morto','mortos')+', '+pln(bat.perdas.p,'preso','presos')+''+(bat.apreendidas.length?', apreensão: '+G.textoArmas(bat.apreendidas):'')+'. '+(inv.ok?(inv.venceu?nomeP+' invadiu logo depois e tomou '+alvoNome+'.':nomeP+' tentou invadir depois e não conseguiu.'):nomeP+' não tinha tropa perto para invadir.');
  log(txt,'esquema',{t:i,img:'dinheiro'});
  salvar();
  return {ok:true,bat,inv,risco,preco:op.preco,alvoDono};
};
// oferta de uma facção IA para a PM jogadora
function gerarOfertaApoio(){
  const S=G.S, J=G.jog(); if(J.tipo!=='policia'||S.dia<3) return;
  if(S.pend.some(p=>p.tipo==='ofertaApoio')) return;
  if(G.foneTem&&G.foneTem('apoio')) return;
  if(S.ultOfertaApoio&&S.dia-S.ultOfertaApoio<4) return;
  if(rnd()>.22) return;
  const facs=S.facs.filter(F=>F.ia&&F.viva&&F.tipo!=='policia'&&!J.esquema[F.id]);
  const cands=[];
  facs.forEach(F=>{ G.alvosApoio(F.id).filter(i=>soldadosPerto(F.id,i)>=5).forEach(i=>{ const dono=S.t[i].d; if(dono===S.jog) return; const preco=G.precoApoio(F.id,i); if(F.caixa>=preco*1.3) cands.push({a:F.id,i,preco,peso:T[i].p*(G.rel(F.id,dono)==='guerra'?1.5:1)}); }); });
  if(!cands.length) return;
  cands.sort((x,y)=>y.peso-x.peso); const c=cands[Math.floor(rnd()*Math.min(3,cands.length))];
  const dono=S.t[c.i].d;
  S.ultOfertaApoio=S.dia; const of={tipo:'ofertaApoio',pagador:c.a,alvo:c.i,preco:c.preco}; if(!(G.foneApoio&&G.foneApoio(of))) S.pend.push(of);
}
G.recusarOfertaApoio=function(){ const S=G.S; const k=S.pend.findIndex(p=>p.tipo==='ofertaApoio'); if(k<0) return; const p=S.pend.splice(k,1)[0]; log('Você recusou a proposta de '+S.facs[p.pagador].nome+': '+R2(p.preco)+' para ajudar a tomar '+T[p.alvo].n+'.','esquema',{t:p.alvo}); salvar(); };
function R2(v){ return 'R$ '+fmt(v); }
// proposta da PM jogadora: escolhe facção, alvo e preço
G.chanceAceiteApoio=function(a,i,preco){
  const S=G.S, F=S.facs[a]; const sug=G.precoApoio(a,i);
  let p=.25 + .6*(sug/Math.max(1,preco)) - .25;
  const dono=S.t[i].d; if(G.rel(a,dono)==='guerra') p+=.15;
  if(F.caixa<preco) return 0;
  const n=soldadosPerto(a,i); if(n<4) p-=.25;
  return clamp(p,.03,.9);
};
G.proporApoioPM=function(a,i,preco){
  const S=G.S; const p=G.chanceAceiteApoio(a,i,preco);
  if(rnd()<p){ const r=G.executarApoio({pagador:a,alvo:i,preco,quem:'policia'}); r.aceito=true; return r; }
  log(S.facs[a].nome+' recusou pagar R$ '+fmt(preco)+' para a PM ajudar na invasão de '+T[i].n+'.','esquema',{t:i});
  salvar(); return {ok:true,aceito:false,p};
};
// facção jogadora paga o batalhão da área para apoiar a invasão
G.chanceApoioBatalhao=function(i,preco){
  const S=G.S, J=G.jog(); const sug=G.precoApoio(J.id,i);
  if(J.caixa<preco) return 0;
  let p=.05+.62*(preco/Math.max(1,sug));
  const k=(S.corrup&&S.corrup.fac)||0; p-=k*.03;
  return clamp(p,.03,.85);
};
G.pagarApoioBatalhao=function(i,preco){
  const S=G.S, J=G.jog();
  if(J.caixa<preco) return {ok:false,msg:'Sem dinheiro.'};
  const p=G.chanceApoioBatalhao(i,preco);
  if(S.t[i].d===J.id) return {ok:false,msg:'Essa comunidade já é sua.'};
  if(G.ehPolicia(S.t[i].d)) return {ok:false,msg:'Essa comunidade é da própria polícia.'};
  J.caixa-=preco;
  if(rnd()>=p){ const volta=Math.round(preco*.5); J.caixa+=volta; log('O '+BAT[T[i].b].n+' não quis se meter. Devolveram R$ '+fmt(volta)+' dos R$ '+fmt(preco)+'.','esquema',{t:i}); salvar(); return {ok:true,aceito:false}; }
  const pol=S.facs[polId()]; pol.caixa+=preco-Math.round(preco*.5);
  const alvoDono=S.t[i].d;
  const bat=batidaDeApoio(i);
  S.apoioJog={i,dia:S.dia};
  const risco=riscoEsquema('faccao',alvoDono,preco);
  log('ESQUEMA: você pagou R$ '+fmt(preco)+' ao '+BAT[T[i].b].n+' para enfraquecer '+T[i].n+'. A polícia entrou antes: '+pln(bat.perdas.m,'morto','mortos')+', '+pln(bat.perdas.p,'preso','presos')+''+(bat.apreendidas.length?', apreensão: '+G.textoArmas(bat.apreendidas):'')+'. Agora é sua vez de invadir.','esquema',{t:i,img:'dinheiro'});
  salvar();
  return {ok:true,aceito:true,bat,risco};
};
// bônus de ataque se o jogador pagou apoio hoje para esse alvo
G.temApoioJog=i=>{ const a=G.S.apoioJog; return !!a&&a.i===i&&G.S.dia-a.dia<=1; };

/* ---------------- pacote do Estado ---------------- */
function pacoteEstado(){
  const S=G.S; if(S.dia%30!==0||S.dia===0) return;
  const pol=S.facs.find(F=>F.tipo==='policia'); if(!pol) return;
  S.pacoteBase=S.pacoteBase||{apr:S.aprTotal||0,upp:G.terrsDe(pol.id).length};
  const apr=(S.aprTotal||0)-S.pacoteBase.apr;
  const upp=G.terrsDe(pol.id).length; const uppNovas=upp-S.pacoteBase.upp;
  S.corrup=S.corrup||{pol:0,fac:0,escandalos:0};
  const corte=pol.pacoteCorte||0;
  let score=Math.min(30,apr*1.2)+Math.min(20,upp*2+uppNovas*3)-corte*14;
  const cortado=corte>0;
  pol.pacoteCorte=0;
  score=clamp(score,0,50);
  const itens=[];
  const add=(tipo,id,q)=>{ if(q>0) itens.push({tipo,id,q}); };
  add('arma','p40',2+Math.round(score/10));
  add('arma','ia2',1+Math.round(score/16));
  if(score>=25) add('arma','fal',1);
  add('eq','colete',2+Math.round(score/12));
  if(score>=22&&(pol.eq.caveirao||0)<2) add('eq','caveirao',1);
  if(score>=38&&(pol.eq.helicoptero||0)<1) add('eq','helicoptero',1);
  itens.forEach(it=>{ if(it.tipo==='eq') pol.eq[it.id]=(pol.eq[it.id]||0)+it.q; else pol.ars[it.id]=(pol.ars[it.id]||0)+it.q; });
  S.pacoteBase={apr:S.aprTotal||0,upp};
  const nome=it=>it.tipo==='eq'?(D.EQUIP.find(e=>e.id===it.id)||{nome:it.id}).nome:G.infoArma(it.id).nome;
  const lista=itens.map(it=>it.q+' '+nome(it)).join(', ');
  G.emit('pacote',{pol:pol.id,score,cortado});
  log('PACOTE DO ESTADO: o governo mandou para a PM '+lista+'.'+(cortado?' O pacote veio cortado por causa das denúncias de corrupção.':''),'pacote',{img:'caveirao'});
  if(pol.id===S.jog) S.pend.push({tipo:'pacote',itens:itens.map(it=>({nome:nome(it),q:it.q,img:it.tipo==='eq'?(D.EQUIP.find(e=>e.id===it.id)||{}).img:G.infoArma(it.id).img})),cortado,score:Math.round(score)});
}

function normalizar(S){ S.facs.forEach(F=>{ if(!F.apr) F.apr={}; }); if(S.aprTotal==null) S.aprTotal=0; if(!S.corrup) S.corrup={pol:0,fac:0,escandalos:0}; if(!S.odioPM) S.odioPM={}; G.emit('normalizar',S); }
/* ---------------- salvar ---------------- */
function salvar(){ try{ localStorage.setItem(CHAVE,JSON.stringify(G.S)); }catch(e){} }
G.salvar=salvar;
G.carregar=function(){ try{ const s=JSON.parse(localStorage.getItem(CHAVE)||'null'); if(s&&s.v===2&&s.t&&s.t.length===T.length){ G.S=s; normalizar(s); return true; } }catch(e){} return false; };
G.apagar=function(){ try{ localStorage.removeItem(CHAVE); }catch(e){} G.S=null; };
G.temSave=function(){ try{ return !!localStorage.getItem(CHAVE); }catch(e){ return false; } };
G._EVENTOS=EVENTOS;
G._x={log,R,RI,pick,clamp,setRel,salvar,perderArmas,dividirBaixas,addPresos,receberApreendidas,checarMorte,fmt,pln,gastar,polId,armaPorId,rnd:()=>rnd()};
window.G=G;
})();
