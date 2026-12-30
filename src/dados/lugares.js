// Os oito lugares: clima, música, moradores, baús, runas e quem anda por lá. Coordenadas na pintura (1344 x 756).
import { INTERIORES, PORTAS } from './interiores.js';
import { BANDOSB } from './bichos.js';
// fecha: o que é baixo e parece chão (canteiros) [x0, y0, x1, y1]
// anda: escadas e patamares que a medição do chão deixou de fora, pelo contorno [x, y, x, y, …]
// abre: trechos de ponte e estrada que a medição do chão fechou sem motivo [x0, y0, x1, y1, meia largura]
export const LUGARES = {
  vale: {
    nome: 'Vale do Trigo', sub: 'Onde a estrada começa', nivel: [1, 5], musica: 'vale', ambiente: 'campo', cor: '#d8b45a',
    noite: [.36, .43, .72], dia: [1.02, 1, .96], clima: { folhas: .5, vagalumes: 1.4 }, nuvem: .2, brilhoAgua: [.85, .98, 1],
    pedra: [594, 385], volta: [600, 650], abre: [[1176, 505, 1224, 513, 8]],
    lago: [[618, 288, 633, 313, 651, 314, 665, 328, 671, 341, 700, 345, 712, 338, 735, 329, 730, 302, 706, 284, 672, 270, 650, 268, 632, 274]],   // a beira do poço da cachoeira
    inimigos: [
      { t: 'goblin', x: 390, y: 235, n: 2, nv: 1 }, { t: 'goblin', x: 250, y: 215, n: 2, nv: 2, com: 'goblin_arq' }, { t: 'javali', x: 260, y: 560, n: 1, nv: 2 }, { t: 'javali', x: 470, y: 470, n: 1, nv: 2 },
      { t: 'lobo_c', x: 1190, y: 420, n: 3, nv: 4 }, { t: 'goblin_arq', x: 1080, y: 200, n: 2, nv: 4, com: 'goblin' }, { t: 'lobo_c', x: 1230, y: 60, n: 2, nv: 5 }, ...BANDOSB,
    ],
    baus: [{ id: 'v1', x: 790, y: 40, s: 'comum' }, { id: 'v2', x: 1310, y: 470, s: 'raro' }, { id: 'v3', x: 30, y: 215, s: 'comum' }, { id: 'v4', x: 1000, y: 135, s: 'comum' }],
    ervas: [['erva', 320, 255], ['erva', 480, 300], ['erva', 1160, 340], ['erva', 90, 555], ['erva', 560, 120], ['erva', 1090, 640]],
    lascas: [[30, 600], [880, 25], [1320, 250], [440, 40], [1040, 700]],
  },
  cidade: {
    nome: 'Valdoro', sub: 'Cidade do leão dourado', nivel: [2, 6], musica: 'cidade', ambiente: 'cidade', cor: '#e6b34a', seguro: 1,
    noite: [.36, .4, .68], dia: [1.02, 1, .97], clima: { folhas: .15 }, nuvem: .14,
    pedra: [980, 470], volta: [860, 620], fecha: [[643, 428, 684, 490], [927, 428, 969, 490], [750, 523, 865, 545], [746, 372, 866, 404]],
    decor: [[664, 384], [966, 394], [962, 572], [660, 574]].map(([x, y], i) => ({ q: 'lanterna', x, y, tam: 1.75, alt: .69, luz: S => S.sinais['lampiao' + i] ? 'ouro' : S.sinais.azul || S.sinais.sopro ? 'azul' : null })), frio: S => S.sinais.azul && (i => !S.sinais['tocha' + i]),
    inimigos: [], baus: [{ id: 'c1', x: 480, y: 60, s: 'comum' }, { id: 'c2', x: 1310, y: 690, s: 'comum' }, { id: 'c3', x: 30, y: 595, s: 'raro' }],
    ervas: [], lascas: [[300, 150], [1130, 340], [660, 190], [590, 675], [330, 745]],
  },
  floresta: {
    nome: 'Lumevivo', sub: 'Aqui, quem morre vira árvore', nivel: [5, 9], musica: 'floresta', ambiente: 'floresta', cor: '#4ed8c0',
    noite: [.3, .42, .62], dia: [.95, 1, 1.02], clima: { luzes: 2.2, folhas: .35, corLuz: [[.35, .9, 1], [.45, 1, .7], [.3, .75, 1]] }, nuvem: .2, brilhoAgua: [.5, .95, 1],
    pedra: [520, 470], volta: [560, 560], abre: [[1154, 480, 1214, 470, 8], [903, 618, 903, 646, 8]],
    lago: [[626, 566, 642, 552, 668, 547, 700, 549, 730, 560, 752, 580, 752, 606, 738, 628, 716, 640, 690, 646, 664, 648, 642, 640, 628, 628, 624, 606, 624, 586], [868, 492, 884, 502, 902, 513, 924, 524, 944, 533, 962, 542, 976, 530, 996, 520, 1000, 500, 985, 484, 955, 474, 920, 470, 890, 476]],
    // as árvores dos mortos: com o nome na casca ou raspadas
    fecha: [[470, 536, 494, 546], [608, 680, 632, 690], [224, 328, 248, 338], [1146, 606, 1170, 616], [1110, 512, 1134, 522]],
    decor: [[482, 546, 0], [620, 690, 0], [236, 338, S => S.sinais.casca || S.feitas.includes('f1')], [1158, 616, S => !S.miss.fl3 || S.sinais.zulmira], [1122, 522, S => S.sinais.casca || S.feitas.includes('f1')]].flatMap(([x, y, tem]) => [{ q: 'arvore', x, y, tam: 1.5, se: S => !tem || !!tem(S) }, { q: 'arvore2', x, y, tam: 1.5, se: S => !!tem && !tem(S) }]),
    inimigos: [
      { t: 'cogumelo', x: 330, y: 500, n: 3, nv: 5 }, { t: 'lobo', x: 560, y: 690, n: 3, nv: 6 }, { t: 'aranha', x: 720, y: 330, n: 2, nv: 6 }, { t: 'fantasma', x: 940, y: 300, n: 2, nv: 7 },
      { t: 'aranha', x: 1140, y: 570, n: 2, nv: 8 }, { t: 'totem', x: 1180, y: 380, n: 1, nv: 8, com: 'lobo' }, { t: 'cogumelo', x: 60, y: 560, n: 2, nv: 7 }, { t: 'fantasma', x: 1250, y: 710, n: 2, nv: 8 },
    ],
    baus: [{ id: 'f1', x: 1230, y: 365, s: 'raro' }, { id: 'f2', x: 30, y: 400, s: 'comum' }, { id: 'f3', x: 910, y: 300, s: 'comum' }, { id: 'f4', x: 1330, y: 730, s: 'raro' }],
    ervas: [['erva', 300, 640], ['erva', 700, 480], ['erva', 1100, 560], ['erva', 170, 375], ['erva', 830, 720]],
    lascas: [[60, 445], [690, 225], [1050, 280], [870, 735], [1215, 640]],
  },
  costa: {
    nome: 'Costa do Farol', sub: 'Vila de pescadores', nivel: [8, 11], musica: 'costa', ambiente: 'mar', cor: '#5cc4e0',
    noite: [.33, .43, .74], dia: [1.02, 1.01, .98], clima: { maresia: .6, folhas: .12 }, nuvem: .2, brilhoAgua: [.9, 1, 1], fundo: [.16, .36, .48],
    pedra: [1010, 460], volta: [960, 580],
    anda: [[650, 222, 677, 203, 702, 203, 703, 227, 717, 240, 757, 242, 773, 248, 787, 263, 760, 252, 730, 252, 683, 243, 657, 233], [767, 250, 807, 287, 833, 280, 787, 230], [763, 243, 785, 242, 793, 233, 777, 220], [793, 203, 833, 203, 847, 230, 787, 230],   // a escada e o patamar do farol
      [385, 488, 400, 474, 430, 474, 450, 466, 470, 463, 500, 460, 520, 450, 540, 444, 548, 434, 570, 424, 590, 410, 606, 402, 625, 392, 640, 390, 640, 410, 600, 424, 560, 444, 520, 462, 480, 480, 440, 496, 404, 510]],   // a areia molhada
    raso: [[396, 462, 440, 440, 480, 418, 520, 398, 552, 384, 580, 376, 600, 380, 612, 388, 604, 402, 590, 412, 570, 426, 548, 436, 540, 446, 520, 452, 500, 462, 470, 465, 450, 468, 430, 476, 400, 476]],   // a beira do mar, com água pela canela
     abre: [[1178, 428, 1204, 414, 8], [1182, 431, 1224, 419, 10]],
    inimigos: [
      { t: 'caranguejo', x: 520, y: 480, n: 2, nv: 8 }, { t: 'caranguejo', x: 640, y: 430, n: 1, nv: 9 }, { t: 'afogado', x: 330, y: 370, n: 2, nv: 9 }, { t: 'afogado', x: 250, y: 575, n: 2, nv: 9 },
      { t: 'caranguejo', x: 1080, y: 215, n: 2, nv: 10 }, { t: 'afogado', x: 860, y: 285, n: 2, nv: 10 }, { t: 'lobo_c', x: 1280, y: 260, n: 3, nv: 9 },
    ],
    baus: [{ id: 'k1', x: 1140, y: 190, s: 'raro' }, { id: 'k2', x: 225, y: 335, s: 'comum' }, { id: 'k3', x: 1290, y: 60, s: 'raro' }, { id: 'k4', x: 660, y: 730, s: 'comum' }],
    ervas: [['erva', 1230, 280], ['erva', 1310, 170], ['perola', 600, 415], ['perola', 410, 540], ['perola', 1000, 265]],
    lascas: [[420, 395], [690, 210], [1335, 20], [60, 530], [1190, 740]],
  },
  ruinas: {
    nome: 'Ruínas de Eldrath', sub: 'O coliseu dos gladiadores mortos', nivel: [10, 13], musica: 'ruinas', ambiente: 'sombrio', cor: '#c9b27a',
    noite: [.34, .4, .66], dia: [1.02, 1, .95], clima: { folhas: .7, vagalumes: .8 }, nuvem: .22, brilhoAgua: [.85, .95, 1],
    pedra: [590, 565], volta: [470, 540],
    anda: [[420, 637, 403, 663, 387, 687, 387, 700, 447, 727, 450, 717, 488, 668, 488, 650]],   // a escada do muro de baixo
    inimigos: [
      { t: 'esqueleto', x: 170, y: 200, n: 3, nv: 10 }, { t: 'esq_arq', x: 560, y: 230, n: 2, nv: 10, com: 'esqueleto' }, { t: 'escudo', x: 330, y: 540, n: 2, nv: 11 }, { t: 'esqueleto', x: 700, y: 520, n: 3, nv: 11 },
      { t: 'grimorio', x: 180, y: 620, n: 2, nv: 11 }, { t: 'laminas', x: 1010, y: 300, n: 2, nv: 12 }, { t: 'esq_arq', x: 1230, y: 300, n: 2, nv: 12, com: 'esqueleto' }, { t: 'escudo', x: 1200, y: 480, n: 2, nv: 12 },
    ],
    baus: [{ id: 'r1', x: 30, y: 130, s: 'comum' }, { id: 'r2', x: 1320, y: 520, s: 'raro' }, { id: 'r3', x: 440, y: 600, s: 'raro' }, { id: 'r4', x: 1190, y: 170, s: 'comum' }],
    ervas: [['osso', 200, 400], ['osso', 620, 700], ['erva', 840, 560], ['osso', 960, 240], ['erva', 1280, 100]],
    lascas: [[720, 130], [455, 300], [70, 600], [880, 530], [1330, 80]],
  },
  vulcao: {
    nome: 'Brasafunda', sub: 'A montanha dos ferreiros', nivel: [12, 16], musica: 'vulcao', ambiente: 'forja', cor: '#ff8a3c', lava: 1,
    noite: [.62, .44, .42], dia: [1, .93, .88], clima: { brasas: 3.4, cinza: 1.6 }, nuvem: .06, brilhoAgua: [1, .75, .4], fundo: [.12, .05, .03],
    pedra: [860, 440], volta: [800, 440],
    inimigos: [
      { t: 'salamandra', x: 330, y: 580, n: 2, nv: 12 }, { t: 'magma', x: 620, y: 400, n: 2, nv: 13 }, { t: 'drone', x: 700, y: 450, n: 2, nv: 13 }, { t: 'salamandra', x: 1120, y: 620, n: 3, nv: 14 },
      { t: 'magma', x: 220, y: 350, n: 1, nv: 14, com: 'salamandra' }, { t: 'bigorna', x: 940, y: 150, n: 1, nv: 15, com: 'drone' }, { t: 'magma', x: 540, y: 710, n: 2, nv: 15 },
    ],
    baus: [{ id: 'l1', x: 1160, y: 210, s: 'raro' }, { id: 'l2', x: 60, y: 400, s: 'raro' }, { id: 'l3', x: 1320, y: 700, s: 'comum' }, { id: 'l4', x: 640, y: 730, s: 'raro' }],
    ervas: [['minerio', 560, 375], ['minerio', 1100, 560], ['minerio', 280, 340], ['nucleo', 1010, 700], ['minerio', 860, 180], ['nucleo', 430, 720]],
    lascas: [[1055, 225], [20, 700], [1000, 375], [250, 700], [1330, 600]],
  },
  gelo: {
    nome: 'Nevasca', sub: 'O reino preso no gelo', nivel: [15, 19], musica: 'gelo', ambiente: 'neve', cor: '#8fd8ff',
    noite: [.42, .52, .8], dia: [.96, 1, 1.05], clima: { neve: 5 }, nuvem: .16,
    pedra: [640, 480], volta: [560, 520], abre: [[964, 594, 1004, 557, 7]],
    // os quatro braseiros queimam azuis e frios até alguém trazer fogo de verdade; o Rei do Degelo volta a apagá-los na luta
    frio: (S, M) => !M.feita('ne3') ? i => !S.sinais['brasa' + i] : M.frias ? i => M.frias.has(i) : null,
    decor: [
      { q: 'panela', x: 1240, y: 640, tam: .8, alt: .3, se: (S, M) => M.feita('ne1') && !M.feita('g1'), luz: () => 'ouro' },
      { q: 'braseiro', x: 1012, y: 578, tam: .72, alt: .72, se: (S, M) => M.feita('ne2'), luz: S => S.sinais.ponte0 ? 'ouro' : null }, { q: 'braseiro', x: 744, y: 446, tam: .72, alt: .72, se: (S, M) => M.feita('ne2'), luz: S => S.sinais.ponte1 ? 'ouro' : null },
    ],
    inimigos: [
      { t: 'lobo_g', x: 180, y: 610, n: 3, nv: 15 }, { t: 'yeti', x: 320, y: 560, n: 1, nv: 16 }, { t: 'cristal', x: 420, y: 520, n: 3, nv: 16 }, { t: 'lobo_g', x: 250, y: 120, n: 3, nv: 17 },
      { t: 'guardiao', x: 700, y: 370, n: 1, nv: 17, com: 'lobo_g' }, { t: 'yeti', x: 960, y: 620, n: 1, nv: 18, com: 'cristal' }, { t: 'vigia', x: 320, y: 180, n: 1, nv: 18 },
    ],
    baus: [{ id: 'g1', x: 110, y: 50, s: 'raro' }, { id: 'g2', x: 1320, y: 735, s: 'raro' }, { id: 'g3', x: 20, y: 735, s: 'comum' }, { id: 'g4', x: 905, y: 365, s: 'comum' }],
    ervas: [['gelo', 380, 560], ['gelo', 1060, 600], ['gelo', 90, 640], ['gelo', 330, 200], ['pele', 1180, 720]],
    lascas: [[345, 130], [560, 500], [830, 330], [930, 740], [10, 560]],
  },
  cristais: {
    nome: 'Coração do Vazio', sub: 'Onde a Aurora nasceu', nivel: [18, 24], musica: 'cristais', ambiente: 'salao', cor: '#b47cff',
    noite: [.5, .44, .74], dia: [.92, .88, 1], clima: { luzes: 3, corLuz: [[.75, .45, 1], [.9, .6, 1], [.5, .5, 1]] }, nuvem: .1, brilhoAgua: [.9, .7, 1], fundo: [.08, .05, .12],
    pedra: [600, 545], volta: [560, 540],
    inimigos: [
      { t: 'geodo', x: 1180, y: 430, n: 3, nv: 18 }, { t: 'golem_c', x: 940, y: 530, n: 1, nv: 19, com: 'geodo' }, { t: 'sombra', x: 330, y: 620, n: 3, nv: 19 }, { t: 'laminas', x: 190, y: 450, n: 3, nv: 20 },
      { t: 'golem_c', x: 440, y: 130, n: 1, nv: 21, com: 'sombra' }, { t: 'sombra', x: 740, y: 170, n: 3, nv: 21 }, { t: 'grimorio', x: 60, y: 700, n: 2, nv: 20 },
    ],
    baus: [{ id: 'x1', x: 960, y: 115, s: 'raro' }, { id: 'x2', x: 160, y: 395, s: 'raro' }, { id: 'x3', x: 580, y: 680, s: 'raro' }, { id: 'x4', x: 410, y: 20, s: 'raro' }],
    ervas: [['lasca_roxa', 1100, 400], ['lasca_roxa', 250, 480], ['lasca_roxa', 420, 260], ['lasca_roxa', 640, 200], ['lasca_roxa', 420, 715]],
    lascas: [[1320, 350], [15, 745], [510, 230], [860, 440], [480, 690]],
  },
};

