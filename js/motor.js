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
G.armasDe=f=>G.S.facs[f].tipo==='policia'?D.ARMAS_POL:D.ARMAS;
function armaPorId(f,id){ return G.armasDe(f).find(a=>a.id===id); }
function log(txt,tipo,extra){ const S=G.S; S.jornal.push(Object.assign({dia:S.dia,txt,tipo:tipo||'info'},extra||{})); if(S.jornal.length>400) S.jornal.splice(0,S.jornal.length-400); }
G.log=log;
G.slots=function(i){ const t=G.S.t[i]; return Math.min(D.BOCA[t.boca-1].slots, Math.max(2,Math.ceil(T[i].p/900))); };
G.soldadosFac=function(f){ let s=0; G.S.t.forEach(t=>{if(t.d===f)s+=t.sol;}); if(G.S.facs[f].tipo==='policia') s+=G.S.facs[f].reserva||0; return s; };
G.poderMedio=function(f){
  const F=G.S.facs[f]; const n=G.soldadosFac(f); if(n<=0) return 1;
  const lista=[]; G.armasDe(f).forEach(a=>{ const q=F.ars[a.id]||0; for(let k=0;k<q&&lista.length<n+50;k++) lista.push(a.poder); });
  lista.sort((a,b)=>b-a); let s=0; for(let k=0;k<n;k++) s+= k<lista.length?lista[k]:1;
  return s/n;
};
G.totalArmas=f=>{const F=G.S.facs[f];return G.armasDe(f).reduce((a,x)=>a+(F.ars[x.id]||0),0);};
G.forcaDefesa=function(i){
  const S=G.S,t=S.t[i];
  if(t.d<0) return (t.def||0)*2.6*1.25 + 2;
  const F=S.facs[t.d]; let p=t.sol*G.poderMedio(t.d)*1.25 + t.olh*0.5 + (t.ger?1:0);
  if(F.central&&F.central.braco) p*=1.1;
  if(F.tipo==='policia') p*=1.1;
  if(t.casa) p*=1.8;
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
  v*=(t.ger?1.2:1)*(t.esfr?0.45:1)*(t.baile?1.8:1);
  if(!semAleatorio) v*=R(.85,1.15);
  return Math.round(v);
};
G.folhaTerr=function(i){ const t=G.S.t[i]; if(t.d<0) return 0; const F=G.S.facs[t.d];
  if(F.tipo==='policia') return t.sol*15;
  return t.ger*D.EQUIPE.gerente.sal + t.vap*D.EQUIPE.vapor.sal + t.sol*D.EQUIPE.soldado.sal + t.olh*D.EQUIPE.olheiro.sal; };
G.folha=function(f){ const F=G.S.facs[f]; let s=0; G.S.t.forEach((t,i)=>{if(t.d===f)s+=G.folhaTerr(i);});
  if(F.tipo==='policia') s+=(F.reserva||0)*15;
  for(const k in D.CENTRAL) if(F.central[k]) s+=D.CENTRAL[k].sal;
  if(F.central.contador) s*=0.9; return Math.round(s); };
G.verbaPolicia=f=>3000+260*G.terrsDe(f).length;
G.custoArrego=function(f,b){ let s=2000; G.S.t.forEach((t,i)=>{ if(t.d===f&&T[i].b===b) s+=T[i].p*0.08+t.calor*20; });
  if(G.S.facs[f].tipo==='milicia') s*=0.5; return Math.round(s/100)*100; };
G.temArrego=(f,b)=>((G.S.arrego[f]||{})[b]||0)>0;
G.popDe=f=>{let s=0;G.S.t.forEach((t,i)=>{if(t.d===f)s+=T[i].p;});return s;};
G.patente=function(f){ const F=G.S.facs[f]; const sh=G.popDe(f)/POP_TOTAL; const L=F.tipo==='policia'?D.PATENTES_POL:D.PATENTES; let p=L[0]; L.forEach(x=>{if(sh>=x.min)p=x;}); return p.nome; };
G.share=f=>G.popDe(f)/POP_TOTAL;

