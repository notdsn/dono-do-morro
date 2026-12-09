/* Dono do Morro v7 - Caixa do dia: entradas, saídas, gastos seus, previsão e dicas. */
(function(){
const G=window.G, D=window.DADOS, T=G.T, UI=window.UI;
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MX=window.CAIXA={};
const sg=v=>(v>=0?'+':'-')+fmt(Math.abs(v));
// previsão para o dia que vem, com a tropa atual
MX.previsao=function(){ const S=G.S,J=G.jog(); let vend=0,rk=0;
  G.terrsDe(J.id).forEach(i=>{ const r=G.receitaTerr(i,true); const k=G.receitaRacket?G.receitaRacket(i):0; vend+=r-k; rk+=k; });
  const fol=G.folha(J.id); return {vend,rk,rec:vend+rk,fol,op:vend+rk-fol,dias:fol>0?J.caixa/fol:99}; };
// dicas: onde está o dinheiro parado
MX.dicas=function(){ const S=G.S,J=G.jog(); if(J.tipo==='policia') return []; const L=[]; const pv=MX.previsao(); const u=S.livro&&S.livro.ult; const ts=G.terrsDe(J.id);
  const rv=S.t.length?0:0;
  // 1. soldados parados no interior
  let exc=0,exN=0; ts.forEach(i=>{ const t=S.t[i]; const front=T[i].v.some(j=>S.t[j].d!==J.id); if(!front&&t.sol>3){ exc+=t.sol-3; exN++; } });
  if(exc>=4) L.push({p:pv.op<0?1:3,t:'Você tem '+exc+' soldados parados em '+exN+' comunidades do interior, longe da divisa. Mande pra fronteira ou dispense: cada um custa '+R$(D.EQUIPE.soldado.sal)+' por dia (R$ '+fmt(exc*D.EQUIPE.soldado.sal)+' no total).'});
  // 2. boca com retorno rápido
  let best=null; ts.forEach(i=>{ const t=S.t[i]; if(t.boca>=5||t.ocup>0) return; const c=D.BOCA[t.boca].custo; const sl=G.slots(i); const alvo=Math.min(D.BOCA[t.boca].slots,Math.max(2,Math.ceil(T[i].p/900))); const ex=alvo-sl; if(ex<=0) return;
    const porV=t.vap>0?(G.receitaTerr(i,true)-G.receitaRacket(i))/t.vap:70; const gan=ex*(porV-D.EQUIPE.vapor.sal); if(gan<=0) return; const pb=c/gan; if(!best||pb<best.pb) best={i,c,gan,pb,ex}; });
  if(best&&best.pb<=25) L.push({p:2,t:'Melhorar a boca de '+T[best.i].n+' custa '+R$(best.c)+' e abre '+best.ex+' vagas de vapor. Rende cerca de '+R$(best.gan)+' a mais por dia e se paga em '+Math.max(1,Math.round(best.pb))+' dias.',i:best.i});
  // 3. racket com retorno
  let rb=null; ts.forEach(i=>{ const t=S.t[i]; if(t.ocup>0) return; for(const k of D.RACKET_ORDEM){ const r=D.RACKET[k]; if(r.so&&r.so!==J.tipo) continue; if(T[i].p<r.pop||G.racketsDe(i).includes(k)) continue; const g=G.retornoRacket(i,k); const pb=G.custoRacket(i,k)/g; if(!rb||pb<rb.pb) rb={i,k,r,g,pb}; } });
  if(rb&&rb.pb<=40) L.push({p:2,t:rb.r.nome+' em '+T[rb.i].n+' custa '+R$(G.custoRacket(rb.i,rb.k))+' e rende cerca de '+R$(rb.g)+' por dia. Se paga em '+Math.max(1,Math.round(rb.pb))+' dias e não precisa de soldado extra.',i:rb.i});
  // 4. vagas de vapor vazias
  let vz=0; ts.forEach(i=>{ vz+=Math.max(0,G.slots(i)-S.t[i].vap); }); if(vz>0&&S.autoVap===false) L.push({p:2,t:'Há '+vz+' vagas de vapor vazias. Contratar vapor é de graça e cada um rende bem mais do que o salário. Use "Completar vapores" ou ligue a equipe automática.'});
  // 5. arrego caro
  const ar=(S.livro&&S.livro.hist)?0:0; if(u&&u.gastos){ const a=u.gastos.find(x=>x[0]==='Arrego'); if(a&&u.opIn>0&&a[1]>u.opIn*.35) L.push({p:2,t:'Arrego foi '+Math.round(a[1]/u.opIn*100)+'% do faturamento do dia. Pague só nos batalhões onde o calor passa de 40 ou onde já houve operação.'}); }
  // 6. folha pesada
  if(pv.rec>0&&pv.fol>pv.rec*.6) L.push({p:1,t:'A folha come '+Math.round(pv.fol/pv.rec*100)+'% do faturamento. Mais soldados que o necessário é a causa mais comum de caixa fraco. Segure contratações até a boca render mais.'});
  // 7. caixa curto
  if(pv.dias<3&&pv.fol>0) L.push({p:0,t:'O caixa cobre só '+pv.dias.toFixed(1).replace('.',',')+' dias de folha. Se zerar, a tropa abandona. Segure compras de arma e esquadrão.'});
  const fe=G.fatorExpansao(J.id); if(fe<.97) L.push({p:3,t:'Com '+ts.length+' comunidades o controle se dilui: as vendas rendem '+Math.round((1-fe)*100)+'% a menos do que renderiam. Negócios de fachada e boca melhorada compensam mais do que abrir frente nova.'});
  // 8. calor alto
  const q=ts.filter(i=>S.t[i].calor>60&&!S.t[i].esfr).length; if(q>=3) L.push({p:3,t:q+' comunidades estão com calor acima de 60. Esfriar a venda ou pagar arrego evita operação, que custa mercadoria e gente.'});
  L.sort((a,b)=>a.p-b.p); return L.slice(0,4); };
function linha(a,b,cls){ return '<div class="lc"><span>'+esc(a)+'</span><b'+(cls?' class="'+cls+'"':'')+'>'+b+'</b></div>'; }
MX.html=function(){ const S=G.S,J=G.jog(); const L=S.livro||{}; const u=L.ult; const pv=MX.previsao(); let h='';
  if(J.tipo==='policia'){ return '<p class="sub">A verba da PM vem do Estado e dos acordos de arrego. Veja a aba Polícia.</p>'; }
  h+='<div class="kv"><div><small>Entrou</small><b class="g">'+(u?R$(u.opIn):'-')+'</b></div><div><small>Saiu</small><b class="r">'+(u?R$(u.opOut):'-')+'</b></div><div><small>Resultado</small><b class="'+(u&&u.op<0?'r':'g')+'">'+(u?sg(u.op):'-')+'</b></div></div>';
  if(u){ h+='<div class="sec">Ontem (dia '+u.dia+')</div><div class="card lcs">';
    u.ent.forEach(x=>h+=linha(x[0],'+'+fmt(x[1]),'g'));
    u.sai.forEach(x=>h+=linha(x[0],'-'+fmt(x[1]),'r'));
    u.gastos.forEach(x=>h+=linha(x[0]+' (compra sua)','-'+fmt(x[1]),'r'));
    if(u.outros) h+=linha(u.outros>0?'Outras entradas (eventos, apreensões, missões)':'Eventos, multas e imprevistos',sg(u.outros),u.outros>0?'g':'r');
    h+='<div class="lc tot"><span>Variação do caixa</span><b class="'+(u.total<0?'r':'g')+'">'+sg(u.total)+'</b></div></div>';
  } else h+='<div class="card sub">O primeiro fechamento aparece depois que você passar o dia.</div>';
  const hs=L.hist||[]; if(hs.length>1){ const m=Math.round(hs.slice(-7).reduce((a,x)=>a+x.op,0)/hs.slice(-7).length); h+='<div class="card lcs">'+linha('Resultado médio da operação ('+Math.min(7,hs.length)+' dias)',sg(m)+'/dia',m<0?'r':'g')+'</div>'; }
  h+='<div class="sec">Previsão para hoje</div><div class="card lcs">'+linha('Vendas e taxas',R$(pv.vend),'g')+(pv.rk?linha('Rackets',R$(pv.rk),'g'):'')+linha('Folha da tropa','-'+fmt(pv.fol).replace(/^/,'R$ '),'r')+'<div class="lc tot"><span>Resultado esperado</span><b class="'+(pv.op<0?'r':'g')+'">'+sg(pv.op)+'</b></div>'+linha('Caixa agora',R$(J.caixa))+linha('Cobre a folha por',pv.dias>=99?'-':pv.dias.toFixed(1).replace('.',',')+' dias')+'</div>';
  const h0=L.hoje||{}; const ks=Object.keys(h0); if(ks.length){ h+='<div class="sec">Seus gastos hoje</div><div class="card lcs">'+ks.map(k=>linha(k,'-'+fmt(h0[k]),'r')).join('')+'</div>'; }
  const d=MX.dicas(); if(pv.op<0||(u&&u.total<0)) d.unshift({p:-1,t:G.frase('dica.neg')});
  if(d.length){ h+='<div class="sec">Dicas</div>'+d.map(x=>'<div class="card dica">'+esc(x.t)+(x.i!=null?' <a href="#" data-act="verT" data-i="'+x.i+'" style="color:#e6b34a">Ver no mapa</a>':'')+'</div>').join(''); }
  return h; };
MX.abrir=function(){ const S=G.S; if(!S) return; const ops=[]; if(S.facs[S.jog].tipo!=='policia'){ ops.push({t:'Completar vapores em todas as comunidades',fn:()=>{ const n=MX.completarVapores(); UI.toast(n?n+' vapores contratados, sem custo.':'As bocas já estão cheias.'); UI.atualizar(); }}); ops.push({t:'Equipe automática de vapores: '+(S.autoVap===false?'desligada':'ligada'),fn:()=>{ S.autoVap=S.autoVap===false; G.salvar(); UI.toast('Equipe automática '+(S.autoVap?'ligada':'desligada')+'.'); }}); }
  ops.push({t:'Fechar',cls:'pri',fn:()=>{}}); UI.modal({tit:'Caixa do dia',corpo:MX.html(),ops}); };
MX.completarVapores=function(){ const S=G.S; let n=0; G.terrsDe(S.jog).forEach(i=>{ const t=S.t[i]; if(t.ocup>0) return; const l=G.slots(i)-t.vap; if(l>0){ t.vap+=l; n+=l; } }); G.salvar(); return n; };
document.addEventListener('DOMContentLoaded',()=>{});
function ligar(){ const el=document.querySelector('.rec.din'); if(el&&!el.dataset.cx){ el.dataset.cx=1; el.style.cursor='pointer'; el.setAttribute('role','button'); el.setAttribute('aria-label','Caixa do dia'); el.onclick=()=>{ if(G.S&&!document.getElementById('hud').classList.contains('oculto')) MX.abrir(); }; } }
ligar();
})();
