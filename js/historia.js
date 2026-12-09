/* Dono do Morro v3 - chefes rivais com personalidade e memória, celular (mensagens com escolhas) e o arco da história.
   Só regras: a tela do celular fica em fone.js. Facções, chefes e fatos são fictícios. */
(function(){
const G=window.G, D=window.DADOS, T=G.T, BAT=G.BAT, X=G._x;
const rnd=()=>X.rnd(), R=X.R, RI=X.RI, pick=X.pick, clamp=X.clamp, fmt=X.fmt, log=X.log;
const R$=v=>'R$ '+fmt(v);
const S_=()=>G.S;

/* ---------------- personalidades ---------------- */
const PERS={
 agressivo:{nome:'Agressivo',desc:'Ataca primeiro e pergunta depois. Ameaça, provoca quando ganha e cobra pedágio de quem é menor.',msg:.24,vinga:55},
 negociador:{nome:'Negociador',desc:'Prefere dinheiro a guerra. Propõe trégua, vende área e aceita presente.',msg:.22,vinga:80},
 paranoico:{nome:'Paranoico',desc:'Vê X9 em todo canto. Acusa, ameaça e às vezes elimina a própria tropa.',msg:.18,vinga:62},
 vingativo:{nome:'Vingativo',desc:'Não esquece nada. Cada derrota vira uma dívida que ele cobra com juros.',msg:.2,vinga:40},
 linhadura:{nome:'Linha-dura',desc:'Comandante da PM. Quer apreensão e manchete. Manda operação em quem cresce demais.',msg:.14,vinga:60}
};
G.PERS=PERS;
const BASE={
 0:{per:'agressivo',bio:'Cria do Complexo do Alemão. Subiu na base do medo e não aceita perder um metro.'},
 1:{per:'negociador',bio:'Começou como gerente de boca e virou o cérebro financeiro do Terceiro Elo. Prefere acordo a tiro.'},
 2:{per:'paranoico',bio:'Ex-professor da rede pública. Desconfia de todo mundo, inclusive dos próprios homens.'},
 3:{per:'vingativo',bio:'Capitão expulso da PM. Comanda a Liga como um quartel e cobra cada afronta.'},
 4:{per:'linhadura',bio:'Comandante de operações da PM. Mede o sucesso em apreensões e manchetes.'}
};
const SUC=[{n:'Loirinho',foto:16,per:'vingativo',bio:'Cria criado pelo antigo chefe. Assumiu jurando vingança.'},
 {n:'Dona Rosa',foto:17,per:'negociador',bio:'Cuidava do dinheiro havia quinze anos. Assumiu para evitar a guerra interna.'},
 {n:'Sombra',foto:18,per:'paranoico',bio:'Ninguém sabe o nome verdadeiro. Assumiu na madrugada e mandou trocar todos os rádios.'},
 {n:'Tio Bento',foto:19,per:'agressivo',bio:'Veterano da velha guarda. Voltou da cadeia para assumir o comando.'}];
const SUC_PM=[{n:'Coronel Vasconcelos',foto:14,per:'linhadura',bio:'Veio do BOPE. Promete dobrar as operações.'},{n:'Coronel Teixeira',foto:13,per:'linhadura',bio:'Coronel de carreira. Fala pouco e opera muito.'}];
const BRACOS=['Russo','Gordão','Magrão','Neném','Cabeça'];

/* ---------------- contatos do celular ---------------- */
const CT={
 braco:{n:()=>G.S.hist.braco+' (braço direito)',f:'img/ct/braco.webp',sub:'Seu braço direito'},
 x9:{n:()=>'Número desconhecido',f:'img/ct/x9.webp',sub:'Informante (X9)'},
 bat:{n:()=>'Sgt. Peixoto',f:'img/ct/sargento.webp',sub:'Contato no batalhão'},
 ver:{n:()=>'Vereador Almeida',f:'img/ct/vereador.webp',sub:'Político'},
 contato:{n:()=>'Contato do quartel',f:'img/obj/blindado.webp',sub:'Vende armas desviadas'},
 sec:{n:()=>'Secretário Mendonça',f:'img/ct/secretario.webp',sub:'Secretaria de Segurança'},
 corr:{n:()=>'Dra. Helena',f:'img/ct/corregedoria.webp',sub:'Corregedoria da PM'},
 ger:{n:()=>'Seus gerentes',f:'img/obj/soldado.webp',sub:'Gerentes das bocas'},
 inf:{n:()=>'Disque-denúncia',f:'img/ct/x9.webp',sub:'Denúncias anônimas'}
};
const fone={};
G.fone=fone; fone.CT=CT;
fone.info=function(c){
  const S=G.S; if(fone.extraInfo){ const x=fone.extraInfo(c); if(x) return x; }
  if(c[0]==='f'){ const f=+c.slice(1); const F=S.facs[f]; const C=S.chefes[f]||{}; return {n:C.nome||F.chefe,f:'img/chefes2/c'+(C.foto||F.foto)+'.webp',sub:F.nome+(C.vivo===false?' · fora do comando':''),cor:F.cor,chefe:f}; }
  const k=CT[c]||{n:()=>c,f:'img/obj/soldado.webp',sub:''}; return {n:k.n(),f:k.f,sub:k.sub};
};
function hora(){ const S=G.S; S.fone.hr=(S.fone.hr||0)+RI(7,48); const m=(8*60+((S.fone.hr+S.dia*53)%(15*60))); return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); }
fone.enviar=function(c,txt,o){
  const S=G.S; o=o||{}; const ch=S.fone.c[c]=S.fone.c[c]||{m:[],nl:0,u:0};
  // mesma mensagem informativa de novo em poucos dias: não manda
  if(!o.ops&&(o.de==null||o.de===0)&&ch.m.slice(-10).some(x=>x.de===0&&x.t===txt&&S.dia-x.d<=15)) return null;
  const m={id:++S.fone.seq,de:o.de==null?0:o.de,t:txt,d:S.dia,h:hora()};
  if(o.ops){ m.ops=o.ops; m.ac=o.ac; m.dd=o.dd||{}; m.ate=S.dia+(o.prazo||2); m.pad=o.pad==null?o.ops.length-1:o.pad; m.r=null; }
  ch.m.push(m); if(ch.m.length>60) ch.m.splice(0,ch.m.length-60);
  if(m.de===0){ ch.nl++; S.fone.novas=(S.fone.novas||0)+1; S.fone.ultimo=c; }
  ch.u=S.fone.seq; return m;
};
fone.naoLidas=()=>{ const S=G.S; if(!S||!S.fone) return 0; let n=0; for(const k in S.fone.c) n+=S.fone.c[k].nl; return n; };
fone.ler=c=>{ const ch=G.S.fone.c[c]; if(ch) ch.nl=0; };
fone.pendentes=()=>{ const S=G.S, L=[]; for(const k in S.fone.c) S.fone.c[k].m.forEach(m=>{ if(m.ops&&m.r==null) L.push({c:k,m}); }); return L; };
G.foneTem=ac=>fone.pendentes().some(x=>x.m.ac===ac);
fone.responder=function(c,id,k,auto){
  const S=G.S, ch=S.fone.c[c]; if(!ch) return {ok:false}; const m=ch.m.find(x=>x.id===id); if(!m||!m.ops||m.r!=null) return {ok:false};
  m.r=k; if(auto) m.auto=true;
  if(auto) fone.enviar(c,'Sem resposta no prazo. Valeu: '+m.ops[k]+'.',{de:2}); else fone.enviar(c,m.ops[k],{de:1});
  let out={ok:true};
  const fn=AC[m.ac]; if(fn){ const r=fn(m,k,c,auto)||{}; out=Object.assign(out,r); }
  if(out.txt) fone.enviar(c,out.txt,{de:out.sis?2:0});
  if(!auto){ S.cont=S.cont||{}; G.emit('respondeu',{c,ac:m.ac}); }
  X.salvar(); return out;
};
function expirar(){ fone.pendentes().forEach(({c,m})=>{ if(m.ate<=G.S.dia) fone.responder(c,m.id,m.pad,true); }); }

/* ---------------- ações das mensagens ---------------- */
const AC={};
fone.AC=AC;
AC.evento=function(m,k){ const ev=G._EVENTOS.find(e=>e.id===m.dd.p.id); if(!ev) return {}; const op=ev.ops[k]; const msg=op.fx(m.dd.p)||op.t; log(ev.tit+': '+msg,'evento',{t:m.dd.p.t,img:ev.img}); return {txt:msg,sis:true}; };
AC.apoio=function(m,k){
  const S=G.S, d=m.dd, P=S.facs[d.pagador];
  if(k!==0){ log('Você recusou a proposta de '+P.nome+': '+R$(d.preco)+' para ajudar a tomar '+T[d.alvo].n+'.','esquema',{t:d.alvo}); mudaRancor(d.pagador,3); return {txt:'Tá certo, coronel. Mas a gente lembra de quem não ajuda.'}; }
  if(!P.viva||P.caixa<d.preco) return {txt:'Coronel, o dinheiro não tá mais na mão. Fica pra próxima.'};
  if(S.t[d.alvo].d===d.pagador||G.ehPolicia(S.t[d.alvo].d)) return {txt:'Já resolvemos lá. Esquece.'};
  const r=G.executarApoio({pagador:d.pagador,alvo:d.alvo,preco:d.preco,quem:'policia'});
  return {txt:r.ok?'Fechado. O dinheiro já tá na conta de sempre.':'Não deu.',res:{tipo:'apoio',r,p:{pagador:d.pagador,alvo:d.alvo,preco:d.preco}}};
};
AC.arrego=function(m,k){ const J=G.jog(), f=m.dd.f; if(k===0){ if(!G.S.facs[f].viva) return {txt:'Esquece, coronel.'}; J.ofertas[f]=J.ofertas[f]||m.dd.v; G.aceitarEsquema(J.id,f,true); return {txt:'Fechado. Todo dia cai na conta. A PM não sobe nas nossas áreas.'}; } delete J.ofertas[f]; mudaRancor(f,4); return {txt:'Então vai ser na bala.'}; };
AC.renovar=function(m,k){ const J=G.jog(), b=m.dd.b; if(k!==0) return {txt:'Beleza. Depois não reclama se a viatura subir.'}; if(G.temArrego(J.id,b)) return {txt:'Já tá pago, parceiro.'}; const r=G.pagarArrego(J.id,b); return r.ok?{txt:'Recebido. Mais uma semana de paz no '+BAT[b].n+'.',pago:r.custo}:{txt:'Tá faltando dinheiro aí. Sem dinheiro, sem acordo.'}; };
AC.tregua=function(m,k){ const S=G.S,J=G.jog(),f=m.dd.f; if(!S.facs[f].viva) return {}; if(k===0){ X.setRel(J.id,f,'tregua',12); log(J.nome+' e '+S.facs[f].nome+' fecharam trégua de 12 dias.','diplomacia'); mudaRancor(f,-15); return {txt:'Fechado. Palavra é palavra.'}; } mudaRancor(f,8); return {txt:'Então tá. Depois não reclama.'}; };
AC.pedagio=function(m,k){ const S=G.S,J=G.jog(),f=m.dd.f,v=m.dd.v,C=S.chefes[f]; if(!S.facs[f].viva) return {};
  if(k===0){ if(J.caixa<v) { mudaRancor(f,6); return {txt:'Tá me tirando? Nem o dinheiro tu tem.'}; } J.caixa-=v; S.facs[f].caixa+=v; X.setRel(J.id,f,'tregua',10); mudaRancor(f,-25); log('Você pagou '+R$(v)+' de pedágio para '+S.facs[f].nome+'. Dez dias sem ataque.','diplomacia'); return {txt:'Gostei. Dez dias sem problema.'}; }
  mudaRancor(f,12); C.furia=Math.max(C.furia||0,2); return {txt:'Tu vai se arrepender.'}; };
AC.venda=function(m,k){ const S=G.S,J=G.jog(),f=m.dd.f,i=m.dd.i,v=m.dd.v; if(k!==0) return {txt:'Outro compra.'};
  const t=S.t[i]; if(t.d!==f) return {txt:'Já era, perdi essa área.'}; if(J.caixa<v) return {txt:'Volta quando tiver o dinheiro.'};
  J.caixa-=v; S.facs[f].caixa+=v; t.d=J.id; t.sol=Math.max(2,Math.round(t.sol/3)); t.olh=0; t.ger=0; t.qg=false; t.calor=clamp(t.calor+10,0,100);
  if(S.facs[f].viva&&G.terrsDe(f).length===0) X.checarMorte(f);
  log('Você comprou '+T[i].n+' de '+S.facs[f].nome+' por '+R$(v)+'. Sem um tiro.','diplomacia',{t:i}); mudaRancor(f,-10); G.emit('comprouArea',{i,f});
  return {txt:'Negócio feito. A chave é tua. Meus homens saem hoje.',res:{tipo:'foco',i}}; };
AC.resposta=function(m,k){ const S=G.S,J=G.jog(),f=m.dd.f; if(!S.facs[f].viva) return {};
  if(k===0){ mudaRancor(f,7); J.resp+=2; return {txt:G.vari(['Vamos ver quem fala mais alto.','Gostei da coragem. Vai precisar.','Anotado.','Resposta boa. Vamos ver se aguenta o tranco.','Tá falando alto pra quem tem pouca gente.','Guardei. Quando a hora chegar, a gente conversa.'])}; }
  if(m.ops.length>2&&k===1){ const v=m.dd.v||3000; if(J.caixa<v) return {txt:'Nem dinheiro pra presente tu tem.'}; J.caixa-=v; S.facs[f].caixa+=v; mudaRancor(f,-22); return {txt:'Tá bom. Por enquanto.'}; }
  return {}; };
AC.x9=function(m,k){ const S=G.S,J=G.jog(),d=m.dd; if(k!==0) return d.tipo==='traira'?{}:{txt:'Depois não diz que eu não avisei.'};
  if(J.caixa<d.v) return {txt:'Sem dinheiro, sem informação.'}; J.caixa-=d.v;
  if(d.tipo==='op'){ S.hist.avisoAte=S.dia+7; const ts=G.terrsDe(J.id).sort((a,b)=>S.t[b].calor-S.t[a].calor); if(ts[0]!=null) S.t[ts[0]].calor=Math.max(0,S.t[ts[0]].calor-20);
    return {txt:'O cabo que passa as informações pro batalhão é do Comando de Área. Já sei o horário deles. Por sete dias, qualquer operação nas tuas áreas tu fica sabendo antes.'}; }
  if(d.tipo==='rival'){ S.hist.intel={i:d.i,ate:S.dia+3}; const t=S.t[d.i]; return {txt:'Em '+T[d.i].n+' tem '+(t.d<0?t.def:t.sol)+' na contenção. A troca de turno é às quatro da manhã. Tu entra mais forte lá até depois de amanhã.',res:{tipo:'foco',i:d.i}}; }
  return {}; };
AC.denuncia=function(m,k){ const S=G.S,d=m.dd; if(k!==0) return {}; S.hist.intel={i:d.i,ate:S.dia+3}; return {txt:'Denúncia registrada. Equipe de inteligência confirma: paiol em '+T[d.i].n+'. Operação lá tem bônus e apreende mais até depois de amanhã.',sis:true,res:{tipo:'foco',i:d.i}}; };
AC.cap=function(m,k){ const fn=CAPFX[m.dd.cap]; return fn?fn(m,k):{}; };

/* ---------------- chefes ---------------- */
function mudaRancor(f,v){ const C=G.S.chefes&&G.S.chefes[f]; if(C) C.rancor=clamp(C.rancor+v,0,100); }
G.mudaRancor=mudaRancor;
function lembrar(f,txt){ const C=G.S.chefes[f]; if(!C) return; C.mem.push({d:G.S.dia,t:txt}); if(C.mem.length>12) C.mem.shift(); }
function escolherQG(f){ const S=G.S; const ts=G.terrsDe(f); if(!ts.length) return -1; S.t.forEach(t=>{ if(t.d===f) t.qg=false; });
  const fd=D.FAC.find(x=>x.id===f); let q=-1; if(fd&&fd.sementes){ for(const n of fd.sementes){ const i=T.findIndex(t=>t.n===n); if(i>=0&&S.t[i].d===f){ q=i; break; } } }
  if(q<0) q=ts.sort((a,b)=>T[b].p-T[a].p)[0]; S.t[q].qg=true; return q; }
function novoChefe(f,base){ const S=G.S,F=S.facs[f]; return {nome:base.n||F.chefe,foto:base.foto||F.foto,per:base.per,bio:base.bio||'',rancor:0,mem:[],vivo:true,ger:1,qg:F.tipo==='policia'?-1:escolherQG(f),ultMsg:0,ultVinga:-99,furia:0,caos:0}; }
G.furia=f=>{ const C=G.S.chefes&&G.S.chefes[f]; return !!C&&C.furia>0; };
G.caos=f=>{ const C=G.S.chefes&&G.S.chefes[f]; return !!C&&C.caos>0; };
G.chefe=f=>G.S.chefes&&G.S.chefes[f];
G.ehQG=i=>!!G.S.t[i].qg;

function vizinhos(f){ const S=G.S,J=S.jog; return G.terrsDe(f).some(i=>T[i].v.some(j=>S.t[j].d===J)); }
function areaPerto(f){ const S=G.S,J=S.jog; const L=G.terrsDe(J).filter(i=>T[i].v.some(j=>S.t[j].d===f)); return L.length?pick(L):(G.terrsDe(J).length?pick(G.terrsDe(J)):-1); }
function areaDeles(f){ const S=G.S,J=S.jog; const L=G.terrsDe(f).filter(i=>T[i].v.some(j=>S.t[j].d===J)); return L.length?pick(L):-1; }
const F_=i=>{ const d=G.S.t[i].d; return d>=0?G.S.facs[d].sigla:'lá'; };
function nomeJog(){ const J=G.jog(); return J.tipo==='policia'?'coronel':J.chefe; }

function mensagemChefe(f){
  const S=G.S,J=G.jog(),F=S.facs[f],C=S.chefes[f]; const c='f'+f; const pol=J.tipo==='policia';
  const r=G.rel(J.id,f); const ratio=(G.poderFac(f)+1)/(G.poderFac(J.id)+1);
  const viz=F.tipo==='policia'?true:vizinhos(f);
  if(!viz&&C.rancor<12) return false;
  const a=areaPerto(f); const nA=a>=0?T[a].n:'tua área';
  const mem=C.mem.length?C.mem[C.mem.length-1].t:null;
  // provocação depois de ganhar
  if(C.ganhou&&S.dia-C.ganhou.dia<=2){ const n=T[C.ganhou.i].n; C.ganhou=null;
    fone.enviar(c,G.vari(['E aí, '+nomeJog()+'? '+n+' agora é nossa. Teus moleques correram feio.','Manda mais gente da próxima vez. '+n+' foi fácil.','Avisei. '+n+' era só o começo.','Dormiu no ponto, '+nomeJog()+'. '+n+' agora tem outro dono.','Pode procurar teus homens em '+n+'. Só achou o recado.','Quem manda em '+n+' agora sou eu. Aprende com isso.','Foi rápido em '+n+'. Esperava mais de ti.']),{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f}}); return true; }
  if(F.tipo==='policia'){ // comandante da PM falando com o crime
    fone.enviar(c,G.vari(['Seu nome já está no relatório do Comando. Cresceu demais.','Cada boca nova sua é uma operação a mais na minha mesa.','Aproveita enquanto dá. O caveirão já sabe o caminho de '+nA+'.','O inquérito sobre você já tem uma pasta grossa. Falta só o mandado.','A inteligência do batalhão está de olho em '+nA+'. Fica o aviso.','Não confunda tolerância com permissão. Cresceu demais.','Teu movimento em '+nA+' já chegou até o comando. Pensa bem.']),{}); return true; }
  if(pol){ // chefe de facção falando com a PM jogadora
    if(C.per==='negociador'&&!J.esquema[f]&&rnd()<.5){ const v=Math.round((900+G.terrsDe(f).length*130)/100)*100; fone.enviar(c,'Coronel, todo mundo ganha se ninguém se machucar. '+R$(v)+' por dia na conta de sempre e a PM esquece as nossas áreas.',{ops:['Aceitar o arrego','Recusar'],ac:'arrego',dd:{f,v}}); J.ofertas[f]=v; return true; }
    fone.enviar(c,G.vari(['Coronel, cada vez que o senhor sobe, alguém desce. Pensa nisso.','O senhor sabe quantos moradores perdem a noite com a sua operação, coronel?','Coronel, a gente guarda cada tiro que o senhor dá em '+(areaDeles(f)>=0?T[areaDeles(f)].n:'nossa área')+'. A conta vem.','Sobe de novo em '+(areaDeles(f)>=0?T[areaDeles(f)].n:'nossas áreas')+' pra ver o que acontece.',mem?mem+'. A gente não esquece, coronel.':'A gente sabe onde fica o batalhão, coronel.']),{}); return true; }
  // crime x crime
  if(C.per==='negociador'){
    if(r==='guerra'&&ratio<1.3&&rnd()<.6){ fone.enviar(c,nomeJog()+', guerra não dá lucro pra ninguém. Doze dias de paz, cada um no seu canto. Fechado?',{ops:['Fechar trégua','Recusar'],ac:'tregua',dd:{f}}); return true; }
    const i=areaDeles(f); if(i>=0&&rnd()<.6){ const v=Math.round((T[i].p*1.6+9000)*(F.caixa<20000?.8:1.1)/1000)*1000; fone.enviar(c,G.vari(['Tô precisando de caixa. Te passo '+T[i].n+' por '+R$(v)+'. Moradores, boca e ponto. Sem tiro.','Prefiro vender '+T[i].n+' a perder na bala. '+R$(v)+' e a chave é tua.','Pra fechar as contas eu entrego '+T[i].n+' por '+R$(v)+'. Boca organizada, sem confusão.','Tenho uma proposta: '+T[i].n+' por '+R$(v)+'. Sem tiroteio, sem troca de vingança.']),{ops:['Comprar por '+R$(v),'Não interessa'],ac:'venda',dd:{f,i,v}}); return true; }
  }
  if(C.per==='agressivo'&&ratio>1.4&&r!=='tregua'&&rnd()<.5){ const v=Math.round(Math.max(4000,J.caixa*.12)/1000)*1000; fone.enviar(c,'Tu tá cercado, '+nomeJog()+'. Me manda '+R$(v)+' e eu seguro meus homens por dez dias.',{ops:['Pagar '+R$(v),'Recusar'],ac:'pedagio',dd:{f,v}}); return true; }
  if(C.per==='paranoico'&&rnd()<.5){ const ts=G.terrsDe(f); if(ts.length){ const i=pick(ts); const q=Math.min(S.t[i].sol,RI(1,3)); S.t[i].sol-=q; if(q) log(G.frase('x9.limpa',{n:C.nome,q:q,t:T[i].n}),'queda',{t:i,f}); }
    fone.enviar(c,G.vari(['Sei que tem X9 teu na minha área. Já achei dois. O próximo é teu.','Meus rádios tão grampeados e eu sei que é coisa tua.','Alguém soprou meu horário pro batalhão e o dedo aponta pra ti.','Cada vez que a polícia sobe, eu penso em ti. Cuidado com o que tu semeia.','Parei de acreditar em coincidência. Tem rastro teu nessa história.']),{ops:['Responder à altura','Mandar um presente ('+R$(3000)+')','Ignorar'],ac:'resposta',dd:{f,v:3000}}); return true; }
  const txt = (C.per==='vingativo'&&mem)? G.vari([mem+'. Lembra? Eu lembro todo dia.',mem+'. Isso não ficou pra trás.','Ainda penso nisso: '+mem.toLowerCase()+'.','Tu fez isso e achou que ia passar? '+mem+'.']) : G.vari(['Fica esperto, '+nomeJog()+'. '+nA+' tá na nossa mira.','Recado dado: quem mexe com '+F.sigla+' não dorme tranquilo.','Tua tropa em '+nA+' tá contada. É só eu mandar.','A paciência de '+F.sigla+' tem prazo, '+nomeJog()+'.','Eu falo uma vez só: sai de '+nA+' ou a conversa muda de tom.',(mem?mem+'. Tu acha que eu esqueci?':'Vai aproveitando enquanto dá. A conta chega.')]);
  fone.enviar(c,txt,{ops:['Responder à altura','Mandar um presente ('+R$(3000)+')','Ignorar'],ac:'resposta',dd:{f,v:3000}}); return true;
}

