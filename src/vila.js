// A vila do Vale em pé: desenha as construções, abre os terrenos, constrói, colhe e senta em volta do fogo. Os textos e os números ficam em dados/vila.js.
import { J, toca } from './ctx.js';
import { rel, sorte } from './tempo.js';
import { Ator, folha } from './ator.js';
import { MAIOR } from './mundo.js';
import { objetos } from './objetos.js';
import { missoes, NPCS } from './missoes.js';
import { OBRAS, IDS, PEDE, RODAS, RODA, nivel, total, porte } from './dados/vila.js';
import { COISAS } from './dados/itens.js';
import { LUGARES } from './dados/lugares.js';

const H = 76, U = 216 / MAIOR;      // as construções crescem junto com o mundo
export const aberta = () => missoes.ativa('vl1') || missoes.feita('vl1');
const estado = () => J.S.vila ??= { n: {}, col: {} };
export const pronta = id => { const o = OBRAS[id]; return !!o.cada && nivel(id) > 0 && (J.S.vila.col?.[id] || 0) <= J.S.tempo; };
export const falta = id => Math.max(1, Math.ceil(((J.S.vila.col?.[id] || 0) - J.S.tempo) / 60));
// por que ainda não dá para erguer o próximo nível; null: dá
export function trava(id) {
  const n = nivel(id), nv = OBRAS[id].nv[n]; if (!nv) return 'completa'; if (total() < PEDE[n]) return `A vila precisa somar ${PEDE[n]} níveis de obra. Hoje tem ${total()}.`; if (id !== 'cozinha' && !missoes.feita('vl1')) return 'Primeiro a cozinha, que é de onde sai o jantar.';
  if (J.S.ouro < nv.c.ouro || nv.c.coisas.some(([c, k]) => (J.S.coisas[c] || 0) < k)) return 'Faltam materiais.'; return null;
}

