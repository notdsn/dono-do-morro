/* Dono do Morro v7 - textos variados. Bancos de frases com variáveis e memória anti-repetição. */
(function(){
const G=window.G;
const P={};
G.POOL=P;
let rr=()=>Math.random();
G.rndTxt=f=>{ rr=f; };
function memo(k){ const S=G.S; if(!S) return []; S.vh=S.vh||{}; return S.vh[k]=S.vh[k]||[]; }
// escolhe um índice que não saiu nas últimas vezes
function escolher(k,n){ const h=memo(k); const jan=Math.min(h.length,Math.max(0,Math.min(5,n-1)));
  const ban=new Set(h.slice(h.length-jan)); const L=[]; for(let i=0;i<n;i++) if(!ban.has(i)) L.push(i);
  const i=L.length?L[Math.floor((G._x&&G._x.rnd?G._x.rnd():rr())*L.length)]:0; h.push(i); if(h.length>12) h.splice(0,h.length-12); return i; }
const preenche=(t,v)=>t.replace(/\{(\w+)\}/g,(m,k)=>v&&v[k]!=null?v[k]:'');
G.frase=function(k,v){ const L=P[k]; if(!L||!L.length) return ''; return preenche(L[escolher(k,L.length)],v); };
// variante para listas avulsas de texto (a chave vem do começo da primeira frase)
G.vari=function(arr){ if(!arr||arr.length<2||typeof arr[0]!=='string') return arr[Math.floor(rr()*arr.length)]; const k='v:'+arr.length+arr[0].slice(0,20); return arr[escolher(k,arr.length)]; };

P['inv.ok']=[
 '{a} tomou {t} (antes: {d}). Mortos: {ma} x {md}.',
 '{t} mudou de mãos: {a} entrou e {d} perdeu a boca. Baixas: {ma} de um lado e {md} do outro.',
 '{a} subiu em {t} de madrugada e ficou com a área que era de {d}. Mortos: {ma} x {md}.',
 'Tiroteio em {t} terminou com {a} no comando. {d} recuou. Saldo: {ma} e {md} mortos.',
 'Moradores de {t} acordaram com outra bandeira: {a} assumiu a boca. {d} perdeu {md}; {a} perdeu {ma}.',
 '{a} avançou sobre {t} e a resistência de {d} não segurou. Mortos: {ma} x {md}.',
 'Boca nova para {a}: {t} caiu depois de uma noite de tiros. {d} deixou {md} mortos pelo caminho.',
 '{d} abandonou {t} sob pressão de {a}. Foram {ma} mortos de quem atacou e {md} de quem defendeu.',
 'A guerra em {t} acabou rápido: {a} dominou o morro e {d} saiu. Mortos: {ma} x {md}.',
 'Comércio fechado e tiro até de manhã. {t} agora responde a {a}, e não mais a {d}.'
];
P['inv.falha']=[
 '{a} tentou invadir {t} e voltou. Quem segurou: {d}. Mortos: {ma} x {md}.',
 '{d} segurou {t}. {a} recuou depois do tiroteio ({ma} x {md} mortos).',
 'A invasão de {a} em {t} falhou. {d} manteve a posição. Baixas: {ma} x {md}.',
 '{t} amanheceu sob o mesmo comando: {d} rechaçou {a}. Mortos: {ma} x {md}.',
 '{a} bateu de frente com {d} em {t} e não passou. {ma} mortos de um lado, {md} do outro.',
 'Ataque frustrado em {t}: {d} resistiu e {a} voltou pra base.',
 'Tiroteio em {t}: {a} não conseguiu entrar e perdeu {ma}. {d} perdeu {md}.'
];
P['mov']=[
 'Movimento na cidade: {n} {cs} de mãos hoje. Quem mais ganhou: {gan}. Quem mais perdeu: {per}.',
 'Dia agitado longe de você: {tot} confrontos, {n} com troca de dono. Ganhou terreno: {gan}. Perdeu: {per}.',
 'Os mapas mudaram em {n} lugares hoje. {gan} avançou; {per} recuou.',
 'Disputa pela cidade: {tot} invasões, {n} bem-sucedidas. Saldo do dia: {gan} em alta, {per} em baixa.',
 'Notícia de última hora: {n} comunidades trocaram de comando. Em alta: {gan}. Em baixa: {per}.'
];
P['presos']=['{q} dos seus {s} da cadeia e voltaram pra tropa.','Voltaram da cadeia {q} dos seus. Estão de volta à tropa.','A cadeia soltou {q} dos seus. Já se apresentaram.','{q} presos seus cumpriram o tempo e retomaram o posto.'];
P['x9.limpa']=['{n} mandou eliminar {q} dos próprios soldados em {t}, acusados de X9.','Em {t}, {n} mandou sumir com {q} dos seus, suspeitos de passar informação.','{q} homens de {n} em {t} foram eliminados por suspeita de X9.','Paranoia em {t}: {n} acabou com {q} dos próprios soldados.'];
P['calmo']=['Dia calmo.','Sem novidade nas ruas hoje.','Nada de grave aconteceu hoje.','Dia tranquilo na área.','As ruas ficaram quietas.','Sem tiro e sem batalhão hoje.'];
P['resumo.abre']=[
 '{n} comunidades sob seu comando.',
 'O dia fechou com {n} bocas funcionando.',
 'As {n} comunidades seguiram em movimento.'
];

/* ---------------- eventos: texto do pedido e resposta ---------------- */
P['ev.x9']=[
 'Os crias desconfiam que tem alguém em {t} passando informação pro batalhão.',
 'Apareceu viatura parada na entrada de {t} sempre na hora errada. Tem gente avisando a polícia.',
 'Um vapor de {t} foi visto conversando com policial à paisana. A rapaziada quer resolver.',
 'Chegou o recado: tem X9 na área de {t}, e os soldados estão desconfiados uns dos outros.'
];
P['ev.x9.a']=['O X9 foi descoberto e sumiu da área.','Descobriram o X9: era alguém de dentro e ele já deixou {t}.','Depois de umas conversas, o X9 de {t} foi identificado e afastado.'];
P['ev.x9.b']=['A informação chegou no batalhão. {t} está mais quente.','O X9 seguiu falando e o batalhão ficou de olho em {t}.','Ninguém fez nada e a polícia passou a rondar {t}.'];
P['ev.desvio']=[
 'Um contato oferece 3 fuzis AK-47 desviados de um quartel por R$ 36.000, bem abaixo do preço.',
 'Um militar de folga oferece 3 AK-47 pelo preço de R$ 36.000. Diz que o lote some da contagem do quartel.',
 'Apareceu uma oferta de 3 fuzis AK-47 de procedência duvidosa: R$ 36.000, pagamento à vista.'
];
P['ev.baile']=[
 'O pessoal quer fazer um baile em {t}. Dá movimento, mas chama atenção.',
 'A rapaziada de {t} pede um baile no fim de semana. Vende mais, mas a polícia repara.',
 'Os DJs da região querem montar o paredão em {t}. Movimento garantido e barulho também.',
 'Chegou o pedido: baile funk em {t} no sábado. A comunidade quer, o batalhão não vai gostar.'
];
P['ev.baile.a']=['O baile lotou {t}. Venda dobrada amanhã e a comunidade gostou.','Casa cheia em {t}: o baile vendeu bem e o morro aprovou.','O paredão de {t} varou a madrugada e a boca faturou.'];
P['ev.gerente']=[
 'O contador achou furo nas contas da boca de {t}. O gerente está desviando.',
 'As contas de {t} não fecham. Tudo indica que o gerente está mexendo no caixa.',
 'Um vapor de {t} avisa que o gerente anda escondendo parte da venda.'
];
P['ev.tv']=[
 'Uma equipe de reportagem quer gravar em {t}.',
 'Uma emissora pede para entrar em {t} e mostrar a rotina da comunidade.',
 'Um repórter e um cinegrafista estão na entrada de {t} pedindo licença para gravar.',
 'Uma produtora de documentário quer filmar a comunidade de {t}.'
];
P['ev.politico']=[
 'Um candidato a vereador oferece R$ 15.000 pra fazer campanha só ele nas suas comunidades.',
 'Um assessor de campanha oferece R$ 15.000 pela exclusividade do santinho nas suas áreas.',
 'Um deputado manda recado: R$ 15.000 e ele é o único candidato com acesso às suas comunidades.'
];
P['ev.temporal']=[
 'O temporal derrubou barracos em {t}. Famílias estão sem casa.',
 'A chuva forte deixou {t} alagada e várias famílias desabrigadas.',
 'Um deslizamento atingiu casas em {t}. A associação de moradores pede ajuda.',
 'A enchente de ontem destruiu móveis e colchões em {t}. Os moradores esperam uma resposta.'
];
P['ev.traira']=[
 'Um miliciano propõe comprar a boca de {t} por R$ {v}.',
 'Chegou oferta da Liga pela boca de {t}: R$ {v}, sem tiro.',
 'Emissário da milícia aparece com proposta de R$ {v} por {t}.'
];
// eventos novos
P['ev.feira']=[
 'Os comerciantes de {t} querem pagar a taxa de segurança do mês adiantada, em troca de proteção na feira.',
 'A associação de lojistas de {t} oferece pagamento adiantado pela segurança da rua do comércio.',
 'Donos de mercadinho de {t} chegam com um envelope: querem fechar o ano pagando agora.'
];
P['ev.carga']=[
 'Um caminhão de carga ficou parado na entrada de {t}. O motorista aceita acertar pra seguir viagem.',
 'Uma transportadora precisa passar por {t} fora do horário e oferece um acerto.',
 'Um motorista de carreta pede passagem por {t} e propõe pagar o pedágio da comunidade.'
];
P['ev.festa']=[
 'A quadra de {t} faz festa de aniversário e a associação pede ajuda para a comida e a música.',
 'A escola de samba da região pede um patrocínio para o ensaio na quadra de {t}.',
 'Moradores de {t} organizam um dia de rua e procuram quem banque a estrutura.'
];
P['ev.lavagem']=[
 'O dono de uma rede de lojas oferece lavar dinheiro pela boca de {t}, ficando com uma parte.',
 'Um comerciante de {t} propõe passar dinheiro pelo caixa da loja dele. Ele fica com uma comissão.',
 'Um empresário local quer usar a boca de {t} para limpar uma grana grossa.'
];
P['ev.obra']=[
 'A prefeitura abriu uma obra de saneamento em {t} e a empreiteira quer acertar a passagem das máquinas.',
 'Uma obra de contenção começa em {t}. A empreiteira procura quem manda para liberar o canteiro.',
 'Engenheiros da prefeitura querem entrar em {t} para fazer a rede de esgoto. Falta combinar com você.'
];
P['ev.gas']=[
 'Faltou botijão na região e um revendedor propõe dividir a revenda de gás em {t}.',
 'O preço do gás disparou e um distribuidor quer uma parceria na revenda de {t}.',
 'Um distribuidor de gás procura você: quer abastecer {t} com exclusividade e dividir o lucro.'
];
P['ev.briga']=[
 'Dois vapores de {t} brigaram por ponto de venda e um deles se machucou.',
 'Houve discussão feia entre vapores em {t}, por causa de freguês. A venda atrasou.',
 'Uma briga interna em {t} deixou dois vapores de molho e a boca desorganizada.'
];
P['ev.jogo']=[
 'Um bicheiro quer abrir um ponto de jogo em {t} e oferece um adiantamento.',
 'Um contraventor propõe instalar máquinas de jogo em {t}. Paga entrada na hora.'
];

/* ---------------- dicas de dinheiro ---------------- */
P['dica.neg']=[
 'Você está gastando mais do que ganha. Veja onde cortar.',
 'O caixa está no vermelho. Antes de comprar qualquer coisa, equilibre a folha.',
 'Saldo negativo: segure as contratações e invista no que dá retorno.'
];

/* migração de saves antigos */
G.on('normalizar',S=>{ S.t.forEach(t=>{ if(!t.rk){ t.rk={}; t.rkd=t.d; } }); if(S.autoVap==null) S.autoVap=true; if(!S.vh) S.vh={}; if(!S.evHist) S.evHist=[]; if(!S.livro) S.livro={hoje:{},fim:(S.facs[S.jog]||{}).caixa||0,ult:null,hist:[]}; });
})();
