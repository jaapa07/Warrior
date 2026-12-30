// O gancho que o Vesper empresta: sobe em argolas de ferro presas em lugares altos e, na luta, puxa para perto quem ficou longe.
// Lá em cima há sempre um baú, uma lanterna esquecida e uma frase riscada na pedra. Acesa a lanterna, o mapa mostra o que falta achar naquela terra.
import { J, toca, pan } from './ctx.js';
import { rel, E, lim, mis, sorte } from './tempo.js';
import { cor } from './gl.js';
import { FX } from './fx.js';
import { temFolha, folha } from './ator.js';
import { GRADE, GX, GY } from './mundo.js';
import { distE, angE, visao, poeEfeito, YV } from './combate.js';
import { uma } from './ritmo.js';
import { ALTOS } from './dados/altos.js';
import { missoes } from './missoes.js';
import { uvIcone } from './objetos.js';

const FOI = 1, BAU = 2, LUZ = 4;                       // o que já se fez em cada lugar alto (guardado em S.altos)
const PUXA = 8, LONGE = 6.2, PERTO = 1.9;              // recarga e alcance do puxão
const tem = (id, k) => !!((J.S?.altos?.[id] || 0) & k), marca = (id, k) => { const A = J.S.altos ??= {}; A[id] = (A[id] || 0) | k; };
const CORDA = [.8, .56, .33];

