/* Dono do Morro v8 - Biografia em HQ: página de quadrinho com a história do chefe, para salvar e mandar. */
(function(){
const G=window.G, D=window.DADOS, T=G.T, UI=window.UI;
const HQ=window.HQ={};
const fmt=v=>Math.round(v).toLocaleString('pt-BR');
const MESES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const data=d=>{ const x=new Date(2026,0,4+d); return x.getDate()+' '+MESES[x.getMonth()]; };
const W=1080,H=1700;
const FALAS={ vit:['Comecei com uma boca e hoje o Rio inteiro sabe meu nome.','Quem duvidou de mim está contando o que eu fiz.','A cidade é minha, e eu não esqueci de onde vim.'],
  fim:['Perdi tudo, mas a história fica.','Caí, e quem me derrubou sabe o preço.','Não foi dessa vez. Mas o morro lembra.'],
  jog:['Ainda tem muito morro pela frente.','Cada boca nova é um passo. Eu não paro.','Começou pequeno e não vai parar por aqui.'] };
function img(src){ return new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }); }
function quebra(ctx,txt,x,y,w,lh,max){ const ws=String(txt).split(' '); let l='',n=0; for(const p of ws){ const t=l?l+' '+p:p; if(ctx.measureText(t).width>w&&l){ ctx.fillText(l,x,y); y+=lh; l=p; n++; if(max&&n>=max-1){ } } else l=t; } if(l){ ctx.fillText(l,x,y); y+=lh; } return y; }
function linhas(ctx,txt,w){ const ws=String(txt).split(' '); const o=[]; let l=''; for(const p of ws){ const t=l?l+' '+p:p; if(ctx.measureText(t).width>w&&l){ o.push(l); l=p; } else l=t; } if(l) o.push(l); return o; }
function painel(ctx,x,y,w,h,cor){ ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(x+10,y+10,w,h); ctx.fillStyle=cor||'#fffaf0'; ctx.fillRect(x,y,w,h); ctx.lineWidth=8; ctx.strokeStyle='#111'; ctx.strokeRect(x,y,w,h); }
function legenda(ctx,txt,x,y,w,tam){ ctx.font='700 '+tam+'px Oswald, sans-serif'; const L=linhas(ctx,txt,w-28); const h=L.length*(tam+8)+18; ctx.fillStyle='#ffd23f'; ctx.fillRect(x,y,w,h); ctx.lineWidth=5; ctx.strokeStyle='#111'; ctx.strokeRect(x,y,w,h); ctx.fillStyle='#111'; ctx.textBaseline='top'; L.forEach((l,k)=>ctx.fillText(l,x+14,y+10+k*(tam+8))); return h; }
HQ.dados=function(){ const S=G.S,J=G.jog(); const mom=S.jornal.filter(x=>x.manchete||['queda','vitoria','regiao','capitulo','upp'].includes(x.tipo)).filter(x=>x.tipo!=='inicio').slice(-4);
  const ts=G.terrsDe(J.id); const pico=S.pico||{t:ts.length,caixa:J.caixa};
  return {nome:J.chefe,fac:J.nome,cor:J.cor,foto:J.foto,pat:G.patente(J.id),dia:S.dia,terr:ts.length,pico:Math.max(pico.t||0,ts.length),pct:Math.round(G.share(J.id)*1000)/10,caixa:Math.round(J.caixa),picoCx:Math.round(Math.max(pico.caixa||0,J.caixa)),
    inv:S.stats.inv,vit:S.stats.vit,quedas:(S.hist&&S.hist.quedas||[]).filter(q=>q.quem==='jog').map(q=>({nome:q.nome,sigla:S.facs[q.f]?S.facs[q.f].sigla:'',d:q.d,modo:q.modo})),donos:Object.keys(S.donos||{}),niv:S.perso&&S.perso.nivel,
    mom:mom.map(x=>({d:x.dia,txt:x.txt})),venceu:!!S.venceu,fim:S.fim}; };
