// O mundo: cada lugar é uma pintura grande, cortada em ladrilhos, com água, folhas, luz e o que fica na frente do herói.
import { G, prog, poe, desenha, mistura, textura, alvo, noAlvo, RUIDO, solta, deImagem, cor } from './gl.js';
import { imagem, tex } from './carga.js';
import { lim, mis, segue } from './tempo.js';
import { LUGARES, LIGACOES } from './dados/lugares.js';
import { J } from './ctx.js';

export const LARG = 1344, ALT = 756, GRADE = 4, GX = LARG / GRADE, GY = ALT / GRADE, TETO = 800;
const DZ = __ZONAS__;               // medidas de cada pintura (pasta medidas/)
export const temArte = id => !!DZ[id];

const V_CHAO = `in vec2 a;uniform vec4 R,C;uniform vec2 O;uniform float un;out vec2 p;
void main(){p=R.xy+a*R.zw;vec2 m=O+p*un;gl_Position=vec4((m-C.xy)*C.zw,0.,1.);}`;
const F_CHAO = `in vec2 p;uniform sampler2D tx,mk,fl,lz;uniform vec4 T,bd;uniform vec2 tam,res;uniform float t,un,alfa,nuvem,borrao,lava,corre,frio;uniform vec3 agC,filtro;out vec4 o;${RUIDO}
vec3 S(vec2 q){return textureLod(tx,(q-T.xy)/T.zw,0.).rgb;}
vec3 Sm(vec2 q){return texture(tx,(q-T.xy)/T.zw,borrao).rgb;}
void main(){
  vec2 uv=p/tam;vec4 M=texture(mk,uv);vec3 c;vec2 d=vec2(0.);
  if(M.g>.03){float v=sin(t*1.1+p.x*.021+p.y*.013)*.6+sin(t*2.2+p.x*.06-p.y*.03)*.4,r=sin(t*3.1+p.x*.21+p.y*.17);d=vec2(v*1.5+r*.3,r*.24)*M.g;}
  c=Sm(p+d);
  if(M.r>.03){
    vec4 f=texture(fl,uv);vec2 F=(f.rg-.5)*2.;float vel=.22+f.b*1.5;float a0=fract(t*vel),a1=fract(t*vel+.5),w=abs(a0*2.-1.);
    float am=5.+f.b*7.;vec2 z=(vec2(vn(p*.085+vec2(t*.45,0.)),vn(p*.085+vec2(9.,-t*.4)))-.5)*(1.8-f.b);
    vec3 A=S(p-F*(a0-.5)*am+z),B=S(p-F*(a1-.5)*am+z);vec3 g=mix(A,B,w);
    float n=mix(vn(p*.15-F*a0*3.)*vn(p*.31+7.-F*a0*5.),vn(p*.15+40.-F*a1*3.)*vn(p*.31+17.-F*a1*5.),w);
    g+=mix(agC*smoothstep(.34,.62,n)*.2,g*agC*smoothstep(.25,.6,n)*.85,lava);
    c=mix(c,g,smoothstep(.03,.5,M.r));
  }
  if(frio>.01){float a=frio*smoothstep(.01,.1,M.b)*max(smoothstep(.04,.2,min(c.g,c.b)-c.r),smoothstep(.4,.62,max(c.g,c.b)));c=mix(c,vec3(dot(c,vec3(.17,.24,.15)))*vec3(1.02,1.,1.08)+.03,a);M.b*=1.-a;}
  vec3 L=texture(lz,gl_FragCoord.xy/res).rgb*2.;
  if(nuvem>.001){float n=vn(p*un*.32+vec2(t*.05,t*.02))*.65+vn(p*un*.9+vec2(t*.09,3.))*.35;L*=1.-nuvem*smoothstep(.46,.7,n);}
  L/=1.+.5*max(max(L.r,max(L.g,L.b))-1.12,0.);
  c*=mix(L,max(L,vec3(1.08)),M.b*.92);c+=c*M.b*(.13+.13*sin(t*1.6+p.x*.045+p.y*.038));
  c*=filtro;{float y=max(c.r,max(c.g,c.b));if(y>.94)c*=(.94+(1.-exp(-(y-.94)*3.))*.1)/y;}
  float A=alfa;vec2 q=min(p,tam-p);
  if(bd.x>0.)A*=smoothstep(0.,bd.x,p.x);if(bd.y>0.)A*=smoothstep(0.,bd.y,p.y);if(bd.z>0.)A*=smoothstep(0.,bd.z,tam.x-p.x);if(bd.w>0.)A*=smoothstep(0.,bd.w,tam.y-p.y);
  o=vec4(c*A,A);
}`;
const V_LUZ = `in vec2 a;uniform vec4 L,C;out vec2 v;void main(){v=a*2.-1.;vec2 m=L.xy+v*L.zw;gl_Position=vec4((m-C.xy)*C.zw,0.,1.);}`;
const F_LUZ = `in vec2 v;uniform vec3 c;out vec4 o;void main(){float k=max(0.,1.-length(v));k=k*k*(3.-2.*k);o=vec4(c*k*.5,1.);}`;

