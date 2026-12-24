// Relógio do jogo: animações por promessa, com pausa de impacto e câmera lenta.
export const E = {
  lin: t => t, entra: t => t * t * t, sai: t => 1 - (1 - t) ** 3, mola: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
  vai: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, arco: t => Math.sin(t * Math.PI),
};
class Relogio {
  constructor() { this.l = new Set(); this.vel = 1; this.lento = 1; this.parado = 0; this.t = 0; }
  passo(dt) {
    let d = dt * this.vel;
    if (this.parado > 0) { this.parado -= dt; d *= .04; }
    d *= this.lento; this.t += d;
    for (const a of [...this.l]) {
      if (!this.l.has(a)) continue;
      a.t += a.real ? dt : d; const k = Math.min(1, a.t / a.dur); if (a.fn) a.fn(a.ease(k), k);
      if (k >= 1) { this.l.delete(a); a.ok(true); }
    }
    return d;
  }
  anima(dur, fn, ease = E.vai, real = 0) { return new Promise(ok => this.l.add({ t: 0, dur: Math.max(.0001, dur), fn, ease, ok, real })); }
  espera(dur, real = 0) { return this.anima(dur, null, E.lin, real); }
  congela(s) { this.parado = Math.max(this.parado, s); }
  limpa() { for (const a of this.l) a.ok(false); this.l.clear(); }
}
export const rel = new Relogio();
export const lim = (v, a, b) => v < a ? a : v > b ? b : v;
export const mis = (a, b, k) => a + (b - a) * k;
export const segue = (a, b, vel, dt) => a + (b - a) * (1 - Math.exp(-vel * dt));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const sorte = (a, b) => a + Math.random() * (b - a);
export const escolhe = l => l[Math.random() * l.length | 0];
