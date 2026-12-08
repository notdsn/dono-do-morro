/* Dono do Morro v4 - esquadrões especiais das facções (bondes de elite). Nomes, líderes e emblemas fictícios. */
(function(){
const G=window.G, T=G.T, X=G._x;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const R=(a,b)=>a+X.rnd()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(X.rnd()*a.length)];
const UI=()=>window.UI;
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const ESP={invasao:{n:'Invasão',d:'Vai na frente nas invasões.',r:'bonde de frente'},qg:{n:'Defesa do QG',d:'Segura o QG e a área onde fica.',r:'segura o terreno tomado'},
  emboscada:{n:'Emboscada e contenção',d:'Fica na divisa e faz o inimigo pagar caro quando ataca.',r:'armadilha no beco'},escolta:{n:'Escolta do chefe',d:'Protege o chefe. Pode tirar ele do cerco quando o QG cai.',r:'cerca o alvo principal'}};
G.ESP=ESP;
const NOMES=[['EQP Sombra',5],['Bonde do Vulto',1],['EQP Trovão',4],['Bonde do Breu',1],['EQP Neblina',5],['Bonde do Corvo',1],['EQP Lâmina',4],['EQP Fantasma',5],['Bonde da Coruja',5],['EQP Escorpião',6],['EQP Relâmpago',4],['Bonde do Lobo',2],['EQP Serpente',3],['Bonde da Matilha',2],['EQP Ferrão',6],['Bonde do Eclipse',3]];
const NOMES_MIL=[['Grupo Muralha',2],['Grupo Aço',4],['Grupo Vigília',5],['Grupo Granito',3]];
const LID=['Tatu','Biruta','Gringo','Juninho Faca','Careca','Magrão','Dedé','Russo','Cabeludo','Baiano','Polaco','Tiziu','Neguinho do Beco','Coruja','Pitbull','Sapão'];
const LID_MIL=['Sargento Vidal','Cabo Lemos','Tenente Rocha','Sargento Paiva'];
const POD=7, MAXEF=24;
const crime=f=>{ const F=G.S.facs[f]; return F&&F.viva!==false&&F.tipo!=='policia'; };
const L=()=>G.S.esq.L;
G.esqLista=()=>L().filter(q=>q.viva);
G.esqEm=i=>G.S&&G.S.esq?L().filter(q=>q.viva&&q.base===i&&q.f===G.S.t[i].d):[];
function maxDe(f){ const n=G.terrsDe(f).length; const hh=G.S.hier; if(hh&&f===G.S.jog&&!hh.chefao&&!hh.exilio&&hh.rank<1) return 0; return n>=12?3:(n>=5?2:(n>=1?1:0)); }
G.maxEsq=maxDe;
function usados(){ return new Set(L().filter(q=>q.viva).map(q=>q.nome)); }
function qgDe(f){ const C=G.S.chefes&&G.S.chefes[f]; if(C&&C.vivo&&C.qg>=0&&G.S.t[C.qg].d===f) return C.qg; const ts=G.terrsDe(f); return ts.length?ts.sort((a,b)=>T[b].p-T[a].p)[0]:-1; }
function divisa(f){ const S=G.S; const ts=G.terrsDe(f).filter(i=>(T[i].v||[]).some(j=>S.t[j].d!==f&&S.t[j].d>=0)); return ts.length?ts.sort((a,b)=>T[b].p-T[a].p)[0]:qgDe(f); }
function baseAuto(q){ if(q.esp==='invasao') return -1; if(q.esp==='emboscada') return divisa(q.f); return qgDe(q.f); }
function nova(f,o){ const S=G.S,F=S.facs[f]; const mil=F.tipo==='milicia'; const u=usados();
  let nm=o&&o.nome, emb=o&&o.emb; if(!nm){ const pool=(mil?NOMES_MIL:NOMES).filter(x=>!u.has(x[0])); const x=pool.length?pick(pool):[(mil?'Grupo ':'EQP ')+RI(10,99),RI(1,6)]; nm=x[0]; emb=x[1]; }
  const q={id:++S.esq.seq,f,nome:nm,emb:emb||RI(1,6),lider:(o&&o.lider)||pick(mil?LID_MIL:LID),lfoto:(o&&o.lfoto)||RI(1,4),esp:(o&&o.esp)||pick(Object.keys(ESP)),
    ef:(o&&o.ef)||RI(10,16),niv:1,xp:0,fama:(o&&o.fama!=null)?o.fama:RI(20,55),moral:70,fad:0,arm:0,base:-1,viva:true,nasc:S.dia};
  q.base=(o&&o.base!=null)?o.base:baseAuto(q); S.esq.L.push(q); return q; }
function formarIA(){ const S=G.S; S.facs.forEach(F=>{ if(F.id===S.jog||!crime(F.id)) return; const tem=L().filter(q=>q.viva&&q.f===F.id).length; const m=maxDe(F.id);
  for(let k=tem;k<m;k++){ const q=nova(F.id); if(S.dia>1){ X.log(F.nome+' formou um esquadrão de elite: '+q.nome+', comandado por '+q.lider+' ('+ESP[q.esp].n.toLowerCase()+').','esquadrao',{f:F.id,img:'soldado'});
      if(G.fone&&S.chefes[F.id]&&S.chefes[F.id].vivo&&G.rel(S.jog,F.id)==='guerra'&&X.rnd()<.6) G.fone.enviar('f'+F.id,'Montei o '+q.nome+'. Fica sabendo: quem entrar no nosso morro vai encontrar eles.',{}); } } }); }
G.on('normalizar',S=>{ if(!S.esq){ S.esq={seq:0,L:[]}; } if(!S.esq.ini&&S.facs&&S.t){ S.esq.ini=1; try{ formarIA(); }catch(e){} } });
/* ---------------- efeitos ---------------- */
function qual(q){ return (.7+.3*q.moral/100)*(1-q.fad/200)*(1+.15*(q.niv-1))*(1+.15*q.arm); }
G.addMod('defesa',(i,d)=>{ const S=G.S; if(!S||!S.esq||d<0) return 1; let m=1; G.esqEm(i).forEach(q=>{ let b=.2+.08*q.niv+q.fama/500; if(q.esp==='qg'&&S.t[i].qg) b+=.15; if(q.esp==='emboscada') b+=.1; m*=1+b*qual(q); }); return m; });
G.addMod('ataque',(f,i)=>{ const S=G.S; if(!S||!S.esq||f===S.jog) return 1; const q=L().find(x=>x.viva&&x.f===f&&x.esp==='invasao'&&x.fad<70); return q?1.15+.05*q.niv:1; });
G.addMod('operacao',(d,cand)=>{ const S=G.S; if(!S||!S.esq) return 1; const qs=G.esqEm(cand); return qs.length?1+qs.reduce((a,q)=>a+q.fama,0)/200:1; });
G.medo=function(j,f){ const S=G.S; if(!S||!S.esq) return 1; const qs=G.esqEm(j); if(!qs.length) return 1; const fama=qs.reduce((a,q)=>a+q.fama*(q.f===S.jog?1:.6),0); return Math.max(.45,1/(1+fama/150)); };
G.multEsq=function(f,i,ids,n){ const base=Math.max(1,n)*Math.max(1,G.poderMedio(f)); let add=0; ids.forEach(id=>{ const q=L().find(x=>x.id===id); if(!q) return; let p=q.ef*POD*qual(q); if(q.esp==='invasao') p*=1.2; if(q.esp==='escolta'&&G.S.t[i].qg) p*=1.15; add+=p; }); return 1+add/base; };
G.esqLivre=q=>q.viva&&q.fad<80&&q.ef>=3;
function nivel(q){ const n=q.xp>=250?3:(q.xp>=100?2:1); if(n>q.niv){ q.niv=n; X.log(q.nome+' subiu para o nível '+n+'. O nome já corre nas outras comunidades.','esquadrao',{f:q.f,img:'soldado'}); if(q.f===G.S.jog&&G.fone) G.fone.enviar('q'+q.id,'Patrão, o '+q.nome+' tá no nível '+n+'. Os cria das outras áreas já sabem quem a gente é.',{}); } }
function desmantelar(q,como){ const S=G.S,F=S.facs[q.f]; q.viva=false; q.fim={d:S.dia,como};
  X.log('DESARTICULADO O '+q.nome.toUpperCase()+': '+(como==='core'?'a CORE prendeu '+q.lider+' e desmontou o esquadrão de '+F.nome:(como==='pm'?'a polícia desmontou o esquadrão de '+F.nome+' e o líder '+q.lider+' foi preso':q.lider+' morreu e o esquadrão de '+F.nome+' se desfez'))+'.','esquadrao',{f:q.f,img:'bope',manchete:true});
  if(q.f===S.jog){ G.fone&&G.fone.enviar('braco','Perdemos o '+q.nome+'. '+(como==='core'?'A CORE levou o '+q.lider+'.':'Não sobrou ninguém.'),{}); }
  else if(G.jog().tipo==='policia'&&G.fone) G.fone.enviar('core','O '+q.nome+' foi desarticulado. '+q.lider+' está preso.',{}); }
G.posEsq=function(res,s){ const S=G.S; (s.esq||[]).forEach(id=>{ const q=L().find(x=>x.id===id); if(!q||!q.viva) return; q.fad=clamp(q.fad+25,0,100); q.xp+=res.venceu?30:10; q.fama=clamp(q.fama+(res.venceu?6+(S.t[res.alvo].qg?6:0):-4),0,200); q.moral=clamp(q.moral+(res.venceu?6:-10),10,100);
  q.ef=Math.max(0,q.ef-Math.round(q.ef*(res.venceu?R(0,.1):R(.1,.25)))); if(res.venceu&&q.esp==='qg') q.base=res.alvo; nivel(q); if(q.ef<3) desmantelar(q,'morte'); });
  res.esq=s.esq; };
/* invasão: defesa, emboscada, CORE */
G.on('invasao',res=>{ const S=G.S; if(!S.esq||res.ok===false) return; const i=res.alvo, def=res.def, at=S.facs[res.atac];
  const qs=L().filter(q=>q.viva&&q.base===i&&q.f===def);
  const comCore=(res.uni&&res.uni.includes&&res.uni.includes('core'))||(G._sel&&G._sel.uni&&G._sel.uni.includes('core'));
  qs.forEach(q=>{ if(res.venceu){ if(at&&at.tipo==='policia'&&(comCore||X.rnd()<.25)) return desmantelar(q,comCore?'core':'pm');
      q.ef=Math.max(0,q.ef-Math.round(q.ef*R(.3,.5))); q.fama=clamp(q.fama-10,0,200); q.moral=clamp(q.moral-15,10,100); q.base=baseAuto(q); if(q.ef<3) return desmantelar(q,'morte');
      X.log(q.nome+' recuou de '+T[i].n+' com '+q.ef+' homens.','esquadrao',{f:q.f,t:i,img:'soldado'}); }
    else { q.xp+=20; q.fama=clamp(q.fama+8,0,200); nivel(q);
      if(q.esp==='emboscada'){ const k=Math.max(1,Math.round(res.n*R(.05,.12))); if(at&&at.tipo==='policia') at.reserva=Math.max(0,(at.reserva||0)-k); X.log('Emboscada do '+q.nome+' em '+T[i].n+': mais '+k+' baixas para '+(res.atac===S.jog?'você':at.nome)+' no recuo.','esquadrao',{f:q.f,t:i,img:'barricada'}); }
      if(q.f===S.jog&&X.rnd()<.6&&G.fone) G.fone.enviar('q'+q.id,'Segurei '+T[i].n+'. Ninguém passou pelo '+q.nome+'.',{});
      else if(res.atac===S.jog&&X.rnd()<.4&&S.chefes[q.f]&&S.chefes[q.f].vivo&&G.fone) G.fone.enviar('f'+q.f,'Gostou do '+q.nome+'? Volta lá pra ver de novo.',{}); } });
  // esquadrão de invasão IA ganha experiência
  if(res.atac!==S.jog&&at&&at.tipo!=='policia'){ const q=L().find(x=>x.viva&&x.f===res.atac&&x.esp==='invasao'&&x.fad<70); if(q){ q.fad=clamp(q.fad+20,0,100); q.xp+=res.venceu?10:3; q.fama=clamp(q.fama+(res.venceu?3:-3),0,200); nivel(q); } }
});
// operação da polícia IA vence numa área com esquadrão
G.on('operacao',res=>{ const S=G.S; if(!S.esq||!res.venceu) return; let caiu=false; L().filter(q=>q.viva&&q.base===res.t).forEach(q=>{ if(!caiu&&res.uni&&res.uni.core&&X.rnd()<.45){ caiu=true; return desmantelar(q,'core'); } q.ef=Math.max(0,q.ef-RI(2,5)); q.fama=clamp(q.fama-5,0,200); if(q.ef<3) desmantelar(q,'pm'); else X.log('A operação em '+T[res.t].n+' atingiu o '+q.nome+'. Sobraram '+q.ef+'.','esquadrao',{f:q.f,t:res.t,img:'bope'}); }); });
// escolta do chefe: pode tirar o chefe do cerco
G.escoltaSalva=function(f,i,quem){ const S=G.S; if(!S.esq||i==null||i<0||quem==='outro') return false; if(G.terrsDe(f).filter(j=>j!==i).length<1) return false;
  const q=L().find(x=>x.viva&&x.f===f&&x.esp==='escolta'&&x.ef>=3); if(!q) return false;
  const core=(G._sel&&G._sel.i===i&&G._sel.uni&&G._sel.uni.includes('core'))||(G._ultUni&&G._ultUni.core&&G._ultUni.t===i);
  if(X.rnd()>=(core?.2:.6)+.05*(q.niv-1)) { if(X.rnd()<.5) desmantelar(q,core?'core':'pm'); return false; }
  const C=S.chefes[f]; S.t[i].qg=false; q.ef=Math.max(1,q.ef-RI(3,6)); q.fama=clamp(q.fama+15,0,200); q.xp+=30; nivel(q); q.base=-1;
  G.mudarQG(f); q.base=baseAuto(q);
  X.log('O '+q.nome+' tirou '+C.nome+' do cerco em '+T[i].n+'. O chefe escapou e montou outro QG.','esquadrao',{f,t:i,img:'soldado',manchete:true});
  if(G.fone&&quem==='jog') G.fone.enviar('f'+f,'Tu achou que ia me pegar? O '+q.nome+' me tirou de lá antes de tu subir a escada.',{});
  return true; };
/* dia a dia */
G.on('diaNovo',()=>{ const S=G.S; if(!S.esq) return;
  L().forEach(q=>{ if(!q.viva) return; if(!crime(q.f)){ q.viva=false; return; } q.fad=Math.max(0,q.fad-15); if(q.fama>20) q.fama-=.3; if(q.moral<65) q.moral++;
    if(q.base>=0&&S.t[q.base].d!==q.f) q.base=q.f===S.jog?-1:baseAuto(q); else if(q.f!==S.jog&&q.base>=0&&(q.esp==='qg'||q.esp==='escolta')) q.base=baseAuto(q);
    if(q.f!==S.jog&&q.ef<MAXEF&&X.rnd()<.3) q.ef++; });
  if(S.dia%8===0) formarIA();
  if(G.jog().tipo==='policia'&&S.dia%6===0&&G.fone){ const top=G.esqLista().sort((a,b)=>b.fama-a.fama)[0]; if(top) G.fone.enviar('core','Doutor, o '+top.nome+' de '+S.facs[top.f].nome+' é o grupo mais falado agora. Líder: '+top.lider+'.'+(top.base>=0?' Base em '+T[top.base].n+'. Dá para investigar.':' Anda pela área toda.'),{}); }
});
/* contatos do celular: líderes dos seus esquadrões */
if(G.fone){ const ant=G.fone.extraInfo; G.fone.extraInfo=c=>{ if(ant){ const x=ant(c); if(x) return x; } if(c[0]==='q'&&G.S.esq){ const q=L().find(x=>x.id===+c.slice(1)); if(q) return {n:q.lider+' ('+q.nome+')',f:'img/eqp/l'+q.lfoto+'.webp',sub:ESP[q.esp].n+(q.viva?'':' · desarticulado')}; } return null; }; }
/* ---------------- formar e cuidar do seu esquadrão ---------------- */
const CUSTO=35000, HOM=10;
function livres(f){ const S=G.S; return G.terrsDe(f).reduce((a,i)=>a+Math.max(0,S.t[i].sol-2),0); }
function tirar(f,q,pref){ const S=G.S; const ts=G.terrsDe(f).sort((a,b)=>(b===pref)-(a===pref)||S.t[b].sol-S.t[a].sol); let r=q; for(const i of ts){ if(r<=0) break; const k=Math.min(r,Math.max(0,S.t[i].sol-2)); S.t[i].sol-=k; r-=k; } return ts[0]; }
G.formarEsq=function(o){ const S=G.S,J=G.jog(); if(J.tipo==='policia') return {ok:false,msg:'A polícia usa unidades.'};
  const meus=L().filter(q=>q.viva&&q.f===J.id).length; if(meus>=maxDe(J.id)) return {ok:false,msg:'Limite de '+maxDe(J.id)+' esquadrão(ões) para o seu tamanho.'};
  const nome=String(o.nome||'').replace(/[<>]/g,'').trim().slice(0,24); if(nome.length<3) return {ok:false,msg:'Dê um nome ao esquadrão.'};
  if(usados().has(nome)) return {ok:false,msg:'Já existe um esquadrão com esse nome.'};
  if(J.caixa<CUSTO) return {ok:false,msg:'Precisa de '+R$(CUSTO)+'.'};
  if(livres(J.id)<HOM) return {ok:false,msg:'Precisa de '+HOM+' soldados sobrando nas suas comunidades.'};
  J.caixa-=CUSTO; const b0=tirar(J.id,HOM,-1);
  const q=nova(J.id,{nome,emb:o.emb,lider:o.lider,lfoto:o.lfoto,esp:o.esp,ef:HOM,fama:10,base:o.esp==='invasao'?-1:b0});
  X.log('Você formou o '+q.nome+', comandado por '+q.lider+'. Especialidade: '+ESP[q.esp].n.toLowerCase()+'.','esquadrao',{f:J.id,t:b0,img:'soldado'});
  G.fone&&G.fone.enviar('q'+q.id,'Tamo junto, patrão. O '+q.nome+' tá formado com '+q.ef+' cria. É só mandar.',{}); X.salvar(); return {ok:true,q}; };
G.recrutarEsq=function(id){ const S=G.S,J=G.jog(),q=L().find(x=>x.id===id); if(!q||!q.viva) return {ok:false}; if(q.ef+4>MAXEF) return {ok:false,msg:'Esquadrão completo.'};
  const c=6000; if(J.caixa<c) return {ok:false,msg:'Precisa de '+R$(c)+'.'}; if(livres(J.id)<4) return {ok:false,msg:'Faltam soldados para transferir.'}; J.caixa-=c; tirar(J.id,4,q.base); q.ef+=4; return {ok:true}; };
G.armarEsq=function(id){ const J=G.jog(),q=L().find(x=>x.id===id); if(!q||!q.viva) return {ok:false}; if(q.arm>=2) return {ok:false,msg:'Já está no máximo.'}; const c=20000*(q.arm+1); if(J.caixa<c) return {ok:false,msg:'Precisa de '+R$(c)+'.'}; J.caixa-=c; q.arm++; q.moral=clamp(q.moral+8,10,100); return {ok:true}; };
G.baseEsq=function(id,i){ const S=G.S,q=L().find(x=>x.id===id); if(!q) return {ok:false}; if(i>=0&&S.t[i].d!==S.jog) return {ok:false,msg:'Só nas suas comunidades.'}; q.base=i; return {ok:true}; };
/* ---------------- interface ---------------- */
const TA=window.TATICO=window.TATICO||{fontes:[]};
TA.fontes.push({
  html(i){ const S=G.S,J=G.jog(); if(J.tipo==='policia') return ''; const meus=L().filter(q=>q.viva&&q.f===J.id); if(!meus.length) return '';
    let h='<div class="sec" style="margin-top:6px">Seus esquadrões</div><div class="un-chips">';
    meus.forEach(q=>{ const ok=G.esqLivre(q), on=G._sel.esq.includes(q.id); h+='<button class="un-chip'+(on?' on':'')+(ok?'':' off')+'" data-q="'+q.id+'"'+(ok?'':' disabled')+'><img src="img/eqp/e'+q.emb+'.webp" alt=""><span><b>'+esc(q.nome)+'</b><small>'+(ok?q.ef+' homens · '+ESP[q.esp].n:'Exausto')+'</small></span></button>'; });
    return h+'</div>'; },
  ligar(el,re){ el.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ const id=+b.dataset.q, Ls=G._sel.esq, x=Ls.indexOf(id); if(x>=0) Ls.splice(x,1); else Ls.push(id); som('clique'); re(); }); },
  opcoes(st,Lo){ const s=G._sel; (s.esq||[]).forEach(id=>{ const q=L().find(x=>x.id===id); if(!q||st.usados['e:'+id]) return; Lo.push({k:'e:'+id,t:q.nome,d:ESP[q.esp].r}); }); },
  usar(k,st,qq,g){ if(k.slice(0,2)!=='e:') return null; const q=L().find(x=>x.id===+k.slice(2)); if(!q) return {ctrl:0,txt:''}; const f=(1+.12*(q.niv-1))*(1+.1*q.arm);
    if(q.esp==='invasao') return {ctrl:Math.round(34*f*g),ld:st.D*R(.18,.28),la:st.A*R(.02,.05),c:'g',txt:'O '+q.nome+' foi na frente e rompeu a contenção. '};
    if(q.esp==='emboscada') return {ctrl:Math.round(18*f),ld:st.D*R(.22,.32),la:0,c:'g',txt:'O '+q.nome+' armou a emboscada no beco e pegou a contenção desprevenida. '};
    if(q.esp==='qg') return {ctrl:Math.round(16*f),ld:st.D*R(.06,.1),la:0,m:1.25,c:'a',txt:'O '+q.nome+' segurou cada laje tomada. Na próxima rodada vocês entram 25% mais fortes. '};
    const qg=G.S.t[st.i].qg; return {ctrl:Math.round((qg?32:20)*f),ld:st.D*R(.12,.2),la:st.A*R(0,.03),c:'g',txt:qg?'O '+q.nome+' cercou a casa do chefe rival. ':'O '+q.nome+' isolou os atiradores principais. '}; }
});
TA.resultado=function(res){ if(!res.esq||!res.esq.length) return ''; return '<p class="sub">Esquadrões: '+res.esq.map(id=>{ const q=L().find(x=>x.id===id); return q?esc(q.nome)+(q.viva?' (nível '+q.niv+', fama '+Math.round(q.fama)+')':' (desarticulado)'):''; }).join(', ')+'</p>'; };
window.ESQ={ chips(i){ const S=G.S; if(!S.esq) return ''; return G.esqEm(i).map(q=>'<span class="chip eq">'+esc(q.nome)+'</span>').join(''); } };
const CM=window.COMANDO=window.COMANDO||{partes:[]};
let form=null;
function cardEsq(q,meu){ const S=G.S,F=S.facs[q.f]; const prox=q.niv>=3?250:(q.niv===2?250:100);
  let h='<div class="un-card"><div class="un-top"><img class="sq" src="img/eqp/e'+q.emb+'.webp" alt=""><div class="un-tt"><b>'+esc(q.nome)+'</b><small>'+(meu?'':esc(F.nome)+' · ')+esc(ESP[q.esp].n)+'</small><em>Nível '+q.niv+' · fama '+Math.round(q.fama)+'</em></div><img class="sq" src="img/eqp/l'+q.lfoto+'.webp" alt="" style="margin-left:auto;width:56px;height:56px;border-radius:50%"></div>';
  h+='<div class="sub">Líder: <b>'+esc(q.lider)+'</b> · '+(q.base>=0?'base em '+esc(T[q.base].n):'móvel, vai junto nas invasões')+'</div>';
  h+='<div class="un-kv"><div><small>Homens</small><b>'+(meu?q.ef+' / '+MAXEF:'uns '+(Math.round(q.ef/4)*4||q.ef))+'</b></div><div><small>Armamento</small><b>'+['Fuzis','Fuzis e .50','Pesado'][q.arm]+'</b></div><div><small>XP</small><b>'+q.xp+(q.niv<3?' / '+prox:'')+'</b></div></div>';
  if(meu){ h+='<div class="un-bars"><span>Moral</span><div class="barra"><i style="width:'+q.moral+'%"></i></div><span>Fadiga</span><div class="barra r"><i style="width:'+q.fad+'%"></i></div></div>';
    const ts=G.terrsDe(S.jog); h+='<div class="sub" style="margin-top:8px">Base</div><select class="eq-in" data-eb="'+q.id+'"><option value="-1"'+(q.base<0?' selected':'')+'>Móvel (só invasões)</option>'+ts.map(i=>'<option value="'+i+'"'+(q.base===i?' selected':'')+'>Defender '+esc(T[i].n)+'</option>').join('')+'</select>';
    h+='<div class="acoes"><button class="bt sm" data-cm="erec" data-id="'+q.id+'">Recrutar 4 ('+R$(6000)+')</button>'+(q.arm<2?'<button class="bt sm amb" data-cm="earm" data-id="'+q.id+'">Armar ('+R$(20000*(q.arm+1))+')</button>':'')+'</div>'; }
  return h+'</div>'; }
