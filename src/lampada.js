// A lamparina da avó da Nina: não machuca ninguém, só mostra. Com ela erguida, as pegadas brilham e a sombra errada aparece em quem está possuído.
import { J, toca } from './ctx.js';
import { segue, sorte } from './tempo.js';

export const lampada = {
  on: 0, k: 0, falta: 0,                     // k: 0 abaixada … 1 erguida; falta: a etapa pede a lamparina
  tem() { const S = J.S; return !!S && (!!S.sinais.lampada || S.feitas.includes('v1')) && !J.heroi?.disfarce && !(J.breu >= 1); },
  acesa() { return this.k > .5; },
  troca(v = !this.on) { if (!this.tem() || J.trava || J.cena || J.combate) return; this.on = v ? 1 : 0; toca(v ? 'equipar' : 'ui_volta', { forca: .5 }); if (v) { J.fx.onda(J.heroi.x, J.heroi.y, '#ffd98a', 2.2, .6); J.fx.faiscas(J.heroi.x, J.heroi.y - .8, '#ffe2a0', 12, .8, { tp: 5 }); } J.ui.lampada(); },
  quadro(dt) {
    const h = J.heroi, z = J.mundo.atual, pode = this.on && this.tem() && !J.combate && !J.cena && !h.caido; if (this.on && !this.tem()) this.on = 0; this.k = segue(this.k, pode ? 1 : 0, 9, dt);
    if (this.k < .02) { if (this.ic) { const i = J.extras.indexOf(this.ic); if (i >= 0) J.extras.splice(i, 1); this.ic = null; } return; }
    if (!this.ic || this.z !== z || !J.extras.includes(this.ic)) { if (this.ic) { const i = J.extras.indexOf(this.ic); if (i >= 0) J.extras.splice(i, 1); } this.z = z; this.ic = J.objs.icone('lanterna', { x: h.x, y: h.y }, z, { h: .4, cor: '#ffd98a', brilha: 1, boia: .012, alt: .8 }); J.extras.push(this.ic); }
    const i = this.ic, v = h.a.vira > 0 ? 1 : -1; this.lado = segue(this.lado ?? v, v, 12, dt); i.x = h.x + this.lado * .36; i.y = h.y + .02; i.alt = h.a.alto * (.42 + .28 * this.k); i.alfa = this.k; i.quadro?.(dt);
    if (Math.random() < dt * 7 * this.k) J.fx.par({ x: i.x + sorte(-.9, .9), y: h.y - sorte(0, 1.1), vy: -sorte(.05, .25), tam: sorte(.012, .03), c: [1, .85, .5], tp: 5, dur: 1.3 });
  },
  luz() { if (this.k < .02) return; const h = J.heroi, p = .95 + .05 * Math.sin(J.t * 7.3) * Math.sin(J.t * 3.1); J.mundo.luz(h.x + (this.lado || 0) * .3, h.y - .5, 5.4, [1.25, .92, .5], .95 * this.k * p); },
};
