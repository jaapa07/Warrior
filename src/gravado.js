// Sons feitos com gravações reais (sons/sons.bin), em camadas. Cada receita recebe a voz, o tom e as opções do toque.
// Enquanto o banco não chega, o jogo usa as receitas sintetizadas de som.js.
import { SONS_V, TRECHOS, LACOS } from './dados/sons.js';
import { pede } from './carga.js';

const sorte = (a, b) => a + Math.random() * (b - a);

export class Banco {
  constructor() { this.t = {}; this.l = {}; this.ult = {}; this.pronto = false; this._p = null; }
  // baixa uma vez e abre aos poucos; os sons de luta e de passo vêm primeiro
  carrega(ctx, base = '') { return this._p ??= this._abre(ctx, base).catch(() => { this._p = null; }); }
  async _abre(ctx, base) {
    let r = null; for (let i = 0; i < 2 && !r; i++) { if (i) await new Promise(ok => setTimeout(ok, 2500)); r = await pede(`${base}sons/sons.bin?v=${SONS_V}`).catch(() => null); }
    if (!r) throw new Error('sons'); const D = await r.arrayBuffer(), um = (a, n) => new Promise((ok, no) => { const p = ctx.decodeAudioData(D.slice(a, a + n), ok, no); p?.catch?.(no); });
    for (const k in TRECHOS) { const q = TRECHOS[k], L = []; for (let i = 0; i < q.length; i += 2) { try { L.push(apara(await um(q[i], q[i + 1]))); } catch { /* trecho ruim: fica sem ele */ } } if (L.length) this.t[k] = L; }
    this.pronto = true; for (const k in LACOS) { const [a, n, d] = LACOS[k]; try { const b = await um(a, n); this.l[k] = { b, i: Math.max(0, (b.duration - d) / 2), d }; } catch { /* sem o laço */ } }
    this.cheio = true; return this;
  }
  // sorteia um trecho do grupo sem repetir o último
  pega(k) { const L = this.t[k]; if (!L) return null; if (L.length < 2) return L[0]; let i = Math.floor(Math.random() * L.length); if (i === this.ult[k]) i = (i + 1) % L.length; this.ult[k] = i; return L[i]; }
}
// o MP3 acrescenta um silêncio no começo que muda de navegador para navegador: corta na primeira amostra que se ouve
function apara(b) { const d = b.getChannelData(0), n = d.length; let p = 0; for (let i = 0; i < n; i += 3) { const v = Math.abs(d[i]); if (v > p) p = v; } const l = p * .02; let i = 0, f = n - 1; while (i < n && Math.abs(d[i]) < l) i++; while (f > i && Math.abs(d[f]) < l * .5) f--; return { b, i: Math.max(0, i / b.sampleRate - .002), f: Math.min(b.duration, f / b.sampleRate + .01) }; }

// de que cada monstro é feito, pela pintura que ele usa; o resto é carne
const MAT = { casco: 'madeira', touro: 'metal', lacraia: 'casca', mamute: 'cristal', espantalho: 'madeira', esqueleto: 'osso', esq_arq: 'osso', gladiador: 'osso', capitao: 'osso', afogado: 'gosma', tronco: 'madeira', ent: 'madeira', totem: 'madeira', tentaculo: 'gosma', polvo: 'gosma', tinta: 'gosma', cogumelo: 'gosma', guardiao: 'pedra', soldado: 'pedra', leoncio: 'pedra', leao: 'pedra', magma: 'pedra', geodo: 'cristal', golem_c: 'cristal', cristal: 'cristal', respingo: 'cristal', congelado: 'cristal', vigia: 'cristal', tita: 'cristal', bigorna: 'metal', ferro: 'metal', drone: 'metal', escudo: 'metal', laminas: 'metal', caranguejo: 'casca', grimorio: 'papel', escriba: 'papel', sombra: 'sombra', fantasma: 'sombra', vazio: 'sombra', guerreiro: 'malha', anao: 'malha', gelo: 'malha', elfo: 'couro', orc: 'couro' };
export const materia = v => MAT[v?.a?.arte || v?.d?.arte] || MAT[v?.id] || 'carne';
const ARMA = { golpe_espada: 'corte', golpe_adaga: 'garra', golpe_machado: 'machado', golpe_martelo: 'martelo', terremoto: 'martelo', flecha: 'flecha' };
export const armaDe = (v, o = {}) => o.mag ? 'magia' : ARMA[v?.o?.som || v?.d?.som] || 'soco';