function htmlForm(){ const o=form; let h='<div class="un-card"><b style="font:700 16px Oswald,sans-serif">Novo esquadrão</b><div class="sub" style="margin:4px 0 8px">'+R$(CUSTO)+' e '+HOM+' soldados tirados das suas comunidades (cada uma fica com pelo menos 2).</div>';
  h+='<input class="eq-in" id="eqNome" maxlength="24" placeholder="Nome, ex.: EQP Tempestade" value="'+esc(o.nome)+'">';
  h+='<div class="sub" style="margin:8px 0 4px">Emblema</div><div class="eq-emb">'+[1,2,3,4,5,6].map(k=>'<button data-cm="femb" data-k="'+k+'" class="'+(o.emb===k?'on':'')+'"><img src="img/eqp/e'+k+'.webp" alt=""></button>').join('')+'</div>';
  h+='<div class="sub" style="margin:8px 0 4px">Líder: <b>'+esc(o.lider)+'</b></div><div class="eq-lid">'+[1,2,3,4].map(k=>'<button data-cm="flid" data-k="'+k+'" class="'+(o.lfoto===k?'on':'')+'"><img src="img/eqp/l'+k+'.webp" alt=""></button>').join('')+'</div>';
  h+='<div class="sub" style="margin:8px 0 4px">Especialidade</div><div class="acoes" style="margin-top:0">'+Object.keys(ESP).map(k=>'<button class="bt sm'+(o.esp===k?' amb':'')+'" data-cm="fesp" data-k="'+k+'">'+ESP[k].n+'</button>').join('')+'</div><div class="sub" style="margin-top:4px">'+esc(ESP[o.esp].d)+'</div>';
  h+='<div class="acoes"><button class="bt pri" data-cm="fok">Formar esquadrão</button><button class="bt" data-cm="fcan">Cancelar</button></div></div>'; return h; }