function vinganca(f){
  const S=G.S,J=G.jog(),F=S.facs[f],C=S.chefes[f]; const c='f'+f; const pol=J.tipo==='policia';
  C.ultVinga=S.dia; C.rancor=Math.max(0,C.rancor-35);
  if(F.tipo==='policia'){ // PM contra o crime jogador
    const ts=G.terrsDe(J.id).sort((a,b)=>S.t[b].calor-S.t[a].calor).slice(0,3); ts.forEach(i=>S.t[i].calor=clamp(S.t[i].calor+25,0,100));
    fone.enviar(c,'Seu nome subiu no relatório. Vou mandar o batalhão te visitar.',{}); log(C.nome+' manda intensificar operações nas áreas de '+J.nome+'.','alerta',{img:'caveirao'}); lembrar(f,'Mandou intensificar as operações contra você'); return; }
  if(pol){
    if(rnd()<.5){ const q=Math.min(J.reserva||0,RI(2,5)); J.reserva-=q; J.resp=Math.max(0,J.resp-2); const i=areaDeles(f);
      fone.enviar(c,'Coronel, teus homens tomaram uma rajada ontem'+(i>=0?' perto de '+T[i].n:'')+'. Foi recado.',{}); log('Ataque a uma patrulha da PM'+(i>=0?' perto de '+T[i].n:'')+': '+q+' policiais feridos. '+C.nome+' assumiu o recado.','alerta',{img:'caveirao'}); if(q) S.feridos.push({f:J.id,q,dias:3}); }
    else { const alvos=G.terrsDe(J.id).filter(i=>T[i].v.some(j=>S.t[j].d===f&&S.t[j].sol>=4)); if(alvos.length){ const i=alvos[0]; const o=T[i].v.filter(j=>S.t[j].d===f).sort((a,b)=>S.t[b].sol-S.t[a].sol)[0]; C.furia=2; const r=G.invadir(f,i,Math.max(1,S.t[o].sol-1),o); fone.enviar(c,'Agora é pessoal, coronel. '+T[i].n+(r&&r.venceu?' voltou a ser nossa.':' vai cair.'),{}); }
      else { fone.enviar(c,'A gente sabe onde mora cada um dos teus homens, coronel.',{}); } }
    lembrar(f,'Cobrou a conta da PM'); return; }
  const tipo = (C.per==='vingativo'||C.per==='agressivo')&&vizinhos(f)?'ataque':pick(['emboscada','x9','ataque']);
  if(tipo==='ataque'&&vizinhos(f)){
    C.furia=3; const alvos=G.terrsDe(J.id).filter(i=>T[i].v.some(j=>S.t[j].d===f&&S.t[j].sol>=3));
    if(alvos.length){ const i=alvos.sort((a,b)=>S.t[a].sol-S.t[b].sol)[0]; const o=T[i].v.filter(j=>S.t[j].d===f).sort((a,b)=>S.t[b].sol-S.t[a].sol)[0];
      log('VINGANÇA: '+C.nome+' manda o bonde de '+F.sigla+' contra '+T[i].n+'.','guerra',{t:i,img:'barricada',manchete:true});
      if(G.rel(f,J.id)!=='guerra') X.setRel(f,J.id,'guerra');
      const r=G.invadir(f,i,Math.max(1,S.t[o].sol-1),o); if(r&&r.ok){ S.ataquesSofridos=(S.ataquesSofridos||[]); S.ataquesSofridos.push(r); }
      fone.enviar(c,'Agora é pessoal. '+T[i].n+(r&&r.venceu?' é minha.':'? Foi só o aviso.'),{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f}}); lembrar(f,'Mandou o bonde contra '+T[i].n); return; }
  }
  if(tipo==='x9'){ const ts=G.terrsDe(J.id).sort(()=>rnd()-.5).slice(0,2); ts.forEach(i=>S.t[i].calor=clamp(S.t[i].calor+30,0,100));
    fone.enviar(c,'Mandei teu endereço pro batalhão. Boa sorte com a polícia em '+ts.map(i=>T[i].n).join(' e ')+'.',{}); log('Denúncia anônima aponta as bocas de '+J.nome+' em '+ts.map(i=>T[i].n).join(' e ')+'. A área esquentou.','alerta'); lembrar(f,'Entregou suas áreas para a polícia'); return; }
  const ts=G.terrsDe(J.id).filter(i=>S.t[i].sol>0); if(!ts.length) return; const i=pick(ts); const q=Math.min(S.t[i].sol,RI(2,4)); S.t[i].sol-=q; S.stats.mortos+=q;
  fone.enviar(c,'Pegamos '+q+' dos teus em '+T[i].n+'. Isso é recado.',{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f}}); log('Emboscada em '+T[i].n+': '+q+' soldados de '+J.nome+' mortos. '+C.nome+' mandou o recado.','alerta',{t:i,img:'barricada'}); lembrar(f,'Emboscou seus soldados em '+T[i].n);
}

