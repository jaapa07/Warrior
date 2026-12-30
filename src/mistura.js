// Elementos que se misturam: raio corre na água, fogo pega no mato e derrete gelo, pancada forte estilhaça quem está congelado.
import { J, toca, pan } from './ctx.js';
import { rel, sorte } from './tempo.js';
import { fere, poeEfeito, distE } from './combate.js';

// pé na água, saindo dela há pouco, ou debaixo de chuva
export const molhado = v => { const a = v.a, z = v.zona; if (!a || !z || (a.voa || 0) + (a.alt || 0) > .3) return false; return J.t - (a._mol ?? -99) < 4 || (J.terra?.fundo(z, v.x, v.y) || 0) > .2 || (J.climaX?.chuva || 0) > 1 && !z.l.interno; };
const marca = (v, t, c) => J.fx.numero([t], v.x, v.y - v.a.voa - v.a.alto * 1.22, c, .68), meio = v => v.y - v.a.voa - v.a.alto * .5;
// a primeira vez de cada mistura ganha uma linha pequena; depois, só o efeito
function descobre(id, t, ic) { const S = J.S; if (!S || S.vistos.includes('mix_' + id)) return; S.vistos.push('mix_' + id); rel.espera(.5).then(() => J.ui.nota(J.ui.icone(ic, 26), t, 2600)); }

const REGRA = {
  choque(de, em, m, o) {
    em.cond = J.t + .6; J.fx.onda(em.x, em.y, '#43d9ff', 2.1, .5); J.terra?.anel(em.x, em.y, 1.5, .5); marca(em, 'Choque', '#8fe8ff'); toca('raio', { forca: .6, pan: pan(em.x) }); poeEfeito(em, 'atordoar', .55); descobre('choque', 'Raio na água pega todos', 'a_baterias');
    const L = J.inimigos.filter(v => v !== em && !v.morto && !v.escondido && !v.intocavel && molhado(v) && distE(em, v) < 2.7).sort((a, b) => distE(em, a) - distE(em, b)).slice(0, 4), x = em.x, y = em.y;
    L.forEach((v, i) => rel.espera(.07 + i * .05).then(() => { if (v.morto) return; v.cond = J.t + .6; J.fx.raio(x, y - .1, v.x, v.y - .14, '#43d9ff', .32, .42); J.fx.onda(v.x, v.y, '#43d9ff', 1.3, .4); fere(de, v, m * .55, { ...o, mix: 1, forte: 0, kb: .1, som: 0, ef: null }); poeEfeito(v, 'atordoar', .45); }));
  },
  estilhaca(de, em, m, o) {
    em.ef.congelar.t = 0; const x = em.x, y = em.y, c = meio(em); marca(em, 'Estilhaço', '#c8f2ff'); toca('cristal', { forca: .8, pan: pan(x) }); toca('gelo', { forca: .5, tom: 1.3, pan: pan(x) }); J.mundo.treme(.03); J.fx.onda(x, y, '#9fe8ff', 1.5, .4); J.fx.faiscas(x, c, '#bff0ff', 22, 1.7, { tp: 7, ad: .35, tam: .06, g: 5, esp: .3 }); J.fx.faiscas(x, c, '#ffffff', 10, 1.2, { tp: 5 }); descobre('estilhaco', 'Golpe forte quebra quem está congelado', 'orbe_gelo');
    for (const v of J.inimigos) if (v !== em && !v.morto && !v.escondido && distE(em, v) - v.r < 1.35) { fere(de, v, m * .4, { ...o, mix: 1, elem: 'gelo', forte: 0, kb: .3, som: 0, ef: ['lento', 1.6] }); }
  },
  derrete(de, em) { em.ef.congelar.t = 0; if (em.ef.lento) em.ef.lento.t = 0; em.a._mol = J.t; toca('vapor', { forca: .6, pan: pan(em.x) }); J.fx.fumo(em.x, em.y - .3, '#e8f0f4', { n: 6, tam: .8, dur: 1, sobe: .9 }); },
  congela(de, em) { em.frioT = J.t + 7; poeEfeito(em, 'congelar', 1.5); toca('gelo', { forca: .6, pan: pan(em.x) }); J.fx.faiscas(em.x, meio(em), '#bff0ff', 12, 1, { tp: 7, ad: .3 }); },
};
// o que este golpe provoca: quanto rende a mais e o que acontece depois que ele entra
export function mistura(de, em, el, m, o) {
  if (em.tem('congelar')) { if (el === 'fogo') return { k: 1.15, ao: () => REGRA.derrete(de, em) }; if (o.forte) return { k: 1.5, ao: () => REGRA.estilhaca(de, em, m, o) }; return null; }
  if (el === 'raio') return J.t > (em.cond || 0) && molhado(em) ? { k: 1.3, ao: () => REGRA.choque(de, em, m, o) } : null;
  if (el === 'gelo') return J.t > (em.frioT || 0) && !em.chefe && molhado(em) ? { k: 1, ao: () => REGRA.congela(de, em) } : null;
  if (el === 'fogo' && (o.forte || o.mag || Math.random() < .35)) return { k: 1, ao: () => fogoNoMato(de, em.x, em.y, .5) }; return null;
}
export function fogoNoMato(de, x, y, r) { if (de.time !== 0 || J.x1 || J.duelo?.lut) return; if (J.terra?.incendeia(x, y, r, de) > 2) descobre('mato', 'O mato pega fogo e queima quem está nele', 'orbe_fogo'); }
