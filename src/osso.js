// Esqueleto dos personagens: a pintura é partida em camadas presas a ossos, e o corpo se mexe o tempo todo em vez de trocar de quadro.
import { G, prog, poe } from './gl.js';
import { lim, mis } from './tempo.js';
import { vive, comeca } from './gestos.js';

const MAX = 32, TAU = Math.PI * 2, { sin, cos, abs, hypot, atan2, PI } = Math;
const max0 = v => v > 0 ? v : 0, suave = (a, b, v) => { const k = lim((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const volta = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; }, frente = a => { while (a > 4.2) a -= TAU; while (a < -2.1) a += TAU; return a; };      // frente: gira pelo lado de fora do corpo, nunca por dentro

export const V_OSSO = `in vec2 a;layout(location=1) in vec2 uv;layout(location=2) in vec4 oi;layout(location=3) in vec4 op;uniform vec4 C;uniform vec2 P,O,esc,tf;uniform vec3 B[${MAX * 2}];uniform float alt,Hz,vira,nat,rot,incl,t,pano,sombra,sk,sh;out vec2 u,q;out float hy,ha;
void main(){
  u=uv/tf;hy=clamp(-a.y,0.,1.5);vec3 r=vec3(a,1.);vec2 l=vec2(0.);
  for(int i=0;i<4;i++){int j=int(oi[i])*2;l+=op[i]*vec2(dot(B[j],r),dot(B[j+1],r));}
  if(sombra<.5){
    float longe=smoothstep(.2,.55,abs(a.x))*smoothstep(1.05,.3,hy);l.x+=pano*longe*sin(t*5.2+hy*7.+a.x*4.)*.014;l.y+=pano*longe*sin(t*4.1+a.x*9.)*.01;
    l.x-=incl*l.y*nat;l*=esc;l.x*=vira;float s=sin(rot*vira),k=cos(rot*vira);l=mat2(k,s,-s,k)*l;l.y-=alt;
  }else{l*=esc;l.x*=vira;float s=sin(rot*vira),k=cos(rot*vira);l=mat2(k,s,-s,k)*l;l=vec2(l.x*(1.-alt*.25)-l.y*sk,l.y*sh+alt*.12);}
  ha=-l.y;vec2 m=P+l;q=(m-O)*Hz;gl_Position=vec4((m-C.xy)*C.zw,0.,1.);
}`;

// ---- malha: grade por camada, com o peso de cada osso pela distância
function malha(tiras) {
  const v = [], id = [];
  for (const { r, o, L, s, cel } of tiras) {
    const nx = Math.max(1, Math.ceil(r[2] / cel)), ny = Math.max(1, Math.ceil(r[3] / cel)), b0 = v.length / 12;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const fx = i / nx, fy = j / ny, x = o.x + o.w * fx, y = o.y + o.h * fy; let D = L.map(b => [b.i, segm(x, y, b)]).sort((p, q) => p[1] - q[1]).slice(0, 4); const m = D[0][1]; let S = 0; D = D.map(([i, d]) => { const k = lim(1 - (d - m) / s, 0, 1), w = k * k * (3 - 2 * k); S += w; return [i, w]; }); while (D.length < 4) D.push([0, 0]);
      v.push(x, y, r[0] + r[2] * fx, r[1] + r[3] * fy, ...D.map(q => q[0]), ...D.map(q => q[1] / S));
    }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b0 + j * (nx + 1) + i, b = a + nx + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const gl = G.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  [[0, 2, 0], [1, 2, 2], [2, 4, 4], [3, 4, 8]].forEach(([l, n, of]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 48, of * 4); });
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id), gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, n: id.length };
}
function segm(x, y, b) { const dx = b.x2 - b.x, dy = b.y2 - b.y, k = lim(((x - b.x) * dx + (y - b.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return hypot(x - b.x - dx * k, y - b.y - dy * k); }

const cache = new Map(), POSE = new Set(['ga', 'gb', 'ga2', 'gb2', 'mag', 'dash', 'dor', 'sopra', 'fa', 'fb', 'fc', 'ta', 'tb', 'tc']);
export const temOsso = d => !!d.es;
// lê a ficha do esqueleto e monta o que não muda: ossos em repouso, pernas, correntes (capa, rabo, orelha) e malhas
export function corpo(d, Q) {
  if (cache.has(Q)) return cache.get(Q); const E = Q.es, un = Q.un || d.un, X = v => (v - Q.px) / un, Y = v => (v - Q.py) / un;
  const O = E.b.map(([n, p, x, y, x2, y2], i) => { const o = { n, p, i, x: X(x), y: Y(y), x2: X(x2), y2: Y(y2) }; o.L = hypot(o.x2 - o.x, o.y2 - o.y) || .001; o.a = atan2((o.x2 - o.x) * E.D, o.y2 - o.y); return o; }), ix = {}; O.forEach(o => ix[o.n] = o.i);      // a: direção em repouso; 0 = para baixo, 90° = para a frente, 180° = para cima
  const tiras = E.c.map(([ax, ay, w, h, ox, oy, L, s, k = 1]) => ({ r: [ax, ay, w, h], o: { x: X(ox), y: Y(oy), w: w / k / un, h: h / k / un }, L: L.map(i => O[i]), s: s || .05, cel: un * .045 * k }));
  const c = { O, ix, D: E.D, k: E.k, jeito: E.j || 'soco', arma: E.w || 'A', f: E.f || {}, m: malha(tiras), ms: E.s ? malha([{ r: E.s.slice(0, 4), o: { x: X(E.s[4]), y: Y(E.s[5]), w: E.s[2] / E.s[6] / un, h: E.s[3] / E.s[6] / un }, L: O.filter(o => o.n[0] !== '_'), s: .13, cel: un * .08 * E.s[6] }]) : null };
  c.pernas = (E.p || []).map(([co, ca, pe, fase, f = 1, px, py, r0 = 0]) => { const a = O[ix[co]], b = O[ix[ca]], p = pe ? O[ix[pe]] : null, tx = b.x2, ty = b.y2, z = (b.x - a.x) * (ty - a.y) - (b.y - a.y) * (tx - a.x), jo = f < 0 ? -E.D : abs(z) < a.L * b.L * .12 ? E.D : Math.sign(z); f = abs(f); return { a, b, p, fase, f, tx: px === undefined ? tx : X(px), ty: py === undefined ? ty : Y(py), jo, comp: a.L + b.L, r0: r0 * GR, d0: hypot(tx - a.x, ty - a.y) }; });
  c.cadeias = (E.z || []).map(([L, tipo, f = 1, pe]) => ({ L: L.map(n => ix[n]).filter(i => i !== undefined), tipo, f, pe })); c.mole = new Uint8Array(O.length); for (const z of c.cadeias) for (const i of z.L) c.mole[i] = 1; c.motor = (E.m || []).map(m => ({ ...m, i: ix[m.o] })); c.alt = Math.max(...O.map(o => -Math.min(o.y, o.y2))); c.duas = ix.h1 !== undefined && O[ix.h1].p === ix.t; c.passada = c.pernas.length ? c.pernas.reduce((s, p) => s + p.comp, 0) / c.pernas.length : .4; c.d = d; cache.set(Q, c); return c;
}
// dois desenhos do mesmo corpo: quanto cada osso de A gira para ficar como em B, e quanto o tronco e os pés andam
const pares = new Map(), TRONCO = ['q', 't', 'g'];
function par(A, B) {
  let m = pares.get(A); if (!m) pares.set(A, m = new Map()); let T = m.get(B); if (T) return T; const n = A.O.length, g = new Float32Array(n), longe = new Uint8Array(n), W = new Float32Array(n), S = [], e = A.D * B.D; let x = 0, y = 0, k = 0;
  const cima = o => A.ix.g === undefined && o.n === 'q' && abs(o.a) < PI / 2 ? volta(o.a + PI) : o.a;      // o quadril ora foi desenhado para cima, ora para baixo
  const vira = (dx, dy, w) => { const c = cos(w), s = sin(w) * A.D; return [dx * c + dy * s, dy * c - dx * s]; };
  A.O.forEach((o, i) => {
    const b = B.O[B.ix[o.n]], pai = o.p >= 0 ? W[o.p] : 0; g[i] = b ? volta(cima(b) - cima(o) - pai) : 0; W[i] = pai + g[i]; longe[i] = o.n[1] === 'f' && (o.n[0] === 't' || o.n[0] === 'f') ? 1 : 0; const P = o.p >= 0 ? A.O[o.p] : null, v = P ? vira(o.x - P.x, o.y - P.y, W[o.p]) : [o.x, o.y]; S[i] = P ? [S[o.p][0] + v[0], S[o.p][1] + v[1]] : v;
    if (b && TRONCO.includes(o.n)) { x += b.x * e - S[i][0]; y += b.y - S[i][1]; k++; if (o.n !== 'q' || A.ix.g !== undefined) { const f = vira(o.x2 - o.x, o.y2 - o.y, W[i]); x += b.x2 * e - S[i][0] - f[0]; y += b.y2 - S[i][1] - f[1]; k++; } }
  });
  const p = A.pernas.map(l => { const q = B.pernas.find(v => v.a.n === l.a.n), o = B.O[B.ix[l.b.n]], f = l.p && B.O[B.ix[l.p.n]]; return q || o ? [(q ? q.tx : o.x2) * e - l.tx, (q ? q.ty : o.y2) - l.ty, f ? volta(f.a - l.p.a) : 0, l.a.n[1] === 'f' ? 1 : 0] : [0, 0, 0, 0]; });
  m.set(B, T = { g, longe, x: k ? x / k : 0, y: k ? y / k : 0, p }); return T;
}

export class Boneco {
  constructor(d, Q) { const c = this.c = corpo(d, Q), n = c.O.length; this.M = new Float32Array(MAX * 6); this.r = new Float32Array(n); this.sx = new Float32Array(n).fill(1); this.sy = new Float32Array(n).fill(1); this.dx = new Float32Array(n); this.dy = new Float32Array(n); this.zv = new Float32Array(n); this.zr = new Float32Array(n); this.W = new Float32Array(n); this.w0 = new Float32Array(n); this.ac = null; this.dor = 0; this.f0 = Math.random(); this.corre = 0; this.vant = 0; for (let i = 0; i < MAX; i++) { this.M[i * 6] = 1; this.M[i * 6 + 4] = 1; } }
  // gestos: 'prepara' arma o golpe em dur segundos e segura; 'solta' desfere e volta
  prepara(k, dur) { this.ac = { k, f: 0, t: 0, d: Math.max(.05, dur), v: .3 }; }
  solta(dur = .13, volta = .32, k, seg = 0) { if (!this.ac || this.ac.f === 2) this.ac = { k: k || 'bate', f: 1, t: 0 }; if (k) this.ac.k = k; Object.assign(this.ac, { f: 1, t: 0, d: dur, v: volta, g: seg }); }      // seg: quanto tempo segura no fim do golpe
  para() { if (this.ac && this.ac.f < 2) Object.assign(this.ac, { f: 2, t: 0, v: .16, de: this.ac.f ? 1 : -lim(this.ac.t / this.ac.d, 0, 1) }); }
  apanha(f = 1) { this.dor = Math.max(this.dor, f); }
  gesticula(n, f) { const A = this.dono; if (A?.d.q.medo && (n === 'medo' || n === 'susto')) { A.medoT = A.t + (n === 'medo' ? 2.6 : 1.5); return n === 'medo' ? 2.4 : 1.1; } return this.c.k === 'gente' && !this.c.f.ch ? comeca(this, n, f) : 0; }      // aceno, susto, viva…: veja gestos.js
  // outro desenho do mesmo corpo entrou em cena: herda o embalo e solta a capa
  entra(o) { this.zr.fill(0); this.zv.fill(0); this.w0.fill(0); this.ac = null; this.bt = undefined; this.tw = null; this.wv = 0; if (!o) return; if (this.c.d.mov) { this.ac = o.ac; o.ac = null; } this.corre = o.corre; this.dor = o.dor; o.dor = 0; const { c } = this, tras = i => c.O[i].x * c.D < 0, v = o.c.cadeias.find(z => z.tipo === 'capah'), w = v ? o.zr[v.L[0]] - .3 : 0; for (const z of c.cadeias) if (z.tipo === 'capah') z.L.forEach(i => this.zr[i] = o.c.k === 'gente' ? .3 : 0); else if (w && z.tipo === 'capa' && tras(z.L[0])) z.L.forEach(i => this.zr[i] = w); }

  // dobra este desenho, junta por junta, na direção de outro (w: 0 nada, 1 igual a ele). w2: pernas de longe
  rumo(o, w, w2 = w) {
    if (!o || o === this.c || !(w || w2)) return; const T = par(this.c, o), { r } = this, du = this.c.f.duro; for (let i = 0; i < r.length; i++) { const g = T.g[i] * (T.longe[i] ? w2 : w), x = this.c.mole[i] ? .4 : du ? .3 : 9; r[i] += lim(g, -x, x); } this.rx += T.x * w; this.ry += T.y * w;      // duro: desenho de uma peça só, os braços quase não dobram
    T.p.forEach((q, j) => { const P = this.pes[j], k = q[3] ? w2 : w, H = du ? this.c.passada * .3 : 9; P.x += lim(q[0] * k, -H, H); P.y += lim(q[1] * k, -H, H); P.r += du ? lim(q[2] * k, -.25, .25) : q[2] * k; });
  }
  // desenho-chave: sai já dobrado para o próximo (vai) e entra dobrado para o anterior (de), assentando com embalo
  vai(c, w) { this.pv = c; this.wv = w; }
  vem(c, w, dur, s) { this.de = c; this.tw = { w, d: dur, s, t: 0 }; }
  chaves(dt) {
    if (this.wv) { this.rumo(this.pv, this.wv); this.wv = 0; } const q = this.tw; if (!q) return; q.t += dt; const k = q.t / q.d; if (k >= 1) return void (this.tw = null); const z = k - 1; this.rumo(this.de, -q.w * ((q.s + 1) * z * z * z + q.s * z * z));
  }
  // quanto do ciclo passa neste quadro: o pé apoiado anda para trás na velocidade do chão
  ritmo(dt, vel, tam) { const c = this.c, H = c.f.leg || c.passada, v = vel / tam / H, alvo = lim((v - 2.1) / 2.6, 0, 1); this.corre = mis(this.corre, alvo, 1 - Math.exp(-dt * 8)); if (c.f.volta) return Math.min(vel / tam / c.f.volta, c.f.ritmo || 2.7) * dt; const g = GANHO[c.f.vert ? 'bip' : c.k] || GANHO.bip, k = this.corre, passo = mis(g[0], g[1], k) * (c.f.passada || 1), ap = mis(g[2], g[3], k); return Math.min(v * ap / passo, c.f.ritmo || 2.7) * dt; }
  // aponta um osso para uma direção (0 baixo, 90° frente, 180° cima), descontando o que os pais já giraram
  mira(n, alvo, w, dpai, esp) { const o = this.c.O[this.c.ix[n]]; if (!o || w <= 0) return dpai; const g = (esp ? -frente(alvo + o.a) : frente(alvo - o.a)) * w; this.r[o.i] += g - dpai * w; return dpai + this.r[o.i]; }
  gira(n, v) { const i = this.c.ix[n]; if (i !== undefined) this.r[i] += v; }

  quadro(a, dt) {
    const { c, r, sx, sy, dx, dy } = this; r.fill(0); sx.fill(1); sy.fill(1); dx.fill(0); dy.fill(0); this.rx = this.ry = this.rr = 0; this.ex = this.ey = 1; const t = a.t + this.f0 * 20, an = a.andando;
    if (this.dor > 0) this.dor = Math.max(0, this.dor - dt / .24); if (this.ac) { const q = this.ac; q.t += dt; if (q.f === 1 && q.t > q.d + q.v + (q.g || 0)) this.ac = null; else if (q.f === 2 && q.t > q.v) this.ac = null; }
    this.pes = c.pernas.map(p => ({ x: p.tx, y: p.ty, r: p.r0 })); (KIND[c.k] || KIND.bip).call(this, a, t, an, dt); if (c.f.ch) this.chega(a, t); if (a.frea > 0) this.breca(a.frea); if (a.bal || a.balV) this.cede(a); if (a.deita) this.larga(a.deita); this.chaves(dt); this.correntes(a, t, an, dt); this.monta();
  }
  // empurrado por fora (pancada, arranque, freada): os pés ficam, o quadril cede, o tronco vai mais e cabeça e braços chegam depois
  cede(a) {
    const { c } = this, D = c.D, s = a.dir !== 'lado' && !a.pose && a.d.q.lado ? D : a.vira, f = a.bal * s, v = lim(a.balV * s * .045, -.28, .28), H = c.passada, m = c.k === 'morto' ? .3 : 1;
    if (c.ix.t === undefined || c.ix.g !== undefined || c.k === 'patas') { this.rr -= f * .4 * m; this.rx += D * f * H * .22; this.gira('g', (-f * .35 + v * .7) * m); this.gira('c', (-f * .3 + v * .8) * m); return; }
    this.rx += D * f * H * .34 * m; this.ry += abs(f) * H * .09 * m; this.gira('q', -f * .12 * m); this.gira('t', -f * .78 * m); this.gira('c', (-f * .22 + v * .9) * m); for (const [l, k] of [['a', 1], ['b', .8]]) { this.gira('b' + l, (-f * .3 - v) * k * m); this.gira('a' + l, (-f * .15 - v * .8) * k * m); }
  }
  // freada: quadril desce e fica para trás, o tronco segura e o pé da frente finca adiante
  breca(e) {
    const { c } = this, D = c.D, H = c.passada, v = c.f.vert; this.ry += e * H * (v ? .1 : .13); if (v) { this.gira('c', -e * .06); this.pes.forEach((p, j) => { p.x += Math.sign(c.pernas[j].tx) * e * H * .05; }); return; } if (c.ix.t === undefined || c.ix.g !== undefined) return;
    this.rx -= D * e * H * .1; this.gira('q', e * .05); this.gira('t', e * .27); this.gira('c', -e * .17); this.gira('ba', e * .14); this.gira('bb', -e * .2); this.gira('ab', e * .2); let m = 0; this.pes.forEach((p, j) => { if (p.x * D > this.pes[m].x * D) m = j; }); this.pes.forEach((p, j) => { if (j === m) { p.x += D * e * H * .16; p.r += e * .14; } else p.x += D * e * H * .05; });
  }
  // sem força: braços abertos, cabeça para trás, joelhos dobrados
  larga(k) {
    const e = suave(0, 1, k), { c } = this, H = c.passada;
    if (c.k === 'pose' && c.ix.t !== undefined) {      // desenho de dor: o corpo se estica no eixo da queda, com as pernas quase juntas
      const vai = (n, alvo, max, pai) => { const o = c.O[c.ix[n]]; if (!o) return pai; const w = lim(volta(alvo - o.a) - pai, -max, max) * e; this.r[o.i] += w; return pai + w; }; vai('c', PI + .1, .5, vai('t', PI, .7, 0));
      let f = 0; this.pes.forEach((p, j) => { if (p.x * c.D > this.pes[f].x * c.D) f = j; }); this.pes.forEach((p, j) => { const l = c.pernas[j], q = j === f ? 1 : 0; p.x += (l.a.x + c.D * H * (q ? .2 : -.04) - p.x) * e * .85; p.y += (l.a.y + l.comp * (q ? .9 : .985) - p.y) * e; p.r += e * (q ? -.2 : .1); }); return;
    }
    this.gira('ba', e * 1.15); this.gira('bb', e * .75); this.gira('aa', e * .35); this.gira('ab', e * .5); this.gira('c', e * .28); this.gira('t', e * .1); this.pes.forEach((p, j) => { p.y -= e * H * (j ? .1 : .26); p.x += this.c.D * e * H * (j ? .04 : .2); p.r += e * (j ? .25 : -.3); });
  }
  chega(a, t) {
    const { c } = this, F = c.f, tp = a.t - (a._tn ?? -9), vem = a._ant; if (F.ch === 'lado' ? !POSE.has(vem) : 0) return; const C = F.vert && CHEGA[F.ch + 'v'] || CHEGA[F.ch === 'gb' && a.golpe < 0 ? 'gc' : F.ch], D = c.D, k = lim(tp / C.d, 0, 1), q = k - 1, e = 1 - (1 + (C.s + 1) * q * q * q + C.s * q * q), solta = c.duas ? .3 : 1, forca = (F.ch === 'ga' && vem === 'gb' ? 1.35 : 1) * (F.tiro || 1), v = e * forca;
    if (v) { this.rx += D * C.x * v; this.ry += C.y * v; this.rr += C.r * v; this.gira('t', C.t * v); this.gira('c', C.c * v); for (const [l, f] of [['a', 1], ['b', .85]]) { const w = C.b * v * solta * f * (F['x' + l] ?? 1); this.gira('b' + l, w); this.gira('a' + l, w * .6); } this.gira('h1', C.h * v * (F.fh ?? 1)); this.gira('h2', C.h * v * (F.fh ?? 1) * .8); }
    if (F.ch === 'ga') { const w = suave(0, .5, tp - C.d); this.gira('t', .06 * w); this.gira('h1', .09 * w); this.rx -= D * .015 * w; if (tp > .4) { const z = sin(t * 52) * .01 * suave(.4, .9, tp); this.gira('t', z); this.gira('h1', -z * 1.6); } } else if (F.ch === 'gb') { const w = suave(.02, .3, tp - C.d); this.gira('t', .05 * w); this.gira('h1', -.1 * w); this.gira('ba', -.06 * w); this.gira('bb', -.06 * w); }
    if (F.ch === 'dash') for (const p of this.pes) { p.x += this.rx; p.y += this.ry; }
  }
  // cai de joelhos, para a frente
  tomba(k) { const e = suave(0, 1, k); this.ry += e * this.c.passada * .5; this.gira('t', -e * .35); this.gira('c', -e * .45); for (const l of ['a', 'b']) { this.gira('b' + l, -e * .3); this.gira('a' + l, -e * .3); } }
  // progresso do gesto: prep 0..1 (armado) e bate 0..1 (desferido), já com o ritmo certo
  gesto() {
    const q = this.ac; if (!q) return { p: 0, b: 0, s: 0 }; if (q.f === 0) { const k = lim(q.t / q.d, 0, 1), e = 1 - (1 - k) ** 2.4; return { p: e + (k >= 1 ? 0 : 0), b: 0, s: 0, k: q.k, tr: k }; }
    if (q.f === 2) { const k = 1 - suave(0, 1, q.t / q.v); return q.de < 0 ? { p: -q.de * k, b: 0, s: 0, k: q.k } : { p: 0, b: k, s: 0, k: q.k }; }
    if (q.t < q.d) { const k = q.t / q.d, e = k * k * (3 - 2 * k); return { p: 1 - e, b: e, s: sin(k * PI), k: q.k, f1: e }; } const k = Math.max(0, q.t - q.d - (q.g || 0)) / q.v; return { p: 0, b: 1 - suave(.12, 1, k), s: 0, k: q.k, f1: 0 };
  }
  // capa, rabo, orelha, cabelo: seguem com atraso o corpo e o vento
  correntes(a, t, an, dt) {
    const { c, r, zr, zv, W } = this, D = c.D, h = Math.min(dt, .04); for (const z of c.cadeias) {
      const T = CADEIA[z.tipo] || CADEIA.pano; z.L.forEach((i, j) => {
        const o = c.O[i], pai = o.p >= 0 ? W[o.p] : 0, alvo = (T.onda * sin(t * T.w - j * T.at + o.x * 3) + (T.anda || 0) * an * sin(a.passo * TAU * (T.dobro ? 2 : 1) - j * T.at) - (c.k === 'gente' || c.f.vert ? .07 * lim(o.x * 7, -1, 1) * -D : T.vento) * an * (1 + this.corre * .6) * (j ? .7 : 1)) * z.f - (this.ac ? this.gesto().s * T.golpe * z.f : 0) + (T.perna && z.pe !== undefined && this.pes[z.pe] ? (this.pes[z.pe].x - c.pernas[z.pe].tx) * c.D / c.pernas[z.pe].comp * T.perna * z.f * (j ? .4 : 1) : 0) + (T.cai ? T.cai * (1 - an * (.55 + .45 * this.corre)) : 0) + (a.frea && !c.f.vert ? a.frea * (j ? .6 : .38) : 0) + (z.mais || 0);
        const dp = pai - this.w0[i]; this.w0[i] = pai; if (abs(dp) < 1) zr[i] -= dp * T.solto; zv[i] += ((alvo - zr[i]) * T.k - zv[i] * T.c) * h; zr[i] = lim(zr[i] + zv[i] * h, -T.max, T.max); r[i] += zr[i];
      });
    }
  }
  // junta tudo: ossos em cadeia e pernas que alcançam o ponto do pé
  monta() {
    const { c, r, sx, sy, dx, dy, M, W } = this, D = -c.D, O = c.O, feito = new Uint8Array(O.length), rc = cos(this.rr * D), rs = sin(this.rr * D), raiz = [rc * this.ex, -rs * this.ey, this.rx, rs * this.ex, rc * this.ey, this.ry];
    const um = i => {
      if (feito[i]) return; const o = O[i]; if (o.p >= 0) um(o.p); feito[i] = 1; const g = r[i] * D, k = cos(g), s = sin(g), ax = sx[i], ay = sy[i]; W[i] = (o.p >= 0 ? W[o.p] : 0) + r[i];
      let A = k, B = -s, F = s, H = k; if (ax !== 1 || ay !== 1) { const ux = (o.x2 - o.x) / o.L, uy = (o.y2 - o.y) / o.L, m = ax * uy * uy + ay * ux * ux, n = (ay - ax) * ux * uy, q = ax * ux * ux + ay * uy * uy; [A, B, F, H] = [k * m - s * n, k * n - s * q, s * m + k * n, s * n + k * q]; }
      const x = o.x + dx[i], y = o.y + dy[i], e = x - A * o.x - B * o.y, f = y - F * o.x - H * o.y, P = o.p >= 0 ? M.subarray(o.p * 6, o.p * 6 + 6) : raiz;
      M.set([P[0] * A + P[1] * F, P[0] * B + P[1] * H, P[0] * e + P[1] * f + P[2], P[3] * A + P[4] * F, P[3] * B + P[4] * H, P[3] * e + P[4] * f + P[5]], i * 6);
    };
    const daPerna = new Set(); for (const p of c.pernas) { daPerna.add(p.a.i); daPerna.add(p.b.i); if (p.p) daPerna.add(p.p.i); }
    for (let i = 0; i < O.length; i++) if (!daPerna.has(i)) { let q = i, ok = 1; while ((q = O[q].p) >= 0) if (daPerna.has(q)) ok = 0; if (ok) um(i); }
    c.pernas.forEach((p, j) => {
      const { a, b } = p, alvo = this.pes[j], P = a.p >= 0 ? (um(a.p), M.subarray(a.p * 6, a.p * 6 + 6)) : raiz, hx = P[0] * a.x + P[1] * a.y + P[2] + (alvo.hx || 0), hy = P[3] * a.x + P[4] * a.y + P[5] + (alvo.hy || 0); let vx = alvo.x - hx, vy = alvo.y - hy, d = hypot(vx, vy) || .001; const est = alvo.reto ? lim(d / p.d0, .45, 1.2) : lim(d / (p.comp * .995), 1, 1.16), L1 = a.L * est, L2 = b.L * est; d = lim(d, abs(L1 - L2) * 1.02 + .001, (L1 + L2) * .9995);
      const base = atan2(vy, vx), ang = Math.acos(lim((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * p.jo * -1, a1 = base + ang, kx = hx + cos(a1) * L1, ky = hy + sin(a1) * L1, q = d / (hypot(vx, vy) || 1), fx = hx + vx * q, fy = hy + vy * q, a2 = atan2(fy - ky, fx - kx), r1 = a1 - atan2(a.y2 - a.y, a.x2 - a.x), r2 = a2 - atan2(b.y2 - b.y, b.x2 - b.x);
      poeOsso(M, a, r1, hx, hy, est); poeOsso(M, b, r2, kx, ky, est); W[a.i] = volta(r1) * D; W[b.i] = volta(r2) * D; feito[a.i] = feito[b.i] = 1; if (p.p) { const rp = (alvo.r || 0) * D + (alvo.preso ?? 1 ? 0 : r2) + r2 * (alvo.segue || 0); poeOsso(M, p.p, rp, fx, fy, 1); W[p.p.i] = volta(rp) * D; feito[p.p.i] = 1; }
    });
    for (let i = 0; i < O.length; i++) um(i);
  }
  ponto(n, ponta = 1) { const o = this.c.O[this.c.ix[n]]; if (!o) return null; const m = o.i * 6, M = this.M, x = ponta ? o.x2 : o.x, y = ponta ? o.y2 : o.y; return [M[m] * x + M[m + 1] * y + M[m + 2], M[m + 3] * x + M[m + 4] * y + M[m + 5]]; }
}
// osso solto no mundo: gira e estica no próprio eixo, com a base em (x, y)
function poeOsso(M, o, g, x, y, e) { const k = cos(g), s = sin(g); let A = k, B = -s, F = s, H = k; if (e !== 1) { const ux = (o.x2 - o.x) / o.L, uy = (o.y2 - o.y) / o.L, m = uy * uy + e * ux * ux, n = (e - 1) * ux * uy, q = ux * ux + e * uy * uy; [A, B, F, H] = [k * m - s * n, k * n - s * q, s * m + k * n, s * n + k * q]; } M.set([A, B, x - A * o.x - B * o.y, F, H, y - F * o.x - H * o.y], o.i * 6); }

const CADEIA = {
  capah: { onda: .04, w: 1.9, at: .9, vento: .07, k: 42, c: 8, solto: .8, max: .8, golpe: .3, anda: .05, dobro: 1, cai: .3 },      // capa pintada já voando: cai quando ele para
  capav: { onda: .075, w: 6.5, at: 1.1, vento: 0, k: 60, c: 7, solto: .9, max: .9, golpe: 0 },
  pano: { onda: .05, w: 1.7, at: .8, vento: .3, k: 60, c: 9, solto: .8, max: 1, golpe: .3, anda: .06, dobro: 1 }, capa: { onda: .05, w: 1.5, at: .8, vento: .34, k: 46, c: 8, solto: .85, max: 1.1, golpe: .45, anda: .07, dobro: 1 }, rabo: { onda: .16, w: 2.1, at: .9, vento: -.1, k: 70, c: 9, solto: .7, max: 1.1, golpe: .3, anda: .14 }, orelha: { onda: .035, w: 2.3, at: .4, vento: .14, k: 120, c: 11, solto: .8, max: .6, golpe: .25, anda: .1, dobro: 1 }, cabelo: { onda: .05, w: 1.8, at: .7, vento: .22, k: 70, c: 8, solto: .9, max: 1, golpe: .35, anda: .08, dobro: 1 }, tent: { onda: .22, w: 1.6, at: .85, vento: .05, k: 60, c: 9, solto: .5, max: 1.3, golpe: .2 }, galho: { onda: .03, w: 1.1, at: .5, vento: .05, k: 50, c: 7, solto: .5, max: .4, golpe: .18, anda: .05, dobro: 1 }, fumo: { onda: .12, w: 1.3, at: .6, vento: .35, k: 14, c: 4, solto: .9, max: .9, golpe: .3, anda: .04 }, fogo: { onda: .09, w: 5.4, at: 1.1, vento: .3, k: 60, c: 8, solto: .8, max: .8, golpe: .35, anda: .1, dobro: 1 }, saia: { onda: .025, w: 1.4, at: .5, vento: .1, k: 90, c: 11, solto: .7, max: .8, golpe: .25, anda: .03, dobro: 1, perna: .9 }, asa: { onda: .05, w: 1.5, at: .5, vento: 0, k: 90, c: 12, solto: .3, max: 1.2, golpe: 0, anda: .1 }, solta: { onda: .06, w: 1.4, at: .5, vento: .1, k: 40, c: 5, solto: .9, max: .8, golpe: .2, anda: .05, dobro: 1 },
};

const GR = PI / 180, GANHO = { bip: [.62, 1, .56, .4], quad: [.6, 1.3, .62, .36], patas: [.34, .5, .56, .5], lacraia: [.3, .46, .58, .52], salto: [1, 1.9, .5, .5], gente: [.5, .8, .56, .42], mole: [1.1, 1.6, .5, .5] };      // passada andando e correndo (em pernas) e parte do ciclo com o pé no chão
// direções do braço da arma em cada jeito de bater: [braço, antebraço, arma] armando e batendo
const GOLPE = {
  espada: { p: [150, 200, 235], b: [55, 70, 88], tr: 1 }, machado: { p: [160, 185, 205], b: [48, 60, 72], tr: 1 }, lanca: { p: [-28, 62, 96], b: [72, 86, 92], tr: 0 }, faca: { p: [120, 175, 200], b: [62, 76, 92], tr: 1 }, soco: { p: [-35, 70, 90], b: [80, 90, 92], tr: 0 }, esmaga: { p: [158, 172, 180], b: [42, 40, 40], tr: 2 }, garra: { p: [128, 165, 175], b: [50, 62, 62], tr: 1 }, arco: { p: [90, 90, 0], b: [90, 90, 0], tr: 0, so: 1 }, cajado: { p: [128, 150, 178], b: [70, 84, 120], tr: 1 }, martelo: { p: [150, 165, 215], b: [58, 66, 60], tr: 1 }, morde: { so: 1 }, crava: { so: 1 },
};
const KIND = {
  bip(a, t, an, dt) {
    const { c, r } = this, F = c.f, G_ = this.gesto(), p = a.passo * TAU, cor = this.corre, peso = F.peso || 0, res = sin(t * (peso ? 1.35 : 1.9));
    const D = c.D, ps = this.pes, H = c.passada, larg = (F.passada || 1) * H * mis(.62, 1, cor) * an, ergue = H * mis(.2, .34, cor) * (F.ergue || 1) * an;
    // pés: apoiam, ficam para trás com o chão, levantam e voltam
    c.pernas.forEach((q, j) => { const f = ((a.passo + q.fase) % 1 + 1) % 1, ap = mis(.56, .4, cor), P = ps[j], pl = q.p ? q.p.L : .08, junta = (q.a.x + (q.tx - q.a.x) * .32) - q.tx; let x, y = 0, g = 0; if (f < ap) { const k = f / ap; x = .5 - k; g = k < .14 ? .3 * (1 - k / .14) : -.62 * suave(.62, 1, k); y = -sin(max0(-g)) * pl; } else { const k = (f - ap) / (1 - ap), e = k * k * (3 - 2 * k); x = -.5 + e; y = -sin(PI * Math.min(1, k * 1.06) ** .8) * ergue - (1 - k) ** 3 * sin(.62) * pl; g = mis(-.75, .3, suave(0, .75, k)); } P.x += junta * .75 * an + x * larg * D * q.f; P.y += y; P.r += g * an; });
    // quadril: desce para caber na passada, sobe entre os passos e balança para o lado do apoio
    this.ry = an * (H * mis(.05, .1, cor) * (F.agacha ?? 1) - abs(sin(p)) * H * mis(.05, .13, cor)) + (1 - an) * (res * .5 + .5) * .008; this.rx = an * sin(p) * .012 * (1 + peso * 2); const bal = sin(p) * (.035 + peso * .05) * an;
    this.gira('t', (mis(.05, .2, cor) * (F.incl ?? 1)) * -an - bal); this.gira('q', bal * .6); this.gira('c', (mis(.03, .12, cor) * (F.incl ?? 1)) * an + bal * .7 + sin(p * 2 + .8) * .025 * an + (1 - an) * sin(t * 1.1 + 1) * .022); const it = c.ix.t; if (it !== undefined) { this.sy[it] = 1 + res * .012 * (1 - an * .6); this.sx[it] = 1 - res * .008; }
    // braços: ao contrário das pernas, com o da arma mais firme
    const bal2 = mis(.34, .75, cor) * (F.bracos ?? 1), W = c.arma; for (const [l, s] of [['a', 1], ['b', -1]]) { const m = W.includes(l.toUpperCase()) ? .55 : F.outro ?? 1, w = cos(p) * -s * bal2 * m * an; this.gira('b' + l, w + (1 - an) * (sin(t * 1.9 - .5 + s) * .02)); this.gira('a' + l, (max0(w) * .5 + .18 * cor * m) * an + (1 - an) * sin(t * 1.9 - 1.1 + s) * .028); this.gira('w' + l, -w * .5 * (F.solta ?? 1) + (1 - an) * sin(t * 1.9 - 1.6) * .015); } if (F.heroi) this.gira('h1', sin(p * 2 + 1.2) * .035 * an);
    if (a.monta > 0) { const m = a.monta; c.pernas.forEach((q, j) => { const P = ps[j]; P.x = mis(P.x, q.a.x + D * H * .3, m); P.y -= m * H * .36; P.r -= m * .12; }); this.ry += m * sin(p * 2) * .006; }      // sentado na sela, pés no estribo
    this.acao(a, t, G_, ps); if (c.motor.length) this.motores(t, an, G_, p); if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .05; this.gira('t', d * .24); this.gira('c', d * .3); this.gira('ba', -d * .35); this.gira('bb', -d * .3); this.ry += d * .015; }
    if (a.queda > 0) { const q = a.queda, e = suave(0, 1, q); this.ry += e * H * .55; this.rx -= D * e * .06; this.gira('t', e * .5); this.gira('c', e * .55); for (const l of ['a', 'b']) { this.gira('b' + l, e * (l === 'a' ? .9 : -.5)); this.gira('a' + l, e * .5); } }
  },
};
// bichos de quatro patas: passo cruzado devagar, galope correndo
const FQ = [[0, 0], [.27, .5], [.5, .1], [.77, .6]];      // [andando, galope]: trás perto, frente perto, trás longe, frente longe
KIND.quad = function (a, t, an, dt) {
  const { c } = this, F = c.f, q = this.gesto(), D = c.D, H = c.passada, g = this.corre, p = a.passo * TAU, ps = this.pes, larg = H * mis(.6, 1.3, g) * (F.passada || 1) * an, ergue = H * mis(.2, .42, g) * (F.ergue || 1) * an, ap = mis(.62, .36, g), res = sin(t * (F.peso ? 1.4 : 2.1));
  c.pernas.forEach((l, j) => { const w = FQ[l.fase] || [l.fase, l.fase], f = (((a.passo + mis(w[0], w[1], g)) % 1) + 1) % 1, P = ps[j]; let x, y = 0, r = 0; if (f < ap) { const k = f / ap; x = .5 - k; r = k > .6 ? -.8 * suave(.6, 1, k) : 0; y = r * (l.p ? l.p.L : .05) * .8; } else { const k = (f - ap) / (1 - ap), e = k * k * (3 - 2 * k); x = -.5 + e; y = -sin(PI * k ** .85) * ergue - (1 - k) ** 3 * (l.p ? l.p.L : .05) * .6; r = mis(-1, .15, suave(0, .85, k)); } P.x += ((l.a.x - l.tx) * .45 * an + x * larg * D) * l.f; P.y += y; P.r = r * an * (l.p ? 1 : 0); });
  const bal = sin(p + .6), dois = sin(p * 2 + .7); this.ry = an * (H * .05 + mis(dois * .012, -max0(sin(p - 1.1)) * H * .3, g)) + (1 - an) * res * .004; this.rr = an * bal * .1 * g + an * (1 - g) * dois * .012; this.gira('t', an * (cos(p + .4) * .14 * g + sin(p) * .02 * (1 - g))); this.gira('g', an * (-bal * .1 * g + dois * .05 * (1 - g)) + (1 - an) * sin(t * .9) * .03); this.gira('c', an * (-bal * .08 * g - dois * .03) + (1 - an) * sin(t * 1.3 + 1) * .035); if (a.pasto) { this.gira('g', -a.pasto * 1.5); this.gira('c', -a.pasto * (.5 + .06 * sin(t * 5))); } const it = c.ix.t; if (it !== undefined) this.sx[it] = 1 + res * .014 * (1 - an * .5);
  const { p: P, b: B, s: S } = q, tr = q.tr > .75 ? sin(t * 46) * .012 * (q.tr - .75) * 4 : 0, frente = (x, y, r) => c.pernas.forEach((l, j) => { if (l.fase % 2) { ps[j].x += D * x * (l.fase === 1 ? 1 : .8); ps[j].y += y * (l.fase === 1 ? 1 : .75); ps[j].r += r; } }), tras = (x, r) => c.pernas.forEach((l, j) => { if (!(l.fase % 2)) { ps[j].x += D * x; ps[j].r += r; } });
  switch (q.k) {
    case 'bote': if (F.raspa && P) { const z = (t * 2.7) % 1, w = P * (q.tr > .12 ? 1 : 0), i = c.pernas.findIndex(l => l.fase === 1); if (i >= 0) { ps[i].x += D * H * w * (z < .5 ? .32 - z * 1.5 : -.43 + (z - .5) * 1.5); ps[i].y -= z < .5 ? 0 : H * .3 * w * sin((z - .5) * TAU); } this.gira('g', -P * .5); this.gira('c', -P * .22); this.ry -= H * P * .16; this.rr -= P * .05; }      // javali: raspa o chão com a cabeça baixa
      this.rx += D * (-P * .1 + B * .05); this.ry += H * (P * .3 - B * .12); this.rr += -P * .05 + B * .16; this.gira('t', -P * .1 + B * .12); this.gira('g', P * .22 - B * .1); this.gira('c', P * .1 - B * .12 + tr); frente(B * H * .55 - P * .02, -B * H * .5, B * .5); tras(-B * H * .5, -B * .9); break;
    case 'sopro': this.rx += D * (-P * .06 + B * .05); this.rr += -P * .1 + B * .03; this.gira('g', P * .35 - B * .12); this.gira('c', P * .25 - B * .1 + tr + B * sin(t * 30) * .02); this.gira('m', -P * .1 - B * .3); break;
    case 'ergue': case 'pisa': this.rr += P * .27 - B * .05; this.ry += -P * H * .1 + B * H * .12; this.rx += D * -P * .04; this.gira('g', P * .15 - B * .1); this.gira('c', P * .25 - B * .15 + tr); this.gira('m', -P * .25 - B * .2); frente(P * H * .2 + B * .02, -P * H * .75, P * .8); break;
    case undefined: break;
    default: this.rx += D * (-P * .09 + B * .14); this.ry += H * (P * .14 + B * .06); this.rr += -P * .03 + B * .07; this.gira('t', -P * .05 + B * .05); this.gira('g', P * .3 - B * .28); this.gira('c', P * .18 - B * .2 + tr); this.gira('m', -P * .3 + S * .1); frente(S * H * .3, -S * H * .4, S * .4);
  }
  for (const [l, s] of [['a', 1], ['b', -1]]) { this.gira('v' + l + '1', sin(t * 1.5 + s) * .05 + an * sin(p) * .1 + (q.k === 'bate' ? 0 : P * .5 - B * .45 + S * .2)); this.gira('v' + l + '2', sin(t * 1.5 - .8) * .06 + (q.k === 'bate' ? 0 : P * .3 - B * .3)); }
  if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .05; this.gira('g', d * .22); this.gira('c', d * .25); this.rr -= d * .05; }
  if (a.queda > 0) { const e = suave(0, 1, a.queda); this.ry += e * H * .6; this.gira('g', -e * .5); this.gira('c', -e * .3); this.rr += e * .06; c.pernas.forEach((l, j) => { ps[j].x += D * e * H * (l.fase % 2 ? .5 : -.4); ps[j].r -= e * .6; }); }
};
// lobo de espírito: o corpo já está no ar, então salta em vez de pisar
KIND.salto = function (a, t, an) {
  const { c } = this, q = this.gesto(), D = c.D, p = a.passo * TAU, k = sin(p), m = cos(p); this.rr = an * m * .16 + (1 - an) * sin(t * 1.7) * .03; this.ry = -an * max0(k) * .12 + (1 - an) * sin(t * 1.7) * .012; this.gira('t', an * k * .16 + (1 - an) * sin(t * 1.7 + 1) * .03); this.gira('c', -an * m * .14 + (1 - an) * sin(t * 1.2) * .05);
  for (const [n, s, w] of [['fa', 1, 0], ['fb', 1, .5], ['ta', -1, .3], ['tb', -1, .8]]) { const v = sin(p + w) * s; this.gira(n + '1', an * (v * .55 + (s > 0 ? -.1 : .1)) + (1 - an) * sin(t * 1.7 + w * 3) * .05); this.gira(n + '2', an * (cos(p + w) * .45) + (1 - an) * sin(t * 1.7 + w * 3 - .7) * .06); }
  const { p: P, b: B } = q; if (q.k) { this.rx += D * (-P * .1 + B * .14); this.ry += P * .05; this.rr += P * .14 - B * .16; this.gira('c', P * .3 - B * .35); this.gira('fa1', -P * .5 + B * .5); this.gira('fb1', -P * .4 + B * .4); this.gira('ta1', P * .3 - B * .4); this.gira('tb1', P * .3 - B * .4); }
  if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .05; this.gira('c', d * .3); this.rr += d * .08; }
};
// aranha e caranguejo: patas em turnos, corpo que balança pendurado nelas
KIND.patas = function (a, t, an) {
  const { c } = this, F = c.f, q = this.gesto(), D = c.D, H = c.passada, g = this.corre, p = a.passo * TAU, ps = this.pes, larg = H * mis(.34, .5, g) * an, ergue = H * mis(.16, .22, g) * an, ap = mis(.56, .5, g), { p: P, b: B, s: S } = q, tr = q.tr > .75 ? sin(t * 46) * .01 : 0;
  c.pernas.forEach((l, j) => { const f = (((a.passo + l.fase) % 1) + 1) % 1, o = ps[j]; let x, y = 0; if (f < ap) x = .5 - f / ap; else { const k = (f - ap) / (1 - ap); x = -.5 + k * k * (3 - 2 * k); y = -sin(PI * k) * ergue; } o.x += x * larg * D * l.f; o.y += y * l.f; const vivo = max0(sin(t * .7 + j * 2.4) - .93) * 14 * (1 - an) * (q.k ? 0 : 1); o.y -= vivo * .03; });
  this.ry = an * sin(p * 2) * .012 + (1 - an) * sin(t * 1.8) * .009; this.rx = an * sin(p) * .01; this.gira('t', an * sin(p) * .03 + (1 - an) * sin(t * 1.1) * .012); this.gira('c', (1 - an) * sin(t * 1.4 + 1) * .03 - an * sin(p) * .03);
  const lado = (f, x, y) => c.pernas.forEach((l, j) => { if ((l.f < 0) === f || F.frente?.includes(j)) { ps[j].x += D * x; ps[j].y += y; } }), pata = F.frente || [0, 1];
  this.gira('g1', sin(t * 1.6) * .04 + an * sin(p) * .06); this.gira('g2', sin(t * 1.6 - .8) * .06); this.gira('h1', sin(t * 1.6 + 2) * .04); this.gira('h2', sin(t * 1.6 + 1.2) * .06);
  if (q.k) {
    if (q.k === 'tiro') { this.ry += -P * .05 + B * .03; this.gira('t', P * .12 - B * .1 + tr); this.rx -= D * (P * .03 + S * .05); } else if (q.k === 'bote') { this.ry += P * H * .22 - B * H * .12; this.rx += D * (B * .08 - P * .05); for (const j of pata) { ps[j].y -= B * H * .4; ps[j].x += D * B * H * .25; } }
    else { this.ry += -P * H * .1 + B * H * .1; this.rx += D * (-P * .05 + B * .09); this.gira('t', P * .1 - B * .12 + tr); for (const j of pata) { ps[j].y -= P * H * .5; ps[j].x += D * (P * .04 + B * H * .16); } this.gira('g1', P * .75 - B * .7); this.gira('g2', P * .5 - B * .45); this.gira('h1', P * .5 - B * .5); this.gira('h2', P * .3 - B * .3); }
  }
  if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .05; this.ry += d * .02; this.gira('t', d * .1); } if (a.queda > 0) { const e = suave(0, 1, a.queda); this.ry += e * H * .45; c.pernas.forEach((l, j) => { ps[j].x += (0 - l.tx) * e * .55; ps[j].y -= e * H * .35; }); }
};
// lacraia: patas de inseto no chão, o corpo em onda da cauda até a cabeça, braços remando no ar e mandíbulas que abrem
KIND.lacraia = function (a, t, an) {
  KIND.patas.call(this, a, t, an); const { p: P, b: B, k, tr } = this.gesto(), v = 1.5 + an * 3.4, m = .03 + an * .028, z = tr > .75 ? sin(t * 46) * .012 : 0;
  ['r2', 'r1', 'r0'].forEach((n, i) => this.gira(n, sin(t * v + 2.2 - i * .8) * m * [1.9, 1, .5][i])); ['n0', 'n1', 'n2', 'c'].forEach((n, i) => this.gira(n, sin(t * v - i * .85) * m * [.5, .9, 1.1, 1.3][i] + (k ? P * [.04, .1, .14, .08][i] - B * [.1, .2, .24, .16][i] + (i > 1 ? z : 0) : 0)));
  const abre = max0(sin(t * 1.1) - .55) * .5 + (k ? P * .3 - B * .16 : 0); this.gira('m1', -abre * .7 + sin(t * 2.3) * .03); this.gira('m2', abre + sin(t * 2.3 + 1) * .03); for (let i = 1; i <= 5; i++) this.gira('x' + i, sin(t * (2.1 + an * 4) - i * .9) * (.1 + an * .1) + (k ? P * .22 - B * .3 : 0));
  if (this.dor > 0) { const d = suave(0, 1, this.dor); this.gira('n1', d * .12); this.gira('n2', d * .14); } if (a.queda > 0) { const e = suave(0, 1, a.queda); this.gira('n0', -e * .3); this.gira('n1', -e * .45); this.gira('n2', -e * .4); }
};
// gente: uma malha só, presa às juntas; respira, muda o peso de lado, olha em volta, gesticula quando fala e anda de verdade
KIND.gente = function (a, t, an, dt) {
  const { c } = this, F = c.f, q = this.gesto(), D = c.D, H = c.passada, g = this.corre, p = a.passo * TAU, ps = this.pes, pa = 1 - an, L = c.pernas, vao = L.length > 1 ? abs(L[0].tx - L[1].tx) : H, larg = Math.min(H * mis(.5, .8, g), vao * mis(.8, 1.15, g)) * (F.passada || 1) * an, viva = F.ch ? 0 : 1, ergue = H * mis(viva ? .22 : .17, viva ? .46 : .28, g) * (F.ergue || 1) * an, ap = mis(.58, .45, g), bal0 = sin(p + .4);
  // o desenho é de frente: passo curto, sem cruzar os pés, com o corpo balançando de um lado para o outro
  if (F.vert) { const meio = L.reduce((s, l) => s + l.tx, 0) / (L.length || 1); L.forEach((l, j) => { const f = (((a.passo + l.fase) % 1) + 1) % 1, P = ps[j]; let y, k = 0; if (f < ap) y = 1 - 2 * f / ap; else { k = (f - ap) / (1 - ap); y = -1 + 2 * k * k * (3 - 2 * k); k = sin(PI * k ** .8); } P.y += (y * F.vert * H * mis(.05, .1, g) - k * H * mis(.2, .4, g)) * an; P.x += (meio - l.tx) * (.12 + .2 * k) * an; P.reto = 1; }); }      // vindo para cá ou indo embora: o pé sobe e desce na tela
  else L.forEach((l, j) => { const f = (((a.passo + l.fase) % 1) + 1) % 1, P = ps[j]; let x, y = 0; if (f < ap) x = .5 - f / ap; else { const k = (f - ap) / (1 - ap); x = -.5 + k * k * (3 - 2 * k); y = -sin(PI * k) * ergue; } P.x += x * larg * D * l.f; P.y += y * l.f; });
  const res = sin(t * (F.peso ? 1.3 : 1.7)), bal = sin(t * .47) * .6 + sin(t * .31 + 1.7) * .4, olha = suave(-.2, .5, sin(t * .23 + this.f0 * 9)) - .5, f = a.fala = Math.max(0, (a.fala || 0) - dt * .7), fl = suave(0, .3, f); this.rx = bal * (viva ? .013 : .007) * pa + an * bal0 * .016; this.ry = an * (H * .02 - abs(bal0) * H * .06) + pa * (res * .5 + .5) * .004;
  this.gira('t', bal * (viva ? .021 : .012) * pa - (F.vert ? 0 : an * mis(.02, .1, g)) - bal0 * .035 * an + fl * sin(t * 2.6) * (viva ? .036 : .024)); this.gira('q', bal0 * .035 * an); this.gira('c', (olha * (viva ? .1 : .06) + sin(t * .9 + 2) * (viva ? .024 : .014)) * pa + an * bal0 * .02 + fl * (sin(t * 6.3) * .03 + sin(t * 2.3) * (viva ? .065 : .045))); const it = c.ix.t; if (it !== undefined) { this.sy[it] = 1 + res * .009; this.sx[it] = 1 + res * .005; }
  for (const [l, s, w] of [['a', 1, 0], ['b', -1, 1.9]]) { const m = F['m' + l] ?? 1, v = cos(p) * -s * an * m * (F.vert ? mis(.1, .24, g) * -Math.sign(c.O[c.ix['b' + l]].x - c.O[c.ix.t].x) * D : viva ? mis(.09, .1, g) : mis(.2, .5, g)); this.gira('b' + l, v + pa * sin(t * 1.7 - .6 + w) * (viva ? .034 : .02) + fl * m * (sin(t * 2.1 + w) * (viva ? .2 : .13) + (viva ? .13 : .07))); this.gira('a' + l, (F.vert ? v * .5 : max0(v) * .5 + an * .1 * g * m) + pa * sin(t * 1.7 - 1.2 + w) * .024 + fl * m * (sin(t * 2.9 + w * 1.4) * (viva ? .3 : .22) + (viva ? .26 : .18))); }
  if (F.vert && an > .01) for (const [l, s] of [['a', 1], ['b', -1]]) { const m = F['m' + l] ?? 1, v = cos(p) * s * F.vert * an * m, i = c.ix['b' + l], k = c.ix['a' + l]; if (i !== undefined) { this.sy[i] *= 1 - v * mis(.05, .12, g); this.sy[k] *= 1 + v * mis(.03, .08, g) - .1 * g * an * m; } }
  if (viva && an > .01 && !F.vert) {      // o corpo todo corre: tomba para a frente, dá um pulinho por passo, ginga e amassa ao pisar
    const alto = abs(cos(p)), m = this.ry, k = an * g, chao = max0(1 - alto * 2.2); this.ry = mis(m, H * .05 - alto * H * .26, k); this.rr = -an * mis(.02, .12, g) + an * sin(p) * mis(.028, .05, g); this.gira('c', an * (mis(.01, .07, g) - sin(p) * mis(.02, .035, g))); this.ex = 1 + chao * .025 * k; this.ey = 1 - chao * .035 * k;
  }
  if (viva && dt) vive(this, a, t, an, dt, ps, !q.k && f < .05 && !a.queda && !this.dor && a.anim !== 'parado' && a.gelo < .2);
  if (viva && q.k) {      // quem não é herói golpeia com o corpo todo, sem entortar a lança: recua, tomba para a frente num bote e volta
    const { p: P, b: B, s: Z } = q, g = (P * .1 - B * .27), w = -g * D, k = cos(w), s = sin(w); this.rr = g; for (const o of ps) { const x = o.x, y = o.y; o.x = k * x - s * y; o.y = s * x + k * y; o.r += g; } const X = D * (-P * .1 + B * .2), Y = -Z * .07; this.rx += X; this.ry += Y; for (const o of ps) { o.x += X; o.y += Y; } this.gira('t', P * .06 - B * .08); this.gira('c', -P * .04 + B * .2); for (const l of ['a', 'b']) { const m = F['m' + l] ?? 1; this.gira('b' + l, (-P * .14 + B * .3) * m); this.gira('a' + l, (P * .2 + B * .2) * m); }
  } else if (q.k) { this.rx += D * (-q.p * .05 + q.b * .08); this.gira('t', q.p * .14 - q.b * .2); this.gira('ba', q.p * .5 * (F.ma ?? 1) + q.b * .5 * (F.ma ?? 1)); this.gira('bb', q.p * .3 * (F.mb ?? 1) + q.b * .6 * (F.mb ?? 1)); }
  if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .05; this.gira('t', d * .2); this.gira('c', d * .25); } if (c.motor.length) this.motores(t, an, q, p); if (a.queda > 0) this.tomba(a.queda);
};
// pose pintada de golpe, magia, esquiva ou dor: pés plantados, corpo respirando e tenso
KIND.pose = function (a, t) {
  const { c } = this, res = sin(t * 2.6); this.ry = (res * .5 + .5) * .004; this.gira('t', res * .008); this.gira('c', sin(t * 1.7 + 1) * .012); const it = c.ix.t; if (it !== undefined) this.sy[it] = 1 + res * .008; for (const [l, w] of [['a', 0], ['b', 1.3]]) { this.gira('b' + l, sin(t * 2.6 - .6 + w) * .015); this.gira('a' + l, sin(t * 2.6 - 1.2 + w) * .018); } if (c.motor.length) this.motores(t, 0, { p: 0, b: 0 }, 0); if (a.queda > 0) this.tomba(a.queda);
};
// corrida desenhada em vários quadros: cada desenho dobra até o meio do caminho do vizinho; aqui entram o voo, o peso e a dobra da perna que volta
KIND.ciclo = function (a, t, an) {
  const { c } = this, F = c.f, D = c.D, p = a.passo * TAU, q = a._cic, H = F.leg || .45; if (q) this.rumo(corpo(c.d, c.d.q[q.n]), q.w, q.w2);
  if (c.ix.g !== undefined) {      // quatro patas: estica e recolhe, com um voo em cada ponta
    const m = cos(p), tr = max0(-m), fr = max0(m); this.rr += m * .07 * (F.arfa ?? 1); this.ry -= (.5 - .5 * cos(p * 2)) * H * .2 - H * .04; this.gira('c', -m * .05);
    for (const l of ['p', 'f']) { const w = l === 'f' ? .82 : 1; this.gira('t' + l + '1', tr * .22 * w); this.gira('t' + l + '2', -tr * .5 * w); this.gira('t' + l + '3', tr * .3 * w); this.gira('f' + l + '1', fr * .1 * w); this.gira('f' + l + '2', fr * .3 * w); this.gira('f' + l + '3', -fr * .75 * w); }
  } else { const v = max0(cos(2 * p - 10 * PI / 3 * (F.voo ?? .5))) ** 1.5 * H * .1 * (F.salto ?? 1) * (1 - (a.frea || 0)); this.ry -= v; this.pes.forEach((o, j) => { o.y -= v; if (F.vert) return void (o.reto = 1); const f = ((a.passo + c.pernas[j].fase) % 1 + 1) % 1, k = (f - .36) / .64; o.x += D * (F.mais || 0) * (f < .36 ? 1 - 2 * f / .36 : -1 + 2 * k * k * (3 - 2 * k)); }); this.gira('c', sin(p * 2 + .8) * .02); if (F.vert) { const m = cos(p); this.rx += m * .016; this.gira('q', m * .03); this.gira('t', -m * .055); this.gira('c', m * .03); } }      // de frente: o peso passa de uma perna para a outra
};
KIND.morto = function (a, t) { if (this.c.motor.length) this.motores(t, 0, { p: 0, b: 0 }, 0); };
// chegada: cada pose entra vinda da anterior, com os ossos afastados que voltam com embalo. d: tempo, s: quanto passa do ponto, x y r: corpo; ossos em radianos (braço e arma: + é para cima; tronco: + é para trás)
const CHEGA = {
  ga: { d: .19, s: .9, x: .05, y: .012, r: 0, t: -.22, c: -.05, b: -.42, h: -.75 }, gb: { d: .12, s: 1.9, x: -.11, y: -.02, r: 0, t: .36, c: -.14, b: .75, h: 1.25 }, gc: { d: .12, s: 1.9, x: -.08, y: .045, r: 0, t: .12, c: .05, b: -.7, h: -1.15 },
  mag: { d: .26, s: 1.1, x: 0, y: .05, r: 0, t: -.12, c: -.2, b: -.55, h: -.3 }, dash: { d: .15, s: .7, x: -.07, y: -.03, r: -.3, t: .24, c: -.2, b: .4, h: .3 }, dor: { d: .16, s: 1.8, x: .06, y: 0, r: .1, t: -.34, c: -.35, b: -.4, h: -.3 }, lado: { d: .26, s: .9, x: .06, y: .03, r: 0, t: -.17, c: .07, b: .32, h: -.14 },
  gav: { d: .19, s: .9, x: 0, y: .06, r: 0, t: .04, c: .04, b: 0, h: .22 }, gbv: { d: .1, s: 1.6, x: .02, y: -.07, r: 0, t: -.08, c: .05, b: -.4, h: -.85 }, gcv: { d: .18, s: 1.1, x: -.02, y: -.03, r: 0, t: .05, c: .03, b: .2, h: .4 }, ladov: { d: .24, s: .9, x: 0, y: .045, r: 0, t: 0, c: .04, b: .2, h: -.1 },
};
// tentáculo e outras hastes vivas: onda que sobe da base para a ponta
KIND.haste = function (a, t, an) {
  const { c } = this, q = this.gesto(), n = c.f.n || 6, { p: P, b: B } = q; for (let i = 1; i <= n; i++) { const w = (i / n) ** .7; this.gira('e' + i, sin(t * 1.7 - i * .75) * .1 * w + sin(t * .8 - i * .4) * .05 * w + (q.k ? P * (.05 + .16 * w) - B * (.1 + .3 * w) : 0)); }
  this.ry = sin(t * 1.3) * .006 - P * .02; if (this.dor > 0) { const d = suave(0, 1, this.dor); for (let i = 1; i <= n; i++) this.gira('e' + i, d * .14 * (i % 2 ? 1 : .4)); } if (a.queda > 0) { const e = suave(0, 1, a.queda); this.ry += e * .35; for (let i = 1; i <= n; i++) this.gira('e' + i, -e * .22); }
};
// coisas moles e pulantes: achatam, esticam e o topo balança depois
KIND.mole = function (a, t, an) {
  const { c } = this, F = c.f, q = this.gesto(), D = c.D, p = (a.passo * 2 % 1) * TAU, k = sin(p), ar = max0(k) * an, ch = max0(-k) * an, { p: P, b: B, s: S } = q, m = F.mola || 1, T = F.tomba ?? 1; this.ry = -ar * .13 * m; let e = 1 + sin(t * 2.6) * .022 * (1 - an) * m + ar * .09 * m - ch * .13 * m; this.gira('t', (an * -cos(p) * .08 + (1 - an) * sin(t * 1.3) * .03) * T); this.gira('c', an * cos(p - 1.1) * .12 + (1 - an) * sin(t * 1.3 - 1) * .045);
  if (q.k) { e *= 1 - P * .16 + B * .16; this.rx += D * (-P * .04 + B * .08); this.gira('t', (P * .14 - B * .26) * T); this.gira('c', P * .12 - B * .3 + (q.tr > .75 ? sin(t * 46) * .015 : 0)); this.ry -= S * .08; } if (this.dor > 0) { const d = suave(0, 1, this.dor); e *= 1 - d * .12; this.gira('t', d * .16 * T); this.gira('c', d * .16); }
  if (a.queda > 0) { const w = suave(0, 1, a.queda); e *= 1 - w * .5; this.gira('c', -w * .3); } this.ey = e; this.ex = 1 / Math.sqrt(e); this.motores(t, an, q, p);
};
KIND.coisa = function (a, t, an) { const q = this.gesto(), D = this.c.D; this.rr = -an * .1; if (q.k) { this.rx += D * (-q.p * .06 + q.b * .1); this.rr += q.p * .14 - q.b * .2; } if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .06; this.rr += d * .16; } this.motores(t, an, q, a.passo * TAU); };
KIND.voa = function (a, t, an) { const q = this.gesto(), D = this.c.D; this.gira('t', -an * .12 + sin(t * 1.3) * .02); this.gira('c', an * .08 + sin(t * 1.1 + 1) * .035); const it = this.c.ix.t; if (it !== undefined) this.sy[it] = 1 + sin(t * 1.8) * .012; for (const [l, s] of [['a', 0], ['b', 1.4]]) { this.gira('b' + l, sin(t * 1.5 + s) * .06 - an * .12); this.gira('a' + l, sin(t * 1.5 + s - .9) * .08); this.gira('w' + l, sin(t * 1.5 + s - 1.4) * .03); } this.motores(t, an, q, a.passo * TAU); if (q.k && this.c.ix.ba === undefined && !this.c.f.manso) { this.rx += D * (-q.p * .07 + q.b * .12); this.ry += -q.p * .05 + q.b * .03; this.gira('t', q.p * .2 - q.b * .3); this.gira('c', q.p * .16 - q.b * .22 + (q.tr > .75 ? sin(t * 46) * .015 : 0)); this.ey *= 1 + q.p * .06 - q.b * .05; this.ex *= 1 - q.p * .04 + q.b * .05; } else this.acao(a, t, q, [{ x: 0, y: 0 }, { x: 0, y: 0 }]); if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .06; this.gira('t', d * .2); this.gira('c', d * .3); this.gira('ba', -d * .3); this.gira('bb', -d * .3); } if (a.queda > 0) { const e = suave(0, 1, a.queda); this.ry += e * .2; this.gira('t', e * .3); this.gira('c', e * .4); } };

