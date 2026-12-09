/* Dono do Morro v8 - resumo de quando você volta. Os dias passam sozinhos até um limite e o jogador não perde comunidade enquanto está fora. */
(function(){
const G=window.G, T=G.T, UI=window.UI;
const VT=window.VOLTA={};
const HORAS_POR_DIA=2, MAX_DIAS=5, CH='ddmVisto';
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function visto(){ try{ localStorage.setItem(CH,String(Date.now())); }catch(e){} }
function lido(){ try{ const v=+localStorage.getItem(CH); return v>0?v:0; }catch(e){ return 0; } }
VT.dias=function(ms){ return Math.min(MAX_DIAS,Math.floor(ms/3600000/HORAS_POR_DIA)); };
// passa os dias de ausência e guarda um relatório
VT.simular=function(dias){ const S=G.S; if(!S||S.fim||dias<=0) return null; const J=G.jog();
  const cx0=J.caixa, terr0=G.terrsDe(J.id).slice(), jor0=S.jornal.length, dia0=S.dia, nf0=G.fone.naoLidas(), ult0=(S.livro&&S.livro.hist&&S.livro.hist.length)||0;
  S.ausente=true; try{ for(let d=0;d<dias&&!S.fim;d++){ S.pend=S.pend.filter(p=>false); G.passarDia(); } } finally { S.ausente=false; } S.pend=[]; S.noite=false;
  const hist=(S.livro.hist||[]).slice(-dias); const op=hist.reduce((a,x)=>a+x.op,0);
  const novos=S.jornal.filter(x=>x.dia>=dia0);
  const rel={dias:dia0===S.dia?0:S.dia-dia0,de:dia0,ate:S.dia,caixa0:Math.round(cx0),caixa1:Math.round(J.caixa),op:Math.round(op),var:Math.round(J.caixa-cx0),terr0:terr0.length,terr1:G.terrsDe(J.id).length,msgs:G.fone.naoLidas()-nf0,
    meus:novos.filter(x=>x.f===J.id||x.d===J.id||(x.t!=null&&(S.t[x.t].d===J.id||terr0.includes(x.t)))||['alerta','presos','arrego','evento','esquema','regiao'].includes(x.tipo)).slice(-6).map(x=>({dia:x.dia,txt:x.txt,t:x.t})),
    cidade:novos.filter(x=>['invasao','queda','guerra','diplomacia','upp','pacote'].includes(x.tipo)).slice(-4).map(x=>({dia:x.dia,txt:x.txt}))};
  S.voltaRel=rel; G.salvar(); return rel; };
VT.modal=function(rel){ if(!rel||!UI) return; const S=G.S;
  let c='<p>Enquanto você esteve fora, <b>passaram '+rel.dias+' '+(rel.dias===1?'dia':'dias')+'</b> no Rio. Nenhuma comunidade sua foi tomada: a tropa segurou tudo.</p>';
  c+='<div class="kv"><div><small>Caixa antes</small><b>'+R$(rel.caixa0)+'</b></div><div><small>Caixa agora</small><b>'+R$(rel.caixa1)+'</b></div><div><small>Variação</small><b class="'+(rel.var<0?'r':'g')+'">'+(rel.var>=0?'+':'-')+fmt(Math.abs(rel.var))+'</b></div></div>';
  c+='<div class="sub" style="margin:-4px 2px 8px">Operação: '+(rel.op>=0?'+':'-')+R$(Math.abs(rel.op))+' nos '+rel.dias+' dias · '+rel.terr1+' comunidades'+(rel.msgs>0?' · '+rel.msgs+' mensagens novas no celular':'')+'</div>';
  const linha=x=>'<div class="news"><div><p>'+esc(x.txt)+'</p><small>Dia '+x.dia+'</small></div></div>';
  if(rel.meus.length) c+='<div class="sec">Com você</div>'+rel.meus.map(linha).join('');
  if(rel.cidade.length) c+='<div class="sec">Pela cidade</div>'+rel.cidade.map(linha).join('');
  if(!rel.meus.length&&!rel.cidade.length) c+='<p class="sub">Foi uma ausência tranquila.</p>';
  UI.modal({img:'img/fundo.webp',tit:'Enquanto você esteve fora',corpo:c,ops:[{t:'Ver caixa do dia',fn:()=>{ if(window.CAIXA) CAIXA.abrir(); }},{t:'Voltar ao jogo',cls:'pri',fn:()=>{}}]}); };
let rodando=false;
VT.checar=function(forca){ const S=G.S; if(rodando||!S||S.fim) return; const hud=document.getElementById('hud'); if(!hud||hud.classList.contains('oculto')) return;
  const m=document.getElementById('modal'); if(m&&!m.classList.contains('oculto')) return;
  const t0=lido(); if(!t0){ visto(); return; } const d=VT.dias(Date.now()-t0);
  if(d<1){ if(Date.now()-t0>120000||forca) visto(); return; }
  rodando=true; try{ const rel=VT.simular(d); visto(); if(window.UI&&UI.atualizar) UI.atualizar(); VT.modal(rel); } finally { rodando=false; } };
VT.teste=function(horas){ try{ localStorage.setItem(CH,String(Date.now()-horas*3600000)); }catch(e){} VT.checar(); };
if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) visto(); else setTimeout(()=>VT.checar(),400); });
  window.addEventListener('pagehide',visto);
  setInterval(()=>{ if(!document.hidden&&G.S){ const t0=lido(); if(t0&&Date.now()-t0<60000&&!rodando){ visto(); } VT.checar(); } },2000);
}
})();