// voz de cada família: [gravação, tom, força, eco]
const V = (g, t, f = 1, e = .1) => ({ g, t, f, e });
const VOZ = {
  goblin: V(['bicho', 'bicho', 'riso'], 1.6, .8), goblin_arq: V(['bicho', 'riso'], 1.75, .75), javali: V(['porco'], .78, 1), lobo_c: V(['cao', 'cao', 'rosna'], .66), lobo_g: V(['cao', 'cao', 'rosna'], .58, 1, .3), lobo: V(['cao', 'uivo'], .6, .8, .6), rato: V(['guincho'], 2.1, .5),
  esqueleto: V(['ossos', 'morto'], 1.15, .8), esq_arq: V(['ossos', 'morto'], 1.35, .75), gladiador: V(['morto', 'ossos'], .85), afogado: V(['morto', 'morto', 'bolhas'], .72, .9, .3), congelado: V(['morto'], .8, .9, .3), capitao: V(['morto'], .62, 1.1, .5),
  casco: V(['rangido', 'chiado'], .5, 1.2, .3), touro: V(['porco', 'rugido'], .42, 1.3, .5), lacraia: V(['chiado', 'bicho'], .62, 1.1, .4), mamute: V(['rugido', 'uivo'], .5, 1.3, .6),
  gralha: V(['bicho', 'guincho'], 1.9, .8), espantalho: V(['rangido', 'gemido'], 1.1, .7), trol: V(['rosna', 'rugido'], .56, 1.1, .3), ursa: V(['rosna', 'rugido'], .72, 1.1, .2),
  aranha: V(['bicho'], 2, .7), caranguejo: V(['osso', 'chiado'], .7, .6), salamandra: V(['chiado', 'bicho'], 1.35, .7), lampiao: V(['bolhas', 'guincho'], 1.2, .7), cogumelo: V(['bolhas', 'porco'], 1.35, .7), tinta: V(['bolhas', 'porco'], .85, .7), polvo: V(['rugido', 'bolhas'], .6, 1.1, .4), tentaculo: V(['bolhas'], .6, .8),
  yeti: V(['macaco', 'rosna'], .72, 1, .3), leao: V(['rosna', 'rugido'], .62, 1.2, .3), dragao: V(['rugido', 'rosna'], .52, 1.3, .5), tita: V(['rugido'], .5, 1.3, .6), guardiao: V(['rosna'], .5, .8, .3), vigia: V(['rosna'], .5, .8, .4), golem_c: V(['rosna'], .48, .9, .5), magma: V(['rosna'], .5, .9, .3), leoncio: V(['rosna'], .52, 1, .5), soldado: V(['racha'], .8, .5),
  tronco: V(['rangido'], .75, .7), ent: V(['rangido', 'rugido'], .48, 1.2, .5), totem: V(['prancha'], .6, .7, .3), sombra: V(['gemido', 'grito'], .6, .55, .7), fantasma: V(['grito', 'macaco'], .55, .5, .9), vazio: V(['rugido', 'grito'], .5, 1, .9), grimorio: V(['pagina', 'bicho'], .8, .8), escriba: V(['gemido'], .6, .6, .6),
  drone: V(['faisca', 'metalzinho'], 1.5, .8), bigorna: V(['bigorna'], .6, .6), ferro: V(['chiado', 'rangido'], .6, .7), escudo: V(['chapa'], .6, .5), laminas: V(['saca'], 1.1, .6), cristal: V(['vidrinho'], .8, 1), respingo: V(['vidrinho'], 1.25, .8), mariposa: V(['gemido', 'rangido'], .46, .9, .8), geodo: V(['vidro'], .6, .6),
};
export const vozDe = v => VOZ[v?.d?.arte] || { g: ['gemido'], t: v?.d?.tam > 1.3 ? .72 : .95, f: .5, e: .1 };

// chão de cada lugar; nos campos, o mapa miúdo diz onde é trilha e onde é mato
const PISO = { vale: 'grama', floresta: 'grama', cidade: 'laje', costa: 'terra', ruinas: 'laje', vulcao: 'laje', gelo: 'neve', cristais: 'laje', gruta: 'terra', arquivo: 'tabua', raizes: 'terra', navio: 'tabua', subsolo: 'laje', minas: 'terra', salao: 'neve', trono: 'laje', breu: 'laje', ninho: 'laje' };
export const piso = z => PISO[z?.id] || 'terra';

