// O que existe no chão do mundo: baús, ervas, lascas da Aurora, pedras de runa, moradores, moedas e itens caídos.
import { lampada } from './lampada.js';
import { nasce, vive } from './vida.js';
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, dist, sorte, escolhe, lim, segue } from './tempo.js';
import { Ator, temFolha } from './ator.js';
import { tex } from './carga.js';
import { cor, G } from './gl.js';
import { distE, YV } from './combate.js';
import { GRADE, GX, MAIOR } from './mundo.js';
import { COISAS, BASES, sorteiaEquip, gera, LENDARIOS, COR_RARO, sorteiaRaro } from './dados/itens.js';
import { LUGARES } from './dados/lugares.js';
import { portasDe } from './dados/interiores.js';
import { missoes, NPCS } from './missoes.js';
import { luzes } from './luzes.js';
import { vila } from './vila.js';
import { tesouro } from './tesouro.js';
import { TOTENS } from './dados/totens.js';

const UI = __ICONES__;
// ícone que substitui o que ainda não tem desenho próprio
const TROCA = { fenix: 'sangue_dragao', placa: 'g_escudo', couro: 'a_baterias', manto: 'grimorio_aurora', lasca: 'i_pingentes' };
export const nomeIcone = n => UI.ic.i[n] !== undefined ? n : UI.ic.i[TROCA[n]] !== undefined ? TROCA[n] : 'anel_runas';
export function uvIcone(n) { const q = UI.ic, i = q.i[nomeIcone(n)]; return [(i % q.cols) / q.cols, Math.floor(i / q.cols) / q.lin, 1 / q.cols, 1 / q.lin]; }

class Icone {          // figura pequena no chão, entra na mesma ordem dos personagens
  constructor(nome, x, y, z, o = {}) { Object.assign(this, { nome, x, y, zona: z, h: .42, alt: 0, voa: 0, ordem: 0, alfa: 1, t: Math.random() * 9, cor: '#ffd76a', brilha: .5, boia: .04 }, o); this.alto = this.h; this.uv = uvIcone(nome); this.c = cor(this.cor); }
  pintaSombra() { if (this.brilha) J.fx._pinta([{ tipo: 11, x: this.x, y: this.y, w: this.h * 2.4, h: this.h * 2.4, cor: this.c, k: this.brilha * this.alfa * (.75 + .25 * Math.sin(J.t * 3 + this.t)), chao: 1 }]); }
  pinta() { const b = Math.sin(J.t * 2.4 + this.t) * this.boia; J.fx._pinta([{ tipo: 14, x: this.x, y: this.y - this.h * .55 - this.alt - b, w: this.h, h: this.h, cor: this.c, m: objetos.icT, uvr: this.uv, alfa: this.alfa, g: 1, s: 0, pe: this.frente ? 1e3 : this.y }]); }
}
// chama em pé no chão: quem passa na frente cobre, quem passa atrás aparece por trás
class Labareda {
  constructor(m, h, c, luz = .3, pe = 1) { Object.assign(this, { x: m.x, y: m.y, h, c, luz, pe, alto: h, voa: 0, ordem: 0, alfa: 0, s: Math.random() * 50 }); }
  pintaSombra() { if (this.luz && !J.breu) J.fx._pinta([{ tipo: 11, x: this.x, y: this.y, w: this.h * 2, h: this.h * 2, cor: this.c, k: this.luz * this.alfa * (.8 + .2 * Math.sin(J.t * 7 + this.s)), chao: 1 }]); }
  pinta() { if (J.breu) return; J.fx._pinta([{ tipo: 23, x: this.x, y: this.y - this.h * .48, w: this.h * .84, h: this.h, cor: this.c, k: 1, s: this.s, alfa: this.alfa, pe: this.pe ? this.y : 0 }]); }
}
// luz de lampião: chama pequena no alto e um círculo claro no chão
class Facho {
  constructor(m, alt, h, c) { Object.assign(this, { x: m.x, y: m.y + .012, alt, h, c, alto: alt, voa: 0, ordem: 0, alfa: 0, s: Math.random() * 50 }); }
  pintaSombra() { if (J.breu) return; J.fx._pinta([{ tipo: 11, x: this.x, y: this.y, w: 5, h: 5, cor: this.c, k: .3 * this.alfa * (1 - .8 * (J.mundo.sol ?? 0)) * (.93 + .07 * Math.sin(J.t * 5 + this.s)), chao: 1, pe: this.peF }]); }
  pinta() { if (J.breu) return; const y = this.y - this.alt, k = this.alfa * (.9 + .1 * Math.sin(J.t * 6 + this.s)) * (1 - .6 * (J.mundo.sol ?? 0)); const pe = this.peF || this.y; J.fx._pinta([{ tipo: 23, x: this.x, y: y - this.h * .48, w: this.h * .84, h: this.h, cor: this.c, k: 1, s: this.s, alfa: this.alfa, pe }, { tipo: 11, x: this.x, y: y - this.h * .4, w: 1.5, h: 1.5, cor: this.c, k: .62 * k, pe }]); }
}
export const FRIO = [.12, .5, 1], LUZ_FRIA = [.28, .72, 1.05];
class Npc {
  constructor(d, z) { this.d = d; this.id = d.id; this.npc = 1; this.zona = z; const q = z.perto(d.x, d.y), m = z.m(q.x, q.y); this.x = m.x; this.y = m.y; const a = this.a = new Ator(temFolha(d.arte) ? d.arte : 'guerreiro', { tam: d.tam || 1, cor: d.cor || '#ffd76a', anim: d.anim || 'heroi' }); a.x = this.x; a.y = this.y; a.zona = z; a.vira = d.vira || 1; a.dir = d.heroi || d.lut ? 'lado' : 'frente'; if (d.pose) a.pose = d.pose; if (d.alfa) a.alfa = d.alfa; if (d.invis) { a.alfa = 0; a.sombraF = 0; } this.r = .3; this.raio = 1.15; nasce(this); }
  quadro(dt) { vive(this, dt); this.a.quadro(dt); }
  rotulo() { return 'Falar com ' + this.d.nome; }
  usa() { missoes.conversa(this); }
}