HQ.desenhar=async function(){ const d=HQ.dados(); try{ await Promise.all([document.fonts.load('700 40px Oswald'),document.fonts.load('600 30px Inter'),document.fonts.load('400 30px Inter')]); }catch(e){}
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d');
  c.fillStyle='#efe2bd'; c.fillRect(0,0,W,H);
  c.fillStyle='rgba(120,80,40,.10)'; for(let y=0;y<H;y+=22) for(let x=((y/22)%2)*11;x<W;x+=22){ c.beginPath(); c.arc(x,y,4,0,7); c.fill(); }
  // título
  c.fillStyle='#111'; c.fillRect(0,0,W,170); c.fillStyle=d.cor; c.fillRect(0,170,W,14); if(window.BAND&&G.S.bandeira) BAND.desenhar(c,W-44-176,22,176,117);
  c.textBaseline='alphabetic'; c.fillStyle='#ffd23f'; c.font='700 92px Oswald, sans-serif'; c.fillText('DONO DO MORRO',44,98);
  c.fillStyle='#fff'; c.font='500 34px Oswald, sans-serif'; c.fillText('A BIOGRAFIA DE '+d.nome.toUpperCase()+' · '+d.fac.toUpperCase(),48,150);
  // retrato
  const ret=await img('img/chefes2/c'+d.foto+'.webp'); const px=40,py=220,pw=430,ph=560; painel(c,px,py,pw,ph,'#222');
  if(ret){ const r=Math.max(pw/ret.width,ph/ret.height); const sw=pw/r,sh=ph/r; c.save(); c.beginPath(); c.rect(px+4,py+4,pw-8,ph-8); c.clip(); c.drawImage(ret,(ret.width-sw)/2,(ret.height-sh)*.25,sw,sh,px+4,py+4,pw-8,ph-8); c.restore(); }
  c.fillStyle=d.cor; c.fillRect(px+4,py+ph-70,pw-8,66); c.fillStyle='#fff'; c.font='700 40px Oswald, sans-serif'; c.textBaseline='middle'; c.fillText(d.nome.toUpperCase(),px+22,py+ph-37);
  // quadro de abertura
  const qx=510,qy=220,qw=530,qh=300; painel(c,qx,qy,qw,qh,'#fffaf0'); c.textBaseline='top';
  legenda(c,'DIA 1: UMA BOCA E CINCO SOLDADOS',qx+16,qy+16,qw-32,28);
  c.fillStyle='#111'; c.font='700 120px Oswald, sans-serif'; c.fillText(String(d.terr),qx+26,qy+80); c.font='500 34px Oswald, sans-serif'; c.fillText('COMUNIDADES NO DIA '+d.dia,qx+26,qy+210);
  c.fillStyle='#555'; c.font='400 26px Inter, sans-serif'; c.fillText('Pico: '+d.pico+' · '+String(d.pct).replace('.',',')+'% do mapa',qx+26,qy+252);
  // balão de fala
  const bx=510,by=560,bw=530,bh=220; c.fillStyle='#fff'; c.beginPath(); c.roundRect(bx,by,bw,bh,40); c.fill(); c.lineWidth=7; c.strokeStyle='#111'; c.stroke();
  c.beginPath(); c.moveTo(bx+40,by+bh-4); c.lineTo(bx-30,by+bh+40); c.lineTo(bx+120,by+bh-4); c.closePath(); c.fillStyle='#fff'; c.fill(); c.stroke(); c.fillStyle='#fff'; c.fillRect(bx+42,by+bh-12,76,16);
  const fala=(d.venceu?FALAS.vit:(d.fim?FALAS.fim:FALAS.jog)); const f=G.vari?G.vari(fala):fala[0]; c.fillStyle='#111'; c.font='600 34px Inter, sans-serif'; c.textBaseline='top'; const L=linhas(c,'"'+f+'"',bw-60); L.slice(0,4).forEach((l,k)=>c.fillText(l,bx+30,by+30+k*46));
  // números
  const num=[[d.inv,'INVASÕES'],[d.vit,'VITÓRIAS'],[d.donos.length+'/9','REGIÕES'],['R$ '+fmt(d.picoCx),'MAIOR CAIXA']]; const nw=240,ny=830; num.forEach((n,k)=>{ const x=40+k*(nw+13); painel(c,x,ny,nw,170,k%2?'#ffe9a8':'#fffaf0'); c.fillStyle='#111'; c.font='700 '+(String(n[0]).length>8?40:62)+'px Oswald, sans-serif'; c.textBaseline='middle'; c.fillText(String(n[0]),x+18,ny+72); c.font='500 26px Oswald, sans-serif'; c.fillStyle='#444'; c.fillText(n[1],x+18,ny+135); });
  // chefes derrubados
  let y=1050; painel(c,40,y,1000,230,'#fffaf0'); c.textBaseline='top'; legenda(c,'CHEFES DERRUBADOS',56,y+16,380,30);
  c.fillStyle='#111'; c.font='600 32px Inter, sans-serif'; if(!d.quedas.length){ c.fillText('Ninguém caiu pelas suas mãos. Ainda.',60,y+100); } else d.quedas.slice(-4).forEach((q,k)=>{ c.fillText(q.nome+' ('+q.sigla+') · dia '+q.d+' · '+(q.modo==='preso'?'preso':'perdeu o comando'),60,y+82+k*36); });
  // momentos
  y=1310; painel(c,40,y,1000,330,'#fffaf0'); legenda(c,'MOMENTOS DA HISTÓRIA',56,y+16,420,30); c.fillStyle='#111'; c.font='400 27px Inter, sans-serif'; let yy=y+84;
  if(!d.mom.length){ c.fillText('A história está só começando.',60,yy); } else d.mom.forEach(m=>{ c.font='700 27px Oswald, sans-serif'; c.fillStyle='#b32217'; c.fillText(data(m.d).toUpperCase(),60,yy); c.font='400 27px Inter, sans-serif'; c.fillStyle='#111'; const L2=linhas(c,m.txt,820).slice(0,2); L2.forEach((l,k)=>c.fillText(l,190,yy+k*32)); yy+=L2.length*32+14; });
  c.fillStyle='#111'; c.fillRect(0,H-46,W,46); c.fillStyle='#ffd23f'; c.font='500 24px Oswald, sans-serif'; c.textBaseline='middle'; c.fillText('DIA '+d.dia+' · '+data(d.dia).toUpperCase()+' · NOTDSN.GITHUB.IO/DONO-DO-MORRO',40,H-23);
  return cv; };
