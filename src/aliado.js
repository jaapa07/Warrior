// Quem anda com o grupo por um tempo: moradores que lutam junto, gente a proteger, objetos a defender e figurantes de cena.
import { J, toca, pan, atras } from './ctx.js';
import { rel, E, dist, sorte, lim, escolhe } from './tempo.js';
import { Ator, temFolha } from './ator.js';
import { Vivo, move, arco, atira, fere, distE, angE, visao, YV } from './combate.js';
import { derruba, ergue } from './peso.js';
import { caminho, mede, em } from './caminho.js';
import { pisoEm } from './piso.js';

export const HEROI_ARTE = ['guerreiro', 'barbara', 'elfo', 'orc', 'anao', 'gelo'];
const nvGrupo = () => Math.max(1, ...J.grupo.map(h => h.s.nv));
function faz(o, zona) { const h = HEROI_ARTE.includes(o.arte) || !!o.lut, a = new Ator(temFolha(o.arte) ? o.arte : 'guerreiro', { tam: o.tam || 1, cor: o.cor || '#9fe0a8', anim: o.anim || (h ? 'heroi' : 'agil'), voa: o.voa }); a.zona = zona; a.dir = h ? 'lado' : 'frente'; if (o.pose) a.pose = o.pose; return a; }

export class Aliado extends Vivo {
  constructor(o, zona) {
    super(); this.o = o; this.id = o.id || o.arte; this.nome = o.nome || ''; this.time = 0; this.aliado = 1; this.caido = 0; this.sup = 0; this.zona = zona; this.modo = o.modo || 'segue'; this.objeto = !!o.objeto; this.r = o.r || (o.objeto ? .5 : .28); this.elem = o.elem || 'aco'; this.d = { cor: o.cor || '#9fe0a8', nome: this.nome }; this.s = { nv: nvGrupo() };
    const h = J.heroi.st, f = Math.max(h.atq, h.mag); this.st = { ...h, vampiro: 0, espinhos: 0, regen: 0, aura: 0, regenG: 0, furia: 0, executa: 0, supP: 0, hp: Math.round(h.hp * (o.hp || 1.1)), atq: f * (o.forca || .8), mag: f * (o.forca || .8), def: h.def * (o.def || 1), vel: h.vel }; this.hp = this.st.hp;
    this.a = o.objeto ? J.objs.atorObj(o.arte, { x: 0, y: 0 }, zona, { tam: o.tam || 1 }) : faz(o, zona); this.fixo = this.objeto; this.casa = null; this.cdG = sorte(.4, 1.2); this.esp = 0; this.falaT = 0; if (o.objeto) this.peso = 99;
  }
  poe(px, py) { const q = this.objeto ? { x: px, y: py } : this.zona.perto(px, py), m = this.zona.m(q.x, q.y); this.poeXY(m.x, m.y); this.casa = { ...m }; if (this.o.vira) this.a.vira = this.o.vira; return this; }
  quadro(dt) { this.vv = 0; if (this.poseT > 0 && ((this.poseT -= dt) <= 0 || this.caido)) { this.poseT = 0; this.a.pose = null; } if (this.caido) { this.caido += dt; if (!J.combate && this.caido > 1.6 && !this.objeto) this.levanta(.6); } else if (!this.objeto && !this.parado && !this.ocupado && (!J.trava || this.passeia)) this.pensa(dt); this.corpo?.(dt); const a = this.a; a.x = this.x; a.y = this.y; a.zona = this.zona; a.quadro(dt); a.passoAnim?.(dt, this.vv); }
  anda(dx, dy, dt, f = 1) { const v = J.heroi.st.vel * 1.16 * (J.montaria?.passo() || 1) * f * (this.tem('lento') ? .55 : 1); if (Math.abs(dx) > .1) this.a.vira = dx > 0 ? 1 : -1; if (HEROI_ARTE.includes(this.o.arte)) this.a.olha(dx, dy); if (move(this, dx * v * dt, dy * v * dt * YV)) this.vv = v * Math.hypot(dx, dy); }
  irAte(x, y, dt, f = 1, perto = .3) { const dx = x - this.x, dy = (y - this.y) / YV, d = Math.hypot(dx, dy); if (d < perto) return true; this.anda(dx / d, dy / d, dt, f * lim(d * 1.6, .45, 1)); return false; }
  // vai até um ponto: em linha reta quando dá, pelo caminho quando há coisa no meio ou quando enroscou
  rumoA(x, y, dt, f = 1, perto = .3) {
    if (Math.hypot(x - this.x, (y - this.y) / YV) < perto) { this.cam = null; this.preso = 0; return true; } const a = this.x, b = this.y;
    if (J.t > (this.viaT || 0) && visao(this.zona, a, b, x, y)) { this.cam = null; this.irAte(x, y, dt, f, perto); this.preso = Math.hypot(this.x - a, this.y - b) < J.heroi.st.vel * .25 * dt ? (this.preso || 0) + dt : 0; if (this.preso > .25) { this.viaT = J.t + 1.4; this.preso = 0; } return false; }
    if (!this.cam || J.t > this.camT) { const p = this.zona.p(a, b), q = this.zona.p(x, y), c = caminho(this.zona, p.x, p.y, q.x, q.y); this.cam = c ? c.slice(1).map(k => this.zona.m(k.x, k.y)) : []; this.camT = J.t + .9; } while (this.cam.length > 1 && this.passou(this.cam, .16)) this.cam.shift(); const p = this.cam[0] || { x, y }, dx = p.x - a, dy = (p.y - b) / YV, d = Math.hypot(dx, dy) || 1; this.anda(dx / d, dy / d, dt, f * (this.cam.length > 1 ? 1 : lim(d * 1.6, .45, 1))); return false;
  }
  // já pode mirar no ponto seguinte? perto não basta: num canto apertado, é preciso enxergar o próximo
  passou(L, r) { const d = Math.hypot(L[0].x - this.x, L[0].y - this.y); return d < .035 || d < r && visao(this.zona, this.x, this.y, L[1].x, L[1].y); }
  pensa(dt) {
    if (this.olheiro) return; if (this.cdG > 0) this.cdG -= dt; if (this.passeia) return this.passeio(dt); const L = J.heroi; if (!L) return;
    if (this.o.luta && J.combate) { const raio = this.modo === 'fica' ? 4.2 : 5.4; let al = this.alvo; if (!al || al.morto || al.escondido || Math.random() < dt * .4) { al = null; let md = 1e9; for (const v of J.inimigos) { if (v.morto || !v.acordado || v.escondido || distE(this.modo === 'fica' ? this.casa : L, v) > raio) continue; const d = distE(this, v); if (d < md) { md = d; al = v; } } this.alvo = al; } if (al) return this.luta(al, dt); }
    if (this.modo === 'fica') { if (this.casa && dist(this, this.casa) > .3) this.rumoA(this.casa.x, this.casa.y, dt, .8); return; }
    if (this.modo !== 'segue') return; const dl = dist(this, L); this.longe = dl > 12 ? (this.longe || 0) + dt : 0; if (this.longe > 1.4) { this.longe = 0; const q = atras(1) || L; J.fx.fumo(this.x, this.y - .4, '#8f8468', { n: 3, tam: .5, dur: .6 }); this.poeXY(q.x, q.y); this.cam = null; return; }   /* ficou para trás: alcança o grupo */ if (dl > 8.5) { this.falaT -= dt; if (this.falaT <= 0) { this.falaT = 7; J.balao?.(this, escolhe(this.o.espera || ['Espere por mim!', 'Calma, minhas pernas são curtas!'])); } }
    if (J.combate) { let p = null, md = 5; for (const v of J.inimigos) if (!v.morto && v.acordado) { const d = distE(this, v); if (d < md) { md = d; p = v; } } if (p) { const w = angE(p, L), x = L.x + Math.cos(w) * 1.15, y = L.y + Math.sin(w) * 1.15 * YV; this.rumoA(x, y, dt, 1, .35); return; } }
    const k = J.grupo.filter(h => !h.caido).length + J.aliados.indexOf(this), q = atras(k * .62); if (!q) return; const d = Math.hypot(q.x - this.x, q.y - this.y); if (d > .34 || (d > .12 && L.vv > .2)) this.rumoA(q.x, q.y, dt, d > 2 ? 1.3 : lim(d * 1.5, .5, 1.2), .1);
  }
  // ---- anda sozinho até um ponto (cenas e guias)
  vai(px, py, f = .8) { const a = this.zona.p(this.x, this.y), c = caminho(this.zona, a.x, a.y, px, py); return new Promise(ok => { this.passeia?.ok(); this.passeia = { c: c ? c.slice(1).map(p => this.zona.m(p.x, p.y)) : [], f, ok }; }); }
  passeio(dt) { const p = this.passeia; if (!p.c.length || (p.c.length > 1 ? this.passou(p.c, .3) || (this.irAte(p.c[0].x, p.c[0].y, dt, p.f, .03), 0) : this.irAte(p.c[0].x, p.c[0].y, dt, p.f, .12))) { p.c.shift(); if (!p.c.length) { this.passeia = null; const q = this.zona; this.casa = { x: this.x, y: this.y }; p.ok(); } } }
  // ---- briga
  luta(al, dt) { if (this.a.tem('luta')) { this.a.pose = 'luta'; this.poseT = 1.1; } const d = distE(this, al) - al.r, tiro = this.o.tiro, alc = tiro ? 3.8 : .85; if (d > alc || (tiro && !visao(this.zona, this.x, this.y, al.x, al.y))) return void this.rumoA(al.x, al.y, dt, .95, .2); if (tiro && d < 1.5) { const w = angE(al, this); this.anda(Math.cos(w), Math.sin(w), dt, .7); } this.a.vira = al.x > this.x ? 1 : -1; if (this.cdG <= 0) this.golpe(al); }
  async golpe(al) {
    const tk = ++this.tk, a = this.a; this.ocupado = 'golpe'; this.cdG = sorte(1, 1.7) * (this.o.ritmo || 1); this.ang = angE(this, al); const cx = Math.cos(this.ang), cy = Math.sin(this.ang), h = HEROI_ARTE.includes(this.o.arte); const B = h ? null : a.b; if (h) { a.dir = 'lado'; a.golpe = Math.random() < .4 ? -1 : 1; a.pose = 'ga'; } B?.prepara(this.o.tiro ? 'tiro' : 'bate', .2); await rel.anima(.2, k => { if (!a.b) a.incl = -.16 * k; a.rx = -cx * .08 * k; }); if (tk !== this.tk || this.caido) return; if (h) a.pose = a.tem('gb') ? 'gb' : 'ga'; B?.solta();
    if (this.o.tiro) { const p = atira(this, this.o.tiro, this.ang, .9, { segue: al, vel: 7 }); p.o.elem = this.elem; toca('erro_golpe', { pan: pan(this.x), forca: .5 }); } else { J.fx.corte(this.x + cx * .35, this.y - a.alto * .45 + cy * .3, this.ang, this.d.cor, .95, { vira: a.vira, dur: .2 }); arco(this, this.ang, 1.05, .8, 1, { elem: this.elem, kb: .25 }); toca(this.o.som || 'golpe_espada', { ar: 1, pan: pan(this.x), forca: .4 }); }
    await rel.anima(.22, k => { const s = Math.sin(k * 3.14); if (!a.b) a.incl = .2 * s; a.rx = cx * .24 * s; }, E.lin); a.incl = a.rx = 0; if (h) a.pose = null; if (tk === this.tk) this.ocupado = null; if (Math.random() < .12) J.balao?.(this, escolhe(this.o.grito || ['Toma!', 'Por aqui não!', 'Mais um!']));
  }
  apanhou(de, d) { this.bate = J.t; this.a.empurra?.((this.x > de.x ? 1 : -1) * .06, 0); if (this.objeto) J.fx.poeira(this.x, this.y - .2, 4); }
  cai(de, o) { if (this.caido) return; this.caido = .01; this.tk++; this.ocupado = null; this.ef = {}; this.escudo = 0; const a = this.a; a.claro = .6; toca(this.objeto ? 'explosao' : 'morte', { forca: .6 }); if (this.objeto) J.fx.poeira(this.x, this.y, 12); else derruba(this, de, o); this.aoCair?.(this); }
  levanta(q = .6) { if (!this.caido) return; this.caido = 0; this.hp = Math.round(this.st.hp * q); const a = this.a; a.claro = 1; if (!this.objeto) ergue(this); this.invul = 1.4; J.fx.coluna(this.x, this.y, '#9fe0a8', .7, .8); toca('cura', { forca: .5 }); }
}

