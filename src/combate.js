// Combate em tempo real: dano, efeitos, movimento, projéteis e áreas.
import { materia, armaDe } from './gravado.js';
import { mistura, fogoNoMato } from './mistura.js';
import { CORTA, segurou } from './defesa.js';
import { J, vivos, presas, toca, pan } from './ctx.js';
import { rel, E, dist, sorte, lim, segue } from './tempo.js';
import { ELEM } from './dados/herois.js';
import { GRADE, GX, GY, LARG, ALT } from './mundo.js';
import { cor } from './gl.js';
import { pesa } from './ritmo.js';
import { pancada, pausa } from './peso.js';

export const YV = .74;                       // a pintura é vista de cima e de frente: andar na vertical rende menos
let seq = 1;
export class Vivo {
  constructor() { this.uid = seq++; this.x = 0; this.y = 0; this.r = .28; this.ang = 0; this.ef = {}; this.escudo = 0; this.escT = 0; this.invul = 0; this.tk = 0; this.ocupado = null; this.kx = 0; this.ky = 0; this.zona = null; this.hp = 1; this.st = { hp: 1, atq: 1, mag: 1, def: 1, crit: .05, critDano: 0, vel: 2 }; }
  tem(n) { return this.ef[n] && this.ef[n].t > 0; }
  get parado() { return this.tem('atordoar') || this.tem('congelar'); }
  poeXY(x, y) { this.x = x; this.y = y; if (this.a) { this.a.x = x; this.a.y = y; } }
}
// talentos que valem para o grupo inteiro enquanto o dono está de pé
export const doGrupo = k => { let s = 0; for (const h of J.grupo) if (!h.caido) s += h.st[k] || 0; return s; };
export const distE = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / YV);     // distância no chão, corrigindo a perspectiva
export const angE = (a, b) => Math.atan2((b.y - a.y) / YV, b.x - a.x);

// procura dos dois lados, até 14 pontos da pintura, a abertura mais perto na direção de quem anda
function beira(v, z, ux, uy, L) {
  const q = z.un * 2, vivo = [1, 1];
  for (let k = 1; k <= 7; k++) for (let i = 0; i < 2; i++) {
    if (!vivo[i]) continue; const s = i ? -1 : 1, x = v.x - uy * s * q * k, y = v.y + ux * s * q * k; if (!z.livre(x, y)) { vivo[i] = 0; continue; }
    if (z.livre(x + ux * q, y + uy * q)) { const m = Math.min(L * .85, q * k), nx = v.x - uy * s * m, ny = v.y + ux * s * m; if (!z.livre(nx, ny)) { vivo[i] = 0; continue; } v.x = nx; v.y = ny; return 1; }
  }
  return 0;
}
// anda deslizando pelos obstáculos
export function move(v, dx, dy, livre = 0) {
  const z = v.zona, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (z.un * 2.5))); dx /= n; dy /= n; let andou = 0;
  for (let i = 0; i < n; i++) {
    const x = v.x, y = v.y; if (livre || z.livre(x + dx, y + dy)) { v.x += dx; v.y += dy; andou = 1; continue; }
    if (!z.livre(x, y)) { const p = z.p(x, y), q = z.perto(p.x, p.y), m = z.m(q.x, q.y); v.x = m.x; v.y = m.y; continue; }
    const L = Math.hypot(dx, dy), ax = Math.abs(dx), ay = Math.abs(dy), eixo = m => ax > 1e-5 && ax >= m && z.livre(x + dx, y) ? (v.x += dx, 1) : ay > 1e-5 && ay >= m && z.livre(x, y + dy) ? (v.y += dy, 1) : 0;
    if (eixo(L * .6)) { andou = 1; continue; }
    // acompanha corrimão e parede torta: vai de lado até onde o caminho abre (senão empurrar para cima trava na escada, que é na diagonal)
    if (L > 1e-6 && beira(v, z, dx / L, dy / L, L)) { andou = 1; continue; }
    if (eixo(0)) { andou = 1; continue; }
    // contorna quinas: tenta desviar para os lados
    const a = Math.atan2(dy, dx); let ok = 0;
    for (const g of [.5, -.5, .95, -.95, 1.25, -1.25]) { const nx = Math.cos(a + g) * L * .8, ny = Math.sin(a + g) * L * .8; if (z.livre(x + nx, y + ny)) { v.x += nx; v.y += ny; ok = andou = 1; break; } } if (!ok) break;
  }
  return andou;
}
export function visao(z, x0, y0, x1, y1) { const a = z.p(x0, y0), b = z.p(x1, y1), n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / GRADE); for (let i = 1; i < n; i++) if (!z.livreP(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n)) return false; return true; }