/* ---------------- novo jogo ---------------- */
G.novo=function(op){
  // op: {modo:'zero'|'faccao', tipoZero:'trafico'|'milicia', fac:id, inicio:i, nome, chefe, foto, dif}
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
  } else {
    S.jog=op.fac; const F=S.facs[op.fac]; F.ia=false;
    log('Você está no comando: '+F.nome+'. '+G.terrsDe(F.id).length+' comunidades.','inicio');
  }
  S.facs.forEach(F=>{ if(F.tipo==='policia'){ F.reserva=F.ia?60:40; F.ars.p40=(F.ars.p40||0)+60; F.ars.ia2=(F.ars.ia2||0)+40; F.eq.caveirao=F.ia?2:1; } });
  log('Comunidades no mapa: '+T.length+'. Faça dinheiro, monte a tropa e cresça sem chamar atenção.','inicio');
  if(!op.preview) salvar(); return S;
};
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
function gastar(f,v){ const F=G.S.facs[f]; if(F.caixa<v) return false; F.caixa-=v; return true; }
G.contratar=function(i,papel,q){
  const S=G.S,t=S.t[i]; const f=t.d; q=q||1; if(f<0||t.ocup>0) return {ok:false,msg:'Comunidade ocupada pela polícia.'};
  const F=S.facs[f];
  if(papel==='gerente'){ if(t.ger) return {ok:false,msg:'Já tem gerente.'}; if(!gastar(f,D.CONTRATO.gerente)) return {ok:false,msg:'Sem dinheiro.'}; t.ger=1; return {ok:true}; }
  if(papel==='vapor'){ const liv=G.slots(i)-t.vap; if(liv<=0) return {ok:false,msg:'A boca está cheia. Melhore a boca.'}; t.vap+=Math.min(q,liv); return {ok:true}; }
  if(papel==='olheiro'){ if(t.olh>=Math.max(2,Math.ceil(T[i].p/3000))) return {ok:false,msg:'Já tem olheiro suficiente aqui.'}; t.olh+=1; return {ok:true}; }
  if(papel==='soldado'){ const c=(F.tipo==='policia'?600:D.CONTRATO.soldado)*q; if(!gastar(f,c)) return {ok:false,msg:'Sem dinheiro.'}; if(F.tipo==='policia') F.reserva+=q; else t.sol+=q; return {ok:true}; }
  return {ok:false};
};
G.formar=function(f,q){ const F=G.S.facs[f]; if(F.tipo!=='policia') return {ok:false}; if(!gastar(f,600*q)) return {ok:false,msg:'Sem verba.'}; F.reserva+=q; return {ok:true}; };
G.demitir=function(i,papel){ const t=G.S.t[i]; if(papel==='gerente'&&t.ger) t.ger=0; else if(papel==='vapor'&&t.vap>0) t.vap--; else if(papel==='olheiro'&&t.olh>0) t.olh--; else if(papel==='soldado'&&t.sol>0) t.sol--; return {ok:true}; };
G.melhorarBoca=function(i){ const t=G.S.t[i]; if(t.boca>=5) return {ok:false,msg:'Boca no nível máximo.'}; const c=D.BOCA[t.boca].custo; if(!gastar(t.d,c)) return {ok:false,msg:'Sem dinheiro.'}; t.boca++; return {ok:true}; };
G.esfriar=function(i){ const t=G.S.t[i]; t.esfr=!t.esfr; return {ok:true}; };
G.comprar=function(f,id,q){ q=q||1; const F=G.S.facs[f]; const a=armaPorId(f,id); const e=D.EQUIP.find(x=>x.id===id);
  const it=a||e; if(!it) return {ok:false}; const c=it.preco*q; if(!gastar(f,c)) return {ok:false,msg:'Sem dinheiro.'};
  if(a) F.ars[id]=(F.ars[id]||0)+q; else F.eq[id]=(F.eq[id]||0)+q; return {ok:true}; };
G.vender=function(f,id){ const F=G.S.facs[f]; const a=armaPorId(f,id); if(!a||!(F.ars[id]>0)) return {ok:false}; F.ars[id]--; F.caixa+=Math.round(a.preco*.5); return {ok:true}; };
G.central=function(f,k){ const F=G.S.facs[f]; F.central[k]=!F.central[k]; return {ok:true}; };
G.mover=function(a,b,n){ const S=G.S; if(S.t[a].d!==S.t[b].d) return {ok:false}; n=Math.min(n,S.t[a].sol); S.t[a].sol-=n; S.t[b].sol+=n; return {ok:true}; };
G.pagarArrego=function(f,b){ const c=G.custoArrego(f,b); if(!gastar(f,c)) return {ok:false,msg:'Sem dinheiro.'}; G.S.arrego[f]=G.S.arrego[f]||{}; G.S.arrego[f][b]=7; return {ok:true,custo:c}; };
G.podeAtacar=function(f,i){
  const S=G.S,t=S.t[i]; if(t.d===f) return false;
  const r=G.rel(f,t.d); if(r==='tregua'||r==='alianca') return false;
  if(S.facs[f].tipo==='policia') return t.d!==f && !(t.d>=0&&S.facs[f].esquema[t.d]);
  return T[i].v.some(j=>S.t[j].d===f&&S.t[j].sol>0);
};
G.origensPara=function(f,i){ return T[i].v.filter(j=>G.S.t[j].d===f&&G.S.t[j].sol>0); };

