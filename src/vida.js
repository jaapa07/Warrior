// Vida dos moradores: um passeio curto perto de casa, uma conversa com o vizinho, as mãos no ofício. Quando quem joga chega perto, param e olham para ele.
import { J } from './ctx.js';
import { rel, sorte, escolhe } from './tempo.js';
import { distE, visao, YV } from './combate.js';
import { missoes } from './missoes.js';

const PARADOS = new Set(['damiao', 'estatua', 'uba', 'soneca', 'salustro', 'edran', 'juiza', 'afogada', 'frode', 'hrimgar8', 'rei8']);
const OFICIO = new Set(['marta', 'cota', 'nhoque', 'olavo', 'grum', 'brunilda', 'jacinto', 'tonho', 'tonho2', 'bento', 'barnabe', 'x_bento', 'x_gerda', 'gerda']);
const OUVE = ['sim', 'sim', 'ri', 'nao', 'olha'];

export function nasce(n) {
  const a = n.a, c = a.b?.c, d = n.d; n.casa = { x: n.x, y: n.y }; n.prox = sorte(.5, 6); n.boca = 0; n.pes = c?.pernas?.length > 0 && !d.pose && !d.invis; n.gente = c?.k === 'gente' && !d.invis; if (OFICIO.has(n.id)) a.oficio = 'trabalha';
  n.rua = n.pes && !d.heroi && (c.k === 'gente' || c.k === 'bip') && a.anim !== 'flutua' && a.anim !== 'parado' && !PARADOS.has(n.id) && (a.voa || 0) < .02;
}
// um lugar livre perto de casa, em linha reta e longe dos outros
function rumo(n) {
  const R = n.a.oficio ? .45 : .95, z = n.zona; if (Math.random() < .3 && distE(n, n.casa) > .3) return { ...n.casa };
  for (let i = 0; i < 7; i++) { const w = sorte(0, 6.283), r = R * sorte(.45, 1), q = { x: n.casa.x + Math.cos(w) * r, y: n.casa.y + Math.sin(w) * r * YV }; if (distE(q, n) > .3 && z.livre(q.x, q.y) && visao(z, n.x, n.y, q.x, q.y) && !J.npcs.some(o => o !== n && distE(o, q) < .62) && !J.objs.lista.some(o => o.raio && distE(o, q) < .4)) return q; }
  return null;
}
function prosa(n, v) { const t = sorte(1.2, 2.2), vira = (a, b) => { if (Math.abs(b.x - a.x) > .05) a.a.vira = b.x > a.x ? 1 : -1; }; vira(n, v); vira(v, n); n.boca = t; n.prox = t + sorte(3, 8); v.prox = t + 2.4; rel.espera(t * .6).then(() => { if (!v.vai) v.a.b?.gesticula?.(escolhe(OUVE)); }); rel.espera(t + .2).then(() => { if (!J.trava && !v.vai && Math.random() < .7) v.boca = sorte(1, 1.8); }); }

export function vive(n, dt) {
  const a = n.a, h = J.heroi, d = distE(n, h); let vel = 0; if (n.boca > 0) { n.boca -= dt; a.fala = 1; }
  if (d < 2) { n.vai = null; n.boca = 0; if (Math.abs(h.x - n.x) > .15) a.vira = h.x > n.x ? 1 : -1; } else if (J.trava || J.cena || J.combate) n.vai = null;
  else if (n.vai) { const dx = n.vai.x - n.x, dy = (n.vai.y - n.y) / YV, q = Math.hypot(dx, dy); if (q < .03) n.vai = null; else { const p = Math.min(q, .78 * dt); vel = .78; n.x += dx / q * p; n.y += dy / q * p * YV; if (Math.abs(dx) > .04) a.vira = dx > 0 ? 1 : -1; } }
  else if ((n.prox -= dt) < 0 && d < 13) { n.prox = sorte(2.5, 7.5); if (n.rua && missoes.sinal(n.id)) { n.prox = 1; if (distE(n, n.casa) > .06) n.vai = { ...n.casa }; }      // quem tem missão espera no lugar, onde a seta aponta
    const v = !missoes.sinal(n.id) && n.gente && Math.random() < .5 && J.npcs.find(q => q !== n && q.gente && !q.vai && !(q.boca > 0) && distE(q, n) < 2.6 && distE(q, h) > 2); if (v) prosa(n, v); else if (n.rua && !missoes.sinal(n.id)) n.vai = rumo(n); }
  a.x = n.x; a.y = n.y; if (n.rua) a.passoAnim(dt, vel);
}
