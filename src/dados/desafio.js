// Arena do Desafio: que monstros vêm em cada onda, o que cada bênção faz e o que o arauto diz.
// Cada tema dura cinco ondas e a quinta traz o chefe. hora: o sol anda conforme as ondas passam. m: miúdos, l: atiram de longe, f: fortes
export const TEMAS = [
  { hora: .5, m: ['goblin', 'lobo_c', 'javali'], l: ['goblin_arq'], f: ['espantalho', 'trol'], chefe: 'gorbak' },
  { hora: .7, m: ['cogumelo', 'aranha', 'lobo'], l: ['fantasma'], f: ['tronco', 'lenhador'], chefe: 'morchela' },
  { hora: .79, m: ['caranguejo', 'afogado', 'rato'], l: ['lampiao'], f: ['caranguejo', 'afogado'], chefe: 'capitao' },
  { hora: 0, m: ['esqueleto', 'laminas', 'gladiador'], l: ['esq_arq', 'grimorio'], f: ['escudo', 'soldado'], chefe: 'leao' },
  { hora: .17, m: ['salamandra', 'raspador'], l: ['drone'], f: ['magma', 'ferro'], chefe: 'dragao' },
  { hora: .27, m: ['lobo_g', 'cristal'], l: ['cristal'], f: ['congelado', 'yeti'], chefe: 'tita' },
  { hora: .4, m: ['sombra', 'geodo'], l: ['respingo'], f: ['golem_c', 'guardiao'], chefe: 'carrasco' },
];
// quanto cada papel aguenta e bate, comparado a um miúdo da mesma onda
export const PAPEL = { m: { v: 1, f: 1 }, l: { v: .75, f: .85 }, f: { v: 2.3, f: 1.3 }, elite: { v: 3.2, f: 1.25 }, chefe: { v: 10, f: 1.05 }, servo: { v: .6, f: .8 } };

// Bênçãos. t: o que o cartão diz (n: o nível que ela vai ter); m: soma nos atributos, por nível; max: até onde sobe; au: da Aurora (mais rara, muda o jeito de lutar)
export const BENCAOS = {
  mao: { n: 'Mão Pesada', ic: 'luva', t: () => '+15% de dano' },
  vida: { n: 'Coração Grande', ic: 'pocao', t: () => '+20% de vida, e já cura esse tanto' },
  sede: { n: 'Sede de Luta', ic: 'sangue_dragao', t: () => 'Cura 3% do dano que você causa', m: { vampiro: .03 } },
  pedra: { n: 'Pele de Pedra', ic: 'placa', t: () => 'Você leva 12% menos dano' },
  pes: { n: 'Pés Leves', ic: 'bota', t: () => 'Anda 8% mais rápido e a esquiva vai mais longe', m: { esqP: .12 } },
  furia: { n: 'Fúria', ic: 'machado_selvagem', t: () => 'Quanto menos vida você tem, mais forte bate', m: { furia: .3 } },
  folego: { n: 'Fôlego', ic: 'elixir', t: () => 'As habilidades voltam 20% mais cedo', m: { cdP: .2 } },
  luz: { n: 'Luz Cheia', ic: 'lanterna', t: () => 'O supremo enche 35% mais rápido', m: { supP: .35 } },
  olho: { n: 'Olho Certo', ic: 'e_besta', t: () => '+8% de chance de crítico, e ele dói mais', m: { crit: .08, critDano: .15 } },
  espinho: { n: 'Espinhos', ic: 'presa', t: () => 'Quem bate em você leva metade do golpe de volta', m: { espinhos: .5 } },
  respiro: { n: 'Respiro', ic: 'erva', t: () => 'Cura mais 10% da vida depois de cada onda' },
  cacador: { n: 'Caçador', ic: 'o_ossos', t: () => '+30% de dano em chefes e veteranos' },
  escudo: { n: 'Escudo da Onda', ic: 'i_escudo', t: () => 'Cada onda começa com um escudo de 15% da vida' },
  ouro: { n: 'Bolso Fundo', ic: 'moedas', t: () => '+25% de moedas nas próximas ondas', max: 2 },
  brasa: { n: 'Lâmina em Brasa', ic: 'cravo_centesimo', t: n => n > 1 ? 'Cada 3º golpe põe um fogo que queima mais' : 'Cada 3º golpe põe fogo no inimigo', au: 1 },
  gelo: { n: 'Toque de Gelo', ic: 'i_cristais', t: n => `Cada ${11 - 2 * n}º golpe congela. Um golpe forte quebra o gelo`, au: 1 },
  raio: { n: 'Raio Saltador', ic: 'a_baterias', t: n => `Golpe crítico solta um raio em mais ${1 + n} inimigos`, au: 1 },
  laminas: { n: 'Lâminas de Luz', ic: 'aurora_espada', t: n => `${1 + n} espadas de luz giram e cortam em volta de você`, au: 1 },
  estouro: { n: 'Estouro', ic: 'e_bomba', t: n => n > 1 ? 'A explosão de quem cai fica maior' : 'Inimigo que cai explode e fere os outros', au: 1 },
  passo: { n: 'Passo de Trovão', ic: 'fx_runas', t: n => n > 1 ? 'O trovão da esquiva fica maior' : 'A esquiva deixa um trovão onde você estava', au: 1 },
  chance: { n: 'Segunda Chance', ic: 'semente', t: () => 'Se cair, levanta uma vez com metade da vida', au: 1, max: 1 },
};

// o que Cassiano, o arauto do coliseu, grita em cada hora
export const GRITOS = {
  comeco: ['Três séculos sem público. Que comece!', 'Senhoras, senhores e caveiras: a luta!', 'Eu anuncio, você luta. Combinado?'],
  chefe: ['Agora vem o grande. Eu avisei!', 'Esse aí já me engoliu uma corneta.', 'Público, segure o chapéu!'],
  venceu: ['CAIU! Eu vi primeiro!', 'Bravo! Meu coração quase voltou a bater.', 'Que golpe! Gravem na pedra!'],
  pouco: ['Respire! Eu não respiro há séculos, mas respire!', 'Ainda não acabou! De pé!'],
  recorde: ['RECORDE! Ninguém foi tão longe com esse lutador!'],
  volta: ['Primeira volta completa! Eles voltam mais bravos.'],
};

// acerto da balança: vida e dano de cada lutador na arena, medidos com robô para todos irem mais ou menos tão longe (1 = como está)
export const FORCA = { campeao: 0.88, paladino: 0.61, arqueiro: 0.84, mago: 1.22, clerigo: 0.52, assassino: 1.1, berserker: 0.93, monge: 0.86, brynja: 1.01, vesper: 1.18, morga: 0.73, durgan: 0.94, skaldur: 1.09, paladina: 0.77, negro: 0.86, ninja: 1.18, lanceiro: 1, viking: 1.03, azul: 1.42, necro: 0.95, druida: 0.77, anciao: 1.23, xama: 1.12, verde: 1.02, ruiva: 1.14, engenheira: 0.98, canhao: 0.89, orcao: 0.93, punhos: 0.97, elfa: 1.32, taverneiro: 0.88, maga: 1.09, samurai: 1.1, anja: 0.75, mestre: 1.17 };
