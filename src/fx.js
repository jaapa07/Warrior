// Efeitos: cortes, ondas, círculos de runa, orbes, raios, fumaça, partículas, números e clima.
import { G, prog, poe, desenha, mistura, RUIDO, cor, Lote, textura, deImagem, solta } from './gl.js';
import { rel, E, sorte, lim, mis } from './tempo.js';
import { tex } from './carga.js';
import { LARG, ALT, TETO } from './mundo.js';
import { J } from './ctx.js';

const V = `in vec2 a;uniform vec4 C;uniform vec2 P,S,O;uniform float rot,chao,Hz;out vec2 v,q;
void main(){v=a;vec2 l=(a-.5)*S;float s=sin(rot),k=cos(rot);l=mat2(k,s,-s,k)*l;l.y*=mix(1.,.62,chao);vec2 m=P+l;q=(m-O)*Hz;gl_Position=vec4((m-C.xy)*C.zw,0.,1.);}`;
const F = `in vec2 v,q;uniform sampler2D m,bm;uniform vec2 tam;uniform float tipo,k,g,s,t,chao,alfa,pe;uniform vec3 c;uniform vec4 uvr;out vec4 o;${RUIDO}
float hx(vec2 p){vec2 h=vec2(p.x*8.+p.y*4.6,p.y*9.2);vec2 f=abs(fract(h)-.5);return smoothstep(.42,.5,max(f.x,f.y));}
void main(){
  vec2 p=(v-.5)*2.;float r=length(p),an=atan(-p.y,p.x);vec3 f=vec3(0.);float al=0.;int T=int(tipo+.5);
  if(T==0){vec2 z=vec2(p.x,p.y*1.35);float R=length(z-vec2(-.35,0.)),A=atan(-z.y,z.x+.35),S=A/2.7+.5;float fr=smoothstep(0.,.18,k*1.35-S)*smoothstep(-.75,.1,S-(k*1.35-.62));float w=.22*g*sin(clamp(S,0.,1.)*3.14159),d=abs(R-.92)/max(w,.001),n=.7+.5*vn(vec2(A*9.,R*16.));f=(c*smoothstep(1.,.0,d)*fr*n*1.3+vec3(1.)*smoothstep(.36,0.,d)*fr*.95)*(1.-k*k);}
  else if(T==1){float e=pow(vn(vec2(an*3.2+s,s)),2.2)*1.35,R=.18+k*.82;f=c*(smoothstep(R*(.35+e),0.,r)*1.7+smoothstep(.07,0.,abs(r-R*.85))*.7)*(1.-k)+vec3(1.)*smoothstep(R*.42,0.,r)*(1.-k);f*=smoothstep(1.,.86,r);}
  else if(T==2){float x=smoothstep(.15,0.,abs(r-k*.9))*(1.-k)+smoothstep(max(k,.02),0.,r)*.2*(1.-k);f=c*x*1.6*step(r,1.);}
  else if(T==3){float S=sin(g),Q=cos(g);vec2 z=mat2(Q,-S,S,Q)*p*.5;float x=texture(m,z+.5).a;f=c*(x*1.4+smoothstep(1.,.2,r)*.2)*k*step(r,1.);}
  else if(T==4){float x=smoothstep(1.,.1,abs(p.x))*smoothstep(0.,.9,v.y)*smoothstep(1.,.95,v.y);x*=.35+.75*vn(vec2(v.x*13.,v.y*3.+t*5.));f=c*x*sin(k*3.1416);}
  else if(T==5){float x=smoothstep(1.,.97,r)*(smoothstep(.55,1.,r)*.95+hx(p)*.3);f=c*x*k*1.1;}
  else if(T==6){float n=fbm(v*3.2+s+vec2(0.,k*.8));al=smoothstep(1.,.15,r+(.5-n)*.9)*smoothstep(0.,.12,k)*(1.-smoothstep(.45,1.,k))*.8;f=c*(.6+.8*n+.2*(.5-v.y))*al;}
  else if(T==7){float n=vn(vec2(an*2.+t*4.,r*4.-t*6.));float x=smoothstep(1.,0.,r+n*.35);f=c*x*x*1.9+vec3(1.)*smoothstep(.42,0.,r)*.95;}
  else if(T==8){float bo=smoothstep(.07,0.,abs(r-.95)),d=smoothstep(k+.02,k-.04,r)*.5;al=step(r,1.)*(.13+d*.32)+bo*.7;f=c*al*(1.+bo*.5);}
  else if(T==9){float bo=smoothstep(.06,0.,min(1.-abs(p.y),min(v.x,1.-v.x)*2.));float d=smoothstep(k+.01,k-.02,v.x)*.5;al=.13+d*.32+bo*.6;f=c*al*(1.+bo*.4);}
  else if(T==10){float n=(vn(vec2(v.x*g*7.,floor(t*22.)+s))-.5)*1.5+(vn(vec2(v.x*g*19.,floor(t*22.)*1.7+s))-.5)*.6;float d=abs(p.y-n*sin(v.x*3.1416)*.55);f=(c*smoothstep(.42,0.,d)*1.4+vec3(1.)*smoothstep(.1,0.,d)*1.2)*(1.-k*k);}
  else if(T==11){float x=smoothstep(1.,0.,r);f=c*x*x*k;}
  else if(T==12){float S=an*1.+k*26.;float x=smoothstep(1.,.86,r)*smoothstep(.25,.8,r);x*=.35+.8*pow(.5+.5*sin(S*2.+r*7.),2.);f=(c*x*1.5+vec3(1.)*pow(x,3.)*.7)*sin(min(1.,k*1.1)*3.1416);}
  else if(T==13){float w=mix(.12,1.,v.x),y=abs(p.y)/w;float n=fbm(vec2(v.x*4.-t*7.,p.y*3.+s));float x=smoothstep(1.,.2,y+n*.5)*smoothstep(1.,.75,v.x+n*.2)*smoothstep(0.,.05,v.x);f=mix(c,vec3(1.,.95,.7),smoothstep(.55,.9,x))*x*1.7*sin(k*3.1416);}
  else if(T==14){vec4 z=texture(m,uvr.xy+v*uvr.zw);f=z.rgb*g;al=z.a*(1.-s);}
  else if(T==15){float x=smoothstep(1.,.93,r)-smoothstep(.9,.8,r);float seg=step(.3,fract(an*8./6.2832+t*.25));f=c*(x*seg+smoothstep(1.,.2,r)*.08);al=0.;}
  else if(T==16){float bo=smoothstep(.05,0.,abs(r-.96)),A=abs(an);float d=step(A,g);float e=smoothstep(.05,0.,abs(A-g))*step(r,1.);al=d*step(r,1.)*(.13+.3*smoothstep(k+.02,k-.04,r))+(bo*d+e)*.6;f=c*al;}
  else if(T==17){float x=smoothstep(1.,.0,abs(p.x)*3.)*smoothstep(1.,.2,abs(p.y));x+=smoothstep(1.,0.,abs(p.y)*3.)*smoothstep(1.,.2,abs(p.x));x*=smoothstep(1.,.1,r);f=(c*x+vec3(1.)*smoothstep(.25,0.,r))*k;}
  else if(T==18){float a=smoothstep(1.,.88,r);vec3 b=mix(c*.55,c*1.15,smoothstep(.85,.6,r))*(.75+.4*(1.-v.y));b=mix(b,vec3(1.,.97,.8),smoothstep(.35,.0,length(p-vec2(-.35,-.4)))*.8);f=b*a;al=a;}
  else if(T==19){float a=g>1.5?smoothstep(1.,.62,r+vn(vec2(an*2.+uvr.x,3.))*.3-.1):max(smoothstep(1.,.78,length((p-vec2(.3,0.))/vec2(.62,.72))),smoothstep(1.,.72,length((p+vec2(.62,0.))/vec2(.32,.5))));f=c*a*k;al=a*k*.92;}
  else if(T==20){float a=smoothstep(1.,0.,abs(p.y)),n=.8+.2*vn(vec2(v.x*g*3.-t*2.,p.y*2.));f=(c*a*a*n+vec3(1.)*smoothstep(.3,0.,abs(p.y))*.8)*k;}
  else if(T==21){float A=abs(an),d=smoothstep(g+.03,g-.06,A)*smoothstep(1.,.93,r);float b=smoothstep(.05,0.,abs(A-g))*step(r,1.);f=c*(d*(.75-.45*r)+b*.35)*k;al=d*.05*k;}
  else if(T==22){float gr=smoothstep(0.,.1,k),x=0.,b=0.;for(int j=0;j<2;j++){float J=float(j),N=j<1?6.:11.,A=(an/6.28318+.5)*N+s*.37,i=mod(floor(A),N),h=fract(sin(i*91.7+s*13.+J*31.)*437.5),e=fract(sin(i*37.1+s*7.+J*17.)*953.1),L=(j<1?.38+.6*h:.2+.4*h*h)*gr,q2=(vn(vec2(r*6.+i*5.,s+h*9.))-.5)*.3+(vn(vec2(r*19.+i*3.,s+e*7.))-.5)*.13;float d=abs((fract(A)-.5+(e-.5)*.55)*r*6.28318/N+q2*smoothstep(.02,.4,r)),w=(j<1?.036:.02)*pow(max(0.,1.-r/max(L,.001)),.7)+.002,on=step(r,L);x=max(x,smoothstep(w,w*.45,d)*on);b=max(b,smoothstep(w*3.2,0.,d)*on);}
    x=max(x,smoothstep(.13,.04,r+(vn(vec2(an*2.5,s))-.5)*.1)*.7*gr);al=x*.74*(1.-smoothstep(.55,1.,k));f=vec3(.09,.06,.045)*al+c*b*.6*(1.-smoothstep(0.,.35,k));}
  else if(T==23){float y=1.-v.y,x=p.x+(sin(y*4.2-t*5.5+s)*.09+(vn(vec2(y*2.4-t*2.4,s))-.5)*.42)*y,e=vn(vec2(p.x*2.8+s,y*3.6-t*3.6))-.5,H=.88+.12*sin(t*3.1+s*2.);
    float w=mix(.74,1.,smoothstep(0.,.2,y))*pow(max(0.,1.-y/H),.8)*.66,d=abs(x)/max(w,.001)+e*.7*(.2+y),z=sin(s*3.)>0.?1.:-1.,y2=y*1.7,w2=pow(max(0.,1.-y2/(.82+.18*sin(t*4.3+s))),.8)*.62;
    d=min(d,abs((p.x-z*(.46+.12*sin(t*2.7+s)*y))*1.7)/max(w2,.001)+e*.6*(.2+y2));y2=y*2.3;w2=pow(max(0.,1.-y2/(.8+.2*sin(t*5.1-s))),.8)*.6;d=min(d,abs((p.x+z*.56)*1.9)/max(w2,.001)+e*.6*(.2+y2));
    al=smoothstep(1.,.94,d)*smoothstep(-.01,.03,y-.09*p.x*p.x);vec3 q1=c.r>c.b?vec3(1.,.66,.15):mix(c,vec3(1.),.45),q2=c.r>c.b?vec3(1.,.92,.52):vec3(.92,.98,1.);
    vec3 b=mix(c*vec3(.45,.24,.3),c,smoothstep(.95,.87,d));b=mix(b,q1,smoothstep(.66,.58,d+y*.3));b=mix(b,q2,smoothstep(.36,.28,d+y*.55));f=b*al;}
  else if(T==24){float n=vn(p*vec2(9.,11.)+vec2(s,t*.9)),n2=vn(p*vec2(23.,27.)+vec2(-t*.5,t*2.2)),e=r-g-(n-.5)*.05-(n2-.5)*.022,fo=smoothstep(-.004,.03,e)*smoothstep(1.,.82,r);al=fo*(.6+.22*n)*k;float bo=smoothstep(.026,0.,abs(e)),ch=smoothstep(.13,0.,e)*step(0.,e)*(.25+n2*.8);f=vec3(.045,.02,.11)*al+(c*(bo*1.15+ch*.5)+vec3(1.)*smoothstep(.009,0.,abs(e))*.7)*k;}
  else if(T==25){float a=an,w=.5+.5*sin(a*7.+t*.45+sin(a*3.-t*.6)*1.2),w2=.5+.5*sin(a*12.-t*.7+sin(a*5.+t*.4)),x=smoothstep(1.,.12,r);x*=x;f=(c*(pow(w,3.)*.85+pow(w2,4.)*.5)*x*(.45+.75*g)+mix(c,vec3(1.),.45)*exp(-r*r*(15.-6.*g))*.8)*k;al=max(f.r,max(f.g,f.b))*.42;}
  else if(T==26){float y=p.y-g*(1.-p.x*p.x),d=abs(y)/s,L=v.x*uvr.x*20.+y/s*.8;vec3 b=mix(c*.6,c*1.2,smoothstep(.12,.8,abs(fract(L)-.5)*2.))*(1.06-.38*smoothstep(-.7,1.,y/s));b=mix(b,vec3(.08,.055,.05),smoothstep(.66,.92,d));al=step(v.x,k)*smoothstep(1.2,1.02,d);f=b*al;}
  f*=alfa;al*=alfa;float mxx=max(f.r,max(f.g,f.b));if(mxx+al<.004)discard;
  if(chao>.5&&pe<900.||chao<.5&&pe>0.){float b=textureLod(bm,clamp(q,vec2(0.),tam-.01)/tam,0.).r*${TETO}.;if(b>(chao>.5?q.y+2.:pe+2.)){if(T==24)f=vec3(.045,.02,.11)*al;else{f*=chao>.5?0.:.22;al*=chao>.5?0.:.22;}}}
  o=vec4(f,al);
}`;
const VP = `in vec2 a;layout(location=1) in vec4 i1;layout(location=2) in vec4 i2;layout(location=3) in vec3 i3;uniform vec4 C;out vec2 v;out vec4 c;out float tp,ad;
void main(){v=a*2.-1.;c=i2;tp=i3.x;ad=i3.y;vec2 l=v*i1.z*vec2(i3.z,1.);float s=sin(i1.w),k=cos(i1.w);l=mat2(k,s,-s,k)*l;gl_Position=vec4((i1.xy+l-C.xy)*C.zw,0.,1.);}`;
const FP = `in vec2 v;in vec4 c;in float tp,ad;out vec4 o;void main(){float r=length(v),a=0.;vec3 b=c.rgb;int T=int(tp+.5);
  if(T==0){a=smoothstep(1.,0.,r);a*=a;b=mix(b,vec3(1.),a*a*.5);}
  else if(T==1){a=smoothstep(1.,0.,abs(v.y))*smoothstep(1.,.2,abs(v.x));b=mix(b,vec3(1.),a*a*.6);}
  else if(T==2){vec2 q=vec2(v.x,v.y*1.9);float w=.8-.8*v.x*v.x;a=smoothstep(w,w-.18,abs(q.y))*step(abs(v.x),1.);b*=.8+.35*step(0.,v.y)-.2*smoothstep(.12,0.,abs(v.y));}
  else if(T==3){a=smoothstep(1.,.35,r);}
  else if(T==4){a=smoothstep(1.,.1,r)*.6;}
  else if(T==5){a=smoothstep(.22,0.,abs(v.x*v.y)*4.)*smoothstep(1.,0.,r);b=mix(b,vec3(1.),smoothstep(.4,0.,r));}
  else if(T==6){a=smoothstep(.16,0.,abs(r-.8));}
  else if(T==7){float d=abs(v.x)+abs(v.y)*.62;a=smoothstep(1.,.9,d);b*=.75+.5*step(v.x*.6,v.y*.3);}
  else if(T==8){a=smoothstep(1.,.0,abs(v.x)*5.)*smoothstep(1.,.6,abs(v.y));}
  a*=c.a;if(a<.004)discard;o=vec4(b*a,a*(1.-ad));}`;
