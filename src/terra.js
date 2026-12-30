// O chão que reage: mato que abre, balança e se corta, pegadas que se apagam, beira d'água e a sombra conforme a hora.
import { G, prog, poe, mistura, malha, Lote, deImagem, RUIDO } from './gl.js';
import { J, toca, pan } from './ctx.js';
import { lim, mis, segue, sorte } from './tempo.js';
import { LARG, ALT, TETO, GRADE, GX, GY } from './mundo.js';
import { pisoEm } from './piso.js';
import { armaDe } from './gravado.js';
import { FX } from './fx.js';
import { poeEfeito } from './combate.js';

const DM = __MATO__, PI = Math.PI, { sin, cos, abs, hypot, min, max } = Math, CEL = 160;

// ---- tinta do mato: a folha é desenhada em tons (vermelho = claro ou escuro, verde = pétala, azul = cor da pétala) e pega a cor do lugar onde nasce
const V_MATO = `in vec2 a;layout(location=1) in vec4 i1;layout(location=2) in vec4 i2;layout(location=3) in vec4 i3;uniform vec4 C;uniform vec2 O;uniform float t,vento,nuvem;out vec2 u;out vec4 c;out float som;${RUIDO}
void main(){
  float h=1.-a.y,g=sin(t*.8-i1.x*.55+i1.y*.35)*.5+.5;g*=g;
  float b=i2.y+((.03+.09*g)*sin(t*2.7+i1.x*2.3+i1.y*1.9)+g*.1)*vento*(1.-.7*min(1.,abs(i2.y))),B=max(abs(b),.001),x=(a.x-.5)*i1.z*(1.+i2.z*.8*h),k=cos(B*h),s=sin(B*h);
  vec2 l=vec2((1.-k)/B*sign(b)*i1.w+x*k,-s/B*i1.w*(1.-.32*i2.z)+x*s*sign(b)*.6),m=i1.xy+l;
  float n=mod(i2.x,4.),r=floor(i2.x/4.);u=vec2(n+(i2.w<0.?1.-a.x:a.x)*.98+.01,r+a.y*.98+.01)/vec2(4.,2.);c=i3;
  som=1.;if(nuvem>.001){vec2 p=i1.xy-O;som-=nuvem*smoothstep(.46,.7,vn(p*.32+vec2(t*.05,t*.02))*.65+vn(p*.9+vec2(t*.09,3.))*.35);}
  gl_Position=vec4((m-C.xy)*C.zw,0.,1.);
}`;
const F_MATO = `in vec2 u;in vec4 c;in float som;uniform sampler2D m,lz;uniform vec2 res;uniform vec3 filtro;out vec4 o;
void main(){
  vec4 z=texture(m,u,-.4);if(z.a<.02)discard;vec3 q=z.rgb/z.a,r=mix(c.rgb*vec3(.47,.55,.46),c.rgb*vec3(1.24,1.23,1.05)+vec3(.04,.045,0.),q.r);
  r=mix(r,mix(vec3(1.,.84,.22),mix(vec3(.98,.96,.9),vec3(.93,.45,.6),smoothstep(.6,.9,q.b)),smoothstep(.1,.4,q.b))*(.55+.5*q.r),q.g);
  vec3 L=texture(lz,gl_FragCoord.xy/res).rgb*2.*som;L/=1.+.5*max(max(L.r,max(L.g,L.b))-1.12,0.);r*=L*filtro;
  float al=z.a*c.a;o=vec4(r*al,al);
}`;
// ---- marcas no chão: 0 bota, 1 pata, 2 casco, 3 garra, 5 anel na água
const V_MARCA = `in vec2 a;layout(location=1) in vec4 i1;layout(location=2) in vec4 i2;layout(location=3) in vec4 i3;uniform vec4 C;uniform vec2 O;uniform float Hz;out vec2 v,q,of;out vec4 c;flat out vec3 d;
void main(){
  v=a*2.-1.;d=i2.xyz;c=i3;float s=sin(i1.z),k=cos(i1.z);vec2 l=v*i1.w;if(i2.x<4.5)l.y*=.52*i2.w;l=mat2(k,s,-s,k)*l;l.y*=.62;
  of=vec2(s,k/.52*i2.w)*.13;vec2 m=i1.xy+l;q=(m-O)*Hz;gl_Position=vec4((m-C.xy)*C.zw,0.,1.);
}`;
const F_MARCA = `in vec2 v,q,of;in vec4 c;flat in vec3 d;uniform sampler2D bm,lz;uniform vec2 tam,res;uniform vec3 filtro;out vec4 o;
float S(vec2 p){
  if(d.x<.5)return max(smoothstep(1.,.72,length((p-vec2(.3,.06))/vec2(.62,.86))),smoothstep(1.,.68,length((p+vec2(.64,0.))/vec2(.32,.68))));
  if(d.x<1.5){float f=smoothstep(1.,.68,length((p+vec2(.34,0.))/vec2(.5,.62)));for(int i=0;i<4;i++){float y=float(i)*.52-.78;f=max(f,smoothstep(1.,.6,length((p-vec2(.62-.42*y*y,y))/vec2(.26,.26))));}return f;}
  if(d.x<2.5)return smoothstep(1.,.7,length((vec2(p.x,abs(p.y)-.46))/vec2(.86-.2*p.x,.4)));
  float f=0.;for(int i=0;i<3;i++){float g=(float(i)-1.)*.55;vec2 z=p+vec2(.7,0.);z=vec2(z.x*cos(g)+z.y*.6*sin(g),z.y*.6*cos(g)-z.x*sin(g));f=max(f,smoothstep(.13,.04,abs(z.y)+max(0.,z.x-1.3)+max(0.,-z.x)));}return f;
}
void main(){
  if(textureLod(bm,clamp(q,vec2(0.),tam-.01)/tam,0.).r*${TETO}.>q.y+2.)discard;
  vec3 L=texture(lz,gl_FragCoord.xy/res).rgb*2.;L/=1.+.5*max(max(L.r,max(L.g,L.b))-1.12,0.);L*=filtro;
  if(d.x>4.5){float r=length(v),R=.2+.76*d.y,e=smoothstep(.075,0.,abs(r-R))+.4*smoothstep(.06,0.,abs(r-R*.62));e*=(1.-d.y)*c.a*step(r,1.);if(e<.004)discard;o=vec4(c.rgb*L*e,e*.7);return;}
  float a=S(v),b=max(S(v+of)-a,0.),f=c.a;if(a+b<.01)discard;
  vec3 r=c.rgb*L*a+mix(c.rgb*1.5,vec3(1.,1.,1.02),d.z)*L*b*.75;float al=(a+b*.75)*f;o=vec4(r*f,al);
}`;