function chefesDia(){
  const S=G.S,J=G.jog(); let env=0;
  if(S.ausente) return;
  S.facs.forEach(F=>{ if(F.id===S.jog||!F.viva) return; const C=S.chefes[F.id]; if(!C) return;
    if(C.caos>0){ C.caos--; if(C.caos<=0&&!C.vivo) sucessao(F.id); return; }
    if(!C.vivo) return;
    if(G.superior&&G.superior()===F.id) return;
    if(C.furia>0) C.furia--;
    C.rancor=Math.max(0,C.rancor-.5);
    if(F.tipo==='policia'&&J.tipo==='policia') return;
    if(C.rancor>=PERS[C.per].vinga&&S.dia-C.ultVinga>=6&&S.dia>5&&rnd()<.4){ vinganca(F.id); return; }
    if(env>=2||S.dia-C.ultMsg<3||S.dia<3) return;
    if(rnd()>PERS[C.per].msg*(1+C.rancor/70)) return;
    if(mensagemChefe(F.id)){ env++; C.ultMsg=S.dia; } });
}

/* queda de um chefe: grande acontecimento */
function quedaChefe(f,quem,i){
  const S=G.S,F=S.facs[f],C=S.chefes[f]; if(!C||!C.vivo) return; const J=G.jog();
  if(G.escoltaSalva&&G.escoltaSalva(f,i,quem)) return;
  const antigo={nome:C.nome,foto:C.foto,per:C.per};
  const polJ=quem==='jog'&&J.tipo==='policia';
  const modo=quem==='pm'||polJ?'preso':(rnd()<.5?'preso':'fugiu');
  C.vivo=false; C.caos=4; C.furia=0; if(i>=0) S.t[i].qg=false;
  let perd=0; G.terrsDe(f).forEach(j=>{ const q=Math.round(S.t[j].sol*.35); S.t[j].sol-=q; perd+=q; });
  let ganho=0, apr=[];
  if(quem==='jog'){ if(polJ){ apr=X.perderArmas(f,RI(3,6)); X.receberApreendidas(apr); S.stats.apreensoes+=apr.length; J.resp+=12; ganho=Math.round(Math.min(F.caixa*.3,60000)); F.caixa-=ganho; }
    else { ganho=Math.round(F.caixa*.3); F.caixa-=ganho; J.caixa+=ganho; J.resp+=10; } }
  S.hist.quedas.push({d:S.dia,f,nome:antigo.nome,quem,modo});
  const txtModo=modo==='preso'?'foi preso':'fugiu e perdeu o comando';
  log('CAI '+antigo.nome.toUpperCase()+': o chefe de '+F.nome+' '+txtModo+(i>=0?' depois da queda de '+T[i].n:'')+'. A facção perdeu '+perd+' soldados na debandada.','queda',{f,t:i>=0?i:null,img:'queda',manchete:true});
  const suc=F.tipo==='policia'?pick(SUC_PM):pick(SUC.filter(s=>!Object.values(S.chefes).some(x=>x.vivo&&x.nome===s.n)).concat([SUC[0]]));
  C.prox=suc; C.quem=quem;
  if(quem==='jog') S.pend.push({tipo:'queda',f,nome:antigo.nome,foto:antigo.foto,modo,i,perd,ganho,apr,suc:suc.n});
  G.emit('chefeCaiu',{f,quem,modo,i});
}
G.quedaChefe=quedaChefe; G.mudarQG=f=>mudarQG(f);
function sucessao(f){ const S=G.S,F=S.facs[f],C=S.chefes[f]; if(!F.viva) return; const s=C.prox||pick(SUC);
  const n=novoChefe(f,s); n.ger=(C.ger||1)+1; if(C.quem==='jog'){ n.rancor=70; n.mem=[{d:S.dia,t:'Você derrubou '+C.nome}]; }
  S.chefes[f]=n; F.chefe=n.nome; F.foto=n.foto; if(n.qg>=0) S.t[n.qg].sol+=RI(6,10); // o novo chefe reforça o QG
  log(n.nome+' assume o comando de '+F.nome+'.'+(n.qg>=0?' Novo QG em '+T[n.qg].n+'.':''),'queda',{f,img:'barricada'});
  if(C.quem==='jog'&&F.tipo!=='policia') fone.enviar('f'+f,'Tu derrubou o '+C.nome+'. Agora quem manda sou eu. E eu não esqueço.',{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f}});
}
function mudarQG(f){ const S=G.S,C=S.chefes[f]; if(!C||!C.vivo) return; const q=escolherQG(f); C.qg=q; if(q>=0) log(C.nome+' perdeu o QG e foi para '+T[q].n+'.','queda',{f,t:q}); else quedaChefe(f,'outro',-1); }