const VN = `in vec2 a;layout(location=1) in vec4 i1;layout(location=2) in vec4 i2;layout(location=3) in vec4 i3;uniform vec2 T;out vec2 u;out vec4 c;void main(){u=mix(i2.xy,i2.zw,a);c=i3;vec2 p=i1.xy+(a-.5)*i1.zw;gl_Position=vec4(p.x/T.x*2.-1.,1.-p.y/T.y*2.,0.,1.);}`;
const FN = `in vec2 u;in vec4 c;uniform sampler2D m;out vec4 o;void main(){vec4 z=texture(m,u);float d=z.r,b=z.a;vec3 k=mix(vec3(.05,.03,.06),c.rgb,d);o=vec4(k*b*c.a,b*c.a);}`;
const VB = `in vec2 a;layout(location=1) in vec4 i1;layout(location=2) in vec4 i2;uniform vec2 T;out vec4 c;out vec2 v;out vec2 s;void main(){v=a;s=i1.zw;c=i2;vec2 p=i1.xy+a*i1.zw;gl_Position=vec4(p.x/T.x*2.-1.,1.-p.y/T.y*2.,0.,1.);}`;
const FB = `in vec4 c;in vec2 v,s;out vec4 o;void main(){vec2 p=abs(v-.5)*s;float r=min(s.y*.5,3.);vec2 q=p-(s*.5-r);float d=length(max(q,0.))-r;float a=smoothstep(.6,-.6,d)*c.a;o=vec4(c.rgb*(1.08-.3*v.y)*a,a);}`;