// corda esticada entre dois pontos do mundo, com o ferro na ponta
function corda() {
  const c = J.fx.add({ tipo: FX.corda, x: 0, y: 0, w: 1, h: .5, cor: '#ffffff', k: 1, g: 0, s: .115, rot: 0, uvr: [1, 0, 0, 0] }), p = J.fx.add({ tipo: FX.figura, x: 0, y: 0, w: .42, h: .42, cor: '#ffffff', m: J.objs.icT, uvr: uvIcone('gancho'), g: 1, s: 0, rot: 0 });
  return {
    poe(a, b, folga = 0) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, n = .42 + .58 * (J.mundo.sol ?? 1); c.x = (a.x + b.x) / 2; c.y = (a.y + b.y) / 2; c.w = d; c.rot = Math.atan2(dy, dx); c.g = dx < 0 ? -folga : folga; c.uvr = [d, 0, 0, 0]; c.cor = CORDA.map(v => v * n); p.x = b.x; p.y = b.y; p.rot = c.rot + 1.5708; p.g = .5 + .5 * n; },
    tira() { J.fx.tira(c); J.fx.tira(p); },
  };
}
const mao = h => ({ x: h.x + h.a.vira * .14, y: h.y - h.a.alto * .6 - (h.a.alt || 0) });
// o braço vai para trás e solta, com o desenho do lado para onde se lança
function gesto(h, w, solta) {
  const a = h.a, cx = Math.cos(w), cy = Math.sin(w), v = a.tem('fa') && Math.abs(cy) > Math.abs(cx) * 1.1 ? cy > 0 ? 'f' : 't' : '';
  if (v) { a.dir = v === 'f' ? 'frente' : 'costas'; a.pose = v + (solta ? 'b' : 'a'); } else { if (Math.abs(cx) > .08) a.vira = cx > 0 ? 1 : -1; a.dir = 'lado'; a.pose = solta && a.tem('gb') ? 'gb' : 'ga'; }
}
// o chão lá de cima: a mesma terra, com outra malha por onde se anda
function topo(z, A) {
  const g = new Uint8Array(GX * GY); for (const [x0, y0, x1, y1, r] of A.chao) for (let y = Math.min(y0, y1) - r; y <= Math.max(y0, y1) + r; y += GRADE) for (let x = Math.min(x0, x1) - r; x <= Math.max(x0, x1) + r; x += GRADE) { const dx = x1 - x0, dy = y1 - y0, k = lim(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (x > 0 && y > 0 && Math.hypot(x - x0 - dx * k, y - y0 - dy * k) <= r) g[(y / GRADE | 0) * GX + (x / GRADE | 0)] = 1; }
  const t = Object.create(z); t.g = g; t.ag = null; return t;      // lá em cima não há água onde pisar
}

export const gancho = {
  cd: 0, ap: [], tk: null,
  tem: () => !!J.S?.sinais.gancho,
  existe: id => { const A = ALTOS[id]; return !!A && (!A.se || A.se(J.S, missoes)); },
  subiu: id => tem(id, FOI), acesa: id => tem(id, LUZ), viu: id => tem(id, LUZ),
  conta: S => Object.values(S.altos || {}).filter(v => v & FOI).length,
  // argola, baú e lanterna: aparecem de longe para quem passa embaixo, antes mesmo de existir o gancho
  lista(z) {
    for (const f of this.ap.splice(0)) f(); this.T = null; const id = z.id, A = ALTOS[id], S = J.S; if (!A || J.x1 || !this.existe(id) || missoes.ativa('m0')) return [];
    const O = J.objs, obj = (q, p, tam, m = z.m(...p)) => { const a = O.atorObj(q, m, z, { tam }); if (A.fr) a.peF = 1e3; return a; }, da = z.m(...A.argola), db = z.m(...A.bau), dl = z.m(...A.luz), q = z.perto(...A.de), g = z.m(q.x, q.y), ha = temFolha('objetos') && folha('objetos').q.argola;
    const ar = { tipo: 'argola', x: da.x, y: da.y, raio: 0, ic: ha ? obj('argola', A.argola, .74) : O.icone('anel_runas', da, z, { h: .42, alt: .34, brilha: 0, boia: 0, frente: A.fr }) };
    ar.quadro = dt => { if (tem(id, FOI) || J.alto || distE(ar, J.heroi) > 9) return; if ((ar.t = (ar.t || 0) + dt) > 2.6) { ar.t = 0; for (let i = 0; i < 3; i++) J.fx.par({ x: da.x + sorte(0, .2), y: da.y - sorte(.3, .5), vy: -.05, tam: sorte(.05, .09), c: [1, .95, .8], tp: 5, dur: .7 }); } };
    const ba = { tipo: 'alto', x: db.x, y: db.y, raio: 0, ra: tem(id, BAU) ? 0 : .62, ic: obj(tem(id, BAU) ? 'bau2' : 'bau', A.bau, .62), rotulo: () => 'Abrir o baú', usa: () => this.abre(id, ba) };
    const la = { tipo: 'alto', x: dl.x, y: dl.y, raio: 0, ra: tem(id, LUZ) ? 0 : .6, ic: obj('lanterna', A.luz, 1.16), rotulo: () => 'Acender a lanterna', usa: () => this.acende(z, id, la) }, L = [ar, ba, la]; la.dl = dl; if (tem(id, LUZ)) L.push(this.chama(z, A, dl, 1));
    const de = { tipo: 'gancho', x: g.x, y: g.y, raio: 1.05, cor: '#c79bff', get anel() { return gancho.tem() && !tem(id, FOI); }, rotulo: () => gancho.tem() ? 'Lançar o gancho' : 'Olhar a argola', usa: () => gancho.tem() ? this.sobe(z) : this.olha(da) }; L.push(de); this.T = { id, z, A, ba, la, de }; return L;
  },
  // chama da lanterna de cima, com a luz que ela joga na pintura
  chama(z, A, m, ja) { const f = J.objs.facho(m, .8, .26, [1, .5, .12]); f.peF = A.fr ? 1e3 : 0; this.ap.push(z.acende(A.luz[0], A.luz[1] - 30, 0, 150, .6, [1.12, .7, .32])); if (ja) f.alfa = 1; else rel.anima(.6, k => f.alfa = k); return { tipo: 'decor', x: m.x, y: m.y, raio: 0, ic: f }; },
  // sem o gancho: dá para ver a argola, mas não para subir
  async olha(m) {
    if (J.trava) return; J.trava = 1; const f = J.foco = { x: m.x, y: m.y - .2 }; toca('ui_toque'); await rel.espera(.9); J.ui.nota(J.ui.svg('cadeado'), 'Uma argola lá no alto. Falta uma corda com gancho.', 2600); await rel.espera(1); if (J.foco === f) J.foco = null; J.trava = 0;
  },

  // ---- subir e descer
  async sobe(z) {
    const h = J.heroi, id = z.id, A = ALTOS[id], T = this.T; if (!T || J.trava || J.cena || J.alto || J.corrida || J.combate || J.chefe || h.caido || h.carga || h.disfarce || h.ocupado) return;
    J.montaria?.desce(); const a = h.a, q = z.perto(...A.de), p0 = z.m(q.x, q.y), p1 = z.m(...A.em), g = z.m(...A.argola), R = { x: g.x + .11, y: g.y - .42 }, S = J.S, k0 = this.tk = {}, vale = () => this.tk === k0 && J.S === S, X = h.x, Y = h.y, w = Math.atan2((R.y - p0.y) / YV, R.x - p0.x); let c = null;
    J.trava = 1; h.tk++; h.ocupado = 'gancho'; h.mx = h.my = 0; const some = () => { c?.tira(); if (this.tk === k0) this.tk = null; };
    a.olha(R.x - X, R.y - Y); await rel.anima(.18, k => { if (!vale()) return; h.x = mis(X, p0.x, k); h.y = mis(Y, p0.y, k); }); if (!vale()) return some(); gesto(h, w, 0); a.estica(.95, 1.06, .2); await rel.espera(.24); if (!vale()) return some();
    gesto(h, w, 1); a.estica(1.07, .94, .18); toca('flecha', { forca: .8, tom: .8 }); c = corda(); const d = Math.hypot(R.x - p0.x, R.y - p0.y);
    await rel.anima(.14 + d * .032, k => { if (!vale()) return; const m = mao(h); c.poe(m, { x: mis(m.x, R.x, k), y: mis(m.y, R.y, k) - Math.sin(k * 3.14) * .3 }, .55 * (1 - .4 * k)); }, E.lin); if (!vale()) return some();
    toca('bloqueio', { forca: .7, tom: 1.25, pan: pan(R.x) }); toca('sino', { forca: .16, tom: 1.7 }); J.fx.faiscas(R.x, R.y, '#ffd9a0', 14, .9); J.mundo.treme(.012); await rel.anima(.16, k => { if (vale()) c.poe(mao(h), R, .33 * (1 - k)); }, E.sai); if (!vale()) return some();
    a.estica(1.1, .88, .16); await rel.espera(.1); if (!vale()) return some(); toca('esquiva', { forca: .8, tom: .9 }); J.fx.poeira(h.x, h.y, 8, z.l.poeira); a.pose = a.tem('dash') ? 'dash' : null; a.dir = 'lado'; a.vira = p1.x >= p0.x ? 1 : -1; a.peF = 1e3; const V = Math.hypot(p1.x - p0.x, p1.y - p0.y), alto = .4 + V * .1;
    for (const o of J.grupo) if (o !== h) { o.fora = 1; o.vv = o.mx = o.my = 0; if (o.ocupado) { o.tk++; o.ocupado = null; } o.a.pose = null; }
    J.alto = { id, z, h, A, chao: topo(z, A), voa: 1 }; J.mundo.cam.alvoZoom = J.zoomBase * .8;
    await rel.anima(lim(.36 + V * .065, .46, .86), k => { if (!vale()) return; h.x = mis(p0.x, p1.x, k); h.y = mis(p0.y, p1.y, k); a.alt = Math.sin(k * 3.1416) * alto; a.sombraF = Math.max(0, 1 - k * 7, k * 7 - 6); a.rot = -a.vira * .3 * Math.sin(k * 3.1416); c.poe(mao(h), R, 0); }, k => k * k * (3 - 2 * k)); if (!vale()) return some();
    c.tira(); c = null; this.tk = null; h.poeXY(p1.x, p1.y); h.zona = a.zona = J.alto.chao; a.alt = a.rot = 0; a.sombraF = 1; a.pose = null; a.peF = A.fr ? 1e3 : undefined; h.ocupado = null; a.estica(1.16, .82, .3); toca('impacto', { forca: .35, tom: .8 }); J.fx.poeira(h.x, h.y, 8, z.l.poeira); J.alto.voa = 0; J.trava = 0; J.trilha.length = 0;
    if (!tem(id, FOI)) { marca(id, FOI); if (A.sino) toca('sino', { forca: .5, atraso: .2 }); toca('nivel', { forca: .45, atraso: .15 }); J.ui.nomeGrande(A.nome, '', 0, 1); this.xp(12, 5); } J.jogo.salva(); missoes.usou('alto', id);
  },
  async desce() {
    const T = J.alto; if (!T || T.voa || J.trava) return; const { h, z, A } = T, a = h.a, q = z.perto(...A.de), p1 = z.m(q.x, q.y), p0 = { x: h.x, y: h.y }, S = J.S, k0 = this.tk = {}, vale = () => this.tk === k0 && J.S === S && J.alto === T; J.trava = 1; T.voa = 1; h.tk++; h.ocupado = 'gancho'; h.mx = h.my = 0;
    a.vira = p1.x >= p0.x ? 1 : -1; a.dir = 'lado'; a.estica(1.08, .9, .14); await rel.espera(.1); if (!vale()) return; a.pose = a.tem('dash') ? 'dash' : null; a.peF = 1e3; toca('esquiva', { forca: .7, tom: .85 }); const V = Math.hypot(p1.x - p0.x, p1.y - p0.y), alto = .45 + V * .06; J.mundo.cam.alvoZoom = J.zoomBase;
    await rel.anima(lim(.34 + V * .055, .44, .8), k => { if (!vale()) return; h.x = mis(p0.x, p1.x, k); h.y = mis(p0.y, p1.y, k); a.alt = Math.sin(k * 3.1416) * alto; a.sombraF = Math.max(0, 1 - k * 7, k * 7 - 6); a.rot = a.vira * .22 * Math.sin(k * 3.1416); }, k => .35 * k + .65 * k * k); if (!vale()) return;
    this.tk = null; this.volta(); h.poeXY(p1.x, p1.y); a.estica(1.2, .78, .34); toca('impacto', { forca: .45, tom: .75 }); J.fx.poeira(h.x, h.y, 12, z.l.poeira); J.fx.onda(h.x, h.y, '#e8dcc0', .8, .35); J.trava = 0; J.jogo.salva(); J.objs.refaz();
  },
  // tudo volta ao normal: pouso, viagem, queda, troca de herói
  volta() {
    const T = J.alto; if (!T) return; J.alto = null; this.tk = null; const h = T.h, a = h.a; if (h.zona === T.chao) h.zona = T.z; a.zona = h.zona; a.alt = a.rot = 0; a.sombraF = 1; a.peF = undefined; if (h.ocupado === 'gancho') { h.ocupado = null; a.pose = null; }
    for (const o of J.grupo) { if (o.zona === T.chao) o.zona = o.a.zona = T.z; if (o !== h) o.fora = 0; } J.trilha.length = 0; if (!J.cena) J.mundo.cam.alvoZoom = J.zoomBase;
  },
  // o grupo saiu do lugar no meio de tudo
  cai() { if (!J.alto) { if (this.tk) { this.tk = null; const h = J.heroi; if (h?.ocupado === 'gancho') { h.ocupado = null; h.a.pose = null; } J.trava = 0; } return; } this.volta(); },
  // lá em cima só dá para mexer no baú, na lanterna ou descer
  perto() { const T = J.alto, O = this.T, h = J.heroi; if (T.voa || !O) return null; let m = null, md = 1; for (const o of [O.ba, O.la]) { if (!o.ra) continue; const d = distE(o, h) / o.ra; if (d < md) { md = d; m = o; } } return m || (T.sai ??= { tipo: 'alto', get x() { return O.de.x; }, get y() { return O.de.y; }, rotulo: () => 'Descer', usa: () => gancho.desce() }); },
  quadro() { const T = J.alto; if (T && !T.voa && (J.heroi !== T.h || J.mundo.atual !== T.z)) { const n = J.heroi, m = T.z.m(...T.A.de); this.volta(); if (J.mundo.atual === T.z) { T.h.poeXY(m.x, m.y); n.zona = n.a.zona = T.z; n.poeXY(m.x, m.y); } } },
  // onde salvar quando se está no alto: embaixo, de onde se lança
  onde() { const T = J.alto; if (!T) return null; const q = T.z.perto(...T.A.de); return { x: q.x, y: q.y }; },

  // ---- o que há lá em cima
  xp(a, b) { missoes.xpGrupo(a + Math.max(...J.grupo.map(h => h.s.nv)) * b); },
  abre(id, o) {
    if (!o.ra) return; o.ra = 0; const S = J.S, n = Object.values(S.altos || {}).filter(v => v & BAU).length, nv = J.objs.nv(o) + 1; marca(id, BAU); S.estat.baus++; o.ic.pose = 'bau2'; o.ic.estica(1.2, .8, .4); toca('bau', { pan: pan(o.x) }); toca('nivel', { forca: .4, atraso: .1 });
    J.fx.coluna(o.x, o.y, '#c79bff', .8, 1); J.fx.faiscas(o.x, o.y - .3, '#ffd76a', 26, 1.3); J.objs.cai(o.x, o.y, { it: J.tesouro.premio(n < 2 ? 3 : 4, nv) }); J.objs.chao[J.objs.chao.length - 1].ic.frente = 1; J.jogo.salva();
  },
  async acende(z, id, o) {
    if (!o.ra || J.trava) return; o.ra = 0; const S = J.S, T = J.alto, A = ALTOS[id], { x, y } = o; J.trava = 1; toca('fogo'); const h = J.heroi; h.a.pose = h.a.tem('mag') ? 'mag' : 'ga'; h.ocupado = 'usa'; await rel.espera(.45); h.a.pose = null; h.ocupado = null; if (J.S !== S || J.alto !== T) { J.trava = 0; return; }
    marca(id, LUZ); J.objs.lista.push(this.chama(z, A, o.dl)); toca('memoria'); const pe = A.fr ? 1e3 : 0; for (const [t, c, d] of [[3.6, '#ffd76a', 1.2], [2, '#fff2c0', .8]]) J.fx.efeito('onda', x, y, t * 2, t * 2, c, d, { chao: 1, pe }, E.sai); J.fx.coluna(x, y - .5, '#ffe9a8', .9, 1.4); J.fx.faiscas(x, y - .7, '#ffd76a', 30, 1.4, { tp: 5 }); await rel.espera(1); if (J.alto !== T) { J.trava = 0; return; } J.trava = 0;
    await missoes.cena(async c => { J.mundo.cam.alvoZoom = J.zoomBase * .8; const L = []; if (!S.sinais.riscado) { S.sinais.riscado = 1; L.push(['narra', '', 'Alguém riscou a pedra com capricho, letra por letra.']); } L.push(['narra', '', A.frase]); await c.fala(L); await this.vista(z, id); });
    if (J.alto === T) J.mundo.cam.alvoZoom = J.zoomBase * .8; this.xp(20, 9); missoes.usou('luzalto', id); J.ui.grupo(); J.jogo.salva();
  },
  // do alto se vê o que ficou para trás naquela terra: a câmera passa por até três e tudo fica no mapa
  async vista(z, id) {
    const S = J.S, h = J.heroi, B = (z.l.baus || []).filter(b => !S.baus.includes(b.id)).map(b => ({ x: b.x, y: b.y, c: '#ffcf5a' })), C = (z.l.lascas || []).map(([x, y], i) => ({ x, y, c: '#ffc66a', k: id + i })).filter(q => !S.lascas.includes(q.k)), L = B.concat(C); if (!L.length) { J.ui.nota(J.ui.svg('visto'), 'Daqui de cima, nada ficou para trás', 2400); return; }
    const p = z.p(h.x, h.y); L.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); J.mundo.cam.alvoZoom = J.zoomBase * .92;
    for (const q of L.slice(0, 3)) { const m = z.m(q.x, q.y); J.foco = { x: m.x, y: m.y - .3 }; await rel.espera(.62); toca('cristal', { forca: .45, tom: 1.2 }); J.fx.coluna(m.x, m.y, q.c, .8, .9); await rel.espera(.42); }
    J.foco = null; J.ui.nota(J.ui.svg('mapa'), `Marcados no mapa: baús ${B.length}, lascas ${C.length}`, 2800); await rel.espera(.4);
  },

  // ---- na luta: atacar com ninguém ao alcance puxa o inimigo leve que estiver na mira
  puxa(h, g) {
    if (!this.tem() || !J.combate || J.t < this.cd || J.x1 || J.duelo || g.tiro || h.forma) return false; const e = J.entrada, l = Math.hypot(e.x, e.y), w = l > .3 ? Math.atan2(e.y / YV, e.x) : h.ang; let m = null, md = 1e9;
    for (const v of J.inimigos) { if (v.morto || !v.acordado || v.escondido || v.chefe || v.fixo || v.peso > 1.3 || v.noAr || v.invul > 0 || v.pazT > 0 || v.marca || v.cg || v.est === 'volta') continue; const d = distE(h, v); if (d < PERTO || d > LONGE) continue; const f = Math.abs(((angE(h, v) - w + 9.4248) % 6.2832) - 3.1416); if (f > (l > .3 ? .55 : 1) || !visao(h.zona, h.x, h.y, v.x, v.y)) continue; const k = d + f * 2; if (k < md) { md = k; m = v; } }
    if (!m) return false; this.cd = J.t + PUXA; this.laca(h, m); return true;
  },
  async laca(h, v) {
    const tk = ++h.tk, a = h.a, w = angE(h, v), meio = () => ({ x: v.x, y: v.y - v.a.voa - v.a.alto * .5 }), vale = () => tk === h.tk && !h.caido && !v.morto; h.ocupado = 'golpe'; h.fila = 0; h.ang = w; gesto(h, w, 0); await rel.espera(.09); if (!vale()) return this.fimLaco(h, tk);
    gesto(h, w, 1); toca('flecha', { forca: .6, tom: .9, pan: pan(h.x) }); const c = corda(), d = distE(h, v); await rel.anima(.05 + d * .022, k => { const m = mao(h), q = meio(); c.poe(m, { x: mis(m.x, q.x, k), y: mis(m.y, q.y, k) }, .22); }, E.lin); if (!vale()) { c.tira(); return this.fimLaco(h, tk); }
    toca('bloqueio', { forca: .4, tom: 1.3, pan: pan(v.x) }); poeEfeito(v, 'atordoar', .85); v.kx = v.ky = 0; const q = meio(); J.fx.faiscas(q.x, q.y, '#ffe0a0', 9, .8); const x0 = v.x, y0 = v.y, x1 = h.x + Math.cos(w) * (.72 + v.r), y1 = h.y + Math.sin(w) * (.72 + v.r) * YV;
    await rel.anima(.12 + d * .028, k => { if (v.morto) return; const x = mis(x0, x1, k), y = mis(y0, y1, k); if (v.zona.livre(x, y)) { v.x = x; v.y = y; } v.a.incl = -.2 * v.a.vira * Math.sin(k * 3.14); if (Math.random() < .5) J.fx.poeira(v.x, v.y, 1, v.zona.l.poeira); c.poe(mao(h), meio(), .1 * (1 - k)); }, E.entra); c.tira(); v.a.incl = 0;
    uma('puxao', 'Gancho: ataque de longe e ele puxa o inimigo.'); this.fimLaco(h, tk); if (h === J.heroi && !v.morto && !h.ocupado && !J.trava) h.ataca(v);
  },
  fimLaco(h, tk) { if (tk === h.tk) { h.ocupado = null; h.a.pose = null; } },
};
J.gancho = gancho;
