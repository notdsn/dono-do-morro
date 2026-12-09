/* Dono do Morro v9 - preparar a defesa da favela: barricada, contenção maior e rota de fuga. */
(function(){
const G=window.G, D=window.DADOS, T=G.T;
const DF=window.DEF={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
D.DEFESA={
 barr:{nome:'Barricada na entrada',max:3,custo:[2500,5000,9000],desc:'Cada nível dá +10% de força na defesa contra invasão e operação.'},
 cont:{nome:'Contenção maior',max:2,custo:[4000,8000],desc:'Mais gente armada nos becos: +8% de força por nível.'},
 rota:{nome:'Rota de fuga pela mata',max:1,custo:[3500],desc:'Se a área cair, quase metade da tropa escapa e vai para uma comunidade sua vizinha.'}
};
const esc2=k=>{ return k; };
function df(i){ const t=G.S.t[i]; if(!t.df||t.df.d!==t.d) t.df={d:t.d,barr:0,cont:0,rota:0}; return t.df; }
DF.get=df;
const escala=i=>Math.max(.8,Math.min(3,T[i].p/5000));
DF.custo=(i,k)=>{ const d=df(i),c=D.DEFESA[k]; return d[k]>=c.max?0:Math.round(c.custo[d[k]]*escala(i)/100)*100; };
G.defFator=function(i){ const t=G.S.t[i]; if(t.d!==G.S.jog||!t.df||t.df.d!==t.d) return 1; return 1+.10*t.df.barr+.08*t.df.cont; };
const base=G.forcaDefesa; G.forcaDefesa=function(i){ return base(i)*G.defFator(i); };
G.rotaFuga=function(i,dono){ const t=G.S.t[i]; return !!(t.df&&t.df.d===dono&&dono===G.S.jog&&t.df.rota); };
DF.comprar=function(i,k){ const S=G.S,t=S.t[i],c=D.DEFESA[k]; if(!c||t.d!==S.jog) return {ok:false}; const d=df(i); if(d[k]>=c.max) return {ok:false,msg:'Já está no máximo.'};
  const v=DF.custo(i,k); const J=G.jog(); if(J.caixa<v) return {ok:false,msg:'Sem dinheiro.'}; J.caixa-=v; G.nota(J.id,'Defesas',v); d[k]++; return {ok:true,msg:c.nome+' pronta em '+T[i].n+'.'}; };
DF.html=function(i){ const t=G.S.t[i]; if(t.d!==G.S.jog||G.jog().tipo==='policia') return ''; const d=df(i); const J=G.jog();
  let h='<div class="sec" style="margin-top:10px">Defesa da favela</div><div class="sub" style="margin:0 2px 4px">Força na defesa: +'+Math.round((G.defFator(i)-1)*100)+'%. Vale contra invasão de facção e operação da polícia.</div>';
  Object.keys(D.DEFESA).forEach(k=>{ const c=D.DEFESA[k]; const n=d[k]; const full=n>=c.max;
    h+='<div class="eqp"><div class="grow"><b>'+esc(c.nome)+(c.max>1?' ('+n+'/'+c.max+')':(n?': pronta':''))+'</b><small>'+esc(c.desc)+'</small></div>'+(full?'':'<div style="flex:none;margin-left:8px"><button class="bt sm amb" style="min-width:84px;white-space:nowrap" data-act="defesa" data-k="'+k+'">'+R$(DF.custo(i,k))+'</button></div>')+'</div>'; });
  return h; };
})();