/* invasão / operação */
G.previsao=function(f,i,n){ const a=G.forcaAtaque(f,n), d=G.forcaDefesa(i); return {a,d,p:G.chance(a,d)}; };
G.invadir=function(f,i,n,origem){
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
  const defDono=t.d; const r=G.rel(f,defDono);
  if(defDono>=0&&r!=='guerra'){ setRel(f,defDono,'guerra'); log(F.nome+' rompeu com '+S.facs[defDono].nome+'. Agora é guerra.','guerra'); }
  F.invHoje++;
  const ataque=G.forcaAtaque(f,n)*R(.85,1.15), defesa=G.forcaDefesa(i)*R(.85,1.15);
  const p=G.chance(G.forcaAtaque(f,n),G.forcaDefesa(i));
  if((F.eq.granada||0)>=Math.ceil(n/5)) F.eq.granada-=Math.ceil(n/5);
  const venceu=rnd()<G.chance(ataque,defesa);
  const res={ok:true,venceu,p,alvo:i,atac:f,def:defDono,n,perdasA:{m:0,f:0,p:0},perdasD:{m:0,f:0,p:0},armasPegas:0,dinheiro:0};
  const defSol=defDono<0?t.def:t.sol;
  // baixas
  const razao=defesa/(ataque+defesa);
  let baixaA=venceu?Math.round(n*R(.05,.3)*razao*1.6):Math.round(n*R(.35,.7));
  baixaA=Math.min(n,baixaA);
  let baixaD=venceu?defSol:Math.round(defSol*R(.1,.3));
  dividirBaixas(f,baixaA,res.perdasA, F.tipo==='policia'?0:0);
  if(defDono>=0) dividirBaixas(defDono,baixaD,res.perdasD, F.tipo==='policia'?.35:0); else { res.perdasD.m=Math.round(baixaD*.6); res.perdasD.f=baixaD-res.perdasD.m; }
  S.stats.mortos+=res.perdasA.m+res.perdasD.m;
  const sobrev=n-baixaA;
  if(venceu){
    // armas tomadas
    if(defDono>=0){ const perdeu=perderArmas(defDono,res.perdasD.m+res.perdasD.p); const pegas=Math.round(perdeu.length*(F.tipo==='policia'?1:.4));
      perdeu.slice(0,pegas).forEach(id=>{ if(F.tipo==='policia'){ res.dinheiro+=(armaPorId(defDono,id)||{poder:2}).poder>=6?2000:500; S.stats.apreensoes++; } else { if(armaPorId(f,id)) F.ars[id]=(F.ars[id]||0)+1; } });
      res.armasPegas=pegas;
      if(F.tipo==='policia'){ const din=Math.round(G.receitaTerr(i,true)*2); res.dinheiro+=0; S.facs[defDono].caixa=Math.max(0,S.facs[defDono].caixa-din); res.apreensaoDin=din; }
      else { const din=Math.round(Math.min(S.facs[defDono].caixa*.08, 15000)); S.facs[defDono].caixa-=din; res.dinheiro=din; }
      F.caixa+=res.dinheiro;
    }
    if(F.tipo==='policia'){
      res.policia=true; res.podeOcupar=sobrev>=6;
      t.sol=0; t.olh=0; const presosV=Math.round(t.vap*.6); t.vap-=presosV; res.perdasD.p+=presosV; if(t.ger&&rnd()<.5){t.ger=0;res.gerentePreso=true;}
      if(defDono>=0) addPresos(defDono,presosV+(res.gerentePreso?1:0));
      t.ocup=RI(3,6); t.calor=5;
      res.sobrev=sobrev; G.S.ultimaOp={i,f,sobrev};
      F.reserva+=sobrev; // volta pra base; pode ocupar depois
      if(F.ia&&res.podeOcupar&&T[i].p>5000&&G.terrsDe(f).length<14&&rnd()<.3) G.ocupar(i,f,Math.min(sobrev,10+Math.round(T[i].p/4000)));
    } else {
      t.d=f; t.sol=sobrev; t.olh=0; t.ger=0; t.vap=Math.floor(t.vap/2); t.boca=Math.max(1,t.boca-1); t.esfr=false; t.ocup=0; t.def=0;
      if(defDono>=0&&S.facs[defDono].tipo==='policia'){ t.calor=90; } else t.calor=clamp(t.calor+25,0,100);
      // quem fugiu vai pra vizinha amiga
      if(defDono>=0){ const fug=defSol-baixaD; const amiga=T[i].v.find(j=>S.t[j].d===defDono); if(fug>0&&amiga!=null) S.t[amiga].sol+=fug; }
    }
    F.resp+=2+Math.round(T[i].p/4000);
    if(defDono>=0){ S.facs[defDono].resp=Math.max(0,S.facs[defDono].resp-2); checarMorte(defDono); }
  } else {
    if(F.tipo==='policia') F.reserva+=sobrev; else { fontes.forEach(([j,q])=>{ const vol=Math.round(sobrev*q/n); S.t[j].sol+=vol; }); }
    if(defDono<0) t.def=Math.max(0,t.def-baixaD); else t.sol=Math.max(0,t.sol-baixaD);
    t.calor=clamp(t.calor+15,0,100);
    F.resp=Math.max(0,F.resp-1);
  }
  perderArmas(f,res.perdasA.m+res.perdasA.p);
  if(f===S.jog||defDono===S.jog){ S.stats.inv++; if(venceu&&f===S.jog) S.stats.vit++; }
  const nomeA=F.nome, nomeD=defDono<0?'o bonde local':S.facs[defDono].nome;
  if(F.tipo==='policia') log((venceu?'Operação em ':'Operação fracassa em ')+ti.n+'. '+(venceu?(res.perdasD.m+' mortos, '+res.perdasD.p+' presos, '+res.armasPegas+' armas apreendidas.'):('A '+nomeD+' segurou o morro. '+res.perdasA.m+' policiais baleados.')),'operacao',{t:i,f,venceu,img:'caveirao'});
  else log(venceu?(nomeA+' tomou '+ti.n+' (antes: '+nomeD+'). Mortos: '+res.perdasA.m+' x '+res.perdasD.m+'.'):(nomeA+' tentou invadir '+ti.n+' e voltou. Quem segurou: '+nomeD+'. Mortos: '+res.perdasA.m+' x '+res.perdasD.m+'.'),'invasao',{t:i,f,d:defDono,venceu,img:'barricada'});
  return res;
};
G.ocupar=function(i,f,n){ const S=G.S,t=S.t[i],F=S.facs[f]; n=Math.min(n,F.reserva); if(n<4) return {ok:false,msg:'Precisa de ao menos 4 policiais.'};
  const ant=t.d; F.reserva-=n; t.d=f; t.sol=n; t.vap=0; t.olh=0; t.ger=0; t.ocup=0; t.calor=0; t.boca=1;
  log('Polícia instala base de ocupação (UPP) em '+T[i].n+'.','upp',{t:i,f,img:'bope'}); F.resp+=3; if(ant>=0) checarMorte(ant); return {ok:true}; };