const MAXM = 260, MAXP = 220, COR = { neve: [.3, .4, .6], areia: [.4, .28, .16], terra: [.17, .11, .07], molhado: [.1, .1, .13] };
const CASCO = new Set(['javali', 'touro', 'cervo', 'mamute']), GARRA = new Set(['esqueleto', 'esq_arq', 'gladiador', 'gralha', 'dragao', 'salamandra', 'yeti']), SEM = new Set(['mole', 'coisa', 'voa', 'asas', 'haste', 'patas', 'lacraia', 'morto']), QUATRO = new Set(['quad', 'salto']);
const AREIA = new Set(['costa', 'navio']);

// desenha as oito moitas uma vez só, em tons de cinza
function folha() {
  const c = document.createElement('canvas'); c.width = CEL * 4; c.height = CEL * 2; const x = c.getContext('2d'); let s = 7; const r = (a, b) => a + (b - a) * ((s = s * 16807 % 2147483647) / 2147483647), tom = (v, g = 0, b = 0) => `rgb(${v * 255 | 0},${g * 255 | 0},${b * 255 | 0})`; x.lineJoin = x.lineCap = 'round';
  // uma lâmina: base estreita, barriga no meio, ponta fina que cai para o lado
  const lam = (x0, y0, dx, h, w, a, b) => {
    const g = x.createLinearGradient(x0, y0, x0 + dx, y0 - h); g.addColorStop(0, tom(a)); g.addColorStop(.5, tom(mis(a, b, .55))); g.addColorStop(1, tom(b)); const mx = x0 + dx * .22, my = y0 - h * .66, px = x0 + dx, py = y0 - h;
    x.beginPath(); x.moveTo(x0 - w * .3, y0); x.quadraticCurveTo(mx - w * .75, my, px, py); x.quadraticCurveTo(mx + w * .75, my + w * .4, x0 + w * .3, y0); x.closePath(); x.lineWidth = 2.2; x.strokeStyle = tom(a * .55); x.stroke(); x.fillStyle = g; x.fill();
  };
  const base = (cx, y, w) => { x.save(); x.translate(cx, y); x.scale(1, .2); const g = x.createRadialGradient(0, 0, 2, 0, 0, w); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, w, 0, 7); x.fill(); x.restore(); };
  // n lâminas em leque; as de trás são altas e escuras, as da frente baixas e claras
  const tufo = (cx, y, n, alt, leque, w, cl = 1) => { for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) { const t = (i + r(.1, .9)) / n * 2 - 1, h = alt * (1 - .34 * t * t) * r(.72, 1.04) * [1, .86, .6][f], e = [0, .13, .26][f]; lam(cx + t * w * 1.6, y + f * 1.5, t * leque * r(.75, 1.15) + r(-5, 5), h, w * r(.8, 1.15), .06 + e * .6, (.46 + e * 1.5 + r(-.06, .1)) * cl); } };
  const em = (i, f) => { x.save(); x.beginPath(); const X = i % 4 * CEL, Y = (i / 4 | 0) * CEL; x.rect(X, Y, CEL, CEL); x.clip(); f(X + CEL / 2, Y + CEL - 9); x.restore(); };
  em(0, (cx, y) => { base(cx, y, 52); tufo(cx, y, 8, 122, 52, 8); });
  em(1, (cx, y) => { base(cx, y, 62); tufo(cx, y, 10, 88, 66, 8); });
  em(2, (cx, y) => { base(cx, y, 44); tufo(cx, y, 6, 128, 46, 8.5); for (const d of [-66, 58, 30]) lam(cx + d * .1, y, d, 104, 9, .2, .86); });
  em(3, (cx, y) => { base(cx, y, 50); tufo(cx, y, 9, 146, 40, 9.5); });
  em(4, (cx, y) => { base(cx, y, 48); tufo(cx, y, 7, 116, 40, 9); for (const [d, h] of [[-26, 132], [8, 146], [34, 126]]) { x.strokeStyle = tom(.5); x.lineWidth = 2.6; x.beginPath(); x.moveTo(cx + d * .15, y); x.quadraticCurveTo(cx + d * .3, y - h * .6, cx + d, y - h + 14); x.stroke(); for (let k = 0; k < 7; k++) for (const q of [-1, 1]) { const g = k / 7, X = cx + d * (.62 + .38 * g), Y = y - (h - 14) * (.76 + .24 * g); x.save(); x.translate(X, Y); x.rotate(d * .012 + q * .55); x.beginPath(); x.ellipse(q * 2.4, -4, 2.8, 6.4, 0, 0, 7); x.fillStyle = tom(.95); x.strokeStyle = tom(.3); x.lineWidth = 1.2; x.fill(); x.stroke(); x.restore(); } } });
  em(5, (cx, y) => { base(cx, y, 56); for (const [d, h, k] of [[-58, 74, .5], [58, 78, .55], [-34, 112, .72], [36, 108, .74], [0, 126, .88]]) { let ax = cx, ay = y; for (let i = 1; i <= 11; i++) { const g = i / 11, X = cx + d * g ** 1.25, Y = y - h * (1 - (1 - g) ** 1.7) + g * g * abs(d) * .3, an = Math.atan2(Y - ay, X - ax), L = 21 * (1 - g) ** .6 + 3; if (i > 1) for (const q of [-1, 1]) { x.save(); x.translate(X, Y); x.rotate(an + q * 1.05); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .5, -q * 1 - 4.6, L, 0); x.quadraticCurveTo(L * .5, 4.6, 0, 0); x.fillStyle = tom(k * r(.82, 1.12)); x.strokeStyle = tom(.05); x.lineWidth = 1.5; x.fill(); x.stroke(); x.restore(); } ax = X; ay = Y; } } });
  em(6, (cx, y) => { base(cx, y, 48); tufo(cx, y, 8, 92, 54, 7.5); for (const [d, h, k] of [[-44, 96, 0], [-14, 122, .5], [20, 104, .5], [46, 86, 0], [4, 78, .5]]) { x.strokeStyle = tom(.42); x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx + d * .2, y); x.quadraticCurveTo(cx + d * .4, y - h * .6, cx + d, y - h); x.stroke(); for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283 + d; x.beginPath(); x.ellipse(cx + d + cos(w) * 6.6, y - h + sin(w) * 4.8, 5.4, 4.1, w, 0, 7); x.fillStyle = tom(r(.75, .98), 1, k); x.strokeStyle = tom(.12, .5, k); x.lineWidth = 1; x.fill(); x.stroke(); } x.beginPath(); x.arc(cx + d, y - h, 3.6, 0, 7); x.fillStyle = tom(.72, 1, 0); x.fill(); } });
  em(7, (cx, y) => { base(cx, y, 34); const ramo = (X, Y, a, L, w, n) => { const X1 = X + cos(a) * L, Y1 = Y + sin(a) * L; x.strokeStyle = tom(.04); x.lineWidth = w + 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X1, Y1); x.stroke(); x.strokeStyle = tom(.34); x.lineWidth = w; x.stroke(); if (n) for (let i = 0; i < 2 + (n > 1); i++) ramo(X + (X1 - X) * r(.5, 1), Y + (Y1 - Y) * r(.5, 1), a + r(-.75, .75), L * r(.5, .72), w * .66, n - 1); else { x.fillStyle = tom(.95, 1, .5); x.beginPath(); x.arc(X1, Y1, r(2, 3.6), 0, 7); x.fill(); } }; for (const a of [-1.95, -1.5, -1.15]) ramo(cx, y, a, r(44, 58), 5, 2); tufo(cx, y, 4, 58, 40, 7, .8); });
  return deImagem(c, { mip: true });
}

