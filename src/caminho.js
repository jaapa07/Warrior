// Caminhos pelo chão: por onde um morador anda, um fugitivo corre e um rastro passa.
import { GRADE, GX, GY } from './mundo.js';

const fila = new Int32Array(GX * GY), veio = new Int32Array(GX * GY);
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const lim = (v, n) => Math.max(0, Math.min(n - 1, v / GRADE | 0)), ind = p => lim(p.y, GY) * GX + lim(p.x, GX);
export function reta(z, a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / GRADE * 1.5); for (let i = 1; i < n; i++) if (!z.livreP(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; }

// lista de pontos da pintura entre dois lugares, já sem voltas à toa; nulo se não houver passagem
export function caminho(z, ax, ay, bx, by) {
  const a = z.perto(ax, ay), b = z.perto(bx, by), ia = ind(a), ib = ind(b); if (ia === ib) return [a, b]; veio.fill(-1); let p = 0, q = 0; fila[q++] = ib; veio[ib] = ib;
  while (p < q) { const k = fila[p++]; if (k === ia) break; const i = k % GX, j = k / GX | 0; for (const [dx, dy] of DIR) { const x = i + dx, y = j + dy; if (x < 0 || y < 0 || x >= GX || y >= GY) continue; const n = y * GX + x; if (!z.g[n] || veio[n] >= 0 || (dx && dy && (!z.g[j * GX + x] || !z.g[y * GX + i]))) continue; veio[n] = k; fila[q++] = n; } }
  if (!(veio[ia] >= 0)) return null; const L = [a]; for (let k = veio[ia]; k !== ib; k = veio[k]) L.push({ x: (k % GX + .5) * GRADE, y: ((k / GX | 0) + .5) * GRADE }); L.push(b);
  const R = [a]; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 90); while (j > i + 1 && !reta(z, L[i], L[j])) j -= j - i > 12 ? 4 : 1; R.push(L[j]); i = j; } return R;
}
// o mesmo caminho, passando por vários pontos
export function trilha(z, P) { const R = []; for (let i = 0; i < P.length - 1; i++) { const c = caminho(z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]) || [{ x: P[i][0], y: P[i][1] }, { x: P[i + 1][0], y: P[i + 1][1] }]; R.push(...(i ? c.slice(1) : c)); } return R; }
// comprimento e ponto a uma distância do começo (em alturas de herói)
export function mede(z, L) { let s = 0; const D = [0]; for (let i = 1; i < L.length; i++) { s += Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y) / z.H; D.push(s); } return { L, D, s, z }; }
export function em(c, d) { const { L, D, z } = c; let i = 1; while (i < L.length - 1 && D[i] < d) i++; const a = L[i - 1], b = L[i], k = Math.max(0, Math.min(1, (d - D[i - 1]) / ((D[i] - D[i - 1]) || 1))), m = z.m(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k); m.ang = Math.atan2(b.y - a.y, b.x - a.x); return m; }
