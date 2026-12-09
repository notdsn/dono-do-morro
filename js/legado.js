/* Dono do Morro v10 - recomeçar com vantagem: ao encerrar uma história o jogador guarda um legado permanente para a próxima. */
(function(){
const G=window.G, X=G._x;
const LEG=window.LEG={};
const KEY='ddmLegado'; const MAX=8;
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
LEG.perks={
 caixa:{n:'Caixa de reserva',d:'Começa a próxima história com R$ 15.000 a mais no caixa.'},
 pontos:{n:'Escola da rua',d:'Começa com 1 ponto de habilidade para gastar no perfil.'},
 tropa:{n:'Gente de confiança',d:'3 soldados a mais em cada comunidade inicial.'},
 resp:{n:'Nome na boca do povo',d:'Começa com +8 de respeito, o que ajuda no recrutamento e na negociação.'},
 arrego:{n:'Contato no batalhão',d:'Os batalhões das comunidades iniciais começam com 30 dias de arrego pago.'},
 olh:{n:'Olho vivo',d:'1 olheiro a mais em cada comunidade inicial.'}
};
LEG.ler=function(){ try{ const o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&o.p) return o; }catch(e){} return {p:{},n:0}; };
LEG.salvar=o=>{ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} };
LEG.total=()=>{ const o=LEG.ler(); return Object.keys(o.p).reduce((a,k)=>a+o.p[k],0); };
LEG.add=function(id){ const o=LEG.ler(); if(LEG.total()>=MAX||!LEG.perks[id]) return false; o.p[id]=(o.p[id]||0)+1; o.n=(o.n||0)+1; LEG.salvar(o); return true; };
LEG.lista=function(){ const o=LEG.ler(); return Object.keys(o.p).map(k=>LEG.perks[k].n+(o.p[k]>1?' x'+o.p[k]:'')); };
G.on('normalizar',S=>{ if(!S||S.jog<0||S.legadoOk||S.dia>1) return; S.legadoOk=true; const o=LEG.ler(); const tot=LEG.total(); if(!tot) return; const J=S.facs[S.jog]; const pol=J.tipo==='policia'; const ts=G.terrsDe(S.jog); const q=k=>o.p[k]||0;
  J.caixa+=15000*q('caixa'); J.resp+=8*q('resp');
  if(q('pontos')){ if(!S.perso) S.perso={xp:0,nivel:1,pontos:0,hab:{neg:0,est:0,san:0,emp:0,inf:0},total:0}; S.perso.pontos+=q('pontos'); }
  if(!pol){ ts.forEach(i=>{ S.t[i].sol+=3*q('tropa'); S.t[i].olh+=q('olh'); }); if(q('arrego')){ S.arrego[J.id]=S.arrego[J.id]||{}; ts.forEach(i=>{ S.arrego[J.id][G.T[i].b]=Math.max(S.arrego[J.id][G.T[i].b]||0,30*q('arrego')); }); } }
  X.log('Legado de histórias anteriores: '+LEG.lista().join(', ')+'.','inicio'); });
LEG.sorteio=function(){ const ids=Object.keys(LEG.perks).sort(()=>Math.random()-.5); return ids.slice(0,3); };
LEG.html=function(){ const L=LEG.lista(); return L.length?'<div class="sub">Legado ativo: '+esc(L.join(', '))+'. ('+LEG.total()+' de '+MAX+')</div>':''; };
LEG.abrir=function(volta){ const S=G.S,J=G.jog(); const dados=window.HQ?HQ.dados():{dia:S.dia,terr:G.terrsDe(S.jog).length,pico:0,picoCx:0,inv:S.stats.inv};
  const enc=S.fim||S.venceu; if(!enc&&S.dia<30) return UI.modal({tit:'Ainda é cedo',corpo:'<p>O legado só vale para histórias que já deram o que falar. Jogue até o dia 30, ou até a vitória ou o fim da linha, para guardar um bônus para a próxima história.</p>',ops:[{t:'Fechar',fn:()=>{ if(volta) volta(); }}]}); const jaColheu=S.legadoColhido; const cheio=LEG.total()>=MAX;
  let h='<p>'+esc(J.chefe)+', '+esc(J.nome)+': '+dados.dia+' dias, até '+dados.pico+' comunidades no auge, '+dados.inv+' invasões e '+R$(dados.picoCx)+' no maior caixa.</p>';
  if(jaColheu) h+='<p class="sub">Você já colheu o legado desta história.</p>'; else if(cheio) h+='<p class="sub">O legado está cheio ('+MAX+' bônus). Os bônus atuais continuam valendo.</p>';
  else h+='<p>Escolha um bônus permanente para a próxima história:</p>';
  h+=LEG.html();
  const ops=[]; if(!jaColheu&&!cheio){ LEG.sorteio().forEach(id=>ops.push({t:LEG.perks[id].n+': '+LEG.perks[id].d,fn:()=>{ LEG.add(id); S.legadoColhido=true; G.salvar(); LEG.confirmar(); }})); }
  ops.push(volta?{t:'Voltar',fn:()=>{ if(volta) volta(); }}:{t:'Fechar',fn:()=>{}}); if(jaColheu||cheio) ops.unshift({t:'Começar uma nova história',cls:'pri',fn:()=>{ G.apagar(); location.reload(); }});
  UI.modal({img:'img/fundo.webp',tit:enc?'Fim de história':'Encerrar esta história',corpo:h,ops,fixo:true}); };
LEG.confirmar=function(){ UI.modal({tit:'Legado guardado',corpo:'<p>O bônus fica salvo neste aparelho e vale em todo jogo novo.</p>'+LEG.html()+'<p class="sub">Começar agora apaga o jogo atual.</p>',ops:[{t:'Começar uma nova história',cls:'pri',fn:()=>{ G.apagar(); location.reload(); }},{t:'Ficar neste jogo',fn:()=>{}}],fixo:true}); };
LEG.inicio=function(){ try{ const b=document.getElementById('btNovo'); if(!b||!LEG.total()) return; let e=document.getElementById('legInfo'); if(!e){ e=document.createElement('div'); e.id='legInfo'; e.className='sub'; e.style.cssText='margin:10px 14px;text-align:center'; b.parentNode.insertBefore(e,b.nextSibling); } e.textContent='Legado ativo na próxima história: '+LEG.lista().join(', ')+'.'; }catch(e){} };
LEG.inicio();
})();