/* ---------------- arco da história ---------------- */
const ARCO={
 crime:[
  {id:'comeco',tit:'O começo',txt:'Você assume o comando. O braço direito explica como a área funciona.'},
  {id:'recado',tit:'O recado',txt:'O primeiro chefe rival manda avisar que está de olho.'},
  {id:'x9',tit:'O X9',txt:'Alguém de dentro passa informação para o batalhão. Um informante oferece o nome.'},
  {id:'guerra',tit:'A guerra',txt:'O rival mais forte declara guerra total.'},
  {id:'cabeca',tit:'A cabeça',txt:'Derrube um chefe rival tomando o QG dele.'},
  {id:'coroa',tit:'O Rei do Rio',txt:'Mande em um terço dos moradores de favela do mapa.'}],
 policia:[
  {id:'posse',tit:'A posse',txt:'O secretário cobra resultado do novo comandante.'},
  {id:'upp',tit:'A primeira UPP',txt:'Instale uma base de ocupação.'},
  {id:'dossie',tit:'O dossiê',txt:'A Corregedoria abre um dossiê sobre os esquemas.'},
  {id:'mega',tit:'A megaoperação',txt:'O governo libera reforço para uma grande ofensiva.'},
  {id:'chefao',tit:'O chefão',txt:'Prenda um chefe de facção numa operação no QG dele.'},
  {id:'secretario',tit:'Secretário de Segurança',txt:'Controle um terço das comunidades do mapa.'}]
};
G.ARCO=ARCO;
G.arco=()=>{ const J=G.jog(); return ARCO[J.tipo==='policia'?'policia':'crime']; };
const CAPFX={};
function viz1(){ const S=G.S,J=G.jog(); let best=-1,bp=-1; S.facs.forEach(F=>{ if(F.id===J.id||(G.superior&&G.superior()===F.id)||!F.viva||F.tipo==='policia'||!(S.chefes[F.id]&&S.chefes[F.id].vivo)) return; if(!vizinhos(F.id)) return; const p=G.poderFac(F.id); if(p>bp){bp=p;best=F.id;} }); if(best<0){ S.facs.forEach(F=>{ if(F.id===J.id||(G.superior&&G.superior()===F.id)||!F.viva||F.tipo==='policia'||!(S.chefes[F.id]&&S.chefes[F.id].vivo)) return; const p=G.poderFac(F.id); if(p>bp){bp=p;best=F.id;} }); } return best; }
const CONDS={
 comeco:()=>true,
 recado:()=>G.S.dia>=4&&viz1()>=0,
 x9:()=>G.terrsDe(G.S.jog).length>=4||G.S.dia>=14,
 guerra:()=>G.terrsDe(G.S.jog).length>=8||G.share(G.S.jog)>=.03||G.S.dia>=35,
 cabeca:()=>G.S.hist.quedas.some(q=>q.quem==='jog'),
 coroa:()=>G.S.venceu,
 posse:()=>true,
 upp:()=>(G.S.hist.upps||0)>=1,
 dossie:()=>Object.keys(G.jog().esquema).length>0||((G.S.corrup&&G.S.corrup.policia)||0)>0||G.S.dia>=25,
 mega:()=>G.S.dia>=18||G.share(G.S.jog)>=.03,
 chefao:()=>G.S.hist.quedas.some(q=>q.quem==='jog'),
 secretario:()=>G.S.venceu
};
const FX={
 comeco:()=>{ const J=G.jog(); const t=G.terrsDe(J.id)[0]; fone.enviar('braco','Chefe, é nós. '+(t!=null?T[t].n+' tá na mão. ':'')+'Vapor vende, soldado segura, olheiro com rádio avisa quando a viatura sobe. Arrego com o batalhão segura a polícia uma semana.',{});
   fone.enviar('braco','Os outros chefes vão mandar recado por aqui. Cada um tem seu jeito. Eu te falo quem é quem: aba Chefes.',{}); },
 recado:()=>{ const f=viz1(); if(f<0) return; const C=G.S.chefes[f]; fone.enviar('f'+f,'Sou '+C.nome+', de '+G.S.facs[f].nome+'. Tô sabendo que tu tá crescendo do meu lado. Respeita a divisa e ninguém se machuca.',{ops:['Responder à altura','Mandar um presente ('+R$(3000)+')','Ignorar'],ac:'resposta',dd:{f,v:3000},prazo:3}); },
 x9:()=>{ fone.enviar('x9','Quem tá falando é amigo. Tem gente tua passando informação pro batalhão. Por '+R$(5000)+' eu te dou o caminho e tu fica sabendo de toda operação antes por uma semana.',{ops:['Pagar '+R$(5000),'Recusar'],ac:'x9',dd:{tipo:'op',v:5000},prazo:3}); },
 guerra:()=>{ const S=G.S,J=G.jog(); const f=viz1(); if(f<0) return; const C=S.chefes[f]; X.setRel(J.id,f,'guerra'); C.furia=3; C.rancor=clamp(C.rancor+25,0,100);
   log('GUERRA: '+C.nome+' declara guerra total a '+J.nome+'.','guerra',{img:'barricada',manchete:true});
   fone.enviar('f'+f,'Acabou a conversa. A partir de hoje é guerra. Cada beco teu é meu alvo.',{ops:['Responder à altura','Ignorar'],ac:'resposta',dd:{f}});
   fone.enviar('braco','Chefe, '+C.nome+' declarou guerra. Reforça a divisa. Se tomar o QG dele em '+(C.qg>=0?T[C.qg].n:'—')+', ele cai.',{}); },
 cabeca:()=>{ fone.enviar('braco','Chefe, a cidade inteira tá falando de você. Derrubar chefe não é pra qualquer um.',{}); },
 coroa:()=>{ fone.enviar('braco','Chefe. O Rio tem dono. E é você.',{}); },
 posse:()=>{ fone.enviar('sec','Coronel, o governador quer resultado. Apreensão, UPP e nenhum escândalo. A cada 30 dias o Estado manda um pacote de armas conforme o seu desempenho.',{}); },
 upp:()=>{ fone.enviar('sec','Primeira UPP instalada. Os jornais gostaram. Continue.',{}); },
 dossie:()=>{ fone.enviar('corr','Coronel, abrimos um dossiê sobre acordos de oficiais com facções. Se tiver alguma coisa para cortar, corte agora.',{ops:['Cortar todos os esquemas','Ignorar o aviso'],ac:'cap',dd:{cap:'dossie'},prazo:3}); },
 mega:()=>{ fone.enviar('sec','O governo autorizou uma megaoperação. Posso mandar 30 homens do batalhão de choque e mais um blindado. Mas vou cobrar resultado.',{ops:['Aceitar o reforço','Agora não'],ac:'cap',dd:{cap:'mega'},prazo:3}); },
 chefao:()=>{ fone.enviar('sec','Prender um chefão é capa de jornal. O governador mandou os parabéns.',{}); },
 secretario:()=>{ fone.enviar('sec','Coronel, o governador quer o senhor como Secretário de Segurança.',{}); }
};
CAPFX.dossie=(m,k)=>{ const J=G.jog(); if(k===0){ const n=Object.keys(J.esquema).length; J.esquema={}; J.resp+=5; return {txt:'Anotado. '+(n?'Esquemas cortados: '+n+'.':'Nada a declarar.')+' Vamos acompanhar.'}; } G.S.hist.dossie=true; return {txt:'Vamos continuar acompanhando, coronel.'}; };
CAPFX.mega=(m,k)=>{ const J=G.jog(); if(k===0){ J.reserva+=30; J.eq.caveirao=(J.eq.caveirao||0)+1; log('MEGAOPERAÇÃO: o governo manda 30 homens do choque e um blindado para a PM.','pacote',{img:'caveirao',manchete:true}); return {txt:'Reforço a caminho: 30 homens e um blindado. Quero manchete.'}; } return {txt:'Quando precisar, me avise.'}; };
function checarArco(){
  const S=G.S; const L=G.arco(); const k=S.hist.cap; if(k>=L.length) return; const c=L[k];
  if(!CONDS[c.id]()) return;
  S.hist.cap++; S.hist.feitos[c.id]=S.dia;
  if(k>0) log('CAPÍTULO '+(k+1)+' · '+c.tit.toUpperCase()+'. '+c.txt,'capitulo',{img:'barricada'});
  FX[c.id]&&FX[c.id](); G.emit('capitulo',{id:c.id,n:k+1});
}
G.checarArco=checarArco; G._arcoReg=(id,c,fx)=>{ CONDS[id]=c; FX[id]=fx; };