// passagens: i e f são o trecho livre da beirada (y nas laterais, x em cima e embaixo)
export const LIGACOES = [
  { a: { z: 'vale', lado: 'e', i: 575, f: 606 }, b: { z: 'cidade', lado: 'd', i: 668, f: 752 }, cond: 'cidade' },
  { a: { z: 'vale', lado: 'c', i: 380, f: 560 }, b: { z: 'floresta', lado: 'b', i: 430, f: 760 }, cond: 'floresta' },
  { a: { z: 'vale', lado: 'd', i: 60, f: 220 }, b: { z: 'ruinas', lado: 'e', i: 92, f: 150 }, cond: 'ruinas' },
  { a: { z: 'floresta', lado: 'e', i: 492, f: 614 }, b: { z: 'costa', lado: 'd', i: 352, f: 404 }, cond: 'costa' },
  { a: { z: 'floresta', lado: 'd', i: 692, f: 752 }, b: { z: 'gelo', lado: 'e', i: 560, f: 740 }, cond: 'gelo' },
  { a: { z: 'costa', lado: 'e', i: 508, f: 542 }, b: { z: 'cristais', lado: 'd', i: 338, f: 438 }, cond: 'cristais' },
  { a: { z: 'ruinas', lado: 'd', i: 150, f: 330 }, b: { z: 'vulcao', lado: 'e', i: 668, f: 752 }, cond: 'vulcao' },
];
export const ORDEM_LUGARES = ['vale', 'cidade', 'floresta', 'costa', 'ruinas', 'vulcao', 'gelo', 'cristais', 'breu'];
Object.assign(LUGARES, INTERIORES);
const PASSOS = [...LIGACOES.map(l => [l.a, l.b]), ...PORTAS.map(p => [{ z: p.z, porta: [p.x, p.y] }, { z: p.para, porta: [p.volta.x, p.volta.y] }])];

// caminho entre lugares pelas passagens e pelas portas
export function rota(de, para) {
  if (de === para) return []; const v = { [de]: null }, f = [de];
  while (f.length) { const z = f.shift(); for (const l of PASSOS) for (const [a, b] of [l, [l[1], l[0]]]) if (a.z === z && !(b.z in v)) { v[b.z] = { de: z, sai: a, entra: b }; if (b.z === para) { const r = []; let k = para; while (v[k]) { r.unshift(v[k]); k = v[k].de; } return r; } f.push(b.z); } }
  return null;
}