HQ.abrir=async function(volta){ if(!G.S||!UI) return; UI.toast('Montando a página...'); let cv; try{ cv=await HQ.desenhar(); }catch(e){ console.error('hq',e); UI.toast('Não deu pra montar a biografia.'); return; }
  const url=cv.toDataURL('image/png'); const blob=await new Promise(r=>cv.toBlob(r,'image/png')); const nome='biografia-dono-do-morro.png';
  UI.modal({tit:'Biografia em HQ',corpo:'<img src="'+url+'" alt="Biografia em quadrinhos" style="width:100%;border-radius:8px;border:2px solid #111"><p class="sub" style="margin-top:8px">Toque em Salvar para guardar a imagem ou mandar para os amigos.</p>',
    ops:[{t:'Salvar ou compartilhar',cls:'pri',fn:()=>{ const file=blob&&window.File?new File([blob],nome,{type:'image/png'}):null;
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})){ navigator.share({files:[file],title:'Minha biografia no Dono do Morro'}).catch(()=>{}); }
      else { const a=document.createElement('a'); a.href=url; a.download=nome; document.body.appendChild(a); a.click(); a.remove(); UI.toast('Imagem salva.'); } if(typeof volta==='function') setTimeout(volta,300); }},{t:'Fechar',fn:()=>{ if(typeof volta==='function') volta(); }}]}); };
G.on('diaNovo',()=>{ const S=G.S,J=G.jog(); S.pico=S.pico||{t:0,caixa:0,dia:0}; const n=G.terrsDe(J.id).length; if(n>S.pico.t){ S.pico.t=n; S.pico.dia=S.dia; } if(J.caixa>S.pico.caixa) S.pico.caixa=J.caixa; });
G.on('normalizar',S=>{ if(!S.pico) S.pico={t:S.t.filter(t=>t.d===S.jog).length,caixa:(S.facs[S.jog]||{}).caixa||0,dia:S.dia}; });
})();
