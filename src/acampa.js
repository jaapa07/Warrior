// Fogueira entre um capítulo e outro: todo mundo em volta do fogo, e o jogador escolhe com quem conversar.
import { J, toca } from './ctx.js';
import { rel } from './tempo.js';
import { YV } from './combate.js';
import { Figurante } from './aliado.js';
import { HEROIS, ORDEM } from './dados/herois.js';
import { GENTE } from './dados/gente.js';

const LACO = 5;
export const laco = id => J.S?.lacos?.[id] || 0;
// o: { x, y, gente: [quem mais senta], abre: falas, conversas: [{ de, t, f, se }], quantas, fecha: falas, manha }
export async function acampa(M, c, o) {
  const S = J.S, z = J.mundo.atual, m = z.m(o.x, o.y), figs = [], some = [], volta = J.grupo.map(h => [h, h.x, h.y]); J.musCena = 'acampamento'; await J.ui.cortina(true); J.cena = 2; const hora = J.mundo.hora; J.mundo.hora = .94; J.mundo.clima(0); J.horaFixa = .94; J.jogo.musica(); J.jogo.descansa();
  const roda = [...ORDEM.filter(i => S.herois[i]), ...(o.gente || [])], n = roda.length, r = o.raio || 1.18 + n * .05; for (const g of o.gente || []) { const v = J.npcs.find(q => q.id === (GENTE[g]?.npc)); if (v) { some.push([v.a, v.a.alfa, v.a.sombraF]); v.a.alfa = 0; v.a.sombraF = 0; } } for (const a of J.aliados) { some.push([a.a, a.a.alfa, a.a.sombraF]); a.a.alfa = 0; a.a.sombraF = 0; }
  roda.forEach((id, i) => { const w = -Math.PI * .5 + .5 + i / n * 6.283, p = z.p(m.x + Math.cos(w) * r, m.y + Math.sin(w) * r * YV), q = z.perto(p.x, p.y, 12), g = z.m(q.x, q.y), h = J.grupo.find(v => v.id === id), v = Math.cos(w) > 0 ? -1 : 1, d = Math.sin(w) < -.4 ? 'frente' : Math.sin(w) > .55 ? 'costas' : 'lado'; if (h) { h.poeXY(g.x, g.y); h.a.vira = v; h.a.dir = d; h.a.pose = null; } else { const f = new Figurante(GENTE[id].arte, q.x, q.y, { ...GENTE[id], vira: v }, z); if (HEROIS[id]) f.a.dir = d; figs.push(f); } });
  if (!o.semFogo) { z.fogos.push(figs.fogo = [o.x, o.y, .8]); } c.foco(m.x, m.y - .3, 1.12); J.mundo.corta(m.x, m.y - .3); await J.ui.cortina(false); if (o.abre) await c.fala(o.abre);
  let k = o.quantas ?? 3; const ouviu = new Set(); while (k > 0) {
    const L = o.conversas.filter(q => !ouviu.has(q) && (!q.se || q.se(S, M)) && (!HEROIS[q.de] || S.herois[q.de])); if (!L.length) break; const q = await J.ui.escolhe({ id: 'guerreiro', d: { nome: 'Fogueira', cor: '#ffb45a' } }, ouviu.size ? 'E agora?' : 'Quem está acordado?', [...L.slice(0, 5).map(q => [q.t, q]), ['Dormir', null]]); if (!q) break;
    ouviu.add(q); await c.fala(q.f); if (HEROIS[q.de]) { S.lacos ??= {}; if ((S.lacos[q.de] || 0) < LACO) { S.lacos[q.de] = (S.lacos[q.de] || 0) + 1; toca('buff', { forca: .5 }); J.ui.aviso(`Laço com ${HEROIS[q.de].nome}: +1% de vida, ataque e magia.`, '#ffd9a0'); for (const h of J.grupo) h.recalcula(); } } await q.ao?.(M, c); k--;
  }
  if (o.fecha) await c.fala(o.fecha); await J.ui.cortina(true); J.horaFixa = null; J.mundo.hora = o.manha ?? .29; J.mundo.clima(0); for (const f of figs) f.tira(); if (figs.fogo) z.fogos.splice(z.fogos.indexOf(figs.fogo), 1); for (const [a, v, s] of some) { a.alfa = v; a.sombraF = s; } for (const [h, x, y] of volta) { h.poeXY(x, y); h.a.dir = 'lado'; } J.trilha.length = 0; J.cena = 1; J.musCena = null; J.jogo.musica(); c.solta(); await rel.espera(.2, 1); await J.ui.cortina(false);
}
