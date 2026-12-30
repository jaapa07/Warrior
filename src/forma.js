// Forma da Aurora: o supremo de Auren acende o capitão inteiro. Cada terra iluminada faz a forma durar mais.
import { J, toca } from './ctx.js';
import { rel, sorte } from './tempo.js';
import { Ator, temFolha } from './ator.js';
import { poeEfeito, fere, distE, atira } from './combate.js';

const COR = '#ffd76a', PRECISA = 5, PAVOR = 3.2, FIM = 2.6;
// quem tem medo desta luz: bicho miúdo e sombra. Chefe, elite e grandalhão continuam vindo
const miudo = v => v.acordado && !v.morto && !v.escondido && !v.chefe && !v.elite && !v.fixo && !v.duelo && v.est !== 'volta' && (v.d.tam <= .8 || v.id === 'sombra');
let ator = null;
const pega0 = () => ator ??= temFolha('aurora') ? new Ator('aurora', { cor: COR }) : null;
export const forma = {
  luzes: () => Object.keys(J.S?.luzes || {}).length, precisa: PRECISA,
  tem: () => !!J.S && (forma.luzes() >= PRECISA || !!J.S.sinais.forma),
  dura: () => 9 + (J.S?.herois.guerreiro?.eq?.arma?.b === 'aurora_espada' ? 4 : 0) + 2 * Object.keys(J.S?.sinais || {}).filter(k => k.startsWith('claro_')).length,
  busca(ja) { if (ja || this.tem()) pega0(); },
  liga(h, dura) {
    const n = pega0(); if (!n?.pronto || h.forma) return false; const a = h.a, D = dura || this.dura(); h.forma = { t: D, D, d: a.d, m: a.m, tw: a.tw, th: a.th, tam: a.tam, anim: a.anim, p: 0 };
    a.d = n.d; a.m = n.m; a.tw = n.tw; a.th = n.th; a.tam *= 1.14; a.anim = 'flutua'; a.dir = 'lado'; a.voa = .07; a.lampeja('#fff3c4', 1, .5); a.estica(.7, 1.35, .45);
    poeEfeito(h, 'forca', D, .35); poeEfeito(h, 'protecao', D, .3); poeEfeito(h, 'pressa', D); J.fx.coluna(h.x, h.y, COR, 1.8, 1.7); J.fx.onda(h.x, h.y, COR, 3.8, .8); J.fx.faiscas(h.x, h.y - .6, COR, 44, 1.8, { tp: 5 }); toca('nivel'); toca('raio', { forca: .5 }); J.mundo.treme(.14); J.ui?.nomeGrande?.('Forma da Aurora', 'A luz luta com você', 1);
    J.ui?.rosto?.(h);
    for (const v of pegaPerto(h, 2.4)) fere(h, v, 1.4, { forte: 1, kb: 1.1, supremo: 1, ef: ['atordoar', 1] }); return true;
  },
  desliga(h, quieto) { const f = h.forma; if (!f) return; h.forma = null; const a = h.a; a.d = f.d; a.m = f.m; a.tw = f.tw; a.th = f.th; a.tam = f.tam; a.anim = f.anim; a.voa = 0; a.claro = 1; h.sup = 0; J.ui?.rosto?.(h); for (const k of ['forca', 'protecao', 'pressa']) if (h.ef[k]) h.ef[k].t = 0; if (!quieto) { a.lampeja('#fff3c4', .9, .4); J.fx.onda(h.x, h.y, COR, 1.6, .5); J.fx.faiscas(h.x, h.y - .5, COR, 18, 1, { tp: 5 }); } },
  quadro(h, dt) {
    const f = h.forma; if (!f) return; if (h.caido || J.cena) return this.desliga(h, J.cena); if (!J.trava) f.t -= dt; h.sup = Math.max(0, 99 * f.t / f.D); if (f.t <= 0) return this.desliga(h);
    // no fim ela pisca como lampião sem óleo, cada vez mais rápido
    let b = 1; if (f.t < FIM) { const q = Math.sin((FIM - f.t) ** 1.5 * 8), n = q > 0 ? 1 : 0; b = 1 - .45 * Math.max(0, q); if (n && !f.pisca) toca('cristal', { forca: .3, tom: .62 + .1 * f.t }); f.pisca = n; } h.a.claro = b;
    if (!J.x1) for (const v of J.inimigos) if (miudo(v) && J.t > (v.medo || 0) && distE(h, v) < PAVOR) { v.foge = sorte(.75, 1.2); v.medo = J.t + v.foge + sorte(.5, .8); v.a.estica(1.12, .86, .22); }
    J.mundo.luz(h.x, h.y - .5, 3.4 * b, [1.25, 1, .5], .8 * b); f.p += dt; if (f.p > .05) { f.p = 0; J.fx.par({ x: h.x + Math.random() * .9 - .45, y: h.y - Math.random() * 1.1, vy: -.7, tam: .03 + Math.random() * .04, c: [1, .84, .4], tp: Math.random() < .3 ? 5 : 0, dur: .7 }); }
  },
  // cada terceiro golpe solta uma lâmina de luz
  golpe(h, forte, al) { if (h.forma && forte) { atira(h, 'fogo', h.ang, 1.1, { mag: 1, elem: 'fogo', forte: 1, segue: al, vel: 8, r: .34 }); J.fx.onda(h.x + Math.cos(h.ang) * .6, h.y, COR, 1.5, .35); } },
};
const pegaPerto = (h, r) => J.inimigos.filter(v => !v.morto && !v.escondido && distE(h, v) < r + v.r);
