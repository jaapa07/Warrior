// Baú da Aurora: raro, brota do chão quando o grupo limpa um bando inteiro.
// Abre com suspense: três batidas, e a luz pode subir de cor em cada uma. A cor final é a raridade do que tem dentro.
import { J, toca, pan } from './ctx.js';
import { rel, sorte, escolhe, lim, E } from './tempo.js';
import { Ator, temFolha } from './ator.js';
import { cor } from './gl.js';
import { FX } from './fx.js';
import { YV } from './combate.js';
import { BASES, LENDARIOS, RARO, COR_RARO, gera, sorteiaEquip } from './dados/itens.js';

const CHANCE = .05, CERTO = 30, COMECO = 22;      // 5% por bando e garantido em até 30; o primeiro do jogo vem em até 8
const TAM = .9, FUNDO = .92, SOBE = { 3: [3, 3, 3], 5: [3, 4, 5] };

// luz do baú: clarão no chão e raios que giram devagar atrás dele
class Raios {
  constructor(o) { Object.assign(this, { o, x: o.x, y: o.y - .03, alto: 1.4, voa: 0, ordem: 0, alfa: 1, k: 0, g: 0, c: cor(COR_RARO[3]) }); }
  pintaSombra() { if (this.k > .01) J.fx._pinta([{ tipo: FX.brilho, x: this.x, y: this.y, w: 3.2, h: 3.2, cor: this.c, k: .34 * this.k, chao: 1 }]); }
  pinta() { if (this.k > .01) J.fx._pinta([{ tipo: FX.raios, x: this.x, y: this.y - .42 - this.g * .3, w: 1.9 + this.g * 1.3, h: 1.9 + this.g * 1.3, cor: this.c, k: this.k * (.9 + .1 * Math.sin(J.t * 5)), g: this.g, pe: 0 }]); }
}