// ---- fogo de uma etapa, quente ou frio: { fogo: 1 ou 'frio', x, y, h }
export class Chama {
  constructor(g, z) { this.o = g; this.id = 'chama'; const f = g.fogo === 'frio', h = g.h || .8; this.ap = [J.objs.labareda(z.m(g.x, g.y), h, f ? [.12, .5, 1] : undefined, g.luz ?? .2, g.pe), z.acende(g.x, g.y, 0, 110 * h ** .5, .8, f ? [.28, .72, 1.05] : undefined)]; this.a = { estica() {} }; }
  some() { this.tira(); } tira() { if (this.fora) return; this.fora = 1; for (const f of this.ap) f(); }
}
// ---- coisa pequena no chão, com desenho de item: { icone, x, y, h }
export class Enfeite {
  constructor(g, z) { this.o = g; this.id = g.icone; const m = z.m(g.x, g.y); this.a = J.objs.icone(g.icone, m, z, { h: g.h || .4, cor: g.cor || '#ffd76a', brilha: g.brilha ?? .5, boia: g.boia ?? .03, alt: g.alt ?? .04 }); this.a.estica = () => {}; J.extras.push(this.a); }
  some() { return rel.anima(.3, k => { this.a.alfa = 1 - k; }).then(() => this.tira()); } tira() { if (this.fora) return; this.fora = 1; const i = J.extras.indexOf(this.a); if (i >= 0) J.extras.splice(i, 1); }
}
// ---- figurante: só aparece, anda e fala
export class Figurante {
  constructor(arte, px, py, o = {}, zona = J.mundo.atual) { this.o = o; this.id = o.id || arte; this.zona = zona; const q = o.solto ? { x: px, y: py } : zona.perto(px, py), m = zona.m(q.x, q.y); this.x = m.x; this.y = m.y; this.a = o.deitado ? faz({ ...o, arte, anim: 'parado' }, zona) : o.objeto ? J.objs.atorObj(arte, m, zona, { tam: o.tam || 1, anim: o.anim || 'parado' }) : faz({ ...o, arte }, zona); this.a.x = m.x; this.a.y = m.y; if (o.vira) this.a.vira = o.vira; if (o.pose) this.a.pose = o.pose; if (o.alfa !== undefined) this.a.alfa = o.alfa; if (o.eco) this.a.eco = o.eco; if (o.claro) this.a.claro = o.claro; if (o.alt) { this.a.alt = o.alt; this.a.sombraF = 0; } if (o.deitado) { this.a.sombraF = 0; this.a.ordem = -.9; } this.vv = 0; this.r = .28; J.extras.push(this.a); (J.figuras ??= []).push(this); }
  quadro(dt) { this.vv = this.mv || 0; const c = this.c; if (c && !this.pausa) { this.d = Math.min(c.s, this.d + this.vel * dt); const m = em(c, this.d); if (Math.abs(m.x - this.x) > .002) this.a.vira = m.x > this.x ? 1 : -1; if (HEROI_ARTE.includes(this.o.arte || this.id)) this.a.olha(Math.cos(m.ang), Math.sin(m.ang)); this.x = m.x; this.y = m.y; this.vv = this.vel; if (this.d >= c.s) { this.c = null; this.ok?.(); } } const a = this.a; a.x = this.x; a.y = this.y; a.quadro(dt); a.passoAnim?.(dt, this.vv); if (this.vv > 1.5 && a.alfa > .5 && a.pisou?.() && J.heroi && dist(this, J.heroi) < 8) { J.fx.poeira(this.x, this.y, 2, this.zona.l.poeira); toca('passo', { ch: pisoEm(this), pan: pan(this.x), forca: .16 }); } }
  vai(px, py, vel = 1.9) { const p = this.zona.p(this.x, this.y), c = caminho(this.zona, p.x, p.y, px, py) || [p, { x: px, y: py }]; this.c = mede(this.zona, c); this.d = 0; this.vel = vel; this.ok?.(); return new Promise(ok => this.ok = ok); }
  olha(x) { this.a.vira = x > this.x ? 1 : -1; return this; }
  salta(n = 1) { const a = this.a; return rel.anima(.34 * n, k => { a.alt = Math.abs(Math.sin(k * 3.1416 * n)) * .28; }, E.lin).then(() => a.alt = 0); }
  aparece(cor = '#cdbfe8') { const a = this.a; a.alfa = 0; J.fx.fumo(this.x, this.y - .4, cor, { n: 5, tam: .8, dur: .8 }); return rel.anima(.45, k => a.alfa = k); }
  async some(modo = 'fumo') { const a = this.a; if (modo === 'fumo') { J.fx.fumo(this.x, this.y - .4, this.o.fumo || '#4a4560', { n: 7, tam: .9, dur: .9 }); toca('fumaca', { forca: .5 }); } await rel.anima(.4, k => { a.alfa = 1 - k; if (modo === 'cinza') a.some = k; }); this.tira(); }
  tira() { const i = J.extras.indexOf(this.a); if (i >= 0) J.extras.splice(i, 1); const k = J.figuras.indexOf(this); if (k >= 0) J.figuras.splice(k, 1); this.fora = 1; this.ok?.(); }
}
