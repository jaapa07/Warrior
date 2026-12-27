// Golpes especiais por direção: ↓↓ cai em cima, ↑↑ joga no ar, →→ atravessa. Com três toques, a versão forte.
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, sorte, lim } from './tempo.js';
import { move, fere, area, areaTempo, atira, maisPerto, distE, angE, poeEfeito, poeEscudo, cura, YV, alvosDe, lanca, derruba } from './combate.js';
import { movimento } from './ritmo.js';
import { temGolpe, CUSTO_FORTE } from './dados/golpes.js';
import { golpesDe, kitDe } from './dados/kits.js';
import { toca_ } from './kits.js';

const RECARGA = { b: 3.4, c: 3.2, l: 2.8 };
export const lado = d => d === 'b' || d === 'c' ? d : 'l';
const sai = async (h, tk, s) => { await rel.espera(s); return tk !== h.tk; };
const perto = (h, p, r) => alvosDe(h).filter(v => distE(p, v) - v.r < r);
const pose = (h, ...L) => { const a = h.a; a.pose = L.find(n => a.tem(n)) || null; };
const magia = h => h.d.conv ? { mag: 1, elem: h.elem } : h.id === 'orc' ? { mag: 1, elem: 'espirito' } : {};
export const podeGolpe = (h, d) => { const k = lado(d); return temGolpe(J.S, h.s, k) && !(h.cdC?.[k] > 0) && !h.carga && !h.caido && !h.parado && !J.trava && (!h.ocupado || h.ocupado === 'golpe'); };
export const temForte = h => temGolpe(J.S, h.s, 'forte') && h.sup >= CUSTO_FORTE;

export async function golpeEspecial(h, d, n = 2) {
  if (!podeGolpe(h, d)) return false; const k = lado(d), q = golpesDe(h.id, h.s)[k], K = kitDe(h.id, h.s), F = n > 2 && temForte(h) ? 1 : 0, tk = ++h.tk, a = h.a; if (F) h.sup -= CUSTO_FORTE; h.ocupado = 'hab'; h.fila = 0; h.ultGolpe = -9; h.cad = 0; h.cert = 0; movimento(h, k); h.cdC ??= {}; h.cdC[k] = RECARGA[k] * (F ? 1.25 : 1);
  const L = alvosDe(h), voando = k === 'b' ? L.filter(v => v.noAr && distE(h, v) < 4.2) : []; let al = null;
  if (k === 'l') { const w = d === 'd' ? 0 : Math.PI, e = J.entrada, m = h === J.heroi && Math.hypot(e.x, e.y) > .3 ? Math.atan2(e.y / YV, e.x) : d === 'livre' ? h.ang : w; let md = 9; for (const v of L) { const s = distE(h, v), g = Math.abs(((angE(h, v) - m + 9.4248) % 6.2832) - 3.1416); if (s < q.d + 1.2 && g < .75 && s + g * 1.5 < md) { md = s + g * 1.5; al = v; } } h.ang = al ? angE(h, al) : m; } else { al = maisPerto(h, q.longe || 3.4, voando.length ? voando : undefined, v => !v.escondido); if (al) h.ang = angE(h, al); }
  a.golpe = k === 'c' ? -1 : 1; if (al) h.alvo = al; if (Math.abs(Math.cos(h.ang)) > .08) a.vira = Math.cos(h.ang) > 0 ? 1 : -1; a.dir = 'lado'; J.ui?.golpe?.(h, q.nome, F, q.cor, k); if (F) { J.fx.circulo(h.x, h.y, q.cor, 1.1, .7); J.fx.sobe(h.x, h.y, q.cor, 18, .5); toca('buff', { forca: .5 }); }
  try { if (K) { const x = 1 + (F && !q.F ? .5 : 0); if (q.f) { if (await toca_(h, q.f, al, tk, x)) return true; } else { await PADRAO[k](h, q, al, tk, F && 1); } if (F && q.F && tk === h.tk) await toca_(h, q.F, al, tk, 1); } else await (PROPRIO[h.id]?.[k] || PADRAO[k])(h, q, al, tk, F); } catch (e) { console.error('golpe', h.id, k, e); } if (tk === h.tk) { h.ocupado = null; a.pose = null; a.alt = 0; a.rot = 0; a.incl = 0; } h.alfaC = 1; if (h === J.heroi) J.missoes?.usou?.('golpe', k); return true;
}

