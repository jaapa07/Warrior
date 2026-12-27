// Amizade: sobe lutando junto, abre conversas e o golpe de dupla, que sai depois do supremo.
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, lim } from './tempo.js';
import { HEROIS, ORDEM, ELEM } from './dados/herois.js';
import { DUPLAS, GRAUS_A } from './dados/amizade.js';
import { move, fere, distE, poeEfeito, poeEscudo, cura, YV, alvosDe } from './combate.js';
import { PAPOS } from './dados/papos.js';

const ESPERA = 45;
export const chave = (a, b) => ORDEM.indexOf(a) < ORDEM.indexOf(b) ? a + '+' + b : b + '+' + a;
export const pontos = (a, b) => J.S?.amiz?.[chave(a, b)] || 0;
export const grauA = (a, b) => { const p = pontos(a, b); return GRAUS_A.filter(g => p >= g[1]).length; };
for (const k in DUPLAS) { const [a, b] = k.split('+'), d = DUPLAS[k]; PAPOS.push({ id: 'am1_' + k, q: [a, b], se: () => grauA(a, b) > 0, p: 3, f: d.a }, { id: 'am3_' + k, q: [a, b], se: S => grauA(a, b) > 2 && (S.papos || []).includes('am1_' + k), p: 3, f: d.b }); }
export const amizade = {
  // cada inimigo derrotado conta para todas as duplas em pé
  lutou(v) {
    if (v.servo || J.heroi?.disfarce) return; const S = J.S, L = vivos(), n = v.chefe ? 12 : v.elite ? 3 : 1; S.amiz ??= {};
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].id, b = L[j].id, k = chave(a, b), g = grauA(a, b); S.amiz[k] = (S.amiz[k] || 0) + n; const g2 = grauA(a, b); if (g2 > g) { const [x, y] = k.split('+'); J.ui.nota(J.ui.retrato(x, 'joinha', 26) + J.ui.retrato(y, 'joinha', 26), g2 === 2 ? `Golpe de dupla: ${DUPLAS[k].g}` : `${HEROIS[x].nome} e ${HEROIS[y].nome}: ${GRAUS_A[g2 - 1][0].toLowerCase()}`, 2400); } }
  },
  // quem entra junto no próximo supremo
  par(h) { if (!h || h.disfarce || J.t < (J.duoT || 0)) return null; let m = null, mg = 1; for (const o of J.grupo) { if (o === h || o.caido || o.fora) continue; const g = grauA(h.id, o.id); if (g > mg) { mg = g; m = o; } } return m; },
  async golpe(h, o) {
    const L = alvosDe(h).filter(v => distE(h, v) < 6); if (!L.length || h.caido || o.caido || J.trava) return; J.duoT = J.t + ESPERA; const k = chave(h.id, o.id), F = (grauA(h.id, o.id) > 2 ? 1.35 : 1), al = L.find(v => v.chefe) || L.sort((a, b) => distE(h, a) - distE(h, b))[0], c = { x: al.x, y: al.y };
    const D = [h, o], tk = D.map(v => { v.tk++; v.ocupado = 'supremo'; v.invul = 2; v.a.dir = 'lado'; v.a.alt = 0; return v.tk; }), vale = i => D[i].tk === tk[i] && !D[i].caido; J.ui?.dupla?.(h, o, DUPLAS[k].g); toca('buff'); toca('rugido', { forca: .5 }); if (h === J.heroi) { rel.lento = .3; J.mundo.cam.alvoZoom = J.zoomBase * 1.15; rel.espera(.55, 1).then(() => { rel.lento = 1; J.mundo.cam.alvoZoom = J.zoomBase; }); }
    const lado = h.x <= c.x ? 1 : -1; D.forEach((v, i) => { const s = i ? lado : -lado; J.fx.fumo(v.x, v.y - .4, v.d.cor, { n: 3, tam: .6, dur: .5 }); for (const q of [1.7, 1.2, .8]) if (v.zona.livre(c.x + s * q, c.y)) { v.poeXY(c.x + s * q, c.y); break; } v.ang = s > 0 ? Math.PI : 0; v.a.vira = -s; v.a.pose = 'ga'; J.fx.sobe(v.x, v.y, v.d.cor, 20, .5); }); await rel.espera(.24);
    for (let volta = 0; volta < 2; volta++) { toca(D[volta].d.som, { ar: 1, pan: pan(c.x) }); let u = 0; const x0 = D.map(v => v.x); D.forEach((v, i) => { if (vale(i)) { v.a.vira = v.x < c.x ? 1 : -1; v.a.pose = 'dash'; } }); await rel.anima(.17, q => { const s = q - u; u = q; D.forEach((v, i) => { if (!vale(i)) return; v.atravessa = 1; move(v, (c.x - x0[i]) * 2 * s, 0); J.fx.par({ x: v.x, y: v.y - .5, tam: .24, c: [1, .9, .7], a: .5, dur: .3 }); }); }, E.lin); D.forEach((v, i) => { v.atravessa = 0; J.fx.corte(c.x, c.y - al.a.alto * .5, .5 + i * 2.1 + volta * .5, v.d.cor, 2.5, { vira: i ? 1 : -1, g: 1.7, dur: .3 }); if (vale(i)) { v.a.pose = 'gb'; this.fere(v, c, 1.7, 2.1 * F); } }); await rel.espera(.1); }
    await rel.espera(.1); J.mundo.treme(.18); toca('explosao'); for (const v of D) { J.fx.onda(c.x, c.y, v.d.cor, v === h ? 3.4 : 2.4, .6); J.fx.coluna(c.x, c.y, v.d.cor, v === h ? 1.8 : 1.1, 1); J.fx.faiscas(c.x, c.y - .5, v.d.cor, 30, 2.2, { tp: 5 }); } D.forEach((v, i) => { if (vale(i)) { this.fere(v, c, 2.6, 3.2 * F, 1); this.extra(v, F); v.ocupado = null; v.a.pose = null; v.sup = i ? v.sup : Math.min(v.sup, 20); } });
  },
  fere(v, c, r, m, fim) { const mg = v.id === 'orc', EF = { guerreiro: ['atordoar', 1.3], barbara: ['sangrar', 5, .2], elfo: ['exposto', 6], gelo: ['congelar', 1.6], anao: ['atordoar', 1] }; for (const q of alvosDe(v)) if (distE(c, q) - q.r < r) fere(v, q, m, { mag: mg, elem: v.elem, forte: 1, supremo: 1, kb: fim ? .5 : 0, ef: fim ? EF[v.id] : undefined }); },
  extra(v, F) { if (v.id === 'orc') for (const h of vivos()) cura(h, h.st.hp * .2 * F); else if (v.id === 'anao' || v.id === 'gelo') for (const h of vivos()) poeEscudo(h, h.st.hp * .15 * F, 7); else if (v.id === 'guerreiro') for (const h of vivos()) poeEfeito(h, 'protecao', 5, .25); else poeEfeito(J.heroi, 'forca', 6, .2); },
  // linhas do menu: com quem este herói já lutou
  lista(id) { return ORDEM.filter(o => o !== id && J.S.herois[o]).map(o => { const p = pontos(id, o), g = grauA(id, o), pr = GRAUS_A[g], an = g ? GRAUS_A[g - 1][1] : 0; return { o, g, nome: g ? GRAUS_A[g - 1][0] : 'Mal se conhecem', k: pr ? lim((p - an) / (pr[1] - an), 0, 1) : 1, golpe: DUPLAS[chave(id, o)].g }; }); },
};
