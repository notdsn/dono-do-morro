/* Dono do Morro v9 - retomar favela perdida: janela de 7 dias com bônus, provocação do invasor e destaque no mapa. */
(function(){
const G=window.G, T=G.T, X=G._x;
const RET=window.RET={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=G.POOL;
P['ret.prov']=['{t} agora é nossa, {j}. Se quiser de volta, vem buscar.','Tomei {t} e vou ficar. Tu tem uma semana pra reagir ou esquecer.','Tua gente fugiu de {t} sem dar um tiro à toa. Vem de novo se tiver coragem.','{t} mudou de dono. Aprende a perder, {j}.'];
P['ret.ok']=['VOLTOU PRA CASA: {j} retomou {t} em {d} dia(s). Os moradores comemoraram e a facção rival saiu pela mata.','{t} foi retomada. O morador abriu as portas e entregou o esconderijo do invasor.','Ocupação desfeita: {t} voltou ao comando de {j}.'];
P['ret.perde']=['Passou o prazo: {t} já era. Os moradores se acostumaram com o novo dono.','A chance de retomar {t} acabou. O novo comando se firmou.'];
const bonus=i=>Math.round(Math.max(2500,Math.min(15000,T[i].p*.5))/100)*100;
G.on('invasao',res=>{ const S=G.S,J=S.jog; if(!res||res.alvo==null) return; S.retomar=S.retomar||{};
  if(res.def===J&&res.venceu&&res.atac>=0&&res.atac!==J&&!G.ehPolicia(res.atac)){ const i=res.alvo; S.retomar[i]={ate:S.dia+7,por:res.atac,desde:S.dia,bonus:bonus(i)}; const t=S.t[i]; t.sol=Math.max(1,Math.floor(t.sol*.85));
    const C=S.chefes&&S.chefes[res.atac]; if(C&&C.vivo&&!S.ausente) G.fone.enviar('f'+res.atac,G.frase('ret.prov',{t:T[i].n,j:G.jog().chefe}),{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f:res.atac}}); }
  else if(res.atac===J&&res.venceu&&S.retomar[res.alvo]){ const r=S.retomar[res.alvo]; delete S.retomar[res.alvo]; const F=G.jog(); F.caixa+=r.bonus; F.resp+=3; const cdd=S.dia-r.desde; if(G.xp) G.xp(40,'retomada');
    X.log(G.frase('ret.ok',{j:F.nome,t:T[res.alvo].n,d:cdd})+' Bônus de '+R$(r.bonus)+' dos comerciantes.','guerra',{t:res.alvo,manchete:true,img:'barricada'}); } });
G.on('diaNovo',()=>{ const S=G.S; const R=S.retomar; if(!R) return; Object.keys(R).forEach(k=>{ const r=R[k],t=S.t[k]; if(t.d===S.jog){ delete R[k]; return; } if(S.dia>r.ate){ delete R[k]; if(!S.ausente) X.log(G.frase('ret.perde',{t:T[k].n}),'info',{t:+k}); } }); });
const ee=G.estiloMapa; G.estiloMapa=function(i){ const x=ee&&ee(i); if(x) return x; const r=G.S.retomar&&G.S.retomar[i]; if(r&&G.S.t[i].d!==G.S.jog) return {sc:'#ffd23f',w:3.2,fo:.6}; return null; };
const ch=G.chipsExtra; G.chipsExtra=function(i){ const S=G.S; let h=ch?ch(i):''; const r=S.retomar&&S.retomar[i]; if(r&&S.t[i].d!==S.jog) h+='<span class="chip" style="background:#5a4a0a">Retomar até o dia '+r.ate+': bônus '+R$(r.bonus)+'</span>'; return h; };
RET.html=function(){ const S=G.S; const L=Object.keys(S.retomar||{}).filter(k=>S.t[k].d!==S.jog); if(!L.length) return '';
  let h='<div class="sec">Para retomar</div>'; L.sort((a,b)=>S.retomar[a].ate-S.retomar[b].ate).forEach(k=>{ const r=S.retomar[k],f=S.t[k].d; const por=f<0?'Independente':S.facs[f].nome; const res=r.ate-S.dia+1;
    h+='<div class="card"><div class="lin"><div class="grow"><div class="nm">'+esc(T[k].n)+'</div><div class="sub">Perdida para '+esc(por)+'. Retome em '+res+' dia(s) e ganhe '+R$(r.bonus)+' e respeito.</div></div><button class="bt sm amb" data-act="verT" data-i="'+k+'">Ver no mapa</button></div></div>'; });
  return h; };
G.on('normalizar',S=>{ if(!S.retomar) S.retomar={}; });
})();