// ---- campo de distância até o herói (para inimigos darem a volta nos muros)
const campo = { d: new Int16Array(GX * GY), f: new Int32Array(GX * GY), z: null, t: -9 };
export function atualizaCampo(z, x, y) {
  if (campo.z === z && J.t - campo.t < .3) return; campo.z = z; campo.t = J.t; const { d, f } = campo; d.fill(-1); const p = z.p(x, y), i0 = lim(p.x / GRADE | 0, 0, GX - 1), j0 = lim(p.y / GRADE | 0, 0, GY - 1); let a = 0, b = 0; f[b++] = j0 * GX + i0; d[j0 * GX + i0] = 0;
  while (a < b) { const k = f[a++], i = k % GX, v = d[k] + 1; if (v > 340) break; if (i > 0 && d[k - 1] < 0 && z.g[k - 1]) { d[k - 1] = v; f[b++] = k - 1; } if (i < GX - 1 && d[k + 1] < 0 && z.g[k + 1]) { d[k + 1] = v; f[b++] = k + 1; } if (k >= GX && d[k - GX] < 0 && z.g[k - GX]) { d[k - GX] = v; f[b++] = k - GX; } if (k < GX * GY - GX && d[k + GX] < 0 && z.g[k + GX]) { d[k + GX] = v; f[b++] = k + GX; } }
}
export function rumo(z, x, y) {              // direção que diminui a distância
  const p = z.p(x, y), i = p.x / GRADE | 0, j = p.y / GRADE | 0; let m = 1e9, bx = 0, by = 0; const c = campo.d[j * GX + i]; if (campo.z !== z) return null;
  for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) { const a = i + r, b = j + q; if (a < 0 || b < 0 || a >= GX || b >= GY) continue; const v = campo.d[b * GX + a]; if (v < 0) continue; const s = v + Math.hypot(q, r) * .3; if (s < m) { m = s; bx = r; by = q; } }
  if (m > 9e8 || (c >= 0 && c <= 1)) return null; const l = Math.hypot(bx, by) || 1; return { x: bx / l, y: by / l, d: c };
}

// ---- efeitos
const COR_EF = { queimar: '#ff8a3a', veneno: '#8be05a', sangrar: '#ff4a5a', regen: '#6dffa8' };
export function poeEfeito(v, nome, dur, val = 0, de = null) { if (v.pazT > 0 || v.marca) return;
  if (v.caido || v.morto || v.remoto) return; if ((v.chefe || J.x1 && !J.x1.ondas || J.duelo?.lut) && (nome === 'congelar' || nome === 'atordoar')) { if ((v.imune || 0) > J.t) { J.fx.numero(['Imune'], v.x, v.y - v.a.alto, '#cfd6e6', .55); return; } dur *= .5; v.imune = J.t + 7; } if (v.time === 0 && (nome === 'lento' || nome === 'veneno' || nome === 'queimar' || nome === 'congelar') && J.t < (J.efeitosGrupo.antidoto || 0)) return;
  const e = v.ef[nome]; if (e && e.t > 0) { e.t = Math.max(e.t, dur); e.v = Math.max(e.v, val); e.de = de || e.de; } else v.ef[nome] = { t: dur, v: val, ac: 0, de }; if (nome === 'congelar' || nome === 'atordoar') { v.tk++; v.ocupado = null; v.prep = null; if (v.a) { v.a.pose = null; v.a.rot = 0; v.a.incl = 0; } v.aviso?.(); }
}
export function passaEfeitos(v, dt) {
  const ef = v.ef; for (const n in ef) { if (v.ef !== ef) break; const e = ef[n]; if (e.t <= 0) continue; e.t -= dt; if (n === 'queimar' || n === 'veneno' || n === 'sangrar') { e.ac += dt; if (e.ac >= .5) { e.ac -= .5; perde(v, Math.max(1, e.v * .5 * (v.gd > 0 ? .4 : 1)), e.de, COR_EF[n], .62, 1); } } else if (n === 'regen') { e.ac += dt; if (e.ac >= .5) { e.ac -= .5; cura(v, v.st.hp * e.v * .5, 1); } } }
  if (v.escudo > 0 && (v.escT -= dt) <= 0) v.escudo = 0; if (v.invul > 0) v.invul -= dt; const a = v.a, m = v.chefe && v.d?.antigo ? .3 : 1; /* bicho enorme não muda de cor por inteiro */ if (a) { a.gelo = segue(a.gelo, v.tem('congelar') ? 1 : v.tem('lento') ? .28 : 0, 10, dt); a.brasa = segue(a.brasa, v.tem('queimar') ? m : 0, 8, dt); a.toxi = segue(a.toxi, v.tem('veneno') ? m : 0, 8, dt); }
}
export function poeEscudo(v, q, dur) { if (v.caido) return; v.escudo = Math.max(v.escudo, Math.round(q)); v.escT = Math.max(v.escT, dur); if (!v.forma) J.fx.efeito('cupula', v.x, v.y - v.a.alto * .5, v.a.alto * 1.5, v.a.alto * 1.5, '#8fd0ff', .7, { ao: (f, k) => { f.k = Math.sin(k * 3.14); f.x = v.x; f.y = v.y - v.a.alto * .5; } }); }
export function cura(v, q, quieto = 0) { if (v.caido || v.morto || q <= 0) return; if (J.x1?.noite) q *= .5;   /* com a noite fechando, curar rende metade: o duelo tem que acabar */ const a = v.hp; v.hp = Math.min(v.st.hp, v.hp + q); if (!quieto && v.hp - a >= 1) { J.fx.numero('+' + Math.round(q), v.x, v.y - v.a.alto, '#7dff9a', .8); J.fx.sobe(v.x, v.y, '#7dff9a', 8, .3); } }

