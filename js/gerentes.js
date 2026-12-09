/* Dono do Morro v8 - gerentes com nome, apelido e lealdade. */
(function(){
const G=window.G, D=window.DADOS, T=G.T, X=G._x;
const GR=window.GER={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const NOMES=['Anderson','Wallace','Rogério','Jefferson','Cláudio','Edilson','Ricardo','Marcelo','Leandro','Fábio','Diego','Washington','Wilson','Renan','Alex','Rodrigo','Sérgio','Gilmar','Ailton','Nelson','Juarez','Maurício','Elias','Patrick','Vagner'];
const APEL=['Capacete','Pitbull','Gordinho','Magrelo','Sombra','Careca','Bigode','Cabeça','Tatu','Doze','Ferrugem','Mineiro','Baiano','Pardal','Galego','Bolinha','Zoio','Tigrão','Maluco','Professor','Cobra','Pelé','Paraíba','Churrasco','Dentinho'];
function criar(i){ const t=G.S.t[i]; const r=X.rnd; const pick=a=>a[Math.floor(r()*a.length)];
  t.gn={n:pick(NOMES),a:pick(APEL),leal:Math.round(52+r()*22),prom:0,d:t.d,desde:G.S.dia,aviso:0}; return t.gn; }
// devolve o gerente da comunidade (cria sob demanda para saves antigos)
G.gerente=function(i){ const t=G.S.t[i]; if(!t.ger||t.d<0){ if(t.gn) delete t.gn; return null; } if(!t.gn||t.gn.d!==t.d) criar(i); return t.gn; };
G.fatorGer=function(i){ const t=G.S.t[i]; if(!t.ger||t.d!==G.S.jog) return 1; const g=G.gerente(i); if(!g) return 1; const l=g.leal;
  return (l>=75?1.12:l>=50?1.04:l>=30?1:0.88)+g.prom*.03; };
GR.nome=g=>g.n+' "'+g.a+'"';
GR.rotulo=l=>l>=75?'Leal':l>=50?'Firme':l>=30?'Descontente':'À beira de trair';
function mudar(i,v){ const g=G.gerente(i); if(g) g.leal=clamp(g.leal+v,0,100); }
G.gerenteAcao=function(i,k){ const S=G.S,J=G.jog(),t=S.t[i]; const g=G.gerente(i); if(!g||t.d!==S.jog) return {ok:false};
  if(k==='agrado'){ if(J.caixa<2000) return {ok:false,msg:'Sem dinheiro.'}; J.caixa-=2000; G.nota(J.id,'Gerentes',2000); g.leal=clamp(g.leal+16,0,100); return {ok:true,msg:g.n+' gostou do agrado. Lealdade '+g.leal+'.'}; }
  if(k==='promover'){ if(g.prom>=2) return {ok:false,msg:'Já está no topo da carreira.'}; if(g.leal<45) return {ok:false,msg:'Ele ainda não merece a promoção.'}; if(J.caixa<5000) return {ok:false,msg:'Sem dinheiro.'}; J.caixa-=5000; G.nota(J.id,'Gerentes',5000); g.prom++; g.leal=clamp(g.leal+22,0,100); return {ok:true,msg:g.n+' foi promovido. Rende mais e confia mais em você.'}; }
  if(k==='trocar'){ if(J.caixa<D.CONTRATO.gerente) return {ok:false,msg:'Sem dinheiro.'}; J.caixa-=D.CONTRATO.gerente; G.nota(J.id,'Contratações',D.CONTRATO.gerente); const velho=GR.nome(g); delete t.gn; const n=G.gerente(i); X.log('Em '+T[i].n+', '+velho+' foi afastado. Assume '+GR.nome(n)+'.','info',{t:i}); return {ok:true,msg:GR.nome(n)+' assumiu a boca de '+T[i].n+'.'}; }
  return {ok:false}; };
// diário: lealdade sobe com pagamento em dia e vitória, cai com atraso, calor e derrota
G.on('diaNovo',()=>{ const S=G.S,J=G.jog(); if(J.tipo==='policia') return; const atrasado=J.caixa<0;
  G.terrsDe(J.id).forEach(i=>{ const t=S.t[i]; if(!t.ger) return; const g=G.gerente(i); if(!g) return; let v=atrasado?-8:1; if(t.calor>70) v-=1; if(g.prom>0) v+=.3; g.leal=clamp(g.leal+v,0,100);
    if(g.leal<35&&S.dia-g.aviso>=8&&X.rnd()<.35){ g.aviso=S.dia; avisar(i,g); }
    if(g.leal<15&&X.rnd()<.1) trair(i,g); }); });
G.on('invasao',res=>{ const S=G.S; if(!res||res.alvo==null) return; const J=S.jog;
  if(res.def===J&&!res.venceu&&res.alvo!=null) mudar(res.alvo,5);
  if(res.atac===J&&res.venceu) G.terrsDe(J).forEach(i=>mudar(i,.6));
  if(res.def===J&&res.venceu) G.terrsDe(J).forEach(i=>mudar(i,-2)); });
function avisar(i,g){ const nm=GR.nome(g);
  G.fone.enviar('ger',G.vari([nm+', de '+T[i].n+': "Chefe, tá faltando reconhecimento aqui. A turma anda falando em sair."','Aqui é o '+g.n+', de '+T[i].n+'. Tô com a cabeça cheia. Preciso de um sinal teu, chefe.','Chefe, o '+g.a+' de '+T[i].n+' tá desanimado. Se ninguém falar com ele, ele some com o movimento.']),
    {ops:['Dar um agrado ('+R$(2000)+')','Conversar com ele','Ignorar'],ac:'gerente',dd:{i},prazo:3,pad:2}); }
function trair(i,g){ const S=G.S,J=G.jog(),t=S.t[i]; const nm=GR.nome(g); const r=X.rnd(); t.ger=0; delete t.gn;
  if(r<.45){ const v=Math.min(J.caixa,Math.round(X.R(3000,9000))); J.caixa-=v; X.log('Gerente de '+T[i].n+' ('+nm+') sumiu com R$ '+fmt(v)+' do caixa da boca e largou o cargo.','alerta',{t:i}); G.fone.enviar('ger',nm+' foi embora levando R$ '+fmt(v)+'. A boca de '+T[i].n+' está sem gerente.',{}); }
  else if(r<.75){ t.calor=clamp(t.calor+30,0,100); X.log('Era X9: '+nm+', gerente de '+T[i].n+', passava informação ao batalhão. A área esquentou.','alerta',{t:i}); G.fone.enviar('ger',nm+' era informante da polícia. Já foi tirado de '+T[i].n+', mas a área está quente.',{}); }
  else { const viz=T[i].v.map(j=>S.t[j].d).filter(d=>d>=0&&d!==J.id&&S.facs[d].tipo!=='policia'); const d=viz.length?viz[0]:-1; const lev=Math.floor(t.vap*.35); t.vap-=lev;
    if(d>=0){ const j=T[i].v.find(x=>S.t[x].d===d); S.t[j].sol+=2; } X.log(nm+' passou para o lado de '+(d>=0?S.facs[d].nome:'um rival')+' e levou '+lev+' vapores de '+T[i].n+'.','alerta',{t:i}); G.fone.enviar('ger',nm+' foi trabalhar pro outro lado e levou parte da turma de '+T[i].n+'.',{}); } }
G.fone.AC.gerente=function(m,k){ const i=m.dd.i; const t=G.S.t[i]; const g=t&&t.ger?G.gerente(i):null; if(!g||t.d!==G.S.jog) return {txt:'Deixa pra lá, chefe.'};
  if(k===0){ const r=G.gerenteAcao(i,'agrado'); return {txt:r.ok?'Agora sim, chefe. Pode contar comigo.':'Sem dinheiro? Então fica difícil.'}; }
  if(k===1){ g.leal=clamp(g.leal+9,0,100); return {txt:'Valeu por ouvir, chefe. Já ajuda.'}; }
  g.leal=clamp(g.leal-6,0,100); return {txt:'Entendi. Depois não diz que não avisei.'}; };
G.on('normalizar',S=>{ S.t.forEach(t=>{ if(t.gn&&!t.ger) delete t.gn; }); });
// interface
GR.htmlFicha=function(i){ const t=G.S.t[i]; const g=G.gerente(i); if(!g) return '';
  const cor=g.leal>=50?'#7bd77f':g.leal>=30?'#e6b34a':'#e5483b';
  return '<div class="card" style="margin:6px 0"><div class="lin"><div class="grow"><div class="nm" style="font-size:15px">'+GR.nome(g).replace(/"/g,'&quot;')+(g.prom?' <span class="sub">(promovido '+g.prom+'x)</span>':'')+'</div><div class="sub">'+GR.rotulo(g.leal)+' · lealdade '+Math.round(g.leal)+' · rende '+(G.fatorGer(i)>=1?'+':'')+Math.round((G.fatorGer(i)-1)*100)+'% sobre o gerente comum</div><div class="barra" style="margin-top:5px"><i style="width:'+g.leal+'%;background:'+cor+'"></i></div></div></div>'
   +'<div class="acoes" style="margin-top:6px"><button class="bt sm" data-act="gerAg">Agrado ('+R$(2000)+')</button><button class="bt sm" data-act="gerPro">Promover ('+R$(5000)+')</button><button class="bt sm" data-act="gerTroca">Trocar ('+R$(D.CONTRATO.gerente)+')</button></div></div>'; };
GR.htmlLista=function(){ const S=G.S,J=G.jog(); if(J.tipo==='policia') return ''; const L=G.terrsDe(J.id).filter(i=>S.t[i].ger).map(i=>({i,g:G.gerente(i)})).filter(x=>x.g).sort((a,b)=>a.g.leal-b.g.leal);
  if(!L.length) return '<div class="sec">Gerentes</div><div class="card sub">Nenhum gerente contratado. Gerente aumenta a venda e a lealdade dele define quanto.</div>';
  const med=Math.round(L.reduce((a,x)=>a+x.g.leal,0)/L.length);
  let h='<div class="sec">Gerentes ('+L.length+' · lealdade média '+med+')</div>';
  L.slice(0,6).forEach(x=>{ h+='<div class="card"><div class="lin"><div class="grow"><div class="nm" style="font-size:14px">'+GR.nome(x.g).replace(/"/g,'&quot;')+'</div><div class="sub">'+T[x.i].n+' · '+GR.rotulo(x.g.leal)+' ('+Math.round(x.g.leal)+')</div></div><button class="bt sm" data-act="verT" data-i="'+x.i+'">Abrir</button></div></div>'; });
  if(L.length>6) h+='<div class="sub">Mostrando os 6 com menor lealdade.</div>'; return h; };
})();