function dividirBaixas(f,q,obj,fPreso){
  if(q<=0) return; const F=G.S.facs[f]; const sold=Math.max(1,G.soldadosFac(f)); const cob=Math.min(1,(F.eq.colete||0)/sold);
  const pm=(0.55-0.3*cob)*(1-fPreso); obj.m=Math.round(q*pm); obj.p=Math.round(q*fPreso); obj.f=Math.max(0,q-obj.m-obj.p);
  if(obj.p>0) addPresos(f,obj.p);
  if(obj.f>0){ G.S.feridos.push({f,q:obj.f,dias:3}); }
  if((F.eq.colete||0)>0) F.eq.colete=Math.max(0,F.eq.colete-Math.round(obj.m*cob));
}
function addPresos(f,q){ if(q<=0||f<0) return; const F=G.S.facs[f]; G.S.presos.push({f,q,dias:F.central.advogado?5:10}); G.S.stats.presos+=q; }
function perderArmas(f,q){ const F=G.S.facs[f]; const fora=[]; if(q<=0) return fora;
  const tot=G.totalArmas(f); for(let k=0;k<q&&k<tot;k++){ const L=G.armasDe(f).filter(a=>(F.ars[a.id]||0)>0); if(!L.length) break;
    // perde preferencialmente as melhores (quem está na linha de frente)
    L.sort((a,b)=>b.poder-a.poder); const a=rnd()<.6?L[0]:pick(L); F.ars[a.id]--; fora.push(a.id); }
  return fora; }
function checarMorte(f){ const F=G.S.facs[f]; if(F.viva&&G.terrsDe(f).length===0&&!(F.tipo==='policia')){ F.viva=false; log(F.nome+' perdeu sua última comunidade e saiu do mapa.','queda',{f}); } }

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
  p=clamp(p,.05,.9);
  const aceito=rnd()<p;
  if(aceito){ setRel(f,o,tipo,tipo==='tregua'?12:0); log(O.nome+' aceitou '+(tipo==='tregua'?'uma trégua':'fechar aliança')+' com '+F.nome+'.','diplomacia');
    if(tipo==='alianca'&&po>pf){ G.S.facs[f].tributo=o; } }
  else log(O.nome+' recusou a proposta de '+F.nome+'.','diplomacia');
  return {ok:true,aceito,p};
};
G.chanceProposta=function(f,o,tipo,presente){ const pf=G.poderFac(f)+1,po=G.poderFac(o)+1; const r=G.rel(f,o); presente=presente||0; const F=G.S.facs[f];
  let p= tipo==='tregua'? .25+.4*(pf/(pf+po))+presente/40000-(r==='guerra'?.1:0) : .15+.5*(pf/(pf+po))+presente/60000+F.resp/400; return clamp(p,.05,.9); };
// polícia: aceitar esquema
G.aceitarEsquema=function(pol,f,on){ const P=G.S.facs[pol]; if(on){ P.esquema[f]=P.ofertas[f]||3000; log('Você aceitou o arrego de '+G.S.facs[f].nome+'.','esquema'); } else delete P.esquema[f]; return {ok:true}; };

