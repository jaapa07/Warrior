// Etapas do capítulo 10: ficar quieto no escuro, guiar mariposas com a lamparina, ganhar a confiança do cervo, cavalgar, abrir porteiras e andar atrás de sinos.
import { J, toca, pan } from './ctx.js';
import { rel, sorte, lim, escolhe, segue } from './tempo.js';
import { distE, angE, YV } from './combate.js';
import { Figurante } from './aliado.js';
import { GENTE } from './dados/gente.js';
import { lampada } from './lampada.js';
import { montaria, novoCervo, novaGalhada } from './montaria.js';
import { caminho, mede, trilha, em } from './caminho.js';
import { balao } from './balao.js';
import { cor } from './gl.js';
import { tex } from './carga.js';

const OURO = '#ffd76a';
const ponto = (z, x, y) => { const q = z.perto(x, y); return z.m(q.x, q.y); };
const med = (r, o) => { r.med = 1; J.ui.medidor(o); };
const tiraX = a => { const i = J.extras.indexOf(a); if (i >= 0) J.extras.splice(i, 1); };
const parado = h => (h.vv || 0) < .35;
// quem fala no balão: alguém do grupo, ou o herói se ele não estiver aqui
const quem = id => J.grupo.find(h => h.id === id && !h.caido) || J.aliados.find(a => a.id === id) || J.figuras.find(f => f.id === id) || J.npcs.find(n => n.id === id) || J.heroi;

// ---- mariposas de asa de cinza: oito quadros do bater de asas, tirados da mesma pintura da Mariposa-Mãe
let FOLHA = null; const folha = () => { if (FOLHA === null) { FOLHA = 0; tex('fx_mariposas.webp', { mip: true }).then(t => { FOLHA = t; }, () => {}); } return FOLHA; };
class Mariposa {
  constructor(m, z, o = {}) { Object.assign(this, { x: m.x, y: m.y, zona: z, alt: .8, voa: 0, ordem: 0, alfa: 0, alto: .3, tam: sorte(.15, .22), t: Math.random() * 9, w: Math.random() * 6.28, r: sorte(.25, .8), v: sorte(1.2, 2.3), pousa: 0, lado: 1 }, o); folha(); }
  quadro() {}
  pintaSombra() { J.fx._pinta([{ tipo: 11, x: this.x, y: this.y, w: .3, h: .2, cor: [.02, .02, .03], k: .2 * this.alfa, chao: 1 }]); }
  pinta() {
    const F = folha(), s = this.tam, y = this.y - this.alt, a = this.alfa, L = [{ tipo: 11, x: this.x, y, w: s * 2.8, h: s * 2.8, cor: [.7, .66, .85], k: .22 * a, pe: this.y + .2 }]; if (this.x0 !== undefined && Math.abs(this.x - this.x0) > .002) this.lado = this.x > this.x0 ? 1 : -1; this.x0 = this.x;
    if (F) { const w = this.pousa > .6 ? 1 + Math.sin(this.t * 2.4) * .9 : this.t * 21, q = ((Math.floor(w) % 8) + 8) % 8; L.push({ tipo: 14, x: this.x, y, w: s * 2.7 * this.lado, h: s * 2.7, cor: [1, 1, 1], m: F.t, g: 1, s: 0, alfa: a, uvr: [q / 8, 0, .125, 1], pe: this.y + .2 }); } J.fx._pinta(L);
  }
}
export function nuvem(m, z, n = 6, o = {}) {
  const c = { x: m.x, y: m.y, alt: o.alt ?? .9, abre: 1, pousa: 0, L: [] }; for (let i = 0; i < n; i++) { const p = new Mariposa(m, z, o.tam ? { tam: o.tam * sorte(.8, 1.2) } : {}); c.L.push(p); J.extras.push(p); }
  c.quadro = dt => { if (c.tt === J.t) return; c.tt = J.t; for (const p of c.L) { p.t += dt; p.w += p.v * dt * (1 - c.pousa * .9); p.pousa = c.pousa; p.alfa = Math.min(1, p.alfa + dt * 2.5); const R = p.r * c.abre, x = c.x + Math.cos(p.w) * R, y = c.y + Math.sin(p.w * 1.3) * R * .5; p.x = segue(p.x, x, 5, dt); p.y = segue(p.y, y, 5, dt); p.alt = segue(p.alt, c.alt + Math.sin(p.t * 1.7 + p.r * 9) * .22 * (1 - c.pousa * .7), 4, dt); if (!J.extras.includes(p)) J.extras.push(p); } if (Math.random() < dt * 3) J.fx.par({ x: c.x + sorte(-.5, .5), y: c.y - c.alt, vy: .2, tam: .03, c: [.75, .72, .8], a: .5, dur: 1.2 }); };
  (async () => { while (c.L.length && J.mundo.atual === z) { await rel.espera(.001); c.quadro(J.dt || .016); } })(); const solta = L => { for (const p of L) p.quadro = () => {}; return L; };
  c.tira = () => { for (const p of solta(c.L.splice(0))) rel.anima(.4, k => { p.alfa = 1 - k; }).then(() => tiraX(p)); }; c.sobe = () => { const L = solta(c.L.splice(0)); L.forEach((p, i) => { const x = p.x, a = p.alt; rel.anima(1.6 + i * .06, k => { p.t += .02; p.x = x + (o.para ?? -1) * k * k * 3.4 + Math.sin(k * 9 + i) * .2; p.alt = a + k * 3.6; p.alfa = 1 - k * k; }).then(() => tiraX(p)); }); }; return c;
}
// escuridão de verdade: nem a lanterna do grupo aparece
export function breu(v) { J.breu = v; J.mundo.filtro = v >= 1 ? [.72, .76, 1] : [1, 1, 1]; J.ui.lampada?.(); J.ui.montaria?.(); }

