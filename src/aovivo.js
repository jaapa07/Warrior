// A luta ao vivo: cada celular manda os golpes do seu lutador e só ele decide quando o seu lutador apanha.
// Assim o próprio boneco responde na hora, e o atraso da internet aparece só no do amigo. O dono da sala decide o resultado dos rounds.
import { J } from './ctx.js';
import { lim, segue } from './tempo.js';
import { YV } from './combate.js';
import { Heroi } from './heroi.js';
import { brilho } from './defesa.js';

const n = (v, a, b, p = 0) => Number.isFinite(v) ? lim(v, a, b) : p, r2 = v => Math.round(v * 100) / 100;
const EFS = ['lento', 'pressa', 'congelar', 'atordoar', 'queimar', 'veneno', 'sangrar', 'regen', 'forca', 'protecao', 'furtivo'], TRAVA = ['congelar', 'atordoar'];

// ---- o meu lutador: conta para o outro lado cada golpe que começou
export function liga(h, rede, c, k = 0, outros = []) {
  const poe = (nome, dados) => { const f = h[nome]; h[nome] = function (...a) { const tk = h.tk, sup = h.sup, x = h.x, y = h.y, e = dados(a), p = f.apply(h, a); if (e && h.tk !== tk && h.ocupado) rede.manda({ t: 'g', n: k, k: nome, x: r2(x - c.x), y: r2(y - c.y), w: r2(h.ang), s: Math.round(sup), al: h.alvo ? Math.max(0, outros.indexOf(h.alvo)) + 1 : 0, c: h.combo, ...e }); return p; }; };
  poe('ataca', () => ({})); poe('usa', a => a[0] < 4 ? { i: a[0] } : null); poe('usaClasse', () => ({})); poe('especial', a => ({ d: a[0], n: a[1] })); poe('esquiva', a => ({ dx: r2(a[0]), dy: r2(a[1]) }));
}
const GOLPE = {
  ataca(h, m) { const L = h.d.golpes.length, i = n(m.c, 0, L - 1) | 0; h.combo = i - 1; h.ultGolpe = i ? J.t : -9; const T = J.x1?.lados[0] || [], al = T[n(m.al, 0, 2) - 1]; h.ataca(al && !al.caido ? al : m.al ? J.heroi : null); },
  usa(h, m) { const i = n(m.i, 0, 3) | 0; h.cd = [0, 0, 0]; if (i === 3) h.sup = 100; h.usa(i); }, usaClasse(h) { h.cdK = 0; h.usaClasse(); },
  especial(h, m) { h.cdC = {}; const d = m.d === 'b' || m.d === 'c' ? m.d : 'livre'; h.especial(d, n(m.n, 2, 3, 2)); }, esquiva(h, m) { h.cdEsq = 0; h.esquiva(n(m.dx, -1, 1), n(m.dy, -1, 1)); },
};
const larga = h => { h.tk++; h.ocupado = null; h.fila = 0; Object.assign(h.a, { pose: null, alt: 0, rot: 0, incl: 0 }); };

// ---- o lutador do amigo na minha tela
export class Remoto extends Heroi {
  constructor(f, s) { super(f.h, s); this.time = 1; this.rival = 1; this.remoto = 1; this.acordado = 1; this.barraT = 0; this.nv = s.nv; this.hpV = this.hp; this.net = null; this.tAc = 0; }
  acorda() {} aviso() {}
  golpe(m) { const f = Object.hasOwn(GOLPE, m.k) && GOLPE[m.k]; if (!f || J.trava || this.caido) return; for (const e of TRAVA) if (this.ef[e]) this.ef[e].t = 0; larga(this); const x = this.base.x + n(m.x, -5, 5), y = this.base.y + n(m.y, -5, 5), q = Math.hypot(x - this.x, y - this.y) > 1.1 ? 1 : .6; this.x += (x - this.x) * q; this.y += (y - this.y) * q; this.ang = n(m.w, -7, 7); this.sup = n(m.s, 0, 100); this.tAc = J.t; f(this, m); }
  estado(m) {
    if (this.caido) return;
    const [x, y, mx, my, w, hp, sup, fol, df, esc, oc] = Array.isArray(m.s) ? m.s : []; if (!(m.i > (this.ultI || 0))) return; this.ultI = m.i; this.net = { x: this.base.x + n(x, -5, 5), y: this.base.y + n(y, -5, 5), mx: n(mx, -9, 9), my: n(my, -9, 9), w: n(w, -7, 7), oc: oc ? 1 : 0, t: J.t };
    this.hp = n(hp, 0, 1, 1) * this.st.hp; this.sup = n(sup, 0, 100); this.fol = n(fol, 0, 1, 1); this.escudo = n(esc, 0, 1) * this.st.hp; if (this.escudo) this.escT = 1; const antes = this.parado, ef = {}; for (const k of EFS) { const e = m.e?.[k]; if (Array.isArray(e)) ef[k] = { t: n(e[0], 0, 20), v: n(e[1], 0, 3), ac: 0, de: null }; } this.ef = ef; if (this.parado && !antes) larga(this);
    const d = df && !this.ocupado ? 1 : 0; if (d && !this.df) { this.df = 1; brilho(this); } this.df = d; this.a.incl = d ? -.07 : this.ocupado ? this.a.incl : 0;
  }
  quadro(dt) {
    this.vv = 0; const N = this.net; if (N && !J.trava && !this.caido) {
      const v = Math.min(.25, J.t - N.t + (this.rede?.atraso || 0)), tx = N.x + N.mx * v, ty = N.y + N.my * v * YV, solto = !this.ocupado || this.ocupado === 'golpe', longe = Math.hypot(tx - this.x, (ty - this.y) / YV), k = solto ? 11 : 2.5 + lim(longe - .35, 0, 1) * 11;      /* no meio de uma investida só corrige com força se as duas telas se separaram */ this.x = segue(this.x, tx, k, dt); this.y = segue(this.y, ty, k, dt);
      if (!this.ocupado) { const s = Math.hypot(N.mx, N.my); if (s > .3 && !this.parado) { this.vv = s; this.a.olha(N.mx / s, N.my / s); this.ang = Math.atan2(N.my, N.mx); } else this.a.olha(Math.cos(N.w), Math.sin(N.w) * .3); }
      else if (!N.oc && this.ocupado !== 'golpe' && J.t - this.tAc > .6 + (this.rede?.atraso || 0) * 2) larga(this);       // lá o golpe já acabou ou foi interrompido
    }
    this.pos(dt); this.hpV += (this.hp - this.hpV) * Math.min(1, dt * 4);
  }
}
// ---- o estado dos meus lutadores, umas vinte vezes por segundo
let i = 0;
export const foto = (L, c, resta) => ({ t: 'e', i: ++i, r: r2(resta), L: L.map(h => um(h, c)) });
function um(h, c) { const e = {}; for (const k of EFS) if (h.ef[k]?.t > 0) e[k] = [r2(h.ef[k].t), r2(h.ef[k].v || 0)]; return { e, s: [r2(h.x - c.x), r2(h.y - c.y), r2(h.mx), r2(h.my), r2(h.ang), Math.round(h.hp / h.st.hp * 1e4) / 1e4, Math.round(h.sup), r2(h.fol ?? 1), h.df ? 1 : 0, r2(h.escudo / h.st.hp), h.ocupado ? 1 : 0] }; }
