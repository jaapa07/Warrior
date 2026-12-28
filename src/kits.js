// As peças que formam os golpes das classes de Auren. Cada peça devolve verdadeiro se o golpe foi interrompido.
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, sorte, escolhe } from './tempo.js';
import { move, fere, area, areaTempo, atira, maisPerto, distE, angE, poeEfeito, poeEscudo, cura, YV, alvosDe, lanca } from './combate.js';
import { cor } from './gl.js';

const sai = async (h, tk, s) => { await rel.espera(s); return tk !== h.tk; };
const perto = (h, p, r) => alvosDe(h).filter(v => distE(p, v) - v.r < r);
const pose = (h, ...L) => { h.a.pose = L.find(n => n && h.a.tem(n)) || null; };
// o que cai do céu (espada, lança, flecha, meteoro) e o que sai do chão (cristal, mãos, onda, lava)
// desenhos pintados dos poderes: nome do arquivo, altura, duração
const SOBE = { cristal: ['cristais', 1], lava: ['fogochao', .8], raiz: ['pedras', .62], onda: ['espinhos', 1.15], maos: ['maosverdes', 1.1, 1], luz: ['impactoluz', .8], pilar: ['pilarluz', 2.1, .8], raioluz: ['raioluz', 1.5, .7], cruz: ['pilarcruz', 1.7, .9], rocha: ['rochas', 1.25], pedra: ['cristalrocha', 1], fogo: ['chamaalta', 1.6, .75], azul: ['cristalazul', 1], estouro: ['explofumo', 1.05, .5], folha: ['folhas', 1.1], galho: ['galho', 1.2, .8] };
const CAI = { espada: ['espadaluz', 1.7], lanca: ['lancaazul', 1.1, 2.17], gelo: ['estrelagelo', 1.1, 1.57], fogo: ['bolagrande', 1.05], cometa: ['cometa', .9, 1.2], negra: ['espadanegra', 1.2, 1.05], martelo: ['martelo', 1.2, 2.6], dardo: ['dardo', 1.1, 2.5] };
const selo = (h, x, y, R, dur) => { const s = h.d.selo; if (!s) return J.fx.circulo(x, y, h.d.cor, R, dur); J.fx.figura('fx_' + s, x, y, 1, dur + .2, { larg: R * 2.1, chao: 1, cresce: .25 }); };
const pinta = (a, x, y, H, dur = .7, o = {}) => { const [n, z = 1] = [].concat(a); J.fx.figura('fx_' + n, x, y, H * z, dur, { cresce: .45, ...o }); };
function cai(q, x, y, C) {
  if (CAI[q]) { const [n, H, rot] = CAI[q]; J.fx.figura('fx_' + n, x, y - H * .45, H, .6, { cresce: 0, rot, mov: (f, k) => { const z = Math.max(0, 1 - k * 4.5); f.y = y - H * .42 - z * 2.8; if (rot !== 2.17 && q !== 'espada') f.x = x - z * .7; } }); return; }
  if (q === 'flecha' || q === 'meteoro') { const m = q === 'meteoro', o = J.fx.add({ tipo: 7, x, y: y - 3, w: m ? .9 : .3, h: m ? .9 : .5, cor: C, k: 1 }); rel.anima(.16, k => { o.x = x - (1 - k) * .9; o.y = y - .15 - (1 - k) * 2.8; if (m) J.fx.par({ x: o.x, y: o.y, tam: .22, c: C, a: .7, dur: .4 }); }, E.lin).then(() => J.fx.tira(o)); return; }
  J.fx.figura('fx_' + q, x, y - .55, q === 'lanca' ? 1.25 : 1.35, .62, { cresce: 0, mov: (f, k) => { f.y = y - .55 - Math.max(0, 1 - k * 5) * 2.6; } });
}
function sobe(q, x, y, c, r) {
  J.fx.racha(x, y, c, r * 1.1, 1.3); J.fx.faiscas(x, y - .1, c, 9, 1.1, { ang: -1.57, ab: .6 }); J.mundo.luz(x, y - .3, r * 2, cor(c), .7);
  const S = SOBE[q]; if (S) { const H = S[1] * (.62 + r * .55); J.fx.figura('fx_' + S[0], x, y - H * .42, H, S[2] || .65, { cresce: 0, vira: Math.random() < .5 ? 1 : -1, mov: (f, k) => { f.h = H * (.35 + .65 * Math.min(1, k * 6)); f.y = y - f.h * .42; } }); return; }
  if (q === 'cristal' || q === 'raiz') for (let i = 0; i < 3; i++) J.fx.efeito('labareda', x + (i - 1) * r * .45, y - .35 - (i === 1 ? .15 : 0), r * .55, i === 1 ? 1.15 : .8, q === 'raiz' ? '#6fae3c' : '#9fe4ff', .75);
  else { const H = q === 'onda' ? 1.15 : q === 'caveira' ? .6 : 1, f = J.fx.add({ tipo: 23, x, y: y - H * .4, w: H * .95, h: H, cor: q === 'lava' ? '#ff7a2a' : c, k: 1, s: Math.random() * 20, alfa: 0, pe: y }); rel.anima(q === 'maos' ? 1 : .5, k => { f.alfa = Math.min(1, k * 6) * Math.min(1, (1 - k) * 3); f.h = H * (.6 + .4 * Math.min(1, k * 5)); f.y = y - f.h * .4; }, E.lin).then(() => J.fx.tira(f)); }
}
const base = (h, o) => ({ elem: h.d.elem, ...(h.d.conv ? { mag: 1 } : {}), ...(o.ef ? { ef: o.ef } : {}), ...(o.sup ? { supremo: 1 } : {}), ...(o.suga ? { suga: o.suga } : {}) });
const alvoP = (h, al, d = 2) => al && !al.morto ? { x: al.x, y: al.y } : { x: h.x + Math.cos(h.ang) * d, y: h.y + Math.sin(h.ang) * d * YV };

