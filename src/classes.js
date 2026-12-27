// O poder que cada caminho de classe acrescenta.
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, sorte, escolhe } from './tempo.js';
import { Ator } from './ator.js';
import { move, fere, area, areaTempo, atira, maisPerto, distE, angE, poeEfeito, poeEscudo, cura, YV, alvosDe } from './combate.js';
import { PODER_C, classeDe, mestre } from './dados/classes.js';

const sai = async (h, tk, s) => { await rel.espera(s); return tk !== h.tk; };
const M = (h, id) => PODER_C[id] * (1 + (h.st['h_' + id] || 0)) * (mestre(h.s) ? 1.4 : 1);
const perto = (h, p, r) => alvosDe(h).filter(v => distE(p, v) - v.r < r);
const mag = h => { h.a.pose = h.a.tem('mag') ? 'mag' : 'ga'; };
const some = at => rel.anima(.3, k => { at.alfa = 1 - k; }).then(() => { const i = J.extras.indexOf(at); if (i >= 0) J.extras.splice(i, 1); });
export const recargaC = h => { const c = classeDe(h.id, h.s); return c ? c.p.cd * (mestre(h.s) ? .8 : 1) : 0; };

export const PODERES = {
  async alvorecer(h, al, tk) {
    mag(h); toca('buff'); if (await sai(h, tk, .3)) return; const p = { x: h.x, y: h.y }, r = 2.3; J.fx.circulo(p.x, p.y, '#ffe9a0', r, 5); J.fx.coluna(p.x, p.y, '#ffe9a0', 1.8, 1.2); toca('cura'); for (const v of vivos(h)) cura(v, v.st.hp * .14 * (1 + h.st.curaP) * M(h, 'alvorecer') / .75);
    areaTempo({ ...p, dur: 5, cada: .5, fn: () => { area(h, p.x, p.y, r, M(h, 'alvorecer'), { mag: 1, elem: 'fogo', kb: 0, som: 0 }); for (const v of vivos(h)) if (distE(p, v) < r) cura(v, v.st.hp * .012 * (1 + h.st.curaP), 1); }, quadro: () => { J.mundo.luz(p.x, p.y - .4, 3.4, [1.2, 1.05, .6], .8); if (Math.random() < .5) J.fx.sobe(p.x + sorte(-r, r) * .8, p.y + sorte(-r, r) * .6, '#ffe9a0', 1, .1); } }); await sai(h, tk, .2);
  },
  async salto_leao(h, al, tk) {
    const a = h.a, d = al ? Math.min(3.8, Math.max(0, distE(h, al) - .4)) : 1.8, x0 = h.x, y0 = h.y; let u = 0; a.pose = 'ga'; h.invul = .6; if (await sai(h, tk, .08)) return; toca('rugido', { forca: .7 }); await rel.anima(.36, k => { if (tk !== h.tk) return; const q = k - u; u = k; move(h, Math.cos(h.ang) * d * q, Math.sin(h.ang) * d * q * YV); a.alt = Math.sin(k * 3.1416) * 1.5; J.fx.faiscas(h.x, h.y - a.alt - .5, '#ffb04a', 2, .6); }, E.lin); if (tk !== h.tk) return;
    a.alt = 0; a.pose = 'gb'; a.estica(1.28, .76, .3); toca('golpe_espada'); toca('terremoto', { forca: .7 }); J.mundo.treme(.15); J.fx.figura('fx_investida', h.x, h.y - .9, 2.6, .7, { vira: a.vira * -1, alfa: .8, add: .7, cresce: .5 }); J.fx.racha(h.x, h.y, '#ff9a3c', 1.9, 3); J.fx.onda(h.x, h.y, '#ffb04a', 2.2, .5); area(h, h.x, h.y, 1.9, M(h, 'salto_leao'), { forte: 1, kb: .5, ef: ['atordoar', 1.3] }); poeEfeito(h, 'forca', 6, .25); await sai(h, tk, .25);
  },
  async machado_voa(h, al, tk) {
    h.a.pose = 'ga'; if (await sai(h, tk, .14)) return; h.a.pose = 'gb'; toca('golpe_machado', { ar: 1 }); const p = { x: h.x, y: h.y }, cx = Math.cos(h.ang), cy = Math.sin(h.ang) * YV, m = M(h, 'machado_voa'); let bat = new Set(), volta = 0; const mov = h.mov;
    rel.anima(.95, k => { const s = Math.sin(k * 3.1416) * 4.4; if (k > .5 && !volta) { volta = 1; bat = new Set(); toca('turbilhao', { forca: .4 }); } p.x = (volta ? h.x : p.x0 ??= h.x) + cx * s; p.y = (volta ? h.y : p.y0 ??= h.y) + cy * s; J.fx.giro(p.x, p.y - .5, '#ff5a3a', .75, .07); J.fx.par({ x: p.x, y: p.y - .5, tam: .16, c: [1, .4, .25], a: .5, dur: .3 }); for (const v of perto(h, p, .6)) if (!bat.has(v)) { bat.add(v); h.mov = mov; fere(h, v, m, { forte: 1, kb: .15, ef: ['sangrar', 4, .2] }); } }, E.lin); await sai(h, tk, .3);
  },
  async estandarte(h, al, tk) {
    h.a.pose = 'gb'; toca('trompa'); if (await sai(h, tk, .2)) return; const p = { x: h.x + .35, y: h.y - .1 }, r = 2.8; toca('golpe_martelo'); J.fx.poeira(p.x, p.y, 10); J.fx.circulo(p.x, p.y, '#ffb060', r, 8);
    const at = new Ator('vila', { anim: 'parado', tam: .8 }); at.x = p.x; at.y = p.y; at.zona = h.zona; at.pose = 'bandeira'; J.extras.push(at); areaTempo({ ...p, dur: 8, cada: .5, fn: () => { for (const v of vivos(h)) if (distE(p, v) < r) { poeEfeito(v, 'forca', .8, .25); cura(v, v.st.hp * .012 * M(h, 'estandarte'), 1); } }, quadro: () => J.mundo.luz(p.x, p.y - .8, 2.6, [1.1, .7, .35], .55), fim: () => some(at) }); await sai(h, tk, .2);
  },
  async marca_lua(h, al, tk) {
    if (!al) { h.cdK = 1; return; } const a = h.a, m = M(h, 'marca_lua'); h.invul = 1.3; poeEfeito(al, 'exposto', 6); J.fx.circulo(al.x, al.y, '#e6dcff', 1.2, 1.4); J.fx.numero(['Marcado'], al.x, al.y - al.a.alto * 1.1, '#e6dcff', .8); toca('sombra');
    for (let i = 0; i < 4 && !al.morto; i++) { const w = i * 1.57 + .6, x = al.x + Math.cos(w) * (al.r + .6), y = al.y + Math.sin(w) * (al.r + .5) * YV; if (h.zona.livre(x, y)) { J.fx.fumo(h.x, h.y - .4, '#5a3a8a', { n: 2, tam: .5, dur: .4 }); h.poeXY(x, y); } h.ang = angE(h, al); a.vira = Math.cos(h.ang) > 0 ? 1 : -1; a.pose = i % 2 ? 'gb' : 'dash'; J.fx.corte(al.x, al.y - al.a.alto * .5, w, '#f0e8ff', 1.9, { vira: i % 2 ? 1 : -1, g: 1.6, dur: .26 }); fere(h, al, m, { forte: 1, certo: 1, kb: .05, elem: 'sombra' }); if (await sai(h, tk, .13)) return; } await sai(h, tk, .1);
  },
  async clones(h, al, tk) {
    mag(h); toca('fumaca'); J.fx.fumo(h.x, h.y - .3, '#5a3a8a', { n: 9, tam: 1, dur: 1, espalha: 1 }); if (await sai(h, tk, .2)) return; const m = M(h, 'clones');
    for (const l of [-1, 1]) { const at = new Ator(h.a.arte, { cor: '#8a5cff', anim: 'heroi' }); at.x = h.x + l * .7; at.y = h.y; at.zona = h.zona; at.alfa = .62; at.claro = .4; at.contorno = .7; at.contC = [.55, .36, 1]; J.extras.push(at); let bate = .3 + (l > 0 ? .25 : 0), g = 0;
      areaTempo({ x: h.x, y: h.y, dur: 7, cada: 1e9, fn: () => {}, quadro: (o, dt) => { at.quadro(dt); const v = maisPerto(at, 5, alvosDe(h)); bate -= dt; if (g > 0 && (g -= dt) <= 0) at.pose = null; let vv = 0; const q = v || { x: h.x + l * .8, y: h.y, r: 0 }, d = distE(at, q) - q.r, w = angE(at, q); if (d > (v ? .6 : .2)) { vv = 3; at.x += Math.cos(w) * 3 * dt; at.y += Math.sin(w) * 3 * dt * YV; at.olha(Math.cos(w), 0); } else if (v && bate <= 0) { bate = .5; g = .2; at.dir = 'lado'; at.vira = Math.cos(w) > 0 ? 1 : -1; at.pose = 'gb'; J.fx.corte(v.x, v.y - v.a.alto * .5, w, '#8a5cff', 1.1, { vira: l, dur: .18 }); fere(h, v, m, { elem: 'sombra', kb: .05 }); } at.passoAnim(dt, vv); }, fim: () => { J.fx.fumo(at.x, at.y - .4, '#5a3a8a', { n: 4, tam: .7, dur: .7 }); some(at); } }); }
    await sai(h, tk, .15);
  },
  async floresta_viva(h, al, tk) {
    mag(h); toca('folhas'); J.fx.circulo(h.x, h.y, '#9dff7a', 1.6, 1); if (await sai(h, tk, .35)) return; toca('terremoto', { forca: .6 }); J.mundo.treme(.08); const L = perto(h, h, 3.4), m = M(h, 'floresta_viva'); for (let i = 0; i < 10; i++) { const w = i * .628, x = h.x + Math.cos(w) * 2.3, y = h.y + Math.sin(w) * 2.3 * YV; J.fx.impacto(x, y - .2, '#7be05a', .9, .35); J.fx.faiscas(x, y, '#9dff7a', 6, .8, { tp: 2, ad: 0 }); }
    for (const v of L) { J.fx.racha(v.x, v.y, '#7be05a', .7, 1.6); fere(h, v, m, { mag: 1, elem: 'espirito', forte: 1, kb: 0, ef: ['atordoar', v.chefe ? .7 : 1.8] }); poeEfeito(v, 'lento', 4); } for (const v of vivos(h)) { cura(v, v.st.hp * .16 * (1 + h.st.curaP)); J.fx.coluna(v.x, v.y, '#9dff7a', .7, .8); } toca('cura'); await sai(h, tk, .2);
  },
  async ceu_partido(h, al, tk) {
    mag(h); toca('vento', { forca: .6 }); J.fx.circulo(h.x, h.y, '#7ae8ff', 1.8, 1.2); if (await sai(h, tk, .3)) return; const m = M(h, 'ceu_partido'), mov = h.mov; J.mundo.filtro = [.8, .88, 1.08]; rel.espera(1.1).then(() => { J.mundo.filtro = [1, 1, 1]; });
    for (let i = 0; i < 7; i++) rel.espera(i * .13).then(() => { const L = perto(h, h, 5); if (!L.length) return; const v = escolhe(L); J.fx.raio(v.x + sorte(-.5, .5), v.y - 4.5, v.x, v.y - .1, '#9ff0ff', .3, .8); J.fx.impacto(v.x, v.y - .2, '#9ff0ff', 1.1, .3); J.fx.onda(v.x, v.y, '#9ff0ff', .9, .3); toca('raio', { pan: pan(v.x), forca: .5 }); h.mov = mov; area(h, v.x, v.y, .8, m, { mag: 1, elem: 'raio', forte: 1, kb: .1 }); }); await sai(h, tk, .4);
  },
  async torreta(h, al, tk) {
    h.a.pose = 'gb'; toca('golpe_martelo'); if (await sai(h, tk, .22)) return; const p = { x: h.x + h.a.vira * .7, y: h.y + .05, zona: h.zona }; if (!h.zona.livre(p.x, p.y)) { p.x = h.x; p.y = h.y; } toca('vapor'); J.fx.fumo(p.x, p.y - .3, '#dfe6ea', { n: 5, tam: .6, dur: .7 }); const at = new Ator('drone', { tam: .62, cor: '#ffc46a', voa: .3, anim: 'flutua' }); at.x = p.x; at.y = p.y; at.zona = h.zona; at.contC = [1, .75, .4]; at.contorno = .5; J.extras.push(at); const m = M(h, 'torreta');
    areaTempo({ ...p, dur: 10, cada: .42, fn: () => { const v = maisPerto(p, 5.5, alvosDe(h)); if (!v) return; const w = angE(p, v); at.vira = Math.cos(w) > 0 ? 1 : -1; at.empurra(-Math.cos(w) * .06, 0); const q = atira(h, 'runa', w, m, { mag: 1, elem: 'raio', segue: v, h: .5, vel: 8 }); q.x = p.x + Math.cos(w) * .3; q.y = p.y + Math.sin(w) * .2; toca('raio', { curto: 1, forca: .22, pan: pan(p.x) }); }, quadro: (o, dt) => { at.quadro(dt); J.mundo.luz(p.x, p.y - .4, 1.4, [1, .8, .45], .5); }, fim: () => { J.fx.faiscas(p.x, p.y - .4, '#ffc46a', 12, 1); some(at); } }); await sai(h, tk, .15);
  },
  async domo(h, al, tk) {
    mag(h); toca('bloqueio'); if (await sai(h, tk, .25)) return; toca('buff'); toca('raio', { forca: .6 }); J.fx.efeito('cupula', h.x, h.y - .6, 4.6, 3.6, '#43d9ff', 1.1); J.fx.circulo(h.x, h.y, '#43d9ff', 2.4, 1.4); J.fx.onda(h.x, h.y, '#43d9ff', 2.8, .5); for (const v of vivos(h)) { poeEscudo(v, v.st.hp * .28 * (1 + h.st.escudoP) + h.st.mag, 8); poeEfeito(v, 'protecao', 6, .25); } area(h, h.x, h.y, 2.6, M(h, 'domo'), { mag: 1, elem: 'raio', forte: 1, kb: .8, ef: ['atordoar', .9] }); await sai(h, tk, .25);
  },
  async lancas(h, al, tk) { h.a.pose = 'ga'; J.fx.circulo(h.x, h.y, '#bfeaff', .9, .6); if (await sai(h, tk, .22)) return; h.a.pose = 'gb'; toca('gelo'); if (al && !al.morto) h.ang = angE(h, al); const m = M(h, 'lancas'); for (let i = -2; i <= 2; i++) atira(h, 'gelo', h.ang + i * .17, m, { elem: 'gelo', forte: 1, ef: Math.abs(i) < 2 ? ['congelar', 1.1] : ['lento', 3], atravessa: 1, vida: .95, vel: 7.5, r: .28 }); await sai(h, tk, .25); },
  async fortaleza(h, al, tk) {
    h.a.pose = h.a.tem('mag') ? 'mag' : 'ga'; toca('cristal'); toca('gelo'); h.provoca = J.t + 4.2; poeEfeito(h, 'protecao', 4.2, .5); poeEscudo(h, h.st.hp * .2 * (1 + h.st.escudoP), 5); J.fx.circulo(h.x, h.y, '#7fb8ff', 1.9, 4); for (let i = 0; i < 6; i++) { const w = i * 1.047; J.fx.figura('i_cristais', h.x + Math.cos(w) * .95, h.y + Math.sin(w) * .7 - .25, .75, 4, { vira: i % 2 ? 1 : -1, cresce: .3 }); }
    const m = M(h, 'fortaleza'); rel.espera(4).then(() => { if (h.caido) return; toca('explosao', { forca: .5 }); toca('gelo'); J.mundo.treme(.14); J.fx.onda(h.x, h.y, '#bfeaff', 3, .6); J.fx.faiscas(h.x, h.y - .4, '#bfeaff', 40, 2.2, { tp: 7 }); h.mov = 'h4'; area(h, h.x, h.y, 2.6, m, { elem: 'gelo', forte: 1, kb: .7, ef: ['congelar', 1.6] }); }); await sai(h, tk, .4);
  },
};
