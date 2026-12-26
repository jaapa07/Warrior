// Escadas: quem empurra mais ou menos para o lado dos degraus sobe (ou desce) seguindo a escada, sem precisar acertar a diagonal.
import { J } from './ctx.js';
import { YV } from './combate.js';
// [x e y do pé, x e y do alto, meia largura], na pintura
const L = {
  vulcao: [[893, 313, 967, 207, 34], [1013, 553, 927, 460, 34], [227, 533, 133, 433, 36], [440, 725, 380, 647, 30]],
  costa: [[907, 333, 860, 287, 24], [840, 287, 795, 240, 24]], cidade: [[630, 333, 553, 237, 42], [497, 210, 427, 117, 40]], ruinas: [[422, 710, 460, 650, 30]], gelo: [[787, 293, 847, 240, 34]],
  arquivo: [[385, 740, 455, 630, 60]], gruta: [[945, 510, 1010, 440, 28]], minas: [[435, 430, 485, 350, 14], [500, 310, 455, 255, 14], [735, 300, 660, 200, 20], [840, 480, 800, 410, 14]],
  raizes: [[510, 520, 565, 465, 24], [1105, 480, 1165, 400, 30], [960, 290, 895, 200, 30], [230, 540, 190, 430, 34]],
  salao: [[750, 320, 830, 230, 34], [290, 540, 225, 440, 40], [1140, 370, 1180, 290, 30]], subsolo: [[370, 740, 470, 620, 60], [620, 420, 630, 340, 34], [890, 390, 870, 330, 40], [900, 560, 960, 490, 44]], trono: [[780, 300, 790, 205, 60]],
};
export function guia(h, e) {
  const l = Math.hypot(e.x, e.y), E = L[h.zona.id]; if (!E || l < .15 || J.combate) return e; const p = h.zona.p(h.x, h.y);
  for (const [x0, y0, x1, y1, m] of E) {
    const dx = x1 - x0, dy = y1 - y0, c = Math.hypot(dx, dy), ax = dx / c, ay = dy / c, u = (p.x - x0) * ax + (p.y - y0) * ay, w = (p.y - y0) * ax - (p.x - x0) * ay; if (u < -10 || u > c + 6 || Math.abs(w) > m + 10) continue;
    const vx = e.x, vy = e.y * YV, n = Math.hypot(vx, vy), cs = (vx * ax + vy * ay) / n, s = cs < 0 ? -1 : 1; if (Math.abs(cs) < .26) return e;   // de lado na escada: anda de lado
    const k = Math.min(1, (Math.abs(cs) - .26) / .2), meio = Math.max(-.5, Math.min(.5, -w / m)) * .5;   // e puxa de leve para o meio, longe do corrimão
    const gx = ax * s - ay * meio, gy = ay * s + ax * meio, q = Math.hypot(gx, gy), rx = vx / n * (1 - k) + gx / q * k, ry = (vy / n * (1 - k) + gy / q * k) / YV, r = Math.hypot(rx, ry) || 1;
    const vai = (x, y) => { const o = Math.hypot(x, y * YV) || 1; return h.zona.livreP(p.x + x / o * 5, p.y + y * YV / o * 5); }; if (!vai(rx, ry) && vai(e.x, e.y)) return e;   // canto do corrimão: vale o que o jogador empurrou
    return { x: rx / r * l, y: ry / r * l };
  }
  return e;
}
