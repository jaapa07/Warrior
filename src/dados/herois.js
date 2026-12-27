// Os seis heróis no mundo aberto: atributos, golpes, habilidades e talentos.
export const ELEM = {
  aco: { nome: 'Aço', cor: '#e8e4d8' }, fogo: { nome: 'Fogo', cor: '#ff9a3c' }, gelo: { nome: 'Gelo', cor: '#7fd8ff' },
  sombra: { nome: 'Sombra', cor: '#b47cff' }, espirito: { nome: 'Espírito', cor: '#5dfcb0' }, raio: { nome: 'Runa', cor: '#43d9ff' },
};
export const ORDEM = ['guerreiro', 'barbara', 'elfo', 'orc', 'anao', 'gelo'];

// golpe: m = força, alc = alcance, ab = abertura do arco (rad), t = tempo até acertar, f = tempo até poder emendar
const G = (m, o = {}) => ({ m, alc: 1.15, ab: 1.15, t: .11, f: .3, avanca: .22, ...o });
export const HEROIS = {
  guerreiro: {
    nome: 'Auren', titulo: 'Guerreiro da Aurora', cor: '#ffc04a', elem: 'aco', alto: 1, papel: 'Defesa e lâmina', frase: 'Capitão de Valdoro. Segura a linha quando todos recuam.',
    base: { hp: 128, atq: 16, mag: 13, def: 14, crit: .07, vel: 2.35 }, cresce: { hp: 13, atq: 2, mag: 1.6, def: 1.5 }, icone: 'g_espada', som: 'golpe_espada',
    golpes: [G(1), G(1.05), G(1.7, { t: .17, f: .46, ab: 1.7, alc: 1.35, avanca: .35, forte: 1 })],
    habs: [
      { id: 'investida', nome: 'Investida do Bastião', icone: 'escudo_bastiao', cd: 7, desc: 'Avança com o ombro à frente, atordoa quem estiver no caminho e ganha uma barreira.' },
      { id: 'orbe_fogo', nome: 'Orbe de Fogo', icone: 'orbe_fogo', cd: 6, desc: 'Explode em chamas e deixa queimando.', nv: 3 },
      { id: 'muralha', nome: 'Muralha do Leão', icone: 'amuleto_leao', cd: 17, desc: 'O grupo sofre 35% menos dano por 6 segundos e os inimigos miram em Auren.', nv: 6 },
    ],
    supremo: { id: 'carga_leao', nome: 'Carga do Leão', icone: 'fx_investida', desc: 'O leão da Aurora atravessa o campo e protege o grupo. Com cinco lampiões acesos, Auren assume a Forma da Aurora.' },
    talentos: [['Juba de ferro', '+8% de vida', { hpP: .08 }], ['Lâmina acesa', 'O último golpe da sequência queima (+25% por nível)', { queimaForte: .25 }], ['Bastião', 'Barreiras 20% maiores', { escudoP: .2 }], ['Orbes gêmeos', 'Segunda habilidade 25% mais forte', { h_orbe_fogo: .25 }], ['Aparo perfeito', 'Esquivar no último instante reflete dano (+60%)', { aparo: .6 }], ['Coração do leão', '+5% de ataque e defesa', { atqP: .05, defP: .05 }]],
  },
  barbara: {
    nome: 'Brynja', titulo: 'Fúria do Norte', cor: '#ff6a4a', elem: 'aco', alto: .98, papel: 'Dano bruto', frase: 'Mercenária sem dono. Cobra caro, ri alto e bate primeiro.',
    base: { hp: 116, atq: 19, mag: 7, def: 10, crit: .12, vel: 2.5 }, cresce: { hp: 11.5, atq: 2.5, mag: .8, def: 1.1 }, icone: 'b_machado', som: 'golpe_machado',
    golpes: [G(.95, { ab: 1.4 }), G(.95, { ab: 1.4 }), G(1.9, { t: .2, f: .5, ab: 2.2, alc: 1.45, forte: 1 })],
    habs: [
      { id: 'quebra_cranio', nome: 'Quebra-Crânio', icone: 'b_martelo', cd: 7, desc: 'Salta e esmaga: dano em área e atordoa.' },
      { id: 'rugido', nome: 'Rugido da Fera', icone: 'b_machadao', cd: 13, desc: 'Empurra os inimigos, recupera 10% da vida e bate 30% mais forte por 7 segundos.', nv: 3 },
      { id: 'trompa', nome: 'Trompa de Guerra', icone: 'b_trompa', cd: 20, desc: 'O grupo causa 25% a mais de dano e corre mais por 8 segundos.', nv: 6 },
    ],
    supremo: { id: 'turbilhao', nome: 'Turbilhão Berserk', icone: 'fx_turbilhao', desc: 'Gira sem parar. Dá para andar enquanto gira.' },
    talentos: [['Pele de urso', '+7% de vida e +2 de defesa', { hpP: .07, def: 2 }], ['Fio cruel', '+4% de crítico', { crit: .04 }], ['Ossos quebrados', 'Quebra-Crânio 25% mais forte', { h_quebra_cranio: .25 }], ['Fúria crescente', 'Até +12% de dano com pouca vida', { furia: .12 }], ['Sede de sangue', 'Rouba 2% do dano como vida', { vampiro: .02 }], ['Turbilhão longo', 'O Turbilhão dura 0,6 s a mais', { giroMais: .6 }]],
  },
  elfo: {
    nome: 'Vesper', titulo: 'Lâmina Sombria', cor: '#b47cff', elem: 'sombra', alto: 1, papel: 'Críticos e sombra', frase: 'Ladrão, espião, talvez aliado. Nunca diz tudo o que sabe.',
    base: { hp: 92, atq: 17, mag: 13, def: 8, crit: .2, vel: 2.75 }, cresce: { hp: 9, atq: 2.3, mag: 1.4, def: .9 }, icone: 'e_adagas', som: 'golpe_adaga',
    golpes: [G(.62, { t: .07, f: .2 }), G(.62, { t: .07, f: .2 }), G(.62, { t: .07, f: .2 }), G(1.45, { t: .12, f: .36, ab: 1.6, avanca: .6, forte: 1 })],
    habs: [
      { id: 'facas', nome: 'Leque de Facas', icone: 'e_facas', cd: 5, desc: 'Cinco facas em leque que fazem sangrar.' },
      { id: 'fumaca', nome: 'Bomba de Fumaça', icone: 'e_fumaca', cd: 12, desc: 'Vesper some por 3 segundos. O próximo golpe é crítico garantido.', nv: 3 },
      { id: 'danca', nome: 'Dança da Morte', icone: 'laminas_sombra', cd: 13, desc: 'Salta de inimigo em inimigo cortando até cinco vezes.', nv: 6 },
    ],
    supremo: { id: 'salto', nome: 'Salto Sombrio', icone: 'fx_salto', desc: 'Atravessa a sombra do alvo três vezes. Se derrotar, a barra volta pela metade.' },
    talentos: [['Passo leve', '+4% de velocidade e esquiva mais longa', { velP: .04, esqP: .1 }], ['Veneno de runa', 'Golpes têm 12% de chance de envenenar', { veneno: .12 }], ['Críticos letais', 'Críticos causam 12% a mais', { critDano: .12 }], ['Facas extras', 'Leque de Facas 25% mais forte', { h_facas: .25 }], ['Execução', '+15% de dano em alvos com pouca vida', { executa: .15 }], ['Névoa larga', 'A fumaça dura 0,8 s a mais', { fumacaMais: .8 }]],
  },
  orc: {
    nome: 'Morga', titulo: 'Voz dos Ancestrais', cor: '#5dfcb0', elem: 'espirito', alto: 1.02, papel: 'Cura e espíritos', frase: 'Xamã de Lumevivo. Conversa com os mortos e eles respondem.',
    base: { hp: 108, atq: 12, mag: 17, def: 11, crit: .06, vel: 2.3 }, cresce: { hp: 11, atq: 1.4, mag: 2.3, def: 1.2 }, icone: 'o_martelo', som: 'espirito', magico: 1,
    golpes: [G(.85, { tiro: 'esp', t: .13, f: .34, alc: 5 }), G(.85, { tiro: 'esp', t: .13, f: .34, alc: 5 }), G(1.5, { tiro: 'esp', t: .2, f: .5, alc: 5, forte: 1 })],
    habs: [
      { id: 'lobo_esp', nome: 'Lobo Espiritual', icone: 'fx_totem', cd: 6, desc: 'O lobo ancestral corre em linha e atravessa tudo.' },
      { id: 'totem_vida', nome: 'Totem da Vida', icone: 'o_totem', cd: 15, desc: 'Um totem cura quem ficar perto por 6 segundos.', nv: 3 },
      { id: 'lamento', nome: 'Chamado dos Mortos', icone: 'o_orbe', cd: 13, desc: 'Espíritos caçam os inimigos e derrubam a defesa deles.', nv: 6 },
    ],
    supremo: { id: 'furia_anc', nome: 'Fúria Ancestral', icone: 'fx_totem', desc: 'A matilha inteira responde: fere todos, cura e levanta o grupo.' },
    talentos: [['Raiz funda', 'Curas 12% mais fortes', { curaP: .12 }], ['Osso afiado', '+5% de magia', { magP: .05 }], ['Alcateia', 'Lobo Espiritual 25% mais forte', { h_lobo_esp: .25 }], ['Vigília', 'O grupo recupera 0,4% da vida por segundo', { regenG: .004 }], ['Dívida dos mortos', 'Rouba 3% do dano como vida', { vampiro: .03 }], ['Totem largo', 'O totem dura 1 s a mais', { totemMais: 1 }]],
  },
  anao: {
    nome: 'Durgan', titulo: 'Engenheiro Rúnico', cor: '#43d9ff', elem: 'raio', alto: .8, papel: 'Barreiras e runas', frase: 'Mestre de Brasafunda. Conversa com máquinas porque elas escutam.',
    base: { hp: 122, atq: 16, mag: 15, def: 15, crit: .07, vel: 2.15 }, cresce: { hp: 12, atq: 1.9, mag: 2, def: 1.6 }, icone: 'a_martelo', som: 'golpe_martelo',
    golpes: [G(1.1, { t: .15, f: .38 }), G(1.8, { t: .22, f: .55, ab: 2.4, alc: 1.35, forte: 1 })],
    habs: [
      { id: 'cadeia', nome: 'Choque em Cadeia', icone: 'martelo_runas', cd: 8, desc: 'O raio salta por até cinco inimigos e trava cada um.' },
      { id: 'drone', nome: 'Drone Sentinela', icone: 'a_drone', cd: 16, desc: 'Um drone segue Durgan e atira por 10 segundos.', nv: 3 },
      { id: 'baluarte', nome: 'Baluarte Rúnico', icone: 'a_escudo', cd: 16, desc: 'Barreira rúnica em todo o grupo.', nv: 6 },
    ],
    supremo: { id: 'runaforja', nome: 'Esmagar da Runaforja', icone: 'fx_runas', desc: 'O chão se abre em runas e atordoa todos em volta.' },
    talentos: [['Rebites extras', 'Barreiras 15% maiores', { escudoP: .15 }], ['Caldeira quente', '+5% de ataque', { atqP: .05 }], ['Circuito aberto', 'Choque em Cadeia 25% mais forte', { h_cadeia: .25 }], ['Drone gêmeo', 'O drone atira 20% mais rápido', { droneP: .2 }], ['Placa reativa', 'Devolve 15% do dano recebido', { espinhos: .15 }], ['Martelo calibrado', '+10% de dano em fraquezas', { fraqP: .1 }]],
  },
  gelo: {
    nome: 'Skaldur', titulo: 'Guardião do Degelo', cor: '#8fe3ff', elem: 'gelo', alto: .82, papel: 'Controle e proteção', frase: 'Guarda o portão há tanto tempo que esqueceu quem mandou.',
    base: { hp: 138, atq: 17, mag: 14, def: 16, crit: .06, vel: 2.1 }, cresce: { hp: 14, atq: 2.1, mag: 1.8, def: 1.7 }, icone: 'i_martelo', som: 'golpe_martelo',
    golpes: [G(1.15, { t: .16, f: .4 }), G(1.95, { t: .24, f: .58, ab: 2.2, alc: 1.45, forte: 1 })],
    habs: [
      { id: 'fenda', nome: 'Fenda Congelante', icone: 'i_cristais', cd: 8, desc: 'Uma linha de gelo rasga o chão e congela.' },
      { id: 'geleira', nome: 'Escudo de Geleira', icone: 'i_escudo', cd: 14, desc: 'Barreira de gelo no grupo. Quem encosta em Skaldur fica lento.', nv: 3 },
      { id: 'vortice', nome: 'Vórtice Rúnico', icone: 'i_runa', cd: 14, desc: 'Nevasca no lugar do alvo por 4 segundos.', nv: 6 },
    ],
    supremo: { id: 'era_gelo', nome: 'Era do Gelo', icone: 'i_cristais', desc: 'O mundo para. Tudo em volta congela.' },
    talentos: [['Sangue frio', '+8% de vida', { hpP: .08 }], ['Gelo antigo', '+12% de dano em alvos lentos ou congelados', { predador: .12 }], ['Fenda profunda', 'Fenda Congelante 25% mais forte', { h_fenda: .25 }], ['Vigia eterno', 'O grupo sofre 3% menos dano', { aura: .03 }], ['Geleira viva', 'O Escudo de Geleira também cura 5%', { geleiraCura: .05 }], ['Avalanche', 'O golpe forte ganha 15% de alcance', { alcForte: .15 }]],
  },
};
// poder das habilidades (multiplica ataque ou magia)
export const PODER = { investida: 1.9, orbe_fogo: 2.3, carga_leao: 6.2, quebra_cranio: 2.7, turbilhao: .95, facas: .85, danca: 1.5, salto: 3.2, lobo_esp: 2.5, lamento: 1.35, furia_anc: 4.6, cadeia: 1.7, drone: .42, runaforja: 5.6, fenda: 2.2, vortice: .5, era_gelo: 4.8 };
export const xpPara = n => Math.round(42 + 24 * Math.pow(n, 1.62));
export const NIVEL_MAX = 100;
