// Atalhos: em cada terra há uma beira de onde dá para pular de apoio em apoio e cortar caminho.
// Um vaga-lume faz o trajeto antes e mostra onde é; quem esquiva naquela direção pula. Os inimigos ficam para trás.
import { J, toca, pan } from './ctx.js';
import { rel, E, lim, mis } from './tempo.js';
import { FX } from './fx.js';
import { distE, YV } from './combate.js';
import { SALTOS } from './dados/altos.js';
import { missoes } from './missoes.js';

const BEIRA = .95;                                     // de quão perto da beira a esquiva vira pulo
const tempoDe = d => lim(d / 6.2, .17, .34), altoDe = d => .15 + d * .13;
const pontos = (z, s) => s.p.map(q => z.m(q[0], q[1]));

// o vaga-lume que mostra o caminho: espera na beira, pula de apoio em apoio, espera do outro lado e volta
class Vaga {
  constructor(z, s, k) { const P = pontos(z, s); Object.assign(this, { zona: z, P, s, k, x: P[0].x, y: P[0].y, h: .5, alto: .6, voa: 0, ordem: .5, alfa: 1, i: 0, sen: 1, t: Math.random() * 1.2, espera: 1.3, some: 1 }); }
  quadro(dt) {
    const { P } = this, n = P.length; this.t += dt; const bal = Math.sin(J.t * 3.1 + this.k * 2) * .05; if (this.espera > 0) { this.espera -= dt; this.h = .5 + bal; this.some = Math.min(1, this.some + dt * 3); return; }
    const a = P[this.i], b = P[this.i + this.sen], d = distE(a, b), T = tempoDe(d) * 1.25; this.q = (this.q || 0) + dt / T; const q = Math.min(1, this.q); this.x = mis(a.x, b.x, q); this.y = mis(a.y, b.y, q); this.h = .5 + Math.sin(q * 3.1416) * (altoDe(d) + .14);
    if (Math.random() < dt * 34) J.fx.par({ x: this.x, y: this.y - this.h, vy: .06, tam: .03, c: [1, .86, .42], a: .8, dur: .7, tp: Math.random() < .3 ? 5 : 0 });
    if (q < 1) return; this.q = 0; this.i += this.sen; J.fx.par({ x: b.x, y: b.y - .06, tam: .09, c: [1, .9, .5], a: .7, dur: .5, tp: 5 }); if (this.i > 0 && this.i < n - 1) return; if (this.s.ida) { this.i = 0; this.some = -.6; this.x = P[0].x; this.y = P[0].y; } else this.sen *= -1; this.espera = 1.5;
  }
  pintaSombra() { }
  pinta() { const k = Math.max(0, this.some) * (pulo.achou(this.z_ ??= this.zona.id + this.k) ? .55 : 1) * (.82 + .18 * Math.sin(J.t * 7 + this.k)); if (k > .02) J.fx._pinta([{ tipo: FX.brilho, x: this.x, y: this.y - this.h, w: 1.25, h: 1.25, cor: [1, .74, .3], k: .5 * k }, { tipo: FX.brilho, x: this.x, y: this.y - this.h, w: .34, h: .34, cor: [1, .97, .78], k: 1.25 * k }]); }
}

