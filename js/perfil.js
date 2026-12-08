/* Dono do Morro v3 - personagem que evolui: experiência, nível, título, árvore de habilidades e retrato. */
(function(){
const G=window.G, UI=window.UI, T=G.T;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>Math.round(v).toLocaleString('pt-BR');
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const MAXN=30, MAXH=5;
const need=L=>80+40*L;
const TIT={
 trafico:[[1,'Vapor'],[3,'Soldado'],[5,'Gerente de boca'],[8,'Frente do morro'],[12,'Dono do morro'],[16,'Chefe do complexo'],[21,'Chefe do comando'],[27,'Lenda do Rio']],
 milicia:[[1,'Cobrador'],[3,'Miliciano'],[5,'Chefe de área'],[8,'Tenente da milícia'],[12,'Capitão da milícia'],[16,'Major da milícia'],[21,'Comandante da milícia'],[27,'Lenda da Zona Oeste']],
 policia:[[1,'Aspirante'],[3,'Tenente'],[5,'Capitão'],[8,'Major'],[12,'Tenente-coronel'],[16,'Coronel'],[21,'Comandante de área'],[27,'Comandante-geral']]
};
const HAB={
 neg:{n:'Negociador',crime:['Propostas aceitas com mais facilidade','+8% de chance em trégua e aliança e arrego 6% mais barato por ponto'],pol:['Arrego rende mais','+8% no arrego recebido por ponto']},
 est:{n:'Estrategista',crime:['Planeja melhor cada invasão','+4% de força no ataque e +5% de chance de flanquear por ponto'],pol:['Planeja melhor cada operação','+4% de força na operação e +5% de chance de flanquear por ponto']},
 san:{n:'Sangue Frio',crime:['Tropa que não corre','-7% de baixas no ataque, +4% de defesa e menos mortes por ponto'],pol:['Tropa que não corre','-7% de baixas e menos mortes por ponto']},
 emp:{n:'Empresário',crime:['Negócio que rende','+5% de venda nas bocas e folha 3% mais leve por ponto'],pol:['Gestão do batalhão','+6% de verba do Estado e folha 3% mais leve por ponto']},
 inf:{n:'Influência',crime:['Nome que abre portas','-6% de calor e -5% de chance de operação por ponto'],pol:['Confiança pública','-8% de risco de Corregedoria por ponto']}
};
const P={}; window.PERFIL=P;
const ehPol=()=>G.jog().tipo==='policia';
function tipo(){ const J=G.jog(); return J.tipo==='policia'?'policia':(J.tipo==='milicia'?'milicia':'trafico'); }
function titulo(n){ if(G.tituloPerso){ const x=G.tituloPerso(n); if(x) return x; } const L=TIT[tipo()]; let t=L[0][1]; L.forEach(x=>{ if(n>=x[0]) t=x[1]; }); return t; }
P.titulo=titulo;
P.rotulo=()=>{ const s=G.S.perso; return 'Nv '+s.nivel+' · '+titulo(s.nivel); };
const h=k=>{ const S=G.S; return S&&S.perso?S.perso.hab[k]||0:0; };
const ehJ=f=>G.S&&f===G.S.jog;
// efeitos das habilidades
G.addMod('proposta',(f)=>ehJ(f)?1+.08*h('neg'):1);
G.addMod('arrego',(f)=>ehJ(f)?1-.06*h('neg'):1);
G.addMod('arregoRec',(f)=>ehJ(f)?1+.08*h('neg'):1);
G.addMod('ataque',(f)=>ehJ(f)?1+.04*h('est'):1);
G.addMod('flanco',(f)=>ehJ(f)?1+.05*h('est'):1);
G.addMod('baixas',(f)=>ehJ(f)?1-.07*h('san'):1);
G.addMod('morte',(f)=>ehJ(f)?1-.06*h('san'):1);
G.addMod('defesa',(i,d)=>ehJ(d)&&!ehPol()?1+.04*h('san'):1);
G.addMod('receita',(d)=>ehJ(d)?1+.05*h('emp'):1);
G.addMod('verba',(f)=>ehJ(f)?1+.06*h('emp'):1);
G.addMod('folha',(f)=>ehJ(f)?1-.03*h('emp'):1);
G.addMod('calor',(d)=>ehJ(d)?1-.06*h('inf'):1);
G.addMod('operacao',(d)=>ehJ(d)?1-.05*h('inf'):1);
G.addMod('risco',(f)=>ehJ(f)?1-.08*h('inf'):1);
// experiência
G.on('normalizar',S=>{ if(!S.perso){ S.perso={xp:0,nivel:1,pontos:0,hab:{neg:0,est:0,san:0,emp:0,inf:0},total:0}; } });
P.xp=function(v,por){ const S=G.S; if(!S||!S.perso||v<=0) return; const s=S.perso; v=Math.round(v); s.xp+=v; s.total=(s.total||0)+v; let subiu=false; const tAnt=titulo(s.nivel);
  while(s.nivel<MAXN&&s.xp>=need(s.nivel)){ s.xp-=need(s.nivel); s.nivel++; s.pontos++; subiu=true; }
  if(subiu){ const tN=titulo(s.nivel); if(tN!==tAnt) S.pend.push({tipo:'nivel',n:s.nivel,tit:tN,ant:tAnt}); else if(UI&&UI.toast){ som('vitoria'); UI.toast('Nível '+s.nivel+'. Você ganhou um ponto de habilidade.'); } }
  G.emit('xp',{v,por});
};
G.xp=P.xp;
G.on('invasao',res=>{ const S=G.S; if(res.atac!==S.jog) return; P.xp(res.venceu?35+Math.min(40,T[res.alvo].p/1500):8,'invasao'); });
G.on('operacao',res=>{ const S=G.S; if(res.f===S.jog&&!res.venceu) P.xp(30,'segurou'); });
G.on('upp',d=>{ if(d.f===G.S.jog) P.xp(25,'upp'); });
G.on('chefeCaiu',d=>{ if(d.quem==='jog') P.xp(250,'chefe'); });
G.on('capitulo',()=>P.xp(60,'capitulo'));
G.on('respondeu',()=>P.xp(3,'fone'));
G.on('diplomacia',d=>{ if(d.f===G.S.jog&&d.aceito) P.xp(15,'acordo'); });
G.on('diaNovo',()=>{ const J=G.jog(); P.xp(5+Math.max(0,Math.min(20,(J.saldoDia||0)/2000)),'dia'); });
// tela
window.PEND=window.PEND||{};
const PEND=window.PEND;
PEND.nivel=function(p,depois){ som('vitoria');
  UI.modal({img:'img/chefes2/c'+G.jog().foto+'.webp',tit:'Novo título',corpo:'<div class="pf-novo"><small>Nível '+p.n+'</small><b>'+esc(p.tit)+'</b><p>De '+esc(p.ant)+' para '+esc(p.tit)+'. O nome corre nas comunidades e os chefes rivais já sabem quem você é.</p><p class="sub">Você tem '+G.S.perso.pontos+' ponto(s) de habilidade para gastar no Perfil.</p></div>',
    ops:[{t:'Abrir o Perfil',cls:'pri',fn:()=>{ depois(); setTimeout(()=>P.abrir(),50); }},{t:'Continuar',fn:depois}],fixo:true}); };
P.abrir=function(){ som('clique'); $('perfil').classList.remove('oculto'); render(); };
P.fechar=function(){ $('perfil').classList.add('oculto'); UI.atualizar&&UI.atualizar(); };
function render(){
  const S=G.S,J=G.jog(),s=S.perso; const pol=ehPol();
  let x='<header><h2>Perfil</h2><button class="bt-ic" id="pfFechar" aria-label="Fechar"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header><div class="corpo">';
  x+='<div class="pf-top"><button class="pf-foto" id="pfFoto" style="--fc:'+J.cor+'"><img src="img/chefes2/c'+J.foto+'.webp" alt=""><span>Trocar</span></button><div><b>'+esc(J.chefe)+'</b><small>'+esc(J.nome)+'</small><div class="pf-tit">'+esc(titulo(s.nivel))+'</div><small>Posição no Rio: '+esc(G.patente(J.id))+'</small></div></div>';
  const nx=s.nivel<MAXN?need(s.nivel):1;
  x+='<div class="pf-xp"><div class="lin"><b>Nível '+s.nivel+'</b><small>'+(s.nivel<MAXN?fmt(s.xp)+' / '+fmt(nx)+' XP':'Nível máximo')+'</small></div><div class="barra"><i style="width:'+(s.nivel<MAXN?Math.round(s.xp/nx*100):100)+'%"></i></div>';
  const prox=TIT[tipo()].find(t=>t[0]>s.nivel); x+='<small>'+(prox?'Próximo título: '+esc(prox[1])+' no nível '+prox[0]+'.':'Você chegou ao topo.')+' XP vem de invasões, operações seguradas, chefes derrubados, capítulos, acordos e dias com lucro.</small></div>';
  x+='<div class="sec">Habilidades'+(s.pontos?' <span class="pf-pts">'+s.pontos+' ponto'+(s.pontos>1?'s':'')+' para gastar</span>':'')+'</div>';
  Object.keys(HAB).forEach(k=>{ const H=HAB[k], d=pol?H.pol:H.crime, v=s.hab[k]||0;
    x+='<div class="pf-hab"><div class="lin"><div class="grow"><b>'+esc(H.n)+'</b><small>'+esc(d[0])+'</small></div>'+(s.pontos>0&&v<MAXH?'<button class="bt sm pri" data-h="'+k+'">+1</button>':'')+'</div><div class="pf-pips">'+Array.from({length:MAXH},(_,j)=>'<i class="'+(j<v?'on':'')+'"></i>').join('')+'<span>'+v+'/'+MAXH+'</span></div><small class="sub">'+esc(d[1])+'</small></div>'; });
  x+='<div class="sec">Sua história</div>';
  const L=G.arco?G.arco():[]; const feitos=L.filter(c=>S.hist&&S.hist.feitos[c.id]).length;
  x+='<div class="card"><div class="sub">Capítulos: '+feitos+' de '+L.length+'. Chefes que você derrubou: '+(S.hist?S.hist.quedas.filter(q=>q.quem==='jog').length:0)+'. Dias no comando: '+S.dia+'. XP total: '+fmt(s.total||0)+'.</div><button class="bt full" id="pfHist" style="margin-top:8px">Ver no celular</button></div>';
  x+='<div id="pfConq"></div></div>';
  $('perfil').innerHTML=x;
  if(window.CONQ) $('pfConq').innerHTML=CONQ.html();
  $('pfFechar').onclick=P.fechar; $('pfFoto').onclick=escolherFoto;
  $('pfHist').onclick=()=>{ P.fechar(); window.FONE&&FONE.abrir(); };
  document.querySelectorAll('#perfil [data-h]').forEach(b=>b.onclick=()=>{ const k=b.dataset.h; if(s.pontos<=0||(s.hab[k]||0)>=MAXH) return; s.pontos--; s.hab[k]=(s.hab[k]||0)+1; som('dinheiro'); G.emit('habilidade',{k,v:s.hab[k]}); G._x.salvar(); render(); UI.atualizar&&UI.atualizar(); });
}
function escolherFoto(){
  const S=G.S,J=G.jog(); const usadas=new Set(Object.values(S.chefes||{}).filter(c=>c.vivo).map(c=>c.foto));
  const L=[]; for(let k=1;k<=19;k++){ if(k===J.foto||!usadas.has(k)) L.push(k); }
  UI.modal({tit:'Escolha seu retrato',corpo:'<div class="pf-fotos">'+L.map(k=>'<button data-f="'+k+'" class="'+(k===J.foto?'on':'')+'"><img src="img/chefes2/c'+k+'.webp" alt=""></button>').join('')+'</div>',ops:[{t:'Fechar',fn:()=>{}}]});
  document.querySelectorAll('#mCaixa .pf-fotos button').forEach(b=>b.onclick=()=>{ J.foto=+b.dataset.f; G._x.salvar(); $('modal').classList.add('oculto'); som('clique'); render(); UI.atualizar&&UI.atualizar(); });
}
})();