/* ---------------- ganchos no motor ---------------- */
G.on('normalizar',S=>{
  if(!S.fone) S.fone={c:{},seq:0,hr:0};
  if(!S.hist) S.hist={cap:0,feitos:{},quedas:[],braco:pick(BRACOS),upps:0,opsSeg:0};
  if(!S.chefes){ S.chefes={}; S.facs.forEach(F=>{ if(F.id===S.jog||!F.viva) return; const b=BASE[F.id]||{per:pick(['agressivo','negociador','paranoico','vingativo'])}; if(F.id===3&&F.foto===9) F.foto=15; S.chefes[F.id]=novoChefe(F.id,{n:F.chefe,foto:F.foto,per:b.per,bio:b.bio}); }); }
});
G.on('dia',()=>{ const S=G.S; if(!S.chefes) return; chefesDia(); });
G.on('diaNovo',()=>{ expirar(); checarArco(); });
G.on('upp',d=>{ const S=G.S; if(d.f===S.jog) S.hist.upps=(S.hist.upps||0)+1;
  const C=S.chefes&&S.chefes[d.ant]; if(C&&C.vivo&&C.qg===d.i){ if(d.f===S.jog) quedaChefe(d.ant,'jog',d.i); else { S.t[d.i].qg=false; mudarQG(d.ant); } } });
