/* Dono do Morro v10 - jornal em formato de capa (Folha do Morro) e redes do subúrbio (posts gerados do que aconteceu). */
(function(){
const G=window.G;
const JN=window.JORNAL={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PRI={queda:9,capitulo:8,guerra:7,invasao:6,upp:6,operacao:5,pacote:5,corregedoria:5,esquema:4,diplomacia:3,presos:3,regiao:5,inicio:1};
const peso=x=>{ const S=G.S; let p=(x.manchete?20:0)+(PRI[x.tipo]||2); if(x.resumo) p-=5; if((x.t!=null&&S.t[x.t]&&S.t[x.t].d===S.jog)||x.f===S.jog) p+=6; if(x.txt.indexOf(S.facs[S.jog].nome)>=0) p+=2; return p; };
JN.capa=function(L,H){ const S=G.S; const rec=L.filter(x=>x.dia>=S.dia-2).slice(); const base=(rec.length?rec:L.slice(0,12));
  const ord=base.map((x,k)=>[x,k]).sort((a,b)=>peso(b[0])-peso(a[0])||a[1]-b[1]).map(a=>a[0]); if(!ord.length) return '<div class="sub">Nada ainda.</div>';
  const m=ord[0]; const sec=ord.slice(1,5); const img=x=>H.img(x.img||H.padrao[x.tipo]||'soldado');
  let h='<div class="capa"><div class="cmast"><small>Edição de '+esc(H.data(S.dia))+' · Nº '+S.dia+'</small><h2>FOLHA DO MORRO</h2><small>O jornal que a zona lê</small></div>'+
   '<div class="chl"><img src="'+img(m)+'" alt=""><em>'+(m.tipo==='capitulo'?'Capítulo':'Manchete')+'</em><h3>'+esc(m.txt)+'</h3>'+(m.t!=null?'<a href="#" data-act="verT" data-i="'+m.t+'">Ver no mapa</a>':'')+'</div>';
  if(sec.length){ h+='<div class="csec">'+sec.map(x=>'<div class="cit"><img src="'+img(x)+'" alt=""><p>'+esc(x.txt)+(x.n>1?' (x'+x.n+')':'')+'</p>'+(x.t!=null?'<a href="#" data-act="verT" data-i="'+x.t+'">Ver no mapa</a>':'')+'</div>').join('')+'</div>'; }
  return h+'</div>'; };
const hs=s=>{ let h=5381; for(let k=0;k<s.length;k++) h=((h<<5)+h+s.charCodeAt(k))>>>0; return h; };
const PAG={
 folha:{n:'Folha do Morro',h:'@FolhaDoMorro',c:'#b32217',i:'FM',f:['ÚLTIMA HORA: {t}','Manchete do dia. {t}','{t} Detalhes na edição de hoje.']},
 plantao:{n:'Plantão Subúrbio',h:'@PlantaoSuburbio',c:'#c47a10',i:'PS',f:['URGENTE. {t}','{t} Moradores relatam barulho desde a madrugada.','{t} Evite a região por enquanto.']},
 radar:{n:'Radar da Zona Norte',h:'@RadarDaZonaNorte',c:'#1f6fb2',i:'RZ',f:['Atenção, quem passa por lá: {t}','{t} Siga o Radar para atualizações.','Alerta de segurança. {t}']},
 morador:{n:'Morador Sem Filtro',h:'@MoradorSemFiltro',c:'#4a5a3a',i:'MS',f:['gente, {l}','só eu que acho isso um absurdo? {t}','{t} e a gente aqui sem saber de nada','vi agora: {l}']}
};
const QUAL={queda:'folha',capitulo:'folha',regiao:'folha',guerra:'plantao',invasao:'plantao',operacao:'radar',pacote:'radar',upp:'radar',corregedoria:'radar',arrego:'radar'};
const mil=n=>n>=1000?(n/1000).toFixed(1).replace('.',',')+' mil':String(n);
JN.redes=function(L,H){ if(!L.length) return '<div class="sub">Nada ainda.</div>'; let h='<div class="sub" style="margin:2px 2px 8px">Perfis do subúrbio comentando o que aconteceu. Quem fala mais alto nem sempre sabe de tudo.</div>';
  L.filter(x=>!/^Você/.test(x.txt)).slice(0,28).forEach(x=>{ const k=hs(x.dia+'|'+x.tipo+'|'+x.txt); const pg=PAG[x.manchete&&!QUAL[x.tipo]?'folha':(QUAL[x.tipo]||'morador')]; const t=x.txt.replace(/\s+$/,''); const l=t.charAt(0).toLowerCase()+t.slice(1);
    const txt=pg.f[k%pg.f.length].replace('{t}',t).replace('{l}',l); const base=pg===PAG.morador?30:(x.manchete?900:160); const likes=base+(k%(x.manchete?3200:700)); const com=Math.max(2,Math.round(likes/(6+k%9))); const comp=Math.round(likes/(9+k%7));
    h+='<div class="post"><div class="av" style="background:'+pg.c+'">'+pg.i+'</div><div class="pb"><div class="ph"><b>'+pg.n+'</b><span>'+pg.h+' · dia '+x.dia+'</span></div><p>'+esc(txt)+(x.n>1?' (x'+x.n+')':'')+'</p>'+(x.manchete||(k%5===0)?'<img src="'+H.img(x.img||H.padrao[x.tipo]||'soldado')+'" alt="">':'')+'<div class="pa"><span>'+mil(com)+' comentários</span><span>'+mil(comp)+' compartilhamentos</span><span>'+mil(likes)+' curtidas</span></div></div></div>'; });
  return h; };
})();