// tira vida direto (veneno, fogo, espinhos)
export function perde(v, d, de, c, tam, mudo) { if (v.morto || v.caido || v.remoto) return;   /* no duelo ao vivo, quem perde vida é decidido no celular de quem apanha */ d = Math.round(d); v.hp -= d; J.fx.numero(d, v.x, v.y - v.a.alto * .9, c, tam); if (v.hp <= 0) { v.hp = 0; v.cai(de, { manso: 1 }); } }

const somElem = { fogo: 'fogo', gelo: 'gelo', raio: 'raio', sombra: 'sombra', espirito: 'espirito' };
const her0 = v => v.time === 0;
export function fere(de, em, m, o = {}) {
  if (em?.marca) return em.bate(de, m, o); if (!em || em.morto || em.caido || em.intocavel) return 0; if (em.pazT > 0 && de !== J.heroi) return 0;   /* zonzo: só quem joga decide */ if (em.invul > 0) { em.esquivou?.(de, o); return 0; }
  if (!o.ef && o.forte && de.efBasico && (de.mov === 'b' || de.mov === 'c' || de.mov === 'l')) { const e = de.efBasico(1); if (e) o = { ...o, ef: e }; } const D = de.st, S = em.st, el = o.elem || de.elem || 'aco'; let d = (o.mag ? D.mag : D.atq) * m * (1 + (de.tem('forca') ? de.ef.forca.v : 0)); const df = S.def * (em.tem('exposto') ? .65 : 1); d *= 100 / (100 + df * 2.1);
  if (D.furia) d *= 1 + D.furia * Math.min(1, (1 - de.hp / D.hp) * 2.2); if (D.executa && em.hp < em.st.hp * .35) d *= 1 + D.executa; if (D.predador && (em.tem('lento') || em.tem('congelar'))) d *= 1 + D.predador;
  const cr = o.certo || Math.random() < D.crit; if (cr) d *= 1.6 + (D.critDano || 0); let fr = 0; if (em.fraco?.includes(el)) { fr = 1; d *= 1.4 * (1 + (D.fraqP || 0)); } else if (em.resiste?.includes(el)) { fr = -1; d *= .6; }
  const mx = de.time === 0 && !o.mix && (!J.x1 || J.x1.ondas) && !J.duelo?.lut && em.time !== 0 ? mistura(de, em, el, m, o) : null; if (mx) d *= mx.k;
  d *= pesa(de, em, o); if (em.tem('protecao')) d *= 1 - em.ef.protecao.v; if (em.guarda) d *= 1 - em.guarda; if (em.df) d *= CORTA; if (em.time === 0) d *= 1 - doGrupo('aura'); if (J.x1) d *= J.x1.pesa(de, em); else if (de.rival) d *= de.fx || 1; if (em.atordoadoMais && em.parado) d *= 1.25; if (em.noAr) { d *= 1.2; if (em.leve && em.vz < 2.2 && (em.jg = (em.jg || 0) + 1) < 7) em.vz = 2.4 - em.jg * .3; } if (de.time === 0 && de !== J.heroi) d *= .62; if (em.time === 0 && em !== J.heroi) d *= .45; if (em.time === 0) d *= J.dific || 1; d = Math.max(1, Math.round(d * sorte(.93, 1.07)));
  if (em.df) segurou(em, d / CORTA);
  let abs = 0; if (em.escudo > 0) { abs = Math.min(em.escudo, d); em.escudo -= abs; d -= abs; if (em.escudo <= 0) { J.fx.faiscas(em.x, em.y - em.a.alto * .5, '#8fd0ff', 16, 1, { tp: 7 }); toca('bloqueio', { pan: pan(em.x) }); } }
  if (her0(em) && de.cg) de.cg.bateu = 1; if (!em.remoto) em.hp -= d; const px = em.x, py = em.y - (em.a.voa + em.a.alto * .5), a = o.ang ?? angE(de, em), ce = ELEM[el]?.cor || '#fff', her = em.time === 0;
  if (d > 0) J.fx.numero(d, px, em.y - em.a.voa - em.a.alto * .95, her ? '#ff6a5a' : cr ? '#ffd24a' : fr > 0 ? '#ffb07a' : '#ffffff', (cr ? 1.35 : 1) * (o.forte ? 1.15 : .95) * (her && em !== J.heroi ? .65 : 1)); else if (abs) J.fx.numero(abs, px, em.y - em.a.voa - em.a.alto, '#9fd4ff', .7);
  if (cr && !her) J.fx.numero(['Crítico'], px, em.y - em.a.voa - em.a.alto * 1.2, '#ffd24a', .55); if (fr > 0 && !her && Math.random() < .5) J.fx.numero(['Fraqueza'], px, em.y - em.a.voa - em.a.alto * .6, ce, .5); else if (fr < 0 && !her && Math.random() < .3) J.fx.numero(['Resistiu'], px, em.y - em.a.voa - em.a.alto * .6, '#a8b0c0', .5);
  J.fx.impacto(px, py, ce, (o.forte || cr ? .95 : .62)); J.fx.faiscas(px, py, ce, o.forte ? 16 : 8, 1, { ang: a, ab: .8, tp: 1, tam: .03, g: 2 }); em.a.lampeja(her ? '#ff5a4a' : '#ffffff', .8, .14); const pesado = !!(o.forte || cr); pancada(em, a, pesado && !o.forte ? { ...o, forte: 1 } : o, de);
  toca(cr ? 'critico' : o.forte ? 'impacto_pesado' : 'impacto', { mat: materia(em), arma: armaDe(de, o), pan: pan(em.x), forca: de === J.heroi || em === J.heroi ? .9 : .4 }); if (o.som !== 0 && somElem[el] && (o.forte || Math.random() < .3)) toca(somElem[el], { curto: 1, pan: pan(em.x), forca: .5 });
  const kb = (o.kb ?? (o.forte ? .5 : .16)) * (em.peso ? 1 / em.peso : 1) * (em.chefe ? .12 : 1) * (em.df ? .3 : 1); if (kb && !em.fixo) { em.kx += Math.cos(a) * kb * 7; em.ky += Math.sin(a) * kb * 7 * YV; }
  if (de === J.heroi || em === J.heroi) { if (J.x1 && !J.x1.ondas) rel.congela(pesado ? .055 : .022); else pausa(em.hp <= 0 && !her ? .085 : pesado ? .068 : .03); J.mundo.treme(pesado ? .034 : her ? .034 : .008); const s = pesado ? .034 : .013; J.mundo.soco(Math.cos(a) * s, Math.sin(a) * s * .7); if (her && navigator.vibrate && J.S?.op?.vibra !== 0) navigator.vibrate(25); }
  if (o.ef && !em.df) { const [n, t, k] = o.ef; poeEfeito(em, n, t, n === 'queimar' || n === 'veneno' || n === 'sangrar' ? (o.mag ? D.mag : D.atq) * (k || .12) : k || 0, de); }
  if (D.vampiro && (de.time === 0 || de.rival)) cura(de, d * D.vampiro, 1); if (o.suga) cura(de, d * o.suga, 1); if (S.espinhos && !o.volta && (her || em.rival)) { perde(de, d * S.espinhos + 1, em, '#ffd0a0', .6); }
  if (de.time === 0 || de.rival) { de.sup = Math.min(100, (de.sup || 0) + (o.supremo ? 0 : (o.forte ? 3.6 : 1.9) * (1 + (D.supP || 0)) * (de === J.heroi || de.rival || J.x1 ? 1 : .6))); } if (her || em.rival) em.sup = Math.min(100, (em.sup || 0) + 2.2 * (1 + (S.supP || 0)));
  mx?.ao(); J.x1?.bateu?.(de, em, d, o, cr); em.apanhou?.(de, d, o); if (em.hp <= 0 && !em.remoto) { em.hp = 0; em.cai(de, o); } return d;
}