// conferência diária: QG que mudou de dono por qualquer caminho
G.on('diaNovo',()=>{ const S=G.S; if(!S.chefes) return; for(const f in S.chefes){ const C=S.chefes[f]; if(C.vivo&&C.qg>=0&&S.t[C.qg].d!==+f){ S.t[C.qg].qg=false; mudarQG(+f); } } S.t.forEach((t,i)=>{ if(t.qg&&!(S.chefes[t.d]&&S.chefes[t.d].qg===i)) t.qg=false; }); });
G.on('invasao',res=>{
  const S=G.S; if(!S.chefes) return; const J=S.jog, i=res.alvo;
  if(res.atac===J&&res.def>=0&&S.chefes[res.def]){ const C=S.chefes[res.def]; mudaRancor(res.def,res.venceu?14+Math.round(T[i].p/4000):5); lembrar(res.def,res.venceu?(G.jog().tipo==='policia'?'A PM entrou em '+T[i].n:'Você tomou '+T[i].n+' de nós'):'Você tentou entrar em '+T[i].n); }
  if(res.def===J&&res.atac>=0&&S.chefes[res.atac]){ const C=S.chefes[res.atac]; if(res.venceu){ C.ganhou={i,dia:S.dia}; lembrar(res.atac,'Tomamos '+T[i].n+' de você'); } else { mudaRancor(res.atac,6); lembrar(res.atac,'Você segurou nosso ataque em '+T[i].n); } }
  if(res.venceu&&res.def>=0&&S.chefes[res.def]){ const C=S.chefes[res.def]; if(C.vivo&&C.qg===i){ if(res.atac===J) quedaChefe(res.def,'jog',i); else if(S.t[i].d!==res.def) mudarQG(res.def); } }
  if(res.atac===J) checarArco();
});
G.on('operacao',res=>{ const S=G.S; if(!S.chefes) return; const f=res.f;
  if(f===S.jog&&!res.venceu){ S.hist.opsSeg=(S.hist.opsSeg||0)+1; const pid=S.facs.findIndex(F=>F.tipo==='policia'); const C=S.chefes[pid];
    if(C&&C.vivo){ mudaRancor(pid,8); lembrar(pid,'Você segurou a operação em '+T[res.t].n);
      if(S.hist.opsSeg>=5&&!S.hist.exonerou){ S.hist.exonerou=true; C.vivo=false; C.caos=1; C.prox=pick(SUC_PM); C.quem='outro'; log('CAI O COMANDANTE: '+C.nome+' é exonerado depois de cinco operações fracassadas contra '+G.jog().nome+'.','queda',{img:'bope',manchete:true}); fone.enviar('bat','Parceiro, o coronel caiu. O novo vem do BOPE. Vai ser pior.',{}); } } }
  // a PM IA prende o chefe numa operação grande no QG
  if(res.venceu&&f>=0&&f!==S.jog&&S.chefes[f]&&S.chefes[f].vivo&&S.chefes[f].qg===res.t&&(res.bope||(res.uni&&res.uni.core))&&rnd()<(res.uni&&res.uni.core?.6:.35)){ quedaChefe(f,'pm',res.t); }
});
G.on('faccaoCaiu',d=>{ const S=G.S; const C=S.chefes&&S.chefes[d.f]; if(C&&C.vivo&&C.qg>=0&&S.t[C.qg].d===S.jog){ quedaChefe(d.f,'jog',C.qg); return; } if(C&&C.vivo){ C.vivo=false; S.hist.quedas.push({d:S.dia,f:d.f,nome:C.nome,quem:'outro',modo:'fugiu'}); } });
G.on('diplomacia',d=>{ const S=G.S; if(d.f!==S.jog) return; if(d.tipo==='guerra') mudaRancor(d.o,10); else if(d.aceito) mudaRancor(d.o,-12); if(d.presente) mudaRancor(d.o,-Math.round(d.presente/1500)); });
G.on('ofertaArrego',d=>{ const S=G.S; if(G.jog().tipo!=='policia') return; const C=S.chefes&&S.chefes[d.f]; if(!C) return; if(G.foneTem('arrego')) return;
  fone.enviar('f'+d.f,'Coronel, proposta: '+R$(d.v)+' por dia na conta de sempre e a PM não sobe nas áreas de '+S.facs[d.f].sigla+'.',{ops:['Aceitar o arrego','Recusar'],ac:'arrego',dd:{f:d.f,v:d.v},prazo:3}); });