const FORCA_PE = { grama: 1.1, neve: .6, terra: .6, laje: 1.4, tabua: 1.4 };
export default function reais({ sino, estalo, baque, metais, zunido }) {
  // --- pedaços que se repetem
  const corpo = {
    carne(v, r, g) { v.am('soco', { g, taxa: r }); v.am('carne', { em: .012, g: g * .34, taxa: r * .92, dur: .16 }); },
    couro(v, r, g) { v.am('socom', { g, taxa: r }); v.am('pano', { g: g * .5, taxa: 1.2, dur: .2 }); },
    malha(v, r, g) { v.am('socom', { g: g * .7, taxa: r }); v.am('chapinha', { g: g * .75, taxa: r * 1.08 }); v.am('metalzinho', { g: g * .1, taxa: r * .9 }); },
    osso(v, r, g) { v.am('prancha', { g: g * .75, taxa: r * 1.3 }); v.am('osso', { g: g * .7, taxa: r }); v.am('ossos', { em: .03, g: g * .4, taxa: r * 1.1, dur: .3 }); },
    pedra(v, r, g) { v.am('pedra', { g, taxa: r * .95 }); v.am('racha', { em: .015, g: g * .32, taxa: r * 1.25, dur: .4 }); },
    madeira(v, r, g) { v.am('lenha', { g, taxa: r }); v.am('prancha', { g: g * .8, taxa: r * .9 }); },
    metal(v, r, g) { v.am('chapa', { g, taxa: r * 1.05 }); v.am('metal', { g: g * .28, taxa: r * .8 }); },
    casca(v, r, g) { v.am('prancha', { g, taxa: r * 1.15 }); v.am('chapinha', { g: g * .4, taxa: r * 1.4 }); v.am('osso', { g: g * .4 }); },
    cristal(v, r, g) { v.am('pedra', { g: g * .7, taxa: r * 1.2 }); v.am('vidro', { g: g * .4, taxa: r }); v.am('gelo', { em: .01, g: g * .42, taxa: r * 1.2, dur: .34 }); },
    gosma(v, r, g) { v.am('gosma', { g: g * .9, taxa: r }); v.am('socom', { g: g * .7, taxa: r * .8 }); },
    papel(v, r, g) { v.am('socom', { g: g * .7, taxa: r }); v.am('pagina', { g: g * .6, taxa: r * 1.25, dur: .3 }); },
    sombra(v, r, g) { v.am('socom', { g: g * .8, taxa: r * .7, f: 1300 }); v.am('labareda', { g: g * .28, taxa: .7, f: 1500, dur: .4 }); v.osc('sine', 150 * r, { dur: .3, g: g * .25, ate: 60, fm: [1.4, 1.5] }); v.rev(.35, 'caverna'); },
  };
  const arma = {
    corte(v, r, g) { v.am('corte', { g: g * .55, taxa: r * 1.12, dur: .2 }); v.am('metalzinho', { g: g * .07, taxa: r * .8 }); },
    garra(v, r, g) { v.am('corte', { g: g * .45, taxa: r * 1.4, dur: .13 }); },
    machado(v, r, g) { v.am('lenha', { g: g * .55, taxa: r * .72 }); v.am('corte', { g: g * .3, taxa: r * .9, dur: .16 }); },
    martelo(v, r, g) { v.am('baque', { g: g * .6, taxa: r * .85 }); v.am('fundo', { g: g * .7, taxa: r }); },
    flecha(v, r, g) { v.am('flechada', { g: g * .8, taxa: r }); },
    magia(v, r, g) { v.am('brilho', { g: g * .22, taxa: r * .9, dur: .4 }); }, soco() { /* só o corpo */ },
  };
  const PESO = { gosma: .55, osso: .7, papel: .7, metal: 1.35, malha: 1.15, madeira: 1.1, cristal: .85 };
  const bate = (v, r, o, g) => { g *= PESO[o.mat] || 1; (corpo[o.mat] || corpo.carne)(v, r, g); (arma[o.arma] || arma.soco)(v, r, g); };

  return {
    // ---- luta
    impacto(v, r, o) { bate(v, r, o, .8); v.rev(.06); },
    impacto_pesado(v, r, o) { bate(v, r * .9, o, .85); v.am('fundo', { g: .8, taxa: r * .85 }); v.am('bumbo', { g: .3, taxa: r, dur: .45 }); v.rev(.14); },
    critico(v, r, o) { bate(v, r * .92, o, .9); v.am('tombo', { g: .4, taxa: r * 1.12, dur: .8 }); v.am('tinido', { em: .01, g: .1, taxa: r * 1.45, dur: .6 }); v.am('fundo', { g: .8, taxa: r * .75 }); v.velho('critico', r, .22); },
    golpe_espada(v, r, o) { v.am('ar', { g: .55, taxa: r * .92 }); v.am('corte', { em: .015, g: .3, taxa: r * .95 }); if (!o.ar) { v.am('chapinha', { em: .1, g: .6, taxa: r }); v.am('tinido', { em: .1, g: .12, taxa: r * 1.2, dur: .7 }); } v.rev(.1); },
    golpe_adaga(v, r, o) { v.am('ar', { g: .42, taxa: r * 1.35 }); v.am('corte', { em: .01, g: .24, taxa: r * 1.45, dur: .16 }); if (!o.ar) { v.am('ar', { em: .1, g: .4, taxa: r * 1.5 }); v.am('corte', { em: .11, g: .3, taxa: r * 1.5, dur: .16 }); } v.rev(.07); },
    golpe_machado(v, r, o) { v.am('arG', { g: .75, taxa: r * 1.15 }); v.am('corte', { em: .05, g: .13, taxa: r * .7 }); if (!o.ar) { v.am('lenha', { em: .17, g: .9, taxa: r * .85 }); v.am('prancha', { em: .17, g: .6, taxa: r * .85 }); } v.rev(.1); },
    golpe_martelo(v, r, o) { v.am('arG', { g: .8, taxa: r * .92 }); v.am('vento1', { g: .22, taxa: r * 1.5, dur: .4 }); if (!o.ar) { v.am('baque', { em: .2, g: .8, taxa: r }); v.am('chapa', { em: .2, g: .4, taxa: r * .8 }); v.am('fundo', { em: .2, g: .7 }); } v.rev(.12); },
    erro_golpe(v, r) { v.am('ar', { g: .6, taxa: r * .85 }); v.am('pano', { g: .16, taxa: 1.3, dur: .22 }); },
    esquiva(v, r) { v.am('arG', { g: .5, taxa: r * 1.35 }); v.am('pano', { g: .22, taxa: r * 1.1, dur: .3 }); v.am('terra', { em: .16, g: .35 }); },
    bloqueio(v, r) { v.am('chapa', { g: .9, taxa: r }); v.am('metal', { g: .3, taxa: r * .75 }); v.am('tinido', { g: .22, taxa: r * 1.05, dur: .9 }); v.rev(.22); },
    flecha(v, r, o) { v.am('corda', { g: .4, taxa: r * 1.1, dur: .14 }); v.am('ar', { em: .02, g: .42, taxa: r * 1.5 }); if (!o.ar) v.am('flechada', { em: .22, g: .7, taxa: r }); v.rev(.08); },
    // corpo que cai: cada matéria desmonta do seu jeito; sem matéria é um dos nossos
    morte(v, r, o) {
      const m = o.mat; if (o.chefe) { v.am('tombo', { g: .8, taxa: r * .8 }); v.am('estouro', { em: .25, g: .4, taxa: r * .7 }); v.am('ronco', { em: .1, g: .8, taxa: .8 }); }
      if (m === 'osso') { v.am('ossos', { g: .8, taxa: r * .9 }); v.am('ossos', { em: .14, g: .6, taxa: r * .75 }); v.am('prancha', { em: .24, g: .4, taxa: r * 1.2 }); }
      else if (m === 'pedra') { v.am('racha', { g: .75, taxa: r * .9 }); v.am('pedra', { em: .12, g: .6, taxa: r * .7 }); v.am('ronco', { g: .5 }); }
      else if (m === 'cristal') { v.am('gelo', { g: .7, taxa: r * .9 }); v.am('vidro', { em: .03, g: .4, taxa: r * .8 }); v.am('vidrinho', { em: .12, g: .3, taxa: r }); v.am('racha', { em: .06, g: .4, taxa: r * 1.3 }); }
      else if (m === 'metal') { v.am('chapa', { g: .8, taxa: r * .8 }); v.am('chapinha', { em: .16, g: .5, taxa: r * .9 }); v.am('metal', { em: .27, g: .25, taxa: r * .7 }); v.am('tinido', { em: .05, g: .2, taxa: r * .8, dur: .9 }); }
      else if (m === 'gosma') { v.am('gosma', { g: .9, taxa: r * .75 }); v.am('bolhas', { em: .15, g: .5, taxa: r * .8 }); }
      else if (m === 'madeira') { v.am('lenha', { g: .8, taxa: r * .75 }); v.am('racha', { g: .35, taxa: r * 1.5, dur: .5 }); v.am('prancha', { em: .2, g: .6, taxa: r * .8 }); }
      else if (m === 'papel') { v.am('pagina', { g: .7, taxa: r }); v.am('pagina', { em: .13, g: .6, taxa: r * .8 }); v.am('livrof', { em: .3, g: .7, taxa: r * .8 }); }
      else if (m === 'sombra') { v.am('sugao', { g: .6, taxa: r * 1.25 }); v.am('gemido', { g: .4, taxa: .6 }); v.am('labareda', { em: .5, g: .3, taxa: .6, f: 1400 }); v.rev(.5, 'caverna'); }
      else { v.am('pano', { g: .5, taxa: r * .9 }); v.am('baque', { em: .2, g: .7, taxa: r }); v.am('socom', { em: .2, g: .5, taxa: r * .75 }); }
      if (!m) for (const f of [147, 220]) v.osc('triangle', f, { dur: 1.3, g: .22, a: .03, ate: f * .5 }); v.rev(.16);
    },
    voz(v, r, o) {
      const q = o.v, e = o.e, g = q.g[Math.floor(Math.random() * q.g.length)], t = q.t * r * (e === 'dor' ? 1.12 : e === 'morte' ? .92 : 1);
      v.am(g, { g: q.f * (e === 'dor' ? .6 : e === 'morte' ? .9 : .8), taxa: t, a: .01, dur: e === 'dor' ? .3 : e === 'ataque' ? .7 : 1.6, cai: e === 'morte' ? .7 : 0 }); if (q.e) v.rev(q.e, q.e > .3 ? 'caverna' : 'sala');
    },
    passo(v, r, o) {
      const ch = o.ch || 'terra', p = o.peso || 0; if (ch === 'agua') { v.am('bolhas', { g: .34, taxa: r * 1.5, dur: .16 }); v.am('pingo', { em: .05, g: .26, taxa: r * .8 }); v.ruido({ dur: .16, tipo: 'bandpass', f: 1500 * r, ate: 640 * r, q: .7, g: .3, a: .012 }); return; } v.am(ch, { g: FORCA_PE[ch] || .6, taxa: r * (1.04 - p * .2) }); if (ch === 'grama') v.am('folhas', { g: .1, taxa: 1.5, dur: .16 });
      if (p > .5) { v.am('fundo', { g: p * .4, taxa: r * 1.1 }); if (p > 1) v.am('baque', { g: p * .3, taxa: r * .7 }); } if (o.malha) v.am('chapinha', { em: .015, g: .1, taxa: r * 1.7, dur: .12 }); else v.am('pano', { g: .07, taxa: 1.5, dur: .14 });
    },

    // ---- magia
    fogo(v, r, o) { if (o.curto) { v.am('labareda', { g: .6, taxa: r * 1.2, dur: .3 }); v.am('chamas', { g: .3, taxa: r * 1.3, dur: .4 }); return; } v.am('labareda', { g: .8, taxa: r * .85 }); v.am('chamas', { em: .03, g: .6, taxa: r * 1.1, a: .06, dur: .95 }); v.am('ronco', { g: .5, taxa: r * 1.2 }); v.velho('fogo', r, .5); },
    explosao(v, r) { v.am('estouro', { g: .9, taxa: r * .85 }); v.am('ronco', { g: .9, taxa: r * .8 }); v.am('fundo', { g: .9, taxa: r * .7 }); v.am('racha', { em: .16, g: .25, taxa: r * 1.1 }); v.rev(.35, 'caverna'); },
    gelo(v, r, o) { if (o.curto) { v.am('vidrinho', { g: .4, taxa: r }); v.am('gelo', { g: .4, taxa: r * 1.3, dur: .3 }); return; } v.am('gelo', { g: .85, taxa: r }); v.am('vidro', { em: .02, g: .3, taxa: r * 1.1 }); v.am('vidrinho', { em: .1, g: .22, taxa: r * 1.2 }); v.am('brilho', { em: .05, g: .2, taxa: r * 1.1 }); v.am('chiado', { g: .14, taxa: 1.2 }); v.rev(.3, 'caverna'); },
    raio(v, r, o) { if (o.curto) { v.am('faisca', { g: .7, taxa: r * 1.2 }); estalo(v, 0, .3, 2000, .03); return; } v.am('faisca', { g: .8, taxa: r * 1.1 }); estalo(v, 0, .5, 1200, .05, v.sat(4)); v.am('trovao', { em: .02, g: .9, taxa: r * 1.15, dur: 1.5 }); v.am('estouro', { g: .28, taxa: r * 1.7, dur: .3 }); v.am('fundo', { g: .7, taxa: r * .8 }); v.rev(.3, 'caverna'); },
    sombra(v, r, o) { if (o.curto) { v.am('labareda', { g: .4, taxa: r * .6, f: 1300, dur: .5 }); v.am('gemido', { g: .3, taxa: r * .55 }); v.rev(.4, 'caverna'); return; } v.am('sugao', { g: .55, taxa: r * .95, f: 2600 }); v.am('gemido', { em: .3, g: .35, taxa: r * .5 }); v.am('fundo', { em: .62, g: .8, taxa: r * .7 }); for (const [f, d] of [[55, -12], [82.5, 9]]) v.osc('sawtooth', f * r, { dur: 1.2, g: .13, a: .35, det: d, ate: f * r * .8, para: v._lp ??= v.filtro('lowpass', 420, 3) }); v.rev(.45, 'caverna'); },
    espirito(v, r, o) { if (o.curto) { v.am('magia', { g: .4, taxa: r, dur: .6 }); v.am('brilho', { g: .15, taxa: r * .8, dur: .4 }); v.rev(.4, 'caverna'); return; } v.am('suga', { g: .4, taxa: r, f: 3200 }); v.am('magia', { em: .04, g: .5, taxa: r * .72 }); v.am('macaco', { em: .1, g: .16, taxa: r * .6, a: .2, dur: 1.2 }); for (const [f, d] of [[440, -7], [659, 6]]) v.osc('sine', f * r * .9, { dur: 1.3, g: .06, a: .35, det: d, ate: f * r, vib: [4.8, 6] }); v.rev(.6, 'caverna'); },
    cura(v, r) { v.am('magia', { g: .5, taxa: r }); v.am('brilho', { em: .12, g: .22, taxa: r * .9 }); [523, 659, 784, 1047].forEach((f, i) => sino(v, f * r, .05 + i * .1, .09, .9)); v.rev(.4); },
    buff(v, r) { v.am('suga', { g: .5, taxa: r * 1.1 }); v.am('magia', { em: .45, g: .5, taxa: r * 1.15 }); v.am('fundo', { em: .5, g: .6 }); sino(v, 880 * r, .5, .12, .8); sino(v, 1318 * r, .56, .08, .7); v.rev(.3); },
    debuff(v, r) { v.am('magia', { g: .5, taxa: r * .6, cai: .6 }); v.am('labareda', { g: .3, taxa: .6, f: 1200 }); v.osc('sine', 98 * r, { dur: .8, g: .3, ate: 52 }); v.rev(.35, 'caverna'); },
    veneno(v, r) { v.am('gosma', { g: .45, taxa: r * .9 }); v.am('bolhas', { em: .06, g: .4, taxa: r }); v.am('bolhas', { em: .3, g: .35, taxa: r * 1.3 }); v.velho('veneno', r, .9); },
    fumaca(v, r) { v.am('labareda', { g: .6, taxa: r * .7, f: 2600 }); v.am('chiado', { g: .3, taxa: r * .75 }); v.am('socom', { g: .5, taxa: r * .7 }); v.rev(.15); },
    vapor(v, r) { v.am('chiado', { g: .8, taxa: r }); v.am('chiado', { em: .12, g: .5, taxa: r * .8 }); v.am('chapinha', { g: .2, taxa: r * 1.2 }); v.rev(.18); },
    sino(v, r) { v.am('sinoG', { g: .9, taxa: r * .8 }); v.am('bigorna', { g: .12, taxa: r * .6 }); for (const [k, g, d] of [[1, .22, 3], [2.01, .12, 2.2], [2.99, .07, 1.4]]) sino(v, 196 * k * r, .005, g, d); v.rev(.5, 'caverna'); },
    cristal(v, r) { v.am('vidrinho', { g: .4, taxa: r * .9 }); v.am('brilho', { em: .02, g: .4, taxa: r }); v.modos(1397 * r, [[1, 1, 1.1], [1.006, .6, .9], [2.32, .5, .7]], { g: .1 }); v.rev(.45, 'caverna'); },
    terremoto(v, r) { v.am('racha', { g: .7, taxa: r * .75 }); v.am('ronco', { g: 1, taxa: r * .8 }); v.am('ronco', { em: .4, g: .7, taxa: r * .65 }); v.am('baque', { g: .7, taxa: r * .7 }); v.am('fundo', { g: .9, taxa: r * .6 }); v.am('pedra', { em: .3, g: .25, taxa: r * .7 }); v.am('racha', { em: .5, g: .3, taxa: r * 1.05 }); v.velho('terremoto', r, .4); },
    turbilhao(v, r) { for (let i = 0; i < 5; i++) { v.am('arG', { em: i * .27, g: .65, taxa: r * (1 + i * .05) }); v.am('corte', { em: .05 + i * .27, g: .2, taxa: r * .9 }); } v.am('vento1', { g: .5, taxa: r * .7 }); v.velho('turbilhao', r, .6); },
    portal(v, r) { v.am('sugao', { g: .7, taxa: r * .8 }); v.am('magia', { em: .2, g: .4, taxa: r * .8 }); v.am('tombo', { em: 1.15, g: .5, taxa: r }); v.am('brilhao', { em: 1.15, g: .4, taxa: r }); for (const f of [110, 165]) v.osc('sine', f * r, { dur: 1.8, g: .14, a: .8, ate: f * r * 2, desliza: 1.2, vib: [6, 5] }); v.rev(.5, 'caverna'); },
    rugido(v, r) { v.am('rosna', { g: .9, taxa: r * .6 }); v.am('rugido', { g: .7, taxa: r * .8, dur: 1.9 }); v.am('ronco', { g: .4, taxa: .9 }); v.rev(.35, 'caverna'); },
    uivo(v, r) { v.am('uivo', { g: .8, taxa: r * .95, a: .05 }); v.rev(.6, 'caverna'); },
    folhas(v, r) { v.am('folhas', { g: .8, taxa: r }); v.am('folhas', { em: .15, g: .5, taxa: r * 1.2 }); },

    // ---- objetos e menus
    ui_toque(v, r) { v.am('toque', { g: .6, taxa: r * 1.15 }); v.modos(1080 * r, [[1, .5, .09], [2.63, .2, .04]], { g: .1 }); },
    ui_confirma(v, r) { v.am('toque', { g: .6, taxa: r }); v.am('brilho', { em: .03, g: .16, taxa: r }); sino(v, 587 * r, .01, .2, .35); sino(v, 880 * r, .08, .24, .5); v.rev(.15); },
    ui_volta(v, r) { v.am('livrof', { g: .5, taxa: r * 1.25 }); v.velho('ui_volta', r, .35); },
    ui_erro(v, r) { v.am('surdo', { g: .7, taxa: r * .8 }); v.am('surdo', { em: .12, g: .6, taxa: r * .68 }); },
    ui_abre(v, r) { v.am('livro', { g: .6, taxa: r }); v.am('couro', { em: .04, g: .5, taxa: r }); v.am('trinco', { em: .02, g: .12, taxa: r * 1.2 }); },
    pagina(v, r) { v.am('pagina', { g: .7, taxa: r * 1.05 }); },
    item(v, r) { v.am('couro', { g: .5, taxa: r }); v.am('brilho', { em: .05, g: .28, taxa: r }); [784, 1175].forEach((f, i) => sino(v, f * r, .05 + i * .08, .12, .5)); v.rev(.25); },
    moeda(v, r) { v.am('moedas', { g: .8, taxa: r * 1.03 }); },
    bau(v, r) { v.am('trinco', { g: .6, taxa: r * .8 }); v.am('rangido', { em: .1, g: .5, taxa: r * .75 }); v.am('surdo', { em: .55, g: .7, taxa: r * .8 }); v.am('brilhao', { em: .5, g: .3, taxa: r }); v.rev(.25); },
    porta(v, r) { v.am('porta', { g: .8, taxa: r * .95 }); v.am('rangido', { em: .12, g: .22, taxa: r * .7 }); v.am('portaf', { em: .75, g: .6, taxa: r * .95 }); v.rev(.25); },
    gole(v, r) { v.am('trinco', { g: .16, taxa: r * 1.8 }); v.am('gole', { em: .06, g: .9, taxa: r }); v.am('brilho', { em: .4, g: .2, taxa: r }); },
    equipar(v, r) { v.am('fivela', { g: .6, taxa: r }); v.am('pano', { g: .5, taxa: r }); v.am('saca', { em: .12, g: .3, taxa: r * 1.1 }); },
    forjar(v, r) { for (const [em, g] of [[0, .7], [.32, .8], [.66, 1]]) { v.am('martelos', { em, g: g * .8, taxa: r }); v.am('bigorna', { em, g: g * .5, taxa: r }); v.am('chapa', { em, g: g * .3, taxa: r * 1.3 }); } v.am('chiado', { em: .95, g: .45, taxa: .9 }); v.rev(.25); },
    nivel(v, r) {
      [262, 330, 392].forEach((f, i) => metais(v, f * r, i * .13, .2, .26)); for (const [f, g] of [[523, .26], [392, .18], [330, .18], [131, .22]]) metais(v, f * r, .4, 1.3, g);
      v.am('tombo', { em: .4, g: .4, taxa: r }); v.am('brilhao', { em: .4, g: .6, taxa: r }); [1047, 1319, 1568].forEach((f, i) => sino(v, f * r, .42 + i * .09, .07, 1)); v.rev(.4);
    },
  };
}