// asas grandes: cada uma encolhe e vira ao longo da raiz, então o bater passa por todos os meios-termos. bate: batidas por segundo; fecha: 0 aberta, 1 recolhida
KIND.asas = function (a, t, an) {
  const q = this.gesto(), { c } = this, D = c.D, dt = lim(a.t - (this.at ?? a.t), 0, .1), alvo = (a.bate ?? 1.15) * (1 + an * .5 + q.p * .5 + (a.fecha || 0) * -.7); this.at = a.t; this.ab = (this.ab || this.f0 * TAU) + dt * TAU * (this.av = mis(this.av ?? alvo, alvo, 1 - Math.exp(-dt * 6)));
  const w = this.ab, f = a.fecha || 0, asa = (n, fase, m, g) => { const i = c.ix[n]; if (i === undefined) return; const k = cos(w - fase) - .22 * sin(2 * (w - fase)); let e = 1 - m + m * k; e = mis(e, .82 + q.b * .18, max0(q.p * .85 + q.b * .7)); e = mis(e, .22, f); this.sy[i] = abs(e) < .07 ? .07 * (e < 0 ? -1 : 1) : e; this.sx[i] = 1 + (1 - abs(e)) * .1; this.r[i] += (g * sin(w - fase) - q.p * .1 + q.b * .35 + f * .5) * (n === 'wl' ? .6 : 1); };
  asa('wp', 0, .72, .16); asa('wl', .15, .72, .1); asa('wh', .75, .34, .13); this.ry = -sin(w - .5) * .035 * (1 - f) - q.p * .06 + q.b * .05; this.rx += D * (-q.p * .08 + q.b * .14); this.rr = -an * .1 + q.p * .14 - q.b * .24;
  this.gira('a1', sin(w - 1.2) * .07 + an * .12); this.gira('t', sin(t * 1.3) * .02); this.gira('c', sin(t * 1.1 + 1) * .05 + (q.tr > .75 ? sin(t * 46) * .015 : 0)); this.gira('x1', sin(t * 2.1) * .12 + sin(t * 7.3) * .03 - q.b * .3); this.gira('x2', sin(t * 2.1 - .8) * .12 - q.b * .3); this.gira('l1', sin(w - 1.7) * .08 + an * .2); this.gira('l2', sin(w - 2) * .07 + an * .15 - q.p * .3);
  if (this.dor > 0) { const d = suave(0, 1, this.dor); this.rx -= D * d * .06; this.rr += d * .2; this.gira('c', d * .3); } if (a.queda > 0) { const e = suave(0, 1, a.queda); this.ry += e * .12; this.gira('c', e * .3); }
};