G.on('arregoVenceu',d=>{ const J=G.jog(); if(J.tipo==='policia') return; fone.enviar('bat','O acerto do '+BAT[d.b].n+' venceu hoje. Renova por '+R$(G.custoArrego(J.id,d.b))+'? Senão a viatura vai subir.',{ops:['Renovar','Deixar vencer'],ac:'renovar',dd:{b:d.b},prazo:2}); });
// eventos aleatórios chegam pelo celular, do contato certo
const CT_EV={x9:'x9',desvio:'contato',baile:'braco',gerente:'braco',tv:'braco',politico:'ver',temporal:'braco',traira:'f3',midia_pol:'sec'};
G.foneEvento=function(p,ev){ const S=G.S; let c=CT_EV[ev.id]||'braco'; if(c==='f3'&&!(S.chefes[3]&&S.chefes[3].vivo&&S.facs[3].viva)) c='braco'; fone.enviar(c,p.txt,{ops:p.ops,ac:'evento',dd:{p},prazo:2}); return true; };
G.foneApoio=function(of){ const S=G.S; const P=S.facs[of.pagador], dono=S.t[of.alvo].d; const k=((S.corrup&&S.corrup.policia)||0)+1; const risco=Math.round(Math.min(.6,.06+.07*(k-1))*G.mod('risco',G.S.jog)*100);
  fone.enviar('f'+of.pagador,'Coronel, proposta séria: '+R$(of.preco)+' pra PM entrar antes em '+T[of.alvo].n+' ('+(dono<0?'independente':S.facs[dono].nome)+') e enfraquecer a contenção. Depois a gente sobe. O arrego semanal da área é '+R$(G.custoArrego(of.pagador,T[of.alvo].b))+'. Risco de Corregedoria: '+risco+'%.',{ops:['Aceitar '+R$(of.preco),'Recusar'],ac:'apoio',dd:{pagador:of.pagador,alvo:of.alvo,preco:of.preco},prazo:2}); return true; };
