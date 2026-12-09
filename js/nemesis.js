/* Dono do Morro v9 - rival que volta pra se vingar: um homem do chefe derrubado escapa, some e reaparece com plano. */
(function(){
const G=window.G, T=G.T, X=G._x;
const NEM=window.NEM={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR'); const R$=v=>'R$ '+fmt(v);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=G.POOL;
const NOMES=['Rodrigo','Anderson','Cleiton','Jair','Moisés','Telmo','Bruno','Valdir','Everton','Reginaldo','Júlio','Cássio'];
const APEL=['Cicatriz','Viúvo','Tenente','Marreta','Sombra Velha','Lobo','Dedo Duro','Cinzeiro','Barbudo','Coveiro','Capitão','Mudo'];
P['nem.volta']=['VOLTOU: {n}, antigo braço direito de {c} ({fac}), reapareceu em {t} e jura vingança contra {j}.','{n} estava sumido desde a queda de {c}. Agora controla {t} e diz que vai cobrar tudo de {j}.','Quem dizia que {n} tinha acabado errou: ele assumiu {t} e já fala em acertar contas com {j}.'];
P['nem.msg']=['{mem} Eu não esqueci, {j}. Agora a gente se fala em {t}.','Tu achou que eu ia sumir? {mem} Estou de volta e tenho gente.','Sou eu, {n}. {mem} Agora é minha vez.','{mem} Cada dia de fuga é uma conta a mais pra tu.'];
P['nem.ataque']=['{n} mandou o bonde de {t} contra {alvo}.','De {t}, {n} atacou {alvo} em nome da vingança.','O homem de {c} voltou a atirar: {alvo} foi o alvo de {n}.'];
P['nem.cai']=['CAI {n}: o inimigo que voltou foi derrubado com a tomada de {t}. {mem2}','Acabou a vingança de {n}. {t} é sua e o rival não ameaça mais.','{n} perdeu {t} e a chance de acertar as contas. O recado foi dado.'];
G.fone.CT.nem={n:()=>{ const a=(G.S.nems||[]).filter(x=>x.estado==='ativo').pop(); return a?a.nome+' "'+a.ap+'"':'Inimigo que voltou'; },f:'img/ct/x9.webp',sub:'Rival vingativo'};
function lembranca(n){ return n.qgN?'Lembra do dia em que tu tomou '+n.qgN+'?':'Lembra do dia em que tu derrubou meu chefe?'; }
G.on('chefeCaiu',d=>{ const S=G.S; if(d.quem!=='jog') return; S.nems=S.nems||[]; const ativos=S.nems.filter(n=>n.estado!=='caiu').length; if(ativos>=2||X.rnd()>.78) return;
  const C=S.chefes&&S.chefes[d.f]; const pick=a=>a[Math.floor(X.rnd()*a.length)];
  S.nems.push({id:(S.nemSeq=(S.nemSeq||0)+1),nome:pick(NOMES),ap:pick(APEL),f:d.f,fac:S.facs[d.f].nome,chefe:(C&&C.nome)||S.facs[d.f].chefe,qgN:d.i>=0?T[d.i].n:null,dia:S.dia,volta:S.dia+9+Math.floor(X.rnd()*8),estado:'foragido',ult:0,ataques:0,t:-1}); });
function alvoBase(n){ const S=G.S,J=S.jog; const L=[]; S.t.forEach((t,i)=>{ if(t.d===J||t.casa||t.qg||G.ehPolicia(t.d)||t.fora||t.nem) return; if(T[i].v.some(j=>S.t[j].d===J)) L.push(i); });
  L.sort((a,b)=>(S.t[a].d<0?0:1)-(S.t[b].d<0?0:1)||S.t[a].sol-S.t[b].sol||T[b].p-T[a].p); return L[0]; }
function vivaFac(n){ const S=G.S; let f=n.f; if(S.facs[f].viva&&S.facs[f].tipo!=='policia') return f; const L=S.facs.filter(F=>F.viva&&F.tipo!=='policia'&&F.id!==S.jog&&G.rel(S.jog,F.id)==='guerra'); return L.length?L[0].id:-1; }
G.on('diaNovo',()=>{ const S=G.S,J=G.jog(); if(!S.nems||S.ausente) return;
  S.nems.forEach(n=>{
    if(n.estado==='foragido'&&S.dia>=n.volta){ const i=alvoBase(n); const f=vivaFac(n); if(i==null||f<0){ n.volta=S.dia+3; return; }
      const t=S.t[i]; t.d=f; t.sol=Math.max(t.sol,9+Math.floor(S.dia/6)); t.nem=n.id; t.esfr=false; t.ocup=0; n.t=i; n.estado='ativo'; n.ult=S.dia; if(G.rel(J.id,f)!=='guerra') X.setRel(J.id,f,'guerra'); n.mem=lembranca(n);
      const v={n:n.nome+' "'+n.ap+'"',c:n.chefe,fac:n.fac,t:T[i].n,j:J.chefe,mem:n.mem};
      X.log(G.frase('nem.volta',v),'queda',{t:i,f,manchete:true,img:'barricada'});
      G.fone.enviar('nem',G.frase('nem.msg',v),{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f}}); return; }
    if(n.estado!=='ativo') return; const t=S.t[n.t];
    if(t.d===J.id){ vencer(n); return; }
    if(t.d<0||t.nem!==n.id){ n.estado='caiu'; return; }
    if(S.dia-n.ult>=4&&X.rnd()<.6){ const o=T[n.t].v.filter(j=>S.t[j].d===J.id).sort((a,b)=>S.t[a].sol-S.t[b].sol)[0]; if(o!=null&&t.sol>=5){ n.ult=S.dia; n.ataques++; const r=G.invadir(t.d,o,Math.max(1,t.sol-1),n.t); if(r&&r.ok){ S.ataquesSofridos=S.ataquesSofridos||[]; S.ataquesSofridos.push(r); X.log(G.frase('nem.ataque',{n:n.nome+' "'+n.ap+'"',t:T[n.t].n,alvo:T[o].n,c:n.chefe}),'guerra',{t:o,img:'barricada'}); } } } }); });
function vencer(n){ const S=G.S,J=G.jog(); if(n.estado==='caiu') return; n.estado='caiu'; const t=S.t[n.t]; delete t.nem; const rec=Math.round(6000+T[n.t].p*0.6); J.caixa+=rec; J.resp+=4; if(G.xp) G.xp(60,'nemesis');
  X.log(G.frase('nem.cai',{n:n.nome+' "'+n.ap+'"',t:T[n.t].n,mem2:'Recompensa pela cabeça: '+R$(rec)+'.'}),'queda',{t:n.t,manchete:true,img:'queda'}); }
G.on('invasao',res=>{ const S=G.S; if(!S.nems||!res||res.alvo==null) return; const n=S.nems.find(x=>x.estado==='ativo'&&x.t===res.alvo); if(n&&res.atac===S.jog&&res.venceu) vencer(n); });
G.estiloExtra=G.estiloExtra||[];
const ee=G.estiloMapa; G.estiloMapa=function(i){ const x=ee&&ee(i); if(x) return x; const S=G.S; if(S.t[i].nem) return {sc:'#e5483b',w:3.2}; return null; };
const ch=G.chipsExtra; G.chipsExtra=function(i){ const S=G.S,t=S.t[i]; let h=ch?ch(i):''; if(t.nem&&S.nems){ const n=S.nems.find(x=>x.id===t.nem); if(n) h+='<span class="chip" style="background:#4a1713">Base de '+esc(n.nome+' "'+n.ap+'"')+'</span>'; } return h; };
NEM.html=function(){ const S=G.S; const L=(S.nems||[]).slice().reverse(); if(!L.length) return ''; let h='<div class="fn-sec">Inimigos que guardam rancor</div>';
  L.forEach(n=>{ h+='<div class="fn-chefe'+(n.estado==='caiu'?' caiu':'')+'"><div class="fn-ch1"><div><b>'+esc(n.nome+' "'+n.ap+'"')+'</b><small>Ex-braço direito de '+esc(n.chefe)+' · '+esc(n.fac)+'</small></div></div><div class="fn-sub">'+(n.estado==='foragido'?'Sumiu depois da queda de '+esc(n.chefe)+' no dia '+n.dia+'. Pode voltar a qualquer momento.':(n.estado==='ativo'?'Voltou em '+esc(T[n.t].n)+'. '+esc(n.mem||'')+' Já atacou '+n.ataques+' vez(es).':'Derrubado. Não ameaça mais.'))+'</div>'+(n.estado==='ativo'?'<div class="fn-sub">Base: <a href="#" data-qg="'+n.t+'">'+esc(T[n.t].n)+'</a></div><button class="fn-bt2" data-c="nem">Abrir conversa</button>':'')+'</div>'; });
  return h; };
G.on('normalizar',S=>{ if(!S.nems) S.nems=[]; });
})();
