/* Dono do Morro v9 - leis do morro: regras de convivência por comunidade que mexem com satisfação, receita, calor e aviso. */
(function(){
const G=window.G, T=G.T, X=G._x;
const LEI=window.LEI={};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const P=G.POOL;
P['lei.revolta']=['Moradores de {l} estão revoltados com as regras e começaram a denunciar a boca. Calor subindo.','Revolta nos becos de {l}: a população cansou das regras e chamou a polícia.','Em {l} o morador virou contra a boca. Denúncia de {l} chegou ao batalhão.'];
P['lei.x9']=['Moradores de {l} entregaram o X9 antes de ele chegar ao batalhão. O problema foi resolvido sem custo.','Em {l}, quem fala demais foi calado pela própria vizinhança. O X9 não passou da esquina.'];
P['lei.paz']=['Os moradores de {l} estão satisfeitos: avisam quando a viatura entra na rua.','Em {l} o morador protege a boca. Qualquer movimento estranho vira recado.'];
// opções por lei: nome, delta de satisfação, fator de receita, fator de calor
LEI.def={
 roubo:{nome:'Roubo e furto na área',op:[
  {n:'Tolerado',s:0,r:1,c:1,d:'Ninguém se mete. Moradores ficam como estão.'},
  {n:'Proibido',s:10,r:.98,c:1,d:'Ladrão que rouba morador paga caro. A população agradece e a boca perde um pouco do movimento de rua.'},
  {n:'Cada um por si',s:-8,r:1,c:1.15,d:'Furto liberado. Mais gente na rua e mais reclamação, e a polícia aparece mais.'}]},
 baile:{nome:'Baile funk',op:[
  {n:'Até meia-noite',s:0,r:1,c:1,d:'Baile com horário. Sem briga com a vizinhança.'},
  {n:'Liberado',s:-6,r:1.05,c:1.12,d:'Baile a noite toda: vende mais, mas faz barulho e chama a viatura.'},
  {n:'Proibido',s:6,r:.97,c:1,d:'Sem baile. Mais sossego, menos movimento.'}]},
 taxa:{nome:'Taxa dos comerciantes',op:[
  {n:'Normal',s:0,r:1,c:1,d:'Valor padrão cobrado dos comerciantes.'},
  {n:'Baixa',s:10,r:.93,c:1,d:'Taxa leve: o comércio agradece, o caixa sente.'},
  {n:'Alta',s:-12,r:1.08,c:1,d:'Taxa pesada: sobra mais dinheiro e a vizinhança fica no limite.'}]}
};
LEI.chaves=['roubo','baile','taxa'];
LEI.pre={linha:{nome:'Linha dura',v:[1,2,2],d:'Roubo e baile proibidos, taxa alta.'},eq:{nome:'Equilibrado',v:[0,0,0],d:'Tudo no padrão.'},mor:{nome:'Moradores primeiro',v:[1,1,1],d:'Roubo proibido, baile liberado, taxa baixa.'}};
LEI.get=function(i){ const t=G.S.t[i]; if(!t.lei||t.lei.d!==t.d){ t.lei={d:t.d,roubo:0,baile:0,taxa:0}; t.sat=55; } if(t.sat==null) t.sat=55; return t.lei; };
const eh=(i,f)=>{ const S=G.S; return S&&f===S.jog&&S.t[i].d===f&&!G.ehPolicia(f); };
function efeito(i,k){ const l=LEI.get(i); let r=1,c=1,s=0; LEI.chaves.forEach(ch=>{ const o=LEI.def[ch].op[l[ch]]; r*=o.r; c*=o.c; s+=o.s; }); return k==='r'?r:k==='c'?c:s; }
LEI.alvo=function(i){ const S=G.S,t=S.t[i]; let a=50+efeito(i,'s'); a+=clamp((G.jog().resp-10)/4,-6,6); if(t.calor>70) a-=6; if(t.calor<20) a+=3; if(G.donoReg&&G.donoReg(i,S.jog)) a+=5; if(t.ocup>0) a-=4; return clamp(a,0,100); };
LEI.sat=i=>{ LEI.get(i); return G.S.t[i].sat; };
LEI.media=function(){ const S=G.S; const L=G.terrsDe(S.jog); if(!L.length) return 0; let s=0,p=0; L.forEach(i=>{ s+=LEI.sat(i)*T[i].p; p+=T[i].p; }); return s/p; };
G.addMod('receita',(f,i)=>{ if(!eh(i,f)) return 1; const s=LEI.sat(i); return efeito(i,'r')*(s>=70?1.03:s<=25?.92:1); });
G.addMod('calor',(f,i)=>eh(i,f)?efeito(i,'c')*(LEI.sat(i)>=70?.92:1):1);
G.addMod('aviso',i=>{ const S=G.S; return S.t[i]&&S.t[i].d===S.jog&&LEI.sat(i)>=70?1.5:1; });
G.addMod('operacao',(f,i)=>{ if(!eh(i,f)) return 1; const s=LEI.sat(i); return s<=25?1.3:s>=70?.88:1; });
G.leiEvento=function(p){ const S=G.S; if(p.id!=='x9'||p.t==null||S.t[p.t].d!==S.jog) return false; if(LEI.sat(p.t)<70||X.rnd()>.6) return false;
  X.log(G.frase('lei.x9',{l:T[p.t].n}),'evento',{t:p.t}); return true; };
G.on('diaNovo',()=>{ const S=G.S; if(S.ausente&&0) return; const revolta=[];
  G.terrsDe(S.jog).forEach(i=>{ if(G.ehPolicia(S.jog)) return; LEI.get(i); const t=S.t[i]; const a=LEI.alvo(i); t.sat=clamp(t.sat+clamp(a-t.sat,-2,2),0,100);
    if(t.sat<=20&&X.rnd()<.12){ t.calor=Math.min(100,t.calor+12); revolta.push(T[i].n); } });
  if(revolta.length&&!S.ausente) X.log(G.frase('lei.revolta',{l:revolta.length>2?revolta.slice(0,2).join(', ')+' e mais '+(revolta.length-2):revolta.join(' e ')}),'evento',{manchete:revolta.length>=3}); });
LEI.aplicar=function(i,k,v){ const l=LEI.get(i); l[k]=v; };
LEI.preset=function(id){ const S=G.S; const p=LEI.pre[id]; if(!p) return; G.terrsDe(S.jog).forEach(i=>{ const l=LEI.get(i); LEI.chaves.forEach((k,x)=>l[k]=p.v[x]); }); };
const rotulo=s=>s>=70?'Satisfeitos':s>=45?'Tranquilos':s>=26?'Descontentes':'Revoltados';
const corSat=s=>s>=70?'#4cc36b':s>=45?'#c9c24a':s>=26?'#e0a526':'#e5483b';
LEI.htmlFicha=function(i){ const S=G.S; if(!eh(i,S.jog)) return ''; const l=LEI.get(i); const s=Math.round(LEI.sat(i));
  let h='<div class="sec" style="margin-top:10px">Leis do morro</div><div class="eqp" style="display:block"><div style="display:flex;justify-content:space-between;font-size:12px"><span>Moradores: <b>'+rotulo(s)+'</b></span><span>'+s+'/100</span></div><div class="barra"><i style="width:'+s+'%;background:'+corSat(s)+'"></i></div></div>';
  LEI.chaves.forEach(k=>{ const d=LEI.def[k]; h+='<div class="eqp" style="display:block"><b>'+esc(d.nome)+'</b><div class="seg" style="margin:4px 0">'+d.op.map((o,x)=>'<button class="'+(l[k]===x?'on':'')+'" data-act="lei" data-k="'+k+'" data-v="'+x+'">'+esc(o.n)+'</button>').join('')+'</div><small>'+esc(d.op[l[k]].d)+'</small></div>'; });
  return h+'<div class="sub" style="margin:2px">Satisfação alta: avisam de operação e entregam X9. Baixa: denunciam a boca e a polícia sobe mais.</div>'; };
LEI.htmlGeral=function(){ const S=G.S; if(G.ehPolicia(S.jog)||!G.terrsDe(S.jog).length) return ''; const m=Math.round(LEI.media());
  let h='<div class="sec">Leis do morro</div><div class="card"><div class="lin"><div class="grow"><div class="nm">Moradores: '+rotulo(m)+'</div><div class="sub">Satisfação média '+m+'/100. As regras valem para cada comunidade e podem ser ajustadas na ficha.</div></div></div><div class="barra" style="margin:6px 0"><i style="width:'+m+'%;background:'+corSat(m)+'"></i></div><div class="acoes">';
  Object.keys(LEI.pre).forEach(k=>{ h+='<button class="bt sm" data-act="lei" data-pre="'+k+'">'+LEI.pre[k].nome+'</button>'; }); return h+'</div><div class="sub" style="margin-top:4px">Atalho: aplica a todas as suas comunidades. Linha dura rende mais e irrita o morador; Moradores primeiro faz o inverso.</div></div>'; };
G.on('normalizar',S=>{ S.t.forEach(t=>{ if(t.lei&&t.lei.d==null) delete t.lei; }); });
const ch=G.chipsExtra; G.chipsExtra=function(i){ const S=G.S; let h=ch?ch(i):''; if(eh(i,S.jog)){ const s=LEI.sat(i); if(s<=25) h+='<span class="chip" style="background:#4a1713">Moradores revoltados</span>'; else if(s>=70) h+='<span class="chip" style="background:#1f3b1a">Moradores satisfeitos</span>'; } return h; };
})();