// informação comprada do X9 / denúncia: bônus contra aquela comunidade
G.addMod('ataque',(f,i)=>{ const S=G.S, h=S.hist; if(f===S.jog&&h&&h.intel&&h.intel.i===i&&S.dia<=h.intel.ate) return G.jog().tipo==='policia'?1.2:1.15; return 1; });
G.addMod('aviso',i=>{ const S=G.S; return S.hist&&S.hist.avisoAte>=S.dia&&S.t[i].d===S.jog?2:1; });
// X9 e denúncia de vez em quando
G.on('dia',()=>{ const S=G.S, J=G.jog(); if(!S.hist||S.dia<6||rnd()>.06) return; if(G.foneTem('x9')||G.foneTem('denuncia')) return;
  if(J.tipo==='policia'){ const L=S.t.map((t,i)=>i).filter(i=>S.t[i].d>=0&&!G.ehPolicia(S.t[i].d)&&S.t[i].sol>=6); if(!L.length) return; const i=pick(L); fone.enviar('inf','Denúncia anônima: tem paiol de fuzil escondido em '+T[i].n+'. Os caras trocam de turno de madrugada.',{ops:['Mandar a inteligência checar','Arquivar'],ac:'denuncia',dd:{i},prazo:2}); return; }
  const L=S.t.map((t,i)=>i).filter(i=>S.t[i].d!==J.id&&T[i].v.some(j=>S.t[j].d===J.id)); if(!L.length) return; const i=pick(L); const v=Math.round((1500+T[i].p*.15)/500)*500;
  fone.enviar('x9',G.vari(['Tenho a contenção de '+T[i].n+': quantos são e a hora da troca. '+R$(v)+'.','Um soldado de '+F_(i)+' me passa o horário da guarda em '+T[i].n+'. Informação por '+R$(v)+'.','Sei quem fica no portão de '+T[i].n+' e quando troca o turno. Fecha por '+R$(v)+'?','Tenho o número de homens e as posições em '+T[i].n+'. Informação quente: '+R$(v)+'.']),{ops:['Pagar '+R$(v),'Recusar'],ac:'x9',dd:{tipo:'rival',i,v},prazo:2}); });
})();
