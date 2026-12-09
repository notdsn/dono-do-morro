/* Dono do Morro v2 - dados fixos: armas, equipe, facções (fictícias), patentes. */
(function(){
const D={};
// poder por arma (por soldado). Preços em R$ inspirados no mercado do jogo de referência.
D.ARMAS=[
 {id:'pistola380',nome:'Taurus PT .380',tipo:'Pistola',preco:1100,poder:2,img:'img/armas/pistola380.webp'},
 {id:'glock',nome:'Glock G19 9mm',tipo:'Pistola',preco:6500,poder:3.2,img:'img/armas/glock.webp'},
 {id:'doze',nome:'Escopeta calibre 12',tipo:'Espingarda',preco:4000,poder:3.6,img:'img/armas/doze.webp'},
 {id:'sub',nome:'Submetralhadora 9mm',tipo:'Submetralhadora',preco:9000,poder:4.5,img:'img/armas/sub.webp'},
 {id:'ar15',nome:'Fuzil AR-15 5,56',tipo:'Fuzil',preco:16000,poder:6,img:'img/armas/ar15.webp'},
 {id:'ak47',nome:'Fuzil AK-47 7,62',tipo:'Fuzil',preco:18000,poder:6.5,img:'img/armas/ak47.webp'},
 {id:'fal',nome:'ParaFAL 7,62',tipo:'Fuzil',preco:24000,poder:7.2,img:'img/armas/fal.webp'},
 {id:'ponto50',nome:'Fuzil .50',tipo:'Antimaterial',preco:65000,poder:12,img:'img/armas/ponto50.webp'}
];
D.ARMAS_POL=[
 {id:'p40',nome:'Pistola .40 da corporação',tipo:'Pistola',preco:2400,poder:3,img:'img/armas/glock.webp'},
 {id:'doze',nome:'Escopeta calibre 12',tipo:'Espingarda',preco:4000,poder:3.6,img:'img/armas/doze.webp'},
 {id:'ia2',nome:'Fuzil IA2 5,56',tipo:'Fuzil',preco:8500,poder:6,img:'img/armas/ar15.webp'},
 {id:'fal',nome:'ParaFAL 7,62',tipo:'Fuzil',preco:11000,poder:7.2,img:'img/armas/fal.webp'},
 {id:'ponto50',nome:'Fuzil .50 (sniper)',tipo:'Antimaterial',preco:65000,poder:12,img:'img/armas/ponto50.webp'}
];
D.EQUIP=[
 {id:'granada',nome:'Granada de mão',desc:'Gasta 1 por invasão a cada 5 soldados. +25% de força no ataque.',preco:1500,img:'img/armas/granada.webp'},
 {id:'colete',nome:'Colete balístico',desc:'Cada colete reduz a chance de morte do soldado que o usa.',preco:3000,img:'img/armas/colete.webp'},
 {id:'radio',nome:'Rádio comunicador',desc:'Olheiro com rádio avisa a operação a tempo.',preco:600,img:'img/armas/radio.webp'},
 {id:'drone',nome:'Drone',desc:'Mostra o número exato de soldados do inimigo e dá +10% no ataque.',preco:8000,img:'img/armas/drone.webp'},
 {id:'blindado',nome:'Picape blindada',desc:'+15% de força nas invasões. Cada uma cobre até 3 invasões por dia.',preco:90000,img:'img/obj/blindado.webp',so:'crime'},
 {id:'caveirao',nome:'Blindado (caveirão)',desc:'+25% de força nas operações.',preco:120000,img:'img/obj/caveirao.webp',so:'policia'},
 {id:'helicoptero',nome:'Helicóptero',desc:'+35% de força nas operações e vigia o morro do alto.',preco:420000,img:'img/obj/helicoptero.webp',so:'policia'}
];
// equipe por comunidade; salário por dia (R$)
D.EQUIPE={
 gerente:{nome:'Gerente',sal:60,desc:'Cuida da boca: +20% nas vendas e menos bagunça.'},
 vapor:{nome:'Vapor',sal:18,desc:'Vende na boca. Cada um rende conforme a região.'},
 cobrador:{nome:'Cobrador',sal:25,desc:'Cobra taxa de segurança, gás, gatonet e transporte.'},
 soldado:{nome:'Soldado',sal:22,desc:'Defende e invade. Usa as armas do arsenal.'},
 olheiro:{nome:'Olheiro',sal:14,desc:'Fica de olho. Com rádio, avisa operação a tempo.'},
 pm:{nome:'Policial',sal:0,desc:'Efetivo da PM. Salário pago pelo Estado.'}
};
D.CONTRATO={soldado:320,vapor:0,cobrador:0,olheiro:0,gerente:1500,pm:0};
D.CENTRAL={
 contador:{nome:'Contador',sal:60,desc:'Corta 10% da folha de pagamento e lava o dinheiro.'},
 advogado:{nome:'Advogado',sal:120,desc:'Tira os presos da cadeia na metade do tempo.'},
 braco:{nome:'Braço direito',sal:90,desc:'+10% de força na defesa de todas as comunidades.'}
};
// negócios de fachada: empresas legais (ou quase) da comunidade. Rendem por morador, todo dia, e ajudam a esfriar a área.
// Perdem-se se a área trocar de dono. Preço sobe com o tamanho da comunidade (G.custoRacket).
D.RACKET={
 gas:{nome:'Depósito de gás',custo:3500,taxa:.035,pop:1500,desc:'Revenda de botijão na área. Retorno lento e seguro.'},
 lavajato:{nome:'Lava-jato',custo:4500,taxa:.04,pop:2000,desc:'Lava-jato na entrada do morro. Boa fachada para lavar dinheiro.'},
 gatonet:{nome:'Gatonet',custo:5000,taxa:.05,pop:2500,desc:'Internet e TV a cabo clandestinas, cobradas por morador.'},
 adega:{nome:'Adega',custo:6000,taxa:.05,pop:3000,desc:'Bar e adega com música ao vivo. Movimenta o comércio local.'},
 van:{nome:'Vans e kombis',custo:7000,taxa:.065,pop:3500,desc:'Transporte alternativo da comunidade até o metrô.'},
 seguranca:{nome:'Taxa de segurança do comércio',custo:4500,taxa:.05,pop:2500,so:'milicia',desc:'Mensalidade dos comerciantes pela proteção. Exclusivo da milícia.'},
 lotes:{nome:'Venda de lotes',custo:9000,taxa:.07,pop:4000,so:'milicia',desc:'Loteamento e venda de terrenos na encosta. Exclusivo da milícia.'}
};
D.RACKET_ORDEM=['gas','lavajato','gatonet','adega','van','seguranca','lotes'];
D.BOCA=[ {nv:1,slots:3,custo:0},{nv:2,slots:6,custo:2500},{nv:3,slots:10,custo:7000},{nv:4,slots:15,custo:16000},{nv:5,slots:22,custo:36000} ];
D.FAC=[
 {id:0,sigla:'CR',nome:'Comando Rubro',tipo:'trafico',cor:'#d32f2f',chefe:'Mão de Ferro',foto:1,caixa:90000,
  sementes:['Morro do Alemão','Nova Brasília (Complexo do Alemão)','Jacarezinho','Chapadão','Cantagalo e Pavão-Pavãozinho','Complexo da Penha (Vila Cruzeiro)','Mangueira','Morro do Estado','Vidigal'],alvo:44},
 {id:1,sigla:'TE',nome:'Terceiro Elo',tipo:'trafico',cor:'#f2b632',chefe:'Coroa',foto:5,caixa:70000,
  sementes:['Parque União','Morro do Dendê','Vigário Geral e Parada de Lucas','Serrinha','Morro do Castro','Cidade Alta'],alvo:30},
 {id:2,sigla:'ADS',nome:'Amigos da Serra',tipo:'trafico',cor:'#3d7be0',chefe:'Professor',foto:2,caixa:60000,
  sementes:['Rocinha','Morro do Juramento','São Carlos'],alvo:14},
 {id:3,sigla:'LIGA',nome:'A Liga',tipo:'milicia',cor:'#3f9a52',chefe:'Capitão Breno',foto:15,caixa:110000,
  sementes:['Rio das Pedras','Muzema','Fazenda Coqueiro','Três Pontes','Tijuquinha','Favela do Lixão','Vila Kennedy'],alvo:36},
 {id:4,sigla:'PMERJ',nome:'Polícia Militar',tipo:'policia',cor:'#9aa7b8',chefe:'Coronel Araújo',foto:6,caixa:150000,
  sementes:['Morro Santa Marta','Babilônia e Chapéu Mangueira','Borel','Providência'],alvo:6}
];
D.NOMES_JOGADOR=['Tropa do Morro','Bonde do Vale','Família da Pedra','Comando da Laje','Os Crias'];
D.CHEFES_NOMES=['Bigode','Menor','Dona Neide','Sombra','Barba','Doutor','Pitbull','Tanque','Patroa','Navalha'];
D.PATENTES=[
 {min:0,nome:'Dono de boca'},{min:.008,nome:'Dono de morro'},{min:.03,nome:'Frente de complexo'},
 {min:.08,nome:'Cabeça da facção'},{min:.16,nome:'Chefe do Comando'},{min:.30,nome:'Rei do Rio'}
];
D.PATENTES_POL=[
 {min:0,nome:'Major'},{min:.02,nome:'Tenente-coronel'},{min:.06,nome:'Coronel'},{min:.14,nome:'Comandante de Área'},{min:.30,nome:'Secretário de Segurança'}
];
D.VITORIA=.33;
window.DADOS=D;
})();