// ---- peças comuns
async function salta(h, tk, x1, y1, alto = 1.3, dur = .34) { const a = h.a, x0 = h.x, y0 = h.y; let u = 0; pose(h, 'sobe', 'ga'); h.invul = dur + .15; toca('erro_golpe', { forca: .6 }); J.fx.poeira(h.x, h.y, 7); await rel.anima(dur, k => { if (tk !== h.tk) return; const q = k - u; u = k; move(h, (x1 - x0) * q, (y1 - y0) * q); a.alt = Math.sin(k * 3.1416) * alto; if (k > .52) pose(h, 'queda', 'gb', 'ga'); a.incl = k > .52 ? .3 : -.18; }, E.lin); a.alt = 0; a.incl = 0; return tk !== h.tk; }
function impacto(h, q, x, y, r, F) { h.a.estica(1.28, .76, .28); toca(h.d.som, { ar: 1, pan: pan(x) }); toca('terremoto', { forca: F ? .8 : .45 }); J.mundo.treme(F ? .14 : .09); J.fx.racha(x, y, q.cor, r * 1.05, F ? 3 : 2.2); J.fx.onda(x, y, q.cor, r * 1.15, .45); J.fx.poeira(x, y, 16, h.zona.l.poeira); J.fx.faiscas(x, y - .1, q.cor, F ? 34 : 22, 1.6); J.mundo.luz(x, y - .4, r * 1.8, [1, .8, .5], .8); }
// quem já estava no ar é cravado no chão com mais força
function esmaga(h, x, y, r, m, o) { let n = 0; for (const v of alvosDe(h)) { if (distE({ x, y }, v) - v.r * .8 > r) continue; const ar = v.noAr; if (ar) derruba(v); if (fere(h, v, m * (ar ? 1.45 : 1), { ang: angE({ x, y }, v), ...o, forte: 1 })) n++; if (ar && !v.morto) J.fx.onda(v.x, v.y, '#ffffff', 1.1, .35); } return n; }
function ergue(h, q, L, m, o = {}, alto = 1) { for (const v of L) { fere(h, v, m, { kb: .08, forte: 1, ...magia(h), ...o }); if (!v.morto) lanca(v, alto); } }
const corteAlto = (h, q, x, y, t = 1.5) => J.fx.corte(x, y - h.a.alto * .55, -Math.PI / 2 + h.a.vira * .35, q.cor, t, { vira: h.a.vira, dur: .26, g: 1.6 });
// corre em linha e acerta cada um uma vez
async function rasga(h, q, tk, D, m, o = {}, quadro) {
  const cx = Math.cos(h.ang), cy = Math.sin(h.ang), a = h.a, bat = new Set(); let u = 0; pose(h, 'ga'); if (await sai(h, tk, .07)) return 1; pose(h, 'rasgo', 'dash', 'gb', 'ga'); h.invul = .4; h.atravessa = 1; toca('erro_golpe', { tom: .8 }); toca(h.d.som, { ar: 1, pan: pan(h.x), atraso: .05 }); J.fx.poeira(h.x, h.y, 8, h.zona.l.poeira);
  await rel.anima(.22, k => { if (tk !== h.tk) return; const p = (k - u) * D; u = k; move(h, cx * p, cy * p * YV); J.fx.par({ x: h.x, y: h.y - .45, tam: .2, c: [1, .92, .75], a: .45, dur: .26 }); quadro?.(k); for (const v of perto(h, h, .62)) if (!bat.has(v)) { bat.add(v); J.fx.corte(v.x, v.y - v.a.alto * .5, h.ang + sorte(-.3, .3), q.cor, 1.5, { vira: bat.size % 2 ? 1 : -1, g: 1.5, dur: .24 }); fere(h, v, m, { forte: 1, kb: .25, ang: h.ang, ...magia(h), ...o }); } }, E.vai);
  h.atravessa = 0; if (tk !== h.tk) return 1; pose(h, 'gb', 'ga'); a.estica(1.16, .9, .2); return 0;
}