let velho = null;      // a imagem já está na mão: quem é refeito não pode faltar nem um quadro
const rijo = (q, x, y, z, o = {}) => { const a = new Ator('vila', { anim: 'parado', tam: MAIOR }); if (velho) { a.m = velho.m; a.tw = velho.tw; a.th = velho.th; a.pronto = true; } a.x = x; a.y = y; a.zona = z; a.pose = q; a.rijo = 1; a.sombraF = 0; Object.assign(a, o); return a; };
// uma construção vira faixas em pé, cada uma com o pé na borda da frente: quem passa ao lado não é coberto por engano
function ergue(q, px, py, z, pe) {
  const d = folha('vila').q[q], m = z.m(px, py); return (d.f || [0]).map((f, j) => rijo(d.f && d.f.length > 1 ? `${q}_${j}` : q, m.x, m.y - f * MAIOR, z, { ...(pe ? { peF: 1e3 } : {}), ...(d.l ? { vx0: m.x + d.l[0] * MAIOR + d.w / U * j / d.f.length, vx1: m.x + d.l[0] * MAIOR + d.w / U * (j + 1) / d.f.length } : {}) }));
}
const ENFEITES = [       // aparecem sozinhos conforme a vila soma níveis
  { q: 'madeira', x: 806, y: 470, se: t => t < 11 }, { q: 'casa2', x: 803, y: 470, se: t => t >= 11, fecha: 1 }, { q: 'casa1', x: 400, y: 165, se: (t, S) => !!S.sinais.moema, fecha: 1 },
  { q: 'poco', x: 262, y: 300, se: t => t >= 5, fecha: 1 }, { q: 'sino', x: 760, y: 560, se: t => t >= 3, fecha: 1 }, { q: 'bandeira', x: 448, y: 640, se: t => t >= 14 },
];
export const vila = {
  L: [], v: '', z: null,
  // o chão embaixo de cada construção deixa de ser caminho
  bloqueia(z) {
    if (z.id !== 'vale' || !J.S.vila) return; const D = folha('vila').q, fecha = (q, x, y) => { const d = D[q], F = d.f || [0], n = F.length, larg = d.w / 216 * H, x0 = x + d.l[0] * H, fu = (d.a[0] + d.a[1]) * H; for (let j = 0; j < n; j++) { const f = F[j] * H, y1 = y - f - 2, y0 = Math.min(y1 - 6, y - fu + f); z.bloqueia(x0 + larg * j / n + 3, y0, x0 + larg * (j + 1) / n - 3, y1); } };
    for (const id of IDS) { const o = OBRAS[id], n = nivel(id); if (n && !o.campo) fecha(id + n, o.x, o.y); } for (const e of ENFEITES) if (e.fecha && e.se(total(), J.S)) fecha(e.q, e.x, e.y);
    if (z === J.mundo.atual) for (const h of J.grupo) if (!z.livre(h.x, h.y)) { const p = z.p(h.x, h.y), q = z.perto(p.x, p.y, 200), m = z.m(q.x, q.y); h.poeXY(m.x, m.y); }
  },
  refaz(z) {
    if (z.id !== 'vale' || !aberta()) { if (z.id !== this.z?.id) this.v = ''; return; } const S = J.S; estado(); const v = JSON.stringify([S.vila.n, S.sinais.moema, missoes.feita('vl1'), this.obra]); if (v === this.v && objetos.lista.some(o => o.tipo === 'vila')) return; this.v = v; this.z = z; this.bloqueia(z);
    velho = objetos.lista.find(o => o.tipo === 'vila' && o.ic?.pronto)?.ic || null; objetos.lista = objetos.lista.filter(o => o.tipo !== 'vila'); const L = objetos.lista, poe = (ats, o = {}) => ats.forEach((ic, i) => L.push({ tipo: 'vila', x: ic.x, y: ic.y, raio: 0, ic, ...(i ? {} : o) }));
    if (nivel('cozinha')) poe([rijo('chao', ...Object.values(z.m(554, 538)), z, { ordem: -99, peF: 1e3 })]);
    for (const id of IDS) this.predio(id, z, poe, L);
    for (const e of ENFEITES) if (e.se(total(), S) && missoes.feita('vl1')) { const A = ergue(e.q, e.x, e.y, z); poe(A, { quadro: this.some(e.q, A) }); }
    const f = z.perto(712, 632), m = z.m(f.x, f.y); if (missoes.feita('vl1')) L.push({ tipo: 'vila', x: m.x, y: m.y, get raio() { return J.combate || J.chefe || J.aliados.length || missoes.ativa('vl_visita') || missoes.ativa('vl_ataque') ? 0 : .8; }, rotulo: () => 'Sentar na fogueira', usa: () => this.fogueira() });
  },
  predio(id, z, poe, L) {
    const S = J.S, o = OBRAS[id], n = nivel(id), p = z.perto(o.px, o.py), m = z.m(p.x, p.y), b = z.m(o.x, o.y), so = id === 'cozinha' || missoes.feita('vl1');
    if (this.obra === id) poe(ergue('andaime', o.x, o.y, z, o.campo)); else if (n) {
      const A = ergue(id + n, o.x, o.y, z, o.campo), sm = this.some(id + n, A); const chama = id === 'cozinha' || id === 'forja', alt = { cozinha: [-.45, 2.5], forja: [.2, 2.4] }[id];
      poe(A, { quadro: dt => { sm(dt); if (alt && n > 1 && Math.random() < dt * 1.6) J.fx.fumo(b.x + MAIOR * alt[0] * (n > 2 ? 1 : .8), b.y - MAIOR * alt[1] * (n > 2 ? 1 : .8), '#d8d0c8', { n: 1, tam: .34, dur: 1.8 }); } });
      if (chama || n > 2) L.push({ tipo: 'vila', x: b.x, y: b.y - (id === 'torre' ? 2.2 * MAIOR : .5), raio: 0, get luz() { const e = 1 - (J.mundo.sol ?? 1); return e > .25 ? [1.1 * e, .66 * e, .3 * e, id === 'torre' ? 2.4 : 2.9] : null; } });
    } else if (so) poe([rijo('lote', b.x, b.y - (o.campo ? .1 : 0), z, { ordem: -1, ...(o.campo ? { peF: 1e3 } : {}) })]);
    if (!so || this.obra === id) return;
    L.push({ tipo: 'vila', obra: id, x: m.x, y: m.y, get raio() { return J.combate || J.chefe ? 0 : 1.2; }, get anel() { return !n && !missoes.feita('vl1') || pronta(id); }, cor: '#9dff8a', rotulo: () => pronta(id) ? o.pronta : n ? o.usa : 'Ver o terreno: ' + o.nome, usa: () => pronta(id) ? this.colhe(id, m) : id === 'forja' && n ? J.ui.servico('forja', { id: 'dalva' }) : J.ui.servico('vila', { id }) });
  },
  // a construção clareia quando o herói está atrás dela
  some(q, A) { const d = folha('vila').q[q], w = d.w / U, h = d.h / U, x0 = A[0].x + d.l[0] * MAIOR, n = A.length; return dt => { const t = J.heroi; if (!t) return; const j = Math.floor((t.x - x0) / w * n), c = j >= 0 && j < n && t.y < A[j].y - .02 && t.y > A[0].y + (d.f?.[0] || 0) * MAIOR - h - .1, k = c ? .42 : 1; for (const a of A) a.alfa += (k - a.alfa) * Math.min(1, dt * 7); }; },

  async constroi(id) {
    if (trava(id) || J.trava || this.obra) return; const S = J.S, o = OBRAS[id], n = nivel(id), c = o.nv[n].c, z = J.mundo.atual, b = z.m(o.x, o.y), antes = porte(); estado(); S.ouro -= c.ouro; for (const [k, q] of c.coisas) S.coisas[k] -= q; J.ui.ouro(0); S.vila.n[id] = n + 1; S.sinais['ob_' + id] = 1; if (o.cada) S.vila.col[id] = S.tempo + 60; J.jogo.salva();
    J.trava = 1; this.obra = id; J.foco = { x: b.x, y: b.y - .7 }; J.mundo.cam.alvoZoom = 1.1; try { this.refaz(z); for (let i = 0; i < 6; i++) { toca('golpe_martelo', { forca: .5, tom: .9 + Math.random() * .25 }); J.fx.poeira(b.x + sorte(-.9, .9), b.y - sorte(.1, .7), 7); J.fx.faiscas(b.x + sorte(-.7, .7), b.y - sorte(.3, 1.1), '#ffd9a0', 6, .7); await rel.espera(.36); } }
    finally { this.obra = null; objetos.refaz(); } toca('vitoria', { forca: .7 }); J.fx.poeira(b.x, b.y - .2, 24); J.fx.coluna(b.x, b.y, '#ffd76a', 1.4, 1.3); J.fx.onda(b.x, b.y, '#ffe9a8', 2.6, .8); J.ui.nota(J.ui.svg('casa'), porte() !== antes ? `${o.nv[n].n}. Agora isto é: ${porte()}` : `${o.nv[n].n}, obra ${total()} de 18`, 2400);
    await rel.espera(1.5); J.foco = null; J.mundo.cam.alvoZoom = J.zoomBase; J.trava = 0; for (const h of J.grupo) h.recalcula(); missoes.usou('obra', id); J.jogo.salva(); J.ui.rastro();
  },
  colhe(id, m) {
    const o = OBRAS[id], da = o.nv[nivel(id) - 1].da; J.S.vila.col[id] = J.S.tempo + o.cada; toca('item'); J.fx.faiscas(m.x, m.y - .3, '#9dff8a', 18, 1, { tp: 2, ad: 0 }); for (const [c, n] of da) J.jogo.ganhaCoisa(c, n); J.ui.aviso(`${o.quem}: ${da.map(([c, n]) => `${COISAS[c].n} ×${n}`).join(', ')}.`, '#c8f0a8'); J.jogo.salva();
  },
  async fogueira() {
    if (J.cena || J.trava) return; const S = J.S, ja = estado().rodas ??= [], gente = RODA(S, missoes), ok = RODAS.filter(r => (!r.se || r.se(S, missoes)) && (S.herois[r.de] || gente.includes(r.de) || r.de === 'nina' && !missoes.feita('m4')));
    const L = ok.sort((a, b) => ja.indexOf(a.id) - ja.indexOf(b.id)); await missoes.cena(c => missoes.acampa(c, { x: 678, y: 590, semFogo: 1, raio: 1.55, gente, quantas: 2, manha: .31, conversas: L.map(r => ({ de: r.de, t: r.t, f: r.f, ao: () => { const i = ja.indexOf(r.id); if (i >= 0) ja.splice(i, 1); ja.push(r.id); } })) })); J.ui.grupo(); J.jogo.salva();
  },
};
// Filó e Zeca mudam de lugar quando ganham a horta e o curral, mesmo com o poste deles ainda apagado
export function ajustaNpcs() {
  for (const [id, ob, x, y] of [['lz_filo', 'horta', 372, 486], ['lz_zeca', 'curral', 300, 566]]) { const d = NPCS[id]; if (!d) continue; const { x: ax, y: ay, se } = d; Object.defineProperties(d, { x: { get: () => nivel(ob) ? x : ax, enumerable: true, configurable: true }, y: { get: () => nivel(ob) ? y : ay, enumerable: true, configurable: true } }); d.se = (S, M) => nivel(ob, S) > 0 || se(S, M); }
}
// baús (e lascas) que a torre enxerga
export function vistos() {
  const n = nivel('torre'), S = J.S, L = []; for (const z of n > 1 ? S.visitados : ['vale']) { const l = LUGARES[z]; if (!l || l.pai) continue; for (const b of l.baus || []) if (!S.baus.includes(b.id)) L.push({ z, x: b.x, y: b.y, nome: b.s === 'comum' ? 'Baú' : 'Baú raro', ic: 'pergaminho' }); if (n > 2) (l.lascas || []).forEach(([x, y], i) => { if (!S.lascas.includes(z + i)) L.push({ z, x, y, nome: 'Lasca da Aurora', ic: 'lasca' }); }); } return L;
}
