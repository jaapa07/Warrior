// A linha de guardas: cada um tem o seu posto, avança em quem chega perto, estoca com o corpo todo, leva o troco, recua e volta para a fila. Nenhum cai: quem perde terreno é o que eles defendem.
import { J, toca, pan } from './ctx.js';
import { rel, sorte, escolhe, E } from './tempo.js';
import { distE, angE, fere, YV } from './combate.js';
import { Figurante } from './aliado.js';

const GRITO = ['Firmes!', 'Daqui ninguém passa!', 'Fechem a linha!', 'Cuidado aí do lado!', 'Ainda estou de pé!', 'Volta para o escuro!', 'Mais uma, capitão!'];
let prxGrito = 0;
const guardas = () => J.figuras.filter(f => f.casa);

export class Guarda extends Figurante {
  constructor(arte, px, py, o, z) { super(arte, px, py, o, z); this.casa = { x: this.x, y: this.y }; this.lado = o.vira || -1; this.time = 0; this.hp = 1; this.tk = 0; this.cd = sorte(.2, 1.1); this.prox = 0; this.giro = Math.random() < .5 ? 1 : -1; this.d = { cor: o.cor }; }
  tem() { return 0; }
  get st() { return this._st ??= { ...J.heroi.st, vampiro: 0, espinhos: 0, furia: 0, executa: 0, predador: 0, crit: 0, supP: 0 }; }
  quadro(dt) {
    this.mv = 0; if (this.cd > 0) this.cd -= dt; this.guarda(dt);
    if (!this.c && !this.fora) { if (J.combate && !J.trava) this.briga(dt); else { this.larga(); if (!this.oc) this.volta(dt); } }
    super.quadro(dt);
  }
  // com inimigo por perto a lança desce: outra pose pintada, a mesma pessoa
  guarda(dt) { const a = this.a, p = this.posto ??= a.pose, g = p + '_g'; if (!a.tem(g)) return; const luta = J.combate && !J.trava && !this.c; this.tg = luta ? .9 : Math.max(0, (this.tg || 0) - dt); const q = this.tg > 0 ? g : p; if (a.pose !== q) { a.pose = q; a.estica(1.05, .95, .2); } }
  larga() { const v = this.al; if (!v) return; this.al = null; v.cercado?.delete(this); if (v.quer === this) v.quer = [...(v.cercado || [])][0] || v.quer0 || null; }
  // o inimigo mais perto do posto que ainda não tem dois guardas em cima
  mira() { let m = null, md = 3.3; for (const v of J.inimigos) { if (v.morto || v.escondido || v.surge > .3 || v.zona !== this.zona) continue; const d = distE(this.casa, v) + (v.cercado?.has(this) ? -.6 : (v.cercado?.size || 0) * .7); if (d < md && ((v.cercado?.size || 0) < 2 || v.cercado.has(this))) { md = d; m = v; } } return m; }
  briga(dt) {
    let v = this.al; const vale = v && !v.morto && !v.escondido && distE(this.casa, v) < 3.9;
    if (!vale || J.t > this.prox) { this.prox = J.t + sorte(.5, .9); const n = this.mira() || (vale ? v : null); if (n !== v) { this.larga(); v = n; if (v) { this.al = v; (v.cercado ??= new Set()).add(this); if (v.quer && !(v.quer instanceof Guarda)) { v.quer0 = v.quer; v.quer = this; } } } }
    if (!v) { if (!this.oc) this.volta(dt); return; }
    const d = distE(this, v) - v.r, w = angE(this, v), cx = Math.cos(w), cy = Math.sin(w), ac = v.a.b?.ac; if (ac && ac.f === 1 && ac !== this.visto) { this.visto = ac; if (d < 1.15 && (v.alvo === this || Math.random() < .3)) return this.leva(v); }
    this.aparta(dt); if (this.oc) return; this.a.vira = v.x > this.x ? 1 : -1;
    if (d > .92) { if (distE(this, this.casa) < 2.5) this.passa(cx, cy, 2.2, dt); else this.volta(dt); } else if (this.cd <= 0) this.golpe(v); else if (d < .5) this.passa(-cx, -cy, 1.1, dt); else { if (Math.random() < dt * .7) this.giro *= -1; this.passa(-cy * this.giro, cx * this.giro, .5, dt); this.a.vira = v.x > this.x ? 1 : -1; }
  }
  passa(dx, dy, vel, dt) { const x = this.x + dx * vel * dt, y = this.y + dy * vel * dt * YV; if (!this.zona.livre(x, y)) return false; this.x = x; this.y = y; this.mv = vel; return true; }
  // ninguém luta em cima do colega nem do herói
  aparta(dt) { for (const g of [...guardas(), J.heroi]) { if (g === this || !g) continue; const dx = this.x - g.x, dy = (this.y - g.y) / YV, d = Math.hypot(dx, dy) || .01, r = g === J.heroi ? .62 : .56; if (d < r) this.passa(dx / d, dy / d, (r - d) * 5, dt); } }
  volta(dt) { const dx = this.casa.x - this.x, dy = (this.casa.y - this.y) / YV, d = Math.hypot(dx, dy); if (d < .07) { this.a.vira = this.lado; return; } const v = Math.min(1.8, .5 + d * 2); this.x += dx / d * Math.min(d, v * dt); this.y += dy / d * Math.min(d, v * dt) * YV; this.mv = v; if (Math.abs(dx) > .08) this.a.vira = dx > 0 ? 1 : -1; }
  async golpe(v) {
    const a = this.a, tk = ++this.tk, ok = () => !this.fora && tk === this.tk; this.oc = 1; this.cd = sorte(1.2, 2.2); a.b?.prepara('bate', .24); await rel.espera(.24); if (!ok()) return; a.b?.solta(); a.empurra(Math.cos(angE(this, v)) * .3, Math.sin(angE(this, v)) * .16, .26);
    const w = angE(this, v), cx = Math.cos(w), cy = Math.sin(w); J.fx.corte(this.x + cx * .5, this.y - a.alto * .42 + cy * .3, w, '#dfe9ff', .78, { vira: a.vira, dur: .16 }); toca('golpe_espada', { ar: 1, pan: pan(this.x), forca: .28 });
    if (!v.morto && !v.escondido && distE(this, v) - v.r < 1.3) fere(this, v, v.hp < v.st.hp * .2 ? 1.6 : .32, { ang: w, kb: .2, elem: 'aco' });      // quem já está por um fio, a guarda derruba
    if (J.t > prxGrito && Math.random() < .35) { prxGrito = J.t + sorte(4.5, 7); J.balao?.(this, escolhe(GRITO), 1.7); }
    await rel.espera(.32); if (ok()) this.oc = 0;
  }
  // o troco: ou apara na lança, ou sente e dá um passo atrás
  leva(v) {
    const a = this.a, tk = ++this.tk, w = angE(v, this), dx = Math.cos(w), dy = Math.sin(w), apara = Math.random() < .4, q = apara ? .16 : .4; this.oc = 1; a.vira = v.x > this.x ? 1 : -1;
    if (apara) { J.fx.faiscas(this.x - dx * .3, this.y - a.alto * .5, '#ffe2a0', 9, .9, { tp: 1, tam: .03, g: 2 }); toca('bloqueio', { pan: pan(this.x), forca: .35 }); } else { a.b?.para(); a.b?.apanha(1); a.lampeja('#ff5a4a', .6, .14); toca('impacto', { pan: pan(this.x), forca: .3 }); J.fx.poeira(this.x, this.y, 4, this.zona.l.poeira); }
    let u = 0; rel.anima(.2, k => { const s = (k - u) * q; u = k; const x = this.x + dx * s, y = this.y + dy * s * YV; if (this.zona.livre(x, y)) { this.x = x; this.y = y; } }, E.sai); rel.espera(apara ? .22 : .42).then(() => { if (tk === this.tk) this.oc = 0; });
  }
}
// a linha inteira faz o mesmo gesto, cada um no seu tempo
export function todos(gesto, f = 1, atraso = .35) { for (const g of guardas()) rel.espera(Math.random() * atraso).then(() => { if (!g.fora) g.a.b?.gesticula(gesto, f); }); }
