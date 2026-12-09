/* Dono do Morro v10 - desafio da semana: mesmo desafio para todo mundo na mesma semana, resultado guardado no aparelho. */
(function(){
const G=window.G, T=G.T, X=G._x;
const DES=window.DES={};
const KEY='ddmDesafios';
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IDS=['invadir','caixa','alvo','firme','regiao','chefe','fachada','tropa'];
const INI=Date.UTC(2026,0,5);
DES.semana=()=>Math.floor((Date.now()-INI)/(7*864e5));
DES.dataSemana=w=>{ const d=new Date(INI+w*7*864e5); return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'UTC'}); };
DES.ler=()=>{ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ return {}; } };
DES.gravar=(w,o)=>{ const L=DES.ler(); L['s'+w]=o; try{ localStorage.setItem(KEY,JSON.stringify(L)); }catch(e){} };
DES.cumpridos=()=>Object.values(DES.ler()).filter(x=>x&&x.ok).length;
const somaSol=()=>{ const S=G.S; let n=0; G.terrsDe(S.jog).forEach(i=>n+=S.t[i].sol); return n; };
const somaRk=()=>{ const S=G.S; let n=0; G.terrsDe(S.jog).forEach(i=>n+=G.racketsDe(i).length); return n; };
// define o desafio da semana (determinístico) com parâmetros que dependem do estado ao aceitar
DES.def=function(w,S){ const id=IDS[((w%8)+8)%8]; const v=w%3; const J=S&&S.jog>=0?G.jog():null;
  const D={id,w,rew:20000+v*8000};
  if(id==='invadir'){ D.n=5+v; D.dias=12+v*2; D.tit='Tomar '+D.n+' comunidades em '+D.dias+' dias'; }
  else if(id==='caixa'){ D.n=100000+v*50000; D.dias=16; D.tit='Juntar mais '+R$(D.n)+' em caixa em '+D.dias+' dias'; }
  else if(id==='alvo'){ const alvos=T.map((t,i)=>[i,t.p]).sort((a,b)=>b[1]-a[1]).slice(0,16).map(x=>x[0]); let k=(w*5+v)%alvos.length; let i=alvos[k]; if(S){ for(let z=0;z<alvos.length;z++){ i=alvos[(k+z)%alvos.length]; if(S.t[i].d!==S.jog&&!S.t[i].fora) break; } } D.alvo=i; D.dias=26; D.tit='Tomar '+T[i].n+' em '+D.dias+' dias'; }
  else if(id==='firme'){ D.dias=18+v*2; D.tit='Ficar '+D.dias+' dias sem perder nenhuma comunidade'; D.rew+=4000; }
  else if(id==='regiao'){ const zs=window.REG?window.REG.nomes:[]; let z=zs[(w*3+v)%Math.max(1,zs.length)]; if(S&&window.REG){ for(let q=0;q<zs.length;q++){ z=zs[((w*3+v)+q)%zs.length]; if(!S.donos||!S.donos[z]) break; } } D.z=z; D.dias=45; D.tit='Virar dono da região '+z+' em '+D.dias+' dias'; D.rew+=12000; }
  else if(id==='chefe'){ D.dias=40; D.tit='Derrubar o chefe de uma facção rival em '+D.dias+' dias'; D.rew+=8000; }
  else if(id==='fachada'){ D.n=3; D.dias=14; D.tit='Montar '+D.n+' negócios de fachada em '+D.dias+' dias'; }
  else { D.n=60+v*20; D.dias=22; D.tit='Colocar mais '+D.n+' soldados nas suas comunidades em '+D.dias+' dias'; }
  return D; };
DES.aceitar=function(){ const S=G.S; if(G.ehPolicia(S.jog)) return false; const w=DES.semana(); if(S.desafio&&S.desafio.w===w) return false; const d=DES.def(w,S); d.ini=S.dia; d.estado='ativo'; d.cont=0; d.perdeu=false;
  d.base=d.id==='caixa'?G.jog().caixa:d.id==='fachada'?somaRk():d.id==='tropa'?somaSol():0; d.min0=G.terrsDe(S.jog).length; S.desafio=d; G.salvar(); return true; };
DES.prog=function(){ const S=G.S,d=S.desafio; if(!d) return ''; const rest=Math.max(0,d.ini+d.dias-S.dia);
  if(d.id==='invadir') return d.cont+' de '+d.n+' tomadas';
  if(d.id==='caixa') return R$(Math.max(0,G.jog().caixa-d.base))+' de '+R$(d.n);
  if(d.id==='alvo') return S.t[d.alvo].d===S.jog?'conquistada':'ainda não é sua';
  if(d.id==='firme') return Math.min(d.dias,S.dia-d.ini)+' de '+d.dias+' dias';
  if(d.id==='regiao'){ const r=window.REG?window.REG.calcular().find(x=>x.z===d.z):null; return r?'controle '+Math.round(r.meu*100)+'% de 50%':''; }
  if(d.id==='chefe') return d.cont?'chefe derrubado':'nenhum ainda';
  if(d.id==='fachada') return Math.max(0,somaRk()-d.base)+' de '+d.n;
  return Math.max(0,somaSol()-d.base)+' de '+d.n; };