// ---- mato de um lugar, tirado das medidas: posição, tamanho, tipo e cor
function abre(z) {
  const b = atob(DM[z.id]), n = b.length / 7 | 0, T = { n, x: new Float32Array(n), y: new Float32Array(n), h: new Float32Array(n), t: new Uint8Array(n), c: new Float32Array(n * 3), b: new Float32Array(n), v: new Float32Array(n), s: new Float32Array(n), k: new Float32Array(n).fill(1), e: new Float32Array(n), q: new Float64Array(n), f: new Uint8Array(n), z: new Float32Array(n) }, B = i => b.charCodeAt(i);
  for (let i = 0; i < n; i++) { const o = i * 7, c = B(o + 5) | B(o + 6) << 8, q = z.m((B(o) | B(o + 1) << 8) / 32, (B(o + 2) | B(o + 3) << 8) / 64); T.x[i] = q.x; T.y[i] = q.y; T.t[i] = B(o + 4) >> 5; T.h[i] = .1 + (B(o + 4) & 31) / 31 * .4; T.c.set([(c >> 11) / 31, (c >> 5 & 63) / 63, (c & 31) / 31], i * 3); }
  return T;
}
const primeiro = (Y, n, y) => { let a = 0, b = n; while (a < b) { const m = a + b >> 1; if (Y[m] < y) a = m + 1; else b = m; } return a; };

