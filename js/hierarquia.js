/* Dono do Morro v5 - hierarquia da facção: o jogador começa como frente do morro e sobe mostrando serviço.
   Chefão (IA), conselho e frentes de cada favela. Conceito, caixinha, ordens pelo celular, promoção, punição, sucessão e golpe. */
(function(){
const G=window.G, T=G.T, BAT=G.BAT, X=G._x;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const R=(a,b)=>a+X.rnd()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(X.rnd()*a.length)];
const UI=()=>window.UI;
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const RANK={trafico:['Frente do morro','Gerente geral','Braço direito','Chefão geral'],milicia:['Encarregado','Chefe de área','Conselho','Chefe da milícia']};
const RDESC={trafico:['Responde pelo morro: boca, contenção e caixinha em dia.','Frente de várias favelas. Pode montar esquadrão e pedir armas e o bonde de elite da facção.','Senta no conselho. Fala de guerra e paz com as outras facções e pode pensar alto.','Manda na facção inteira.'],
  milicia:['Cuida da cobrança de uma área e repassa a parte do grupo.','Chefe de várias áreas. Pode montar grupo armado e pedir armas e o grupo de elite.','Senta no conselho da milícia. Fala de acordo e guerra e pode pensar alto.','Manda na milícia inteira.']};
const PCT=[.2,.15,.1];
const APELIDOS=['Bigode','Dentinho','Feijão','Jacaré','Lambari','Marreta','Mosquito','Paçoca','Pezão','Queixada','Ratinho','Sabão','Tampinha','Urso','Zóio','Caveirinha','Formiga','Galo','Bagre','Tição','Mineiro','Cabelo','Peixe','Boné','Chiclete','Perereca','Tornado','Macarrão','Coruja Velha','Pernambuco'];
const APEL_MIL=['Sargento Lopes','Cabo Furtado','Tenente Sales','Sargento Brito','Cabo Nunes','Subtenente Rios','Sargento Moura','Cabo Prado','Tenente Viana','Sargento Assis'];
const DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const diaSem=d=>DIAS[new Date(2026,0,4+d).getDay()];
const H=()=>G.S&&G.S.hier;
const ativo=()=>{ const h=H(); return !!(h&&!h.chefao&&!h.exilio&&G.S.facs[h.fac]&&G.S.facs[h.fac].viva); };
G.superior=()=>ativo()?H().fac:-1;
G.hierAtivo=ativo;
const tipoJ=()=>G.jog().tipo==='milicia'?'milicia':'trafico';
G.rankNome=r=>RANK[tipoJ()][r==null?H().rank:r];
const chefao=()=>{ const h=H(); return h&&G.S.chefes?G.S.chefes[h.fac]:null; };
const cF=()=>'f'+H().fac;
function conc(v,motivo){ const h=H(); if(!h) return; const a=h.conc; h.conc=clamp(h.conc+v,0,100); if(motivo&&Math.abs(v)>=5) X.log('Conceito com o chefão '+(v>0?'subiu':'caiu')+' ('+(v>0?'+':'')+Math.round(v)+'): '+motivo+'.','faccao',{img:v>0?'dinheiro':'barricada'}); return h.conc-a; }
G.conceito=conc;
/* ---------------- início ---------------- */
G.on('normalizar',S=>{ if(S.hierIni&&!S.hier){ const h=S.hierIni; S.hier={fac:h.fac,rank:0,conc:40,desde:S.dia,venc:S.dia+7,sem:0,meta:5000,dev:null,divida:0,pagas:0,skim:0,ordem:null,proxOrdem:S.dia+2,ok:0,falhas:0,punido:-99,pun:0,aviso:-99,fr:{},perdidas:0,armasAte:0,relP:{},chefeNome:null,falou:{},casa:h.i};
    snapRel(); }
  if(S.hier&&!S.hier.fr) S.hier.fr={}; });
function snapRel(){ const S=G.S,h=H(); h.relP={}; S.facs.forEach(F=>{ if(F.id!==h.fac&&F.id!==S.jog) h.relP[F.id]=G.rel(h.fac,F.id); }); }
/* frentes de IA de cada favela */
function fotoPool(){ const S=G.S; const usados=new Set(Object.values(S.chefes||{}).map(C=>C.foto)); usados.add(G.jog().foto); const L=[]; for(let n=1;n<=19;n++) if(!usados.has(n)) L.push('img/chefes2/c'+n+'.webp'); for(let n=1;n<=4;n++) L.push('img/eqp/l'+n+'.webp'); return L; }
function garantirFrentes(){ const S=G.S,h=H(); if(!h) return; const f=h.chefao?S.jog:h.fac; const ts=G.terrsDe(f).concat(h.chefao?[]:[]); const pool=fotoPool(); const mil=tipoJ()==='milicia';
  const usadosN=new Set(Object.values(h.fr).map(x=>x.n));
  ts.forEach(i=>{ if(h.fr[i]) return; if(h.chefao&&S.t[i].casa) return; const L=(mil?APEL_MIL:APELIDOS).filter(n=>!usadosN.has(n)); const n=L.length?pick(L):pick(mil?APEL_MIL:APELIDOS)+' '+RI(2,9); usadosN.add(n);
    const usF=Object.values(h.fr).map(x=>x.foto); const livre=pool.filter(f=>!usF.includes(f)); h.fr[i]={n,foto:pick(livre.length?livre:pool),leal:RI(45,85),apoio:false}; }); }
G.frentes=function(){ const S=G.S,h=H(); garantirFrentes(); const f=h.chefao?S.jog:h.fac; const C=chefao(); const qg=C&&C.vivo?C.qg:-1;
  const L=G.terrsDe(f).filter(i=>i!==qg&&h.fr[i]).map(i=>Object.assign({i},h.fr[i])).sort((a,b)=>T[b.i].p-T[a.i].p);
  return {conselho:L.slice(0,3),frentes:L.slice(3)}; };
/* ---------------- títulos ---------------- */
const TIT_LIDER={trafico:[[1,'Chefão'],[8,'Chefão respeitado'],[14,'Chefe do comando'],[21,'Dono do Rio'],[27,'Lenda do Rio']],milicia:[[1,'Chefe da milícia'],[10,'Comandante da milícia'],[21,'Senhor da Zona Oeste'],[27,'Lenda da Zona Oeste']]};
G.tituloPerso=function(n){ const S=G.S; if(!S) return null; const J=G.jog(); if(J.tipo==='policia') return null;
  const h=H(); if(h&&!h.exilio) return G.rankNome(h.rank);
  const lider=S.lider||(!h&&S.jog<5); if(lider){ const L=TIT_LIDER[tipoJ()]; let t=L[0][1]; L.forEach(x=>{ if(n>=x[0]) t=x[1]; }); return t; }
  return null; };
/* ---------------- efeitos do cargo ---------------- */
G.addMod('operacao',(d,cand)=>{ const S=G.S,h=H(); if(!h||d!==S.jog||h.exilio) return 1; return [.75,.9,1.05,1.2][h.rank]; });
const medo0=G.medo; G.medo=function(j,f){ let m=medo0?medo0(j,f):1; const S=G.S; if(ativo()&&S.t[j].d===S.jog) m*=[.8,.95,1.1][H().rank]; return m; };
/* relações seguem as do chefão */
function syncRel(){ const S=G.S,h=H(); if(!ativo()) return; X.setRel(S.jog,h.fac,'alianca');
  S.facs.forEach(F=>{ if(F.id===h.fac||F.id===S.jog) return; const rp=G.rel(h.fac,F.id); if(h.relP[F.id]!==rp){ const k=[h.fac,F.id].sort((a,b)=>a-b).join('-'); const e=S.rel[k]; X.setRel(S.jog,F.id,rp,e?e.dias:0); h.relP[F.id]=rp; } }); }
G.on('diplomacia',d=>{ const S=G.S,h=H(); if(!ativo()||d.f!==S.jog||h.rank<2) return; if(d.aceito||d.tipo==='guerra'){ const k=[S.jog,d.o].sort((a,b)=>a-b).join('-'); const e=S.rel[k]; if(e){ X.setRel(h.fac,d.o,e.e,e.dias); h.relP[d.o]=e.e; } } });
G.hierDiplo=function(){ const S=G.S,h=H(); if(!ativo()) return null; const C=chefao(); if(h.rank>=2) return '<div class="sub" style="margin-bottom:6px">Como '+esc(G.rankNome())+', você fala pela facção. O que você fechar vale para '+esc(S.facs[h.fac].nome)+' inteira.</div>';
  let x='<div class="sec">Facções</div><div class="card sub">Quem decide guerra e paz em '+esc(S.facs[h.fac].nome)+' é '+esc(C&&C.vivo?C.nome:'o conselho')+'. Você segue as alianças e as guerras do chefão. Chegue ao conselho ('+esc(G.rankNome(2))+') para ter voz na diplomacia.</div>';
  S.facs.filter(o=>o.id!==S.jog&&o.id!==h.fac&&o.viva&&o.tipo!=='policia').forEach(o=>{ const r=G.rel(S.jog,o.id); x+='<div class="card lin"><div class="grow"><b>'+esc(o.nome)+'</b><div class="sub">'+G.terrsDe(o.id).length+' comunidades</div></div><b class="'+(r==='guerra'?'r':(r==='alianca'?'g':'a'))+'">'+({guerra:'Guerra',tregua:'Trégua',alianca:'Aliança',neutro:'Neutro'}[r]||r)+'</b></div>'; });
  return x; };
/* ---------------- conceito pelos fatos ---------------- */
G.on('invasao',res=>{ const S=G.S,h=H(); if(!ativo()||res.ok===false) return;
  if(res.def===S.jog){ if(res.venceu){ conc(-6,'perdeu '+T[res.alvo].n); h.perdidas++; } else conc(2); }
  if(res.atac===S.jog&&res.venceu){ if(res.def>=0&&G.rel(h.fac,res.def)==='guerra') conc(3); else conc(1); }
  if(res.atac===S.jog&&res.esq){ const ps=res.esq.map(id=>G.S.esq.L.find(q=>q.id===id)).filter(q=>q&&q.f===h.fac); if(ps.length) conc(res.venceu?2:-4,res.venceu?null:'o bonde da facção voltou derrotado'); }
});
G.on('operacao',res=>{ const S=G.S; if(!ativo()||res.f!==S.jog) return; if(res.venceu) conc(-2); else conc(3); });
/* ---------------- caixinha ---------------- */
function cobrarCaixinha(){ const S=G.S,h=H(),J=G.jog(); const pct=PCT[h.rank]; const v=Math.round((h.sem*pct+h.divida)/100)*100;
  const bateu=h.sem>=h.meta; if(bateu){ conc(5,'bateu a meta da semana'); }
  h.ultSem={v:h.sem,meta:h.meta,bateu}; h.meta=Math.max(5000,Math.round(h.sem*1.12/500)*500); h.sem=0; h.venc=S.dia+7;
  if(v<=0) return; h.dev={v,d:S.dia};
  G.fone.enviar(cF(),'Fechou a semana. A caixinha da facção é '+R$(v)+' ('+Math.round(pct*100)+'% do que entrou'+(h.divida?' mais o atrasado':'')+'). '+(bateu?'Vi que tu bateu a meta. É assim.':'Não bateu a meta. Fica esperto.'),{ops:['Pagar '+R$(v),'Pagar metade e segurar o resto','Pedir prazo'],ac:'hier',dd:{k:'caixa'},prazo:2,pad:0}); }
G.pagarCaixinha=function(modo){ const S=G.S,h=H(),J=G.jog(); if(!h||!h.dev) return {ok:false,msg:'Nada a pagar.'}; const v=h.dev.v, P=S.facs[h.fac];
  if(modo==='tudo'){ if(J.caixa<v) { h.divida=v; h.dev=null; conc(-10,'não tinha a caixinha'); return {ok:false,msg:'Sem dinheiro. Virou dívida.',txt:'Tá sem? Então vira dívida. Semana que vem vem junto.'}; }
    J.caixa-=v; P.caixa+=v; h.dev=null; h.divida=0; h.pagas++; conc(6,'caixinha em dia'); return {ok:true,txt:'Recebido. Tamo junto.'}; }
  if(modo==='metade'){ const m=Math.round(v/2/100)*100; if(J.caixa<m){ h.divida=v; h.dev=null; conc(-10,'não tinha a caixinha'); return {ok:false,txt:'Nem metade? Vira dívida.'}; }
    J.caixa-=m; P.caixa+=m; h.dev=null; h.divida=0; h.skim++; h.pagas++;
    const C=chefao(); const pego=X.rnd()<(C&&C.per==='paranoico'?.6:.4);
    if(pego){ const multa=Math.min(J.caixa,v); J.caixa-=multa; P.caixa+=multa; conc(-20,'pego escondendo a caixinha'); return {ok:true,pego:true,txt:'Tu achou que eu não ia saber quanto entrou aí? Paga o resto e mais a multa. Já tirei '+R$(multa)+'. Da próxima não tem conversa.'}; }
    conc(-2); return {ok:true,txt:'Veio menos que eu esperava. Vou ficar de olho.'}; }
  h.divida=v; h.dev=null; conc(-8,'atrasou a caixinha'); return {ok:true,txt:'Prazo eu dou uma vez. Semana que vem vem dobrado.'}; };
/* ---------------- ordens do chefão ---------------- */
function vizAlvos(){ const S=G.S,h=H(); const mine=G.terrsDe(S.jog); const set=new Set(); mine.forEach(i=>T[i].v.forEach(j=>{ const d=S.t[j].d; if(d===S.jog||d===h.fac||S.t[j].fora) return; if(d>=0&&(G.ehPolicia(d)||G.rel(h.fac,d)==='alianca'||G.rel(h.fac,d)==='tregua')) return; set.add(j); })); return [...set]; }
function novaOrdem(){ const S=G.S,h=H(),J=G.jog(),C=chefao(); if(!C||!C.vivo) return; const mine=G.terrsDe(S.jog); if(!mine.length) return;
  const tipos=[]; const alv=vizAlvos(); if(alv.length) tipos.push('tomar','tomar'); tipos.push('arrego','carga','segurar','lucro','reforco');
  if(C.per==='agressivo'&&alv.length) tipos.push('tomar'); if(C.per==='negociador') tipos.push('lucro','arrego'); if(C.per==='paranoico') tipos.push('segurar');
  if(h.rank>=1){ const rv=S.facs.filter(F=>F.viva&&F.id!==h.fac&&F.id!==S.jog&&F.tipo!=='policia'&&G.rel(h.fac,F.id)==='guerra'&&S.chefes[F.id]&&S.chefes[F.id].vivo&&S.chefes[F.id].qg>=0&&T[S.chefes[F.id].qg].v.some(j=>S.t[j].d===S.jog)); if(rv.length) tipos.push('chefe'); }
  const tp=pick(tipos); const o={tp,ini:S.dia}; let txt='';
  if(tp==='tomar'){ const L=alv.sort((a,b)=>G.forcaDefesa(a)-G.forcaDefesa(b)).slice(0,3); o.alvo=pick(L); o.ate=S.dia+5; o.conc=14; o.rec=Math.round((3000+T[o.alvo].p*.4)/500)*500; const d=S.t[o.alvo].d;
    txt='Toma '+T[o.alvo].n+' até '+diaSem(o.ate)+' (dia '+o.ate+'). '+(d<0?'Lá é bonde independente, tá fraco.':'É área de '+S.facs[d].nome+'. Quero a nossa bandeira lá.'); }
  else if(tp==='arrego'){ const b=T[mine[0]].b; o.b=b; o.ate=S.dia+7; o.conc=10; o.rec=4000; txt='Segura o arrego do '+BAT[b].n+' até '+diaSem(o.ate)+' (dia '+o.ate+'). Não quero viatura subindo na tua área por falta de pagamento.'; }
  else if(tp==='carga'){ const i=mine.sort((a,b)=>S.t[b].sol-S.t[a].sol)[0]; o.t=i; o.n=Math.max(4,Math.round(S.t[i].sol*.8)); o.ate=S.dia+3; o.conc=10; o.rec=0; txt='Vai chegar uma carga em '+T[i].n+'. Recebe e segura até '+diaSem(o.ate)+' (dia '+o.ate+'): '+o.n+' soldados lá e nada de polícia entrando. Uma parte das armas fica contigo.'; }
  else if(tp==='segurar'){ o.ate=S.dia+7; o.base=h.perdidas; o.conc=10; o.rec=8000; txt='Os alemão tão rondando. Segura tua área a semana toda, até '+diaSem(o.ate)+' (dia '+o.ate+'). Não quero perder um beco.'; }
  else if(tp==='lucro'){ const m=Math.max(4000,Math.round((J.ultRec||2000)*5*1.2/500)*500); o.meta=m; o.prog=0; o.ate=S.dia+5; o.conc=8; o.rec=0; txt='A facção precisa de dinheiro. Quero ver '+R$(m)+' entrando nas tuas bocas até '+diaSem(o.ate)+' (dia '+o.ate+').'; }
  else if(tp==='reforco'){ o.n=4+h.rank*2; o.ate=S.dia+1; o.conc=8; o.rec=0; txt='Manda '+o.n+' soldados pro QG em '+(C.qg>=0?T[C.qg].n:'—')+'. É pra hoje.'; }
  else if(tp==='chefe'){ const rv=S.facs.filter(F=>F.viva&&F.id!==h.fac&&F.id!==S.jog&&F.tipo!=='policia'&&G.rel(h.fac,F.id)==='guerra'&&S.chefes[F.id]&&S.chefes[F.id].vivo&&S.chefes[F.id].qg>=0&&T[S.chefes[F.id].qg].v.some(j=>S.t[j].d===S.jog)); const R0=pick(rv); o.f=R0.id; o.ate=S.dia+12; o.conc=25; o.rec=30000; txt='Tu tá colado no QG de '+S.chefes[o.f].nome+' em '+T[S.chefes[o.f].qg].n+'. Derruba ele até o dia '+o.ate+' e tu ganha meu respeito de vez.'; }
  o.txt=txt; h.proxOrdem=S.dia+30;
  G.fone.enviar(cF(),txt,{ops:['Missão dada é missão cumprida','Agora não dá'],ac:'hier',dd:{k:'ordem',o},prazo:2,pad:0}); }
function aceitarOrdem(o){ const S=G.S,h=H(); o.ini=S.dia; if(o.tp!=='reforco'&&o.tp!=='chefe') o.ate=Math.max(o.ate,S.dia+2);
  if(o.tp==='reforco'){ const livres=G.terrsDe(S.jog).reduce((a,i)=>a+Math.max(0,S.t[i].sol-2),0); if(livres<o.n){ h.ordem=o; return falhar('não tinha os soldados'); }
    let r=o.n; G.terrsDe(S.jog).sort((a,b)=>S.t[b].sol-S.t[a].sol).forEach(i=>{ const k=Math.min(r,Math.max(0,S.t[i].sol-2)); S.t[i].sol-=k; r-=k; }); const C=chefao(); if(C.qg>=0) S.t[C.qg].sol+=o.n; h.ordem=o; return cumprir(); }
  if(o.tp==='carga'){ X.log('A carga da facção chegou em '+T[o.t].n+'. Segure até o dia '+o.ate+'.','faccao',{t:o.t,img:'blindado'}); }
  h.ordem=o; return {txt:'Fechou. Tô esperando.'}; }
function cumprir(){ const S=G.S,h=H(),J=G.jog(),o=h.ordem; h.ordem=null; h.ok++; h.proxOrdem=S.dia+RI(3,5); conc(o.conc,'ordem cumprida'); if(o.rec) J.caixa+=o.rec; if(G.xp) G.xp(60+o.conc*3,'ordem');
  if(o.tp==='carga'){ J.ars.ar15=(J.ars.ar15||0)+2; J.ars.ak47=(J.ars.ak47||0)+1; J.eq.granada=(J.eq.granada||0)+3; }
  if(G.missProg) G.missProg('ordens',1);
  G.fone.enviar(cF(),G.vari(['Isso aí. Serviço bem feito.','Tô vendo teu trabalho. Continua assim.','Falou e fez. É disso que a facção precisa.','Missão cumprida sem barulho. Gostei.','É assim que se sobe na facção. Segue firme.','Foi limpo e foi rápido. Anotei teu nome.'])+(o.rec?' Mandei '+R$(o.rec)+' pra ti.':'')+(o.tp==='carga'?' Ficou contigo: 2 AR-15, 1 AK-47 e 3 granadas.':''),{});
  X.log('Ordem do chefão cumprida: '+o.txt.split('.')[0]+'.','faccao',{img:'dinheiro'}); return {}; }
function falhar(m){ const S=G.S,h=H(),o=h.ordem; h.ordem=null; h.falhas++; h.proxOrdem=S.dia+RI(3,5); conc(-12,'falhou na ordem: '+m);
  G.fone.enviar(cF(),G.vari(['Te dei uma missão e tu falhou. Isso fica anotado.','Não cumpriu. Eu não esqueço.','Falhou comigo. Da próxima vez pensa duas vezes antes de dizer sim.','Esperava mais. A facção não paga pra ouvir desculpa.','Missão perdida é prejuízo pra todo mundo. Vê se não repete.']),{}); return {}; }
function checarOrdem(){ const S=G.S,h=H(),J=G.jog(),o=h.ordem; if(!o) return;
  if(o.tp==='tomar'){ if(S.t[o.alvo].d===S.jog) return cumprir(); if(S.dia>o.ate) return falhar(T[o.alvo].n+' não foi tomada'); }
  else if(o.tp==='arrego'){ if(S.dia>=o.ini+2&&!G.temArrego(S.jog,o.b)) return falhar('o arrego do '+BAT[o.b].n+' caiu'); if(S.dia>=o.ate) return cumprir(); }
  else if(o.tp==='carga'){ const t=S.t[o.t]; if(t.d!==S.jog) return falhar('a carga se perdeu'); if(t.ocup>0) return falhar('a polícia achou a carga'); if(t.sol<o.n) return falhar('faltou soldado segurando a carga'); if(S.dia>=o.ate) return cumprir(); }
  else if(o.tp==='segurar'){ if(h.perdidas>o.base) return falhar('perdeu área'); if(S.dia>=o.ate) return cumprir(); }
  else if(o.tp==='lucro'){ o.prog+=J.ultRec||0; if(o.prog>=o.meta) return cumprir(); if(S.dia>o.ate) return falhar('não entrou o dinheiro'); }
  else if(o.tp==='chefe'){ if(S.hist.quedas.some(q=>q.f===o.f&&q.d>=o.ini&&q.quem==='jog')) return cumprir(); if(S.dia>o.ate) return falhar('o chefe rival segue de pé'); } }
/* ---------------- promoção e punição ---------------- */
function passarFavelas(n){ const S=G.S,h=H(); const C=chefao(); const qg=C&&C.vivo?C.qg:-1; const mine=new Set(G.terrsDe(S.jog)); const out=[];
  for(let k=0;k<n;k++){ let L=G.terrsDe(h.fac).filter(i=>i!==qg&&T[i].v.some(j=>S.t[j].d===S.jog)); if(!L.length) L=G.terrsDe(h.fac).filter(i=>i!==qg); if(!L.length) break; const i=L.sort((a,b)=>T[b].p-T[a].p)[0]; S.t[i].d=S.jog; S.t[i].qg=false; out.push(i); delete h.fr[i];
    G.jog().ars.pistola380=(G.jog().ars.pistola380||0)+Math.ceil(S.t[i].sol*.6); G.jog().ars.ar15=(G.jog().ars.ar15||0)+1; }
  return out; }
function promover(){ const S=G.S,h=H(); h.rank++; h.desde=S.dia; h.conc=55; const L=passarFavelas(2); const C=chefao();
  X.log('PROMOÇÃO: '+G.jog().chefe+' agora é '+G.rankNome()+' de '+S.facs[h.fac].nome+'.'+(L.length?' Recebeu '+L.map(i=>T[i].n).join(' e ')+'.':''),'faccao',{img:'dinheiro',manchete:true});
  G.fone.enviar(cF(),'Tu mostrou serviço. A partir de hoje tu é '+G.rankNome()+'. '+(L.length?'Tô te passando '+L.map(i=>T[i].n).join(' e ')+'. ':'')+(h.rank===1?'Agora pode montar teu esquadrão e pedir armas e o bonde da facção quando precisar.':'Agora tu senta no conselho. Fala comigo antes de fechar qualquer acordo.'),{});
  if(G.xp) G.xp(200,'promocao'); }
function rebaixar(){ const S=G.S,h=H(); const mine=G.terrsDe(S.jog).filter(i=>!S.t[i].casa); let i=null; if(mine.length&&G.terrsDe(S.jog).length>1){ i=mine.sort((a,b)=>T[b].p-T[a].p)[0]; S.t[i].d=h.fac; }
  if(h.rank>0) h.rank--; h.desde=S.dia; return i; }
function punir(){ const S=G.S,h=H(),J=G.jog(),P=S.facs[h.fac]; h.pun++; h.punido=S.dia;
  if(h.conc<=0||h.pun>=4){ h.cobranca=S.dia; G.fone.enviar(cF(),'Acabou pra ti. Tu sabe como funciona: quem deve, paga. Os meninos tão subindo.',{ops:['Aceitar a cobrança','Fugir com a tropa'],ac:'hier',dd:{k:'cobra'},prazo:2,pad:1});
    X.log(G.jog().chefe+' vai ser cobrado pela própria facção.','faccao',{img:'barricada',manchete:true}); return; }
  if(h.rank>0||G.terrsDe(S.jog).length>1){ const ant=G.rankNome(); const i=rebaixar(); h.conc=28;
    G.fone.enviar(cF(),(h.rank<RANK.trafico.length-1&&ant!==G.rankNome()?'Tu não é mais '+ant+'. ':'')+(i!=null?'E '+T[i].n+' volta pra mão de outro frente. ':'')+'Mostra serviço ou da próxima é pior.',{});
    X.log('PUNIÇÃO: o chefão '+(ant!==G.rankNome()?'rebaixou '+J.chefe+' para '+G.rankNome():'puniu '+J.chefe)+(i!=null?' e tirou '+T[i].n:'')+'.','faccao',{img:'barricada'}); return; }
  const multa=Math.max(3000,Math.round(J.caixa*.3/100)*100); if(J.caixa>=multa){ J.caixa-=multa; P.caixa+=multa; } else { const ts=G.terrsDe(S.jog); ts.forEach(i=>{ S.t[i].sol=Math.max(1,Math.round(S.t[i].sol*.7)); }); }
  h.conc=25; G.fone.enviar(cF(),'Multa de '+R$(multa)+'. É o preço de não mostrar serviço. Da próxima tu perde o morro.',{}); X.log('PUNIÇÃO: multa de '+R$(multa)+' do chefão.','faccao',{img:'barricada'}); }
function checarCargo(){ const S=G.S,h=H(); const C=chefao();
  if(h.rank<2&&h.conc>=75&&S.dia-h.desde>=8&&h.ok>=h.rank+1) return promover();
  if(h.conc<22&&S.dia-h.aviso>=7&&h.conc>=12){ h.aviso=S.dia; G.fone.enviar(cF(),'Tá devendo serviço. Ou melhora ou eu resolvo do meu jeito.',{}); }
  if(h.conc<12&&S.dia-h.punido>=6&&!h.cobranca) punir(); }
AC_init();
function AC_init(){ const AC=G.fone&&G.fone.AC; if(!AC) return; AC.hier=function(m,k){ const S=G.S,h=H(); if(!h) return {}; const d=m.dd||{};
  if(d.k==='caixa'){ if(!h.dev) return {txt:'Já tá certo.'}; const r=G.pagarCaixinha(['tudo','metade','prazo'][k]); return {txt:r.txt}; }
  if(d.k==='ordem'){ if(!ativo()) return {}; if(k===0) return aceitarOrdem(d.o); h.proxOrdem=S.dia+3; conc(-5,'recusou uma ordem'); return {txt:'Anotado. Não esquece que tu me deve.'}; }
  if(d.k==='cobra'){ if(k===0){ S.fim='cobrado'; X.log('Fim da linha: '+G.jog().chefe+' foi cobrado pela facção.','fim'); return {txt:'...'}; } return exilar(); }
  if(d.k==='suc'){ if(k===0) return tornarChefao('sucessao'); conc(5); return {txt:'Beleza. O conselho escolhe outro.',sis:false}; }
  return {}; }; }
G.on('normalizar',()=>{ if(G.fone&&G.fone.AC&&!G.fone.AC.hier) AC_init(); });
function exilar(){ const S=G.S,h=H(),J=G.jog(),P=S.facs[h.fac]; h.exilio=true; h.cobranca=null; J.sub=null; J.nome='Bonde do '+J.chefe; J.sigla='EU'; J.cor='#e8eaee';
  G.terrsDe(J.id).forEach(i=>{ S.t[i].sol=Math.max(1,Math.round(S.t[i].sol*.6)); });
  X.setRel(J.id,h.fac,'guerra'); const C=chefao(); if(C){ C.rancor=90; C.furia=3; }
  X.log('RACHA: '+J.chefe+' rompeu com '+P.nome+' e agora anda por conta própria como '+J.nome+'.','faccao',{img:'barricada',manchete:true});
  return {txt:'Tu escolheu. Agora é guerra.'}; }
G.exilar=exilar;
/* chefão no topo: sucessão ou golpe */
function tornarChefao(modo){ const S=G.S,h=H(),J=G.jog(),P=S.facs[h.fac]; if(!P.viva) return {};
  const C=chefao(); const antigo=C?C.nome:P.chefe; const ts=G.terrsDe(P.id); ts.forEach(i=>{ S.t[i].d=J.id; S.t[i].qg=false; });
  J.caixa+=Math.round(Math.max(0,P.caixa)*.6); for(const k in P.ars) J.ars[k]=(J.ars[k]||0)+P.ars[k]; for(const k in P.eq) J.eq[k]=(J.eq[k]||0)+P.eq[k]; if(P.apr){ J.apr=J.apr||{}; for(const k in P.apr) J.apr[k]=(J.apr[k]||0)+P.apr[k]; }
  if(S.arrego[P.id]){ S.arrego[J.id]=S.arrego[J.id]||{}; for(const b in S.arrego[P.id]) S.arrego[J.id][b]=Math.max(S.arrego[J.id][b]||0,S.arrego[P.id][b]); }
  S.facs.forEach(F=>{ if(F.tipo==='policia'&&F.esquema&&F.esquema[P.id]){ F.esquema[J.id]=F.esquema[P.id]; delete F.esquema[P.id]; } });
  if(S.esq) S.esq.L.forEach(q=>{ if(q.f===P.id) q.f=J.id; });
  S.facs.forEach(F=>{ if(F.id!==P.id&&F.id!==J.id){ const e=S.rel[[P.id,F.id].sort((a,b)=>a-b).join('-')]; if(e) X.setRel(J.id,F.id,e.e,e.dias); } });
  P.viva=false; P.ultimo=true; if(C){ C.vivo=false; C.caos=0; } J.sub=null; J.cor=P.cor; J.nome=P.nome; h.rank=3; h.chefao=true; h.modo=modo; h.desde=S.dia; h.ordem=null; h.dev=null; if(modo==='golpe') h.golpeOk=true;
  if(modo==='golpe') S.hist.quedas.push({d:S.dia,f:P.id,nome:antigo,quem:'golpe',modo:'golpe'});
  X.log((modo==='golpe'?'GOLPE EM '+P.nome.toUpperCase()+': ':'NOVO CHEFÃO: ')+J.chefe+' assume o comando de '+P.nome+(modo==='golpe'?' e derruba '+antigo:' depois da queda de '+antigo)+'. '+ts.length+' comunidades passam para a mão dele.','faccao',{img:'barricada',manchete:true});
  G.fone.enviar('braco','Chefe. Agora é tu que manda em tudo. Os frentes tão esperando a primeira ordem.',{}); if(G.xp) G.xp(400,'chefao');
  return {txt:'O comando é teu.'}; }
G.tornarChefao=tornarChefao;
G.on('chefeCaiu',d=>{ const S=G.S,h=H(); if(!ativo()||d.f!==h.fac) return; const C=chefao();
  if((h.rank>=2&&h.conc>=50)||(h.rank===1&&h.conc>=70&&X.rnd()<.4)){ G.fone.enviar('braco','Chefe, '+(d.modo==='preso'?'prenderam':'derrubaram')+' o chefão. O conselho tá reunido e o teu nome tá na mesa. Assume?',{ops:['Assumir o comando','Deixa outro assumir'],ac:'hier',dd:{k:'suc'},prazo:2,pad:0}); }
  else X.log('O conselho de '+S.facs[h.fac].nome+' vai escolher o novo chefão. '+G.jog().chefe+' ainda não tem peso para isso.','faccao',{img:'barricada'}); });
G.on('faccaoCaiu',d=>{ const S=G.S,h=H(); if(!h||h.chefao||h.exilio||d.f!==h.fac) return; h.chefao=true; h.rank=3; G.jog().sub=null; G.jog().nome=S.facs[d.f].nome; X.log('Com a queda de '+S.facs[d.f].nome+', '+G.jog().chefe+' ficou com o que sobrou e manda sozinho.','faccao',{manchete:true}); });
G.chanceGolpe=function(){ const S=G.S,h=H(); const fr=G.frentes(); const ap=fr.conselho.concat(fr.frentes).filter(x=>x.apoio).length; const js=G.soldadosFac(S.jog), ps=G.soldadosFac(h.fac);
  return {p:clamp(.1+.13*ap+.35*js/(js+ps+1)-(chefao()&&chefao().per==='paranoico'?.05:0),.05,.85),ap}; };
G.conversar=function(i){ const S=G.S,h=H(),J=G.jog(); const x=h.fr[i]; if(!x||x.apoio) return {ok:false}; const c=8000; if(J.caixa<c) return {ok:false,msg:'Precisa de '+R$(c)+'.'}; J.caixa-=c;
  const C=chefao(); const p=clamp(.3+h.conc/250-x.leal/250+(x.conv||0)*.08,.05,.8); x.conv=(x.conv||0)+1;
  if(X.rnd()<p){ x.apoio=true; return {ok:true,apoio:true,msg:x.n+' fecha contigo.'}; }
  x.leal=clamp(x.leal+4,0,100); if(X.rnd()<(C&&C.per==='paranoico'?.3:.15)){ conc(-15,x.n+' contou ao chefão que você anda conversando'); G.fone.enviar(cF(),'Tô sabendo que tu anda fazendo reunião sem mim. Cuidado com o que tu pensa.',{}); return {ok:true,vazou:true,msg:x.n+' recusou e contou ao chefão.'}; }
  return {ok:true,msg:x.n+' não quis saber.'}; };
G.golpe=function(){ const S=G.S,h=H(); if(!ativo()||h.rank<2) return {ok:false,msg:'Só quem senta no conselho tenta isso.'}; const g=G.chanceGolpe();
  if(X.rnd()<g.p){ tornarChefao('golpe'); return {ok:true,venceu:true}; }
  G.terrsDe(S.jog).forEach(i=>{ S.t[i].sol=Math.max(1,Math.round(S.t[i].sol*.5)); }); h.conc=0;
  X.log('GOLPE FRACASSADO em '+S.facs[h.fac].nome+': '+G.jog().chefe+' tentou derrubar o chefão e perdeu metade da tropa.','faccao',{img:'barricada',manchete:true});
  Object.values(h.fr).forEach(x=>x.apoio=false); punir(); return {ok:true,venceu:false}; };
G.pedirArmas=function(){ const S=G.S,h=H(),J=G.jog(),P=S.facs[h.fac]; if(!ativo()||h.rank<1) return {ok:false,msg:'Ainda não.'}; if(S.dia<h.armasAte) return {ok:false,msg:'O chefão manda armas de novo no dia '+h.armasAte+'.'};
  const q=h.rank>=2?4:2; const L=[]; ['ak47','ar15','fal'].forEach(k=>{ const n=Math.min(P.ars[k]||0,q-L.length); if(n>0){ P.ars[k]-=n; J.ars[k]=(J.ars[k]||0)+n; L.push(n+' '+k.toUpperCase().replace('AK47','AK-47').replace('AR15','AR-15')); } });
  if(!L.length) return {ok:false,msg:'O arsenal da facção tá vazio.'}; h.armasAte=S.dia+7; if(h.rank<2) conc(-3); G.fone.enviar(cF(),'Mandei '+L.join(', ')+'. Usa bem.',{}); return {ok:true,msg:'Chegou: '+L.join(', ')+'.'}; };
/* ---------------- dia a dia ---------------- */
G.on('diaNovo',()=>{ const S=G.S,h=H(); if(!h) return; garantirFrentes(); if(!ativo()) return; const J=G.jog(); const C=chefao();
  syncRel(); h.sem+=J.ultRec||0;
  if(C&&C.vivo){ if(h.chefeNome&&h.chefeNome!==C.nome){ h.conc=Math.max(30,Math.round(h.conc*.6)); G.fone.enviar(cF(),'Aqui é '+C.nome+'. Agora quem manda sou eu. O que tu fez com o antigo não vale nada comigo. Mostra serviço de novo.',{}); } h.chefeNome=C.nome; }
  if(S.dia>=h.venc&&!h.dev) cobrarCaixinha();
  checarOrdem(); if(!h.ordem&&S.dia>=h.proxOrdem&&!G.foneTem('hier')) novaOrdem();
  if(h.conc>70) h.conc-=.3;
  checarCargo();
  // rivais tratam conforme o cargo
  if(!h.falou[h.rank]&&S.dia>4&&X.rnd()<.3){ const rv=S.facs.find(F=>F.viva&&F.id!==h.fac&&F.id!==S.jog&&F.tipo!=='policia'&&G.rel(S.jog,F.id)==='guerra'&&S.chefes[F.id]&&S.chefes[F.id].vivo); if(rv){ h.falou[h.rank]=1; const nm=S.chefes[rv.id].nome;
    G.fone.enviar('f'+rv.id,[ 'Tu é só frente de '+S.facs[h.fac].nome+'. Nem perco meu tempo contigo. Manda teu chefe falar comigo.','Ouvi dizer que agora tu é '+G.rankNome()+'. Subiu, né? Quanto mais alto, maior a queda.','Agora tu senta no conselho de '+S.facs[h.fac].nome+'. Então tu também responde pelo que teu chefe faz.' ][h.rank],{}); } }
  if(C&&C.vivo&&X.rnd()<.04){ const fr=G.frentes().frentes; if(fr.length){ const x=pick(fr); X.log('Em '+S.facs[h.fac].nome+', o chefão '+(X.rnd()<.5?'cobrou':'elogiou')+' o frente '+x.n+' de '+T[x.i].n+'.','faccao',{t:x.i}); } }
});
/* ---------------- celular ---------------- */
if(G.fone){ const ant=G.fone.extraInfo; G.fone.extraInfo=c=>{ if(ant){ const x=ant(c); if(x) return x; } const h=H(); if(h&&c==='f'+h.fac&&!h.chefao){ const C=chefao(),F=G.S.facs[h.fac]; if(C) return {n:C.nome,f:'img/chefes2/c'+C.foto+'.webp',sub:(h.exilio?'Ex-chefão · ':'Seu chefão · ')+F.nome,cor:F.cor,chefe:h.fac}; } return null; }; }
/* ---------------- bonde da facção nas invasões ---------------- */
const TA=window.TATICO=window.TATICO||{fontes:[]};
TA.fontes.push({ html(i){ const S=G.S,h=H(); if(!ativo()||h.rank<1||!S.esq) return ''; const L=S.esq.L.filter(q=>q.viva&&q.f===h.fac&&q.fad<70&&q.ef>=3).slice(0,3); if(!L.length) return '';
    let x='<div class="sec" style="margin-top:6px">Bonde da facção (pedir ao chefão)</div><div class="un-chips">'; L.forEach(q=>{ const on=G._sel.esq.includes(q.id); x+='<button class="un-chip'+(on?' on':'')+'" data-pq="'+q.id+'"><img src="img/eqp/e'+q.emb+'.webp" alt=""><span><b>'+esc(q.nome)+'</b><small>'+q.ef+' homens · da facção</small></span></button>'; }); return x+'</div>'; },
  ligar(el,re){ el.querySelectorAll('[data-pq]').forEach(b=>b.onclick=()=>{ const id=+b.dataset.pq, Ls=G._sel.esq; const ps=new Set(G.S.esq.L.filter(q=>q.f===H().fac).map(q=>q.id)); const x=Ls.indexOf(id); if(x>=0) Ls.splice(x,1); else { for(let k=Ls.length-1;k>=0;k--) if(ps.has(Ls[k])) Ls.splice(k,1); Ls.push(id); } som('clique'); re(); }); } });
/* ---------------- painel Facção ---------------- */
window.HIER={ aba(){ const S=G.S; return !!(S&&S.hier&&G.jog().tipo!=='policia'); } };
const CM=window.COMANDO=window.COMANDO||{partes:[]};
function barra(v){ const c=v>=70?'#4caf50':(v>=40?'#d6a12b':'#e0442b'); return '<div class="barra hi-bar"><i style="width:'+v+'%;background:'+c+'"></i></div>'; }
function rotConc(v){ return v>=80?'Moral alta com o chefão':v>=60?'Bem visto':v>=40?'Na média':v>=20?'Em dívida de serviço':'Na mira do chefão'; }
function txtOrdem(o){ const S=G.S; let p=''; if(o.tp==='lucro') p=' · '+R$(o.prog)+' de '+R$(o.meta); if(o.tp==='carga') p=' · '+S.t[o.t].sol+' de '+o.n+' soldados lá'; if(o.tp==='arrego') p=G.temArrego(S.jog,o.b)?' · arrego pago':' · <span class="r">arrego não pago</span>';
  return esc(o.txt)+'<div class="sub">Prazo: dia '+o.ate+' ('+diaSem(o.ate)+')'+p+' · vale +'+o.conc+' de conceito'+(o.rec?' e '+R$(o.rec):'')+'</div>'; }
function noArv(img,nome,cargo,extra,cls){ return '<div class="hi-no'+(cls?' '+cls:'')+'"><img src="'+img+'" alt=""><div class="grow"><b>'+esc(nome)+'</b><small>'+cargo+'</small>'+(extra||'')+'</div></div>'; }
CM.partes.unshift({
  html(){ const S=G.S,h=H(),J=G.jog(); if(!h||J.tipo==='policia') return ''; const F=S.facs[h.fac], C=chefao(); let x='';
    const meus=G.terrsDe(S.jog); const fotoJ='img/chefes2/c'+J.foto+'.webp';
    if(h.exilio){ return '<div class="hi-card"><b class="hi-t">Por conta própria</b><div class="sub">Você rompeu com '+esc(F.nome)+'. '+esc(C&&C.vivo?C.nome:'O antigo comando')+' quer você morto. Agora você manda no seu bonde.</div></div>'; }
    x+='<div class="hi-card"><div class="lin"><img class="hi-eu" src="'+fotoJ+'" alt=""><div class="grow"><small class="mu">'+esc(F.nome)+'</small><b class="hi-t">'+esc(G.rankNome())+'</b><div class="sub">'+esc(RDESC[tipoJ()][h.rank])+'</div></div></div>';
    if(!h.chefao){ x+='<div class="hi-lin"><span>Conceito com o chefão</span><b>'+Math.round(h.conc)+' · '+rotConc(h.conc)+'</b></div>'+barra(h.conc);
      x+='<div class="sub" style="margin-top:6px">'+(h.rank<2?'Próximo cargo: '+esc(G.rankNome(h.rank+1))+'. Precisa de conceito 75, '+(h.rank+1)+' ordem(ns) cumprida(s) ('+h.ok+' até agora) e '+Math.max(0,8-(S.dia-h.desde))+' dia(s) a mais no cargo.':'No conselho. O topo vem pela sucessão, se o chefão cair, ou por um golpe.')+'</div>'; }
    x+='</div>';
    if(!h.chefao){
      x+='<div class="sec">Caixinha da facção</div><div class="hi-card"><div class="un-kv"><div><small>Parte da facção</small><b>'+Math.round(PCT[h.rank]*100)+'%</b></div><div><small>Entrou na semana</small><b>'+R$(h.sem)+'</b></div><div><small>Meta da semana</small><b>'+R$(h.meta)+'</b></div></div>';
      x+='<div class="sub" style="margin-top:6px">'+(h.dev?'<b class="a">Caixinha cobrada: '+R$(h.dev.v)+'</b>':'Próxima cobrança no dia '+h.venc+' ('+diaSem(h.venc)+'): cerca de '+R$(h.sem*PCT[h.rank]+h.divida))+(h.divida&&!h.dev?' · <span class="r">dívida de '+R$(h.divida)+'</span>':'')+'</div>';
      if(h.dev) x+='<div class="acoes"><button class="bt sm pri" data-cm="hpag">Pagar '+R$(h.dev.v)+'</button><button class="bt sm" data-cm="hmet">Pagar metade</button></div>';
      x+='</div><div class="sec">Ordem do chefão</div><div class="hi-card">'+(h.ordem?txtOrdem(h.ordem):'<div class="sub">Sem ordem agora. O chefão manda a próxima pelo celular.</div>')+'</div>';
      if(h.rank>=1) x+='<div class="sec">Recursos da facção</div><div class="hi-card"><div class="sub">O bonde de elite da facção aparece na tela de invasão para você pedir. '+(h.rank>=2?'Você também fala pela facção na aba Acordos.':'Diplomacia ainda é com o chefão.')+'</div><div class="acoes"><button class="bt sm amb" data-cm="harm"'+(S.dia<h.armasAte?' disabled':'')+'>Pedir armas ao chefão'+(S.dia<h.armasAte?' (dia '+h.armasAte+')':'')+'</button></div></div>';
    }
    // árvore
    const fr=G.frentes(); x+='<div class="sec">Hierarquia</div><div class="hi-arv">';
    if(h.chefao) x+=noArv(fotoJ,J.chefe,'Chefão geral · você','','eu');
    else x+=noArv('img/chefes2/c'+(C?C.foto:F.foto)+'.webp',C&&C.vivo?C.nome:'Cadeira vazia',(C&&C.vivo?'Chefão geral'+(G.PERS&&C.per?' · '+G.PERS[C.per].nome:'')+(C.qg>=0?' · QG em '+esc(T[C.qg].n):''):'O conselho escolhe o novo chefão'),'','top');
    x+='<div class="hi-niv"><small>Conselho</small>'; if(!h.chefao&&h.rank>=2) x+=noArv(fotoJ,J.chefe+' (você)',esc(G.rankNome())+' · '+meus.length+' comunidades','','eu');
    fr.conselho.forEach(c=>{ x+=noArv(c.foto,c.n,'Conselho · '+esc(T[c.i].n),(!h.chefao&&h.rank>=2?'<div class="hi-lin"><span>Lealdade '+c.leal+'</span>'+(c.apoio?'<b class="g">Fecha com você</b>':'<button class="bt sm" data-cm="hconv" data-i="'+c.i+'">Conversar · R$ 8 mil</button>')+'</div>':''),''); });
    x+='</div><div class="hi-niv"><small>Frentes</small>';
    if(!h.chefao&&h.rank<2) x+=noArv(fotoJ,J.chefe+' (você)',esc(G.rankNome())+' · '+esc(meus.map(i=>T[i].n).slice(0,3).join(', '))+(meus.length>3?' e mais '+(meus.length-3):''),'','eu');
    fr.frentes.slice(0,10).forEach(c=>{ x+=noArv(c.foto,c.n,'Frente · '+esc(T[c.i].n),(!h.chefao&&h.rank>=2?(c.apoio?'<b class="g" style="font-size:11px">Fecha com você</b>':'<button class="bt sm" data-cm="hconv" data-i="'+c.i+'" style="margin-top:4px">Conversar · R$ 8 mil</button>'):''),''); });
    if(fr.frentes.length>10) x+='<div class="sub" style="padding:4px 8px">e mais '+(fr.frentes.length-10)+' frentes</div>';
    x+='</div></div>';
    if(!h.chefao&&h.rank>=2){ const g=G.chanceGolpe(); x+='<div class="sec">Golpe</div><div class="hi-card"><div class="sub">Tomar o comando à força. Se der errado, você perde metade da tropa e vira alvo da própria facção.</div><div class="hi-lin" style="margin-top:6px"><span>Frentes com você: '+g.ap+'</span><b class="'+(g.p>=.5?'g':'r')+'">Chance '+Math.round(g.p*100)+'%</b></div><div class="acoes"><button class="bt sm pri" data-cm="hgolpe">Dar o golpe</button></div></div>'; }
    return x; },
  acao(a,ds,re){ let r=null;
    if(a==='hpag') r=G.pagarCaixinha('tudo'); else if(a==='hmet') r=G.pagarCaixinha('metade'); else if(a==='harm') r=G.pedirArmas(); else if(a==='hconv') r=G.conversar(+ds.i);
    else if(a==='hgolpe'){ const g=G.chanceGolpe(); UI().modal({img:'img/obj/barricada.webp',tit:'Dar o golpe',corpo:'<p>Chance de dar certo: <b>'+Math.round(g.p*100)+'%</b>. '+g.ap+' frente(s) fecham com você.</p><p class="sub">Se der errado, você perde metade da tropa e a facção vem te cobrar.</p>',ops:[{t:'Dar o golpe agora',cls:'pri',fn:()=>{ const r2=G.golpe(); som(r2.venceu?'vitoria':'tiroteio',1); X.salvar(); setTimeout(()=>UI().modal({img:'img/obj/barricada.webp',tit:r2.venceu?'O comando é seu':'O golpe falhou',corpo:'<p>'+(r2.venceu?'Os frentes fecharam com você. '+esc(G.jog().nome)+' agora tem um novo chefão.':'O chefão soube antes. Metade da sua tropa caiu e a facção vem te cobrar. Veja o celular.')+'</p>',ops:[{t:'Ok',cls:'pri',fn:()=>{ UI().atualizar&&UI().atualizar(); re(); if(window.FONE) FONE.avisarNovas(); }}]}),60); }},{t:'Agora não',fn:()=>{}}]}); return true; }
    else return false;
    if(r){ UI().toast(r.txt&&a!=='hconv'?r.txt:(r.msg||(r.ok?'Feito.':'Não deu.'))); if(r.ok) som('dinheiro'); } X.salvar(); re(); return true; }
});
/* ---------------- arco da história do frente ---------------- */
const ARCO_F=[
 {id:'batismo',tit:'O batismo',txt:'O chefão entrega a você a frente de um morro.'},
 {id:'caixinha',tit:'A caixinha',txt:'Pague a primeira caixinha da facção.'},
 {id:'servico',tit:'Mostrar serviço',txt:'Cumpra uma ordem do chefão.'},
 {id:'promo',tit:'Subindo',txt:'Seja promovido a gerente geral.'},
 {id:'mesa',tit:'O conselho',txt:'Ganhe um lugar no conselho da facção.'},
 {id:'trono',tit:'O trono',txt:'Chegue ao topo: pela sucessão, por um golpe ou rompendo com a facção.'},
 {id:'coroa',tit:'O Rei do Rio',txt:'Mande em um terço dos moradores de favela do mapa.'}];
if(G._arcoReg){
  G._arcoReg('batismo',()=>true,()=>{ const S=G.S,h=H(); if(!h) return; const C=chefao(); const i=G.terrsDe(S.jog)[0];
    G.fone.enviar(cF(),'Aqui é '+(C?C.nome:'o chefão')+'. A partir de hoje '+(i!=null?T[i].n:'o morro')+' é tua responsabilidade. Toda semana a caixinha da facção, '+Math.round(PCT[0]*100)+'% do que entrar. Segura a área, cumpre o que eu mandar e tu sobe. Vacilou, tu sabe.',{});
    G.fone.enviar('braco','Frente, é nós. Aqui funciona assim: quem manda é o chefão. Tu cuida do morro, paga a caixinha em dia e faz o que ele pedir. Conceito alto, tu ganha mais favela. Tudo na aba Facção.',{}); });
  G._arcoReg('caixinha',()=>!!(H()&&H().pagas>=1),()=>G.fone.enviar('braco','A caixinha foi. O chefão gosta de quem paga em dia.',{}));
  G._arcoReg('servico',()=>!!(H()&&H().ok>=1),()=>G.fone.enviar('braco','O nome da gente já tá chegando no conselho.',{}));
  G._arcoReg('promo',()=>!!(H()&&(H().rank>=1||H().chefao)),()=>G.fone.enviar('braco','Gerente geral. Agora tu pode montar teu próprio esquadrão.',{}));
  G._arcoReg('mesa',()=>!!(H()&&(H().rank>=2||H().chefao)),()=>G.fone.enviar('braco','Tu tá no conselho. Daqui pra cima só tem uma cadeira. Ou tu espera ela vagar, ou...',{}));
  G._arcoReg('trono',()=>!!(H()&&(H().chefao||H().exilio)),()=>G.fone.enviar('braco',H().exilio?'Agora a gente anda por conta própria. Ninguém manda na gente.':'A facção é tua, chefe.',{}));
  const arco0=G.arco; G.arco=()=>{ const S=G.S; if(S&&S.hier&&G.jog().tipo!=='policia') return ARCO_F; return arco0(); };
  G.ARCO.frente=ARCO_F;
}
})();