export const objetos = {
  lista: [], chao: [], icT: null,
  async prepara() { const t = await tex('icones.webp', { mip: true }); this.icT = t.t; },
  // acende uma chama pintada; devolve o jeito de apagar
  labareda(m, h = 1, c = [1, .4, .07], luz, pe) { const l = new Labareda(m, h, c, luz, pe); J.extras.push(l); rel.anima(.5, k => l.alfa = k); return () => { const a = l.alfa; rel.anima(.35, k => { l.alfa = a * (1 - k); l.h = h * (1 - .5 * k); }).then(() => { const i = J.extras.indexOf(l); if (i >= 0) J.extras.splice(i, 1); }); }; },
  // ---- monta o lugar
  povoa(z) {
    const S = J.S; this.z = z; this.abre(z); vila.bloqueia(z); this.lista = []; this.chao.length = 0; J.npcs = []; const l = z.l;
    for (const b of l.baus || []) this.lista.push(this.bau(z, b, S.baus.includes(b.id)));
    const tz = tesouro.poe(z); if (tz) this.lista.push(tz, tz.luzes);
    (l.ervas || []).forEach(([t, x, y], i) => { const ch = z.id + '.' + i; if ((S.colhidos[ch] || 0) > S.tempo) return; const q = z.perto(x, y), m = z.m(q.x, q.y); this.lista.push({ tipo: 'erva', ch, coisa: t, x: m.x, y: m.y, raio: .62, auto: 1, ic: new Icone(t, m.x, m.y, z, { h: .4, cor: '#9dff8a', brilha: .35 }) }); });
    (l.lascas || []).forEach(([x, y], i) => { const id = z.id + i; if (S.lascas.includes(id)) return; const q = z.perto(x, y), m = z.m(q.x, q.y), a = temFolha('objetos') ? this.atorObj('lasca', m, z, { voa: .18, anim: 'flutua', tam: .62 }) : new Icone('lasca', m.x, m.y, z, { h: .5, cor: '#ffc66a', brilha: .9, boia: .08, alt: .15 }); this.lista.push({ tipo: 'lasca', id, x: m.x, y: m.y, raio: .7, auto: 1, ic: a }); });
    if (!missoes.ativa('m0')) (TOTENS[z.id] || []).forEach(([x, y], i) => this.totem(z, x, y, z.id + i));
    if (l.pedra && !missoes.ativa('m0')) { const m = z.m(l.pedra[0], l.pedra[1]), q = z.perto(l.pedra[0], l.pedra[1] + 12), g = z.m(q.x, q.y); this.lista.push({ tipo: 'pedra', x: g.x, y: g.y, px: m.x, py: m.y, raio: 1.05, rotulo: () => S.pedras.includes(z.id) ? 'Usar a pedra das runas' : 'Acender a pedra das runas', usa: () => this.usaPedra(z) }); }
    this.lista.push(...luzes.lista(z), ...J.gancho.lista(z), ...J.pulo.lista(z), ...J.pista.lista(z)); for (const p of portasDe(z.id)) if (J.mundo.z[p.para]) this.lista.push(this.porta(z, p));
    for (const d of Object.values(NPCS)) { const q = missoes.onde(d); if (q && q.z === z.id) J.npcs.push(new Npc(q, z)); } this.desenfeita(); this.refaz();
  },
  // pontes e estradas que ficaram fechadas por um fiapo na medição do chão
  abre(z) {
    if (z.abertos || !z.l.abre) return; z.abertos = 1; const q = GRADE;
    for (const [x0, y0, x1, y1, r] of z.l.abre) for (let y = Math.min(y0, y1) - r; y <= Math.max(y0, y1) + r; y += q) for (let x = Math.min(x0, x1) - r; x <= Math.max(x0, x1) + r; x += q) { const dx = x1 - x0, dy = y1 - y0, k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - x0 - dx * k, y - y0 - dy * k) <= r) { const i = (y / q | 0) * GX + (x / q | 0); z.g[i] = z.fixo[i] = 1; } }
  },
  // porta de um interior: já busca o lugar quando o herói chega perto
  porta(z, p) { const q = z.perto(p.x, p.y), m = z.m(q.x, q.y), N = J.mundo.z[p.para], o = { tipo: 'porta', para: p.para, x: m.x, y: m.y, get some() { return p.oculta && missoes.trancado(p); }, get raio() { return this.some ? 0 : 1; }, rotulo: () => p.rotulo, usa: () => J.jogo.entra(p) }; o.quadro = () => { if (!N.pronta && !o.indo && distE(o, J.heroi) < 5) { o.indo = 1; N.carrega().catch(() => o.indo = 0); } }; return o; },
  // a barricada dos goblins na estrada do oeste: cai junto com Gorbak
  barreira(z) {
    if (z.id !== 'vale' || !temFolha('objetos')) return; const caiu = J.S.chefes.includes('gorbak') || missoes.feita('m3'), L = this.lista.filter(o => o.tipo === 'barreira'), R = [30, 540, 98, 690];
    if (caiu) { if (!L.length) return; z.bloqueia(...R, 0); for (const o of L) { J.fx.poeira(o.x, o.y, 14); J.fx.faiscas(o.x, o.y - .4, '#caa46a', 18, 1.2, { ad: 0 }); } this.lista = this.lista.filter(o => o.tipo !== 'barreira'); return; }
    if (L.length) return; z.bloqueia(...R); for (const [x, y] of [[54, 598], [60, 658]]) { const m = z.m(x, y); this.lista.push({ tipo: 'barreira', x: m.x + .45, y: m.y, raio: 1.1, ic: this.atorObj('barricada', m, z, { tam: .86 * MAIOR }), rotulo: () => 'Olhar a barricada', usa: () => { toca('ui_erro'); J.ui.aviso('A barricada dos goblins fecha a estrada. Enquanto Gorbak mandar, ninguém passa.', '#ffb07a'); } }); }
  },
  // pontos de missão mudam com a história
  refaz() { const z = this.z; if (!z) return; this.barreira(z); vila.refaz(z); this.enfeita(z); this.lista = this.lista.filter(o => o.tipo !== 'ponto'); for (const p of missoes.pontos(z)) this.lista.push(p); for (const d of Object.values(NPCS)) { const i = J.npcs.findIndex(n => n.id === d.id), q = missoes.onde(d), deve = q && q.z === z.id, v = J.npcs[i], mudou = deve && (i < 0 || v.d.x !== q.x || v.d.y !== q.y || temFolha(q.arte) && v.a.arte !== q.arte); if (i >= 0 && (!deve || mudou)) J.npcs.splice(i, 1); if (mudou) J.npcs.push(new Npc(q, z)); } },
  // enfeites que mudam com a história: lampiões acesos ou não, tochas que ficam azuis
  enf: {}, desenfeita() { for (const k in this.enf) this.enf[k].tira?.(); this.enf = {}; },
  enfeita(z) {
    const S = J.S, poe = (k, v, faz) => { if (this.enf[k]?.v === v) return; this.enf[k]?.tira?.(); this.enf[k] = { v, tira: v ? faz() : null }; };
    (z.l.decor || []).forEach((d, i) => { const on = !d.se || d.se(S, missoes), luz = on ? d.luz?.(S, missoes) : null, m = z.m(d.x, d.y); poe('d' + i, on ? 1 : 0, () => { const o = { tipo: 'decor', x: m.x, y: m.y, raio: 0, ic: d.icone ? this.icone(d.icone, m, z, { h: d.h || .3, alt: d.alt || 0, brilha: 0, boia: 0 }) : this.atorObj(d.q, m, z, { tam: d.tam || 1, anim: d.anim || 'parado' }) }; this.lista.push(o); return () => { this.lista = this.lista.filter(q => q !== o); }; });
      poe('l' + i, luz || 0, () => { const f = new Facho(m, d.alt * (d.tam || 1), .27, luz === 'azul' ? FRIO : [1, .5, .12]), o = { tipo: 'decor', x: m.x, y: m.y, raio: 0, ic: f }, ap = z.acende(d.x, d.y - 40, 0, 1, luz === 'azul' ? .6 : .56, luz === 'azul' ? LUZ_FRIA : [1.12, .7, .32]), l = z.luzes[z.luzes.length - 1]; l.r = luz === 'azul' ? 120 : 190; l.y = d.y - 34; l.f = .4; this.lista.push(o); rel.anima(.6, k => f.alfa = k); return () => { this.lista = this.lista.filter(q => q !== o); ap(); }; }); });
    const frio = z.l.frio?.(S, missoes); z.f0.forEach((f, i) => poe('f' + i, frio && frio(i) ? 1 : 0, () => { const l = z.lf[i], c = l.c, k = z.fogos.indexOf(f), [x, y, t = 1] = f; if (k >= 0) z.fogos.splice(k, 1); l.c = LUZ_FRIA; const ap = this.labareda(z.m(x, y + 11 * t + 3), .95 * t * MAIOR, FRIO, 0, 0); return () => { if (!z.fogos.includes(f)) z.fogos.push(f); l.c = c; ap(); }; }));
  },
  fenda(m, z) { if (temFolha('objetos') && Ator) { const a = this.atorObj('fenda', m, z, { anim: 'flutua', tam: 1.5, cor: '#b47cff' }); return a; } return new Icone('o_orbe', m.x, m.y, z, { h: .8, cor: '#b47cff', brilha: 1, boia: .08, alt: .3 }); },
  icone(n, m, z, o) { return new Icone(n, m.x, m.y, z, o); }, facho(m, alt, h, c) { return new Facho(m, alt, h, c); },
  atorObj(q, m, z, o = {}) { const a = new Ator('objetos', { tam: 1, anim: 'parado', ...o }); a.x = m.x; a.y = m.y; a.zona = z; a.pose = q; return a; },
  bau(z, b, aberto) { const q = z.perto(b.x, b.y), m = z.m(q.x, q.y), o = { tipo: 'bau', id: b.id, s: b.s, x: m.x, y: m.y, raio: .85, aberto, rotulo: () => 'Abrir o baú' }; o.ic = temFolha('objetos') ? this.atorObj(aberto ? 'bau2' : 'bau', m, z, { tam: b.s === 'comum' ? .66 : .78 }) : new Icone('escudo_bastiao', m.x, m.y, z, { h: .5 }); o.usa = () => this.abreBau(o); if (aberto) { o.raio = 0; if (o.ic.claro) o.ic.claro = .8; } return o; },
  abreBau(o) {
    if (o.aberto) return; const S = J.S; o.aberto = 1; o.raio = 0; S.baus.push(o.id); S.estat.baus++; toca('bau', { pan: pan(o.x) }); const a = o.ic; if (a.estica) { a.pose = 'bau2'; a.estica(1.2, .8, .4); } J.fx.coluna(o.x, o.y, o.s === 'comum' ? '#ffd76a' : '#ff9a4a', .8, 1); J.fx.faiscas(o.x, o.y - .3, '#ffd76a', 26, 1.4); const nv = this.nv(o); this.moedas(o.x, o.y, Math.round((o.s === 'comum' ? 14 : 34) * (1 + nv * .22) * sorte(.8, 1.3)), 8);
    const L = []; if (o.s === 'comum') { L.push({ c: 'pocao', n: 1 + (Math.random() < .4 ? 1 : 0) }); if (Math.random() < .55) L.push({ it: sorteiaEquip(nv, .05, S.grupo) }); else L.push({ c: escolhe(['minerio', 'erva', 'antidoto']), n: 2 }); } else { L.push({ it: sorteiaEquip(nv + 1, .3, S.grupo) }); L.push({ c: escolhe(['elixir', 'fenix', 'pergaminho']), n: 1 }); L.push({ c: 'minerio', n: 2 + (nv / 6 | 0) }); } L.forEach((q, i) => this.cai(o.x, o.y, q, i)); missoes.usou('bau', o.id); J.jogo.salva();
  },
  nv(o) { const m = Math.max(...J.grupo.map(h => h.s.nv)), l = J.mundo.atual.l.nivel; return lim(m, l[0], l[1] + 6); },
  // totem de salvar: grava, cura e vira o lugar onde o grupo acorda se cair por aqui
  totem(z, x, y, id) {
    const S = J.S, q = z.perto(x, y), m = z.m(q.x, q.y), a = new Ator('marco', { anim: 'parado', tam: .92 }), on = () => S.totens?.includes(id); a.x = m.x; a.y = m.y; a.zona = z; a.claro = on() ? 1 : .55;
    this.lista.push({ tipo: 'totem', tid: id, x: m.x, y: m.y + .12, raio: 1.05, ic: a, get luz() { return on() ? [1.1, .8, .32, 1.9] : null; }, rotulo: () => 'Salvar o jogo', usa: () => {
      const novo = !on(); if (novo) (S.totens ??= []).push(id); S.volta = { z: z.id, x: q.x, y: q.y + 16 }; J.jogo.descansa(); J.jogo.salva(); toca(novo ? 'nivel' : 'cura', { forca: .6 }); rel.anima(.5, k => { a.claro = Math.max(a.claro, .55 + .45 * k); }); a.estica(.94, 1.08, .3); J.fx.coluna(m.x, m.y, '#ffd76a', .9, 1); J.fx.onda(m.x, m.y, '#ffe9a8', 1.5, .5); for (const h of J.grupo) J.fx.sobe(h.x, h.y, '#ffd76a', 8, .3); J.ui.nota('<b>✓</b>', 'Jogo salvo e vida cheia', 1700, 1);
    } });
  },
  usaPedra(z) { const S = J.S; if (!S.pedras.includes(z.id)) { S.pedras.push(z.id); toca('portal'); const l = z.l.pedra, m = z.m(l[0], l[1]); J.fx.coluna(m.x, m.y, '#7fd8ff', 1.3, 1.4); J.fx.circulo(m.x, m.y, '#7fd8ff', 1.6, 1.6); J.ui.aviso(`Pedra das runas acesa: agora dá para viajar até ${z.l.nome} pelo mapa.`, '#9fe4ff'); missoes.usou('pedra', z.id); } else toca('cura', { forca: .6 }); J.jogo.descansa(); for (const h of J.grupo) J.fx.sobe(h.x, h.y, '#7fd8ff', 8, .3); J.jogo.salva(); rel.espera(.6).then(() => J.ui.abre('mapa', { viaja: 1 })); },

  // ---- coisas que caem
  moedas(x, y, total, n = 5) { n = Math.max(1, Math.min(n, total)); for (let i = 0; i < n; i++) { const v = Math.max(1, Math.round(total / n)), w = Math.random() * 6.28, f = sorte(.5, 1.5); this.chao.push({ tipo: 'moeda', v, x, y, alt: .3, vx: Math.cos(w) * f, vy: Math.sin(w) * f * YV, va: sorte(1.6, 2.8), t: 0, gira: Math.random() }); } },
  cai(x, y, q, i = 0) { const w = sorte(.3, 2.8), f = sorte(.7, 1.2), z = J.mundo.atual, r = q.it?.r || (q.c === 'fenix' || q.c === 'elixir' ? 3 : 1), c = COR_RARO[r]; const ic = new Icone(q.it ? q.it.b : q.c, x, y, z, { h: q.it ? .46 : .36, cor: c, brilha: r > 1 ? .8 : .4 }); this.chao.push({ tipo: 'item', ...q, r, x, y, alt: .3, vx: Math.cos(w) * f, vy: Math.sin(w) * f * YV * .8, va: sorte(2.2, 3), t: -i * .06, ic }); },
  solta(v) {
    const d = v.d, k = 1 + (v.nv - 1) * .13, S = J.S; const [a, b] = d.ouro || [1, 3]; this.moedas(v.x, v.y, Math.max(1, Math.round(sorte(a, b) * (d.chefe ? 1 : k) * (v.elite ? 3 : 1))), v.chefe ? 14 : v.elite ? 8 : 3 + (Math.random() * 3 | 0)); let i = 0; for (const [c, p] of d.saque || []) if (Math.random() < Math.min(.9, p * (v.elite ? 1.8 : 1) * (missoes.pede(c) ? 1.7 : 1)))   /* o que uma missão pede cai mais */ this.cai(v.x, v.y, { c, n: v.elite ? 2 : 1 }, i++);
    const nv = v.nv; if (v.chefe) { const novo = !S.chefes.includes(v.id); this.cai(v.x, v.y, { it: sorteiaEquip(nv + 1, .45, S.grupo) }, i++); this.cai(v.x, v.y, { it: sorteiaEquip(nv + 1, .3, S.grupo) }, i++); if (novo && nv > 4) { const L = LENDARIOS.filter(b => (!BASES[b].de || S.herois[BASES[b].de]) && !S.mochila.some(q => q.b === b) && !Object.values(S.herois).some(h => Object.values(h.eq).some(q => q?.b === b))); if (L.length) this.cai(v.x, v.y, { it: gera(escolhe(L), nv + 1) }, i++); } this.cai(v.x, v.y, { c: 'fenix', n: 1 }, i++); } else if (Math.random() < (v.elite ? .7 : .05)) this.cai(v.x, v.y, { it: sorteiaEquip(nv, v.elite ? .22 : 0, S.grupo) }, i++); if (!v.chefe && Math.random() < .035) this.cai(v.x, v.y, { c: 'pocao', n: 1 }, i++);
  },
  pega(o) { if (o.tipo === 'moeda') { J.jogo.ganhaOuro(o.v, 0); toca('moeda', { forca: .35, tom: 1 + Math.random() * .2 }); } else if (o.it) { J.jogo.ganhaEquip(o.it); toca('item'); if (o.r >= 4) { J.fx.coluna(o.x, o.y, COR_RARO[o.r], .8, 1); toca('nivel', { forca: .5, atraso: .1 }); } } else { J.jogo.ganhaCoisa(o.c, o.n); toca('item', { forca: .5 }); } J.fx.faiscas(o.x, o.y - .2, o.tipo === 'moeda' ? '#ffd76a' : COR_RARO[o.r], o.tipo === 'moeda' ? 3 : 10, .6); },

  // ---- cada quadro
  quadro(dt) {
    // copa grande fica transparente quando alguém do grupo passa por trás dela
    for (const o of this.lista) if (o.tipo === 'decor') { const a = o.ic, H = (o.H ??= (a.d?.q?.[a.pose]?.h || 0) / (a.d?.un || 1) * (a.tam || 0)); if (!(H > 1.8)) continue; const q = J.grupo.some(h => h.y < a.y && h.y > a.y - H * .95 && Math.abs(h.x - a.x) < H * .44) ? .36 : 1; a.alfa += (q - a.alfa) * Math.min(1, dt * 7); }
    const h = J.heroi, z = J.mundo.atual;
    for (let i = this.chao.length - 1; i >= 0; i--) {
      const o = this.chao[i]; o.t += dt; if (o.t < 0) continue; if (o.va !== null) { o.va -= 9 * dt; o.alt += o.va * dt; const nx = o.x + o.vx * dt, ny = o.y + o.vy * dt; if (z.livre(nx, ny)) { o.x = nx; o.y = ny; } if (o.alt <= 0) { o.alt = 0; if (Math.abs(o.va) > 1.4) { o.va *= -.42; o.vx *= .5; o.vy *= .5; } else o.va = null; } }
      const al = h.caido ? vivos()[0] : h, d = al ? distE(o, al) : 9; if (o.t > .5 && al && (d < 1.9 || o.t > 9 || !J.combate && d < 7)) { const f = Math.min(1, dt * (o.puxa = (o.puxa || 2) + dt * 16)); o.x += (al.x - o.x) * f; o.y += (al.y - o.y) * f; o.alt = segue(o.alt, .35, 6, dt); o.va = null; if (d < .4) { this.chao.splice(i, 1); this.pega(o); continue; } } if (o.ic) { o.ic.x = o.x; o.ic.y = o.y; o.ic.alt = o.alt; }
    }
    for (const o of this.lista) { if (o.ic?.quadro) o.ic.quadro(dt); if (o.auto && !o.foi && distE(o, h) < o.raio) this.colhe(o); o.quadro?.(dt); if (o.tipo === 'lasca' && Math.random() < dt * 5) J.fx.par({ x: o.x + sorte(-.25, .25), y: o.y - sorte(.1, .8), vy: -.2, tam: sorte(.015, .035), c: [1, .8, .5], tp: Math.random() < .4 ? 5 : 0, dur: 1 }); }
  },
  colhe(o) {
    o.foi = 1; const S = J.S, i = this.lista.indexOf(o); rel.anima(.25, k => { if (o.ic) { o.ic.alt = (o.ic.alt || 0) + .03; o.ic.alfa = 1 - k; } }).then(() => { const j = this.lista.indexOf(o); if (j >= 0) this.lista.splice(j, 1); });
    if (o.tipo === 'erva') { S.colhidos[o.ch] = S.tempo + 420; J.jogo.ganhaCoisa(o.coisa, 1); toca('item', { forca: .6 }); J.fx.faiscas(o.x, o.y - .2, '#9dff8a', 12, .8, { tp: 2, ad: 0 }); missoes.xpGrupo(2 + J.mundo.atual.l.nivel[0], 1); }
    else if (o.tipo === 'lasca') { S.lascas.push(o.id); toca('nivel'); J.fx.coluna(o.x, o.y, '#ffc66a', 1, 1.3); J.fx.onda(o.x, o.y, '#ffc66a', 1.8, .8); J.fx.faiscas(o.x, o.y - .4, '#ffd9a0', 34, 1.6, { tp: 5 }); const n = S.lascas.length; J.ui.nota(J.ui.icone('lasca', 26), n % 5 ? `Lasca ${n} de 40` : `Lasca ${n} de 40: grupo mais forte`); for (const h of J.grupo) h.recalcula(); missoes.usou('lasca', o.id); J.jogo.salva(); }
  },
  maisPerto() { const h = J.heroi; if (!h || h.caido) return null; if (J.alto) return J.gancho.perto(); if (J.corrida) return J.pista.perto(); const z = J.inimigos.find(v => v.pazT > 0 && !v.morto && distE(v, h) < 1.7 + v.r); if (z && !h.disfarce) return z._ac ??= { tipo: 'paz', get x() { return z.x; }, get y() { return z.y; }, rotulo: 'Acalmar', usa: () => z.acalma() }; if (J.combate && !J.podeUsar) return null; let m = null, md = 9; for (const o of h.disfarce ? this.lista : [...this.lista, ...J.npcs]) { if (o.auto || !o.raio || h.disfarce && o.tipo !== 'ponto') continue; let d = distE(o, h) / o.raio; if (d >= 1) continue; if (o.obra) d -= .3; if (o.tipo === 'ponto' || o.anel || o.d && missoes.sinal(o.id)) d -= 1; /* o que é da missão vem antes de conversa solta */ if (d < md) { md = d; m = o; } } return m; },
  usa() { const o = this.maisPerto(); if (!o) return; J.heroi.a.olha(o.x - J.heroi.x, o.y - J.heroi.y); o.usa(); },

  // ---- desenho
  luzes() { lampada.luz(); J.montaria?.luz(); const h = J.heroi, esc = 1 - (J.mundo.sol ?? 1); if (h && esc > .05 && !(J.breu >= 1) && J.modo === 'jogo') J.mundo.luz(h.x, h.y - .35, J.S.coisas.vara ? 4.6 : 3.6, [1.05, .8, .5], (J.S.coisas.vara ? .86 : .72) * esc);     // lanterna do grupo à noite
    for (const o of this.lista) if (o.tipo === 'lasca') J.mundo.luz(o.x, o.y - .4, 1.4, [1, .7, .35], .5); else if (o.luz) J.mundo.luz(o.x, o.y - .3, o.luz[3] || 1.4, o.luz, .6); },
  pintaChao() {
    const S = J.S, z = J.mundo.atual, fx = J.fx, L = []; if (!S) return; const quieto = J.corrida || J.cena && (J.breu || z.id === 'breu' || z.id === 'ninho');   /* em Breu, as cenas ficam sem anéis no chão; na corrida, só a próxima lanterna tem anel */
    for (const o of this.lista) if (o.tipo === 'pedra' && !quieto) { const on = S.pedras.includes(z.id), t = J.t; L.push({ tipo: 3, x: o.px, y: o.py, w: 2.1 * MAIOR, h: 2.1 * MAIOR, cor: on ? [.4, .85, 1] : [.6, .62, .66], k: on ? .55 + .2 * Math.sin(t * 1.7) : .22, g: t * .15, chao: 1, m: fx.runas }); if (on && Math.random() < .12) fx.par({ x: o.px + sorte(-.6, .6), y: o.py + sorte(-.2, .3), vy: -sorte(.3, .7), tam: sorte(.015, .035), c: [.5, .9, 1], dur: 1.2 }); } else if (o.anel && o.raio && !quieto) L.push({ tipo: 15, x: o.x, y: o.y, w: 1.5, h: 1.5, cor: cor(o.cor || '#ffd76a'), k: 1, chao: 1, alfa: .7 + .3 * Math.sin(J.t * 3) });
    for (const o of this.lista) if (o.tipo === 'porta' && !o.some && !quieto) { const k = .5 + .5 * Math.sin(J.t * 2.2); L.push({ tipo: 11, x: o.x, y: o.y, w: 2.3, h: 2.3, cor: [1, .9, .66], k: .2 + .12 * k, chao: 1 }, { tipo: 15, x: o.x, y: o.y, w: 1.3, h: 1.3, cor: [1, .95, .82], k: 1, chao: 1, alfa: .38 + .2 * k }); }
    const al = missoes.alvo(); if (al && al.z === z.id && !al.npc && !al.semAnel && !quieto) { const m = z.m(al.x, al.y), r = al.r || .9; if (!L.some(q => q.tipo === 15 && Math.hypot(q.x - m.x, q.y - m.y) < .6)) L.push({ tipo: 15, x: m.x, y: m.y, w: r * 2, h: r * 2, cor: [1, .84, .42], k: 1, chao: 1, alfa: .5 + .25 * Math.sin(J.t * 3) }); } missoes.chao(L, z); fx._pinta(L); if (J.terra) { J.terra.sinais = L.filter(q => q.tipo === 19); J.terra.itens = this.lista.filter(o => o.ic && o.tipo !== 'decor').concat(this.chao); }
  },
  atores() { const L = []; for (const o of this.lista) if (o.ic) L.push(o.ic); for (const o of this.chao) if (o.ic && o.t >= 0) L.push(o.ic); return L.concat(missoes.atores()); },
  pintaAlto() { const L = []; for (const o of this.chao) if (o.tipo === 'moeda' && o.t >= 0) { const s = .17, w = Math.abs(Math.cos((J.t + o.gira) * 5)) * .85 + .15; L.push({ tipo: 18, x: o.x, y: o.y - .1 - o.alt, w: s * w, h: s, cor: [1, .8, .3], k: 1, pe: o.y }); } if (L.length) J.fx._pinta(L); },
  marcas() { if (J.cena || J.corrida || J.modo !== 'jogo') return; const fx = J.fx; for (const n of J.npcs) { const m = missoes.sinal(n.id); if (m) fx.rotulo(['m' + m.s], n.x, n.y - n.a.alto - .3 + Math.sin(J.t * 3) * .04, m.c, 1.3); } for (const o of this.lista) if (o.tipo === 'ponto' && o.raio && !o.semSinal) fx.rotulo(['m!'], o.x, o.y - (o.altura || .9) + Math.sin(J.t * 3) * .04, o.cor || '#ffd76a', 1.1); },
};