export const PECA = {
  async tiros(h, al, tk, o, m) {
    pose(h, o.pose === 'gb2' ? 'gb2' : 'ga'); if (await sai(h, tk, .13)) return 1; if (al && !al.morto) h.ang = angE(h, al); pose(h, 'tiro', o.pose, 'gb'); toca(h.d.som === 'flecha' || o.tipo === 'faca' ? 'flecha' : 'fogo', { pan: pan(h.x) });
    const mov = h.mov; for (let i = 0; i < o.n; i++) { const p = atira(h, o.tipo, h.ang + (i - (o.n - 1) / 2) * (o.ab || 0), o.m * m, { ...base(h, o), forte: 1, expl: o.expl, atravessa: o.atravessa, vida: o.vida, vel: o.vel, r: o.r || .22, segue: o.n === 1 && !o.reto ? al : null, tam: o.tam, corpo: o.corpo }); p.mov = mov; } return sai(h, tk, .2);
  },
  async chuva(h, al, tk, o, m) {
    pose(h, 'ga2', 'mag', 'ga'); const p = alvoP(h, al), c = h.d.cor; selo(h, p.x, p.y, Math.max(o.r, o.raio || 0) + .3, o.dur + .6); if (await sai(h, tk, .22)) return 1; toca(h.d.som === 'flecha' ? 'flecha' : 'fogo', { pan: pan(p.x) }); const mov = h.mov;
    for (let i = 0; i < o.n; i++) rel.espera(.12 + o.dur * i / o.n).then(() => {
      const w = Math.random() * 6.283, s = Math.sqrt(Math.random()) * o.r, v = o.n > 1 && Math.random() < .6 ? escolhe(perto(h, p, o.r + .4)) : null, x = v ? v.x : p.x + Math.cos(w) * s, y = v ? v.y : p.y + Math.sin(w) * s * YV, r = o.raio || .55, C = cor(c); h.mov = mov;
      if (o.cai) cai(o.cai, x, y, C); if (o.sobe) sobe(o.sobe, x, y, c, r); if (!o.sobe) for (let k = 0; k < 7; k++) J.fx.par({ x: x - k * .07, y: y - .2 - k * .32, tam: .13 - k * .012, c: C, a: .75, dur: .2 + k * .02 }); if (o.raio) { J.fx.coluna(x, y, c, r * .8, .6); J.fx.onda(x, y, c, r * 1.1, .35); toca('explosao', { forca: .35, pan: pan(x) }); } else { J.fx.faiscas(x, y - .1, c, 5, .7); if (i % 3 === 0) toca('impacto', { forca: .22, pan: pan(x) }); } J.fx.impacto(x, y - .2, c, r, .24); area(h, x, y, r, o.m * m, { ...base(h, o), forte: o.raio ? 1 : 0, kb: .08, som: 0 });
    }); return sai(h, tk, Math.min(.7, .25 + o.dur * .4));
  },
  async onda(h, al, tk, o, m) {
    if (o.noAlvo) await rel.espera(1.5); if (tk !== h.tk && !o.noAlvo) return 1; const p = o.noAlvo ? alvoP(h, al) : { x: h.x, y: h.y }, c = h.d.cor; if (!o.noAlvo) { pose(h, 'mag', 'ga'); h.a.estica(.9, 1.1, .2); if (await sai(h, tk, .2)) return 1; p.x = h.x; p.y = h.y; h.a.estica(1.2, .84, .25); }
    if (o.fumo) { toca('fumaca'); pinta('fumacachao', p.x, p.y - .5, 1.9, 1.3); pinta('fumaca', p.x + .5, p.y - .8, 1.5, 1); J.fx.fumo(p.x, p.y - .3, '#5a2a34', { n: 12, tam: 1.2, dur: 1.5, espalha: 1.2 }); } else { toca(o.ruge ? 'rugido' : 'explosao', { forca: .7, pan: pan(p.x) }); J.fx.onda(p.x, p.y, c, o.r * 1.15, .5); J.fx.onda(p.x, p.y, '#ffffff', o.r * .8, .35); J.fx.faiscas(p.x, p.y - .3, c, 26, 1.8); J.mundo.treme(.1); }
    if (o.arte) pinta(o.arte, p.x, p.y - o.r * .32, o.r * 1.6, .75, { chao: 1 });
    J.mundo.luz(p.x, p.y - .4, o.r * 1.8, cor(c), .9); for (let i = 0; i < (o.colunas || 0); i++) { const w = i / o.colunas * 6.283; J.fx.coluna(p.x + Math.cos(w) * o.r * .75, p.y + Math.sin(w) * o.r * .75 * YV, c, .6, .8); }
    area(h, p.x, p.y, o.r, o.m * m, { ...base(h, o), forte: 1, kb: o.kb ?? .4 }); return sai(h, tk, .22);
  },
  async corre(h, al, tk, o, m) {
    const tras = o.d < 0, D = Math.abs(o.d), w = tras ? h.ang + Math.PI : h.ang, cx = Math.cos(w), cy = Math.sin(w), bat = new Set(), a = h.a, C = cor(h.d.cor); let u = 0; if (!tras) { pose(h, 'ga'); if (await sai(h, tk, .08)) return 1; } pose(h, tras && !o.m ? 'dor' : 'dash', 'dash', 'gb'); if (tras && o.m) { a.vira *= -1; h.ang = w; } h.invul = .42; h.atravessa = 1; toca('esquiva'); J.fx.poeira(h.x, h.y, 8, h.zona.l.poeira); if (o.arte) pinta(o.arte, h.x, h.y - .6, 1.5, .5, { cresce: .1, vira: cx < 0 ? -1 : 1, mov: q => { q.x = h.x - cx * .25; q.y = h.y - .6; } }); if (o.some) { toca('fumaca', { forca: .6 }); a.alfa = .25; }
    await rel.anima(.26, k => { const q = (k - u) * D; u = k; if (tk !== h.tk) return; move(h, cx * q, cy * q * YV); if (tras && !o.m) a.alt = Math.sin(k * 3.1416) * .45; J.fx.par({ x: h.x, y: h.y - .45, tam: .2, c: C, a: .5, dur: .3 }); if (o.m) for (const v of perto(h, h, .62)) if (!bat.has(v)) { bat.add(v); J.fx.corte(v.x, v.y - v.a.alto * .5, w, h.d.cor, 1.4, { dur: .22, g: 1.4 }); fere(h, v, o.m * m, { ...base(h, o), forte: 1, kb: .4, ang: w }); } }, E.vai);
    h.atravessa = 0; a.alt = 0; a.alfa = 1; if (tk !== h.tk) return 1; if (o.m) pose(h, 'gb2', 'gb'); return sai(h, tk, .1);
  },
  async salto(h, al, tk, o, m) {
    const a = h.a, v = al && !al.morto ? al : maisPerto(h, 5); if (v) { h.ang = angE(h, v); if (Math.abs(Math.cos(h.ang)) > .08) a.vira = Math.cos(h.ang) > 0 ? 1 : -1; } const d = v ? Math.min(3.4, Math.max(0, distE(h, v) - .45)) : 1.1, dx = Math.cos(h.ang) * d, dy = Math.sin(h.ang) * d * YV; let u = 0; pose(h, 'ga'); h.invul = .5; toca('erro_golpe');
    await rel.anima(.34, k => { if (tk !== h.tk) return; const q = k - u; u = k; move(h, dx * q, dy * q); a.alt = Math.sin(k * 3.1416) * 1.15; }, E.lin); if (tk !== h.tk) return 1; a.alt = 0; pose(h, 'gb'); a.estica(1.25, .8, .25); toca(h.d.som); toca('terremoto', { forca: .5 }); J.mundo.treme(.12); J.fx.racha(h.x, h.y, h.d.cor, o.r, 2.4); J.fx.onda(h.x, h.y, h.d.cor, o.r * 1.1, .45); J.fx.poeira(h.x, h.y, 14, h.zona.l.poeira); area(h, h.x, h.y, o.r, o.m * m, { ...base(h, o), forte: 1, kb: .5 }); if (o.sobe) for (const k of [0, -1, 1]) sobe(o.sobe, h.x + k * o.r * .62, h.y - (k ? .08 : -.1), h.d.cor, o.r * (k ? .45 : .7)); if (o.eu) cura(h, h.st.hp * o.eu); return sai(h, tk, .2);
  },
  async apoio(h, al, tk, o) {
    if (!o.junto) { pose(h, 'mag', 'ga'); if (await sai(h, tk, o.eu ? .06 : .2)) return 1; } const c = h.d.cor; toca(o.cura || o.levanta ? 'cura' : 'buff'); selo(h, h.x, h.y, o.eu ? .9 : 1.7, .9); if (o.arte) pinta(o.arte, h.x, h.y - .75, 1.6, .9, { chao: String(o.arte) !== 'escudoluz', mov: q => { q.x = h.x; q.y = h.y - .75; } });
    if (o.levanta && !J.x1) for (const v of J.grupo) if (v.caido) v.levanta(o.levanta);
    for (const v of o.eu ? [h] : vivos(h)) { if (o.cura) cura(v, v.st.hp * o.cura * (1 + h.st.curaP)); if (o.escudo) poeEscudo(v, v.st.hp * o.escudo * (1 + h.st.escudoP), 7); if (o.forca) poeEfeito(v, 'forca', ...o.forca); if (o.protecao) poeEfeito(v, 'protecao', ...o.protecao); if (o.pressa) poeEfeito(v, 'pressa', o.pressa); if (o.furtivo) poeEfeito(v, 'furtivo', o.furtivo); J.fx.coluna(v.x, v.y, c, .7, .8); }
    if (o.provoca) h.provoca = J.t + o.provoca; if (o.furtivo) for (const v of J.inimigos) if (v.alvo === h) v.alvo = null; return sai(h, tk, o.eu ? .12 : .3);
  },
  async rajada(h, al, tk, o, m) {
    h.invul = Math.max(h.invul || 0, .25); const mov = h.mov; for (let i = 0; i < o.n; i++) {
      const v = al && !al.morto && distE(h, al) < 3 ? al : maisPerto(h, 2.4), fim = i === o.n - 1; if (v) { h.ang = angE(h, v); if (Math.abs(Math.cos(h.ang)) > .08) h.a.vira = Math.cos(h.ang) > 0 ? 1 : -1; const d = distE(h, v) - v.r - .55; if (d > 0) move(h, Math.cos(h.ang) * Math.min(d, .7), Math.sin(h.ang) * Math.min(d, .7) * YV); }
      pose(h, fim ? 'gb2' : i % 2 ? 'ga' : 'gb', 'gb'); const al_ = o.alc || .95, x = h.x + Math.cos(h.ang) * al_ * .8, y = h.y + Math.sin(h.ang) * al_ * .64; J.fx.corte(x, y - h.a.alto * .5, h.ang + sorte(-.5, .5), h.d.cor, fim ? 1.6 : 1.05, { vira: i % 2 ? 1 : -1, dur: .16, g: 1.2 }); toca(h.d.som, { ar: 1, forca: .5, tom: 1.1 + i * .03, pan: pan(h.x) }); h.mov = mov; area(h, x, y, al_, o.m * m * (fim ? 2 : 1), { ...base(h, o), forte: fim, kb: fim ? .5 : .02, ...(fim && o.fim ? { ef: o.fim } : {}) }); if (await sai(h, tk, o.t || .085)) return 1;
    } return sai(h, tk, .1);
  },
  async giro(h, al, tk, o, m) {
    h.ocupado = 'giro'; const a = h.a, t0 = J.t; let ac = 0; toca('turbilhao'); pose(h, 'gb2', 'gb'); J.fx.giro(h.x, h.y - .4, h.d.cor, o.r, o.dur, h); if (o.arte) pinta(o.arte, h.x, h.y - .5, o.r * 1.2, o.dur, { cresce: .1, mov: q => { q.x = h.x; q.y = h.y - .5; q.w *= Math.sin(J.t * 14) > 0 ? 1 : -1; } }); h.invul = Math.max(h.invul || 0, .4);
    while (J.t - t0 < o.dur) { if (await sai(h, tk, .075)) return 1; a.vira *= -1; if ((ac += .075) >= .22) { ac = 0; area(h, h.x, h.y, o.r, o.m * m, { ...base(h, o), kb: -.1 }); toca('golpe_machado', { forca: .4 }); } } h.ocupado = 'hab'; return sai(h, tk, .08);
  },
  async zona(h, al, tk, o, m) {
    if (!o.noAlvo) pose(h, 'mag', 'ga'); const p = o.noAlvo ? alvoP(h, al) : { x: h.x, y: h.y }, c = h.d.cor, C = cor(c), mov = h.mov; selo(h, p.x, p.y, o.r, o.dur); toca(o.cura ? 'cura' : 'fogo', { pan: pan(p.x), forca: .7 });
    areaTempo({ ...p, dur: o.dur, cada: .5, fn: () => { h.mov = mov; area(h, p.x, p.y, o.r, o.m * m, { ...base(h, o), kb: 0, som: 0 }); if (o.cura) for (const v of vivos(h)) if (distE(p, v) < o.r) cura(v, v.st.hp * o.cura * (1 + h.st.curaP), 1); }, quadro: (q, dt) => { J.mundo.luz(p.x, p.y - .4, o.r * 1.5, C, .6); if (Math.random() < dt * 45) { const w = Math.random() * 6.283, s = Math.sqrt(Math.random()) * o.r; J.fx.par({ x: p.x + Math.cos(w) * s, y: p.y + Math.sin(w) * s * YV, vy: -sorte(.5, 1.1), tam: sorte(.05, .12), c: C, a: .8, dur: .6 }); } } }); return sai(h, tk, .16);
  },
  async ergue(h, al, tk, o, m) {
    pose(h, 'ga2', 'ga'); const p = alvoP(h, al, 1.6), c = h.d.cor; J.fx.circulo(p.x, p.y, c, o.r + .2, .6); if (await sai(h, tk, .16)) return 1; pose(h, 'gb'); toca('explosao', { forca: .45, pan: pan(p.x) }); J.fx.coluna(p.x, p.y, c, o.r * 1.1, .8); if (o.sobe) sobe(o.sobe, p.x, p.y, c, o.r); J.fx.faiscas(p.x, p.y - .2, c, 18, 1.4, { ang: -1.57, ab: .5 }); for (const v of perto(h, p, o.r)) { fere(h, v, o.m * m, { ...base(h, o), forte: 1, kb: .06 }); if (!v.morto && !v.noAr) lanca(v, 1); } return sai(h, tk, .2);
  },
  // uma fileira de estouros que corre pelo chão na direção do alvo
  async fileira(h, al, tk, o, m) {
    if (al && !al.morto) h.ang = angE(h, al); pose(h, 'ga2', 'ga'); if (await sai(h, tk, .2)) return 1; pose(h, 'gb2', 'gb'); const c = h.d.cor, mov = h.mov, x0 = h.x, y0 = h.y, cx = Math.cos(h.ang), cy = Math.sin(h.ang) * YV, ja = new Set(); toca('terremoto', { forca: .4, pan: pan(h.x) });
    for (let i = 0; i < o.n; i++) rel.espera(i * .085).then(() => { const d = .75 + i * .78, p = { x: x0 + cx * d, y: y0 + cy * d }; sobe(o.sobe || 'raiz', p.x, p.y, c, o.r); if (i % 2 === 0) toca('impacto', { forca: .35, pan: pan(p.x) }); h.mov = mov; for (const v of perto(h, p, o.r)) if (!ja.has(v)) { ja.add(v); fere(h, v, o.m * m, { ...base(h, o), forte: 1, kb: .3, ang: h.ang }); } }); return sai(h, tk, .34);
  },
  // caveiras (ou espíritos) saem do chão em volta e perseguem o alvo
  async caveiras(h, al, tk, o, m) {
    pose(h, 'gb2', 'mag', 'ga'); toca('sombra', { pan: pan(h.x) }); const mov = h.mov, tipo = o.tipo || 'caveira', c = h.d.cor; if (await sai(h, tk, .18)) return 1;
    for (let i = 0; i < o.n; i++) rel.espera(i * .14).then(() => { if (h.caido) return; const w = h.ang + (i % 2 ? 1 : -1) * (.5 + (i % 3) * .55), x = h.x + Math.cos(w) * .9, y = h.y + Math.sin(w) * .9 * YV, v = al && !al.morto ? al : maisPerto(h, 7); sobe('caveira', x, y, c, .45); J.fx.fumo(x, y - .1, '#4a2a78', { n: 3, tam: .5, dur: .5 }); toca('fogo', { forca: .35, tom: .7, pan: pan(x) }); h.mov = mov; const p = atira(h, tipo, v ? angE({ x, y }, v) + (i % 2 ? .5 : -.5) : h.ang, o.m * m, { ...base(h, o), forte: 1, r: .26, vida: 1.5, vel: 4.6, segue: v, tam: 1.15 }); p.x = x; p.y = y; p.mov = mov; }); return sai(h, tk, .25 + Math.min(.5, o.n * .06));
  },
  // puxa a vida do alvo por um fio de luz
  async dreno(h, al, tk, o, m) {
    pose(h, 'mag', 'ga'); const v = al && !al.morto ? al : maisPerto(h, 5); if (!v) return sai(h, tk, .2); toca('sombra', { pan: pan(h.x) }); const c = cor(h.d.cor);
    for (let i = 0; i < o.n; i++) { if (await sai(h, tk, .15)) return 1; if (v.morto || distE(h, v) > 5.2) break; J.fx.raio(h.x, h.y - .7, v.x, v.y - .5, h.d.cor, .2, .4); for (let k = 0; k < 5; k++) { const q = k / 5; J.fx.par({ x: v.x + (h.x - v.x) * q, y: v.y - .5 + (h.y - v.y) * q, vx: (h.x - v.x) * 1.4, vy: (h.y - v.y) * 1.4, tam: .09, c, a: .8, dur: .35 }); } fere(h, v, o.m * m, { ...base(h, o), forte: 0, kb: 0, som: 0 }); } return sai(h, tk, .1);
  },
  // some na fumaça e bate pelas costas
  async costas(h, al, tk, o, m) {
    const v = al && !al.morto ? al : maisPerto(h, 5.5), a = h.a; toca('fumaca'); pinta('fumaca', h.x, h.y - .6, 1.5, .8); J.fx.fumo(h.x, h.y - .4, '#5a3a86', { n: 9, tam: .9, dur: .8, espalha: .6 }); h.invul = .5; a.alfa = .1; if (await sai(h, tk, .16)) return 1; if (v) { const s = v.a.vira || 1; for (const k of [-s, s]) { const x = v.x + k * (v.r + .55); if (h.zona.livre(x, v.y)) { h.poeXY(x, v.y); break; } } h.ang = angE(h, v); a.vira = v.x > h.x ? 1 : -1; } J.fx.fumo(h.x, h.y - .4, '#5a3a86', { n: 6, tam: .7, dur: .6 }); a.alfa = 1; pose(h, 'dash', 'ga'); if (await sai(h, tk, .1)) return 1; if (v && distE(h, v) < 1.8) { J.fx.corte(v.x, v.y - v.a.alto * .5, h.ang, h.d.cor, 1.8, { g: 1.5 }); toca('golpe_adaga'); fere(h, v, o.m * m, { ...base(h, o), forte: 1, certo: 1, kb: .2 }); } return sai(h, tk, .16);
  },
  async pisca(h, al, tk, o, m) {
    const ja = [], a = h.a; for (let i = 0; i < o.n; i++) { const L = perto(h, h, 4.8); if (!L.length) break; const v = L.find(q => !ja.includes(q)) || escolhe(L); ja.push(v); if (ja.length >= L.length) ja.length = 0; h.invul = .4; J.fx.fumo(h.x, h.y - .4, '#5a1a28', { n: 3, tam: .55, dur: .4 }); const w = Math.random() * 6.283, x = v.x + Math.cos(w) * (v.r + .55), y = v.y + Math.sin(w) * (v.r + .4) * YV; if (h.zona.livre(x, y)) h.poeXY(x, y); h.ang = angE(h, v); a.vira = v.x > h.x ? 1 : -1; pose(h, i % 2 ? 'gb2' : 'gb', 'gb'); J.fx.corte(v.x, v.y - v.a.alto * .5, h.ang + sorte(-.6, .6), h.d.cor, 1.6, { vira: i % 2 ? 1 : -1, g: 1.5 }); toca('golpe_adaga', { tom: 1 + i * .05 }); fere(h, v, o.m * m * (i === o.n - 1 ? 1.8 : 1), { ...base(h, o), forte: 1, kb: .05 }); if (await sai(h, tk, .12)) return 1; } return 0;
  },
};
export async function toca_(h, L, al, tk, m, sup) { for (const [n, o] of L) if (await PECA[n](h, al, tk, sup ? { ...o, sup: 1 } : o, m)) return 1; return 0; }
