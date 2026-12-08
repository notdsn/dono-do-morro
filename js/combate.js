/* Dono do Morro v3 - invasão controlada: escolha da entrada e rodadas de combate. */
(function(){
const G=window.G, UI=window.UI, T=G.T, BAT=G.BAT;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const R=(a,b)=>a+Math.random()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pl=(n,a,b)=>n+' '+(n===1?a:b);
function som(n,a){ try{ G.som&&G.som[n]&&G.som[n](a); }catch(e){} }
const ROTAS={
 principal:{img:'rota_principal',n:'Acesso principal',np:'Acesso principal com o blindado',rod:3,
   txt:'Entra pela rua principal. Rápido e direto, mas a contenção está esperando: sem bônus, baixas normais.'},
 mata:{img:'rota_mata',n:'Pela mata',np:'Cerco pela mata',rod:3,
   txt:'Sobe pela trilha e pega a contenção pelas costas: defesa 20% mais fraca e flanquear dá mais certo. Só 60% do bonde passa pela trilha e recuar custa mais caro.'},
 madrugada:{img:'rota_madrugada',n:'Surpresa de madrugada',np:'Operação ao amanhecer',rod:2,
   txt:'Entra na troca de turno, às quatro da manhã: ataque 25% mais forte na primeira rodada, mas só duas rodadas. Sem arrego no batalhão, pode esbarrar numa viatura no caminho.'},
 frentes:{img:'rota_frentes',n:'Várias frentes',np:'Cerco por vários acessos',rod:4,
   txt:'Divide a contenção em vários acessos: defesa 15% mais fraca e quatro rodadas. Precisa de tropa grande e tem mais baixas dos dois lados.'}
};
G.ROTAS=ROTAS;
// a escolha da rota mexe na previsão (e no resultado quando o combate é resolvido)
G.addMod('defRota',(i,rota)=>rota==='mata'?.8:(rota==='frentes'?.85:1));
G.addMod('ataque',(f,i,rota)=>rota==='madrugada'?1.1:1);
G.addMod('baixas',(f,rota)=>rota==='frentes'?1.25:1);
const C={}; window.COMBATE=C;
let st=null;
function pol(){ return G.jog().tipo==='policia'; }
function nRota(rota,n){ return rota==='mata'?Math.max(1,Math.round(n*.6)):n; }
function podeRota(rota,i,n){ const S=G.S,F=G.jog(); if(rota==='frentes'){ const orig=pol()?[]:G.origensPara(F.id,i); if(pol()?n<30:(orig.length<2&&n<30)) return pol()?'Precisa de 30 policiais ou mais.':'Precisa de tropa vindo de duas vizinhas ou 30 soldados.'; } return null; }
C.escolherRota=function(i,n){
  const S=G.S,F=G.jog(),P=pol();
  let h='<p class="sub">'+esc(T[i].n)+' · '+pl(n,P?'policial':'soldado',P?'policiais':'soldados')+'. Escolha por onde entrar. Cada entrada muda a força, as baixas e o número de rodadas.</p><div class="rotas">';
  Object.keys(ROTAS).forEach(k=>{ const r=ROTAS[k]; const nn=nRota(k,n); const bloq=podeRota(k,i,n); const pv=G.previsao(F.id,i,nn,k); const pc=Math.round(pv.p*100);
    h+='<button class="rota'+(bloq?' bloq':'')+'" data-r="'+k+'"'+(bloq?' disabled':'')+'><img src="img/ev/'+r.img+'.webp" alt=""><div><b>'+esc(P?r.np:r.n)+'</b><small>'+esc(r.txt)+'</small><span class="'+(bloq?'r':(pc>=60?'g':(pc>=40?'a':'r')))+'">'+(bloq?esc(bloq):'Chance estimada '+pc+'% · '+r.rod+' rodadas'+(nn!==n?' · '+nn+' entram':''))+'</span></div></button>'; });
  h+='</div>';
  UI.modal({tit:'Por onde entrar',corpo:h,ops:[{t:'Resolver automático',fn:()=>UI.executarInvasao(i,n)},{t:'Cancelar',fn:()=>{}}]});
  document.querySelectorAll('#mCaixa .rota[data-r]').forEach(b=>b.onclick=()=>{ if(b.disabled) return; som('clique'); $('modal').classList.add('oculto'); iniciar(i,n,b.dataset.r); });
};
function iniciar(i,n,rota){
  const S=G.S,F=G.jog(),t=S.t[i]; const r=ROTAS[rota]; const nn=nRota(rota,n);
  const D0=t.d<0?t.def:t.sol;
  st={i,n:nn,rota,A:nn,A0:nn,D:D0,D0,ctrl:0,k:0,N:r.rod,m:rota==='madrugada'?1.25:1,usados:{},log:[],ver:(F.eq.drone||0)>0,fim:false};
  if(S.noite) st.log.push({c:'a',t:'É noite: ataque 15% mais forte, mas mais baixas.'+(rota==='madrugada'?' Na madrugada a rua está vazia: sem risco de viatura.':'')});
  st.log.push({c:'',t:pol()?'A tropa se posiciona. O rádio confirma: '+P2(rota).toLowerCase()+'.':'O bonde está posicionado. '+P2(rota)+'.'});
  if(rota==='madrugada'&&!pol()&&!S.noite&&!G.temArrego(F.id,T[i].b)&&Math.random()<.3){ const q=Math.min(st.A-1,RI(2,4)); st.A-=q; G.terrsDe(F.id).filter(j=>T[j].v.includes(i)).forEach(j=>S.t[j].calor=clamp(S.t[j].calor+15,0,100)); st.log.push({c:'r',t:'No caminho o bonde esbarrou numa viatura do '+BAT[T[i].b].n+'. Troca de tiro rápida: '+q+' fora de combate e a área esquentou.'}); }
  som('radio'); render();
}
function P2(rota){ return {principal:'Entrada pela rua principal',mata:'Subida pela trilha da mata',madrugada:'Entrada na troca de turno, de madrugada',frentes:'Cerco por vários acessos'}[rota]; }
function poder(){ const F=G.jog(); const pv=G.previsao(F.id,st.i,Math.max(1,st.A),st.rota); const d=pv.d*(st.D0?st.D/st.D0:0); const a=st.A>0?pv.a*st.m:0; return {q:G.chance(a,Math.max(.01,d)),a,d}; }
function est(q){ if(st.ver) return String(q); if(q<=2) return '0 a 3'; return Math.max(0,Math.round(q*.75))+' a '+Math.round(q*1.3); }
function itens(){ const F=G.jog(),P=pol(),L=[]; if((F.eq.granada||0)>=2&&!st.usados.granada) L.push({k:'granada',t:'Granadas ('+Math.min(F.eq.granada,4)+')',d:'abre a barricada'});
  if((F.eq.drone||0)>0&&!st.usados.drone) L.push({k:'drone',t:'Drone',d:'mostra a contenção e dá fôlego'});
  const TA=window.TATICO&&G._sel&&G._sel.i===st.i?TATICO.opcoes(st):[]; TA.forEach(x=>L.push(x)); const temU=TA.some(x=>x.k==='u:bope'||x.k==='u:gam');
  if(P&&!temU&&(F.eq.caveirao||0)>0&&!st.usados.blind) L.push({k:'blind',t:'Caveirão',d:'avança protegido'});
  if(!P&&(F.eq.blindado||0)>0&&!st.usados.blind) L.push({k:'blind',t:'Picape blindada',d:'avança protegido'});
  if(P&&!temU&&(F.eq.helicoptero||0)>0&&!st.usados.heli) L.push({k:'heli',t:'Helicóptero',d:'atira do alto'});
  return L; }
function chanceFlanco(q){ return clamp((.3+.45*q+(st.rota==='mata'?.15:(st.rota==='frentes'?.1:0)))*G.mod('flanco',G.S.jog),.1,.92); }
function render(){
  const P=pol(); const r=ROTAS[st.rota]; const pw=poder();
  let h='<div class="cb-top"><div><small>Rodada</small><b>'+Math.min(st.k+1,st.N)+' de '+st.N+'</b></div><div><small>'+(P?'Sua tropa':'Seu bonde')+'</small><b>'+st.A+'</b></div><div><small>Contenção</small><b>'+est(st.D)+'</b></div></div>';
  h+='<div class="cb-ctrl"><div class="cb-l"><span>Controle da comunidade</span><b>'+Math.round(st.ctrl)+'%</b></div><div class="barra"><i style="width:'+clamp(st.ctrl,0,100)+'%"></i><em style="left:60%"></em></div><small>Com 100% a comunidade cai. No fim das rodadas, 60% ou mais faz a contenção fugir.</small></div>';
  h+='<div class="cb-log">'+st.log.slice(-3).map((x,k,a)=>'<p class="'+x.c+(k===a.length-1?' ult':'')+'">'+esc(x.t)+'</p>').join('')+'</div>';
  h+='<div class="cb-ops">';
  const fc=Math.round(chanceFlanco(pw.q)*100);
  h+='<button data-a="avancar" class="pri"><b>Avançar</b><small>empurra forte, mais baixas</small></button>';
  h+='<button data-a="segurar"><b>Segurar posição</b><small>poucas baixas, ganha fôlego</small></button>';
  h+='<button data-a="flanquear"><b>Flanquear</b><small>'+fc+'% de dar certo</small></button>';
  itens().forEach(it=>{ h+='<button data-a="item" data-it="'+it.k+'" class="amb"><b>'+esc(it.t)+'</b><small>'+esc(it.d)+'</small></button>'; });
  h+='<button data-a="recuar" class="rec"><b>Recuar</b><small>'+(st.rota==='mata'?'a trilha cobra caro':'volta com quem sobrou')+'</small></button></div>';
  UI.modal({img:'img/ev/'+r.img+'.webp',tit:(P?r.np:r.n)+' · '+T[st.i].n,corpo:h,ops:[],fixo:true});
  document.querySelectorAll('#mCaixa .cb-ops button').forEach(b=>b.onclick=()=>{ som('clique'); acao(b.dataset.a,b.dataset.it); });
}
const REACAO=['A contenção respondeu do alto da laje.','Rajada vinda da caixa d’água.','Os olheiros soltaram fogos: a área toda sabe.','A contenção recuou para o beco de cima.','Tiro vindo de uma janela no segundo andar.'];
function acao(a,it){ if(!st) return;
  const F=G.jog(), P=pol(); const pw=poder(), q=pw.q; const g=R(.8,1.2)*st.m; let la=0, ld=0, txt='', c='';
  const nm=P?'a tropa':'o bonde';
  if(a==='recuar'){ la=Math.round(st.A*(st.rota==='mata'?R(.1,.16):R(.03,.07))); st.A-=la; st.log.push({c:'r',t:'Recuo. '+(la?la+' ficaram pelo caminho.':'Todo mundo voltou.')}); return fim(false,'recuou'); }
  if(a==='avancar'){ const dc=Math.round(50*q*g); st.ctrl+=dc; la=Math.round(st.A*R(.05,.12)*(1.6-q)); ld=Math.round(st.D*R(.12,.25)*(.5+q)); st.m=1;
    txt=(dc>=30?'Avanço forte: ':'Avanço difícil: ')+nm+' ganhou '+dc+'% do morro. '; c=dc>=30?'g':'a'; som('tiroteio',1); }
  else if(a==='segurar'){ const dc=Math.round(14*q); st.ctrl+=dc; la=Math.round(st.A*R(.01,.04)*(1.4-q)); ld=Math.round(st.D*R(.04,.1)*(.5+q)); st.m=1.2;
    txt='Posição segura. Troca de tiro controlada, +'+dc+'% de controle. Na próxima rodada vocês entram 20% mais fortes. '; c='a'; som('tiroteio',.4); }
  else if(a==='flanquear'){ const pc=chanceFlanco(q); st.m=1; if(Math.random()<pc){ const dc=Math.round(40*g); st.ctrl+=dc; ld=Math.round(st.D*R(.15,.3)); la=Math.round(st.A*R(.01,.05)); txt='O flanco deu certo: pegaram a contenção de lado. +'+dc+'% de controle. '; c='g'; }
    else { la=Math.round(st.A*R(.12,.2)); st.ctrl=Math.max(0,st.ctrl-8); txt='O flanco foi descoberto. O grupo tomou fogo cruzado e perdeu terreno. '; c='r'; } som('tiroteio',.8); }
  else if(a==='item'){ st.m=1;
    if(it==='granada'){ const u=Math.min(F.eq.granada,4); F.eq.granada-=u; st.usados.granada=1; ld=Math.round(st.D*R(.2,.35)); st.ctrl+=22; txt=u+' granadas abriram a barricada. +22% de controle. '; c='g'; som('explosao'); }
    if(it==='drone'){ st.usados.drone=1; st.ver=true; st.m=1.3; txt='O drone subiu: dá para ver cada homem da contenção. Na próxima rodada vocês entram 30% mais fortes. '; c='g'; som('radio'); }
    if(it==='blind'){ st.usados.blind=1; const dc=Math.round(35*q*g)+8; st.ctrl+=dc; la=Math.round(st.A*R(.01,.03)); ld=Math.round(st.D*R(.08,.15)); txt=(P?'O caveirão':'A picape blindada')+' furou a barricada. +'+dc+'% de controle com poucas baixas. '; c='g'; som('tiroteio',.6); }
    if(it&&it.indexOf(':')>0&&window.TATICO){ const r=TATICO.usar(it,st,q,g); st.ctrl+=r.ctrl||0; ld=Math.round(r.ld||0); la=Math.round(r.la||0); if(r.m) st.m=r.m; txt=r.txt+(r.ctrl?'+'+Math.round(r.ctrl)+'% de controle. ':''); c=r.c||'g'; som(r.som||'tiroteio',.7); }
    if(it==='heli'){ st.usados.heli=1; ld=Math.round(st.D*R(.15,.25)); st.ctrl+=25; txt='O helicóptero deu cobertura do alto. +25% de controle. '; c='g'; som('tiroteio',.6); }
  }
  la=Math.min(st.A,la); ld=Math.min(st.D,ld); st.A-=la; st.D-=ld; st.ctrl=clamp(st.ctrl,0,100); st.k++;
  txt+=(la||ld)?'Baixas: '+la+' seus, '+ld+' deles.':'Sem baixas.';
  if(st.D>0&&st.ctrl<100&&a!=='item'&&Math.random()<.5) txt+=' '+REACAO[RI(0,REACAO.length-1)];
  st.log.push({c,t:txt});
  if(st.D<=0){ st.log.push({c:'g',t:'A contenção foi neutralizada.'}); return fim(true,'dominou'); }
  if(st.ctrl>=100) return fim(true,'dominou');
  if(st.A<=0) return fim(false,'perdeu');
  if(st.k>=st.N){ if(st.ctrl>=60){ st.log.push({c:'g',t:'A contenção fugiu pelos fundos.'}); return fim(true,'fugiram'); } st.log.push({c:'r',t:'O tempo acabou e a contenção segurou.'}); return fim(false,'segurou'); }
  render();
}
function fim(venceu,como){
  const ctl={rota:st.rota,venceu,baixaA:st.A0-st.A,baixaD:st.D0-st.D,rodadas:st.k,como,ctrl:Math.round(st.ctrl)};
  const i=st.i,n=st.A0; st.fim=true; $('modal').classList.add('oculto');
  UI.executarInvasao(i,n,ctl);
  st=null;
}
C.estado=()=>st;
})();
