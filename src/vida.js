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
  if (d.povo) { n.oficioP = d.faz || d.fixo ? 'faz' : null; if (n.oficioP) a.pose = 'faz'; n.corre = !d.fixo && a.tem('corre'); if (d.fixo) n.pes = false; }
  else if (a.tem('medo')) { n.muda = 1; n.oficioP = a.tem('faz') && !n.id.startsWith('p_') ? 'faz' : null; if (n.oficioP) a.pose = 'faz'; }
  n.rua = n.pes && !d.heroi && !d.lut && (c.k === 'gente' || c.k === 'bip') && a.anim !== 'flutua' && a.anim !== 'parado' && !PARADOS.has(n.id) && (a.voa || 0) < .02;
}
// um lugar livre perto de casa, em linha reta e longe dos outros
function rumo(n) {
  const R = n.d.longe || (n.a.oficio ? .45 : .95), z = n.zona; if (Math.random() < .3 && distE(n, n.casa) > .3) return { ...n.casa };
  for (let i = 0; i < 7; i++) { const w = sorte(0, 6.283), r = R * sorte(.45, 1), q = { x: n.casa.x + Math.cos(w) * r, y: n.casa.y + Math.sin(w) * r * YV }; if (distE(q, n) > .3 && z.livre(q.x, q.y) && visao(z, n.x, n.y, q.x, q.y) && !J.npcs.some(o => o !== n && distE(o, q) < .62) && !J.objs.lista.some(o => o.raio && distE(o, q) < .4)) return q; }
  return null;
}
function prosa(n, v) { const t = sorte(1.2, 2.2), vira = (a, b) => { if (Math.abs(b.x - a.x) > .05) a.a.vira = b.x > a.x ? 1 : -1; }; vira(n, v); vira(v, n); n.boca = t; n.prox = t + sorte(3, 8); v.prox = t + 2.4; rel.espera(t * .6).then(() => { if (!v.vai) v.a.b?.gesticula?.(escolhe(OUVE)); }); rel.espera(t + .2).then(() => { if (!J.trava && !v.vai && Math.random() < .7) v.boca = sorte(1, 1.8); }); }

// quem tem ofício troca de pose: trabalha parado, larga tudo para conversar, corre quando a briga chega
function veste(n, d) { const a = n.a, D = n.d; if (D.fixo) return; const q = n.muda && J.combate && J.inimigos.some(v => !v.morto && !v.escondido && distE(v, n) < 5) ? a.tem('luta') ? 'luta' : 'medo' : n.foge ? 'corre' : n.vai ? D.anda || null : d < 1.7 || n.boca > 0 ? a.tem('fala') ? 'fala' : null : n.oficioP; if ((a.pose || null) !== q) a.pose = q; }
function foge(n) {
  let m = null, md = 4.2; for (const v of J.inimigos) if (!v.morto && !v.escondido) { const q = distE(v, n); if (q < md) { md = q; m = v; } } if (!m) { if (!n.vai) n.foge = 0; return; } if (n.vai) return; const w = Math.atan2((n.y - m.y) / YV, n.x - m.x);
  for (const k of [0, .6, -.6, 1.2, -1.2]) for (const r of [2.4, 1.4]) { const q = { x: n.x + Math.cos(w + k) * r, y: n.y + Math.sin(w + k) * r * YV }; if (n.zona.livre(q.x, q.y) && visao(n.zona, n.x, n.y, q.x, q.y)) { n.foge = 1; n.vai = q; if (Math.random() < .4) J.balao?.(n, escolhe(['Socorro!', 'Sai da frente!', 'Capitão, atrás de você!']), 1.8); return; } } n.foge = 0; n.a.b?.gesticula?.('medo');
}

export function vive(n, dt) {
  const a = n.a, h = J.heroi, d = distE(n, h); let vel = 0; if (n.boca > 0) { n.boca -= dt; a.fala = 1; }
  const anda = () => { const dx = n.vai.x - n.x, dy = (n.vai.y - n.y) / YV, q = Math.hypot(dx, dy); if (q < .03) n.vai = null; else { const vm = n.foge ? 2.5 : n.d.vel || .78, p = Math.min(q, vm * dt); vel = vm; n.x += dx / q * p; n.y += dy / q * p * YV; if (Math.abs(dx) > .04) a.vira = dx > 0 ? 1 : -1; } },
    pensa = () => { if ((n.prox -= dt) >= 0 || d >= 13) return;  n.prox = sorte(2.5, 7.5); if (n.rua && missoes.sinal(n.id)) { n.prox = 1; if (distE(n, n.casa) > .06) n.vai = { ...n.casa }; }      // quem tem missão espera no lugar, onde a seta aponta
    const v = !missoes.sinal(n.id) && n.gente && Math.random() < .5 && J.npcs.find(q => q !== n && q.gente && !q.vai && !(q.boca > 0) && distE(q, n) < 2.6 && distE(q, h) > 2); if (v) prosa(n, v); else if (n.rua && !missoes.sinal(n.id)) n.vai = rumo(n); };
  if (n.d.povo || n.muda) veste(n, d);
  if (n.corre && J.combate && !J.trava && !J.cena) foge(n); else n.foge = 0;
  if (n.foge) { /* corre para longe da briga */ } else if (d < 2) { n.vai = null; n.boca = 0; if (Math.abs(h.x - n.x) > .15 && !n.d.fixo) a.vira = h.x > n.x ? 1 : -1; } else if (J.trava || J.cena || J.combate) n.vai = null;
  if (n.foge || d >= 2 && !(J.trava || J.cena || J.combate)) { if (n.vai) anda(); else if (!n.foge) pensa(); }
  a.x = n.x; a.y = n.y; if (n.rua) a.passoAnim(dt, vel);
}