// golpe em arco: acerta todos à frente
export function arco(de, ang, alc, ab, m, o = {}) { let n = 0; if (J.terra) rel.espera(.05).then(() => J.terra.golpe(de, ang, alc, ab)); for (const v of alvosDe(de)) { const d = distE(de, v) - v.r; if (d > alc) continue; let da = Math.abs(((angE(de, v) - ang + 9.4248) % 6.2832) - 3.1416); if (d > .35 && da > ab / 1 + .1) continue; if (fere(de, v, m, o)) n++; } return n; }
export function area(de, x, y, r, m, o = {}) { let n = 0; const p = { x, y }; if ((o.elem || de.elem) === 'fogo') fogoNoMato(de, x, y, r * .8); for (const v of alvosDe(de)) if (distE(p, v) - v.r * .8 <= r) { if (fere(de, v, m, { ang: angE(p, v), ...o })) n++; } return n; }
export const alvosDe = v => { if (v.time !== 0) return presas(); const L = J.inimigos.filter(e => !e.morto && !e.escondido); return J.marcas?.length && v === J.heroi ? L.concat(J.marcas.filter(m => !m.morto && !m.escondido)) : L; };
// coisa de uma missão que o golpe do herói acerta (sino, lanterna de papel, moita): não tem vida, só avisa quem a criou. bate(de, m, o)
export class Marca extends Vivo {
  constructor(z, x, y, o = {}) { super(); this.marca = 1; this.time = 1; this.zona = z; this.x = x; this.y = y; this.fixo = 1; this.a = { alto: .7, voa: 0, alt: 0, estica() {}, lampeja() {}, empurra() {} }; Object.assign(this, o); (J.marcas ??= []).push(this); }
  bate(de, m, o) { if (de === J.heroi) this.ao?.(this, de, m, o); return 0; }
  tira() { const i = J.marcas.indexOf(this); if (i >= 0) J.marcas.splice(i, 1); }
}
export function maisPerto(de, raio, lista = alvosDe(de), f) { let m = null, md = raio; for (const v of lista) { if (f && !f(v)) continue; const d = distE(de, v) - v.r; if (d < md) { md = d; m = v; } } return m; }