// ---- ambientes com gravação: laços [nome, força, quando] e eventos [mínimo, máximo, desenho, quando]; quando: 1 só de dia, -1 só à noite
const canto = v => { v.am('passaro', { g: sorte(.05, .13), taxa: sorte(.9, 1.15), tipo: 'highpass', f: 1300 }); v.rev(.35); }, coruja = v => { v.am('coruja', { g: .09, tipo: 'highpass', f: 260 }); v.rev(.6, 'caverna'); }, grilo = v => v.am('grilos', { g: sorte(.03, .07), taxa: sorte(.94, 1.06), a: .5, tipo: 'highpass', f: 2200 });
const galho = v => { v.am('folhas', { g: sorte(.04, .1), taxa: sorte(.7, 1), a: .1 }); v.rev(.2); }, pingo = v => { v.am('pingo', { g: sorte(.06, .16), taxa: sorte(.8, 1.3) }); v.rev(.8, 'caverna'); }, longe = (n, g, f = 1500, t = 1) => v => { v.am(n, { g: g * sorte(.7, 1.2), taxa: t * sorte(.92, 1.08), f }); v.rev(.7, 'caverna'); };
export const AMB_REAL = {
  campo: { lacos: [['mata', .3, 1], ['vento', .07], ['rio', .05]], ev: [[2.5, 7, canto, 1], [3.2, 3.8, grilo, -1], [11, 26, coruja, -1], [5, 13, galho], [40, 90, v => { v.am('galo', { g: .06, f: 2600 }); v.rev(.6, 'caverna'); }, 1]] },
  floresta: { lacos: [['mata', .42, 1], ['vento', .06]], ev: [[2, 6, canto, 1], [3.2, 3.8, grilo, -1], [9, 20, coruja, -1], [3, 8, galho], [4, 11, v => { v.am('sapo', { g: sorte(.03, .08), taxa: sorte(.8, 1.1) }); v.rev(.4); }, -1], [14, 34, longe('rangido', .05, 1200, .55)]] },
  cidade: { lacos: [['povo', .11, 1], ['vento', .04]], ev: [[5, 14, longe('martelos', .13, 2400)], [6, 15, canto, 1], [2.6, 3.2, grilo, -1], [10, 24, longe('porta', .08)], [18, 40, longe('cao', .07, 1600)], [35, 80, longe('sinoG', .16, 2600, .5)], [14, 30, coruja, -1]] },
  mar: { lacos: [['vento', .06]], ev: [[2.4, 4.6, v => { v.am('onda', { g: sorte(.22, .42), taxa: sorte(.8, 1), a: .5 }); }], [6, 16, v => { v.am('gaivota', { g: sorte(.04, .1), taxa: sorte(.9, 1.1) }); v.rev(.5); }, 1], [9, 22, longe('rangido', .07, 1800, .5)]] },
  forja: { lacos: [['fogueira', .5]], ev: [[2.5, 7, v => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) v.am('bigorna', { em: i * .55, g: .05, taxa: .9, dur: .7, f: 2400 }); v.rev(.6, 'caverna'); }], [6, 14, v => { v.am('chiado', { g: .06, taxa: .7 }); v.rev(.4); }], [9, 20, longe('ronco', .3, 500, .7)]] },
  neve: { lacos: [['vento', .34]], ev: [[4, 9, v => { v.am('vento1', { g: sorte(.08, .18), taxa: sorte(.35, .5), a: .4 }); v.rev(.3); }], [30, 70, v => { v.am('uivo', { g: .06, taxa: .9, f: 1400 }); v.rev(.9, 'caverna'); }, -1]] },
  caverna: { lacos: [['vento', .06]], ev: [[.9, 3.4, pingo], [8, 20, longe('racha', .06, 1100, .8)], [12, 26, longe('ronco', .3, 380, .6)]] },
  salao: { lacos: [], ev: [[1.6, 5, pingo], [5, 11, v => { v.am('brilho', { g: sorte(.02, .05), taxa: sorte(.6, .8) }); v.rev(.8, 'caverna'); }]] },
  biblioteca: { lacos: [['fogueira', .16]], ev: [[5, 13, longe('pagina', .12, 3000)], [9, 22, longe('rangido', .06, 1400, .6)], [14, 34, longe('livrof', .18, 1600, .8)]] },
  castelo: { lacos: [['fogueira', .32], ['vento', .04]], ev: [[9, 22, longe('porta', .07)], [12, 28, longe('rangido', .05, 1400, .6)]] },
  sombrio: { lacos: [['vento', .1]], ev: [[7, 17, longe('racha', .06, 900, .7)], [11, 26, longe('gemido', .05, 1100, .5)]] },
};