function cumprir(d){ const S=G.S,J=G.jog(); d.estado='ok'; d.fim=S.dia; J.caixa+=d.rew; J.resp+=5; if(G.xp) G.xp(150,'desafio'); DES.gravar(d.w,{id:d.id,ok:true,dias:S.dia-d.ini,tit:d.tit});
  X.log('DESAFIO DA SEMANA CUMPRIDO: '+d.tit+'. Prêmio de '+R$(d.rew)+' e mais respeito.','queda',{manchete:true,img:'dinheiro'}); }
function falhar(d,motivo){ const S=G.S; d.estado='falhou'; d.fim=S.dia; const o=DES.ler()['s'+d.w]; if(!(o&&o.ok)) DES.gravar(d.w,{id:d.id,ok:false,tit:d.tit}); X.log('Desafio da semana perdido: '+d.tit+'. '+motivo,'info'); }
G.on('invasao',res=>{ const S=G.S,d=S.desafio; if(!d||d.estado!=='ativo'||!res||!res.venceu||res.atac!==S.jog) return; if(d.id==='invadir') d.cont++; });
G.on('chefeCaiu',e=>{ const d=G.S.desafio; if(d&&d.estado==='ativo'&&d.id==='chefe'&&e.quem==='jog') d.cont++; });
G.on('diaNovo',()=>{ const S=G.S,d=S.desafio; if(!d||d.estado!=='ativo') return; const J=G.jog(); let ok=false;
  if(d.id==='invadir') ok=d.cont>=d.n; else if(d.id==='caixa') ok=J.caixa-d.base>=d.n; else if(d.id==='alvo') ok=S.t[d.alvo].d===S.jog; else if(d.id==='regiao') ok=!!(S.donos&&S.donos[d.z]); else if(d.id==='chefe') ok=d.cont>0; else if(d.id==='fachada') ok=somaRk()-d.base>=d.n; else if(d.id==='tropa') ok=somaSol()-d.base>=d.n;
  else if(d.id==='firme'){ const n=G.terrsDe(S.jog).length; if(n<d.min0){ return falhar(d,'Uma comunidade foi perdida.'); } ok=S.dia-d.ini>=d.dias; }
  if(ok) return cumprir(d); if(S.dia>=d.ini+d.dias) falhar(d,'O prazo acabou.'); });
G.on('normalizar',S=>{ if(S.desafio===undefined) S.desafio=null; });
DES.htmlCard=function(){ const S=G.S,d=S.desafio; if(!d||d.estado!=='ativo'||G.ehPolicia(S.jog)) return ''; const rest=Math.max(0,d.ini+d.dias-S.dia);
  return '<div class="card"><div class="lin"><div class="grow"><div class="nm">Desafio da semana</div><div class="sub">'+esc(d.tit)+'</div><div class="sub"><b>'+esc(DES.prog())+'</b> · faltam '+rest+' dia(s) · prêmio '+R$(d.rew)+'</div></div></div></div>'; };
DES.abrir=function(){ const S=G.S; if(G.ehPolicia(S.jog)) return UI.modal({tit:'Desafio da semana',corpo:'<p>Os desafios valem para quem comanda uma facção.</p>',ops:[{t:'Fechar',fn:()=>{}}]});
  const w=DES.semana(); const d0=(S.desafio&&S.desafio.w===w)?S.desafio:DES.def(w,S); const feito=DES.ler()['s'+w];
  let h='<p class="sub">Semana de '+DES.dataSemana(w)+'. O desafio é igual para todo mundo e renova toda segunda-feira.</p><div class="card"><div class="nm">'+esc(d0.tit)+'</div><div class="sub">Prêmio: '+R$(d0.rew)+' e respeito.</div></div>';
  let ops=[];
  if(S.desafio&&S.desafio.w===w){ const d=S.desafio; h+='<p><b>'+(d.estado==='ok'?'Cumprido no dia '+d.fim+'.':d.estado==='falhou'?'Não deu desta vez (dia '+d.fim+').':'Em andamento: '+esc(DES.prog())+'.')+'</b></p>'; }
  else { h+='<p>Aceitar vale para o jogo atual. O prazo começa agora.</p>'; ops.push({t:'Aceitar o desafio',cls:'pri',fn:()=>{ if(DES.aceitar()){ UI.toast('Desafio aceito.'); UI.atualizar(); } }}); }
  if(feito&&feito.ok&&!(S.desafio&&S.desafio.w===w)) h+='<p class="sub">Você já cumpriu este desafio em outro jogo.</p>';
  h+='<p class="sub">Desafios cumpridos até hoje neste aparelho: '+DES.cumpridos()+'.</p>';
  ops.push({t:'Fechar',fn:()=>{}}); UI.modal({img:'img/fundo.webp',tit:'Desafio da semana',corpo:h,ops}); };
})();