// ficar parado num canto, sem luz, até eles virem: { x, y, dur, nome, papo: [[segundo, quem, frase]], barulho: [frases] }
const quieto = {
  cria(M, id, st, s, r) { r.t = 0; r.v = {}; },
  quadro(M, id, st, s, r, z, dt) {
    const h = J.heroi; if (J.trava || J.combate) return; r.c ??= ponto(z, st.x, st.y); const d = distE(r.c, h); if (d > 1.1) { if (r.med) { r.med = 0; J.ui.medidor(null); } r.t = Math.max(0, r.t - dt); return; }
    const luz = lampada.k > .3, ok = parado(h) && !luz; if (!ok && r.t > 1.2 && J.t > (r.prx || 0)) { r.prx = J.t + 3; toca('ui_erro', { forca: .3 }); balao(h, luz ? 'A lamparina. Abaixe a lamparina.' : escolhe(st.barulho || ['Psiu.', 'Pisei em alguma coisa.', 'Fui eu. Desculpe.']), 1.8); } r.t = Math.max(0, r.t + (ok ? dt : -dt * 1.6)); med(r, { nome: ok ? st.nome || 'Silêncio' : luz ? 'Abaixe a luz' : 'Fique parado', k: r.t / st.dur, cor: ok ? '#a8c8ff' : '#ff9a6a' });
    (st.papo || []).forEach(([t, q, f], i) => { if (r.t >= t && !r.v[i]) { r.v[i] = 1; balao(quem(q), f, 2 + f.length * .045); } }); if (r.t >= st.dur && !r.foi) { r.foi = 1; M.avanca(id); }
  },
  alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, r: .8 }),
  chao(L, st, s, r) { if (r.c) L.push({ tipo: 11, x: r.c.x, y: r.c.y, w: 2.6, h: 2.6, cor: [.3, .45, .9], k: .35, chao: 1 }); },
};

