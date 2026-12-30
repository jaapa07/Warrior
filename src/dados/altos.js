// Lugares altos (gancho), atalhos de pulo e corridas dos acendedores. Tudo em pontos da pintura (1344 × 756).
// ALTOS: de = de onde se lança o gancho; em = onde o herói pousa; chao = por onde se anda lá em cima [x0, y0, x1, y1, meia largura]
export const ALTOS = {
  cidade: { fr: 1, nome: 'Torre da praça', de: [1104, 640], em: [1020, 600], argola: [1042, 606], bau: [996, 592], luz: [1024, 586], chao: [[994, 594, 1040, 598, 13]],
    frase: '“Daqui eu conto as janelas acesas. Quando falta uma, eu desço para ver.”' },
  vale: { nome: 'Pedra da cachoeira', de: [957, 246], em: [908, 150], argola: [930, 156], bau: [884, 146], luz: [922, 136], chao: [[886, 147, 926, 147, 13]],
    frase: '“A cachoeira apagou a minha vara onze vezes. Na décima segunda, eu trouxe um chapéu para ela.”' },
  floresta: { nome: 'Pavilhão de trás', de: [770, 268], em: [848, 203], argola: [836, 212], bau: [900, 140], luz: [952, 198], chao: [[846, 200, 956, 197, 11], [858, 196, 902, 146, 14], [892, 142, 906, 142, 9]],
    frase: '“Aqui até os cogumelos acendem sozinhos. Deixei uma pequena, só para fazer companhia.”' },
  costa: { nome: 'Ilha de pedra', de: [264, 310], em: [66, 142], argola: [84, 150], bau: [24, 136], luz: [48, 128], chao: [[16, 138, 72, 141, 13]],
    frase: '“O farol pisca para os barcos. Esta pisca para o faroleiro.”' },
  ruinas: { fr: 1, nome: 'Topo do arco', de: [1085, 205], em: [1060, 82], argola: [1078, 92], bau: [990, 146], luz: [1072, 80], chao: [[1048, 82, 1076, 83, 9], [1048, 86, 1026, 116, 9], [1026, 116, 992, 146, 9]],
    frase: '“Arco grande, lanterna pequena. As duas coisas seguram a noite, cada uma do seu jeito.”' },
  vulcao: { nome: 'Porta acesa', de: [892, 152], em: [738, 94], argola: [756, 104], bau: [682, 102], luz: [706, 84], chao: [[682, 98, 748, 94, 13]],
    frase: '“Fogo aqui não falta. Falta um que não morda.”' },
  gelo: { nome: 'Beira do penhasco', de: [318, 222], em: [246, 166], argola: [262, 178], bau: [96, 192], luz: [140, 122], chao: [[246, 166, 196, 188, 14], [196, 188, 92, 192, 13], [246, 160, 196, 136, 13], [196, 136, 126, 124, 13], [120, 128, 104, 150, 11]],
    frase: '“Dividi a minha chama com um pastor. Contei as duas depois: nenhuma ficou menor.”' },
  cristais: { fr: 1, nome: 'Ilha dos ossos', de: [700, 170], em: [670, 108], argola: [686, 118], bau: [614, 124], luz: [642, 120], chao: [[676, 106, 648, 120, 11], [648, 122, 614, 126, 11]],
    frase: '“Um bicho deste tamanho também deve ter tido medo do escuro, um dia.”' },
  breu: { nome: 'Campanário', de: [944, 228], em: [1112, 131], argola: [1098, 136], bau: [1230, 138], luz: [1168, 143], sino: 1, se: (S, M) => M.feita('b8'), chao: [[1102, 131, 1170, 142, 7], [1170, 144, 1204, 150, 8], [1204, 150, 1244, 134, 7]],
    frase: '“Daqui dá para ver a luz dos outros lugares. Vou lá buscar uma e volto antes da janta.”' },
};
// SALTOS: pontos de apoio, na ordem; ida = só desce, não volta; q = no que se pisa no meio
export const SALTOS = {
  vale: [{ p: [[882, 36], [912, 62], [958, 88], [1000, 118]], q: 'agua' }],
  cidade: [{ p: [[640, 158], [738, 178]], ida: 1 }],
  floresta: [{ p: [[950, 300], [994, 308], [1046, 312]], q: 'agua' }],
  costa: [{ p: [[404, 385], [418, 458]], ida: 1, q: 'agua' }, { p: [[1219, 178], [1150, 182]], ida: 1 }],
  ruinas: [{ p: [[764, 158], [842, 186], [908, 196]], q: 'agua' }],
  vulcao: [{ p: [[297, 318], [365, 305], [470, 305], [508, 350]], q: 'lava' }],
  gelo: [{ p: [[872, 425], [937, 456], [990, 445], [1030, 478], [1050, 552]], q: 'gelo' }],
  cristais: [{ p: [[412, 380], [335, 375], [292, 428], [262, 452]] }],
  breu: [{ p: [[966, 292], [1005, 318], [1050, 360]] }],
};
// CORRIDAS: de = marco (largada e chegada); p = lanternas, na ordem; t = [bronze, prata, ouro] em segundos
export const CORRIDAS = {
  cidade: { de: [905, 610], p: [[1230, 660], [1170, 440], [980, 330], [600, 330], [380, 110], [630, 156], [752, 190], [430, 440], [100, 440], [560, 690]], t: [43.7, 33.5, 29.7] },
  vale: { de: [660, 425], p: [[470, 590], [130, 570], [300, 330], [60, 180], [470, 60], [860, 30], [1040, 125], [1290, 270], [1190, 490], [1040, 590]], t: [31.0, 23.8, 17.9] },
  floresta: { de: [560, 500], p: [[400, 640], [330, 440], [200, 320], [470, 440], [690, 240], [930, 310], [1060, 320], [1170, 440], [1140, 620], [820, 500]], t: [31.5, 24.1, 17.9] },
  costa: { de: [1010, 500], p: [[1280, 300], [1290, 90], [1210, 174], [1090, 215], [800, 250], [660, 600], [240, 570], [394, 388], [600, 430], [700, 590]], t: [51.0, 39.1, 28.3] },
  ruinas: { de: [560, 540], p: [[180, 540], [200, 200], [460, 220], [750, 150], [920, 200], [1170, 200], [1170, 330], [830, 480], [450, 370]], t: [32.5, 25.0, 18.6] },
  vulcao: { de: [800, 440], p: [[1000, 540], [1120, 660], [940, 250], [1060, 160], [566, 450], [220, 560], [60, 400], [286, 316], [520, 360]], t: [34.3, 26.3, 21.1] },
  gelo: { de: [600, 440], p: [[420, 330], [280, 130], [120, 560], [440, 510], [820, 270], [860, 420], [1060, 560], [1240, 660], [958, 698]], t: [34.0, 26.1, 24.0] },
  cristais: { de: [560, 490], p: [[850, 500], [1250, 400], [840, 110], [440, 60], [420, 370], [250, 450], [120, 690], [500, 640]], t: [39.5, 30.2, 27.1] },
  breu: { de: [690, 530], p: [[300, 690], [420, 360], [600, 180], [880, 215], [960, 286], [1060, 370], [1230, 520], [800, 680]], se: (S, M) => M.feita('b8'), t: [27.6, 21.2, 19.6] },
};