const CORES_LUZ = { fogo: [1.15, .62, .24], azul: [.28, .72, 1.05], roxo: [.72, .32, 1.05], ciano: [.35, .9, 1.05], verde: [.3, 1, .55], branco: [.9, .9, .85] };

export const MAIOR = globalThis.__maior || 1.5;      // quanto o mundo cresce em relação a quem anda nele
export class Zona {
  constructor(id) {
    this.id = id; const d = this.d = DZ[id], l = this.l = LUGARES[id], H = this.H = d.H / (l.cresce ?? MAIOR); this.un = 1 / H; this.ox = 0; this.oy = 0; this.w = LARG / H; this.h = ALT / H;
    const q = l.quadro || [0, 0, LARG, ALT]; this.q = { x: q[0] / H, y: q[1] / H, w: (q[2] - q[0]) / H, h: (q[3] - q[1]) / H };   // até onde a câmera vai
    const b = Uint8Array.from(atob(d.chao), c => c.charCodeAt(0)); this.g = new Uint8Array(GX * GY); let i = 0, v = 0;
    for (let k = 0; k < b.length; k += 2) { const n = b[k] | b[k + 1] << 8; if (v) this.g.fill(1, i, i + n); i += n; v ^= 1; }  // faixas alternadas
    for (const f of l.anda || []) this.libera(f); for (const f of l.raso || []) this.raso(f); for (const f of l.lago || []) this.raso(f, 1); for (const f of l.fecha || []) this.bloqueia(...f); this.semBolsao(); this.fixo = this.g.slice(); this.lad = []; this.mapa = {}; this.indo = 0; this.pronta = false; this.fogos = (d.fogo || []).slice(); this.f0 = this.fogos.slice(); this.luzes = (d.luz || []).map(q => ({ x: q[0], y: q[1], r: q[2], c: CORES_LUZ[q[3]] || CORES_LUZ.branco, frio: q[3] === 'ciano', f: q[3] === 'fogo' ? 1 : .35, s: Math.random() * 9 })).concat(this.fogos.map(q => ({ x: q[0], y: q[1] - 6, r: 120 * (q[2] || 1) ** .5, c: CORES_LUZ.fogo, f: 1, s: Math.random() * 9 }))); this.lf = this.luzes.slice(this.luzes.length - this.f0.length);
  }
  m(x, y) { return { x: this.ox + x * this.un, y: this.oy + y * this.un }; }
  p(x, y) { return { x: (x - this.ox) * this.H, y: (y - this.oy) * this.H }; }
  // fogo que só existe numa cena: chama, luz e o jeito de apagar
  acende(x, y, t = 1, r = 120, k = 1, c = CORES_LUZ.fogo) { const f = [x, y, t], l = r && { x, y: y - 6, r: r * t ** .5, c: c.map(v => v * k), f: 1, s: Math.random() * 9 }, sai = (L, q) => { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); }; if (t > 0 && c === CORES_LUZ.fogo) this.fogos.push(f); if (l) this.luzes.push(l); return () => { sai(this.fogos, f); if (l) sai(this.luzes, l); }; }
  livreP(x, y) { const i = x / GRADE | 0, j = y / GRADE | 0; return x >= 0 && y >= 0 && i < GX && j < GY && this.g[j * GX + i] === 1; }
  livre(mx, my) { return this.livreP((mx - this.ox) * this.H, (my - this.oy) * this.H); }
  // abre no chão um trecho de escada ou patamar: contorno [x, y, x, y, …]
  libera(f) { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const x = (i + .5) * GRADE, y = (j + .5) * GRADE; let d = 0; for (let a = 0, b = f.length - 2; a < f.length; b = a, a += 2) if (f[a + 1] > y !== f[b + 1] > y && x < (f[b] - f[a]) * (y - f[a + 1]) / (f[b + 1] - f[a + 1]) + f[a]) d ^= 1; if (d) this.g[j * GX + i] = 1; } }
  // beira d'água que se pisa: mais funda quanto mais longe do seco (ag: 0 a 1)
  raso(f, tudo) { const g = this.g, era = g.slice(), A = this.ag ??= new Float32Array(GX * GY); if (tudo) { this.g = new Uint8Array(GX * GY); this.libera(f); for (let k = 0; k < g.length; k++) if (this.g[k]) era[k] = 0; else this.g[k] = g[k]; } /* contorno de lago: dentro dele tudo é água */ else this.libera(f); let b = []; for (let k = 0; k < era.length; k++) if (this.g[k] && !era[k] && [k - 1, k + 1, k - GX, k + GX].some(n => era[n])) { A[k] = .12; b.push(k); } while (b.length) { const n = []; for (const k of b) for (const q of [k - 1, k + 1, k - GX, k + GX]) if (this.g[q] && !era[q] && !A[q]) { A[q] = Math.min(1, A[k] + .115); n.push(q); } b = n; } }
  // tira do chão os pedacinhos cercados de parede: quem cai neles num salto não sai mais
  semBolsao(min = 60) { const g = this.g, vis = new Uint8Array(GX * GY), f = []; for (let s = 0; s < g.length; s++) { if (g[s] !== 1 || vis[s]) continue; f.length = 0; f.push(s); vis[s] = 1; for (let a = 0; a < f.length; a++) { const k = f[a], i = k % GX; for (const n of [i ? k - 1 : -1, i < GX - 1 ? k + 1 : -1, k - GX, k + GX]) if (n >= 0 && n < g.length && g[n] === 1 && !vis[n]) { vis[n] = 1; f.push(n); } } if (f.length < min) for (const k of f) g[k] = 0; } }
  // ponto livre mais perto
  perto(x, y, r = 40) {
    if (this.livreP(x, y)) return { x, y };
    for (let d = 1; d < r; d++) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a / 16 * 6.283) * d * GRADE, py = y + Math.sin(a / 16 * 6.283) * d * GRADE; if (this.livreP(px, py)) return { x: px, y: py }; }
    return { x, y };
  }
  async carrega() {                     // prévia + mapas: o suficiente para já andar
    if (this._c) return this._c;
    return this._c = (async () => {
      const n = 'z_' + this.id; const [p, b, m, f] = await Promise.all([tex(n + '_p.webp', { mip: true }), tex(n + '_b.webp', { mip: false, linear: false }), tex(n + '_m.webp', { mip: false }), tex(n + '_f.webp', { mip: false })]);
      this.pv = p.t; this.bm = b.t; this.mk = m.t; this.fl = f.t; this.pronta = true; return this;
    })().catch(e => { this._c = null; throw e; });
  }
  // ladrilhos em alta: busca os que aparecem na tela e solta os que ficaram longe (poupa memória no celular)
  fluxo(c, ja) {
    this._f = (this._f || 0) + 1; if (!ja && this._f % 10) return; this.viva = 1; const nx = this.d.nx, ny = this.d.ny, tw = LARG / nx, th = ALT / ny, cx = (c.x - this.ox) * this.H, cy = (c.y - this.oy) * this.H, mx = c.vw * this.H / 2, my = c.vh * this.H / 2, quer = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = i + nx * j, q = this.mapa[k], v = Math.max(Math.abs(cx - (i + .5) * tw) - tw / 2 - mx, Math.abs(cy - (j + .5) * th) - th / 2 - my);
      if (!q && v < 110) quer.push([v, i, j, k]); else if (q?.t && v > 420) { solta(q.t); this.lad.splice(this.lad.indexOf(q), 1); delete this.mapa[k]; }
    }
    quer.sort((a, b) => a[0] - b[0]); for (const [v, i, j, k] of quer) { if (this.indo >= 3) break; this._busca(i, j, k, v < 0); }
  }
  async _busca(i, j, k, visivel) {
    const q = this.mapa[k] = { t: null, a: 0 }; this.indo++; const tw = LARG / this.d.nx, th = ALT / this.d.ny; try {
      const im = await imagem(`z_${this.id}_${i}${j}.webp`); if (!this.viva || this.mapa[k] !== q) { im.close?.(); return; }
      const s = this.d.sang, x0 = Math.max(0, i * tw - s), y0 = Math.max(0, j * th - s), x1 = Math.min(LARG, (i + 1) * tw + s), y1 = Math.min(ALT, (j + 1) * th + s);
      q.t = deImagem(im, { mip: true }); q.R = [i * tw, j * th, tw, th]; q.T = [x0, y0, x1 - x0, y1 - y0]; im.close?.(); this.lad.push(q);
    } catch (e) { console.warn('ladrilho', this.id, i, j, e.message); setTimeout(() => { if (this.mapa[k] === q) delete this.mapa[k]; }, 3000); } finally { this.indo--; }
  }
  // espera os ladrilhos da tela (no começo ou depois de viajar)
  async primeiros(max = 7000) { const t = performance.now(); while (performance.now() - t < max && (this.indo > 0 || !this.lad.length)) await new Promise(ok => setTimeout(ok, 60)); }
  falta(x0, y0, x1, y1) { const nx = this.d.nx, ny = this.d.ny, tw = LARG / nx, th = ALT / ny; for (let j = Math.max(0, y0 / th | 0); j < ny && j * th < y1; j++) for (let i = Math.max(0, x0 / tw | 0); i < nx && i * tw < x1; i++) { const q = this.mapa[i + nx * j]; if (!q?.t || q.a < 1) return true; } return false; }
  esvazia() { this.viva = 0; for (const q of this.lad) solta(q.t); this.lad = []; this.mapa = {}; }
  // abre ou fecha um pedaço do chão (portões, barreiras)
  bloqueia(x0, y0, x1, y1, fecha = 1) { for (let j = y0 / GRADE | 0; j <= y1 / GRADE; j++) for (let i = x0 / GRADE | 0; i <= x1 / GRADE; i++) if (i >= 0 && j >= 0 && i < GX && j < GY) { const k = j * GX + i; this.g[k] = fecha ? 0 : this.fixo[k]; } }
}

