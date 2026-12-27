// As peças que formam os golpes das classes de Auren. Cada peça devolve verdadeiro se o golpe foi interrompido.
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, sorte, escolhe } from './tempo.js';
import { move, fere, area, areaTempo, atira, maisPerto, distE, angE, poeEfeito, poeEscudo, cura, YV, alvosDe, lanca } from './combate.js';
import { cor } from './gl.js';

const sai = async (h, tk, s) => { await rel.espera(s); return tk !== h.tk; };
const perto = (h, p, r) => alvosDe(h).filter(v => distE(p, v) - v.r < r);
const pose = (h, ...L) => { h.a.pose = L.find(n => n && h.a.tem(n)) || null; };
const base = (h, o) => ({ elem: h.d.elem, ...(h.d.conv ? { mag: 1 } : {}), ...(o.ef ? { ef: o.ef } : {}), ...(o.sup ? { supremo: 1 } : {}) });
const alvoP = (h, al, d = 2) => al && !al.morto ? { x: al.x, y: al.y } : { x: h.x + Math.cos(h.ang) * d, y: h.y + Math.sin(h.ang) * d * YV };

export const PECA = {
  async tiros(h, al, tk, o, m) {
    pose(h, o.pose === 'gb2' ? 'gb2' : 'ga'); if (await sai(h, tk, .13)) return 1; if (al && !al.morto) h.ang = angE(h, al); pose(h, o.pose, 'gb'); toca(h.d.som === 'flecha' || o.tipo === 'faca' ? 'flecha' : 'fogo', { pan: pan(h.x) });
    const mov = h.mov; for (let i = 0; i < o.n; i++) { const p = atira(h, o.tipo, h.ang + (i - (o.n - 1) / 2) * (o.ab || 0), o.m * m, { ...base(h, o), forte: 1, expl: o.expl, atravessa: o.atravessa, vida: o.vida, vel: o.vel, r: o.r || .22, segue: o.n === 1 && !o.reto ? al : null }); p.mov = mov; } return sai(h, tk, .2);
  },
  async chuva(h, al, tk, o, m) {
    pose(h, 'ga2', 'mag', 'ga'); const p = alvoP(h, al), c = h.d.cor; J.fx.circulo(p.x, p.y, c, Math.max(o.r, o.raio || 0) + .3, o.dur + .6); if (await sai(h, tk, .22)) return 1; toca(h.d.som === 'flecha' ? 'flecha' : 'fogo', { pan: pan(p.x) }); const mov = h.mov;
    for (let i = 0; i < o.n; i++) rel.espera(.12 + o.dur * i / o.n).then(() => {
      const w = Math.random() * 6.283, s = Math.sqrt(Math.random()) * o.r, v = o.n > 1 && Math.random() < .6 ? escolhe(perto(h, p, o.r + .4)) : null, x = v ? v.x : p.x + Math.cos(w) * s, y = v ? v.y : p.y + Math.sin(w) * s * YV, r = o.raio || .55, C = cor(c); h.mov = mov;
      for (let k = 0; k < 7; k++) J.fx.par({ x: x - k * .07, y: y - .2 - k * .32, tam: .13 - k * .012, c: C, a: .75, dur: .2 + k * .02 }); if (o.raio) { J.fx.coluna(x, y, c, r * .8, .6); J.fx.onda(x, y, c, r * 1.1, .35); toca('explosao', { forca: .35, pan: pan(x) }); } else { J.fx.faiscas(x, y - .1, c, 5, .7); if (i % 3 === 0) toca('impacto', { forca: .22, pan: pan(x) }); } J.fx.impacto(x, y - .2, c, r, .24); area(h, x, y, r, o.m * m, { ...base(h, o), forte: o.raio ? 1 : 0, kb: .08, som: 0 });
    }); return sai(h, tk, Math.min(.7, .25 + o.dur * .4));
  },
  async onda(h, al, tk, o, m) {
    if (o.noAlvo) await rel.espera(1.5); if (tk !== h.tk && !o.noAlvo) return 1; const p = o.noAlvo ? alvoP(h, al) : { x: h.x, y: h.y }, c = h.d.cor; if (!o.noAlvo) { pose(h, 'mag', 'ga'); h.a.estica(.9, 1.1, .2); if (await sai(h, tk, .2)) return 1; p.x = h.x; p.y = h.y; h.a.estica(1.2, .84, .25); }
    if (o.fumo) { toca('fumaca'); J.fx.fumo(p.x, p.y - .3, '#5a2a34', { n: 12, tam: 1.2, dur: 1.5, espalha: 1.2 }); } else { toca(o.ruge ? 'rugido' : 'explosao', { forca: .7, pan: pan(p.x) }); J.fx.onda(p.x, p.y, c, o.r * 1.15, .5); J.fx.onda(p.x, p.y, '#ffffff', o.r * .8, .35); J.fx.faiscas(p.x, p.y - .3, c, 26, 1.8); J.mundo.treme(.1); }
    J.mundo.luz(p.x, p.y - .4, o.r * 1.8, cor(c), .9); for (let i = 0; i < (o.colunas || 0); i++) { const w = i / o.colunas * 6.283; J.fx.coluna(p.x + Math.cos(w) * o.r * .75, p.y + Math.sin(w) * o.r * .75 * YV, c, .6, .8); }
    area(h, p.x, p.y, o.r, o.m * m, { ...base(h, o), forte: 1, kb: o.kb ?? .4 }); return sai(h, tk, .22);
  },
  async corre(h, al, tk, o, m) {
    const tras = o.d < 0, D = Math.abs(o.d), w = tras ? h.ang + Math.PI : h.ang, cx = Math.cos(w), cy = Math.sin(w), bat = new Set(), a = h.a, C = cor(h.d.cor); let u = 0; if (!tras) { pose(h, 'ga'); if (await sai(h, tk, .08)) return 1; } pose(h, tras && !o.m ? 'dor' : 'dash', 'dash', 'gb'); if (tras && o.m) { a.vira *= -1; h.ang = w; } h.invul = .42; h.atravessa = 1; toca('esquiva'); J.fx.poeira(h.x, h.y, 8, h.zona.l.poeira); if (o.some) { toca('fumaca', { forca: .6 }); a.alfa = .25; }
    await rel.anima(.26, k => { const q = (k - u) * D; u = k; if (tk !== h.tk) return; move(h, cx * q, cy * q * YV); if (tras && !o.m) a.alt = Math.sin(k * 3.1416) * .45; J.fx.par({ x: h.x, y: h.y - .45, tam: .2, c: C, a: .5, dur: .3 }); if (o.m) for (const v of perto(h, h, .62)) if (!bat.has(v)) { bat.add(v); J.fx.corte(v.x, v.y - v.a.alto * .5, w, h.d.cor, 1.4, { dur: .22, g: 1.4 }); fere(h, v, o.m * m, { ...base(h, o), forte: 1, kb: .4, ang: w }); } }, E.vai);
    h.atravessa = 0; a.alt = 0; a.alfa = 1; if (tk !== h.tk) return 1; if (o.m) pose(h, 'gb2', 'gb'); return sai(h, tk, .1);
  },
  async salto(h, al, tk, o, m) {
    const a = h.a, v = al && !al.morto ? al : maisPerto(h, 5); if (v) { h.ang = angE(h, v); if (Math.abs(Math.cos(h.ang)) > .08) a.vira = Math.cos(h.ang) > 0 ? 1 : -1; } const d = v ? Math.min(3.4, Math.max(0, distE(h, v) - .45)) : 1.1, dx = Math.cos(h.ang) * d, dy = Math.sin(h.ang) * d * YV; let u = 0; pose(h, 'ga'); h.invul = .5; toca('erro_golpe');
    await rel.anima(.34, k => { if (tk !== h.tk) return; const q = k - u; u = k; move(h, dx * q, dy * q); a.alt = Math.sin(k * 3.1416) * 1.15; }, E.lin); if (tk !== h.tk) return 1; a.alt = 0; pose(h, 'gb'); a.estica(1.25, .8, .25); toca(h.d.som); toca('terremoto', { forca: .5 }); J.mundo.treme(.12); J.fx.racha(h.x, h.y, h.d.cor, o.r, 2.4); J.fx.onda(h.x, h.y, h.d.cor, o.r * 1.1, .45); J.fx.poeira(h.x, h.y, 14, h.zona.l.poeira); area(h, h.x, h.y, o.r, o.m * m, { ...base(h, o), forte: 1, kb: .5 }); if (o.eu) cura(h, h.st.hp * o.eu); return sai(h, tk, .2);
  },
  async apoio(h, al, tk, o) {
    if (!o.junto) { pose(h, 'mag', 'ga'); if (await sai(h, tk, o.eu ? .06 : .2)) return 1; } const c = h.d.cor; toca(o.cura || o.levanta ? 'cura' : 'buff'); J.fx.circulo(h.x, h.y, c, o.eu ? .9 : 1.7, .9);
    if (o.levanta) for (const v of J.grupo) if (v.caido) v.levanta(o.levanta);
    for (const v of o.eu ? [h] : vivos(h)) { if (o.cura) cura(v, v.st.hp * o.cura * (1 + h.st.curaP)); if (o.escudo) poeEscudo(v, v.st.hp * o.escudo * (1 + h.st.escudoP), 7); if (o.forca) poeEfeito(v, 'forca', ...o.forca); if (o.protecao) poeEfeito(v, 'protecao', ...o.protecao); if (o.pressa) poeEfeito(v, 'pressa', o.pressa); if (o.furtivo) poeEfeito(v, 'furtivo', o.furtivo); J.fx.coluna(v.x, v.y, c, .7, .8); }
    if (o.provoca) h.provoca = J.t + o.provoca; if (o.furtivo) for (const v of J.inimigos) if (v.alvo === h) v.alvo = null; return sai(h, tk, o.eu ? .12 : .3);
  },
  async rajada(h, al, tk, o, m) {
    h.invul = Math.max(h.invul || 0, .25); const mov = h.mov; for (let i = 0; i < o.n; i++) {
      const v = al && !al.morto && distE(h, al) < 3 ? al : maisPerto(h, 2.4), fim = i === o.n - 1; if (v) { h.ang = angE(h, v); if (Math.abs(Math.cos(h.ang)) > .08) h.a.vira = Math.cos(h.ang) > 0 ? 1 : -1; const d = distE(h, v) - v.r - .55; if (d > 0) move(h, Math.cos(h.ang) * Math.min(d, .7), Math.sin(h.ang) * Math.min(d, .7) * YV); }
      pose(h, fim ? 'gb2' : i % 2 ? 'ga' : 'gb', 'gb'); const x = h.x + Math.cos(h.ang) * .75, y = h.y + Math.sin(h.ang) * .6; J.fx.corte(x, y - h.a.alto * .5, h.ang + sorte(-.5, .5), h.d.cor, fim ? 1.6 : 1.05, { vira: i % 2 ? 1 : -1, dur: .16, g: 1.2 }); toca(h.d.som, { ar: 1, forca: .5, tom: 1.1 + i * .03, pan: pan(h.x) }); h.mov = mov; area(h, x, y, .95, o.m * m * (fim ? 2 : 1), { ...base(h, o), forte: fim, kb: fim ? .5 : .02, ...(fim && o.fim ? { ef: o.fim } : {}) }); if (await sai(h, tk, o.t || .085)) return 1;
    } return sai(h, tk, .1);
  },
  async giro(h, al, tk, o, m) {
    h.ocupado = 'giro'; const a = h.a, t0 = J.t; let ac = 0; toca('turbilhao'); pose(h, 'gb2', 'gb'); J.fx.giro(h.x, h.y - .4, h.d.cor, o.r, o.dur, h); h.invul = Math.max(h.invul || 0, .4);
    while (J.t - t0 < o.dur) { if (await sai(h, tk, .075)) return 1; a.vira *= -1; if ((ac += .075) >= .22) { ac = 0; area(h, h.x, h.y, o.r, o.m * m, { ...base(h, o), kb: -.1 }); toca('golpe_machado', { forca: .4 }); } } h.ocupado = 'hab'; return sai(h, tk, .08);
  },
  async zona(h, al, tk, o, m) {
    if (!o.noAlvo) pose(h, 'mag', 'ga'); const p = o.noAlvo ? alvoP(h, al) : { x: h.x, y: h.y }, c = h.d.cor, C = cor(c), mov = h.mov; J.fx.circulo(p.x, p.y, c, o.r, o.dur); toca(o.cura ? 'cura' : 'fogo', { pan: pan(p.x), forca: .7 });
    areaTempo({ ...p, dur: o.dur, cada: .5, fn: () => { h.mov = mov; area(h, p.x, p.y, o.r, o.m * m, { ...base(h, o), kb: 0, som: 0 }); if (o.cura) for (const v of vivos(h)) if (distE(p, v) < o.r) cura(v, v.st.hp * o.cura * (1 + h.st.curaP), 1); }, quadro: (q, dt) => { J.mundo.luz(p.x, p.y - .4, o.r * 1.5, C, .6); if (Math.random() < dt * 45) { const w = Math.random() * 6.283, s = Math.sqrt(Math.random()) * o.r; J.fx.par({ x: p.x + Math.cos(w) * s, y: p.y + Math.sin(w) * s * YV, vy: -sorte(.5, 1.1), tam: sorte(.05, .12), c: C, a: .8, dur: .6 }); } } }); return sai(h, tk, .16);
  },
  async ergue(h, al, tk, o, m) {
    pose(h, 'ga2', 'ga'); const p = alvoP(h, al, 1.6), c = h.d.cor; J.fx.circulo(p.x, p.y, c, o.r + .2, .6); if (await sai(h, tk, .16)) return 1; pose(h, 'gb'); toca('explosao', { forca: .45, pan: pan(p.x) }); J.fx.coluna(p.x, p.y, c, o.r * 1.1, .8); J.fx.faiscas(p.x, p.y - .2, c, 18, 1.4, { ang: -1.57, ab: .5 }); for (const v of perto(h, p, o.r)) { fere(h, v, o.m * m, { ...base(h, o), forte: 1, kb: .06 }); if (!v.morto && !v.noAr) lanca(v, 1); } return sai(h, tk, .2);
  },
  async pisca(h, al, tk, o, m) {
    const ja = [], a = h.a; for (let i = 0; i < o.n; i++) { const L = perto(h, h, 4.8); if (!L.length) break; const v = L.find(q => !ja.includes(q)) || escolhe(L); ja.push(v); if (ja.length >= L.length) ja.length = 0; h.invul = .4; J.fx.fumo(h.x, h.y - .4, '#5a1a28', { n: 3, tam: .55, dur: .4 }); const w = Math.random() * 6.283, x = v.x + Math.cos(w) * (v.r + .55), y = v.y + Math.sin(w) * (v.r + .4) * YV; if (h.zona.livre(x, y)) h.poeXY(x, y); h.ang = angE(h, v); a.vira = v.x > h.x ? 1 : -1; pose(h, i % 2 ? 'gb2' : 'gb', 'gb'); J.fx.corte(v.x, v.y - v.a.alto * .5, h.ang + sorte(-.6, .6), h.d.cor, 1.6, { vira: i % 2 ? 1 : -1, g: 1.5 }); toca('golpe_adaga', { tom: 1 + i * .05 }); fere(h, v, o.m * m * (i === o.n - 1 ? 1.8 : 1), { ...base(h, o), forte: 1, kb: .05 }); if (await sai(h, tk, .12)) return 1; } return 0;
  },
};
export async function toca_(h, L, al, tk, m, sup) { for (const [n, o] of L) if (await PECA[n](h, al, tk, sup ? { ...o, sup: 1 } : o, m)) return 1; return 0; }
