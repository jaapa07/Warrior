// Gestos de quem não é herói: troca o peso do pé, olha em volta, acena, coça a cabeça, ri, se assusta. Cada um toca por cima da respiração.
import { lim } from './tempo.js';
const { sin, abs, PI } = Math, suave = (a, b, v) => { const k = lim((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const onda = (k, a = .2, b = .78) => suave(0, a, k) * (1 - suave(b, 1, k));
// f(boneco, força, andamento 0..1, segundos, pés, soltura dos braços a e b); + no braço sobe, + no tronco e na cabeça vai para trás
const G = {
  peso: { d: 1.9, f(B, e, k, t, ps) { const l = B.lado, i = l > 0 ? 1 : 0, p = sin(PI * lim((k - .08) / .3, 0, 1)), v = sin(PI * lim((k - .66) / .3, 0, 1)), H = B.c.passada; B.rx += l * .045 * e; B.gira('t', -l * B.c.D * .05 * e); B.gira('c', l * B.c.D * .07 * e); if (ps[i]) { ps[i].y -= H * .09 * (p + v); ps[i].x -= l * .03 * (p - v); } B.gira('ba', .06 * e); B.gira('bb', -.05 * e); } },
  olha: { d: 2.6, f(B, e, k) { const s = sin(k * PI * 2); B.gira('c', s * .17 * e); B.gira('t', s * .06 * e); B.rx += s * .018 * e; } },
  aceno: { d: 1.9, br: .6, f(B, e, k, t, ps, A) { const l = A.a > A.b ? 'a' : 'b'; B.gira('b' + l, .3 * e); B.gira('a' + l, (.5 + sin(t * 11) * .2) * e); B.gira('c', .07 * e); B.gira('t', .05 * e + sin(t * 11) * .012 * e); } },
  coca: { d: 2.1, br: .6, f(B, e, k, t, ps, A) { const l = A.a > A.b ? 'a' : 'b'; B.gira('b' + l, .22 * e); B.gira('a' + l, (.55 + sin(t * 17) * .06) * e); B.gira('c', -.12 * e + sin(t * 17) * .012 * e); B.gira('t', -.03 * e); } },
  estica: { d: 2.3, f(B, e, k, t, ps, A) { B.gira('t', .11 * e); B.gira('c', .13 * e); for (const l of ['a', 'b']) { B.gira('b' + l, .22 * e * A[l]); B.gira('a' + l, .18 * e * A[l]); } const i = B.c.ix.t; if (i !== undefined) B.sy[i] *= 1 + .035 * e; } },
  suspira: { d: 2, f(B, e, k) { const i = B.c.ix.t, s = sin(k * PI * 2); if (i !== undefined) B.sy[i] *= 1 + s * .028; B.gira('c', (k < .5 ? .05 : -.13) * e); B.ry += max0(-s) * .012; B.gira('t', -max0(-s) * .05); } },
  sim: { d: 1.2, f(B, e, k) { const s = sin(k * PI * 5); B.gira('c', s * .1 * e - .04 * e); B.gira('t', s * .018 * e); } },
  nao: { d: 1.3, f(B, e, k) { const s = sin(k * PI * 6); B.gira('c', s * .08 * e); B.rx += s * .012 * e; B.gira('t', -s * .03 * e); } },
  ri: { d: 1.7, f(B, e, k, t, ps, A) { const s = abs(sin(t * 13)); B.gira('t', (.07 + s * .035) * e); B.gira('c', (.13 - s * .06) * e); B.ry -= s * .014 * e; for (const l of ['a', 'b']) B.gira('a' + l, .25 * e * A[l]); } },
  bate: { d: 1.8, f(B, e, k, t, ps) { const s = max0(sin(t * 9)), i = B.lado > 0 ? 0 : 1; if (ps[i]) { ps[i].y -= s * B.c.passada * .1 * e; ps[i].r -= s * .25 * e; } B.gira('t', .02 * e); B.gira('c', -.05 * e); } },
  viva: { d: 1.5, f(B, e, k, t, ps, A) { const h = abs(sin(k * PI * 3)) * .1 * e; B.ry -= h; for (const p of ps) p.y -= h * .92; for (const l of ['a', 'b']) { B.gira('b' + l, .34 * e * A[l]); B.gira('a' + l, .36 * e * A[l]); } B.gira('c', .13 * e); B.gira('t', .07 * e); } },
  susto: { d: 1.1, f(B, e, k, t, ps, A) { const w = 1 - suave(0, .25, k); B.rx -= B.c.D * .07 * e; B.ry += .03 * e - w * .05 * (k > .01 ? 1 : 0); B.gira('t', .15 * e); B.gira('c', .1 * e + sin(t * 40) * .012 * e); for (const l of ['a', 'b']) { B.gira('b' + l, .26 * e * A[l]); B.gira('a' + l, .4 * e * A[l]); } } },
  medo: { d: 2.4, f(B, e, k, t, ps, A) { B.ry += .05 * e; B.rx += sin(t * 44) * .005 * e; B.gira('t', -.09 * e); B.gira('c', -.1 * e + sin(t * 37) * .014 * e); for (const l of ['a', 'b']) B.gira('a' + l, .5 * e * A[l]); } },
  trabalha: { d: 3, br: .45, f(B, e, k, t, ps, A) { const l = A.a > A.b ? 'a' : 'b', w = sin(t * 5.2); B.gira('t', -.07 * e + w * .02 * e); B.gira('c', -.12 * e); B.gira('b' + l, (.3 + w * .16) * e); B.gira('a' + l, (.45 + sin(t * 5.2 - .8) * .26) * e); B.rx += w * .006 * e; } },
};
const max0 = v => v > 0 ? v : 0, SOZINHO = ['peso', 'peso', 'olha', 'olha', 'suspira', 'coca', 'estica', 'bate', 'aceno', 'trabalha'];
export const temGesto = n => !!G[n];
export function comeca(B, n, f = 1) { const g = G[n]; if (!g || B.gs?.n === n && B.gs.t < g.d * .7) return 0; B.gs = { n, t: 0, f }; B.lado = Math.random() < .5 ? 1 : -1; return g.d; }
export function vive(B, a, t, an, dt, ps, livre) {
  const F = B.c.f, A = B.sol ??= { a: F.ma ?? 1, b: F.mb ?? 1 }, sentado = !B.c.pernas.length;
  if (!B.gs && livre && an < .05) { B.gz = (B.gz ?? .4 + Math.random() * 3) - dt; if (B.gz <= 0) { B.gz = 1.6 + Math.random() * 3.6; const n = a.oficio && Math.random() < .5 ? a.oficio : SOZINHO[Math.random() * SOZINHO.length | 0], g = G[n]; if (!(sentado && (n === 'peso' || n === 'bate' || n === 'estica')) && Math.max(A.a, A.b) >= (g.br || 0) && n !== B.ug) { B.ug = n; comeca(B, n); } else B.gz = .2; } }
  const q = B.gs; if (!q) return; const g = G[q.n]; q.t += dt; const k = q.t / g.d; if (k >= 1 || !livre && q.t > .1 && !q.firme) { B.gs = null; return; } g.f(B, onda(k) * q.f * (1 - an * .8), k, t, sentado ? [] : ps, A);
}