const mais = h => kitDe(h.id, h.s) ? null : MAIS[h.id];
const PADRAO = {
  async b(h, q, al, tk, F) {
    const d = al ? Math.min(3, Math.max(0, distE(h, al) - .3)) : .55, r = q.r * (F ? 1.35 : 1); if (await salta(h, tk, h.x + Math.cos(h.ang) * d, h.y + Math.sin(h.ang) * d * YV)) return;
    impacto(h, q, h.x, h.y, r, F); esmaga(h, h.x, h.y, r, q.m * (F ? 1.7 : 1), { kb: .55, ef: q.ef }); mais(h)?.b?.(h, q, F, r); await sai(h, tk, .24);
  },
  async c(h, q, al, tk, F) {
    if (al) { const d = Math.max(0, distE(h, al) - al.r - .5); if (d > .05) { let u = 0, D = Math.min(1.5, d); await rel.anima(.1, k => { const p = (k - u) * D; u = k; if (tk === h.tk) move(h, Math.cos(h.ang) * p, Math.sin(h.ang) * p * YV); }, E.lin); } } pose(h, 'ga'); h.a.estica(1.1, .86, .12); if (await sai(h, tk, .1)) return; pose(h, 'sobe', 'gb', 'ga'); h.invul = .25;
    const c = { x: h.x + Math.cos(h.ang) * .55, y: h.y + Math.sin(h.ang) * .45 }, r = q.r * (F ? 1.25 : 1); toca(h.d.som, { ar: 1, pan: pan(h.x), tom: 1.2 }); corteAlto(h, q, c.x, c.y, F ? 2.2 : 1.7); J.fx.faiscas(c.x, c.y - .3, q.cor, 18, 1.4, { ang: -1.57, ab: .5 }); ergue(h, q, perto(h, c, r), q.m * (F ? 1.6 : 1), {}, F ? 1.2 : 1); mais(h)?.c?.(h, q, F, c); let u = 0; await rel.anima(.3, k => { u = k; if (tk === h.tk) h.a.alt = Math.sin(k * 3.1416) * .55; }, E.lin); h.a.alt = 0; await sai(h, tk, .05);
  },
  async l(h, q, al, tk, F) { const D = q.d * (F ? 1.35 : 1); if (await rasga(h, q, tk, D, q.m * (F ? 1.55 : 1), h.id === 'anao' ? { kb: 1.7, ef: F ? ['atordoar', 1.2] : undefined } : h.id === 'gelo' ? { elem: 'gelo', ef: ['lento', 2.4] } : q.ef && kitDe(h.id, h.s) ? { ef: q.ef } : {}, mais(h)?.lq?.(h, q, F))) return; mais(h)?.l?.(h, q, F); await sai(h, tk, .16); },
};

