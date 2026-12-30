// Personagens pintados: quadros desenhados, respiração, passo, golpe, luz do lugar e o que passa na frente deles.
import { G, prog, poe, desenha, mistura, RUIDO, cor } from './gl.js';
import { tex, soltaTex } from './carga.js';
import { rel, E, lim, segue } from './tempo.js';
import { LARG, ALT, TETO } from './mundo.js';
import { V_OSSO, Boneco, corpo } from './osso.js';
import { terra } from './terra.js';

const DA = __ATORES__;                 // medidas de cada folha de quadros (pasta medidas/)
export const folha = id => DA[id];
export const temFolha = id => !!DA[id];

const V = `in vec2 a;uniform vec4 R,F,C;uniform vec2 P,O,esc,tf;uniform float alt,Hz,vira,nat,rot,incl,t,resp,pano,sombra,sk,sh;out vec2 u,q;out float hy,ha;
void main(){
  u=(R.xy+a*R.zw)/tf;vec2 l=(a-F.xy)*F.zw;float h=clamp(-l.y,0.,1.5);hy=h;
  if(sombra<.5){
    float r=sin(t*1.9),w=smoothstep(.2,.65,h);l.y-=resp*.011*r*w;l.x+=l.x*resp*.012*r*exp(-pow((h-.62)*4.,2.));l.x+=resp*.006*sin(t*.95+.6)*h;
    float longe=smoothstep(.16,.5,abs(l.x))*smoothstep(1.05,.3,h);l.x+=pano*longe*sin(t*5.2+h*7.+l.x*4.)*.022;l.y+=pano*longe*sin(t*4.1+l.x*9.)*.016;
    l.x-=incl*l.y*nat;l*=esc;l.x*=vira;float s=sin(rot*vira),k=cos(rot*vira);l=mat2(k,s,-s,k)*l;l.y-=alt;
  }else{l*=esc;l.x*=vira;float s=sin(rot*vira),k=cos(rot*vira);l=mat2(k,s,-s,k)*l;l=vec2(l.x*(1.-alt*.25)-l.y*sk,l.y*sh+alt*.12);}
  ha=-l.y;vec2 m=P+l;q=(m-O)*Hz;gl_Position=vec4((m-C.xy)*C.zw,0.,1.);
}`;
const F = `in vec2 u,q;in float hy,ha;uniform sampler2D m,bm,lz,pv;uniform vec2 res,tam,px;uniform float agua,t,pe,alfa,flash,so,some,gelo,brasa,toxi,contorno,fant,sombra,eco,claro;uniform vec3 flashC,corC,filtro;out vec4 o;${RUIDO}
float B(vec2 z){return textureLod(bm,clamp(z,vec2(0.),tam-.01)/tam,0.).r*${TETO}.;}
void main(){
  if(sombra>.5){float k=texture(m,u,2.2).a;if(k<.02||pe<900.&&B(q)>q.y+2.)discard;k=min(.85,k*alfa*(.35+.65*smoothstep(1.2,0.,hy)+.5*smoothstep(.16,0.,hy)));o=vec4(.03*k,.03*k,.08*k,k);return;}
  vec4 c=texture(m,u,-.35);
  if(contorno>.01){float e=0.;for(int i=0;i<8;i++){float g=float(i)*.7854;e=max(e,texture(m,u+vec2(cos(g),sin(g))*px*2.6).a);}float b=e*(1.-c.a*(1.-so))*contorno;c=so>.5?vec4(corC*b,b):vec4(c.rgb+corC*b,c.a+b);}
  if(c.a<.01||agua<-.5&&ha<.012+.02*sin(q.x*.9)+.014*sin(q.x*2.3))discard;
  float h=0.;for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*.7;h+=step(pe+1.5,B(q+d));}h*=.25;
  vec3 a=c.rgb/c.a;float mx=max(a.r,max(a.g,a.b)),mn=min(a.r,min(a.g,a.b)),lum=dot(a,vec3(.3,.59,.11));
  vec3 L=texture(lz,gl_FragCoord.xy/res).rgb*2.;L=L*.8+.25;L/=1.+.42*max(max(L.r,max(L.g,L.b))-1.08,0.);
  vec3 v=textureLod(pv,vec2(q.x,min(pe,tam.y-2.))/tam,4.5).rgb;float vl=dot(v,vec3(.3,.59,.11));vec3 tinta=mix(vec3(1.),v/max(vl,.08),.13)*mix(.84,1.1,smoothstep(.12,.5,vl));
  float br=smoothstep(.62,.95,mx)*smoothstep(.35,.7,(mx-mn)/max(mx,.01));
  vec3 r=a*mix(L*tinta,max(L*tinta,vec3(1.1)),br)*claro;
  if(eco>.001){vec3 e=mix(vec3(.05,.03,.1)+corC*.07,corC*.9,smoothstep(.08,.85,lum));e+=corC*smoothstep(.62,.9,fbm(u*vec2(26.,18.)-vec2(0.,t*.5)))*.4;r=mix(r,e,eco);}
  if(gelo>.001){float g=smoothstep(.35,.7,fbm(q*.35));r=mix(r,mix(vec3(.45,.75,.95),vec3(.92,.99,1.),g)*(lum*.8+.45),gelo*.75);}
  if(brasa>.001)r+=vec3(1.,.42,.1)*brasa*(.2+.4*fbm(q*vec2(.25,.2)+vec2(0.,t*2.)))*smoothstep(1.,.1,hy);
  if(toxi>.001)r=mix(r,r*vec3(.7,1.02,.66)+vec3(.01,.07,.01),toxi*.5);
  float mr=max(r.r,max(r.g,r.b));if(mr>.95)r*=(.95+.07*(1.-exp((.95-mr)*2.5)))/mr;
  r=mix(r,flashC,flash)*filtro;
  if(some>.001){float f=fbm(q*vec2(.3,.26))+hy*.28,k=some*1.45,e=smoothstep(k-.13,k,f);r=mix(corC*1.6+.35,r,e);c.a*=smoothstep(k-.16,k-.1,f);}
  float al=c.a*alfa;if(agua>.004){float o1=agua+sin(q.x*.5+t*2.6)*.006+sin(q.x*1.3-t*3.7)*.004,w=smoothstep(o1+.01,o1-.01,ha);r=mix(r,r*vec3(.42,.72,.78)*L,w*.7);al*=1.-w*.66;r+=smoothstep(.016,0.,abs(ha-o1))*.38*L;}
  vec4 z=vec4(r*al,al);
  if(h>.0){float f=al*fant;z=mix(z,vec4(vec3(.16,.2,.34)*f,f),h);}
  o=z;
}`;
let PG = null, PO = null;
export function preparaAtores() { PG = prog(V, F, 'ator'); PO = prog(V_OSSO, F, 'osso'); }