export const terra = {
  m: null, M: [], F: [], im: 0, focos: [], sinais: [], itens: [], base: [-.42, .3, .34], ys: new Float32Array(MAXM), ia: 0,
  prepara() { this.PM = prog(V_MATO, F_MATO, 'mato'); this.PC = prog(V_MARCA, F_MARCA, 'marcas'); this.lt = new Lote(MAXM, [4, 4, 4], malha(1, 4)); this.lm = new Lote(MAXP, [4, 4, 4]); J.terra = this; },
  mato(z) { return DM[z?.id] ? z.mato ??= abre(z) : null; },
  // quantos centímetros de água no pé: 0 no seco, 1 no mais fundo que se pisa
  fundo(z, x, y) { if (!z?.ag) return 0; const p = z.p(x, y), i = p.x / GRADE | 0, j = p.y / GRADE | 0; return i < 0 || j < 0 || i >= GX || j >= GY ? 0 : z.ag[j * GX + i]; },

  quadro(dt) {
    const M = J.mundo, c = M.cam, w = c.vw / 2 + 1.2, h = c.vh / 2 + 1.4, A = []; if (!M.atual) return;
    for (const L of [J.grupo, J.inimigos, J.aliados, J.npcs, J.figuras]) for (const v of L) { const a = v.a; if (!a?.zona || v.escondido || v.oculto || v.fora || a.alfa < .2 || abs(a.x - c.x) > w || abs(a.y - c.y) > h) { if (a) a._ux = undefined; continue; } if (dt > 1e-4) this.anda(v, a, dt, A); }
    if (dt > 1e-4 && this.F.length) this.queima(dt);
    if (dt > 1e-4) for (const z of [M.atual, M.viz]) if (z) this.mexe(z, dt, A); for (const m of this.M) m.k += dt / m.dur;
    // sol: baixo e comprido de manhã e à tarde, curto ao meio-dia; de noite, a lua
    const l = M.atual.l, u = (M.hora - .25) / .52, B = this.base; let x = -.42, y = .3, k = .34; if (!l.interno) { if (u > 0 && u < 1) { const e = sin(u * PI), q = .42 / (e + .28); x = -cos(u * PI) * q - .12; y = .3 * (.62 + .38 * e); k = .46 * min(1, .72 + e * .4) * min(1, u / .05, (1 - u) / .05); } else { x = .46; y = .27; k = .22 * min(1, (u > .5 ? u - 1 : -u) / .04); } if (J.climaX?.chuva) k *= .5; if (J.breu) k *= .3; } B[0] = x; B[1] = y; B[2] = k;
  },
  // quem passa: empurra o mato, deixa pegada e espalha água
  anda(v, a, dt, A) {
    const vx = a._ux === undefined ? 0 : lim((a.x - a._ux) / dt, -9, 9), vy = a._ux === undefined ? 0 : lim((a.y - a._uy) / dt, -9, 9); a._ux = a.x; a._uy = a.y; const alto = (a.alt || 0) + (a.voa || 0), r = (v.r || .28) * (v.chefe ? 1.15 : .8);
    if (alto < .3) A.push(a.x, a.y, r + (a.deita > .4 ? .25 : 0), vx, vy); const ag = a.zona.ag ? this.fundo(a.zona, a.x, a.y) * (alto < .25 ? 1 : 0) : 0, era = a.agua || 0; a.agua = ag || era > .002 ? segue(era, ag * .19, ag ? 9 : 14, dt) : 0; if (ag > .1) a._mol = J.t; const vel = hypot(vx, vy / .74);
    if (ag > .1 && !v.morto) { if (era < .02 && vel > 3 || a._noAr > .3 && alto < .05) this.respinga(a.x, a.y, 1.1); if (J.t - (a._an || 0) > (vel > .5 ? .5 : 1.3)) { a._an = J.t; if (ag > .3) this.anel(a.x, a.y, .24 + .1 * a.tam, .26); } } a._noAr = alto;
    if (a.andando < .3 || a.pose || alto > .1 || a.anim === 'flutua') return; const k = a.b?.c.k; if (SEM.has(k)) return; const f = a.b?.c.pernas?.[0]?.fase || 0, m = Math.floor(((a.passo + f) % 1 + 1) % 1 * 2); if (m === a._pm) return; const novo = a._pm === undefined; a._pm = m; if (!novo && vel > .2) this.pisa(v, a, m, vx, vy / .74, vel, k);
  },
  pisa(v, a, m, vx, vy, vel, k) {
    const z = a.zona, ch = pisoEm({ zona: z, x: a.x, y: a.y }), dx = vx / vel, dy = vy / vel, corre = vel > 2.6, la = (m ? 1 : -1) * .05 * a.tam, fr = (corre ? .2 : .13) * a.tam, x = a.x + dx * fr - dy * la, y = a.y + (dy * fr + dx * la) * .62;
    if (ch === 'agua') { const f = this.fundo(z, x, y); if (f > .3) this.anel(x, y, corre ? .36 : .27, .2 + f * .2); this.respinga(x, y, (corre ? .8 : .35) * (.5 + f * .5)); return; }
    const mol = a._mol !== undefined && J.t - a._mol < 2.6, q = ch === 'neve' ? 'neve' : ch === 'terra' ? AREIA.has(z.id) ? 'areia' : 'terra' : mol ? 'molhado' : ''; if (!q || z.l.interno && !mol) return;
    const arte = a.arte, tp = CASCO.has(arte) ? 2 : GARRA.has(arte) ? 3 : QUATRO.has(k) ? 1 : 0, C = COR[mol && q !== 'neve' ? 'molhado' : q], F = { neve: .72, areia: .55, terra: .34, molhado: .36 }[mol && q !== 'neve' ? 'molhado' : q], D = mol && q !== 'neve' ? 5 : { neve: 17, areia: 13, terra: 7 }[q], T = (tp ? .06 * a.tam + .025 : .1 * a.tam) * (q === 'neve' ? 1.12 : q === 'terra' ? .86 : 1), g = Math.atan2(dy, dx), poe1 = (X, Y) => this.marca({ x: X, y: Y, g, w: T, tp, dur: D * sorte(.85, 1.15), f: F, c: C, z, l: m ? 1 : -1, br: q === 'neve' ? 1 : q === 'areia' ? .35 : 0 });
    poe1(x, y); if (tp && k !== 'bip') poe1(a.x - dx * .3 * a.tam - dy * la, a.y + (-dy * .3 * a.tam + dx * la) * .62);
    if (corre && v !== J.heroi || corre && q === 'neve') J.fx.poeira(x, y, 1, q === 'neve' ? [.9, .95, 1] : z.l.poeira);
  },
  marca(m) { m.k = 0; if (this.M.length < MAXP) this.M.push(m); else { this.M[this.im] = m; this.im = (this.im + 1) % MAXP; } },
  anel(x, y, w, f) { this.marca({ x, y, g: 0, w, tp: 5, dur: .95, f, c: [.86, .96, 1], z: J.mundo.atual, l: 1, br: 0 }); },
  respinga(x, y, f = 1) { const n = Math.ceil(9 * f * J.fx.qualidade); for (let i = 0; i < n; i++) J.fx.par({ x: x + sorte(-.1, .1), y: y + sorte(-.03, .03), vx: sorte(-.9, .9) * (.5 + f * .4), vy: -sorte(.7, 1.9) * (.55 + f * .4), g: 6.2, arr: .5, tam: sorte(.012, .03) * (.8 + f * .35), c: [.82, .94, 1], a: .9, tp: 3, ad: .3, dur: sorte(.3, .55) }); if (f > 1) this.anel(x, y, .55, .5); },

  // mola de cada tufo: quem passa abre para os lados; solto, volta balançando
  mexe(z, dt, A) {
    const T = this.mato(z); if (!T) return; const c = J.mundo.cam, h = min(dt, .034), y1 = c.y + c.vh / 2 + .6, x0 = c.x - c.vw / 2 - .4, x1 = c.x + c.vw / 2 + .4, av = J.fx.l.filter(q => q.tipo === 8 || q.tipo === 9 || q.tipo === 16).concat(this.sinais), it = this.itens;
    for (let i = primeiro(T.y, T.n, c.y - c.vh / 2 - .3); i < T.n && T.y[i] < y1; i++) {
      const x = T.x[i], y = T.y[i]; if (x < x0 || x > x1) continue; let b = 0, s = 0, ar = 0;
      for (let k = 0; k < A.length; k += 5) { const dx = x - A[k], dy = (y - A[k + 1]) / .62, R = A[k + 2] + .15; if (abs(dx) > R || abs(dy) > R) continue; const d = hypot(dx, dy); if (d < R) { const q = 1 - d / R; b += dx / (abs(dx) + .05) * q * 1.35; s = max(s, q); ar += A[k + 3] * q; } }
      const solto = !s; let bb = T.b[i], vv = T.v[i]; if (solto && abs(bb) + abs(vv) < .004) { T.b[i] = T.v[i] = 0; } else { vv += (((lim(b + ar * .09, -1.3, 1.3)) - bb) * (solto ? 74 : 190) - vv * (solto ? 5.2 : 17)) * h; T.v[i] = vv; T.b[i] = lim(bb + vv * h, -1.45, 1.45); }
      T.s[i] = segue(T.s[i], min(1, s * 1.5), solto ? 5 : 16, dt); if (T.k[i] < 1 && !T.f[i] && J.t > T.q[i]) { T.k[i] = min(1, T.k[i] + dt / 5); T.z[i] = max(0, T.z[i] - dt / 3); }
      let e = 0; for (const q of av) { const dx = x - q.x, dy = (y - q.y) / .62; if (q.tipo === 9) { const g = q.rot || 0, a = dx * cos(g) + dy * sin(g), l = dy * cos(g) - dx * sin(g); if (abs(a) < q.w / 2 && abs(l) < q.h / 2 + .1) e = 1; } else if (hypot(dx, dy) < q.w / 2 + .08) e = 1; } if (!e) for (const o of it) { const dy = y - o.y; if (dy > -.03 && dy < .42 && abs(x - o.x) < .3) { e = 1; break; } } T.e[i] = segue(T.e[i], e, 9, dt);      // aviso de golpe, pegada de missão ou coisa no chão: o mato em cima fica transparente
    }
  },
  // golpe: lâmina corta, o resto deita
  golpe(de, ang, alc, ab) {
    const z = de.zona, T = z && this.mato(z); if (!T || de.oculto) return; const ar = armaDe(de), corta = !de.d?.ataques && (ar === 'corte' || ar === 'machado' || ar === 'garra'); let n = 0;
    for (let i = primeiro(T.y, T.n, de.y - alc * .74 - .1); i < T.n && T.y[i] < de.y + alc * .74 + .25; i++) {
      const dx = T.x[i] - de.x, dy = (T.y[i] - de.y) / .74, d = hypot(dx, dy); if (d > alc + .1 || T.k[i] < .5) continue; if (d > .3 && abs((Math.atan2(dy, dx) - ang + 9.4248) % 6.2832 - PI) > ab + .1) continue;
      if (!corta) { T.v[i] += dx / (d + .1) * 9; continue; } T.k[i] = sorte(.26, .36); T.q[i] = J.t + sorte(55, 95); T.v[i] += dx / (d + .1) * 6; if (n++ > 9) continue; const c = T.c.subarray(i * 3, i * 3 + 3);
      for (let k = 0; k < 3; k++) J.fx.par({ x: T.x[i] + sorte(-.06, .06), y: T.y[i] - T.h[i] * sorte(.3, .8), vx: dx / (d + .2) * sorte(.4, 1.6) + sorte(-.5, .5), vy: -sorte(.5, 1.5), g: 2.6, arr: 1.6, tam: sorte(.022, .042), rot: sorte(0, 6), gira: sorte(-7, 7), c: [c[0] * sorte(.8, 1.15), c[1] * sorte(.85, 1.15), c[2] * .8], a: .95, tp: 2, ad: 0, dur: sorte(.6, 1.1), onda: .5 });
    }
    if (n) toca('folhas', { tom: 1.25, forca: min(.8, .3 + n * .05), pan: pan(de.x) });
  },
  // fogo no mato: pega no tufo, passa para os vizinhos e deixa cinza, que rebrota um minuto depois. Só queima monstro. Devolve quantos tufos pegaram
  incendeia(x, y, r, de, g = 0) {
    const z = J.mundo.atual, T = z && !z.l.interno && !((J.climaX?.chuva || 0) > 1) && this.mato(z); if (!T) return 0; let n = 0;
    for (let i = primeiro(T.y, T.n, y - r * .62); i < T.n && T.y[i] < y + r * .62 && this.F.length < 26; i++) { const d = hypot(T.x[i] - x, (T.y[i] - y) / .62); if (d > r || T.f[i] || T.k[i] < .55) continue; T.f[i] = 1; n++; this.F.push({ T, i, z, de, g, x: T.x[i], y: T.y[i], t: -d * .3 - Math.random() * .12, dur: sorte(1.7, 2.7), s: Math.random() * 40, fx: null }); }
    if (n && !g) toca('fogo', { forca: .55, pan: pan(x) }); return n;
  },
  queima(dt) {
    const z = J.mundo.atual, F = this.F; let luz = 0; this.tq = (this.tq || 0) + dt; const bate = this.tq > .4; if (bate) this.tq = 0;
    for (let j = F.length - 1; j >= 0; j--) {
      const f = F[j], { T, i } = f, H = T.h[i]; f.t += dt; const k = f.t / f.dur; if (f.z !== z || k >= 1) { if (f.fx) J.fx.tira(f.fx); T.f[i] = 0; T.k[i] = .2; T.z[i] = 1; T.q[i] = J.t + sorte(60, 100); F.splice(j, 1); if (f.z === z) J.fx.efeito('fumo', f.x, f.y - .15, .4, .4, '#4a4440', 1.1, { s: f.s, ao: (q, v) => { q.y = f.y - .15 - v * .5; q.w = q.h = .3 + v * .4; } }); continue; }
      if (k <= 0) continue; if (!f.fx) f.fx = J.fx.add({ tipo: FX.labareda, x: f.x, y: f.y, w: .1, h: .1, cor: [1, .42, .08], k: 1, s: f.s, alfa: 0, pe: f.y + .02 }); const a = min(1, k * 7, (1 - k) * 3.2), h = (.34 + H * 1.35) * (.55 + .45 * a) * (1 + .08 * sin(J.t * 11 + f.s)); f.fx.alfa = a; f.fx.h = h; f.fx.w = h * .84; f.fx.y = f.y + .02 - h * .48;
      T.k[i] = max(.2, 1 - k * .85); T.z[i] = min(1, k * 1.7); T.v[i] += sorte(-1, 1) * 14 * dt; if (luz++ < 5) J.mundo.luz(f.x, f.y - .2, 1.5, [1.2, .6, .2], .5 * a); if (Math.random() < dt * 5) J.fx.par({ x: f.x + sorte(-.1, .1), y: f.y - h * .6, vx: sorte(-.12, .12), vy: -sorte(.5, 1.1), tam: sorte(.012, .03), c: [1, .6, .2], tp: 0, dur: sorte(.6, 1.1), onda: .4 });
      if (!f.foi && k > .3) { f.foi = 1; if (f.g < 3 && Math.random() < .8 - f.g * .2) this.incendeia(f.x, f.y, .5, f.de, f.g + 1); }
      if (bate && a > .4) for (const v of J.inimigos) if (!v.morto && !v.escondido && !v.fixo && (v.a?.voa || 0) < .5 && hypot(v.x - f.x, (v.y - f.y) / .74) < v.r + .26) poeEfeito(v, 'queimar', 1.4, max(f.de.st.mag, f.de.st.atq) * .12, f.de);
    }
  },
  // onda de força: deita tudo para fora
  sopra(x, y, r, f = 1) { for (const z of [J.mundo.atual, J.mundo.viz]) { const T = z && z.mato; if (!T) continue; for (let i = primeiro(T.y, T.n, y - r * .7); i < T.n && T.y[i] < y + r * .7; i++) { const dx = T.x[i] - x, dy = (T.y[i] - y) / .62, d = hypot(dx, dy); if (d < r) T.v[i] += dx / (d + .15) * 13 * f * (1 - .6 * d / r); } } },

  // ---- pintura
  pintaChao() {
    const M = J.mundo, z = M.atual, L = this.lm, c = M.cam; L.zera(); for (const m of this.M) { if (m.k >= 1 || m.z !== z || abs(m.x - c.x) > c.vw / 2 + .4 || abs(m.y - c.y) > c.vh / 2 + .4) continue; const a = m.tp === 5 ? m.f : m.f * min(1, (1 - m.k) * 2.2); L.poe(m.x, m.y, m.g, m.w, m.tp, m.k, m.br, m.l, m.c[0], m.c[1], m.c[2], a); }
    if (L.n) { mistura('normal'); poe(this.PC, { C: c.C, O: [z.ox, z.oy], Hz: z.H, bm: z.bm, lz: M.lz.t, tam: [LARG, ALT], res: [G.w, G.h], filtro: M.filtro }); L.desenha(); } this.enche();
  },
  // todo o mato da tela, de trás para a frente
  enche() {
    const M = J.mundo, c = M.cam, L = this.lt, Y = this.ys, y0 = c.y - c.vh / 2 - .1, y1 = c.y + c.vh / 2 + .55, x0 = c.x - c.vw / 2 - .3, x1 = c.x + c.vw / 2 + .3, q = J.fx.qualidade; L.zera(); this.ia = 0; const Q = [];
    for (const z of [M.atual, M.viz]) { const T = z?.pronta && this.mato(z); if (!T) continue; for (let i = primeiro(T.y, T.n, y0); i < T.n && T.y[i] < y1; i++) if (T.x[i] > x0 && T.x[i] < x1 && (q > .7 || i % 3)) Q.push([T, i]); } if (M.viz) Q.sort((a, b) => a[0].y[a[1]] - b[0].y[b[1]]);
    for (const [T, i] of Q) { if (L.n >= MAXM) break; const k = T.k[i], h = T.h[i] * k, o = i * 3, cz = 1 - .8 * T.z[i]; Y[L.n] = T.y[i]; L.poe(T.x[i], T.y[i] + .012, T.h[i] * (1 - (1 - k) * .25), h, T.t[i], T.b[i] * (k < .6 ? .4 : 1), T.s[i], i & 1 ? 1 : -1, T.c[o] * cz, T.c[o + 1] * cz, T.c[o + 2] * cz, 1 - .62 * T.e[i]); } L.sobe();
  },
  pintaAte(y) {
    const L = this.lt, i0 = this.ia; let i = i0; while (i < L.n && this.ys[i] <= y) i++; if (i === i0) return; this.ia = i; const M = J.mundo, z = M.atual; mistura('normal');
    poe(this.PM, { m: this.tx ??= folha(), lz: M.lz.t, C: M.cam.C, O: [z.ox, z.oy], res: [G.w, G.h], t: M.t, vento: J.climaX?.chuva > 2 ? 2.4 : z.id === 'gelo' ? 1.5 : 1, nuvem: z.l.nuvem ?? .16, filtro: M.filtro }); L.trecho(i0, i);
  },
  // para onde cai a sombra de alguém: o sol ou a lua, e de noite a luz mais forte por perto
  sombra(a, u) {
    const B = this.base, M = J.mundo, esc = 1 - M.sol; let x = B[0], y = B[1], k = B[2], w = 0;
    if (esc > .25) { let m = 0, lx = 0, ly = 0; for (const f of this.focos) { const dx = a.x - f[0], dy = (a.y - f[1]) / .74, d = hypot(dx, dy); if (d < f[2] && d > .34) { const q = (1 - d / f[2]) * f[3]; if (q > m) { m = q; lx = dx / d; ly = dy / d; } } } if (m) { w = lim(m * 2.4, 0, 1) * lim((esc - .25) * 2.5, 0, 1); x = mis(x, lx * .95, w); y = mis(y, -ly * .6, w); k = mis(k, .5, w); } }
    const S = a._sb ??= [x, y, k], f = 1 - Math.exp(-(M.dt || 0) * 7); S[0] += (x - S[0]) * f; S[1] += (y - S[1]) * f; S[2] += (k - S[2]) * f; u.sk = S[0]; u.sh = S[1]; return S[2] * (a.agua > .02 ? .45 : 1);
  },
};
