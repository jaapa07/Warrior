// Os interiores: lugares que se entra por uma porta. Mesmo formato dos lugares de fora, com luz própria. Coordenadas na pintura (1344 x 756).
// interno: não segue o dia e a noite; escuro: quanto as luzes de dentro pesam (0 a 1); vazio: cor fora da pintura; pai: lugar onde fica a porta; quadro: até onde a câmera vai.
export const INTERIORES = {
  gruta: {
    nome: 'Gruta da Cachoeira', sub: 'Esconderijo dos goblins', nivel: [3, 6], musica: 'ruinas', ambiente: 'caverna', cor: '#5fd8cf', interno: 1, pai: 'vale',
    dia: [.94, .97, 1.04], escuro: .55, vazio: [.004, .004, .004], clima: { luzes: 1.5, corLuz: [[.35, .95, .95], [.5, .8, 1], [.4, 1, .8]] }, nuvem: 0, brilhoAgua: [.7, .95, 1],
    volta: [612, 700],
    inimigos: [
      { t: 'rato', x: 860, y: 560, n: 3, nv: 3 }, { t: 'goblin', x: 350, y: 440, n: 2, nv: 4, com: 'goblin_arq' }, { t: 'goblin', x: 640, y: 270, n: 3, nv: 4 },
      { t: 'goblin_arq', x: 990, y: 380, n: 2, nv: 5, com: 'goblin' }, { t: 'aranha', x: 990, y: 592, n: 1, nv: 5 }, { t: 'goblin', x: 1110, y: 280, n: 1, nv: 5 },
    ],
    baus: [{ id: 'gr1', x: 1165, y: 298, s: 'raro' }, { id: 'gr2', x: 700, y: 392, s: 'comum' }, { id: 'gr3', x: 312, y: 352, s: 'comum' }],
    ervas: [['erva', 520, 680], ['erva', 930, 628], ['minerio', 400, 280], ['minerio', 1040, 432], ['erva', 380, 535]], lascas: [],
  },
  arquivo: {
    nome: 'Arquivo Real', sub: 'A biblioteca embaixo de Valdoro', nivel: [4, 7], musica: 'cristais', ambiente: 'biblioteca', cor: '#d9a45c', seguro: 1, interno: 1, pai: 'cidade',
    dia: [.96, .94, .97], escuro: .42, vazio: [.052, .052, .06], clima: { luzes: .7, corLuz: [[1, .85, .55], [1, .92, .75]] }, nuvem: 0,
    volta: [452, 680],
    inimigos: [], baus: [{ id: 'aq1', x: 246, y: 262, s: 'comum' }, { id: 'aq2', x: 1240, y: 340, s: 'raro' }, { id: 'aq3', x: 985, y: 700, s: 'comum' }], ervas: [], lascas: [],
  },
  raizes: {
    nome: 'Raízes Fundas', sub: 'Debaixo da floresta de Lumevivo', nivel: [6, 9], musica: 'floresta', ambiente: 'caverna', cor: '#53e0c2', interno: 1, pai: 'floresta',
    dia: [.95, 1, 1], escuro: .5, vazio: [.02, .024, .02], clima: { luzes: 2.4, folhas: .18, corLuz: [[.35, .95, .85], [.55, 1, .6], [1, .85, .5]] }, nuvem: 0, brilhoAgua: [.45, .95, .95],
    volta: [668, 600],
    inimigos: [
      { t: 'cogumelo', x: 330, y: 585, n: 3, nv: 6 }, { t: 'aranha', x: 215, y: 400, n: 2, nv: 7 }, { t: 'fantasma', x: 860, y: 430, n: 2, nv: 7 },
      { t: 'aranha', x: 1080, y: 520, n: 2, nv: 8 }, { t: 'fantasma', x: 1140, y: 380, n: 2, nv: 8, com: 'cogumelo' }, { t: 'totem', x: 830, y: 178, n: 1, nv: 9, com: 'lobo' },
    ],
    baus: [{ id: 'ra1', x: 262, y: 322, s: 'raro' }, { id: 'ra2', x: 772, y: 178, s: 'raro' }, { id: 'ra3', x: 880, y: 620, s: 'comum' }],
    ervas: [['erva', 300, 630], ['erva', 540, 400], ['erva', 1085, 540], ['erva', 1195, 370], ['erva', 830, 510], ['erva', 170, 430]], lascas: [],
  },
  navio: {
    nome: 'Navio Naufragado', sub: 'O barco do Capitão Maré-Morta', nivel: [9, 12], musica: 'costa', ambiente: 'mar', cor: '#4fc3cf', interno: 1, pai: 'costa',
    dia: [.9, .95, .98], escuro: .3, vazio: [.05, .08, .09], clima: { luzes: 1.1, maresia: .35, corLuz: [[.4, .95, 1], [.6, 1, .9]] }, nuvem: 0, brilhoAgua: [.6, 1, 1],
    volta: [1240, 330],
    inimigos: [
      { t: 'caranguejo', x: 1180, y: 556, n: 2, nv: 9 }, { t: 'afogado', x: 640, y: 540, n: 2, nv: 10 }, { t: 'afogado', x: 220, y: 640, n: 2, nv: 11 }, { t: 'fantasma', x: 1040, y: 640, n: 2, nv: 11 }, { t: 'caranguejo', x: 980, y: 210, n: 1, nv: 11 },
    ],
    baus: [{ id: 'na1', x: 112, y: 694, s: 'raro' }, { id: 'na2', x: 900, y: 216, s: 'raro' }, { id: 'na3', x: 1236, y: 560, s: 'comum' }],
    ervas: [['perola', 560, 500], ['perola', 836, 545], ['perola', 1180, 430], ['osso', 260, 660]], lascas: [],
  },
  subsolo: {
    nome: 'Subsolo do Coliseu', sub: 'Onde os lutadores esperavam a vez', nivel: [11, 14], musica: 'ruinas', ambiente: 'sombrio', cor: '#d0a35a', interno: 1, pai: 'ruinas',
    dia: [.93, .91, .94], escuro: .5, vazio: [.004, .004, .004], clima: { brasas: .5, cinza: .5 }, nuvem: 0,
    volta: [470, 680],
    inimigos: [
      { t: 'esqueleto', x: 250, y: 452, n: 3, nv: 11 }, { t: 'esq_arq', x: 404, y: 330, n: 2, nv: 11, com: 'esqueleto' }, { t: 'escudo', x: 770, y: 420, n: 2, nv: 12 }, { t: 'laminas', x: 1040, y: 240, n: 2, nv: 13 }, { t: 'esqueleto', x: 1110, y: 520, n: 3, nv: 13 },
    ],
    baus: [{ id: 'su1', x: 480, y: 250, s: 'raro' }, { id: 'su2', x: 1196, y: 452, s: 'raro' }, { id: 'su3', x: 776, y: 660, s: 'comum' }],
    ervas: [['osso', 366, 400], ['osso', 690, 210], ['osso', 1108, 572]], lascas: [],
  },
  minas: {
    nome: 'Minas Profundas', sub: 'Debaixo da forja de Brasafunda', nivel: [14, 17], musica: 'vulcao', ambiente: 'forja', cor: '#ff9a4a', lava: 1, interno: 1, pai: 'vulcao',
    dia: [.98, .94, .94], escuro: .55, vazio: [.05, .043, .047], clima: { brasas: 1.8, cinza: 1.4 }, nuvem: 0, brilhoAgua: [1, .75, .4],
    volta: [196, 446],
    inimigos: [
      { t: 'drone', x: 446, y: 484, n: 2, nv: 14 }, { t: 'salamandra', x: 520, y: 620, n: 2, nv: 14 }, { t: 'magma', x: 940, y: 490, n: 2, nv: 15 }, { t: 'drone', x: 640, y: 160, n: 2, nv: 15 }, { t: 'bigorna', x: 1010, y: 550, n: 1, nv: 16, com: 'drone' },
    ],
    baus: [{ id: 'mi1', x: 760, y: 170, s: 'raro' }, { id: 'mi2', x: 1050, y: 586, s: 'raro' }, { id: 'mi3', x: 378, y: 604, s: 'comum' }],
    ervas: [['minerio', 240, 460], ['minerio', 470, 500], ['nucleo', 700, 650], ['minerio', 1020, 592], ['nucleo', 620, 190]], lascas: [],
  },
  salao: {
    nome: 'Salão do Rei de Gelo', sub: 'Onde o rei Hrimgar dorme', nivel: [17, 20], musica: 'gelo', ambiente: 'neve', cor: '#9ce2ff', interno: 1, pai: 'gelo',
    dia: [.95, 1, 1.05], escuro: .45, vazio: [.09, .14, .175], clima: { neve: 1.6, luzes: .8, corLuz: [[.6, .9, 1], [.8, .95, 1]] }, nuvem: 0,
    volta: [470, 545],
    inimigos: [
      { t: 'lobo_g', x: 770, y: 430, n: 3, nv: 17 }, { t: 'cristal', x: 200, y: 412, n: 3, nv: 18 }, { t: 'guardiao', x: 870, y: 330, n: 1, nv: 18, com: 'cristal' }, { t: 'yeti', x: 1050, y: 560, n: 1, nv: 19, com: 'lobo_g' },
    ],
    baus: [{ id: 'sa1', x: 200, y: 400, s: 'raro' }, { id: 'sa2', x: 1140, y: 420, s: 'raro' }, { id: 'sa3', x: 900, y: 690, s: 'comum' }],
    ervas: [['gelo', 450, 380], ['gelo', 1030, 560], ['gelo', 700, 620], ['pele', 1080, 640]], lascas: [],
  },
  trono: {
    nome: 'Sala do Trono', sub: 'No alto do castelo de Valdoro', nivel: [20, 24], musica: 'cidade', ambiente: 'castelo', cor: '#e6b34a', seguro: 1, interno: 1, pai: 'cidade',
    dia: [.9, .89, .93], escuro: .4, vazio: [.052, .052, .06], clima: { luzes: .9, corLuz: [[1, .9, .7], [1, .95, .85]] }, nuvem: 0,
    volta: [545, 690],
    inimigos: [], baus: [{ id: 'tr1', x: 180, y: 520, s: 'raro' }, { id: 'tr2', x: 1110, y: 700, s: 'raro' }], ervas: [], lascas: [],
  },
  // a vila do escuro: a pintura já é noite, então a hora do dia não muda nada aqui. Tem alfinete próprio no mapa do mundo (não é `pai` de gelo)
  breu: {
    nome: 'Breu', sub: 'A vila que não está no mapa', nivel: [23, 26], musica: 'cristais', ambiente: 'ruinas', cor: '#8fa8ff', seguro: 1, interno: 1, so: 'p8',
    dia: [1.34, 1.32, 1.3], escuro: .5, vazio: [.012, .014, .045], clima: { luzes: 1.6, corLuz: [[.35, .75, 1], [.45, .9, 1], [.6, .7, 1]] }, nuvem: 0, brilhoAgua: [.55, .7, 1],
    pedra: [292, 658], volta: [262, 700],
    inimigos: [], baus: [{ id: 'be1', x: 520, y: 166, s: 'raro' }, { id: 'be2', x: 1290, y: 560, s: 'raro' }, { id: 'be3', x: 272, y: 402, s: 'comum' }], ervas: [['erva', 430, 395], ['erva', 935, 225], ['erva', 1010, 731]], lascas: [],
  },
  ninho: {
    nome: 'O Ninho', sub: 'Onde a Mariposa-Mãe põe os ovos', nivel: [24, 26], musica: 'triste', ambiente: 'caverna', cor: '#ffd9a0', interno: 1, pai: 'breu',
    dia: [.7, .7, .78], escuro: .3, vazio: [.012, .014, .02], clima: { luzes: 1.2, cinza: .5, corLuz: [[1, .85, .5], [.8, .8, 1]] }, nuvem: 0,
    volta: [680, 700], inimigos: [], baus: [{ id: 'ni1', x: 262, y: 512, s: 'raro' }], ervas: [], lascas: [],
  },
};