// ---- o que cada um acrescenta ao golpe comum
const MAIS = {
  guerreiro: {
    b(h, q, F, r) { if (!F) return; const p = { x: h.x, y: h.y }; toca('fogo'); J.fx.circulo(p.x, p.y, '#ff9a3c', r, 1); areaTempo({ ...p, dur: 2.6, cada: .5, fn: () => area(h, p.x, p.y, r, .32, { elem: 'fogo', kb: 0, som: 0, ef: ['queimar', 2, .1] }), quadro: (o, dt) => { J.mundo.luz(p.x, p.y - .3, r * 2, [1.2, .6, .2], .6); if (Math.random() < dt * 60) { const w = Math.random() * 6.28, s = r * sorte(.55, 1); J.fx.par({ x: p.x + Math.cos(w) * s, y: p.y + Math.sin(w) * s * YV, vy: -sorte(.5, 1.2), tam: sorte(.06, .14), c: [1, sorte(.4, .7), .15], dur: .6 }); } } }); },
    c(h, q, F, c) { if (!F) return; J.fx.coluna(c.x, c.y, '#ffe9a8', 1.6, .9); J.mundo.luz(c.x, c.y - .8, 4, [1.2, 1, .6], 1); area(h, c.x, c.y, 1.7, .9, { elem: 'fogo', forte: 1, kb: .2 }); cura(h, h.st.hp * .1); },
    l(h, q, F) { if (!F) return; poeEscudo(h, h.st.hp * .14 * (1 + h.st.escudoP), 6); J.fx.onda(h.x, h.y, '#ffc04a', 1.2, .4); },
  },
  barbara: {
    b(h, q, F) { const L = F ? [0, 1.05, -1.05] : [0]; for (const g of L) { const w = h.ang + g, bat = new Set(); (async () => { const x0 = h.x, y0 = h.y; for (let i = 1; i <= 4; i++) { await rel.espera(.06); const x = x0 + Math.cos(w) * (.5 + i * .62), y = y0 + Math.sin(w) * (.5 + i * .62) * YV; J.fx.poeira(x, y, 7, h.zona.l.poeira); J.fx.racha(x, y, q.cor, .62, 1.7); J.fx.impacto(x, y - .1, q.cor, .9, .24); for (const v of perto(h, { x, y }, .5)) if (!bat.has(v)) { bat.add(v); fere(h, v, q.m * .5, { kb: .3, ang: w }); } } })(); } },
    c(h, q, F) { if (F) rel.espera(.2).then(() => { if (h.caido) return; J.fx.giro(h.x, h.y - .5, q.cor, 1.5, .35, h); toca('golpe_machado'); for (const v of perto(h, h, 2)) fere(h, v, q.m * .8, { ef: ['sangrar', 4, .16], kb: .1 }); }); },
  },
  elfo: { c(h, q, F) { poeEfeito(h, 'furtivo', F ? 2.4 : 1.1); J.fx.fumo(h.x, h.y - .3, '#6a5a8a', { n: 5, tam: .8, dur: .9 }); if (F) { toca('flecha'); for (let i = 0; i < 8; i++) atira(h, 'faca', i * .785 + .2, .55, { elem: 'sombra', atravessa: 1, vida: .55, r: .2, ef: ['sangrar', 3, .14] }); } } },
  anao: {
    b(h, q, F) { let o = h, de = { x: h.x, y: h.y - .2 }; const ja = new Set(perto(h, h, q.r)); for (let i = 0, N = F ? 5 : 2; i < N; i++) { let v = null, md = F ? 4 : 3; for (const p of alvosDe(h)) if (!ja.has(p) && distE(o, p) < md) { md = distE(o, p); v = p; } if (!v) break; ja.add(v); const p = { x: v.x, y: v.y - v.a.voa - v.a.alto * .5 }; J.fx.raio(de.x, de.y, p.x, p.y, '#43d9ff', .3, .5); fere(h, v, q.m * .5, { mag: 1, elem: 'raio', kb: 0, ef: F ? ['atordoar', 1.3] : undefined }); de = p; o = v; } toca('raio', { forca: .6 }); },
    c(h, q, F, c) { toca('vapor'); J.fx.fumo(c.x, c.y - .4, '#e8eef2', { n: F ? 14 : 8, tam: .8, dur: 1, sobe: 1.1 }); if (F) area(h, c.x, c.y, 2, .7, { elem: 'fogo', ef: ['queimar', 3, .16], kb: .1 }); },
    lq: (h, q) => () => J.fx.fumo(h.x - Math.cos(h.ang) * .3, h.y - .4, '#dfe6ea', { n: 1, tam: .55, dur: .6 }),
  },
  gelo: {
    b(h, q, F, r) { toca('gelo'); for (let i = 0, n = F ? 11 : 7; i < n; i++) { const w = i / n * 6.283 + .3, s = r * .78; J.fx.figura('i_cristais', h.x + Math.cos(w) * s, h.y + Math.sin(w) * s * YV - .3, .85, .8, { vira: i % 2 ? 1 : -1, cresce: .8 }); } if (F) for (const v of perto(h, h, r)) poeEfeito(v, 'congelar', 1.6); },
    c(h, q, F, c) { toca('gelo'); for (const g of F ? [0, .9, -.9] : [0]) { const x = h.x + Math.cos(h.ang + g) * .95, y = h.y + Math.sin(h.ang + g) * .95 * YV; J.fx.figura('i_cristais', x, y - .55, 1.5, .8, { cresce: .9, vira: g < 0 ? -1 : 1 }); J.fx.faiscas(x, y, '#bfeaff', 10, 1, { tp: 7 }); if (g) ergue(h, q, perto(h, { x, y }, .6).filter(v => !v.noAr), q.m * .7, { elem: 'gelo' }); } },
    lq: (h, q, F) => { const P = []; let ult = 0; return k => { J.fx.faiscas(h.x - Math.cos(h.ang) * .2, h.y - .05, '#a8e4ff', 3, .7, { tp: 7, tam: .032, sobe: 1, esp: .3, dur: .45 }); if (F && k - ult > .16) { ult = k; P.push({ x: h.x, y: h.y }); const p = P[P.length - 1]; areaTempo({ ...p, dur: 3, cada: .4, fn: () => { for (const v of perto(h, p, .7)) poeEfeito(v, 'lento', 1); }, quadro: () => J.mundo.luz(p.x, p.y, 1, [.4, .8, 1.1], .3) }); } }; },
    l(h, q, F) { if (F) poeEscudo(h, h.st.hp * .16 * (1 + h.st.escudoP), 6); },
  },
};

