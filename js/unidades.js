/* Dono do Morro v4 - unidades da polícia (BPM, GAT, BOPE, Choque, CORE, GAM, Corregedoria) e tela de Comando.
   Unidades fictícias inspiradas na estrutura real; imagens sem brasões oficiais. */
(function(){
const G=window.G, T=G.T, BAT=G.BAT, X=G._x;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const R=(a,b)=>a+X.rnd()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const UI=()=>window.UI;
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const UN={
 gat:{n:'GAT',nl:'Grupamento de Ações Táticas',img:'gat',ef:12,max:30,pod:5.5,custo:1500,fad:22,
   d:'Grupo tático dentro de cada batalhão. Pequeno, bem armado, para operações rápidas do dia a dia.'},
 bope:{n:'BOPE',nl:'Batalhão de Operações Policiais Especiais',img:'bope',ef:20,max:44,pod:8.5,custo:9000,fad:30,usos:2,
   d:'Tropa de elite com caveirão. Muito forte, só duas operações por semana e quase impossível de subornar.'},
 choque:{n:'Choque',nl:'Batalhão de Choque',img:'choque',ef:30,max:70,pod:4.2,custo:3500,fad:15,
   d:'Controla protesto e revolta. Depois de tomar a comunidade, ocupa até virar UPP e segura a área.'},
 core:{n:'CORE',nl:'Coordenadoria de Recursos Especiais (Polícia Civil)',img:'core',ef:10,max:24,pod:7.5,custo:5000,fad:25,
   d:'Investigação e elite da Polícia Civil. A melhor para prender chefe, atacar QG e desarticular esquadrão. Rende mais com informação de X9.'},
 gam:{n:'GAM',nl:'Grupamento Aeromóvel',img:'gam',ef:4,max:8,pod:0,custo:7000,fad:20,cd:1,
   d:'Helicóptero com atirador. Apoio aéreo numa operação: +15% de força e uma rodada de fogo do alto. Precisa de helicóptero no arsenal.'}
};
G.UN=UN;
const ORD=['gat','bope','choque','core','gam'];
const pid=()=>{ const S=G.S; const P=S&&S.facs.find(F=>F.tipo==='policia'); return P?P.id:-1; };
function novo(){ const L={}; ORD.forEach(k=>{ const u=UN[k]; L[k]={ef:u.ef,niv:1,moral:70,fad:0,usos:0,cdAte:0,ocup:-1,ocupAte:0,op:0}; }); return {L,semIni:1}; }
G.on('normalizar',S=>{ if(!S.uni) S.uni=novo(); ORD.forEach(k=>{ if(!S.uni.L[k]) S.uni.L[k]=novo().L[k]; }); });
const U=k=>G.S.uni.L[k];
function nivF(u){ return 1+.15*(u.niv-1); }
function qual(u){ return (.7+.3*u.moral/100)*(1-u.fad/200)*nivF(u); }
G.uniStatus=function(k){ const S=G.S,u=U(k),P=S.facs[pid()];
  if(k==='gam'&&!((P&&P.eq.helicoptero)||0)) return {ok:false,t:'Sem helicóptero'};
  if(u.ocupAte>S.dia) return {ok:false,t:'Ocupando '+T[u.ocup].n+' ('+(u.ocupAte-S.dia)+'d)'};
  if(u.ef<2) return {ok:false,t:'Sem efetivo'};
  if(k==='bope'&&u.usos>=UN.bope.usos) return {ok:false,t:'Recarrega em '+Math.max(1,S.uni.semIni+7-S.dia)+'d'};
  if(u.cdAte>S.dia) return {ok:false,t:'Volta amanhã'};
  if(u.fad>=80) return {ok:false,t:'Exausta'};
  return {ok:true,t:u.fad>=50?'Cansada':'Pronta'}; };
/* ---------------- força das unidades na operação ---------------- */
G._sel=null;
function multUni(f,i,uni,n){ const S=G.S; if(!uni||!uni.length) return 1; const base=Math.max(1,n)*Math.max(1,G.poderMedio(f)); let add=0, m=1; const P=S.facs[f];
  uni.forEach(k=>{ const u=U(k), d=UN[k]; if(k==='gam'){ m*=1.15+.05*(u.niv-1); return; }
    let p=u.ef*d.pod*qual(u); if(k==='bope'&&(P.eq.caveirao||0)>0) p*=1.2;
    if(k==='core'){ if(S.t[i].qg) p*=1.4; const h=S.hist; if(h&&h.intel&&h.intel.i===i&&S.dia<=h.intel.ate) p*=1.25; if(G.esqEm&&G.esqEm(i).length) p*=1.3; }
    add+=p; });
  return (1+add/base)*m; }
G.multUni=multUni;
G.addMod('ataque',(f,i)=>{ const s=G._sel, S=G.S; if(!s||!S||f!==S.jog||s.i!==i) return 1; let m=1; if(s.uni&&s.uni.length) m*=multUni(f,i,s.uni,s.n()); if(G.multEsq&&s.esq&&s.esq.length) m*=G.multEsq(f,i,s.esq,s.n()); return m; });
G.custoSel=s=>{ let c=0; (s.uni||[]).forEach(k=>c+=UN[k].custo); return c; };
/* depois da invasão do jogador: fadiga, moral, baixas, custo */
G.on('invasao',res=>{ const S=G.S, s=G._sel; if(!s||res.atac!==S.jog||s.i!==res.alvo) return; G._sel=null;
  const J=G.jog(); const c=G.custoSel(s); if(c) J.caixa-=c;
  (s.uni||[]).forEach(k=>{ const u=U(k),d=UN[k]; u.fad=clamp(u.fad+d.fad,0,100); u.op++; u.moral=clamp(u.moral+(res.venceu?6:-10),10,100);
    const q=Math.round(u.ef*(res.venceu?R(0,.06):R(.05,.16))); if(k!=='gam') u.ef=Math.max(0,u.ef-q);
    if(k==='bope') u.usos++; if(k==='gam') u.cdAte=S.dia+1; });
  res.uni=s.uni; if(s.uni&&s.uni.length) X.log('Unidades na operação em '+T[res.alvo].n+': '+s.uni.map(k=>UN[k].n).join(', ')+(c?'. Custo: '+R$(c):'')+'.','operacao',{t:res.alvo,img:'bope'});
  if(s.esq&&G.posEsq) G.posEsq(res,s); });
/* ---------------- dia a dia ---------------- */
G.on('diaNovo',()=>{ const S=G.S; if(!S.uni) return; if(S.dia>=S.uni.semIni+7){ S.uni.semIni=S.dia; S.uni.L.bope.usos=0; if(G.jog().tipo==='policia') G.fone&&G.fone.enviar('cmd','O BOPE está pronto para mais duas operações nesta semana.',{}); }
  ORD.forEach(k=>{ const u=U(k); u.fad=Math.max(0,u.fad-18); if(u.moral<60) u.moral++; if(u.ocupAte&&u.ocupAte<=S.dia&&u.ocup>=0){ terminarChoque(u.ocup); u.ocup=-1; u.ocupAte=0; } });
  G._sel=null; });
/* Choque: ocupa a comunidade tomada até virar UPP */
G.ocuparChoque=function(i){ const S=G.S,u=U('choque'),t=S.t[i]; const st=G.uniStatus('choque'); if(!st.ok&&!(st.t==='Cansada')) return {ok:false,msg:'O Choque não está disponível: '+st.t+'.'};
  if(u.ef<10) return {ok:false,msg:'O Choque precisa de 10 homens.'};
  t.ocup=Math.max(t.ocup||0,7); t.choque=1; u.ocup=i; u.ocupAte=S.dia+6; u.fad=clamp(u.fad+10,0,100);
  X.log('O Batalhão de Choque ocupa '+T[i].n+'. Protesto controlado e a facção não consegue voltar enquanto ele estiver lá. Em seis dias vira UPP.','upp',{t:i,img:'bope'}); X.salvar(); return {ok:true}; };
function terminarChoque(i){ const S=G.S,t=S.t[i],P=S.facs[pid()]; t.choque=0; if(G.ehPolicia(t.d)) return;
  const n=Math.min(P.reserva||0,6+Math.round(T[i].p/6000)); if(n>=4){ G.ocupar(i,P.id,n); X.log('Depois da ocupação do Choque, '+T[i].n+' recebeu uma UPP com '+n+' policiais.','upp',{t:i,img:'bope'}); }
  else X.log('O Choque saiu de '+T[i].n+' sem efetivo para a UPP.','upp',{t:i}); }
// comunidade ocupada pelo Choque não é atacada e segura revolta
G.addMod('defesa',i=>{ const t=G.S&&G.S.t[i]; return t&&t.choque?1.6:1; });
const podeAnt=G.podeAtacar; G.podeAtacar=function(f,i){ const t=G.S.t[i]; if(t.choque&&!G.ehPolicia(f)) return false; return podeAnt(f,i); };
/* pacote do Estado reforça as unidades */
G.on('pacote',d=>{ const S=G.S; if(!S.uni) return; const k=d.score>=25?3:(d.score>=10?2:1); const L=[];
  ORD.slice(0,4).forEach(x=>{ const u=U(x); const q=Math.min(UN[x].max-u.ef,RI(2,4)*k); if(q>0){ u.ef+=q; L.push(q+' para o '+UN[x].n); } u.moral=clamp(u.moral+(d.cortado?-5:8),10,100); });
  S.uni.L.bope.usos=0; if(L.length) X.log('Reforço do pacote do Estado: '+L.join(', ')+'.','pacote',{img:'bope'});
  if(d.pol===S.jog&&G.fone) G.fone.enviar('cmd','Chegou reforço com o pacote: '+(L.join(', ')||'só equipamento')+'. O BOPE recarregou.',{}); });
/* polícia IA usa as unidades nas operações */
G.uniIA=function(i,bope,polId){ const S=G.S; if(!S.uni||polId===S.jog) return null; const nomes=[]; let mult=1; const out={nomes,mult:1};
  const usa=k=>{ const st=G.uniStatus(k); if(!st.ok) return false; const u=U(k); u.fad=clamp(u.fad+UN[k].fad,0,100); if(k==='bope') u.usos++; if(k==='gam') u.cdAte=S.dia+1; u.op++; nomes.push(UN[k].n); return true; };
  if(X.rnd()<.6&&usa('gat')) mult+=.12;
  if(bope){ if(usa('bope')) out.bope=true; else mult*=.75; }
  const alvoQG=S.t[i].qg||(G.esqEm&&G.esqEm(i).length); if(alvoQG&&X.rnd()<.6&&usa('core')){ mult+=.2; out.core=true; }
  if(X.rnd()<.25&&usa('gam')) mult+=.15;
  out.mult=mult; out.t=i; G._ultUni=out; return nomes.length?out:(bope?{nomes:[],mult:.75}:null); };
/* recrutar e treinar */
G.recrutarUni=function(k){ const S=G.S,J=G.jog(),u=U(k),d=UN[k]; const q=k==='gam'?1:4; if(u.ef+q>d.max) return {ok:false,msg:'Efetivo máximo.'};
  const c=(k==='gam'?30000:q*(k==='bope'?1800:k==='core'?1500:900)); if(J.caixa<c) return {ok:false,msg:'Verba insuficiente: '+R$(c)+'.'}; J.caixa-=c; u.ef+=q; u.moral=clamp(u.moral-2,10,100); return {ok:true,c,q}; };
G.treinarUni=function(k){ const J=G.jog(),u=U(k); if(u.niv>=3) return {ok:false,msg:'Nível máximo.'}; const c=(k==='bope'?40000:25000)*u.niv; if(J.caixa<c) return {ok:false,msg:'Verba insuficiente: '+R$(c)+'.'}; J.caixa-=c; u.niv++; u.moral=clamp(u.moral+10,10,100); return {ok:true,c}; };
G.custoRecrutar=k=>k==='gam'?30000:4*(k==='bope'?1800:k==='core'?1500:900);
G.custoTreinar=k=>(k==='bope'?40000:25000)*U(k).niv;
G.investigar=function(i){ const S=G.S,J=G.jog(); const c=8000; if(J.caixa<c) return {ok:false,msg:'Verba insuficiente.'}; const u=U('core'); if(u.fad>=80) return {ok:false,msg:'A CORE está exausta.'};
  J.caixa-=c; u.fad=clamp(u.fad+15,0,100); S.hist.intel={i,ate:S.dia+3}; const q=G.esqEm?G.esqEm(i):[];
  const txt='Investigação da CORE em '+T[i].n+': '+(S.t[i].d>=0?S.t[i].sol+' homens na contenção':'bonde local')+(S.t[i].qg?', é o QG de '+(S.chefes[S.t[i].d]?S.chefes[S.t[i].d].nome:'chefe'):'')+(q.length?', esquadrão '+q.map(x=>x.nome).join(', ')+' na área':'')+'. Operação lá até o dia '+(S.dia+3)+' tem bônus.';
  G.fone&&G.fone.enviar('core',txt,{}); X.log(txt,'operacao',{t:i,img:'bope'}); return {ok:true,txt}; };
/* contatos do celular */
if(G.fone&&G.fone.CT){ G.fone.CT.cmd={n:()=>'Comando de Operações',f:'img/un/bpm.webp',sub:'PMERJ · central'}; G.fone.CT.core={n:()=>'Delegado Ramos (CORE)',f:'img/un/core.webp',sub:'Polícia Civil'}; }
/* ---------------- seleção de unidades antes da operação ---------------- */
window.TATICO=window.TATICO||{fontes:[]};
const TA=window.TATICO;
TA.montar=function(i,getN,atual){ const S=G.S,J=G.jog(); const el=$('ivUni'); if(!el) return;
  G._sel={i,n:getN,uni:[],esq:[]};
  const desenhar=()=>{ let h='';
    if(J.tipo==='policia'){ h+='<div class="sec" style="margin-top:6px">Unidades</div><div class="un-chips">';
      ORD.forEach(k=>{ const st=G.uniStatus(k), u=U(k), on=G._sel.uni.includes(k); h+='<button class="un-chip'+(on?' on':'')+(st.ok?'':' off')+'" data-u="'+k+'"'+(st.ok?'':' disabled')+'><img src="img/un/'+UN[k].img+'.webp" alt=""><span><b>'+UN[k].n+'</b><small>'+(st.ok?(k==='gam'?'apoio aéreo':u.ef+' homens')+' · '+st.t:st.t)+'</small></span></button>'; });
      h+='</div>'; }
    TA.fontes.forEach(fn=>{ h+=fn.html(i)||''; });
    const c=G.custoSel(G._sel); const pv=G.previsao(J.id,i,getN()); const rs=pv.p>=.75?'baixo':(pv.p>=.5?'médio':'alto');
    h+='<div class="un-res"><span>Custo extra: <b>'+R$(c)+'</b></span><span>Risco: <b class="'+(rs==='baixo'?'g':rs==='médio'?'a':'r')+'">'+rs+'</b></span></div>';
    if(c>J.caixa) h+='<div class="sub r">Sem dinheiro para esse custo.</div>';
    el.innerHTML=h;
    el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{ const k=b.dataset.u; const L=G._sel.uni; const x=L.indexOf(k); if(x>=0) L.splice(x,1); else { if(G.custoSel(G._sel)+UN[k].custo>J.caixa) return UI().toast('Sem verba para o '+UN[k].n+'.'); L.push(k); } som('clique'); desenhar(); atual(); });
    TA.fontes.forEach(fn=>fn.ligar&&fn.ligar(el,()=>{ desenhar(); atual(); }));
  };
  desenhar(); TA.redesenhar=desenhar; };
/* opções de rodada das unidades e esquadrões */
TA.opcoes=function(st){ const s=G._sel, L=[]; if(!s) return L;
  (s.uni||[]).forEach(k=>{ if(st.usados['u:'+k]) return; const d={gat:'incursão rápida pelo beco',bope:'caveirão na frente',choque:'cerco e contenção',core:'alvo prioritário',gam:'fogo do alto'}[k]; L.push({k:'u:'+k,t:UN[k].n,d}); });
  TA.fontes.forEach(fn=>{ if(fn.opcoes) fn.opcoes(st,L); }); return L; };
TA.usar=function(k,st,q,g){ st.usados[k]=1; const S=G.S;
  const tab={
   'u:gat':()=>({ctrl:Math.round(28*g),ld:st.D*R(.1,.16),la:st.A*R(.01,.04),c:'g',txt:'O GAT entrou pelo beco lateral e abriu caminho. '}),
   'u:bope':()=>({ctrl:40,ld:st.D*R(.18,.28),la:st.A*R(0,.02),c:'g',txt:'O BOPE subiu com o caveirão na frente. A contenção recuou. '}),
   'u:choque':()=>({ctrl:18,ld:st.D*R(.04,.08),la:0,m:1.15,c:'a',txt:'O Choque fechou os acessos com escudos. Sem baixas e a tropa entra mais forte na próxima rodada. '}),
   'u:core':()=>{ const qg=S.t[st.i].qg; return {ctrl:qg?30:18,ld:st.D*R(.2,.3),la:st.A*R(.01,.03),c:'g',txt:qg?'A CORE foi direto no QG do chefe com a informação do X9. ':'A CORE neutralizou os atiradores principais. '}; },
   'u:gam':()=>({ctrl:22,ld:st.D*R(.15,.22),la:0,c:'g',txt:'O helicóptero do GAM deu cobertura do alto. '})
  };
  if(tab[k]) return tab[k]();
  for(const fn of TA.fontes){ if(fn.usar){ const r=fn.usar(k,st,q,g); if(r) return r; } }
  return {ctrl:0,txt:''}; };
/* ---------------- tela de Comando ---------------- */
window.COMANDO=window.COMANDO||{partes:[]};
const CM=window.COMANDO;
CM.htmlPol=function(){ const S=G.S,J=G.jog(); let h='<div class="sub">As unidades vão junto com a tropa dos batalhões. Escolha quais mandar antes de cada operação. Cada uma cansa, perde moral quando a operação falha e se recupera com os dias. O pacote do Estado manda reforço.</div>';
  h+=card('bpm','BPMs de área','Batalhões que patrulham, recebem o arrego e fazem as operações pequenas.',[['Reserva',fmt(J.reserva||0)+' policiais'],['Batalhões',BAT.length],['Arrego recebido',Object.keys(J.esquema||{}).length+' facção(ões)']],'Pronta','<button class="bt sm" data-cm="formar">Formar 10 policiais ('+R$(6000)+')</button>');
  ORD.forEach(k=>{ const u=U(k),d=UN[k],st=G.uniStatus(k);
    h+=card(d.img,d.n,d.d,[['Efetivo',k==='gam'?((J.eq.helicoptero||0)+' aeronave(s) · '+u.ef+' tripulantes'):u.ef+' / '+d.max],['Nível',u.niv+' de 3'],['Custo por operação',R$(d.custo)]],st.t,
      '<div class="un-bars"><span>Moral</span><div class="barra"><i style="width:'+u.moral+'%"></i></div><span>Fadiga</span><div class="barra r"><i style="width:'+u.fad+'%"></i></div></div><div class="acoes"><button class="bt sm" data-cm="rec" data-k="'+k+'">Recrutar ('+R$(G.custoRecrutar(k))+')</button>'+(u.niv<3?'<button class="bt sm amb" data-cm="tre" data-k="'+k+'">Treinar e equipar ('+R$(G.custoTreinar(k))+')</button>':'')+'</div>',d.nl,!st.ok); });
  const k=(S.corrup&&S.corrup.policia)||0; const risco=Math.round(Math.min(.6,.06+.07*k)*G.mod('risco',S.jog)*100);
  h+=card('core','Corregedoria','Fiscaliza a PM. Cada esquema de arrego ou de apoio pago aumenta o risco de escândalo, que corta o próximo pacote do Estado.',[['Esquemas feitos',k],['Escândalos',(S.corrup&&S.corrup.escandalos)||0],['Risco no próximo esquema',risco+'%']],'Vigiando','','Corregedoria da PM');
  // CORE: investigação
  const alvos=[]; Object.keys(S.chefes||{}).forEach(f=>{ const C=S.chefes[f]; if(C.vivo&&C.qg>=0) alvos.push({i:C.qg,t:'QG de '+C.nome}); });
  if(G.esqLista) G.esqLista().filter(q=>q.f!==S.jog&&q.base>=0).forEach(q=>alvos.push({i:q.base,t:q.nome}));
  h+='<div class="sec">Investigação da CORE</div><div class="sub" style="margin-bottom:6px">'+R$(8000)+' por investigação. Revela a contenção e dá bônus na operação por três dias.</div>';
  alvos.slice(0,8).forEach(a=>{ h+='<div class="card lin"><div class="grow"><b>'+esc(a.t)+'</b><div class="sub">'+esc(T[a.i].n)+'</div></div><button class="bt sm" data-cm="inv" data-i="'+a.i+'">Investigar</button></div>'; });
  return h; };
function card(img,n,d,kv,status,extra,sub,off){ return '<div class="un-card'+(off?' off':'')+'"><div class="un-top"><img src="img/un/'+img+'.webp" alt=""><div class="un-tt"><b>'+esc(n)+'</b>'+(sub?'<small>'+esc(sub)+'</small>':'')+'<em>'+esc(status)+'</em></div></div><div class="sub">'+esc(d)+'</div><div class="un-kv">'+kv.map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div>'+(extra||'')+'</div>'; }
CM.htmlInfo=function(){ const S=G.S; let h='<div class="sec">Forças da polícia</div><div class="sub" style="margin-bottom:6px">O que o seu X9 na PM conta sobre as unidades. BOPE e CORE são as mais perigosas: o BOPE quase não aceita acerto e a CORE vem atrás do chefe e dos esquadrões.</div>';
  ORD.forEach(k=>{ const u=U(k),d=UN[k],st=G.uniStatus(k); const est=k==='bope'?(Math.max(0,d.usos-u.usos)+' operação(ões) nesta semana'):st.t;
    h+='<div class="card lin"><img src="img/un/'+d.img+'.webp" alt="" style="width:64px;height:48px;object-fit:cover;border-radius:6px"><div class="grow"><b>'+d.n+'</b><div class="sub">'+esc(d.nl)+'</div><div class="sub a">'+esc(est)+(k!=='gam'?' · uns '+(Math.round(u.ef/5)*5||u.ef)+' homens':'')+'</div></div></div>'; });
  return h; };
CM.html=function(){ const J=G.jog(); let h=J.tipo==='policia'?CM.htmlPol():''; CM.partes.forEach(p=>h+=p.html()||''); if(J.tipo!=='policia') h+=CM.htmlInfo(); return h; };
CM.ligar=function(c,refazer){ c.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{ const a=b.dataset.cm, k=b.dataset.k; let r=null;
    if(a==='rec') r=G.recrutarUni(k); else if(a==='tre') r=G.treinarUni(k); else if(a==='formar') r=G.formar(G.S.jog,10); else if(a==='inv') r=G.investigar(+b.dataset.i);
    else { for(const p of CM.partes){ if(p.acao&&p.acao(a,b.dataset,refazer)) return; } }
    if(r){ if(r.ok){ som('dinheiro'); UI().toast(a==='inv'?'Investigação feita. Veja no celular.':'Feito.'); } else UI().toast(r.msg||'Não deu.'); }
    X.salvar(); refazer(); }); CM.partes.forEach(p=>p.ligar&&p.ligar(c,refazer)); };
})();