export class Mundo {
  constructor() {
    this.pc = prog(V_CHAO, F_CHAO, 'chao'); this.pl = prog(V_LUZ, F_LUZ, 'luz'); this.z = {}; this.cam = { x: 0, y: 0, zoom: 1, alvoZoom: 1, treme: 0, tx: 0, ty: 0, sx: 0, sy: 0 }; this.atual = null; this.viz = null; this.t = 0; this.passagem = 1; this.hora = .38; this.luzes = [];
    this.alturaHeroi = 66; this.folga = { baixo: 0, limite: 1, cima: 0, topo: 0, lado: 0 }; this.lz = alvo(64, 64); this.amb = [1, 1, 1]; this.filtro = [1, 1, 1];
  }
  zona(id) { if (!this.z[id]) this.z[id] = new Zona(id); return this.z[id]; }
  // posiciona os lugares uns ao lado dos outros pelas estradas
  posiciona() {
    const ids = Object.keys(LUGARES).filter(temArte); ids.forEach(i => this.zona(i)); const feito = new Set([ids[0]]), S = 46; let mudou = 1;
    while (mudou) {
      mudou = 0; for (const l of LIGACOES) {
        for (const [a, b] of [[l.a, l.b], [l.b, l.a]]) {
          if (!feito.has(a.z) || feito.has(b.z) || !this.z[a.z] || !this.z[b.z]) continue; const A = this.z[a.z], B = this.z[b.z], ea = this.borda(a, S), eb = this.borda(b, S);
          const g = A.m(ea.x, ea.y); B.ox = g.x - eb.x * B.un; B.oy = g.y - eb.y * B.un; feito.add(b.z); mudou = 1;
        }
      }
    }
    ids.filter(i => !feito.has(i)).forEach((i, k) => { this.z[i].ox = 400 + k * 60; this.z[i].oy = 400; });      // interiores: só se chega pela porta, ficam longe de tudo
    for (const l of LIGACOES) { for (const [a, b] of [[l.a, l.b], [l.b, l.a]]) if (this.z[a.z] && this.z[b.z]) (this.z[a.z].sai ??= []).push({ ...a, para: b.z, la: b, cond: l.cond }); }
  }
  // ponto no meio da passagem; S: quanto as pinturas se sobrepõem
  borda(e, S) { const c = (e.i + e.f) / 2; return e.lado === 'd' ? { x: LARG - S / 2, y: c } : e.lado === 'e' ? { x: S / 2, y: c } : e.lado === 'c' ? { x: c, y: S / 2 } : { x: c, y: ALT - S / 2 }; }
  medidas() { const c = this.cam; c.esc = this.alturaHeroi * G.dpr * c.zoom; c.vw = G.w / c.esc; c.vh = G.h / c.esc; c.C = [c.x + c.tx, c.y + c.ty, 2 * c.esc / G.w, -2 * c.esc / G.h]; }
  prende(z, x, y) { const c = this.cam, q = z.q, X = q.w <= c.vw ? z.ox + q.x + q.w / 2 : lim(x, z.ox + q.x + c.vw / 2, z.ox + q.x + q.w - c.vw / 2); return { x: X + lim(x - X - .06 * c.vw, 0, this.folga.lado * c.vw), y: this.prendeY(z, y) }; }   // deitado no celular a direita também cede: os botões ficam lá
  // embaixo sobra uma faixa escura para os botões, e em cima para o painel: a câmera passa um pouco da pintura quando o herói está na beira
  prendeY(z, y) { const c = this.cam, f = this.folga, a = z.oy + z.q.y + c.vh / 2, b = z.oy + z.q.y + z.q.h - c.vh / 2, Y = b < a ? a : lim(y, a, b), s = y - Y - (f.limite - .5) * c.vh, t = Y - y - (.5 - f.topo) * c.vh; return s > 0 ? Y + Math.min(s, f.baixo * c.vh) : t > 0 ? Y - Math.min(t, f.cima * c.vh) : Y; }
  camera(dt, alvoX, alvoY, vel = 7) {
    const c = this.cam; c.zoom = segue(c.zoom, c.alvoZoom, 3.2, dt); this.medidas(); let q = this.prende(this.atual, alvoX, alvoY);
    if (this.passagem < 1) { this.passagem = Math.min(1, this.passagem + dt / 1.05); vel = 5.2; } else if (this.viz && !this.viz.fica) { this.viz = null; }
    c.x = segue(c.x, q.x, vel, dt); c.y = segue(c.y, q.y, vel, dt);
    if (c.treme > .0005) { c.treme *= Math.exp(-dt * 7); const a = this.t * 61; c.tx = Math.sin(a) * c.treme; c.ty = Math.cos(a * 1.31) * c.treme; } else c.tx = c.ty = 0; if (c.sx || c.sy) { const f = Math.exp(-dt * 12); c.sx *= f; c.sy *= f; if (Math.abs(c.sx) + Math.abs(c.sy) < .0008) c.sx = c.sy = 0; c.tx += c.sx; c.ty += c.sy; } this.medidas();
  }
  corta(alvoX, alvoY) { this.cam.zoom = this.cam.alvoZoom; this.medidas(); const q = this.prende(this.atual, alvoX, alvoY); this.cam.x = q.x; this.cam.y = q.y; this.medidas(); }
  tela(x, y) { const c = this.cam; return { x: ((x - c.x - c.tx) * c.esc + G.w / 2) / G.dpr, y: ((y - c.y - c.ty) * c.esc + G.h / 2) / G.dpr }; }
  daTela(x, y) { const c = this.cam; return { x: (x * G.dpr - G.w / 2) / c.esc + c.x, y: (y * G.dpr - G.h / 2) / c.esc + c.y }; }
  treme(f) { this.cam.treme = Math.min(.16, this.cam.treme + f); }
  soco(dx, dy) { const c = this.cam; c.sx = lim(c.sx + dx, -.08, .08); c.sy = lim(c.sy + dy, -.06, .06); }      // empurrão na direção do golpe
  redimensiona() { const w = Math.max(8, G.w >> 3), h = Math.max(8, G.h >> 3); if (this.lz.w !== w || this.lz.h !== h) { solta(this.lz.t); G.gl.deleteFramebuffer(this.lz.f); this.lz = alvo(w, h); } }

