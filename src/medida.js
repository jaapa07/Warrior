// Quanto o grupo está acima do esperado para um nível. O perigo acompanha parte do equipamento, para a luta não acabar antes de começar, e o que se veste continua valendo.
import { J } from './ctx.js';
import { HEROIS } from './dados/herois.js';
import { lim } from './tempo.js';

const ofensa = (id, s) => (id === 'orc' ? s.mag + .35 * s.atq : s.atq + .35 * s.mag) * (1 + s.crit * (.6 + (s.critDano || 0)));
const folego = s => s.hp * (1 + s.def * .021);
// um herói daquele nível, com equipamento comum e sem talentos
const padrao = (id, nv) => { const d = HEROIS[id], n = nv - 1, b = d.base, c = d.cresce, pw = (4 + nv * 1.15) * Math.min(1, nv / 5), s = { hp: b.hp + c.hp * n + pw * 3, atq: b.atq + c.atq * n, mag: b.mag + c.mag * n, def: b.def + c.def * n + pw * .5, crit: b.crit }; s[id === 'orc' ? 'mag' : 'atq'] += pw * .82; return s; };
export function mede(nv, L = J.grupo) { let a = 0, v = 0; for (const h of L) { const r = padrao(h.id, nv); a += ofensa(h.id, h.st) / ofensa(h.id, r); v += folego(h.st) / folego(r); } return L.length ? { a: a / L.length, v: v / L.length } : { a: 1, v: 1 }; }
// chefe pensado para um nível, enfrentado noutro (as cinco terras podem ser visitadas em qualquer ordem)
const TODOS = ['guerreiro', 'barbara', 'elfo'];
export function escala(nv, ref) { if (!ref || nv === ref) return { a: 1, v: 1 }; const m = (f, n) => TODOS.reduce((s, id) => s + f(id, n), 0), A = (id, n) => ofensa(id, padrao(id, n)), V = (id, n) => folego(padrao(id, n)); return { a: m(A, nv) / m(A, ref), v: m(V, nv) / m(V, ref) }; }
// multiplicadores de vida e força de quem luta contra o grupo
export function perigo(nv, chefe, L) { const m = mede(nv, L), d = J.dific || 1; return chefe ? { vida: 1.5 * lim(m.a, .75, 6) ** .92 * d, forca: 1.3 * lim(m.v, .75, 6) ** .78 * d } : { vida: 1.2 * lim(m.a, .8, 6) ** .72 * (d < 1 ? .85 : d), forca: 1.5 * lim(m.v, .8, 6) ** .74 * d }; }