const LNOMES=[['Tatu','Biruta','Careca','Magrão'],['Dedé','Juninho Faca','Tiziu','Cabeludo'],['Russo','Baiano','Coruja','Polaco'],['Pitbull','Sapão','Gringo','Neguinho do Beco']];
CM.partes.push({
  html(){ const S=G.S,J=G.jog(); let h='';
    if(J.tipo!=='policia'){ const meus=L().filter(q=>q.viva&&q.f===J.id), m=maxDe(J.id);
      h+='<div class="sec">Seus esquadrões ('+meus.length+' de '+m+')</div><div class="sub" style="margin-bottom:6px">Bonde de elite com armamento pesado e líder experiente. Ganha fama e XP, os rivais pensam duas vezes antes de atacar onde ele está, mas a polícia e a CORE passam a caçar ele.</div>';
      meus.forEach(q=>h+=cardEsq(q,true));
      if(form) h+=htmlForm(); else if(meus.length<m) h+='<button class="bt amb full" data-cm="fnovo" style="margin-bottom:10px">Formar esquadrão ('+R$(CUSTO)+' e '+HOM+' soldados)</button>';
      else h+='<div class="sub">'+(m===0&&G.S.hier?'Como '+esc(G.rankNome())+' você ainda não monta esquadrão. Vire '+esc(G.rankNome(1))+' para formar o seu.':'Cresça para formar mais: 5 comunidades libera o segundo, 12 libera o terceiro.')+'</div>'; }
    const riv=L().filter(q=>q.viva&&q.f!==S.jog).sort((a,b)=>b.fama-a.fama);
    h+='<div class="sec">'+(J.tipo==='policia'?'Esquadrões das facções':'Esquadrões rivais')+'</div>'; if(!riv.length) h+='<div class="sub">Nenhum esquadrão conhecido.</div>';
    riv.forEach(q=>h+=cardEsq(q,false));
    const mortos=L().filter(q=>!q.viva&&q.fim).slice(-4); if(mortos.length) h+='<div class="sub" style="margin-top:6px">Desarticulados: '+mortos.map(q=>esc(q.nome)+' (dia '+q.fim.d+')').join(', ')+'</div>';
    return h; },
  ligar(c,re){ c.querySelectorAll('[data-eb]').forEach(s=>s.onchange=()=>{ const r=G.baseEsq(+s.dataset.eb,+s.value); if(!r.ok) UI().toast(r.msg||'Não deu.'); else UI().toast('Base definida.'); X.salvar(); re(); });
    const n=c.querySelector('#eqNome'); if(n) n.oninput=()=>{ form.nome=n.value; }; },
  acao(a,ds,re){ const S=G.S; let r=null;
    if(a==='fnovo'){ const k=RI(0,3); form={nome:'',emb:RI(1,6),lfoto:k+1,lider:pick(LNOMES[k]),esp:'invasao'}; re(); return true; }
    if(a==='femb'){ form.emb=+ds.k; re(); return true; } if(a==='flid'){ form.lfoto=+ds.k; form.lider=pick(LNOMES[+ds.k-1]); re(); return true; }
    if(a==='fesp'){ form.esp=ds.k; re(); return true; } if(a==='fcan'){ form=null; re(); return true; }
    if(a==='fok'){ r=G.formarEsq(form); if(r.ok){ form=null; som('destravar'); UI().toast(r.q.nome+' formado.'); re(); } else UI().toast(r.msg); return true; }
    if(a==='erec') r=G.recrutarEsq(+ds.id); else if(a==='earm') r=G.armarEsq(+ds.id); else return false;
    if(r.ok){ som('dinheiro'); UI().toast('Feito.'); } else UI().toast(r.msg||'Não deu.'); X.salvar(); re(); return true; }
});
})();