  // luz do lugar conforme a hora: 0 = meia-noite, .5 = meio-dia
  clima(dt) {
    const sa = J.tinta?.[2] < .7 ? 1 : 0; this.frio = dt ? segue(this.frio || 0, sa, 1.4, dt) : sa;      // dia sem azul: o que brilha em azul se apaga na pintura
    const l = this.atual.l, h = this.hora, sol = lim(Math.sin((h - .25) * 6.283) * 1.6 + .55, 0, 1), aur = Math.exp(-(((h - .25) / .045) ** 2)) + Math.exp(-(((h - .77) / .05) ** 2));
    const noite = (l.noite || [.42, .48, .74]).map(v => v * (J.S?.sinais['claro_' + this.atual?.id] ? 1.34 : 1.14) + .03), dia = l.dia || [1, 1, 1], inter = l.interno ? 1 : 0; let a = [0, 1, 2].map(i => mis(noite[i], dia[i], inter || sol)); if (!inter) a = [a[0] + aur * .19, a[1] + aur * .015, a[2] - aur * .17];
    if (J.climaX?.chuva && !inter) a = a.map((v, i) => v * [.7, .76, .86][i]); if (J.breu && !J.x1) a = J.breu < 1 ? [.34, .4, .68] : [.1, .115, .2]; this.sol = inter ? 1 - (l.escuro || 0) : sol; if (J.som) { const q = J.som.clima, cx = inter ? null : J.climaX; q.sol = inter ? 1 : sol; q.chuva = cx?.chuva ? Math.min(1, .25 + cx.chuva * .25) : 0; q.vento = cx?.chuva > 2 || cx?.neve > 5 ? 1 : 0; q.fogo = J.musCena === 'acampamento' ? 1 : 0; } for (let i = 0; i < 3; i++) this.amb[i] = dt ? segue(this.amb[i], a[i], 2.4, dt) : a[i];
  }
  luz(x, y, r, c, f = 1) { this.luzes.push([x, y, r, c, f]); }     // luz de um golpe ou feitiço, só neste quadro
  pintaLuz() {
    const gl = G.gl, a = this.amb, focos = J.terra?.focos || []; focos.length = 0; noAlvo(this.lz); gl.clearColor(a[0] * .5, a[1] * .5, a[2] * .5, 1); gl.clear(gl.COLOR_BUFFER_BIT); mistura('soma'); poe(this.pl, { C: this.cam.C });
    const k = (1.05 - this.sol * .72) * (J.breu ? .07 : 1), c = this.cam, um = (x, y, r, q, f, b = 0) => { if (Math.abs(x - c.x) > c.vw / 2 + r || Math.abs(y - c.y) > c.vh / 2 + r) return; poe(this.pl, { L: [x, y, r, r * .8], c: [q[0] * f, q[1] * f, q[2] * f] }); desenha(); if (r > 1 && f > .3) focos.push([x, y + b, r * .8, Math.min(1, f) * (b ? .6 : 1)]); };
    for (const z of [this.atual, this.viz]) if (z) for (const l of z.luzes) um(z.ox + l.x * z.un, z.oy + l.y * z.un, l.r * z.un * 1.5, l.c, (l.frio ? 1 - (this.frio || 0) : 1) * k * (1 - l.f * .16 + l.f * .16 * Math.sin(this.t * 9 + l.s) * Math.sin(this.t * 5.3 + l.s * 2)));
    for (const [x, y, r, q, f] of this.luzes) um(x, y, r, q, f, .42); this.luzes.length = 0; noAlvo(null);
  }
  pintaZona(z, alfa, bd) {
    if (!z?.pronta) return; const c = this.cam, l = z.l, base = { C: c.C, O: [z.ox, z.oy], un: z.un, mk: z.mk, fl: z.fl, lz: this.lz.t, tam: [LARG, ALT], res: [G.w, G.h], t: this.t, nuvem: l.nuvem ?? .16, agC: l.brilhoAgua || [.8, .95, 1], lava: l.lava ? 1 : 0, bd: bd || [0, 0, 0, 0], filtro: this.filtro, borrao: 0, frio: z.id === 'breu' ? this.frio || 0 : 0 };
    const x0 = (c.x + c.tx - c.vw / 2 - z.ox) * z.H - 4, x1 = x0 + c.vw * z.H + 8, y0 = (c.y + c.ty - c.vh / 2 - z.oy) * z.H - 4, y1 = y0 + c.vh * z.H + 8;
    if (z.falta(x0, y0, x1, y1)) { poe(this.pc, { ...base, tx: z.pv, T: [0, 0, LARG, ALT], R: [0, 0, LARG, ALT], alfa }); desenha(); } else poe(this.pc, base);
    for (const q of z.lad) { q.a = Math.min(1, q.a + this.dt * 2.6); const R = q.R; if (R[0] > x1 || R[0] + R[2] < x0 || R[1] > y1 || R[1] + R[3] < y0) continue; poe(this.pc, { tx: q.t, T: q.T, R, alfa: alfa * q.a }); desenha(); }
  }
  pinta() {
    const gl = G.gl; gl.clearColor(...(this.atual.l.vazio || [.062, .098, .086]), 1); gl.clear(gl.COLOR_BUFFER_BIT); mistura('normal');
    if (this.viz) {      // durante a travessia: uma pintura se dissolve na outra na emenda
      const l = this.atual.vindo, B = 46, bd = { e: [B, 0, 0, 0], c: [0, B, 0, 0], d: [0, 0, B, 0], b: [0, 0, 0, B] }[l] || [0, 0, 0, 0]; this.pintaZona(this.viz, 1); this.pintaZona(this.atual, 1, bd);
    } else { const c = this.cam, z = this.atual; const ci = lim((z.oy - c.y + c.vh / 2) * z.H * .8, 0, 46), ba = lim((c.y + c.vh / 2 - z.oy - z.h) * z.H * .8, 0, 40), di = lim((c.x + c.vw / 2 - z.ox - z.w) * z.H * .8, 0, 44); this.pintaZona(z, 1, ci > 1 || ba > 1 || di > 1 ? [0, ci, di, ba] : 0); }   // a beira da pintura some no escuro
  }
}
