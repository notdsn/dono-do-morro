/* Dono do Morro v8 - Dono de cada região: nove metas regionais com título e vantagem pequena. */
(function(){
const G=window.G, T=G.T;
const REG=window.REG={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ZS=[]; const POP={}; T.forEach(t=>{ if(!(t.z in POP)){ POP[t.z]=0; ZS.push(t.z); } POP[t.z]+=t.p; });
REG.nomes=ZS.slice().sort((a,b)=>POP[b]-POP[a]);
// moradores por facção em cada região
REG.calcular=function(){ const S=G.S; const R={}; REG.nomes.forEach(z=>R[z]={z,pop:POP[z],n:0,por:{}}); T.forEach((t,i)=>{ const r=R[t.z]; r.n++; const d=S.t[i].d; if(d>=0) r.por[d]=(r.por[d]||0)+t.p; });
  return REG.nomes.map(z=>{ const r=R[z]; let lid=-1,mx=0; for(const f in r.por) if(r.por[f]>mx){ mx=r.por[f]; lid=+f; } const meu=(r.por[S.jog]||0)/r.pop; r.meu=meu; r.lider=lid; r.pctLider=mx/r.pop; r.falta=Math.max(0,Math.ceil(r.pop*.5-(r.por[S.jog]||0))); r.dono=!!(S.donos&&S.donos[z]); return r; }); };
G.donoReg=function(i,f){ const S=G.S; return !!(S&&S.donos&&f===S.jog&&S.donos[T[i].z]); };
G.addMod('calor',(f,i)=>G.donoReg(i,f)?0.9:1);
function atualizar(){ const S=G.S; if(!S) return; S.donos=S.donos||{};
  REG.calcular().forEach(r=>{ const tem=!!S.donos[r.z]; if(!tem&&r.meu>=.5){ S.donos[r.z]=S.dia; const J=G.jog(); J.resp+=4;
      G._x.log('DONO DA '+r.z.toUpperCase()+': '+J.nome+' controla '+Math.round(r.meu*100)+'% dos moradores da região. Arrego 15% mais barato e menos calor por lá.','regiao',{manchete:true,img:'barricada'});
      try{ G.fone.enviar('braco',G.vari(['Chefe, '+r.z+' é nossa. Os moradores já chamam o senhor de dono da região.','Virou título: dono de '+r.z+'. O respeito subiu em todo o morro.','Mais da metade de '+r.z+' é nossa. A turma tá comemorando.']),{}); }catch(e){}
      G.emit('regiao',{z:r.z,dono:true}); }
    else if(tem&&r.meu<.45){ delete S.donos[r.z]; G._x.log('Você perdeu o título de dono da '+r.z+': o controle caiu para '+Math.round(r.meu*100)+'%.','regiao'); G.emit('regiao',{z:r.z,dono:false}); } });
  const nd=Object.keys(S.donos).length; if(nd&&S.dia%3===0) G.jog().resp+=nd*0.5; }
G.on('diaNovo',atualizar);
G.on('normalizar',S=>{ if(!S.donos) S.donos={}; });
REG.html=function(){ const S=G.S,J=G.jog(); const L=REG.calcular(); const nd=L.filter(r=>r.dono).length;
  let h='<div class="sec">Donos das regiões ('+nd+' de '+L.length+')</div><div class="card sub" style="margin-bottom:6px">Domine mais da metade dos moradores de uma região para virar dono dela: arrego 15% mais barato, menos calor e mais respeito.</div>';
  L.forEach(r=>{ const w=Math.round(r.meu*100); const outro=r.lider>=0&&r.lider!==S.jog?S.facs[r.lider]:null;
    h+='<div class="card reg"><div class="lin"><div class="grow"><div class="nm">'+esc(r.z)+(r.dono?' <span class="chip" style="background:#3b3112;color:#e6b34a">Dono</span>':'')+'</div><div class="sub">'+(r.dono?'Você controla '+w+'% dos '+fmt(r.pop)+' moradores.':(r.meu>0?'Você: '+w+'%. Faltam '+fmt(r.falta)+' moradores para virar dono.':'Nenhum morador sob seu controle.')+(outro?' Quem manda mais: '+esc(outro.nome)+' ('+Math.round(r.pctLider*100)+'%).':''))+'</div><div class="barra" style="margin-top:5px"><i style="width:'+Math.min(100,w*2)+'%"></i></div></div></div></div>'; });
  return h; };
})();