export const tesouro = {
  // o último de um bando caiu: conta e, às vezes, o chão devolve um baú
  async limpou(v) {
    const S = J.S, z = v.zona; if (J.x1 || J.derrota || S.tesouro || J.modo !== 'jogo' || !temFolha('bau_raro')) return;
    const n = S.sinais.tesouro = (S.sinais.tesouro ?? COMECO) + 1; const deve = S.sinais.bausDz > 0; /* ganho na Arena do Desafio */ if (!deve && n < CERTO && Math.random() >= CHANCE) return;
    for (let i = 0; ; i++) { if (i > 14 || !await rel.espera(i ? .8 : 1.2) || J.mundo.atual !== z || J.S !== S || J.derrota || S.tesouro) return; if (!J.cena && !J.trava && !J.combate && !J.heroi.caido) break; }
    if (this.nasce(z, deve ? Math.random() < .2 && Math.max(...J.grupo.map(h => h.s.nv)) > 4 ? 5 : 4 : 0) && deve) S.sinais.bausDz--;
  },
  nasce(z, r) {
    const S = J.S, m = this.lugar(z); if (!m) return null; const p = z.p(m.x, m.y), q = Math.random(), nv = Math.max(...J.grupo.map(h => h.s.nv)); S.sinais.tesouro = 0;
    S.tesouro = { z: z.id, x: Math.round(p.x), y: Math.round(p.y), r: r || (q < .1 && nv > 4 ? 5 : q < .42 ? 4 : 3) }; const o = this.poe(z, 1); J.objs.lista.push(o, o.luzes); J.jogo.salva(); this.brota(o); return o;
  },
  // um canto livre perto do herói, com caminho aberto até lá e longe de outras coisas que se usam
  lugar(z) {
    const h = J.heroi, L = []; for (let i = 0; i < 24; i++) {
      const w = i * .2618, R = [1.35, 1.65, 1.1][i % 3], x = h.x + Math.cos(w) * R, y = h.y + Math.sin(w) * R * YV; let n = 0; for (let k = .25; k <= 1; k += .25) if (!z.livre(h.x + (x - h.x) * k, h.y + (y - h.y) * k)) n -= 20;
      for (let j = 0; j < 8; j++) if (z.livre(x + Math.cos(j * .785) * .5, y + Math.sin(j * .785) * .5 * YV)) n++; if ((J.terra?.fundo(z, x, y) || 0) > .05) n -= 6; for (const o of J.objs.lista.concat(J.npcs)) if (o.raio && Math.hypot(o.x - x, (o.y - y) / YV) < o.raio + .8) n -= 8; if (n > -15) L.push([n + Math.random(), x, y]);
    }
    if (!L.length) return null; L.sort((a, b) => b[0] - a[0]); return { x: L[0][1], y: L[0][2] };
  },
  // o objeto no mundo; volta sozinho se o grupo saiu do lugar sem abrir
  poe(z, novo) {
    const t = J.S.tesouro; if (!t || t.z !== z.id || J.x1) return null; const q = z.perto(t.x, t.y), m = z.m(q.x, q.y), a = new Ator('bau_raro', { anim: 'parado', tam: TAM }); a.x = m.x; a.y = m.y; a.zona = z; a.pose = 'fechado';
    const o = { tipo: 'tesouro', x: m.x, y: m.y, raio: novo ? 0 : 1.05, ic: a, r: t.r, rotulo: () => 'Abrir o baú da Aurora' }, R = o.luz_ = new Raios(o); o.luzes = { tipo: 'decor', x: m.x, y: m.y, raio: 0, ic: R }; o.usa = () => this.abre(o); R.k = novo ? 0 : .5;
    Object.defineProperty(o, 'luz', { get: () => R.k > .02 ? [R.c[0] * 1.2, R.c[1] * 1.2, R.c[2] * 1.2, 1.5 + R.k * .9] : null }); o.quadro = dt => { if (R.k > .1 && Math.random() < dt * 7 * R.k) J.fx.par({ x: o.x + sorte(-.42, .42), y: o.y - sorte(0, .6), vy: -sorte(.2, .5), tam: sorte(.02, .045), c: R.c, tp: Math.random() < .4 ? 5 : 0, dur: sorte(.8, 1.3) }); }; return o;
  },
  async brota(o) {
    const a = o.ic, R = o.luz_, { x, y } = o; a.agua = -1; a.alt = -FUNDO; a.sombraF = 0; toca('terremoto', { forca: .4, pan: pan(x) }); J.mundo.treme(.035); J.fx.racha(x, y, '#ffd76a', .8, 2.6); rel.anima(.9, k => { R.k = .5 * k; });
    let u = 0; await rel.anima(1.05, k => { a.alt = -FUNDO * (1 - k) + (k < 1 ? Math.sin(k * 60) * .012 : 0); a.sombraF = k; if (k - u > .07) { u = k; J.fx.poeira(x + sorte(-.4, .4), y + .03, 3); J.fx.faiscas(x + sorte(-.35, .35), y, '#8a6f4a', 3, .8, { ad: 0, tp: 7 }); } }, E.sai);
    a.agua = 0; a.alt = 0; a.estica(1.14, .84, .4); toca('impacto_pesado', { forca: .4, pan: pan(x) }); toca('cristal', { forca: .5, atraso: .08, pan: pan(x) }); J.fx.poeira(x, y, 12); J.fx.onda(x, y, COR_RARO[3], 1.5, .6); o.raio = 1.05;
  },
  async abre(o) {
    if (o.foi) return; o.foi = 1; o.raio = 0; const S = J.S, z = J.mundo.atual, a = o.ic, R = o.luz_, { x, y, r } = o, vale = () => J.mundo.atual === z && J.S === S && J.objs.lista.includes(o), cam = J.mundo.cam;
    if (!J.cena) cam.alvoZoom = J.zoomBase * 1.2; const P = SOBE[r] || (Math.random() < .5 ? [3, 3, 4] : [3, 4, 4]); let c = 3; toca('ui_toque');
    for (let i = 0; i < 3; i++) {
      if (!await rel.espera(i ? .3 + i * .1 : .12) || !vale()) return; const sobe = P[i] > c; c = P[i]; R.c = cor(COR_RARO[c]); const f = i + 1;
      toca('impacto_pesado', { forca: .3 + i * .12, tom: .85 + i * .12, pan: pan(x) }); toca('cristal', { forca: .3 + i * .14, tom: .8 + i * .18 + (sobe ? .15 : 0), pan: pan(x) }); if (sobe) toca('buff', { forca: .5, tom: c === 5 ? 1.2 : 1 });
      J.mundo.treme(.012 * f + (sobe ? .02 : 0)); a.estica(1.06 + .03 * f, .94 - .04 * f, .34); a.lampeja(COR_RARO[c], .25 + .12 * f, .3); J.fx.onda(x, y, COR_RARO[c], .9 + .3 * f, .45); J.fx.faiscas(x, y - .5, COR_RARO[c], 5 + 5 * f, .8 + .25 * f); const k0 = R.k, k1 = .55 + .15 * f + (c - 3) * .1;
      rel.anima(.34, k => { const q = 1 - k; a.rot = Math.sin(k * 26) * .045 * f * .7 * q; a.alt = Math.abs(Math.sin(k * 6.3)) * .035 * f * q; R.k = k0 + (k1 - k0) * k + .5 * Math.sin(k * 3.14); R.g = .12 * f; });
    }
    if (!await rel.espera(r === 5 ? .85 : .5) || !vale()) return;      // o silêncio antes de abrir
    const C = COR_RARO[r], nv = J.objs.nv(o) + 1, it = this.premio(r, nv); a.rot = 0; a.alt = 0; a.pose = 'aberto'; a.estica(1.22, .74, .5); toca('bau', { pan: pan(x) }); toca('nivel', { forca: .4 + .15 * (r - 3) }); if (r === 5) toca('vitoria', { forca: .7, atraso: .25 }); J.mundo.treme(.03 + .02 * (r - 3)); S.estat.baus++;
    J.fx.coluna(x, y, C, 1.1 + .2 * (r - 3), 1.2); J.fx.onda(x, y, C, 2.2 + .5 * (r - 3), .8); J.fx.faiscas(x, y - .4, C, 30 + 14 * (r - 3), 1.7); J.fx.faiscas(x, y - .4, '#fff2c0', 16, 1.3, { tp: 5 }); J.objs.moedas(x, y, Math.round(30 * (1 + nv * .22) * sorte(.9, 1.3)), 9); rel.anima(.4, k => { R.k = 1.1; R.g = .35 + .65 * k; });
    const ic = J.objs.icone(it.b, { x, y: y + .02 }, z, { h: .1, alt: .3, cor: C, brilha: 0, boia: .03, ordem: .02, frente: 1 }), e = { tipo: 'decor', x, y, raio: 0, ic }; J.objs.lista.push(e); J.ui.nomeGrande(it.nome, RARO[r], 0, 1);
    await rel.anima(.55, k => { ic.h = .1 + .72 * k; ic.alt = .3 + .55 * k; }, E.mola); const ok = await rel.espera(r === 5 ? 1.7 : 1.25), i = J.objs.lista.indexOf(e); if (i >= 0) J.objs.lista.splice(i, 1);
    S.tesouro = null; if (!ok || !vale()) { J.jogo.ganhaEquip(it); return; } ic.h = .5; J.objs.chao.push({ tipo: 'item', it, r, x, y: y + .02, alt: ic.alt, vx: 0, vy: 0, va: 1.2, t: .6, ic }); if (!J.cena) cam.alvoZoom = J.zoomBase;
    rel.anima(1.6, k => { R.k = 1.1 * (1 - k); }); await rel.espera(4.5); if (!vale()) return; a.agua = -1; J.fx.racha(x, y, '#8a6f4a', .6, 1.4); toca('terremoto', { forca: .2, pan: pan(x) }); let u = 0; await rel.anima(1.1, k => { a.alt = -FUNDO * k; a.sombraF = 1 - k; if (k - u > .1) { u = k; J.fx.poeira(x + sorte(-.4, .4), y + .03, 3); } }, E.entra); J.objs.lista = J.objs.lista.filter(q => q !== o && q !== o.luzes);
  },
  // lendário que o grupo ainda não tem; se já tem todos, sai um épico
  premio(r, nv) {
    const S = J.S; if (r === 5) { const L = LENDARIOS.filter(b => (!BASES[b].de || S.herois[BASES[b].de]) && !S.mochila.some(q => q.b === b) && !Object.values(S.herois).some(h => Object.values(h.eq).some(q => q?.b === b))); if (L.length) return gera(escolhe(L), nv); r = 4; }
    return gera(sorteiaEquip(nv, 0, S.grupo).b, nv, r);
  },
};
J.tesouro = tesouro;