export const pulo = {
  achou: ch => !!J.S?.saltos?.includes(ch),
  total: Object.values(SALTOS).reduce((n, L) => n + L.length, 0),
  de: z => (SALTOS[z] || []).map((s, i) => z + i),
  lista(z) {
    const L = SALTOS[z.id]; this.V = null; if (!L || J.x1 || missoes.ativa('m0')) return []; this.V = L.map((s, k) => new Vaga(z, s, k));
    return this.V.map((v, k) => { const m = v.P[0], n = v.P[v.P.length - 1], o = { tipo: 'salto', x: (m.x + n.x) / 2, y: (m.y + n.y) / 2, raio: 0, ic: v, ch: z.id + k, P: v.P, get perto() { const h = J.heroi; return Math.min(distE(h, m), v.s.ida ? 99 : distE(h, n)); } }; const q = v.quadro.bind(v); v.quadro = dt => { if (distE(o, J.heroi) < 11) q(dt); }; o.quadro = () => { if (!J.combate && !J.trava && !J.S.vistos.includes('salto') && o.perto < 1.7) J.ui.dica('salto'); }; return o; });
  },
  // a esquiva perto da beira e na direção certa vira pulo
  tenta(h, dx, dy) {
    const z = h.zona, L = SALTOS[z.id]; if (!L || J.alto || J.trava || J.chefe || J.x1 || J.duelo || h.disfarce || h.carga || missoes.ativa('m0')) return false; const l = Math.hypot(dx, dy) || 1;
    for (let i = 0; i < L.length; i++) { const s = L[i], P = pontos(z, s); for (const v of s.ida ? [0] : [0, 1]) { const Q = v ? P.slice().reverse() : P, a = Q[0], b = Q[1]; if (distE(h, a) > BEIRA) continue; const ux = b.x - a.x, uy = (b.y - a.y) / YV; if ((ux * dx + uy * dy) / (Math.hypot(ux, uy) * l) < .45) continue; this.cruza(h, z, s, i, Q); return true; } } return false;
  },
  async cruza(h, z, s, i, Q) {
    const O = J.grupo.filter(c => c !== h && !c.caido && !c.fora && !c.ocupado && distE(c, Q[0]) < 5); O.forEach((c, k) => rel.espera(.2 * (k + 1)).then(() => { if (c.zona === z && !c.caido && !c.ocupado && !c.fora) this.vai(c, z, s, Q, k + 1); }));
    const ch = z.id + i, S = J.S, novo = !this.achou(ch); if (!await this.vai(h, z, s, Q, 0) || J.S !== S) return; J.trilha.length = 0;
    if (novo) { (S.saltos ??= []).push(ch); const f = Q[Q.length - 1]; toca('nivel', { forca: .4 }); J.fx.onda(f.x, f.y, '#ffd76a', 1.4, .5); J.ui.nota(J.ui.svg('bota'), 'Atalho descoberto', 2000); missoes.xpGrupo(10 + Math.max(...J.grupo.map(q => q.s.nv)) * 5); missoes.usou('atalho', ch); if (!J.corrida) J.jogo.salva(); }
  },
  // um corpo pulando de apoio em apoio; verdadeiro se chegou
  async vai(h, z, s, Q, atras) {
    const tk = ++h.tk, a = h.a, vale = () => tk === h.tk && h.zona === z && !h.caido; if (h === J.heroi) h.apeia?.(); h.ocupado = 'salto'; h.fila = 0; h.cdEsq = J.corrida ? 1.6 : .62; h.tEsq = J.t; let p = { x: h.x, y: h.y }, soma = .3; for (let k = 1; k < Q.length; k++) soma += tempoDe(distE(Q[k - 1], Q[k])) + .03; h.invul = Math.max(h.invul, soma);
    const fim = ok => { a.peF = undefined; a.alt = 0; if (tk === h.tk) { h.ocupado = null; a.pose = null; } if (h.zona === z && !z.livre(h.x, h.y)) { const c = z.p(h.x, h.y), q = z.perto(c.x, c.y), m = z.m(q.x, q.y); h.poeXY(m.x, m.y); } return ok; };
    a.dir = 'lado'; a.pose = a.tem('dash') ? 'dash' : null; a.peF = 1e3; if (atras && distE(p, Q[0]) > .6) { const T = Math.min(.5, distE(p, Q[0]) / 9), p0 = p; await rel.anima(T, q => { if (!vale()) return; h.x = mis(p0.x, Q[0].x, q); h.y = mis(p0.y, Q[0].y, q); }, E.lin); if (!vale()) return fim(false); p = { x: Q[0].x, y: Q[0].y }; }
    toca('esquiva', { forca: atras ? .25 : .65 }); J.fx.poeira(h.x, h.y, 5, z.l.poeira);
    for (let k = 1; k < Q.length; k++) {
      const b = k < Q.length - 1 || !atras ? Q[k] : { x: Q[k].x + (atras % 2 ? .3 : -.3), y: Q[k].y + .12 }, o = p, d = distE(o, b), alto = altoDe(d); a.vira = b.x >= o.x ? 1 : -1;
      await rel.anima(tempoDe(d), q => { if (!vale()) return; h.x = mis(o.x, b.x, q); h.y = mis(o.y, b.y, q); a.alt = Math.sin(q * 3.1416) * alto; }, E.lin); if (!vale()) return fim(false); a.alt = 0; p = b; this.pisa(z, b, s.q, k === Q.length - 1, atras); a.estica(1.12, .88, .14);
    }
    h.poeXY(p.x, p.y); if (!z.livre(p.x, p.y)) fim(true); if (h === J.heroi) { const e = J.entrada, l = Math.hypot(e.x, e.y); if (l > .3) { const v = h.velAtual(); h.mx = e.x / l * v; h.my = e.y / l * v; } } return fim(true);
  },
  pisa(z, m, q, fim, atras) {
    const f = atras ? .35 : 1, o = { pan: pan(m.x) }; if (fim || !q) { J.fx.poeira(m.x, m.y, 5, z.l.poeira); toca('passo', { ch: 'pedra', forca: .5 * f, ...o }); return; }
    toca('passo', { ch: 'pedra', forca: .45 * f, ...o }); if (q === 'agua') { J.terra?.respinga(m.x, m.y, 1.1); J.terra?.anel(m.x, m.y, .55, .4); } else if (q === 'lava') { J.fx.faiscas(m.x, m.y - .05, '#ff9a3a', 9, .8, { sobe: 1 }); toca('fogo', { forca: .16 * f, ...o }); } else { J.fx.faiscas(m.x, m.y - .05, '#cfeeff', 7, .7, { g: 2.4 }); toca('gelo', { forca: .14 * f, ...o }); }
  },
};
J.pulo = pulo;