// ---- projéteis
export const TIROS = {
  bolafogo: { cor: '#ff9a3a', tam: .5, vel: 6.6, rastro: 1, arte: ['bolafogo', .5] }, dardo: { cor: '#ffe07a', tam: .5, vel: 9, rastro: 1, arte: ['dardo', .8, .95] }, cresazul: { cor: '#7fd8ff', tam: .5, vel: 8, arte: ['cresazul', 1.1] }, punho: { cor: '#ffd24a', tam: .5, vel: 8, rastro: 1, arte: ['punho', .62] }, crescente: { cor: '#ffc04a', tam: .5, vel: 7.4, arte: ['cometa', .62] }, machado: { cor: '#d9e0ea', tam: .5, vel: 6.6, arte: ['arcoverde', .9, 0, 9] }, tirofogo: { cor: '#ffb040', tam: .5, vel: 9.5, rastro: 1, arte: ['bolafogo', .3] },
  brasa: { cor: '#ffb040', tam: .5, vel: 9, flecha: 1, rastro: 1 }, estrela: { cor: '#c07aff', tam: .4, vel: 8, estrela: 1 }, caveira: { cor: '#b46cff', tam: .5, vel: 5, rastro: 1, caveira: 1, arte: ['espirito', .72, 0, 0] }, bala: { cor: '#ffa04a', tam: .42, vel: 8.5, rastro: 1 },
  seta: { cor: '#8dff6a', tam: .5, vel: 9, flecha: 1, rastro: 1 }, luz: { cor: '#ffe07a', tam: .44, vel: 6.6, rastro: 1 },
  esp: { cor: '#5dfcb0', tam: .42, vel: 6.4 }, fogo: { cor: '#ff8a2a', tam: .5, vel: 5, rastro: 1, expl: .8 }, gelo: { cor: '#7fd8ff', tam: .42, vel: 5.2, rastro: 1 }, roxo: { cor: '#b46cff', tam: .46, vel: 4.6, rastro: 1 }, runa: { cor: '#43d9ff', tam: .34, vel: 6.5 }, flecha: { cor: '#e8dcc0', tam: .5, vel: 7.5, flecha: 1 }, teia: { cor: '#dfe8ea', tam: .42, vel: 4.6 }, pedra: { cor: '#b9b0a4', tam: .5, vel: 4.6, pedra: 1 }, faca: { cor: '#c9a0ff', tam: .42, vel: 9, flecha: 1 }, tinta: { cor: '#6a5cff', tam: .5, vel: 5, rastro: 1 }, raiz: { cor: '#5dff9a', tam: .4, vel: 5 }, esporo: { cor: '#cfe86a', tam: .46, vel: 3.9, rastro: 1 }, po: { cor: '#ffc04a', tam: .5, vel: 4.8, rastro: 1, arte: ['po', .62] }, moeda: { cor: '#ffd24a', tam: .36, vel: 5.4, rastro: 1 },
};
export function atira(de, tipo, ang, m, o = {}) { const T = TIROS[tipo]; const h = o.h ?? (de.a.voa + de.a.alto * .45); const p = { de, T, tipo, x: de.x + Math.cos(ang) * .3, y: de.y + Math.sin(ang) * .3 * YV, h, ang, vel: (o.vel || T.vel), m, o, vida: o.vida || 1.5, r: o.r || .22, t: 0, bateu: new Set(), time: de.time }; J.proj.push(p); return p; }
export function passaProj(dt) {
  for (let i = J.proj.length - 1; i >= 0; i--) {
    const p = J.proj[i]; if (!p) continue; p.t += dt; const al = p.o.segue; if (al && !al.morto && !al.caido) { const w = angE(p, al); let d = ((w - p.ang + 9.4248) % 6.2832) - 3.1416; p.ang += lim(d, -dt * 7, dt * 7); }
    p.x += Math.cos(p.ang) * p.vel * dt; p.y += Math.sin(p.ang) * p.vel * dt * YV; const c = cor(p.T.cor); J.mundo.luz(p.x, p.y - p.h, 1.1, c, .55); if (p.T.rastro || p.tipo === 'esp') J.fx.par({ x: p.x, y: p.y - p.h, vx: sorte(-.2, .2), vy: sorte(-.3, .1), tam: sorte(.05, .1), c, a: .7, dur: .35 });
    let fim = p.t > p.vida || (p.t > .08 && !p.o.atravessaMuro && !p.de.zona.livre(p.x, p.y) && muroAlto(p));
    for (const v of (p.time === 0 ? J.marcas?.length && p.de === J.heroi ? J.inimigos.concat(J.marcas) : J.inimigos : presas())) { if (v.morto || v.escondido || p.bateu.has(v) || distE(p, v) > v.r + p.r) continue; p.bateu.add(v); if (p.T.expl || p.o.expl) { fim = 1; break; } fere(p.de, v, p.m, { ang: p.ang, ...p.o }); if (!p.o.atravessa) { fim = 1; break; } }
    if (fim) { const k = J.proj.indexOf(p); if (k >= 0) J.proj.splice(k, 1); /* quem cai leva os próprios tiros junto: a fila pode ter andado */ const e = p.o.expl || p.T.expl; if (!e && (p.o.elem || p.de.elem) === 'fogo') fogoNoMato(p.de, p.x, p.y, .4); if (e) { J.fx.onda(p.x, p.y, p.T.cor, e * 1.1, .4); J.fx.impacto(p.x, p.y - .3, p.T.cor, e * 1.2, .3); J.fx.faiscas(p.x, p.y - .2, p.T.cor, 18, 1.3); toca('explosao', { pan: pan(p.x), forca: .55 }); area(p.de, p.x, p.y, e, p.m, p.o); } else J.fx.faiscas(p.x, p.y - p.h, p.T.cor, 7, .7); p.o.aoFim?.(p); }
  }
}
// só paredes altas param tiros: água e barrancos deixam passar
function muroAlto(p) { const z = p.de.zona, q = z.p(p.x, p.y); return q.x < 0 || q.y < 0 || q.x > LARG || q.y > ALT; }
export function areaTempo(o) { J.areas.push({ t: 0, ac: 0, cada: .5, ...o }); }
export function passaAreas(dt) { for (let i = J.areas.length - 1; i >= 0; i--) { const a = J.areas[i]; if (!a) continue; a.t += dt; a.ac += dt; while (a.ac >= a.cada && a.t <= a.dur + .01) { a.ac -= a.cada; a.fn(a); } a.quadro?.(a, dt); if (a.t >= a.dur) { const k = J.areas.indexOf(a); if (k >= 0) J.areas.splice(k, 1); a.fim?.(a); } } }