// portas: ponto do lado de fora (z, x, y) e onde o grupo aparece do lado de dentro (px, py); volta é a saída, lá dentro. cond é o nome de uma tranca de historia.js.
export const PORTAS = [
  { z: 'vale', x: 922, y: 266, para: 'gruta', cond: 'gruta', oculta: 1, px: 612, py: 692, rotulo: 'Entrar atrás da cachoeira', volta: { x: 604, y: 716, rotulo: 'Sair da gruta' } },
  { z: 'cidade', x: 354, y: 234, para: 'arquivo', cond: 'arquivo', px: 455, py: 672, rotulo: 'Descer ao Arquivo Real', volta: { x: 396, y: 736, rotulo: 'Subir para Valdoro' } },
  { z: 'cidade', x: 372, y: 84, para: 'trono', cond: 'trono', px: 548, py: 684, rotulo: 'Entrar na Sala do Trono', volta: { x: 530, y: 728, rotulo: 'Sair do castelo' } },
  { z: 'floresta', x: 512, y: 362, para: 'raizes', cond: 'oco', px: 676, py: 590, rotulo: 'Descer pelas raízes', volta: { x: 654, y: 610, rotulo: 'Voltar pelo tronco oco' } },
  { z: 'costa', x: 1092, y: 188, para: 'navio', px: 1235, py: 335, rotulo: 'Entrar na caverna do naufrágio', volta: { x: 1285, y: 312, rotulo: 'Sair para a praia' } },
  { z: 'ruinas', x: 452, y: 652, para: 'subsolo', px: 480, py: 668, rotulo: 'Descer ao subsolo', volta: { x: 420, y: 735, rotulo: 'Subir para as ruínas' } },
  { z: 'vulcao', x: 1318, y: 606, para: 'minas', px: 196, py: 446, rotulo: 'Seguir os trilhos da mina', volta: { x: 140, y: 398, rotulo: 'Voltar para a forja' } },
  { z: 'gelo', x: 858, y: 222, para: 'salao', cond: 'salao', px: 470, py: 545, rotulo: 'Entrar no salão do rei', volta: { x: 424, y: 704, rotulo: 'Sair do salão' } },
  { z: 'gelo', x: 105, y: 52, para: 'breu', cond: 'breu', oculta: 1, px: 262, py: 700, rotulo: 'Entrar em Breu', volta: { x: 200, y: 738, rotulo: 'Sair de Breu' } },
  { z: 'breu', x: 1066, y: 740, para: 'ninho', cond: 'ninho', oculta: 1, px: 680, py: 690, rotulo: 'Descer ao ninho', volta: { x: 676, y: 742, rotulo: 'Subir para Breu' } },
];
// portas vistas de um lugar, nos dois sentidos
export const portasDe = z => PORTAS.flatMap(p => p.z === z ? [{ x: p.x, y: p.y, para: p.para, px: p.px, py: p.py, rotulo: p.rotulo, cond: p.cond, oculta: p.oculta }] : p.para === z ? [{ ...p.volta, para: p.z, px: p.x, py: p.y, sai: 1 }] : []);
