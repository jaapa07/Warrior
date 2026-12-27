// As oito classes de Auren: cada uma troca o corpo, a arma e o jeito de lutar. Os golpes são listas de peças montadas em src/kits.js.
import { HEROIS } from './herois.js';
import { GOLPES } from './golpes.js';
import { KITS_X1 } from './kits_x1.js';
import { J, NOVAS } from '../ctx.js';

export const NV_AUREN = 8;                                    // Auren escolhe a classe bem antes dos outros
const G = (m, o = {}) => ({ m, alc: 1.15, ab: 1.15, t: .11, f: .3, avanca: .22, ...o });
const T = (tiro, m, o = {}) => ({ tiro, m, alc: 5.4, ab: .3, t: .13, f: .36, avanca: 0, ...o });
const LUZ = '#ffe07a', VERDE = '#8dff6a', ROXO = '#b46cff', RUBRO = '#ff4a4a', BRASA = '#ff7a3a', AZUL = '#5ac8ff';

export const KITS = {
  paladino: {
    arte: 'c_paladino', cor: LUZ, elem: 'fogo', som: 'golpe_martelo', icone: 'g_escudo', titulo: 'Escudo da Aurora',
    golpes: [G(.81, { t: .14, f: .36 }), G(.85, { t: .14, f: .36 }), G(1.44, { t: .2, f: .52, ab: 1.7, alc: 1.35, avanca: .3, forte: 1 })],
    habs: [
      { id: 'k_escudada', nome: 'Escudada', icone: 'escudo_bastiao', cd: 7, desc: 'Avança com o escudo, atordoa quem estiver na frente e ganha uma barreira.', f: [['corre', { d: 2.9, m: 1.8, ef: ['atordoar', 1.2] }], ['apoio', { eu: 1, escudo: .2 }]] },
      { id: 'k_martelo', nome: 'Martelo de Luz', icone: 'a_martelo', cd: 6, nv: 3, desc: 'Lança um martelo de luz que explode e queima.', f: [['tiros', { n: 1, tipo: 'luz', m: 2.2, expl: 1.2, vel: 7, r: .34, ef: ['queimar', 4, .2] }]] },
      { id: 'k_muralha', nome: 'Muralha de Luz', icone: 'aurora_escudo', cd: 16, nv: 6, desc: 'O grupo sofre 40% menos dano por 6 segundos e os inimigos miram em Auren.', f: [['apoio', { protecao: [6, .4], cura: .1, provoca: 6 }]] },
    ],
    supremo: { id: 'k_julgamento', nome: 'Julgamento', icone: 'fx_investida', desc: 'A luz cai em volta de Auren, atordoa os inimigos, cura o grupo e dá barreiras.', f: [['onda', { r: 2.7, m: 5.2, ef: ['atordoar', 1.7], colunas: 8 }], ['apoio', { cura: .3, escudo: .25 }]] },
    esp: {
      b: { nome: 'Martelo do Sol', txt: 'Salta e esmaga o chão com o martelo. Atordoa em volta.', f3: 'O chão fica aceso e cura o grupo.', cor: LUZ, m: 1.95, r: 1.55, ef: ['atordoar', 1], F: [['zona', { r: 1.7, dur: 4, m: .3, cura: .012 }]] },
      c: { nome: 'Escudo ao Céu', txt: 'Empurra o inimigo para o ar com o escudo.', f3: 'Também dá uma barreira ao grupo.', cor: '#fff0b0', m: 1.35, r: 1.35, F: [['apoio', { escudo: .14 }]] },
      l: { nome: 'Carga do Escudo', txt: 'Atravessa os inimigos atrás do escudo.', f3: 'Vai mais longe e atordoa.', cor: LUZ, m: 1.25, d: 2.8, F: [['onda', { r: 1.5, m: .8, ef: ['atordoar', 1.2] }]] },
    },
  },
  arqueiro: {
    arte: 'c_arqueiro', cor: VERDE, elem: 'aco', som: 'flecha', icone: 'e_facas', titulo: 'Flecha da Aurora',
    golpes: [T('seta', .92, { t: .12, f: .32 }), T('seta', .96, { t: .12, f: .32 }), T('seta', 1.65, { t: .2, f: .5, forte: 1 })],
    habs: [
      { id: 'k_leque', nome: 'Leque de Flechas', icone: 'e_facas', cd: 6, desc: 'Cinco flechas de uma vez. Atravessam os inimigos.', f: [['tiros', { n: 5, ab: .17, tipo: 'seta', m: .95, atravessa: 1, pose: 'gb2' }]] },
      { id: 'k_recuo', nome: 'Salto para Trás', icone: 'bussola', cd: 7, nv: 3, desc: 'Pula para longe e atira três flechas que deixam lento.', f: [['corre', { d: -2.6, m: 0 }], ['tiros', { n: 3, ab: .14, tipo: 'seta', m: .85, ef: ['lento', 3] }]] },
      { id: 'k_vento', nome: 'Vento a Favor', icone: 'semente', cd: 17, nv: 6, desc: 'O grupo fica mais rápido e bate 20% mais forte por 7 segundos.', f: [['apoio', { forca: [7, .2], pressa: 7 }]] },
    ],
    supremo: { id: 'k_chuva', nome: 'Chuva de Flechas', icone: 'fx_turbilhao', desc: 'O céu fica cheio de flechas. Elas caem sobre os inimigos por 3 segundos.', f: [['chuva', { r: 2.4, n: 26, dur: 2.8, m: .62, tipo: 'seta', ef: ['lento', 2] }]] },
    esp: {
      b: { nome: 'Flechas do Alto', txt: 'Atira para cima. As flechas caem em cima do alvo, mesmo longe.', f3: 'Cai o dobro de flechas.', cor: VERDE, longe: 5.6, m: 1, r: 1.1, f: [['chuva', { r: 1.1, n: 6, dur: .55, m: .5 }]], F: [['chuva', { r: 1.4, n: 9, dur: .7, m: .5 }]] },
      c: { nome: 'Flecha de Raiz', txt: 'A flecha explode no chão e joga o inimigo no ar.', f3: 'Joga todos em volta dele.', cor: '#c8ff9a', longe: 5.6, m: 1.3, r: .8, f: [['ergue', { r: .8, m: 1.25 }]], F: [['ergue', { r: 1.8, m: .7 }]] },
      l: { nome: 'Rolamento', txt: 'Rola na direção escolhida e atira logo depois.', f3: 'Atira três flechas.', cor: VERDE, m: 1, d: 4, f: [['corre', { d: 2.2, m: .4 }], ['tiros', { n: 1, tipo: 'seta', m: 1.2, atravessa: 1 }]], F: [['tiros', { n: 3, ab: .16, tipo: 'seta', m: .9, atravessa: 1 }]] },
    },
  },
  mago: {
    arte: 'c_mago', cor: ROXO, elem: 'sombra', som: 'fogo', icone: 'orbe_fogo', titulo: 'Chama da Aurora', conv: 1,
    golpes: [T('roxo', .97, { t: .15, f: .38 }), T('roxo', 1.03, { t: .15, f: .38 }), T('roxo', 1.84, { t: .24, f: .58, forte: 1 })],
    habs: [
      { id: 'k_orbe', nome: 'Orbe Roxo', icone: 'orbe_fogo', cd: 5.5, desc: 'Uma bola de fogo roxo que persegue o alvo e explode.', f: [['tiros', { n: 1, tipo: 'roxo', m: 2.4, expl: 1.3, vel: 6, r: .32, ef: ['queimar', 4, .2], pose: 'gb' }]] },
      { id: 'k_anel', nome: 'Anel de Chamas', icone: 'anel_runas', cd: 9, nv: 3, desc: 'O fogo se abre em volta, empurra e queima todos.', f: [['onda', { r: 2.2, m: 1.7, kb: 1.1, ef: ['queimar', 4, .2] }]] },
      { id: 'k_passo', nome: 'Passo de Fumaça', icone: 'mascara', cd: 11, nv: 6, desc: 'Atravessa os inimigos como fumaça e deixa fogo no lugar.', f: [['zona', { r: 1.4, dur: 4, m: .4, ef: ['queimar', 2, .12] }], ['corre', { d: 3.4, m: 1.2, some: 1 }]] },
    ],
    supremo: { id: 'k_estrela', nome: 'Estrela Caída', icone: 'grimorio_aurora', desc: 'Pedaços de estrela caem sobre os inimigos e o último explode.', f: [['chuva', { r: 2.5, n: 12, dur: 2, m: .85, raio: .9, tipo: 'roxo' }], ['onda', { r: 2.8, m: 2.6, noAlvo: 1, ef: ['atordoar', 1.4] }]] },
    esp: {
      b: { nome: 'Cai a Noite', txt: 'O fogo cai do céu sobre o alvo, mesmo longe.', f3: 'O chão continua queimando.', cor: ROXO, longe: 5.4, m: 1.7, r: 1.2, f: [['chuva', { r: .3, n: 1, dur: .1, m: 1.75, raio: 1.25, tipo: 'roxo' }]], F: [['zona', { r: 1.4, dur: 3, m: .45, noAlvo: 1 }]] },
      c: { nome: 'Coluna Roxa', txt: 'Uma coluna de fogo sobe debaixo do inimigo e o joga no ar.', f3: 'Pega todos em volta.', cor: '#cf9aff', longe: 5.4, m: 1.4, r: .9, f: [['ergue', { r: .85, m: 1.35 }]], F: [['ergue', { r: 1.9, m: .8 }]] },
      l: { nome: 'Rastro de Chama', txt: 'Desliza e solta três chamas para a frente.', f3: 'Solta cinco chamas.', cor: ROXO, m: 1, d: 3.6, f: [['corre', { d: 1.7, m: .6 }], ['tiros', { n: 3, ab: .2, tipo: 'roxo', m: .62 }]], F: [['tiros', { n: 5, ab: .2, tipo: 'roxo', m: .6 }]] },
    },
  },
  clerigo: {
    arte: 'c_clerigo', cor: '#fff0b8', elem: 'fogo', som: 'cristal', icone: 'aurora_livro', titulo: 'Voz da Aurora', conv: 1,
    golpes: [T('luz', .59, { t: .15, f: .38 }), T('luz', .62, { t: .15, f: .38 }), T('luz', 1.04, { t: .24, f: .56, forte: 1 })],
    habs: [
      { id: 'k_oracao', nome: 'Oração', icone: 'pocao', cd: 9, desc: 'Cura 26% da vida de todo o grupo.', f: [['apoio', { cura: .26 }]] },
      { id: 'k_raio', nome: 'Raio de Sol', icone: 'orbe_fogo', cd: 6, nv: 3, desc: 'Uma coluna de luz cai sobre o alvo e queima em volta.', f: [['chuva', { r: .2, n: 1, dur: .1, m: 2.1, raio: 1.3, ef: ['queimar', 4, .2] }]] },
      { id: 'k_circulo', nome: 'Círculo Santo', icone: 'anel_runas', cd: 15, nv: 6, desc: 'Por 7 segundos, o chão cura o grupo e queima os inimigos.', f: [['zona', { r: 2.3, dur: 7, m: .4, cura: .018 }]] },
    ],
    supremo: { id: 'k_amanhecer', nome: 'Amanhecer', icone: 'grimorio_aurora', desc: 'Levanta quem caiu, cura metade da vida do grupo e queima os inimigos em volta.', f: [['apoio', { levanta: .5, cura: .5, protecao: [6, .25] }], ['onda', { r: 3, m: 3.6, colunas: 8, ef: ['queimar', 5, .2] }]] },
    esp: {
      b: { nome: 'Luz que Cai', txt: 'Um raio de sol acerta o alvo, mesmo longe.', f3: 'Também cura o grupo.', cor: LUZ, longe: 5.2, m: 1.5, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.6, raio: 1.15 }]], F: [['apoio', { cura: .1 }]] },
      c: { nome: 'Subida', txt: 'A luz levanta o inimigo do chão.', f3: 'Levanta todos em volta dele.', cor: '#fff0b8', longe: 5.2, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.25 }]], F: [['ergue', { r: 1.8, m: .7 }]] },
      l: { nome: 'Passo de Fé', txt: 'Avança com o cajado e ganha uma barreira.', f3: 'A barreira vale para o grupo.', cor: LUZ, m: 1, d: 3, f: [['corre', { d: 2.3, m: 1.1 }], ['apoio', { eu: 1, escudo: .1 }]], F: [['apoio', { escudo: .14 }]] },
    },
  },
  assassino: {
    arte: 'c_assassino', cor: RUBRO, elem: 'sombra', som: 'golpe_adaga', icone: 'e_adagas', titulo: 'Sombra da Aurora',
    golpes: [G(.66, { t: .07, f: .2 }), G(.68, { t: .07, f: .2 }), G(.74, { t: .08, f: .22, avanca: .3 }), G(1.4, { t: .12, f: .36, ab: 1.6, alc: 1.3, avanca: .4, forte: 1 })],
    habs: [
      { id: 'k_corte', nome: 'Corte Duplo', icone: 'e_adagas', cd: 6, desc: 'Seis cortes rápidos no alvo. Deixam sangrando.', f: [['rajada', { n: 6, m: .5, ef: ['sangrar', 4, .16] }]] },
      { id: 'k_fumaca', nome: 'Sumir', icone: 'mascara', cd: 12, nv: 3, desc: 'Some na fumaça por 3 segundos. O próximo golpe é crítico.', f: [['onda', { r: 1.8, m: .3, ef: ['lento', 3], fumo: 1 }], ['apoio', { eu: 1, furtivo: 3 }]] },
      { id: 'k_laminas', nome: 'Lâminas ao Vento', icone: 'e_facas', cd: 7, nv: 6, desc: 'Lança cinco facas que atravessam e sangram.', f: [['tiros', { n: 5, ab: .2, tipo: 'faca', m: .85, atravessa: 1, vida: .8, ef: ['sangrar', 4, .18] }]] },
    ],
    supremo: { id: 'k_noite', nome: 'Noite Vermelha', icone: 'laminas_sombra', desc: 'Some e aparece em volta dos inimigos. São oito cortes, e o último é o mais forte.', f: [['pisca', { n: 8, m: 2.1 }]] },
    esp: {
      b: { nome: 'Queda da Lâmina', txt: 'Salta e crava as duas lâminas no alvo.', f3: 'Repete em até três inimigos.', cor: RUBRO, longe: 4.6, m: 1.6, r: 1, ef: ['sangrar', 4, .16], F: [['pisca', { n: 3, m: .9 }]] },
      c: { nome: 'Gancho Curvo', txt: 'Puxa o inimigo para cima com as lâminas curvas.', f3: 'Solta oito facas em volta.', cor: '#ff8a7a', m: 1.25, r: 1.25, F: [['tiros', { n: 8, ab: .785, tipo: 'faca', m: .5, atravessa: 1, vida: .55 }]] },
      l: { nome: 'Fio Vermelho', txt: 'Atravessa os inimigos com um corte que sangra.', f3: 'Passa duas vezes.', cor: RUBRO, m: 1.25, d: 3.3, ef: ['sangrar', 4, .16], F: [['corre', { d: -3, m: 1.1 }]] },
    },
  },
  berserker: {
    arte: 'c_berserker', cor: BRASA, elem: 'aco', som: 'golpe_machado', icone: 'b_machadao', titulo: 'Fúria da Aurora',
    golpes: [G(1.29, { t: .18, f: .46, ab: 1.4, alc: 1.3 }), G(1.38, { t: .18, f: .46, ab: 1.4, alc: 1.3 }), G(2.15, { t: .26, f: .64, ab: 1.9, alc: 1.5, avanca: .35, forte: 1 })],
    habs: [
      { id: 'k_machadada', nome: 'Machadada', icone: 'b_machadao', cd: 7, desc: 'Salta no alvo e racha o chão. Atordoa em volta.', f: [['salto', { r: 1.5, m: 2.7, ef: ['atordoar', 1.3] }]] },
      { id: 'k_grito', nome: 'Grito de Guerra', icone: 'brasao', cd: 14, nv: 3, desc: 'Bate 35% mais forte por 7 segundos e abre a defesa dos inimigos.', f: [['onda', { r: 2.4, m: .4, kb: .8, ef: ['exposto', 5], ruge: 1 }], ['apoio', { eu: 1, forca: [7, .35] }]] },
      { id: 'k_moinho', nome: 'Moinho', icone: 'fx_turbilhao', cd: 10, nv: 6, desc: 'Gira com o machado por 2 segundos.', f: [['giro', { dur: 1.9, m: .8, r: 1.6 }]] },
    ],
    supremo: { id: 'k_furia', nome: 'Sem Freio', icone: 'machado_selvagem', desc: 'Três golpes no chão, um mais forte que o outro. Recupera vida a cada um.', f: [['salto', { r: 1.7, m: 2.1, eu: .06 }], ['salto', { r: 2, m: 2.5, eu: .06 }], ['salto', { r: 2.5, m: 3.4, eu: .08, ef: ['atordoar', 1.6] }]] },
    esp: {
      b: { nome: 'Racha-Pedra', txt: 'Salta e enterra o machado no chão.', f3: 'A pancada pega bem mais longe.', cor: BRASA, m: 2.2, r: 1.5, ef: ['atordoar', .9], F: [['onda', { r: 2.4, m: .9 }]] },
      c: { nome: 'Machado Acima', txt: 'Corta de baixo para cima e joga o inimigo longe.', f3: 'Gira e bate outra vez.', cor: '#ffa070', m: 1.7, r: 1.45, F: [['giro', { dur: .5, m: .8, r: 1.7 }]] },
      l: { nome: 'Estouro', txt: 'Corre de cabeça baixa e derruba quem estiver na frente.', f3: 'Vai mais longe e recupera vida.', cor: BRASA, m: 1.6, d: 2.8, F: [['apoio', { eu: 1, cura: .1 }]] },
    },
  },
  monge: {
    arte: 'c_monge', cor: AZUL, elem: 'espirito', som: 'golpe_martelo', icone: 'amuleto_leao', titulo: 'Punho da Aurora',
    golpes: [G(.76, { t: .07, f: .19, alc: 1 }), G(.76, { t: .07, f: .19, alc: 1 }), G(.95, { t: .09, f: .24, avanca: .3 }), G(.85, { t: .07, f: .2, alc: 1 }), G(1.89, { t: .13, f: .38, ab: 1.6, alc: 1.3, avanca: .4, forte: 1 })],
    habs: [
      { id: 'k_punhos', nome: 'Punhos de Trovão', icone: 'amuleto_leao', cd: 6, desc: 'Sete socos seguidos. O último atordoa.', f: [['rajada', { n: 7, m: .46, fim: ['atordoar', 1.2] }]] },
      { id: 'k_palma', nome: 'Palma Aberta', icone: 'i_runa', cd: 8, nv: 3, desc: 'Uma onda de força empurra todos para longe.', f: [['onda', { r: 2.1, m: 1.7, kb: 1.6 }]] },
      { id: 'k_respira', nome: 'Respirar Fundo', icone: 'pocao', cd: 15, nv: 6, desc: 'Recupera 30% da vida e sofre 30% menos dano por 5 segundos.', f: [['apoio', { eu: 1, cura: .3, protecao: [5, .3] }]] },
    ],
    supremo: { id: 'k_cem', nome: 'Cem Golpes', icone: 'fx_investida', desc: 'Rápido demais para contar. Termina com um chute que lança todos.', f: [['rajada', { n: 14, m: .52, t: .065 }], ['onda', { r: 2.4, m: 2.4, kb: 1.2, ef: ['atordoar', 1.5] }]] },
    esp: {
      b: { nome: 'Pisada', txt: 'Salta e bate o pé no chão. Atordoa em volta.', f3: 'A onda vai mais longe.', cor: AZUL, m: 1.7, r: 1.45, ef: ['atordoar', .9], F: [['onda', { r: 2.3, m: .8 }]] },
      c: { nome: 'Garça que Sobe', txt: 'Um gancho para cima que tira o inimigo do chão.', f3: 'Continua batendo no ar.', cor: '#9ae0ff', m: 1.35, r: 1.25, F: [['rajada', { n: 5, m: .4 }]] },
      l: { nome: 'Passo do Rio', txt: 'Desliza pelos inimigos com a palma aberta.', f3: 'Volta pelo mesmo caminho.', cor: AZUL, m: 1.3, d: 3.1, F: [['corre', { d: -2.9, m: 1.1 }]] },
    },
  },
};
// aliados e menus leem daqui: o herói com a cara da classe que escolheu
const feito = {};
export const kitDe = (id, s) => s?.kit ? KITS_X1[s.kit] : id === 'guerreiro' && s?.cl && (NOVAS || J.x1) ? KITS[s.cl] : null;
export const dDe = (id, s) => { const k = kitDe(id, s); return k ? feito[s.kit || s.cl] ??= { ...HEROIS[id], ...k } : HEROIS[id]; };
export const golpesDe = (id, s) => kitDe(id, s)?.esp || GOLPES[id];