export const FX = { corte: 0, impacto: 1, onda: 2, runas: 3, coluna: 4, cupula: 5, fumo: 6, orbe: 7, alerta: 8, faixa: 9, raio: 10, brilho: 11, giro: 12, sopro: 13, figura: 14, mira: 15, cone: 16, cruz: 17, pegada: 19, feixe: 20, visao: 21, racha: 22, labareda: 23, noite: 24, raios: 25, corda: 26 };
const MAXP = 1500, U1 = [0, 0, 1, 1];

export class Fx {
  constructor(mundo) {
    this.M = mundo; this.l = []; this.P = prog(V, F, 'fx'); this.pp = prog(VP, FP, 'particulas'); this.pn = prog(VN, FN, 'numeros'); this.pb = prog(VB, FB, 'barras');
    this.lp = new Lote(MAXP, [4, 4, 3]); this.ln = new Lote(420, [4, 4, 4]); this.lb = new Lote(260, [4, 4]);
    this.p = Array.from({ length: MAXP }, () => ({ v: 0 })); this.pi = 0; this.nums = []; this.rot = []; this.qualidade = 1; this._runas(); this._letras();
  }
  // figura de runas do círculo mágico
  _runas() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); x.strokeStyle = '#fff'; for (const [r, w] of [[122, 3], [96, 2], [60, 1.6]]) { x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    const R = [[0, -7, 0, 7, 0, -7, 6, -2], [-5, -7, -5, 7, -5, 0, 5, -7, -5, 0, 5, 7], [0, -7, 0, 7, -5, -2, 0, -7, 5, -2, 0, -7], [-5, -7, 5, 7, 5, -7, -5, 7], [-4, 7, -4, -7, -4, -7, 5, 0, 5, 0, -4, 4], [0, -7, 6, 0, 6, 0, 0, 7, 0, 7, -6, 0, -6, 0, 0, -7]]; x.lineWidth = 2.4;
    for (let i = 0; i < 16; i++) { x.save(); x.rotate(i / 16 * 6.283); x.translate(0, -109); const g = R[i % 6]; x.beginPath(); for (let k = 0; k < g.length; k += 4) { x.moveTo(g[k], g[k + 1]); x.lineTo(g[k + 2], g[k + 3]); } x.stroke(); x.restore(); }
    x.lineWidth = 1.6; for (const f of [0, Math.PI / 4]) { x.save(); x.rotate(f); x.strokeRect(-55, -55, 110, 110); x.restore(); } this.runas = deImagem(c, { mip: true });
  }
  // o corpo de cada projétil: flecha, faca e pedra são desenhadas aqui; caveira e estrela vêm de pinturas
  _projs() {
    const nova = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round'; f(x); return { t: deImagem(c, { mip: true }), w, h }; }, risca = (x, P, cor_, ct) => { x.beginPath(); P.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); x.closePath(); if (ct) { x.lineWidth = ct; x.strokeStyle = '#17100c'; x.stroke(); } x.fillStyle = cor_; x.fill(); };
    this.pj = {
      flecha: nova(128, 32, x => { x.strokeStyle = '#17100c'; x.lineWidth = 8; x.beginPath(); x.moveTo(12, 16); x.lineTo(100, 16); x.stroke(); for (const s of [1, -1]) risca(x, [[8, 16], [0 + 3, 16 - 11 * s], [18, 16 - 11 * s], [30, 16]], s > 0 ? '#f4ead2' : '#cdbf9c', 4); x.strokeStyle = '#a8743c'; x.lineWidth = 3.6; x.beginPath(); x.moveTo(12, 16); x.lineTo(100, 16); x.stroke(); risca(x, [[96, 5], [125, 16], [96, 27], [102, 16]], '#e8eef4', 5); }),
      faca: nova(96, 32, x => { risca(x, [[4, 12], [30, 12], [30, 20], [4, 20]], '#5a3a2a', 5); risca(x, [[30, 6], [36, 6], [36, 26], [30, 26]], '#d9a441', 4); risca(x, [[36, 9], [78, 9], [93, 16], [78, 23], [36, 23]], '#dfe6ee', 5); risca(x, [[36, 16], [90, 16], [78, 23], [36, 23]], '#9aa7b8'); }),
      pedra: nova(48, 48, x => { risca(x, [[8, 18], [18, 6], [34, 7], [43, 20], [39, 37], [24, 43], [9, 35]], '#a79d90', 5); risca(x, [[12, 19], [20, 10], [32, 11], [34, 20], [20, 25]], '#cfc6b8'); }),
    }; for (const n of ['caveira', 'estrela']) tex(`fx_${n}.webp`, { mip: true }).then(q => { this.pj[n] = q; }, () => {});
  }
  // monta, a cada quadro, o desenho dos projéteis no ar
  projeteis() {
    if (!J.proj.length) return []; if (!this.pj) this._projs(); const L = []; for (const p of J.proj) {
      const A = p.o?.corpo || p.T.arte; if (A) { const I = this.pj[A[0]]; if (I === undefined) { this.pj[A[0]] = 0; tex(`fx_${A[0]}.webp`, { mip: true }).then(q => { this.pj[A[0]] = q; }, () => {}); } if (I) { const k = Math.min(1, p.t / .08) * (p.o?.tam || 1), dx = Math.cos(p.ang), dy = Math.sin(p.ang) * .74, h = A[1] * k, g = A[2] || 0, vi = dx < 0 && !A[3] ? -1 : 1; L.push({ tipo: FX.figura, x: p.x, y: p.y - p.h, w: h * I.w / I.h * vi, h, cor: [1, 1, 1], m: I.t, g: 1.1, s: 0, rot: A[3] ? p.t * A[3] : vi < 0 ? Math.atan2(dy, dx) - 3.1416 - g : Math.atan2(dy, dx) + g }); continue; } }
      const T = p.T, k = Math.min(1, p.t / .08) * (p.o?.tam || 1), dx = Math.cos(p.ang), dy = Math.sin(p.ang) * .74, y = p.y - p.h, a = Math.atan2(dy, dx), n = p.tipo === 'faca' ? 'faca' : T.flecha ? 'flecha' : T.pedra ? 'pedra' : T.estrela ? 'estrela' : T.caveira ? 'caveira' : 0, I = n && this.pj[n], c = cor(T.cor), tam = T.tam || .4;
      if (!I || p.tipo !== 'pedra' && p.tipo !== 'flecha') L.push({ tipo: FX.orbe, x: p.x + (I && T.flecha ? dx * .2 : 0), y: y + (I && T.flecha ? dy * .2 : 0), w: tam * k * (I ? 1.15 : 1.25), h: tam * k * (I ? 1.15 : 1.25), cor: c });
      if (I) { const h = (T.flecha ? .17 : tam * 1.05) * k, w = h * I.w / I.h, vai = T.estrela || T.pedra ? p.t * 16 : T.caveira ? 0 : a; L.push({ tipo: FX.figura, x: p.x, y, w: T.caveira && dx < 0 ? -w : w, h, cor: [1, 1, 1], m: I.t, g: 1.05, s: 0, rot: vai }); }
    } return L;
  }
  // letras dos números e das palavrinhas da luta: branco com contorno. Palavra que ainda não está na folha é desenhada na hora em que aparece
  _letras() {
    const c = this.lc ??= document.createElement('canvas'); c.width = c.height = 1024; const x = this.lx = c.getContext('2d'); x.font = '700 58px "Grenze", Georgia, serif'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; this.g = {}; this.lpx = 8; this.lpy = 62;
    for (const ch of '0123456789+-!?%/XPAUREN') this._letra(ch); for (const s of ['Crítico', 'Fraqueza', 'Resistiu', 'Esquivou', 'Aparou', 'Nível', 'Imune', 'Choque', 'Estilhaço', 'Certeiro', 'Contra-ataque', 'Guarda aberta', 'Interrompido', 'Errou', 'Zonzo']) this._letra(s);
    // marcas de missão: losango com o sinal vazado
    for (const ch of '!?') { const [px, py] = this._cabe(78), cx = px + 39, cy = py - 19; x.save(); x.translate(cx, cy); x.rotate(.7854); x.beginPath(); x.roundRect?.(-22, -22, 44, 44, 7); if (!x.roundRect) x.rect(-22, -22, 44, 44); x.lineWidth = 11; x.strokeStyle = '#000'; x.stroke(); x.fillStyle = '#fff'; x.fill(); x.restore(); x.save(); x.font = '700 50px "Grenze Gotisch", Georgia, serif'; x.textAlign = 'center'; x.fillStyle = '#000'; x.fillText(ch, cx, cy + 16); x.restore(); this.g['m' + ch] = [px, py - 58, 78, 78]; }
  }
  _cabe(w) { if (this.lpx + w > 1016) { this.lpx = 8; this.lpy += 80; } const p = [this.lpx, this.lpy]; this.lpx += w + 4; return p; }
  _letra(s) {
    const w = Math.min(1000, Math.ceil(this.lx.measureText(s).width) + 16); if (this.lpy > 900 && this.lpx + w > 1016) this._letras();      // folha cheia: recomeça
    const x = this.lx, [px, py] = this._cabe(w); x.lineWidth = 12; x.strokeStyle = '#000'; x.strokeText(s, px + 8, py); x.fillStyle = '#fff'; x.fillText(s, px + 8, py); this.sujo = 1; return this.g[s] = [px, py - 58, w, 78];
  }
  // uma palavra ou uma sequência de letras no meio de (x, y), em pixels de tela
  _escreve(L, S, x, y, z, c, al) { let w = 0; for (const ch of S) w += ((this.g[ch] || ch !== ' ' && this._letra(ch))?.[2] - 14 || 10) * z; let px = x - w / 2; for (const ch of S) { const q = this.g[ch]; if (!q) { px += 10 * z; continue; } const lw = (q[2] - 14) * z; L.poe(px + lw / 2, y, q[2] * z, q[3] * z, q[0] / 1024, q[1] / 1024, (q[0] + q[2]) / 1024, (q[1] + q[3]) / 1024, c[0], c[1], c[2], al); px += lw; } }
  add(o) { o.k ??= 0; o.cor = cor(o.cor || '#ffffff'); this.l.push(o); return o; }
  tira(o) { const i = this.l.indexOf(o); if (i >= 0) this.l.splice(i, 1); }
  efeito(tipo, x, y, w, h, c, dur, o = {}, ease = E.lin) { const q = this.add({ tipo: FX[tipo], x, y, w, h, cor: c, ...o }); return rel.anima(dur, (k, l) => { q.k = k; o.ao?.(q, k, l); }, ease).then(() => this.tira(q)); }

  corte(x, y, ang, c, tam = 1, { vira = 1, dur = .2, g = 1 } = {}) { return this.efeito('corte', x, y, tam * 1.9, tam * 1.9 * vira, c, dur, { rot: ang, g }); }
  impacto(x, y, c, tam = 1, dur = .24) { this.M.luz(x, y, tam * 1.8, cor(c), .5); return this.efeito('impacto', x, y, tam * 1.5, tam * 1.5, c, dur, { s: Math.random() * 9 }, E.sai); }
  onda(x, y, c, tam = 1, dur = .5) { J.terra?.sopra(x, y, tam); return this.efeito('onda', x, y, tam * 2, tam * 2, c, dur, { chao: 1 }, E.sai); }
  racha(x, y, c, tam = 1, dur = 2.2) { const T = J.terra; if (T?.fundo(J.mundo.atual, x, y) > .2) { T.respinga(x, y, 1.6); T.anel(x, y, tam * .8, .45); dur = .01; } return this.efeito('racha', x, y, tam * 2, tam * 2, c, dur, { chao: 1, s: Math.random() * 20 | 0 }); }
  circulo(x, y, c, tam = 1, dur = 1) { return this.efeito('runas', x, y, tam * 2, tam * 2, c, dur, { chao: 1, m: this.runas, ao: (q, k) => { q.k = Math.sin(Math.min(1, k * 1.1) * Math.PI) ** .5; q.g = k * 1.5; } }); }
  coluna(x, y, c, larg = .8, dur = .8) { this.sobe(x, y, c, 12, larg * .5); return this.efeito('coluna', x, y - .85, larg, 1.8, c, dur, { y1: y }); }
  fumo(x, y, c, { n = 6, tam = .7, dur = 1, espalha = .5, sobe = .3 } = {}) { for (let i = 0; i < n; i++) { const x0 = x + sorte(-.5, .5) * espalha, y0 = y + sorte(-.4, .3) * espalha, a = Math.random() * 6.28, z = tam * sorte(.7, 1.3); this.efeito('fumo', x0, y0, z, z, c, dur * sorte(.75, 1.25), { s: Math.random() * 40, rot: a, ao: (q, k) => { const e = z * (.45 + .75 * E.sai(k)); q.w = q.h = e; q.x = x0 + Math.cos(a) * .3 * E.sai(k); q.y = y0 - sobe * k; } }); } }
  giro(x, y, c, tam = 1, dur = .5, segueA) { return this.efeito('giro', x, y, tam * 2, tam * 2, c, dur, { chao: 0, ao: q => { if (segueA) { q.x = segueA.x; q.y = segueA.y - .35; } } }); }
  raio(x0, y0, x1, y1, c, dur = .26, larg = .5) { const d = Math.hypot(x1 - x0, y1 - y0); this.M.luz((x0 + x1) / 2, (y0 + y1) / 2, d * .7 + .6, cor(c), .7); return this.efeito('raio', (x0 + x1) / 2, (y0 + y1) / 2, d, larg, c, dur, { rot: Math.atan2(y1 - y0, x1 - x0), g: d, s: Math.random() * 50 }); }
  sopro(x, y, ang, c, comp = 2, dur = .7, larg = 1.4) { return this.efeito('sopro', x + Math.cos(ang) * comp / 2, y + Math.sin(ang) * comp / 2, comp, larg, c, dur, { rot: ang, s: Math.random() * 20 }); }
  // aviso no chão antes de um golpe inimigo
  alerta(x, y, r, dur, c = '#ff4a3a', o = {}) { return this.efeito('alerta', x, y, r * 2, r * 2, c, dur, { chao: 1, ...o }); }
  faixa(x, y, ang, comp, larg, dur, c = '#ff4a3a', o = {}) { return this.efeito('faixa', x + Math.cos(ang) * comp / 2, y + Math.sin(ang) * comp / 2 / .62 * .62, comp, larg, c, dur, { rot: Math.atan2(Math.sin(ang) / .62, Math.cos(ang)), chao: 1, ...o }); }
  cone(x, y, ang, r, ab, dur, c = '#ff4a3a', o = {}) { return this.efeito('cone', x, y, r * 2, r * 2, c, dur, { rot: Math.atan2(Math.sin(ang) / .62, Math.cos(ang)), g: ab, chao: 1, ...o }); }
  async figura(nome, x, y, h, dur, o = {}) { const t = await tex(nome + '.webp', { mip: true }).catch(() => null); if (!t) return; if (o.larg) h = o.larg * .5; const w = o.larg || h * t.w / t.h; return this.efeito('figura', x, y, w * (o.vira || 1), h, '#ffffff', dur, { chao: o.chao || 0, m: t.t, g: o.brilho || 1, s: o.add || 0, alfa: 0, rot: o.rot || 0, ao: (q, k) => { q.alfa = Math.min(1, k / .15) * Math.min(1, (1 - k) / .3) * (o.alfa ?? 1); const z = 1 - (o.cresce ?? .2) * (1 - E.sai(Math.min(1, k * 2))); q.w = w * z * (o.vira || 1); q.h = h * z; o.mov?.(q, k); } }); }

  // ---- partículas
  par(o) { const p = this.p[this.pi = (this.pi + 1) % MAXP]; Object.assign(p, { x: 0, y: 0, vx: 0, vy: 0, g: 0, arr: 0, tam: .03, rot: 0, gira: 0, c: [1, 1, 1], a: 1, tp: 0, ad: 1, el: 1, dur: .6, onda: 0, some: 1 }, o); p.v = p.dur; return p; }
  faiscas(x, y, c, n = 12, f = 1, o = {}) { c = cor(c); n = Math.ceil(n * this.qualidade); for (let i = 0; i < n; i++) { const a = o.ang !== undefined ? o.ang + sorte(-1, 1) * (o.ab ?? .6) : Math.random() * 6.283, v = sorte(.4, 1.4) * f * 2.2, r = o.tp === 1; this.par({ x: x + sorte(-.5, .5) * (o.esp ?? .12), y: y + sorte(-.5, .5) * (o.esp ?? .12), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - (o.sobe ?? .6) * f, g: o.g ?? 3.6, arr: o.arr ?? 2.4, tam: (o.tam ?? .035) * sorte(.5, 1.5), c: [c[0] * sorte(.75, 1.2), c[1] * sorte(.75, 1.2), c[2] * sorte(.75, 1.2)], dur: (o.dur ?? .5) * sorte(.6, 1.4), tp: o.tp ?? 0, ad: o.ad ?? 1, el: r ? 3.5 : o.el ?? 1, rot: r ? a : Math.random() * 6.28, gira: o.gira ?? 0, seg: r ? 1 : 0 }); } }
  sobe(x, y, c, n = 10, esp = .4) { c = cor(c); for (let i = 0; i < n * this.qualidade; i++) this.par({ x: x + sorte(-1, 1) * esp, y: y - sorte(0, .7), vy: -sorte(.3, .9), tam: sorte(.02, .05), c, dur: sorte(.6, 1.2), tp: Math.random() < .3 ? 5 : 0 }); }
  poeira(x, y, n = 4, c = [.62, .55, .44]) { for (let i = 0; i < n * this.qualidade; i++) this.par({ x: x + sorte(-.15, .15), y: y + sorte(-.04, .04), vx: sorte(-.35, .35), vy: -sorte(.05, .3), arr: 2, tam: sorte(.05, .12), c, a: .34, tp: 4, ad: 0, dur: sorte(.35, .7) }); }

  // ---- números
  numero(txt, x, y, c = '#ffffff', tam = 1, o = {}) { this.nums.push({ s: Array.isArray(txt) ? txt : [...String(txt)], x: x + sorte(-.12, .12), y, c: cor(c), tam, t: 0, dur: o.dur || .85, vx: sorte(-.25, .25), sobe: o.sobe ?? .75 }); if (this.nums.length > 46) this.nums.shift(); }

  quadro(dt) {
    const L = this.lp; L.zera(); const c = this.M.cam, x0 = c.x - c.vw / 2 - .3, x1 = c.x + c.vw / 2 + .3, y0 = c.y - c.vh / 2 - .3, y1 = c.y + c.vh / 2 + .3;
    for (const p of this.p) {
      if (p.v <= 0) continue; p.v -= dt; if (p.v <= 0) continue; const f = Math.exp(-dt * p.arr); p.vx *= f; p.vy = p.vy * f + p.g * dt; p.x += p.vx * dt + (p.onda ? Math.sin(p.v * 3 + p.rot) * p.onda * dt : 0); p.y += p.vy * dt; p.rot += p.gira * dt; if (p.seg) p.rot = Math.atan2(p.vy, p.vx);
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) { if (p.tela) p.v = 0; continue; } const k = p.v / p.dur, a = p.a * Math.min(1, k * 2.2) * Math.min(1, (1 - k) * 9 + (p.some ? .35 : 1)); L.poe(p.x, p.y, p.tam, p.rot, p.c[0], p.c[1], p.c[2], a, p.tp, p.ad, p.el);
    }
    for (let i = this.nums.length - 1; i >= 0; i--) { const n = this.nums[i]; n.t += dt; if (n.t > n.dur) this.nums.splice(i, 1); }
  }
  _pinta(l) {
    const c = this.M.cam, z = this.M.atual; for (const q of l) { mistura('normal'); poe(this.P, { C: c.C, P: [q.x, q.y], S: [q.w, q.h], O: [z.ox, z.oy], Hz: z.H, rot: q.rot || 0, chao: q.chao ? 1 : 0, tipo: q.tipo, k: q.k, g: q.g ?? 1, s: q.s || 0, t: this.M.t, c: q.cor, m: q.m || G.branca, bm: z.bm, tam: [LARG, ALT], alfa: q.alfa ?? 1, uvr: q.uvr || U1, pe: q.pe ? (q.pe - z.oy) * z.H : 0 }); desenha(); }
  }
  pintaChao() { this._pinta(this.l.filter(q => q.chao)); }
  pintaAlto() { this._pinta(this.l.filter(q => !q.chao)); this._pinta(this.projeteis()); if (this.lp.n) { mistura('normal'); poe(this.pp, { C: this.M.cam.C }); this.lp.desenha(); } }
  // barras e números ficam por cima de tudo, em pixels de tela
  barra(x, y, w, h, c, a = 1) { this.lb.poe(x, y, w, h, c[0], c[1], c[2], a); }
  pintaTela() {
    const T = [G.w / G.dpr, G.h / G.dpr]; mistura('normal'); if (this.lb.n) { poe(this.pb, { T }); this.lb.desenha(); this.lb.zera(); }
    const L = this.ln; L.zera(); for (const n of this.nums) {
      const k = n.t / n.dur, p = this.M.tela(n.x + n.vx * k, n.y - n.sobe * E.sai(k)), z = .36 * n.tam * (k < .14 ? .5 + k / .14 * .75 : k < .26 ? 1.25 - (k - .14) / .12 * .25 : 1); this._escreve(L, n.s, p.x, p.y, z, n.c, lim((1 - k) * 3.2, 0, 1));
    }
    for (const n of this.rot) { const p = this.M.tela(n.x, n.y); this._escreve(L, n.s, p.x, p.y, .36 * n.tam, n.c, 1); } this.rot.length = 0;
    if (this.sujo) { this.sujo = 0; solta(this.letras); this.letras = deImagem(this.lc, { mip: true, premult: false }); }      // vermelho = miolo, alfa = miolo + contorno
    if (L.n) { poe(this.pn, { T, m: this.letras }); L.desenha(); }
  }

  // sinal sobre a cabeça ou objeto, só neste quadro
  rotulo(txt, x, y, c, tam = 1) { this.rot.push({ s: Array.isArray(txt) ? txt : [...String(txt)], x, y, c: cor(c), tam }); }

  // ---- vida do cenário: fogueiras, fumaça, folhas, neve, brasas, vaga-lumes
  ambiente(z, dt) {
    const c = this.M.cam, q = this.qualidade, na = (x, y, m = 1) => Math.abs(x - c.x) < c.vw / 2 + m && Math.abs(y - c.y) < c.vh / 2 + m; this._ac ??= {}; const chance = (n, taxa) => { const k = (this._ac[n] = (this._ac[n] || 0) + dt * taxa * q); if (k < 1) return 0; const i = Math.floor(k); this._ac[n] -= i; return Math.min(i, 6); };
    z.fogos.forEach((f, i) => { const p = z.m(f[0], f[1]), s = (f[2] || 1) ** .6; if (!na(p.x, p.y)) return; for (let k = chance('f' + i, 20 * s); k--;) this.par({ x: p.x + sorte(-.11, .11) * s, y: p.y + sorte(-.04, .04), vy: -sorte(.45, .95) * s, vx: sorte(-.08, .08), arr: .6, tam: sorte(.05, .1) * s, c: Math.random() < .5 ? [1, .55, .16] : [1, .32, .08], a: .55, dur: sorte(.3, .6) }); if (chance('b' + i, 2.4)) this.par({ x: p.x, y: p.y - .1, vx: sorte(-.25, .25), vy: -sorte(.6, 1.2), tam: .018, c: [1, .7, .3], dur: sorte(.7, 1.4), onda: .4 }); });
    (z.d.fumaca || []).forEach((f, i) => { const p = z.m(f[0], f[1]); if (na(p.x, p.y, 1.5) && chance('s' + i, 2.6)) this.par({ x: p.x, y: p.y, vx: sorte(.05, .22), vy: -sorte(.3, .5), tam: sorte(.13, .24) * (f[2] || 1), c: [.6, .6, .64], a: .22, tp: 4, ad: 0, dur: sorte(1.6, 2.8), gira: .3 }); });
    (z.d.queda || []).forEach((f, i) => { const p = z.m(sorte(f[0], f[2]), f[3]); if (na(p.x, p.y) && chance('q' + i, 14)) this.par({ x: p.x, y: p.y, vx: sorte(-.3, .3), vy: -sorte(.1, .4), g: .6, tam: sorte(.06, .16), c: [.85, .95, 1], a: .3, tp: 4, ad: .3, dur: sorte(.5, 1) }); });
    const T = J.climaX ? { ...z.l.clima, ...J.climaX } : z.l.clima || {}, area = c.vw * c.vh / 40, cai = () => [c.x + sorte(-.55, .55) * c.vw, c.y + sorte(-.6, .5) * c.vh], sol = this.M.sol;
    if (T.folhas) for (let k = chance('fo', T.folhas * area); k--;) { const [x, y] = cai(); this.par({ x, y, vx: -sorte(.2, .6), vy: sorte(.15, .4), tam: sorte(.035, .06), rot: Math.random() * 6, gira: sorte(-2, 2), c: escolheCor(T.corFolha || [[.45, .6, .25], [.62, .62, .25], [.7, .5, .2]]), a: .9, tp: 2, ad: 0, dur: sorte(2.5, 5), onda: .5 }); }
    if (T.neve) for (let k = chance('ne', T.neve * area); k--;) { const [x, y] = cai(); this.par({ x, y: y - .6, vx: -sorte(.1, .7), vy: sorte(.4, 1), tam: sorte(.012, .036), c: [.95, .98, 1], a: .85, tp: 3, ad: .25, dur: sorte(2.5, 4.5), onda: .4 }); }
    if (T.brasas) for (let k = chance('br', T.brasas * area); k--;) { const [x, y] = cai(); this.par({ x, y: y + .5, vx: sorte(-.2, .3), vy: -sorte(.25, .8), tam: sorte(.012, .03), c: [1, sorte(.35, .7), .15], a: .95, dur: sorte(1.8, 3.8), onda: .5 }); }
    if (T.cinza) for (let k = chance('ci', T.cinza * area); k--;) { const [x, y] = cai(); this.par({ x, y, vx: sorte(-.4, -.1), vy: sorte(.1, .3), tam: sorte(.012, .024), c: [.55, .52, .5], a: .5, tp: 3, ad: 0, dur: sorte(2.5, 4), onda: .4 }); }
    if (T.luzes) for (let k = chance('lu', T.luzes * area * (1.25 - sol * .7)); k--;) { const [x, y] = cai(); this.par({ x, y, vx: sorte(-.12, .12), vy: -sorte(.02, .2), tam: sorte(.02, .045), c: escolheCor(T.corLuz || [[.35, .85, 1], [.5, 1, .7]]), a: .8, dur: sorte(2, 4.5), onda: .35 }); }
    if (T.vagalumes && sol < .35) for (let k = chance('va', T.vagalumes * area * (1 - sol)); k--;) { const [x, y] = cai(); this.par({ x, y, vx: sorte(-.2, .2), vy: sorte(-.15, .1), tam: sorte(.025, .04), c: [.85, 1, .4], a: .9, dur: sorte(1.5, 3.5), onda: .7 }); }
    if (T.chuva) for (let k = chance('ch', T.chuva * area); k--;) { const [x, y] = cai(); this.par({ x, y: y - .5, vx: -1.1, vy: 7, tam: .13, rot: .16, c: [.75, .85, 1], a: .3, tp: 8, ad: .4, dur: sorte(.3, .55), el: .8, some: 0 }); }
    if (T.maresia) for (let k = chance('ma', T.maresia * area); k--;) { const [x, y] = cai(); this.par({ x, y, vx: -sorte(.1, .3), vy: -.02, tam: sorte(.25, .5), c: [.9, .96, 1], a: .05, tp: 4, ad: 0, dur: sorte(2.5, 5) }); }
  }
}
const escolheCor = l => l[Math.random() * l.length | 0];