Object.assign(Boneco.prototype, {
  // peças com movimento próprio: v = vaivém parado [giro, dx, dy, estica, ritmo, fase], p = armado, b = batendo [giro, dx, dy, estica]
  motores(t, an, q, f) { for (const m of this.c.motor) { const i = m.i, v = m.v || [0, 0, 0, 0, 1, 0], w = sin(t * v[4] + (v[5] || 0)), P = m.p || [0, 0, 0, 0], B = m.b || [0, 0, 0, 0], D = this.c.D; this.r[i] += v[0] * w + P[0] * q.p + B[0] * q.b + (m.giro ? m.giro * TAU * (q.f1 || 0) : 0); this.dx[i] += (v[1] * w + P[1] * q.p + B[1] * q.b) * D; this.dy[i] += v[2] * w + P[2] * q.p + B[2] * q.b; this.sy[i] *= 1 + v[3] * w + (P[3] || 0) * q.p + (B[3] || 0) * q.b; } },
  // golpes de quem tem braços
  acao(a, t, q, ps) {
    if (!q.k) return; const c = this.c, D = c.D, H = c.passada, { p, b, s } = q, W = c.arma[0].toLowerCase(), O_ = W === 'a' ? 'b' : 'a', treme = q.tr > .75 ? sin(t * 46) * .012 * (q.tr - .75) * 4 : 0; let k = q.k; if (k === 'bate') k = c.jeito; const g = GOLPE[k] || GOLPE.soco; const fr = c.pernas.length > 1 ? (c.pernas[0].tx * D > c.pernas[1].tx * D ? 0 : 1) : 0;
    const arma = (l, A, w) => { const i = c.ix['b' + l]; if (i === undefined) return; const e = c.f.frontal && (c.O[c.ix['a' + l] ?? i].x2 - c.O[i].x) * D < 0; let d = c.ix.t !== undefined ? this.r[c.ix.t] + (this.r[c.ix.q] || 0) : 0; d = this.mira('b' + l, A[0] * GR, w, d, e); d = this.mira('a' + l, A[1] * GR, w, d, e); this.mira('w' + l, A[2] * GR, w * (c.f.punho ?? 1), d, e); };
    switch (q.k) {
      case 'bate': case 'espada': case 'machado': case 'lanca': case 'faca': case 'soco': case 'esmaga': case 'garra': case 'cajado': {
        this.rx += D * (-p * .07 + b * .1); this.ry += H * (p * .12 + b * .1); this.gira('t', p * .2 - b * .3 + treme); this.gira('c', (k === 'morde' ? .3 : -.12) * p + (k === 'morde' ? -.3 : .16) * b); this.gira('m', -p * .34 + s * .2); ps[fr].x += D * (b * .1 - p * .02); ps[fr].y -= s * .05; ps[1 - fr].r = -b * .4;
        if (g.so) break; const lados = g.tr === 2 || c.arma.length > 1 ? ['a', 'b'] : [W]; for (const l of lados) { arma(l, g.p, p * .92); arma(l, g.b, b * .95); } if (lados.length < 2) { const m = c.f.outro ?? 1; this.gira('b' + O_, (p * .5 - b * .55) * m); this.gira('a' + O_, (p * .3 + b * .2) * m); } break;
      }
      case 'bote': { this.rx += D * (-p * .1 + b * .06); this.ry += H * (p * .26 + b * .12); this.gira('t', p * .1 - b * .42 + treme); this.gira('c', -p * .1 + b * .3); ps[fr].x += D * (b * .16); ps[1 - fr].x -= D * (p * .06 + b * .12); ps[1 - fr].r = -b * .7 - p * .3; ps[fr].y -= b * .03; arma(W, k === 'lanca' ? GOLPE.lanca.b : [40, 80, 95], b * .8); this.gira('b' + O_, (-p * .4 - b * .9) * (c.f.outro ?? 1)); break; }
      case 'tiro': { if (c.jeito === 'arco') { const m = W === 'a' ? 'b' : 'a'; this.gira('t', p * .07 - b * .03); this.gira('b' + m, -p * .16 - b * .42); this.gira('a' + m, p * .12 - b * .5); this.gira('b' + W, p * .05 + b * .12); this.gira('c', -p * .05); this.rx -= D * (p * .02 + s * .03); this.ry += H * p * .04; const f = c.ix.fl; if (f !== undefined) { if (this.ac.f === 1) this.sx[f] = this.sy[f] = 0; else this.dx[f] -= D * p * .03; } break; } this.gira('t', p * .18 - b * .22 + treme); arma(W, [150, 190, 200], p * .85); arma(W, [78, 88, 92], b * .95); this.gira('c', -p * .1 + b * .1); this.rx += D * (-p * .05 + b * .05); this.ry += H * .08 * (p + b); break; }
      case 'ergue': { this.gira('t', p * .12 - b * .2 + treme); this.gira('c', p * .16 - b * .05); this.ry -= p * .015 - b * H * .1; for (const l of ['a', 'b']) arma(l, [148, 168, 176], p * .85), arma(l, [70, 78, 100], b * .8); break; }
      case 'pisa': { const f = fr; ps[f].y -= p * H * .55; ps[f].x += D * p * .05; ps[f].r = p * .35; this.gira('t', p * .16 - b * .26 + treme); this.gira('c', -p * .08 + b * .1); this.ry += b * H * .22; for (const l of ['a', 'b']) this.gira('b' + l, p * .7 + b * .5); break; }
      case 'sopro': { this.gira('t', p * .2 - b * .2); this.gira('c', p * .3 - b * .14 + treme); this.rx += D * (-p * .06 + b * .06); this.ry += H * .1 * (p + b); this.gira('ba', -p * .4 - b * .3); this.gira('bb', -p * .4 - b * .3); break; }
    }
  },
});