// troca de desenho-chave: [quanto demora a sair, quanto já sai dobrado, quanto o novo entra dobrado para trás, tempo de assentar, embalo]
const TROCA = { ga: [.07, .5, .5, .2, .8], ga2: [.07, .5, .5, .2, .8], mag: [.07, .5, .5, .22, .8], gb: [.028, .42, .34, .15, 1.9], gb2: [.028, .42, .34, .15, 1.9], dash: [.02, .4, .4, .14, 1], dor: [0, 0, .55, .17, 1.7], caido: [0, 0, .3, .16, .8], corre: [.045, .5, .5, .12, .2], volta: [.09, .5, .5, .2, .5] };
const RETO = new Set(['frente', 'costas', 'f0', 'f1', 'f2', 't0', 't1', 't2']);      // desenhos que nunca espelham
TROCA.fa = TROCA.ta = TROCA.ga; TROCA.fb = TROCA.tb = TROCA.gb; TROCA.fc = TROCA.tc = [.03, .4, .4, .14, .9];
const DE_FRENTE = { frente: 1, f0: 1, f1: 1, f2: 1, fa: 1, fb: 1, fc: 1, costas: 2, t0: 2, t1: 2, t2: 2, ta: 2, tb: 2, tc: 2 }, SOLTA = new Set(['ga', 'gb', 'gc', 'tiro', 'cai2', 'cai3', 'caido', 'ga2', 'gb2', 'mag', 'dash', 'dor']);
export class Ator {
  constructor(arte, o = {}) {
    this.arte = arte; this.d = DA[arte]; if (!this.d) throw new Error('sem folha: ' + arte);
    this.tam = o.tam || this.d.tam || 1; this.cor = cor(o.cor || '#ffffff'); this.anim = o.anim || this.d.anim || 'heroi'; this.voa = o.voa ?? this.d.voa ?? 0; this.eco = o.eco || 0;
    this.x = 0; this.y = 0; this.alt = 0; this.vira = 1; this.dir = 'lado'; this.pose = null; this.andando = 0; this.passo = 0; this.t = Math.random() * 40;
    this.sx = 1; this.sy = 1; this.rot = 0; this.incl = 0; this.pende = 0; this.giro = null; this._tg = 0; this.alfa = 1; this.flash = 0; this.flashC = [1, 1, 1]; this.some = 0; this.gelo = 0; this.brasa = 0; this.toxi = 0; this.contorno = 0; this.contC = null; this.fant = 0; this.claro = 1; this.ordem = 0; this.zona = null; this.sombraF = 1; this.rx = 0; this.ry = 0; this.velPasso = 1;
    this.b = this._rig(this.d.q.u ? 'u' : 'lado'); this.queda = 0; this.fala = 0; this.frea = 0; this.quer = 0; this.bal = this.balV = this.balA = 0; this.massa = 1; this.base = 0; this.deita = 0;
    this.pronto = false; this._p = tex('a_' + arte + '.webp', { mip: true }).then(t => { this.m = t.t; this.tw = t.w; this.th = t.h; this.pronto = true; });
  }
  tem(n) { return !!this.d.q[n]; }
  // cada desenho pode ter o seu esqueleto
  _rig(n) { const q = this.d.q[n]; if (!q?.es) return null; if (this._rd !== this.d) { this._rd = this.d; this._rs = {}; } const b = this._rs[n] ??= new Boneco(this.d, q); b.dono = this; return b; }      // trocou de folha (forma dourada, disfarce): esqueletos novos
  // escolhe o quadro do momento
  quadroAtual() {
    const Q = this.d.q; if (this.pose && Q[this.pose]) { if (this.pose !== this._pq) { this._pq = this.pose; this._pt = this.t; } let n = this.pose, e = this.t - this._pt, d; while ((d = Q[n].dep) && e >= d[0]) { e -= d[0]; n = d[1]; } return n; }   /* golpe em etapas: depois de um tempo, a pose passa para a seguinte */
    this._pq = null; const cr = this._corrida(); if (cr) return cr; if (this._meia) return 'frente'; if (!Q.lado) return Q.u ? (Q.anda && this.andando > .1 && (Q.anda.es || this.passo * 4 % 1 < .5) ? 'anda' : Q.medo && (this.medoT > this.t || this.andando > .1 && this.velo > 1.5 && !Q.anda) ? 'medo' : 'u') : Object.keys(Q)[0];
    if (this.andando > .1 && !(this.dir !== 'lado' && Q[this.dir]?.es)) {
      if (Q.la?.es) return 'la';
      const L = this.dir === 'frente' ? (Q.f1 ? ['f1', 'frente', 'f2', 'frente'] : null) : this.dir === 'costas' ? (Q.c1 ? ['c1', 'costas', 'c2', 'costas'] : null) : Q.la ? ['la', Q.lm ? 'lm' : 'lado', Q.lp ? 'lp' : 'la', 'lado'] : null;
      if (L) { const n = L[Math.floor(this.passo * L.length) % L.length]; if (Q[n]) return n; }
    }
    return Q[this.dir] ? this.dir : 'lado';
  }
  olha(dx, dy) {                        // direção do corpo; troca só quando a diferença é clara
    const ax = Math.abs(dx), ay = Math.abs(dy); if (ax + ay < 1e-4) return;
    if (ax > .01) this.vira = dx > 0 ? 1 : -1; if (!this.d.q.frente) return void (this.dir = 'lado');
    const k = this.dir === 'lado' ? .62 : 1.05; this.dir = ax > ay * k ? 'lado' : dy > 0 ? 'frente' : 'costas';
  }
  // corrida com desenhos próprios: um só (as pernas andam sozinhas) ou vários em roda
  _corrida() {
    const m = this.d.mov; if (!m) return null; const lado = (this.dir === 'lado' || !this.d.q.lado) && !this._meia, R = lado ? m.corre : m[this._meia ? 'frente' : this.dir]; if (!R) { this._rap = 0; return null; }
    if (this._bt < .17 && this._rap && lado && R.length > 5) { this._cic = null; return R[this._bi]; } if (this.andando < .1) { this._rap = 0; return null; }      // freando: finca o pé da frente
    const v = (this.velo || 0) / this.tam / (m.leg || .45); const [liga, larga] = m.lim || [2.9, 2.3]; this._rap = v > (this._rap ? larga : liga) || this._rap && (this.quer || 0) / this.tam / (m.leg || .45) > liga ? 1 : 0; if (!this._rap) return null; if (R.length < 2) return R[0]; const F = (lado ? m.fase : m['f_' + this.dir]) || R.map((_, i) => i / R.length), n = R.length, p = this.passo, perto = (a, b) => ((a - b) % 1 + 1.5) % 1 - .5;
    let i = 0, e = 9; F.forEach((f, j) => { const d = perto(p, f); if (Math.abs(d) < Math.abs(e)) { e = d; i = j; } }); const j = (i + (e < 0 ? n - 1 : 1)) % n, g = Math.abs(perto(F[j], F[i])) || .5, w = x => n > 2 ? Math.min(.5, Math.abs(x) / g) : .5 - .5 * Math.cos(Math.PI * Math.abs(x) / g); this._cic = { n: R[j], w: w(e), w2: n > 2 ? undefined : w(e - .055) }; return R[i];
  }
  // corria e soltou o comando: um instante de freada, cortado se ele voltar a andar
  breca(f) { if (this._bt === undefined) this._bi = ((this.passo + .25) % 1 + 1) % 1 < .5 ? 0 : 3; this._bt = 0; this._bf = f; }
  solta() { if (this._bt < .2) this._bt = .2; }
  _espelho(n) { return RETO.has(n) ? 1 : this.vira * (this.d.q[n].dir || 1); }
  _naRoda(n) { const m = this.d.mov; return !!(m.corre?.includes(n) || m.frente?.includes(n) || m.costas?.includes(n)); }
  // o desenho que sai dobra para o próximo antes de a tela trocar
  _troca(alvo) {
    const at = this._n, Q = this.d.q; if (!this.d.mov || at === undefined || alvo === at || (DE_FRENTE[at] || 0) !== (DE_FRENTE[alvo] || 0) || DE_FRENTE[alvo] && this._fs !== this._espelho(alvo) || !Q[at]?.es || !Q[alvo]?.es || !this.b) { this._sai = null; return alvo; } const ra = this._naRoda(at), rb = this._naRoda(alvo); if (ra && rb) return alvo;
    const T = TROCA[alvo] || (rb ? TROCA.corre : TROCA.volta); if (!T[0]) return alvo; if (!this._sai || this._sai.n !== alvo && !(rb && this._naRoda(this._sai.n))) this._sai = { n: alvo, t: this.t }; const k = (this.t - this._sai.t) / T[0]; if (k >= 1 || k < 0) { this._sai = null; return alvo; } this.b.vai(corpo(this.d, Q[alvo]), T[1] * k * k * (3 - 2 * k)); return at;
  }
  // verdadeiro no quadro em que um pé encosta no chão
  pisou() { if (this.andando < .3 || this.pose) return false; const f = this.b?.c.pernas?.[0]?.fase || 0, m = Math.floor(((this.passo + f) % 1 + 1) % 1 * 2); if (m === this._pe) return false; this._pe = m; return true; }
  passoAnim(dt, vel, re = 1) {          // vel: alturas de herói por segundo; re: -1 anda para trás
    this.velo = re < 0 ? 0 : vel;
    this.andando = segue(this.andando, vel > .15 ? 1 : 0, 16, dt); if (this.b) { this.passo = (this.passo + re * this.b.ritmo(dt, vel, this.tam) + 1) % 1; return; } if (vel > .15) this.passo = (this.passo + dt * vel * .62 / this.tam * this.velPasso) % 1; else this.passo = 0;
  }
  estica(sx, sy, dur = .22) { const n = this._e = (this._e || 0) + 1; return rel.anima(dur, k => { if (n !== this._e) return; const q = 1 - k; this.sx = 1 + (sx - 1) * q; this.sy = 1 + (sy - 1) * q; }, E.mola); }
  lampeja(c = '#ffffff', f = .85, dur = .16) { this.flashC = cor(c); return rel.anima(dur, k => this.flash = f * (1 - k), E.sai); }
  empurra(dx, dy, dur = .12) { return rel.anima(dur, k => { const s = Math.sin(k * Math.PI); this.rx = dx * s; this.ry = dy * s; }, E.lin); }
  meio() { return { x: this.x, y: this.y - (this.voa + .5 * this.alto) - this.alt }; }
  get alto() { return (this.d.alto || 1) * this.tam; }
  // o corpo é um pêndulo: pancada, arranque e freada empurram, e ele volta ao prumo balançando (bal > 0: tomba para a direita)
  tranco(f) { const m = Math.sqrt(this.massa); this.bal = lim(this.bal + f * .07, -.6, .6); this.balV = lim(this.balV + f * 6.2 / m, -9, 9); }
  quadro(dt) {
    this.t += dt; if (dt && this._bt !== undefined) { const t = this._bt += dt, k = lim((t - .12) / .18, 0, 1); this.frea = this._bf * Math.min(1, t / .06) * (1 - k * k * (3 - 2 * k)); if (t > .3) { this._bt = undefined; this.frea = 0; } }
    if (!dt || !(this.bal || this.balV || this.balA)) return; const m = this.massa, h = Math.min(dt, .034); this.balV += ((this.balA - this.bal) * 170 / m - this.balV * 12.5 / Math.sqrt(m)) * h; this.bal = lim(this.bal + this.balV * h, -.75, .75); if (!this.balA && Math.abs(this.bal) < .002 && Math.abs(this.balV) < .04) this.bal = this.balV = 0;
  }
  _us(mundo, sombra, qual) {
    // vira o corpo em vez de trocar de lado de um quadro para o outro: passa pelo desenho de frente quando existe; de frente e de costas não espelha
    const alvo = this.vira > 0 ? 1 : 0, dg = mundo.t - this._tg, Q0 = this.d.q; this._tg = mundo.t; if (this.giro === null || dg > .3 || dg < 0 || this._gr && !this._meia) this.giro = alvo; else if (dg) this.giro = lim(this.giro + Math.sign(alvo - this.giro) * dg / (Q0.frente?.es ? .15 : .12), 0, 1);
    const vs = -Math.cos(this.giro * Math.PI), eraM = this._meia; this._meia = this.dir === 'lado' && !this.pose && !this.monta && Q0.lado && Q0.frente?.es && Math.abs(vs) < .6 ? 1 : 0;
    const n = qual || this._troca(this.quadroAtual()), q = this.d.q[n], z = this.zona, un = (q.un || this.d.un) / this.tam; let ex = this.sx, ey = this.sy, alt = this.alt + this.voa + this.base, rot = this.rot + (this.b ? 0 : this.bal * this.vira * .4), dx = 0; const t = this.t; const bn = this._rig(n); if (!qual && n !== this._n) { const g = DE_FRENTE[n] || 0, ga = this._gr; if (g !== this._gr) { this._gr = g; if (!this._meia && !eraM) this._tl = t; } const de = this.b; this._ant = this._n; this._n = n; this._tn = t; if (bn && bn !== de) { bn.entra(de); if (this.d.mov && de && this._gr === ga && !(g && this._fs !== this._espelho(n)) && !(this._naRoda(n) && this._naRoda(this._ant))) { const T = TROCA[n] || (this._naRoda(n) ? TROCA.corre : TROCA.volta); if (q.es.s || n !== 'caido') bn.vem(de.c, T[2], T[3], T[4]); } } } this.b = bn; if (t - this._tl < .13 && this.d.q.lado) ex *= .7 + .3 * Math.sin(Math.max(0, t - this._tl) / .13 * 1.571);      // vira de lado para a frente encolhendo, em vez de saltar
    if (this.b) { ex *= this.tam; ey *= this.tam; } switch (this.b && this.anim !== 'flutua' ? '' : this.anim) {
      case 'flutua': alt += Math.sin(t * 1.6) * .05; rot += Math.sin(t * 1.1) * .045; break;
      case 'pesado': ey *= 1 + Math.sin(t * 1.2) * .006; if (this.andando > .05) { const p = Math.sin(this.passo * 6.283); alt += Math.abs(p) * .07 * this.andando; rot += p * .055 * this.andando; } break;
      case 'mola': ey *= 1 + Math.sin(t * 3.1) * .028; ex *= 1 - Math.sin(t * 3.1) * .02; if (this.andando > .05) { const p = Math.abs(Math.sin(this.passo * 6.283)); alt += p * .16 * this.andando; ey *= 1 + (p - .5) * .16 * this.andando; } break;
      case 'fera': ey *= 1 + Math.sin(t * 2.6) * .014; if (this.andando > .05) { const p = Math.sin(this.passo * 6.283 * 1.4); alt += Math.max(0, p) * .11 * this.andando; rot += Math.cos(this.passo * 6.283 * 1.4) * .07 * this.andando; } break;
      case 'agil': if (this.andando > .05) { const p = Math.sin(this.passo * 6.283); alt += Math.abs(p) * .08 * this.andando; rot += p * .04 * this.andando; } break;
      case 'heroi': if (this.andando > .05 && !this.pose) { const p = this.passo * 2 % 1; ey *= 1 + Math.sin(p * 6.283) * .014 * this.andando; alt += Math.max(0, Math.sin(p * 6.283 - .6)) * .022 * this.andando; } break;
    }
    const reto = RETO.has(n), nat = q.dir || 1; let face = reto ? 1 : (Math.abs(vs) < (this.b ? .52 : .3) ? (this.b ? .52 : .3) * (alvo ? 1 : -1) : vs) * nat; if (this._meia) ex *= Math.max(.78, Math.sin(this.giro * Math.PI)); else if (DE_FRENTE[n]) face = this._espelho(n); if (!qual) this._fs = Math.sign(face);
    return { R: [q.x, q.y, q.w, q.h], F: [q.px / q.w, q.py / q.h, q.w / un, q.h / un], tf: [this.tw, this.th], P: [this.x + this.rx + dx, this.y + this.ry], O: [z.ox, z.oy], esc: [ex, ey], alt, Hz: z.H, vira: face, nat: reto ? 0 : nat, rot: reto ? rot : rot * nat, incl: this.incl + this.pende, t, resp: this.rijo ? 0 : this.anim === 'heroi' ? 1 - this.andando : .4, pano: this.rijo ? 0 : this.anim === 'heroi' ? .35 + this.andando * .65 : .3, C: mundo.cam.C, m: this.m, bm: z.bm, tam: [LARG, ALT], pe: this.peF ?? (this.y - z.oy) * z.H, sombra };
  }
  pintaSombra(mundo) {
    if (!this.pronto || !this.zona?.pronta || this.alfa < .03 || !this.sombraF) return; const u = this._us(mundo, 1); u.alfa = terra.sombra(this, u) * this.alfa * this.sombraF * (1 - this.some) * lim(1.1 - (this.alt + this.voa) * .5, .25, 1); if (this.b) return this._osso(u, this.b.c.ms || this.b.c.m); poe(PG, u); desenha(G.grade);
  }
  // com esqueleto: mesma tinta, outra malha; o corpo só é calculado quando vai aparecer
  _corpo() { const b = this.b, d = b.bt === undefined ? .001 : this.t - b.bt; if (d) { b.bt = this.t; b.quadro(this, lim(d, 0, .1)); } }
  _osso(u, malha) { this._corpo(); u.B = this.b.M; u.pano = this.b.c.f.pano ?? 0; poe(PO, u); desenha(malha); }
  pinta(mundo) {
    if (!this.pronto || !this.zona?.pronta || this.alfa < .01) return; const vai = (this.t - this._tn) / .08; if (vai < 1 && !this.d.mov && this._ant && (this.pose || SOLTA.has(this._ant)) && this.d.q[this._ant]?.es) this._pinta(mundo, this._us(mundo, 0, this._ant), this.alfa * .6 * (1 - vai));      // a pose que acabou de sair some em rastro
    this._pinta(mundo, this._us(mundo, 0), this.alfa);
  }
  _pinta(mundo, u, alfa) {
    const z = this.zona; Object.assign(u, { lz: mundo.lz.t, pv: z.pv, res: [G.w, G.h], px: [1 / this.tw, 1 / this.th], alfa, flash: this.flash, flashC: this.flashC, some: this.some, gelo: this.gelo, brasa: this.brasa, toxi: this.toxi, contorno: this.contorno, corC: this.contC || this.cor, fant: this.fant, eco: this.eco, claro: this.claro, filtro: mundo.filtro, so: 0, agua: this.agua || 0 });
    if (this.b) { if (this.contorno > .01) { u.so = 1; this._osso(u, this.b.c.m); u.so = 0; u.contorno = 0; } return this._osso(u, this.b.c.m); }
    poe(PG, u); desenha(G.grade);
  }
}
export const soltaAtor = arte => soltaTex('a_' + arte + '.webp');
export const carregaAtor = arte => tex('a_' + arte + '.webp', { mip: true });
