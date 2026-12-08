/* Dono do Morro v3 - partida rápida numa região, ciclo de dia e noite e controle de som. */
(function(){
const G=window.G, D=window.DADOS, T=G.T, UI=window.UI, M=window.M;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const ICO={lua:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',sol:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 som:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/>',mudo:'<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l4 6M21 9l-4 6"/>'};
const ic=n=>'<svg class="ic" viewBox="0 0 24 24">'+ICO[n]+'</svg>';
const RP={}; window.RAPIDO=RP;
const DIAS=45;
/* ---------------- regras da noite ---------------- */
G.addMod('ataque',f=>G.S&&G.S.noite&&f===G.S.jog?1.15:1);
G.addMod('baixas',f=>G.S&&G.S.noite&&f===G.S.jog?1.2:1);
G.addMod('operacao',()=>G.S&&G.S.noiteDia?.75:1);
G.addMod('receita',()=>G.S&&G.S.noiteDia?.9:1);
G.on('dia',()=>{ const S=G.S; S.noiteDia=!!S.noite; });
G.on('diaNovo',()=>{ const S=G.S; S.noite=false; S.noiteDia=false; });
/* ---------------- partida rápida: regras ---------------- */
const popZ=z=>T.reduce((a,t)=>a+(t.z===z?t.p:0),0);
RP.share=()=>{ const S=G.S,r=S.rapido; if(!r) return 0; let p=0; S.t.forEach((t,i)=>{ if(T[i].z===r.z&&t.d===S.jog) p+=T[i].p; }); return p/popZ(r.z); };
G.vitoriaOk=()=>{ const S=G.S; if(S.rapido) return RP.share()>=S.rapido.meta; return G.share(S.jog)>=D.VITORIA; };
G.on('diaNovo',()=>{ const S=G.S,r=S.rapido; if(!r||S.fim||S.venceu) return; if(S.dia>r.lim){ S.fim='tempo'; G._x.log('O prazo da partida rápida acabou. '+esc(G.jog().nome)+' ficou com '+Math.round(RP.share()*100)+'% de '+r.z+'.','fim'); } });
G.on('normalizar',S=>{ if(S.rapido) S.t.forEach((t,i)=>{ t.fora=T[i].z!==S.rapido.z; }); });
function regioes(){ const Z={}; T.forEach((t,i)=>{ Z[t.z]=Z[t.z]||{n:0,f:{}}; Z[t.z].n++; }); return Object.keys(Z).filter(z=>Z[z].n>=12).sort((a,b)=>Z[b].n-Z[a].n).map(z=>({z,n:Z[z].n})); }
RP.novo=function(){
  G.novo({modo:'faccao',fac:0,preview:true}); $('inicio').classList.add('oculto'); M.atualizar();
  const Z=regioes(); const S=G.S;
  let h='<p class="sub">Uma região só, prazo de '+DIAS+' dias. Dá para jogar em 20 a 30 minutos. Os acontecimentos do Rio chegam mais rápido.</p><div class="rp-lista">';
  Z.forEach(r=>{ const fs={}; S.t.forEach((t,i)=>{ if(T[i].z===r.z&&t.d>=0) fs[t.d]=(fs[t.d]||0)+1; }); const L=Object.keys(fs).sort((a,b)=>fs[b]-fs[a]).map(f=>S.facs[f].sigla+' '+fs[f]);
    h+='<button class="rp-z" data-z="'+esc(r.z)+'"><b>'+esc(r.z)+'</b><small>'+r.n+' comunidades · '+(L.length?esc(L.join(' · ')):'só bondes locais')+'</small></button>'; });
  h+='</div>';
  UI.modal({tit:'Partida rápida',corpo:h,ops:[{t:'Voltar',fn:()=>{ G.S=null; $('inicio').classList.remove('oculto'); }}],fixo:true});
  document.querySelectorAll('#mCaixa .rp-z').forEach(b=>b.onclick=()=>{ som('clique'); const ts=G.S.t.map((t,i)=>i).filter(i=>T[i].z===b.dataset.z); M.verTodos(ts); escolherLado(b.dataset.z); });
};
function escolherLado(z){
  const S=G.S; const fs={}; S.t.forEach((t,i)=>{ if(T[i].z===z&&t.d>=0) fs[t.d]=(fs[t.d]||0)+1; });
  const L=S.facs.filter(F=>fs[F.id]||F.tipo==='policia');
  let h='<p class="sub">'+esc(z)+'. Com quem você joga?</p><div class="rp-lista">';
  L.forEach(F=>{ h+='<button class="rp-z rp-f" data-f="'+F.id+'"><img src="img/chefes2/c'+F.foto+'.webp" alt="" style="--fc:'+F.cor+'"><span><b>'+esc(F.nome)+'</b><small>'+(F.tipo==='policia'?'Polícia: instale UPPs na região.':(fs[F.id]+' comunidades na região'))+'</small></span></button>'; });
  h+='</div>';
  UI.modal({tit:'Escolha o lado',corpo:h,ops:[{t:'Voltar',fn:()=>RP.novo()}],fixo:true});
  document.querySelectorAll('#mCaixa .rp-f').forEach(b=>b.onclick=()=>{ som('destravar'); $('modal').classList.add('oculto'); comecar(z,+b.dataset.f); });
}
function comecar(z,fac){
  G.novo({modo:'faccao',fac,dif:'normal'}); const S=G.S;
  S.rapido={z,lim:DIAS,ms:0,meta:.5};
  S.t.forEach((t,i)=>{ t.fora=T[i].z!==z; });
  const ini=RP.share(); const pol=G.jog().tipo==='policia';
  S.rapido.meta=pol?.25:Math.min(.85,Math.round(Math.max(.5,ini+.2)*20)/20); S.rapido.ini=ini;
  G.jog().caixa+=pol?20000:30000;
  G._x.log('Partida rápida na '+z+': chegue a '+Math.round(S.rapido.meta*100)+'% da população da região em '+DIAS+' dias.','evento',{manchete:true});
  G.salvar(); UI.entrar();
  const ts=S.t.map((t,i)=>i).filter(i=>T[i].z===z); setTimeout(()=>M.enquadrar(ts),120);
  setTimeout(()=>UI.modal({img:'img/fundo.webp',tit:'Partida rápida',corpo:'<p><b>'+esc(z)+'.</b> '+(pol?'Instale UPPs até a PM ocupar '+Math.round(S.rapido.meta*100)+'% da população da região.':'Domine '+Math.round(S.rapido.meta*100)+'% da população da região. Você começa com '+Math.round(ini*100)+'%.')+'</p><p class="sub">Prazo: '+DIAS+' dias. O resto do mapa fica apagado e fora do jogo. Use a noite para atacar mais forte, com mais baixas.</p>',ops:[{t:'Começar',cls:'pri',fn:()=>{}}]}),700);
}
RP.vitoria=function(){ const S=G.S,r=S.rapido; som('vitoria'); const min=Math.round((r.ms||0)/60000);
  UI.modal({img:'img/fundo.webp',tit:'Região dominada',corpo:'<p>'+esc(G.jog().nome)+' chegou a <b>'+Math.round(RP.share()*100)+'%</b> da '+esc(r.z)+' no dia '+S.dia+' de '+r.lim+'.</p><p class="sub">Tempo de jogo: '+(min||1)+' min. Nível '+(S.perso?S.perso.nivel:1)+'. Chefes derrubados: '+(S.hist?S.hist.quedas.filter(q=>q.quem==='jog').length:0)+'.</p>',
    ops:[{t:'Nova partida rápida',cls:'pri',fn:()=>{ G.apagar(); try{ sessionStorage.setItem('ddmRapido','1'); }catch(e){} location.reload(); }},{t:'Continuar jogando',fn:()=>{}}]}); };
RP.fim=function(){ const S=G.S,r=S.rapido; const tempo=S.fim==='tempo';
  UI.modal({img:'img/obj/bope.webp',tit:tempo?'Acabou o prazo':'Fim da linha',corpo:'<p>'+(tempo?'O prazo de '+r.lim+' dias acabou. Você ficou com <b>'+Math.round(RP.share()*100)+'%</b> da '+esc(r.z)+'. A meta era '+Math.round(r.meta*100)+'%.':'Você perdeu sua última comunidade no dia '+S.dia+'.')+'</p>',
    ops:[{t:'Nova partida rápida',cls:'pri',fn:()=>{ G.apagar(); try{ sessionStorage.setItem('ddmRapido','1'); }catch(e){} location.reload(); }},{t:'Novo jogo',fn:()=>{ G.apagar(); location.reload(); }}],fixo:true}); };
/* ---------------- HUD ---------------- */
function hud(){ const S=G.S; if(!S) return; const el=$('rpBar');
  if(el){ if(!S.rapido){ el.classList.add('oculto'); } else { const sh=RP.share(); const r=S.rapido; el.classList.remove('oculto');
    el.innerHTML='<span><b>'+esc(r.z)+'</b> '+Math.round(sh*100)+'% de '+Math.round(r.meta*100)+'%</span><div class="barra"><i style="width:'+Math.min(100,sh/r.meta*100)+'%"></i></div><small>Dia '+Math.min(S.dia,r.lim)+' de '+r.lim+' · '+Math.max(1,Math.round((r.ms||0)/60000))+' min</small>'; } }
  document.body.classList.toggle('noite',!!S.noite); G.som&&G.som.noite&&G.som.noite(S.noite);
  const bn=$('btNoite'); if(bn){ bn.innerHTML=ic(S.noite?'sol':'lua'); bn.classList.toggle('on',!!S.noite); bn.setAttribute('aria-label',S.noite?'É noite':'Esperar a noite'); }
  const bs=$('btSom'); if(bs) bs.innerHTML=ic(G.som&&G.som.ligado?'som':'mudo');
  const hd=$('hudData'); if(hd&&S.noite&&!/noite/.test(hd.textContent)) hd.textContent+=' · noite';
}
RP.hud=hud;
function noite(){ const S=G.S; if(!S) return; if(S.noite){ UI.toast('Já é noite. Ataques 15% mais fortes e com mais baixas. Passe o dia para amanhecer.'); return; }
  S.noite=true; G._x.salvar(); som('radio'); document.body.classList.add('anoitecer'); setTimeout(()=>document.body.classList.remove('anoitecer'),1400);
  UI.atualizar(); UI.toast('Anoiteceu. Ataques 15% mais fortes e mais baixas. Se passar o dia agora: menos operação da polícia e venda 10% menor.'); }
function amanhecer(){ document.body.classList.add('amanhecer'); setTimeout(()=>document.body.classList.remove('amanhecer'),1300); }
G.on('diaNovo',()=>{ if(typeof document!=='undefined') amanhecer(); });
function iniciar(){
  const bn=$('btNoite'); if(bn) bn.onclick=()=>{ som('clique'); noite(); };
  const bs=$('btSom'); if(bs) bs.onclick=()=>{ const on=G.som&&G.som.alternar(); if(on){ G.som.destravar(); G.som.ambiente(true); } UI.toast(on?'Som ligado':'Som desligado'); hud(); };
  const br=$('btRapido'); if(br) br.onclick=()=>{ som('destravar'); RP.novo(); };
  // relógio da partida rápida
  setInterval(()=>{ const S=G.S; if(S&&S.rapido&&!S.fim&&!document.hidden&&!$('hud').classList.contains('oculto')){ S.rapido.ms=(S.rapido.ms||0)+5000; } },5000);
  // som ambiente depois do primeiro toque
  const lig=()=>{ try{ G.som.destravar(); G.som.ambiente(true); }catch(e){} document.removeEventListener('pointerdown',lig); };
  document.addEventListener('pointerdown',lig);
  try{ if(sessionStorage.getItem('ddmRapido')){ sessionStorage.removeItem('ddmRapido'); setTimeout(()=>RP.novo(),400); } }catch(e){}
}
iniciar();
})();