/* ---------------- passar o dia ---------------- */
G.passarDia=function(){
  const S=G.S; if(S.fim) return;
  const antes=S.facs.map(F=>F.caixa);
  S.facs.forEach(F=>F.invHoje=0);
  // IA age
  S.facs.forEach(F=>{ if(F.ia&&F.viva) iaDia(F.id); });
  // economia
  S.facs.forEach(F=>{ if(!F.viva) return; let rec=0;
    S.t.forEach((t,i)=>{ if(t.d===F.id){ rec+=G.receitaTerr(i); } });
    if(F.tipo==='policia'){ rec+=G.verbaPolicia(F.id); for(const k in F.esquema){ if(S.facs[k]&&S.facs[k].viva) rec+=F.esquema[k]; } }
    if(F.tributo!=null&&G.rel(F.id,F.tributo)==='alianca'){ const tr=Math.round(rec*.1); rec-=tr; S.facs[F.tributo].caixa+=tr; }
    const folha=G.folha(F.id); F.caixa+=rec-folha; F.ultRec=rec; F.ultFolha=folha;
    if(F.caixa<0){ // sem dinheiro: tropa abandona
      const perdas=Math.max(1,Math.round(G.soldadosFac(F.id)*.08)); let r=perdas; S.t.forEach(t=>{ if(t.d===F.id&&r>0&&t.sol>0){const q=Math.min(r,Math.ceil(t.sol*.1));t.sol-=q;r-=q;} });
      if(F.id===S.jog) log('Faltou dinheiro pra folha. '+perdas+' soldados largaram a tropa.','alerta');
      F.caixa=Math.max(F.caixa,-5000);
    }
  });
  // calor
  S.t.forEach((t,i)=>{ if(t.d<0){ if(S.dia%5===0) t.def=Math.min(t.def+1,3+Math.round(T[i].p/1800)); t.calor=Math.max(0,t.calor-4); return; }
    const F=S.facs[t.d]; if(F.tipo==='policia'){ t.calor=0; return; }
    const ativos=Math.min(t.vap,G.slots(i)); let up=ativos*.55*(t.esfr?.3:1)*(F.tipo==='milicia'?.5:1)*(t.baile?2:1);
    let down=3+(t.esfr?6:0)+(G.temArrego(t.d,T[i].b)?5:0);
    t.calor=clamp(t.calor+up-down,0,100); if(t.ocup>0) t.ocup--; t.baile=false; });
  // polícia
  operacoesPoliciais();
  // presos e feridos
  S.presos.forEach(p=>p.dias--); S.presos.filter(p=>p.dias<=0).forEach(p=>{ const F=S.facs[p.f]; if(!F.viva) return; const ts=G.terrsDe(p.f); if(ts.length){ S.t[pick(ts)].sol+=p.q; if(p.f===S.jog) log(p.q+' dos seus saíram da cadeia e voltaram pra tropa.','presos'); } });
  S.presos=S.presos.filter(p=>p.dias>0);
  S.feridos.forEach(p=>p.dias--); S.feridos.filter(p=>p.dias<=0).forEach(p=>{ const F=S.facs[p.f]; if(F.tipo==='policia'){F.reserva+=p.q;return;} const ts=G.terrsDe(p.f); if(ts.length) S.t[pick(ts)].sol+=p.q; });
  S.feridos=S.feridos.filter(p=>p.dias>0);
  // arrego vence
  for(const f in S.arrego){ for(const b in S.arrego[f]){ S.arrego[f][b]--; if(S.arrego[f][b]<=0){ delete S.arrego[f][b]; if(+f===S.jog) log('O arrego com o '+BAT[b].n+' ('+BAT[b].a+') venceu.','arrego'); } } }
  // tréguas expiram
  for(const k in S.rel){ const r=S.rel[k]; if(r.e==='tregua'&&r.dias>0){ r.dias--; if(r.dias<=0){ r.e='neutro'; const [a,b]=k.split('-').map(Number); if(a===S.jog||b===S.jog) log('Acabou a trégua com '+S.facs[a===S.jog?b:a].nome+'.','diplomacia'); } } }
  // polícia jogadora: corregedoria
  const J=S.facs[S.jog];
  if(J.tipo==='policia'){ const n=Object.keys(J.esquema).length; if(n&&rnd()<.025*n){ const perda=Math.round(J.caixa*.4); J.caixa-=perda; J.esquema={}; J.resp=Math.max(0,J.resp-20); log('Corregedoria abriu investigação sobre o arrego. Você perdeu R$ '+fmt(perda)+' e cortou todos os esquemas.','corregedoria',{img:'bope'}); } 
    S.facs.forEach(F=>{ if(F.tipo!=='policia'&&F.viva&&F.ia&&!J.esquema[F.id]&&rnd()<.15){ J.ofertas[F.id]=Math.round((800+G.terrsDe(F.id).length*110)/100)*100; } }); }
  // eventos do jogador
  if(J.viva&&S.dia>1&&rnd()<.42) sortearEvento();
  // fim de jogo
  const minhas=G.terrsDe(S.jog).length;
  if(minhas===0&&!(J.tipo==='policia'&&J.reserva>0)){ S.fim='derrota'; log('Você perdeu tudo. A cidade tem novos donos.','fim'); }
  else if(!S.venceu&&G.share(S.jog)>=D.VITORIA){ S.venceu=true; S.vitoriaNova=true; log('Você virou '+G.patente(S.jog)+'. A cidade é sua.','vitoria'); }
  S.dia++;
  S.facs.forEach((F,k)=>F.saldoDia=F.caixa-antes[k]);
  salvar();
};
function operacoesPoliciais(){
  const S=G.S; const pol=S.facs.find(F=>F.tipo==='policia'); if(!pol) return; if(!pol.ia) return;
  const difm={facil:.6,normal:1,dificil:1.35}[S.dif]||1;
  for(let b=0;b<BAT.length;b++){
    let cand=-1,best=0;
    S.t.forEach((t,i)=>{ if(T[i].b!==b||t.d<0||t.ocup>0||G.ehPolicia(t.d)) return; if(t.calor>best){best=t.calor;cand=i;} });
    if(cand<0||best<20) continue;
    const t=S.t[cand]; let p=(best/100)*.28*difm;
    if(G.temArrego(t.d,b)) p*=.15;
    if(t.d===S.jog&&S.dia<=4) p*=.3;
    if(rnd()>=p) continue;
    const bope=best>80&&rnd()<.5;
    const n=Math.min(70,10+Math.round(T[cand].p/5000)+Math.floor(S.dia/6))*(bope?1.4:1)|0;
    if(t.d===S.jog){
      const temRadio=(S.facs[S.jog].eq.radio||0)>0;
      if(t.olh>0&&(temRadio||rnd()<.35)){ S.pend.push({tipo:'operacao',t:cand,b,n,bope,custo:Math.round((3000+T[cand].p*.3+t.calor*120)/100)*100}); continue; }
      log('Sem aviso: o '+BAT[b].n+' entrou em '+T[cand].n+' de surpresa.','alerta',{t:cand});
      resolverOperacao(cand,b,n,bope,'surpresa');
    } else resolverOperacao(cand,b,n,bope,'ia');
  }
}
function resolverOperacao(i,b,n,bope,modo){
  const S=G.S,t=S.t[i],f=t.d,F=S.facs[f]; const pol=S.facs.find(x=>x.tipo==='policia');
  const apm=n*5.2*(T[i].p>8000?1.25:1)*(bope?1.5:1)*R(.85,1.15);
  let def=G.forcaDefesa(i)*R(.85,1.15); if(modo==='surpresa') def*=.7; if(modo==='trocar') def*=1.15;
  const venceu=rnd()<G.chance(apm,def);
  const res={operacao:true,t:i,b,n,bope,venceu,perdasD:{m:0,f:0,p:0},pm:{m:0,f:0},armas:0,din:0,f};
  if(venceu){ const q=Math.round(t.sol*R(.5,.8)); const fugiram=t.sol-q; dividirBaixas(f,q,res.perdasD,.35); const ar=perderArmas(f,res.perdasD.m+res.perdasD.p); res.armas=ar.length; S.stats.apreensoes+=ar.length;
    const vp=Math.round(t.vap*R(.3,.7)); t.vap-=vp; res.vaporesPresos=vp; addPresos(f,vp); if(t.ger&&rnd()<.4){t.ger=0;res.gerentePreso=true;addPresos(f,1);}
    t.sol=fugiram; res.fugiram=fugiram; t.ocup=RI(3,6); t.calor=8; const din=Math.min(F.caixa,Math.round(G.receitaTerr(i,true)*2.5)); F.caixa-=din; res.din=din;
    res.pm.f=RI(0,3);
    const protegida=f===S.jog&&(t.casa||G.terrsDe(f).length<=2);
    if(!protegida&&T[i].p>6000&&G.terrsDe(pol.id).length<12&&rnd()<.12){ t.d=pol.id; t.sol=10+Math.round(T[i].p/5000); t.vap=0; t.olh=0; t.ger=0; t.ocup=0; res.upp=true; checarMorte(f); }
  } else { const q=Math.round(t.sol*R(.1,.3)); dividirBaixas(f,q,res.perdasD,.2); perderArmas(f,res.perdasD.m); res.pm.m=RI(0,2); res.pm.f=RI(1,5); t.calor=clamp(t.calor+15,0,100); F.resp+=2; }
  S.stats.mortos+=res.perdasD.m;
  const nm=(bope?'BOPE e ':'')+BAT[b].n+' ('+BAT[b].a+')';
  log(venceu?('Operação do '+nm+' em '+T[i].n+': '+res.perdasD.m+' mortos, '+res.perdasD.p+' presos, '+res.armas+' armas apreendidas'+(res.upp?'. A PM instalou uma UPP.':'.')):('Operação do '+nm+' em '+T[i].n+' termina sem prisões. Tiroteio durou horas.'),'operacao',{t:i,f,venceu,img:bope?'bope':'caveirao',res});
  if(f===S.jog) S.ultimaOperacao=res;
  return res;
}
G.resolverPendente=function(escolha){
  const S=G.S; const pd=S.pend.shift(); if(!pd) return null;
  if(pd.tipo==='operacao'){
    const t=S.t[pd.t]; const F=S.facs[t.d];
    if(t.d!==S.jog) return {cancelado:true};
    if(escolha==='pagar'){ if(F.caixa>=pd.custo){ F.caixa-=pd.custo; t.calor=Math.max(0,t.calor-20); log('Você pagou R$ '+fmt(pd.custo)+' e a viatura deu meia-volta em '+T[pd.t].n+'.','arrego',{t:pd.t}); salvar(); return {pago:true,custo:pd.custo}; } escolha='trocar'; }
    if(escolha==='esconder'){ const perda=Math.min(F.caixa,Math.round(G.receitaTerr(pd.t,true)*1.5)); F.caixa-=perda; const vp=Math.min(t.vap,RI(0,1)); t.vap-=vp; addPresos(S.jog,vp); t.ocup=2; t.calor=Math.max(0,t.calor-35);
      log('Você mandou esconder tudo em '+T[pd.t].n+'. A polícia levou carga e R$ '+fmt(perda)+'. '+vp+' preso(s).','operacao',{t:pd.t,img:'caveirao'}); salvar(); return {escondeu:true,perda,presos:vp}; }
    const r=resolverOperacao(pd.t,pd.b,pd.n,pd.bope,'trocar'); salvar(); return r;
  }
  if(pd.tipo==='evento'){ const ev=EVENTOS.find(e=>e.id===pd.id); const op=ev.ops[escolha|0]; const msg=op.fx(pd)||op.t; log(msg,'evento',{t:pd.t,img:ev.img}); salvar(); return {msg}; }
};
/* eventos */
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); G.fmt=fmt;
const EVENTOS=[
 {id:'x9',img:'soldado',cond:()=>G.terrsDe(G.S.jog).length>0&&G.jog().tipo!=='policia',tit:'Tem X9 na área',txt:p=>'Os crias desconfiam que tem alguém em '+T[p.t].n+' passando informação pro batalhão.',
  ops:[{t:'Pagar R$ 2.000 pra descobrir quem é',fx:p=>{const J=G.jog(); if(J.caixa<2000) return 'Sem dinheiro. O X9 continua lá e a pressão aumentou.'; J.caixa-=2000; return 'O X9 foi descoberto e sumiu da área.';}},
       {t:'Deixar pra lá',fx:p=>{G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+30,0,100); return 'A informação chegou no batalhão. '+T[p.t].n+' está mais quente.';}}]},
 {id:'desvio',img:'blindado',cond:()=>G.jog().tipo!=='policia'&&G.jog().caixa>25000,tit:'Fuzis desviados',txt:()=>'Um contato oferece 3 fuzis AK-47 desviados de um quartel por R$ 36.000, bem abaixo do preço.',
  ops:[{t:'Comprar os 3 fuzis',fx:()=>{const J=G.jog(); if(J.caixa<36000) return 'Faltou dinheiro, o contato vendeu pra outro.'; J.caixa-=36000; J.ars.ak47=(J.ars.ak47||0)+3; return 'Três AK-47 chegaram no paiol.';}},{t:'Recusar',fx:()=>'Você recusou. Pode ser armadilha.'}]},
 {id:'baile',img:'barricada',cond:()=>G.jog().tipo==='trafico',tit:'Baile no fim de semana',txt:p=>'O pessoal quer fazer um baile em '+T[p.t].n+'. Dá movimento, mas chama atenção.',
  ops:[{t:'Bancar o baile (R$ 3.000)',fx:p=>{const J=G.jog(); if(J.caixa<3000) return 'Sem dinheiro pro baile.'; J.caixa-=3000; G.S.t[p.t].baile=true; J.resp+=2; return 'O baile lotou '+T[p.t].n+'. Venda dobrada amanhã e a comunidade gostou.';}},{t:'Hoje não',fx:()=>'Sem baile essa semana.'}]},
 {id:'gerente',img:'dinheiro',cond:()=>G.terrsDe(G.S.jog).some(i=>G.S.t[i].ger),tit:'Gerente desviando',txt:p=>'O contador achou furo nas contas da boca de '+T[p.t].n+'. O gerente está desviando.',
  ops:[{t:'Tirar o gerente',fx:p=>{G.S.t[p.t].ger=0; return 'O gerente foi afastado de '+T[p.t].n+'.';}},{t:'Dar outra chance',fx:p=>{const J=G.jog(); const v=Math.min(J.caixa,RI(2000,6000)); J.caixa-=v; return 'Ele sumiu com mais R$ '+fmt(v)+' essa semana.';}}]},
 {id:'tv',img:'helicoptero',cond:()=>true,tit:'Equipe de TV',txt:p=>'Uma equipe de reportagem quer gravar em '+T[p.t].n+'.',
  ops:[{t:'Deixar gravar',fx:p=>{G.S.t[p.t].calor=clamp(G.S.t[p.t].calor+15,0,100); G.jog().resp+=3; return 'A reportagem foi ao ar. Todo mundo falou de '+T[p.t].n+'.';}},{t:'Não deixar entrar',fx:()=>'A equipe foi embora sem gravar.'}]},
 {id:'politico',img:'dinheiro',cond:()=>G.jog().tipo!=='policia',tit:'Candidato quer entrar',txt:()=>'Um candidato a vereador oferece R$ 15.000 pra fazer campanha só ele nas suas comunidades.',
  ops:[{t:'Aceitar o dinheiro',fx:()=>{G.jog().caixa+=15000; return 'Fechado. Só ele faz campanha nas suas áreas.';}},{t:'Recusar',fx:()=>{G.jog().resp+=1; return 'Você recusou o político.';}}]},
 {id:'temporal',img:'barricada',cond:()=>true,tit:'Temporal',txt:p=>'O temporal derrubou barracos em '+T[p.t].n+'. Famílias estão sem casa.',
  ops:[{t:'Ajudar os moradores (R$ 4.000)',fx:p=>{const J=G.jog(); if(J.caixa<4000) return 'Sem dinheiro pra ajudar.'; J.caixa-=4000; J.resp+=4; G.S.t[p.t].olh+=1; return 'A comunidade não esquece. Ganhou mais um olheiro.';}},{t:'Não é problema seu',fx:p=>{G.jog().resp=Math.max(0,G.jog().resp-2); return 'Os moradores ficaram revoltados.';}}]},
 {id:'traira',img:'soldado',cond:()=>G.jog().tipo!=='policia'&&G.terrsDe(G.S.jog).length>2,tit:'Proposta da milícia',txt:p=>'Um miliciano propõe comprar a boca de '+T[p.t].n+' por R$ '+fmt(T[p.t].p*1.2+8000)+'.',
  ops:[{t:'Não vende',fx:()=>'Você mandou o recado: aqui não tem venda.'},{t:'Vender a comunidade',fx:p=>{const J=G.jog(); if(G.terrsDe(J.id).length<=1) return 'É sua única comunidade. Você não vendeu.'; const v=Math.round(T[p.t].p*1.2+8000); J.caixa+=v; const t=G.S.t[p.t]; t.d=3; t.vap=Math.floor(t.vap/2); t.sol=4; t.ger=0; return 'Você vendeu '+T[p.t].n+' para a Liga por R$ '+fmt(v)+'.';}}]},
 {id:'midia_pol',img:'bope',cond:()=>G.jog().tipo==='policia',tit:'Pressão da mídia',txt:()=>'Os jornais cobram resultado contra o crime. O governador quer ação.',
  ops:[{t:'Prometer uma operação grande',fx:()=>{G.jog().caixa+=12000; return 'O governo liberou R$ 12.000 de verba extra.';}},{t:'Ignorar',fx:()=>{G.jog().resp=Math.max(0,G.jog().resp-2); return 'A cobrança continua.';}}]}
];
function sortearEvento(){ const S=G.S; const L=EVENTOS.filter(e=>e.cond()); if(!L.length) return; const ev=pick(L); const ts=G.terrsDe(S.jog); if(!ts.length) return;
  const p={tipo:'evento',id:ev.id,t:pick(ts)}; p.tit=ev.tit; p.txt=ev.txt(p); p.ops=ev.ops.map(o=>o.t); p.img=ev.img; S.pend.push(p); }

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
    if(t.vap>=G.slots(i)&&t.boca<5&&F.caixa>D.BOCA[t.boca].custo*3+folha*5&&rnd()<.3){ F.caixa-=D.BOCA[t.boca].custo; t.boca++; }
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
  let contraJog=0; const nJ=G.terrsDe(S.jog).length; const limJog=(S.dia<12||(nJ<4&&S.dia<45))?0:(S.dia<40||nJ<7?1:2);
  for(let k=0;k<max;k++){
    let best=null;
    ts.forEach(i=>{ const t=S.t[i]; if(t.sol<4) return; T[i].v.forEach(j=>{ const tj=S.t[j]; if(tj.d===f) return; const r=G.rel(f,tj.d);
      if(r==='tregua'||r==='alianca') return; if(r==='neutro'&&rnd()<.85) return;
      if(tj.d===S.jog&&(contraJog>=limJog||rnd()<.45)) return;
      if(G.ehPolicia(tj.d)&&rnd()<.8) return;
      const n=t.sol-2; const pr=G.chance(G.forcaAtaque(f,n)*difm,G.forcaDefesa(j));
      const val=pr*(1+T[j].p/20000)*(tj.d<0?1.1:1);
      if(pr>(tj.d===S.jog?(S.dif==='dificil'?.65:S.dif==='facil'?.85:.76):.62)&&(!best||val>best.val)) best={i,j,n,val}; }); });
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

/* ---------------- salvar ---------------- */
function salvar(){ try{ localStorage.setItem(CHAVE,JSON.stringify(G.S)); }catch(e){} }
G.salvar=salvar;
G.carregar=function(){ try{ const s=JSON.parse(localStorage.getItem(CHAVE)||'null'); if(s&&s.v===2&&s.t&&s.t.length===T.length){ G.S=s; return true; } }catch(e){} return false; };
G.apagar=function(){ try{ localStorage.removeItem(CHAVE); }catch(e){} G.S=null; };
G.temSave=function(){ try{ return !!localStorage.getItem(CHAVE); }catch(e){ return false; } };
window.G=G;
})();