// ---- jogado no ar: quem é pesado só dá um pulinho; bater em quem está no ar segura lá em cima mais um pouco
export function lanca(v, f = 1) { if (v.marca || v.morto || v.caido || v.fixo) return; const pes = v.chefe ? .34 : v.peso > 1.8 ? .55 : 1; v.vz = 5.3 * Math.sqrt(pes) * f; v.noAr = 1; v.jg = 0; v.leve = pes > .5; if (v.leve) poeEfeito(v, 'atordoar', .5); v.a.incl = 0; toca('erro_golpe', { forca: .5, tom: .7, pan: pan(v.x) }); }
export function derruba(v) { if (v.noAr) v.vz = -16; }
function voo(v, dt) { const a = v.a; v.vz -= 12.5 * dt; a.alt = Math.max(0, a.alt + v.vz * dt); if (v.leve) { a.rot = lim((a.rot || 0) - dt * 1.7, -1.1, 0); if (!v.chefe) v.ef.atordoar = { t: Math.max(v.ef.atordoar?.t || 0, .12), v: 0, ac: 0 }; } if (a.alt <= 0 && v.vz < 0) { const f = -v.vz; v.noAr = 0; v.vz = 0; a.alt = 0; if (v.leve) { if (v.time && a.d?.mov && a.d.q.caido?.es?.s) { a.rot = 0; a.pose = 'caido'; v.dorT = .24; v.surge = Math.max(v.surge || 0, .3); } else rel.anima(.25, k => a.rot = -1 * (1 - k) * (v.morto ? 0 : 1)); a.estica?.(1.2, .8, .22); } J.fx.poeira(v.x, v.y, f > 9 ? 14 : 7, v.zona?.l.poeira); if (f > 9) { J.mundo.treme(.06); toca('impacto_pesado', { forca: .6, pan: pan(v.x) }); } } }
// empurrões, corpo contra corpo
export function passaCorpo(v, dt) { if (v.noAr) voo(v, dt); if (Math.abs(v.kx) + Math.abs(v.ky) > .02) { move(v, v.kx * dt, v.ky * dt); const f = Math.exp(-dt * 9); v.kx *= f; v.ky *= f; } }
export function separa(L) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.morto || b.morto || a.caido || b.caido || a.atravessa || b.atravessa) continue; const dx = b.x - a.x, dy = (b.y - a.y) / YV, d = Math.hypot(dx, dy) || .01, m = (a.r + b.r) * (a.time === b.time ? .95 : .72) - d; if (m <= 0) continue; const ux = dx / d, uy = dy / d * YV, fa = a.fixo ? 0 : b.fixo ? 1 : (b.peso || 1) / ((a.peso || 1) + (b.peso || 1)); const ka = a === J.heroi && b.time === 0 ? 0 : fa, kb = b === J.heroi && a.time === 0 ? 0 : 1 - fa; if (ka) move(a, -ux * m * ka * .5, -uy * m * ka * .5); if (kb && !b.fixo) move(b, ux * m * kb * .5, uy * m * kb * .5); } }