// ---- quem faz diferente
const PROPRIO = {
  barbara: {
    async c(h, q, al, tk, F) { const L = perto(h, h, 2.6); J.fx.giro(h.x, h.y - .4, q.cor, 1.6, .3, h); toca('golpe_machado', { forca: .6 }); for (const v of L) if (!v.chefe && !v.fixo) { const w = angE(v, h), f = Math.min(7, distE(h, v) * 4); v.kx += Math.cos(w) * f; v.ky += Math.sin(w) * f * YV; } await PADRAO.c(h, q, null, tk, F); },
    async l(h, q, al, tk, F) {
      pose(h, 'ga'); if (await sai(h, tk, .12)) return; pose(h, 'rasgo', 'gb', 'ga'); toca('golpe_machado', { pan: pan(h.x) }); for (const g of F ? [.22, -.22] : [0]) { const w = h.ang + g, p = { x: h.x, y: h.y }, dur = 1, D = q.d, x0 = h.x, y0 = h.y; let ac = 0; const bat = [new Set(), new Set()]; J.fx.giro(p.x, p.y - .4, q.cor, .62, dur, p); J.fx.giro(p.x, p.y - .4, '#fff0dc', .38, dur, p); areaTempo({ x: x0, y: y0, dur, cada: 9, fn() {}, quadro: (o, dt) => { const k = Math.min(1, o.t / dur), i = k > .5 ? 1 : 0, s = Math.sin(k * 3.1416) * D, b = i ? 1 - (k - .5) * 2 : 1; p.x = (i ? h.x + (x0 - h.x) * b : x0) + Math.cos(w) * s; p.y = (i ? h.y + (y0 - h.y) * b : y0) + Math.sin(w) * s * YV; if ((ac += dt) > .09) { ac = 0; J.fx.faiscas(p.x, p.y - .4, q.cor, 3, .5); toca('erro_golpe', { forca: .18, tom: 1.3 }); } for (const v of perto(h, p, .55)) if (!bat[i].has(v)) { bat[i].add(v); fere(h, v, q.m * (F ? 1.15 : 1), { forte: i, kb: i ? -.2 : .2, ang: w }); } } }); } await sai(h, tk, .26);
    },
  },
  elfo: {
    async b(h, q, al, tk, F) {
      let L = perto(h, h, 4.6).sort((a, b) => (b.noAr ? 9 : 0) - (a.noAr ? 9 : 0) + distE(h, a) - distE(h, b)); if (!L.length) return PADRAO.b(h, q, null, tk, F); L = L.slice(0, F ? 3 : 1); const a = h.a; h.invul = .35 * L.length + .5;
      for (const v of L) { if (v.morto) continue; J.fx.fumo(h.x, h.y - .4, '#5a3a8a', { n: 4, tam: .7, dur: .5 }); toca('fumaca', { forca: .5 }); a.alfa = 0; if (await sai(h, tk, .1)) { a.alfa = 1; return; } const s = h.x < v.x ? -1 : 1, x = v.x + s * (v.r + .3), y = v.y + .05; if (h.zona.livre(x, y)) h.poeXY(x, y); a.vira = -s; a.alfa = 1; pose(h, 'queda', 'gb', 'ga'); a.incl = .35; await rel.anima(.15, k => { if (tk === h.tk) a.alt = 1.9 * (1 - k); }, E.vai); a.alt = 0; a.incl = 0; if (tk !== h.tk) return; impacto(h, q, v.x, v.y, q.r, 0); J.fx.corte(v.x, v.y - v.a.alto * .5, 1.57, q.cor, 2, { g: 2, dur: .28 }); esmaga(h, v.x, v.y, q.r, q.m * (F ? .64 : 1), { elem: 'sombra', certo: 1, kb: .2 }); if (await sai(h, tk, .12)) return; } await sai(h, tk, .1);
    },
    async l(h, q, al, tk, F) {
      const L = al ? [al, ...perto(h, al, 3).filter(v => v !== al)].slice(0, F ? 3 : 1) : []; if (!L.length) return void await rasga(h, q, tk, 2.4, q.m, { elem: 'sombra' }); const a = h.a; h.invul = .5 + L.length * .15; pose(h, 'ga'); if (await sai(h, tk, .06)) return;
      for (const v of L) { if (v.morto) continue; const w = angE(h, v), x0 = h.x, y0 = h.y, x = v.x + Math.cos(w) * (v.r + .55), y = v.y + Math.sin(w) * (v.r + .55) * YV; J.fx.fumo(x0, y0 - .4, '#5a3a8a', { n: 3, tam: .6, dur: .45 }); if (h.zona.livre(x, y)) h.poeXY(x, y); a.vira = v.x > h.x ? 1 : -1; h.ang = angE(h, v); pose(h, 'rasgo', 'gb', 'ga'); J.fx.corte((x0 + x) / 2, (y0 + y) / 2 - .5, w, q.cor, 2.4, { g: 1.8, dur: .3 }); toca('golpe_adaga'); fere(h, v, q.m, { elem: 'sombra', forte: 1, ang: w, kb: .1, ef: ['sangrar', 4, .18] }); if (await sai(h, tk, .12)) return; } await sai(h, tk, .1);
    },
  },
  orc: {
    async b(h, q, al, tk, F) {
      const p = al ? { x: al.x, y: al.y } : { x: h.x + Math.cos(h.ang) * 1.8, y: h.y + Math.sin(h.ang) * 1.8 * YV }, r = q.r * (F ? 1.5 : 1); pose(h, 'mag', 'ga'); J.fx.circulo(p.x, p.y, q.cor, r, .8); if (await sai(h, tk, .16)) return; pose(h, 'queda', 'ga', 'mag'); h.a.estica(1.15, .85, .2); toca('terremoto', { forca: .5 }); toca('espirito', { pan: pan(p.x) }); J.mundo.treme(.07); for (let i = 0, n = F ? 9 : 6; i < n; i++) { const w = i / n * 6.283, s = r * (i % 2 ? .75 : .35); J.fx.coluna(p.x + Math.cos(w) * s, p.y + Math.sin(w) * s * YV, i % 2 ? '#3fae7a' : q.cor, .42, .7); } J.fx.poeira(p.x, p.y, 14, h.zona.l.poeira); esmaga(h, p.x, p.y, r, q.m * (F ? 1.5 : 1), { mag: 1, elem: 'espirito', kb: 0, ef: q.ef }); for (const v of perto(h, p, r)) poeEfeito(v, 'lento', 3); if (F) for (const v of vivos(h)) cura(v, v.st.hp * .09 * (1 + h.st.curaP)); await sai(h, tk, .24);
    },
    async c(h, q, al, tk, F) { const p = al ? { x: al.x, y: al.y } : { x: h.x + Math.cos(h.ang) * 1.5, y: h.y + Math.sin(h.ang) * 1.5 * YV }; pose(h, 'mag', 'ga'); J.fx.circulo(p.x, p.y, q.cor, F ? 1.8 : 1, .7); if (await sai(h, tk, .15)) return; toca('espirito', { pan: pan(p.x), tom: 1.2 }); J.fx.coluna(p.x, p.y, q.cor, F ? 1.8 : 1.1, .9); J.mundo.luz(p.x, p.y - .8, 3, [.3, 1, .6], .8); ergue(h, q, perto(h, p, q.r * (F ? 2 : 1)), q.m * (F ? 1.35 : 1), {}, 1.15); await sai(h, tk, .22); },
    async l(h, q, al, tk, F) { pose(h, 'mag', 'ga'); toca('uivo', { pan: pan(h.x), forca: .7 }); J.fx.circulo(h.x, h.y, q.cor, .7, .5); if (await sai(h, tk, .14)) return; for (const g of F ? [-.4, 0, .4] : [0]) J.lobo(h, h.ang + g, q.m * (F ? .8 : 1), g ? .08 : 0); await sai(h, tk, .2); },
  },
};
