/* Dono do Morro v6 - espólio das invasões entre facções (sem polícia): armas dos caídos, paiol local, equipamento, caixa da boca e o cofre do QG. */
(function(){
const G=window.G, T=G.T, X=G._x;
const rnd=()=>X.rnd(), R=(a,b)=>a+X.rnd()*(b-a), RI=(a,b)=>Math.floor(R(a,b+1)), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const R$=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const EQS={colete:'coletes balísticos',granada:'granadas de mão',radio:'rádios comunicadores',drone:'drones',blindado:'picapes blindadas'};
function eqNome(k,q){ return q>1?EQS[k]:EQ[k].toLowerCase(); }
const EQ={colete:'Colete balístico',granada:'Granada de mão',radio:'Rádio comunicador',drone:'Drone',blindado:'Picape blindada'};
const EQIMG={colete:'img/armas/colete.webp',granada:'img/armas/granada.webp',radio:'img/armas/radio.webp',drone:'img/armas/drone.webp',blindado:'img/obj/blindado.webp'};
const pesada=id=>['fal','ponto50'].includes(id);
function tirar(D,id){ if((D.ars[id]||0)>0){ D.ars[id]--; return true; } if(D.apr&&(D.apr[id]||0)>0){ D.apr[id]--; return true; } return false; }
function listaArmas(f){ const L=[]; G.armasDe(f).forEach(a=>{ for(let k=0;k<G.qArma(f,a.id);k++) L.push(a.id); }); return L; }
function chanceMov(S,t){ const rj=t.olh>0&&(S.facs[t.d].eq.radio||0)>0; return clamp((t.olh>0?.35:0)+(rj?.25:0)+(t.calor>50?.1:0),.05,.7); }
G.espolio=function(res){
  const S=G.S, f=res.atac, d=res.def, i=res.alvo, F=S.facs[f], t=S.t[i];
  if(!res.venceu||F.tipo==='policia') return;
  const e={armas:[],danif:[],perdasD:[],eq:{},din:0,boca:0,cofre:0,mov:false,qg:false,pMov:0,demais:[]};
  res.esp=e;
  // ---------------- bonde independente: paiol pequeno e a grana da boca ----------------
  if(d<0){ const q=Math.min(2,Math.round(RI(0,2)*(1+T[i].p/20000))); const pool=['pistola380','pistola380','doze','glock','sub'];
    for(let k=0;k<q;k++) e.armas.push(pool[RI(0,pool.length-1)]);
    e.boca=Math.round(clamp(T[i].p*R(.3,.7),600,6000)/100)*100; e.din=e.boca; }
  else { const D=S.facs[d]; if(D.tipo==='policia') return;
    const C=S.chefes&&S.chefes[d]; e.qg=!!t.qg&&!!(C&&C.vivo&&C.qg===i);
    const aviso=chanceMov(S,t); e.pMov=aviso;
    e.mov=f===S.jog?rnd()<aviso*.5:rnd()<.22;
    // 1) armas dos defensores mortos ou presos
    const cai=res.armasCai||[]; const pegas=Math.round(cai.length*.4); e.perdasD=cai.slice();
    cai.slice(pegas).forEach(id=>D.ars[id]=(D.ars[id]||0)+1);
    cai.slice(0,pegas).forEach(id=>{ if(rnd()<.75) e.armas.push(id); else { e.danif.push(id); } });
    // 2) paiol local: a parte do arsenal que ficava aqui, proporcional à tropa que estava aqui
    const tropa=Math.max(1,G.soldadosFac(d)+res.perdasD.m+res.perdasD.p), aqui=Math.max(0,res.defSol0!=null?res.defSol0:t.sol);
    let parte=clamp(aqui/tropa,.05,.5)*(e.qg?.4:.3); if(e.mov) parte*=.35;
    const arm=listaArmas(d); arm.sort((a,b)=>G.infoArma(b).poder-G.infoArma(a).poder);
    const qP=Math.min(arm.length,Math.round(arm.length*parte),e.qg?6:5);
    for(let k=0;k<qP;k++){ const id=arm[k]; if(!tirar(D,id)) continue; if(rnd()<(pesada(id)?.1:.06)) e.danif.push(id); else e.armas.push(id); }
    // 3) QG: grande parte do arsenal pesado e cofre do chefão
    if(e.qg&&!e.mov){ const pes=listaArmas(d).filter(id=>['ak47','ar15','fal','ponto50'].includes(id)); let q=Math.min(5,Math.ceil(pes.length*.5));
      pes.sort((a,b)=>G.infoArma(b).poder-G.infoArma(a).poder); for(let k=0;k<q;k++){ const id=pes[k]; if(!tirar(D,id)) continue; if(rnd()<.1) e.danif.push(id); else e.armas.push(id); } }
    // 4) equipamento
    const pEq=(e.qg?.8:.3)*(e.mov?.5:1);
    ['colete','granada','radio','drone'].forEach(k=>{ const tem=D.eq[k]||0; if(tem<=0||rnd()>pEq) return; let q=e.qg?Math.max(1,Math.ceil(tem*R(.3,.6))):RI(1,Math.min(tem,2)); q=Math.min(q,tem); D.eq[k]-=q; e.eq[k]=q; });
    if((D.eq.blindado||0)>0&&rnd()<(e.qg?.35:.08)){ D.eq.blindado--; e.eq.blindado=1; }
    // 5) dinheiro: caixa da boca (dias de movimento) e cofre do QG
    const mov=res.mov0||0; const boca=Math.min(mov*R(3,5),D.caixa*.6); e.boca=Math.max(0,Math.round(boca));
    if(e.qg) e.cofre=Math.min(60000,Math.round(Math.max(0,D.caixa-e.boca)*(e.mov?.1:.2)));
    e.din=e.boca+e.cofre; D.caixa=Math.max(0,D.caixa-e.din);
    // teto de armas por invasão (evita avalanche)
    const teto=e.qg?14:8; if(e.armas.length>teto){ e.demais=e.armas.slice(teto); e.armas=e.armas.slice(0,teto); e.demais.forEach(id=>D.ars[id]=(D.ars[id]||0)+1); }
  }
  e.armas.forEach(id=>F.ars[id]=(F.ars[id]||0)+1);
  for(const k in e.eq) F.eq[k]=(F.eq[k]||0)+e.eq[k];
  F.caixa+=e.din; res.armasPegas=e.armas.length; res.dinheiro=e.din;
  // registro
  const txt=G.textoArmas(e.armas); const eqs=Object.keys(e.eq).map(k=>e.eq[k]+' '+eqNome(k,e.eq[k])).join(', ');
  const nomeD=d<0?'o bonde local':S.facs[d].nome; const jo=f===S.jog;
  if(d===S.jog&&(e.armas.length||e.din||eqs)) e.perdido={armas:e.armas.slice(),eq:Object.assign({},e.eq),din:e.din};
  if(e.armas.length||e.din||eqs){
    X.log(G.vari(['Espólio em ','Saque em ','Depois do tiroteio em ','Resultado do espólio em '])+T[i].n+(e.qg?' (QG de '+nomeD+')':'')+': '+(jo?G.vari(['você levou ','ficou com ','sua tropa recolheu ']):G.vari([F.nome+' levou ',F.nome+' ficou com ',F.nome+' recolheu ']))+(txt?' '+txt:' nada de armas')+(eqs?', '+eqs:'')+(e.din?', '+R$(e.din):'')+'.'+(e.danif.length?' '+e.danif.length+' arma(s) ficaram danificadas.':'')+(e.mov?' O olheiro avisou e o paiol já tinha sido esvaziado em parte.':''),'espolio',{t:i,f,d,img:'dinheiro',manchete:e.qg});
  }
};
/* ---------------- tela de resultado ---------------- */
function itens(lista){ const c={}; lista.forEach(id=>c[id]=(c[id]||0)+1); return Object.keys(c).sort((a,b)=>G.infoArma(b).poder-G.infoArma(a).poder).map(id=>'<div class="esp-it"><img src="'+G.infoArma(id).img+'" alt=""><small>'+c[id]+'× '+esc(G.infoArma(id).nome)+'</small></div>').join(''); }
window.ESPOLIO={ perdido(res){ const e=res.esp; if(!e) return ''; const eqs=Object.keys(e.eq); return '<div class="esp"><div class="esp-t">Espólio levado por '+esc(G.S.facs[res.atac].nome)+'</div>'+(e.armas.length?'<div class="esp-grade">'+itens(e.armas)+'</div>':'')+(eqs.length?'<div class="esp-grade" style="margin-top:6px">'+eqs.map(k=>'<div class="esp-it"><img src="'+EQIMG[k]+'" alt=""><small>'+e.eq[k]+'× '+EQ[k]+'</small></div>').join('')+'</div>':'')+(e.din?'<div class="esp-din"><img src="img/obj/dinheiro.webp" alt=""><div><b class="r">'+R$(e.din)+'</b><small>levado do caixa</small></div></div>':'')+'</div>'; },
 html(res){ const e=res.esp; if(!e) return ''; const eqs=Object.keys(e.eq);
  let h='<div class="esp"><div class="esp-t">Espólio'+(e.qg?' do QG':'')+'</div>';
  if(e.armas.length) h+='<div class="esp-grade">'+itens(e.armas)+'</div>'; else h+='<div class="sub">Nenhuma arma aproveitável.</div>';
  if(eqs.length) h+='<div class="sub esp-sub">Equipamento</div><div class="esp-grade">'+eqs.map(k=>'<div class="esp-it"><img src="'+EQIMG[k]+'" alt=""><small>'+e.eq[k]+'× '+EQ[k]+'</small></div>').join('')+'</div>';
  if(e.din) h+='<div class="esp-din"><img src="img/obj/dinheiro.webp" alt=""><div><b class="g">'+R$(e.din)+'</b><small>'+(e.cofre?'caixa da boca '+R$(e.boca)+' · cofre do QG '+R$(e.cofre):'caixa da boca')+'</small></div></div>';
  const notas=[]; if(e.mov) notas.push('O olheiro de lá avisou: parte do paiol já tinha sido tirada.');
  if(e.danif.length) notas.push(e.danif.length+' arma(s) ficaram danificadas no tiroteio e foram descartadas.');
  notas.push('Tudo foi para o seu arsenal e o seu caixa.');
  h+='<div class="sub" style="margin-top:6px">'+notas.join(' ')+'</div></div>';
  return h; } };
})();