// levar as mariposas para fora com a lamparina erguida: { pts: [[x, y]], x, y, r, bravos: [{ quem, x, y, r, grito }] }. Perto demais, elas comem a luz; longe demais, se perdem
const atrai = {
  cria(M, id, st, s, r, z) { s.v ??= []; r.G = st.pts.map((p, i) => { if (s.v[i]) return null; const m = ponto(z, ...p), n = nuvem(m, z, 6); n.casa = m; return n; }); r.k = 1; r.fim = () => { for (const n of r.G) n?.tira(); }; r.B = (st.bravos || []).map(b => { const g = GENTE[b.quem] || {}, f = new Figurante(g.arte || b.quem, b.x, b.y, { ...g, id: b.quem, solto: 1, vira: b.vira || 1 }, z); r.figs.push(f); return Object.assign(f, { b }); }); },
  quadro(M, id, st, s, r, z, dt) {
    const h = J.heroi; for (const n of r.G) n?.quadro(dt); if (J.trava || J.combate) return; const tem = lampada.tem(); lampada.falta = lampada.on || !tem ? 0 : 1; const luz = lampada.k > .5 || !tem; let come = 0, vem = 0;
    if (tem && !lampada.on && J.t > (r.lem ??= J.t + 3)) { r.lem = J.t + 20; J.ui.dica('lampada'); if (J.S.vistos.includes('lampada')) J.ui.aviso('Erga a lamparina: elas vêm atrás da luz.', '#ffe9a8'); }
    r.G.forEach((n, i) => {
      if (!n) return; const d = distE(n, h), p = z.m(st.x, st.y); if (luz && d < 3.6 && !(n.susto > J.t)) { vem++; n.vai = 1; const w = angE(n, h), v = Math.min(2.7, 1.2 + d * .7) * dt; if (d > .55) { n.x += Math.cos(w) * v; n.y += Math.sin(w) * v * YV; } if (d < .95) come++; n.alt = segue(n.alt, 1, 3, dt); } else if (!luz) n.alt = segue(n.alt, .5, 2, dt);
      for (const f of r.B) if (distE(f, n) < (f.b.r || 1.35) && !(n.susto > J.t)) { n.susto = J.t + 2.2; balao(f, f.b.grito || 'Xô!', 1.6); toca('golpe_machado', { forca: .3 }); f.a.estica?.(1.12, .9, .3); J.fx.poeira(n.x, n.y, 8, '#b8b0c0'); rel.anima(1.1, k => { n.x += (n.casa.x - n.x) * k * .2; n.y += (n.casa.y - n.y) * k * .2; }); }
      if (distE(n, p) < (st.r || 1.7)) { r.G[i] = null; s.v[i] = 1; s.n++; toca('cristal', { forca: .5, tom: .7 + s.n * .12 }); n.sobe(); balao(h, ['Isso. Por ali.', 'Mais uma turma.', 'Boa viagem.'][s.n - 1] || 'Boa viagem.', 1.7); J.ui.rastro(1); if (s.n >= st.pts.length) { J.ui.medidor(null); r.med = 0; rel.espera(1.3).then(() => r.on && M.avanca(id)); } }
    });
    r.k = lim(r.k + (come ? -dt * .3 : dt * .22), 0, 1); if (r.k < .98 && luz) med(r, { nome: come ? 'Comendo a luz!' : 'Chama', k: r.k, cor: r.k < .35 ? '#ff6a4a' : '#ffb45a' }); else if (r.med) { r.med = 0; J.ui.medidor(null); }
    if (r.k <= 0) { r.k = .5; lampada.troca(0); toca('fumaca', { forca: .5 }); J.fx.fumo(h.x, h.y - 1, '#5a5a66', { n: 4, tam: .5, dur: .7 }); balao(h, 'Jantaram a minha lamparina.', 2); for (const n of r.G) if (n && distE(n, h) < 2) n.susto = J.t + 1.6; }
  },
  alvo(M, id, st, s, r) { if (J.mundo.atual?.id !== st.z || !r?.G) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; const h = J.heroi, L = r.G.filter(Boolean); if (!L.length) return null; if ((lampada.on || !lampada.tem()) && L.some(n => distE(n, h) < 3.2)) return { z: st.z, x: st.x, y: st.y, r: st.r || 1.7 }; const n = L.sort((a, b) => distE(a, h) - distE(b, h))[0], p = J.mundo.atual.p(n.x, n.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) { for (const f of r.B || []) L.push({ tipo: 15, x: f.x, y: f.y, w: (f.b.r || 1.35) * 2, h: (f.b.r || 1.35) * 2, cor: cor('#ff8a5a'), k: 1, chao: 1, alfa: .4 }); },
};

// chegar perto de um bicho que não confia: ande quando ele pasta, pare quando ele olha, e ofereça a mão. { pts: [[x, y]], oferta: async (M, c, n, f) => aceitou }
const cervo = {
  cria(M, id, st, s, r, z) { const p = st.pts[Math.min(s.n, st.pts.length - 1)], m = ponto(z, ...p); r.f = new Figurante('objeto', p[0], p[1], { icone: 'maca', solto: 1 }, z); tiraX(r.f.a); r.f.a = novoCervo(z, m.x, m.y); r.f.id = 'cervo'; r.f.x = m.x; r.f.y = m.y; J.extras.push(r.f.a); r.figs.push(r.f); r.g = novaGalhada(r.f.a); J.extras.push(r.g); r.fim = () => tiraX(r.g); r.est = 'come'; r.te = J.t + 2.6; r.med0 = 0; },
  pontos(M, id, st, s, r) { if (!r.perto || r.ocup) return []; const f = r.f; return [{ tipo: 'ponto', x: f.x, y: f.y, raio: 1.75, anel: 1, altura: 1.7, cor: OURO, rotulo: () => 'Estender a mão', usa: () => this.oferece(M, id, st, s, r) }]; },
  async oferece(M, id, st, s, r) { if (r.ocup || J.trava) return; r.ocup = 1; let ok = 0; await M.cena(async c => { c.foco((r.f.x + J.heroi.x) / 2, r.f.y - .6, 1.14); ok = await st.oferta(M, c, s.n, r.f); }); r.perto = 0; if (!r.on) return; J.objs.refaz(); if (ok) { s.n++; J.ui.rastro(1); if (s.n >= st.pts.length) return M.avanca(id); await this.muda(r, st.pts[s.n], 1.5); } else await this.foge(M, st, s, r); if (r.on) { r.ocup = 0; r.est = 'come'; r.te = J.t + 2.4; J.jogo.salva(); } },
  async muda(r, p, vel) { const f = r.f; f.vv = vel; await f.vai(p[0], p[1], vel); },
  async foge(M, st, s, r) { r.ocup = 1; r.med0 = 0; r.perto = 0; J.objs.refaz(); toca('esquiva', { forca: .5 }); J.fx.poeira(r.f.x, r.f.y, 10); const z = r.f.zona, h = J.heroi, c = st.pts[s.n], a = z.p(h.x, h.y), w = Math.atan2(c[1] - a.y, c[0] - a.x) || 1, q = z.perto(c[0] + Math.cos(w) * 95, c[1] + Math.sin(w) * 60); await this.muda(r, [q.x, q.y], 4.2); if (!r.on) return; await rel.espera(.5); if (r.on) await this.muda(r, c, 1.4); r.ocup = 0; r.est = 'come'; r.te = J.t + 2.2; },
  quadro(M, id, st, s, r, z, dt) {
    const f = r.f, h = J.heroi; r.g.forca = segue(r.g.forca, r.med0 > .3 ? .55 : 1, 3, dt); r.g.luz(); if (r.ocup || J.trava || J.combate) return; const d = distE(f, h); if (!J.extras.includes(r.g)) J.extras.push(r.g);
    if (J.t > r.te) { if (r.est === 'come') { r.est = 'alerta'; r.te = J.t + .7; if (d < 6) { toca('ui_toque', { forca: .5, tom: 1.5 }); J.fx.onda(f.x, f.y, '#ffb07a', 1.1, .5); } f.a.vira = h.x > f.x ? 1 : -1; } else if (r.est === 'alerta') { r.est = 'olha'; r.te = J.t + sorte(1.5, 2.3); } else { r.est = 'come'; r.te = J.t + sorte(2.2, 3.4); } }
    f.a.pasto = segue(f.a.pasto || 0, r.est === 'come' ? 1 : 0, 6, dt); const ve = r.est === 'olha' && d < 5.2 && !parado(h), corre = d < 2.6 && (h.vv || 0) > 4; r.med0 = lim(r.med0 + (ve || corre ? dt * 1.35 : -dt * .35), 0, 1); if (d < 5.2) med(r, { nome: r.est === 'olha' ? ve ? 'Ele viu!' : 'Parado!' : r.est === 'alerta' ? 'Ouviu algo…' : 'Pode andar', k: 1 - r.med0, cor: r.est === 'come' ? '#9dff8a' : ve ? '#ff6a4a' : '#ffc66a' }); else if (r.med) { r.med = 0; J.ui.medidor(null); }
    if (r.med0 >= 1) { balao(h, escolhe(['Calma! É amigo!', 'Fui rápido demais.', 'Eu sou uma pedra. Eu sou uma pedra.']), 1.8); return void this.foge(M, st, s, r); } const p = d < 1.65 ? 1 : 0; if (p !== r.perto) { r.perto = p; J.objs.refaz(); }
  },
  alvo(M, id, st, s, r) { if (J.mundo.atual?.id !== st.z || !r?.f) { const p = st.pts[Math.min(s.n, st.pts.length - 1)]; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; } const p = J.mundo.atual.p(r.f.x, r.f.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) { const f = r.f; if (f && !r.ocup) L.push({ tipo: 15, x: f.x, y: f.y, w: 3.3, h: 3.3, cor: cor(r.est === 'come' ? '#9dff8a' : r.est === 'olha' ? '#ff7a5a' : '#ffc66a'), k: 1, chao: 1, alfa: .5 }); },
};

// cavalgar com as mariposas atrás: { pts: [[x, y]], vel, papo: [[quem, frase]] }. Se elas alcançam, a galhada pisca e o último ponto volta
const cavalga = {
  cria(M, id, st, s, r, z) { r.P = st.pts.map(p => ponto(z, ...p)); r.k = 1; r.fim = () => r.n?.tira(); },
  quadro(M, id, st, s, r, z, dt) {
    const h = J.heroi; r.n?.quadro(dt); if (J.trava || J.combate) return; if (!montaria.on) { if (r.n) { r.n.tira(); r.n = null; } if (r.med) { r.med = 0; J.ui.medidor(null); } if (J.t > (r.lem ??= J.t + 1)) { r.lem = J.t + 14; J.ui.dica('montaria'); if (J.S.vistos.includes('montaria')) J.ui.aviso(`Monte em ${montaria.nome()} para continuar.`, '#ffe9a8'); } return; }
    if (!r.n) { const w = (h.ang || 0) + 3.14, m = { x: h.x + Math.cos(w) * 4.6, y: h.y + Math.sin(w) * 4.6 * YV }; r.n = nuvem(m, z, 11, { alt: 1.2 }); r.n.abre = 1.3; r.solta = J.t + 1.6; toca('turbilhao', { forca: .3 }); }
    const n = r.n, d = distE(n, h); if (J.t > r.solta) { const v = Math.min((st.vel || 3.4) + Math.max(0, d - 4) * .9, 7) * dt, w = angE(n, h); n.x += Math.cos(w) * v; n.y += Math.sin(w) * v * YV; } r.k = lim(r.k + (d < 1 ? -dt * .55 : dt * .25), 0, 1); montaria.g && (montaria.g.forca = .35 + .65 * r.k); med(r, { nome: d < 1 ? 'Nas luzes dele!' : 'Luz da galhada', k: r.k, cor: d < 1 ? '#ff6a4a' : '#ffb45a' });
    if (r.k <= 0) { r.k = 1; toca('fumaca', { forca: .5 }); J.fx.fumo(h.x, h.y - 1.4, '#5a5a66', { n: 5, tam: .6, dur: .8 }); s.n = Math.max(0, s.n - 1); n.x = h.x - Math.cos(h.ang) * 5; n.y = h.y - Math.sin(h.ang) * 5 * YV; r.solta = J.t + 1.8; balao(h, 'Apagou um! Já acende de novo. Corre!', 1.9); J.ui.rastro(1); return; }
    const a = r.P[s.n]; if (a && distE(a, h) < 1.25) { const p = st.papo?.[s.n]; s.n++; toca('cristal', { forca: .6, tom: .8 + s.n * .08 }); J.fx.onda(a.x, a.y, OURO, 1.8, .5); J.fx.coluna(a.x, a.y, OURO, .7, .7); if (p) balao(quem(p[0]), p[1], 2.4); J.ui.rastro(1); if (s.n >= r.P.length && !r.foi) { r.foi = 1; r.n.sobe(); r.n = null; J.ui.medidor(null); r.med = 0; M.avanca(id); } }
  },
  alvo(M, id, st, s) { const p = st.pts[Math.min(s.n, st.pts.length - 1)]; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) { r.P?.forEach((m, i) => { if (i === s.n || i === s.n + 1) L.push({ tipo: 15, x: m.x, y: m.y, w: 2.5, h: 2.5, cor: cor(OURO), k: 1, chao: 1, alfa: i === s.n ? .75 : .28 }, { tipo: 11, x: m.x, y: m.y, w: 2.4, h: 2.4, cor: cor(OURO), k: i === s.n ? .5 : .15, chao: 1 }); }); },
};

// bichos em fuga: abra a porteira certa antes de eles chegarem. { portas: [{ x, y, nome }], levas: [{ bichos: [[arte, tam]], porta, via: [[x, y]], vel, quem, grito, depois }] }
const porteira = {
  cria(M, id, st, s, r, z) { r.D = st.portas.map((p, i) => { const m = ponto(z, p.x, p.y), a = J.objs.atorObj('barricada', m, z, { tam: p.tam || 1 }); J.extras.push(a); return { ...p, m, a, ab: 0, k: 0, i }; }); r.H = []; r.est = 'espera'; r.t = J.t + 1.4; r.fim = () => { for (const d of r.D) tiraX(d.a); for (const b of r.H) b.tira(); r.H = []; }; },
  pontos(M, id, st, s, r) { if (r.est !== 'vem') return []; return r.D.filter(d => !d.ab).map(d => ({ tipo: 'ponto', x: d.m.x, y: d.m.y + .3, raio: 1.35, anel: 1, altura: 1.3, cor: '#ffb45a', semSinal: d.i !== st.levas[s.n]?.porta, rotulo: () => 'Abrir: ' + d.nome, usa: () => this.abre(M, st, s, r, d) })); },
  abre(M, st, s, r, d) { if (d.ab) return; d.ab = 1; toca('porta', { forca: .8 }); J.fx.poeira(d.m.x, d.m.y, 14, '#e8f0f8'); const L = st.levas[s.n]; if (L && d.i !== L.porta) { balao(quem(st.chama || 'berta'), `Essa não! ${st.portas[L.porta].nome}!`, 2); toca('ui_erro', { forca: .4 }); rel.espera(2.4).then(() => { d.ab = 0; if (r.on) J.objs.refaz(); }); } J.objs.refaz(); },
  async leva(M, id, st, s, r, z) {
    const L = st.levas[s.n], D = r.D[L.porta], c = r.c = mede(z, trilha(z, L.via)); r.est = 'vem'; r.k = 0; r.t0 = J.t; r.tot = c.s; for (const d of r.D) d.ab = 0; J.objs.refaz(); balao(quem(L.quem || st.chama || 'berta'), L.grito, 3); toca('uivo', { forca: .35, tom: L.tom || .8 }); J.mundo.treme(.04);
    { let m = 1e9; r.cp = 0; for (let k = 0; k <= c.s; k += .2) { const q = em(c, k), d = distE(q, D.m); if (d < m) { m = d; r.cp = k; } } r.cp = Math.max(1, r.cp - .7); }
    L.bichos.forEach(([arte, tam], i) => { const f = new Figurante(arte, L.via[0][0], L.via[0][1], { ...(GENTE[arte] || {}), id: 'bicho' + i, tam: tam || 1, solto: 1, anim: arte === 'yeti' ? 'pesado' : 'agil' }, z); f.dd = -i * .95; f.lado = (i % 2 ? .28 : -.28); f.a.alfa = 0; r.H.push(f); });
  },
  quadro(M, id, st, s, r, z, dt) {
    for (const d of r.D) { d.k = segue(d.k, d.ab ? 1 : 0, 7, dt); d.a.x = d.m.x + d.k * .9; d.a.alfa = 1 - d.k * .75; d.a.quadro(dt); if (!J.extras.includes(d.a)) J.extras.push(d.a); } if (J.trava) { for (const f of r.H) f.mv = 0; return; }
    if (r.est === 'espera') { if (J.t > r.t && s.n < st.levas.length && distE(z.m(st.x, st.y), J.heroi) < 9) this.leva(M, id, st, s, r, z); return; } if (r.est !== 'vem') return;
    const L = st.levas[s.n], D = r.D[L.porta], v = L.vel || 1.5; let fora = 0; const lider = r.H[0]; if (!D.ab && lider.dd >= r.cp) { if (!r.para) { r.para = J.t; balao(lider, '!', 1); toca('rugido', { forca: .25, tom: 1.5 }); J.mundo.treme(.04); balao(quem(st.chama || 'berta'), 'Fechado! Estão com medo. Abram!', 2.2); } } else r.para = 0;
    for (const [i, f] of r.H.entries()) { const lim1 = !D.ab ? r.cp - i * .8 : 1e9, vv = r.para && J.t - r.para > .2 ? 0 : v * (D.ab ? 1.35 : 1); f.dd = Math.min(Math.max(f.dd, 0) && f.dd > lim1 ? f.dd : lim1, f.dd + vv * dt); f.mv = vv; if (f.dd < 0) continue; const m = em(r.c, f.dd), w = m.ang + 1.57; if (Math.abs(Math.cos(m.ang)) > .15) f.a.vira = Math.cos(m.ang) > 0 ? 1 : -1; f.x = m.x + Math.cos(w) * f.lado; f.y = m.y + Math.sin(w) * f.lado * YV; f.a.alfa = lim(Math.min(f.dd * 1.4, (r.c.s - f.dd) * 1.2), 0, 1); if (f.dd >= r.c.s - .05) fora++; if (vv && Math.random() < dt * 5) J.fx.poeira(f.x, f.y, 2, z.l.poeira); }
    med(r, { nome: r.para ? 'Presos! Abra!' : D.ab ? 'Passando' : 'Abra ' + D.nome, k: D.ab ? lim(lider.dd / r.c.s, 0, 1) : 1 - lim(lider.dd / r.cp, 0, 1), cor: D.ab ? '#9dff8a' : r.para ? '#ff6a4a' : '#ffc66a' });
    if (r.para && J.t - r.para > 9) { r.para = 0; r.est = 'espera'; r.t = J.t + 2.6; for (const f of r.H.splice(0)) f.some('leve'); J.ui.aviso('Eles recuaram, assustados. Vão tentar de novo.', '#ffb07a'); J.ui.medidor(null); r.med = 0; J.objs.refaz(); return; }
    if (fora >= r.H.length) { for (const f of r.H.splice(0)) f.tira(); s.n++; J.ui.rastro(1); toca('item'); if (L.depois) balao(quem(L.depois[0]), L.depois[1], 3); J.ui.medidor(null); r.med = 0; r.est = 'espera'; r.t = J.t + 2.8; for (const d of r.D) d.ab = 0; J.objs.refaz(); J.jogo.salva(); if (s.n >= st.levas.length) { r.est = 'fim'; rel.espera(1.6).then(() => r.on && M.avanca(id)); } }
  },
  alvo(M, id, st, s, r) { if (J.mundo.atual?.id !== st.z || !r?.D) return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; const L = st.levas[s.n]; if (r.est !== 'vem' || !L) return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; const d = r.D[L.porta]; return d.ab || J.t - r.t0 < 2.5 ? null : { z: st.z, x: d.x, y: d.y, semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.levas.length})`,
};

// andar no escuro atrás dos sinos: três toques é caminho, um toque só é engano. { pts: [[x, y]], falsos: [[x, y]], papo: [[quem, frase]], espera }
const sinos = {
  cria(M, id, st, s, r, z) { r.P = st.pts.map(p => ponto(z, ...p)); r.F = (st.falsos || []).map(p => p && ponto(z, ...p)); r.prx = J.t + 1.2; r.prf = J.t + 3; r.t0 = J.t; },
  toque(r2, m, forte, n, h) { const d = distE(m, h), f = lim(1.05 - d * .075, .16, .95) * (forte ? 1 : .6), w = angE(h, m), R = Math.min(d, 1.5), p = { x: h.x + Math.cos(w) * R, y: h.y + Math.sin(w) * R * YV }; for (let i = 0; i < n; i++) rel.espera(i * .3).then(() => { if (!r2.on) return; toca('cristal', { forca: f, tom: forte ? .5 : .37, pan: pan(m.x) }); J.fx.onda(p.x, p.y, forte ? '#9fc4ff' : '#8a7a9a', .45 + lim(2.6 / d, .1, 1.4), .7); }); return p; },
  pontos(M, id, st, s, r) {
    const L = [], m = r.P[s.n], f = r.F[s.n]; if (r.pv && m) L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: 1.3, anel: 1, altura: 1.5, semSinal: 1, cor: '#9fc4ff', rotulo: () => 'Segurar a corda', usa: () => this.pega(M, id, st, s, r) }); if (r.pf && f && !r.jaf?.[s.n]) L.push({ tipo: 'ponto', x: f.x, y: f.y, raio: 1.15, altura: 1.5, semSinal: 1, cor: '#8a7a9a', rotulo: () => 'Segurar a corda', usa: () => { (r.jaf ??= {})[s.n] = 1; toca('ui_erro', { forca: .4 }); J.fx.poeira(f.x, f.y, 6); balao(J.heroi, escolhe(st.engano || ['Um toque só. É o vento.', 'Isso é um balde. Alguém pendurou um balde.', 'Um é desatino.']), 2.2); J.objs.refaz(); } }); return L;
  },
  pega(M, id, st, s, r) { const p = st.papo?.[s.n]; s.n++; r.pv = 0; r.t0 = J.t; r.prx = J.t + 2.6; toca('cristal', { forca: .8, tom: .5 }); rel.espera(.25).then(() => toca('cristal', { forca: .6, tom: .75 })); J.fx.onda(J.heroi.x, J.heroi.y, '#9fc4ff', 1.6, .7); if (p) balao(quem(p[0]), p[1], 2.6 + p[1].length * .04); J.objs.refaz(); J.ui.rastro(1); J.jogo.salva(); if (s.n >= r.P.length) rel.espera(p ? 2.8 : 1).then(() => r.on && M.avanca(id)); },
  quadro(M, id, st, s, r) {
    const h = J.heroi, m = r.P[s.n], f = r.F[s.n]; if (J.trava || J.combate || !m) return; const pv = distE(m, h) < 1.7 ? 1 : 0, pf = f && distE(f, h) < 1.4 ? 1 : 0; if (pv !== (r.pv || 0) || pf !== (r.pf || 0)) { r.pv = pv; r.pf = pf; J.objs.refaz(); }
    J.mundo.luz(h.x, h.y - .3, 1.7, [.5, .6, 1], .5); if (J.t > r.prx) { r.prx = J.t + (st.cada || 3); const p = this.toque(r, m, 1, 3, h); if (J.t > (r.prb || 0)) { r.prb = J.t + 5.5; balao({ x: p.x, y: p.y + .3, a: { alto: .4, voa: 0 }, o: { cor: '#9fc4ff' } }, distE(m, h) < 3 ? 'DLÉM, DLÉM, DLÉM' : 'dlém, dlém, dlém', 1.5); } }
    if (f && !r.jaf?.[s.n] && J.t > r.prf) { r.prf = J.t + (st.cada || 3) * 1.55; const p = this.toque(r, f, 0, 1, h); balao({ x: p.x, y: p.y + .3, a: { alto: .4, voa: 0 }, o: { cor: '#8a7a9a' } }, 'blém', 1.1); }
  },
  alvo(M, id, st, s, r) { const p = st.pts[Math.min(s.n, st.pts.length - 1)]; if (J.mundo.atual?.id !== st.z || !r?.P) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; return J.t - r.t0 < (st.espera || 28) ? null : { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
};

export const ETAPAS10 = { quieto, atrai, cervo, cavalga, porteira, sinos };
