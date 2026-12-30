// Corrida dos acendedores: em cada terra, um marco de largada, uma volta por lanternas de papel e um fantasma correndo junto.
// O fantasma pode ser um aprendiz, você mesmo no seu melhor tempo ou o mais rápido de todos, que conhece os atalhos.
import { J, toca, pan } from './ctx.js';
import { rel, E, lim, mis, segue, sorte } from './tempo.js';
import { cor } from './gl.js';
import { FX } from './fx.js';
import { Ator, temFolha, folha } from './ator.js';
import { distE, YV } from './combate.js';
import { caminho } from './caminho.js';
import { CORRIDAS, SALTOS } from './dados/altos.js';
import { GRAUS } from './dados/emblemas.js';
import { missoes } from './missoes.js';
import { CJK } from './salva.js';

const VEL = 4.6, RAIO = .95, HZ = 8, FOLEGO = .02;     // todo mundo corre igual: quem decide é o caminho e a hora de esquivar
const CORES = ['#d08a4e', '#d5dde6', '#ffd24a'];
const seg = t => t.toFixed(1).replace('.', __IDIOMA__ === 'pt' ? ',' : '.'); const SG = CJK ? '秒' : ' s';
const daqui = c => [c.de, ...c.p, c.de];
const tempoDe = d => lim(d / 6.2, .17, .34);           // o mesmo do pulo de verdade (pulo.js)

// posições guardadas no save: três letras cada, oito por segundo
const AB = (() => { let s = ''; for (let c = 35; s.length < 90; c++) if (c !== 92 && c !== 96) s += String.fromCharCode(c); return s; })(), DE = Object.fromEntries([...AB].map((c, i) => [c, i]));
const poeP = (x, y) => { const n = lim(Math.round(x), 0, 1343) * 504 + lim(Math.round(y / 1.5), 0, 503); return AB[n / 8100 | 0] + AB[(n / 90 | 0) % 90] + AB[n % 90]; };
const tiraP = (s, i) => { const n = DE[s[i]] * 8100 + DE[s[i + 1]] * 90 + DE[s[i + 2]]; return [n / 504 | 0, (n % 504) * 1.5]; };

// lanterna de papel num mastro: apagada, a próxima (com o anel no chão) ou já acesa
class Papel {
  constructor(z, m, k) { const tem = temFolha('objetos') && folha('objetos').q.papel; Object.assign(this, { x: m.x, y: m.y, alto: 1.5, voa: 0, ordem: 0, alfa: 0, est: 0, luz: 0, k, a: tem ? J.objs.atorObj('papel', m, z, { tam: 1.1 }) : J.objs.icone('lanterna', m, z, { h: .7, brilha: 0, boia: 0 }) }); this.a.claro = .72; }
  quadro(dt) { this.a.quadro?.(dt); this.a.alfa = this.alfa; this.luz = segue(this.luz, this.est === 2 ? 1 : this.est === 1 ? .34 + .16 * Math.sin(J.t * 5) : 0, 9, dt); this.a.claro = .72 + .4 * this.luz; }
  pintaSombra(M) { this.a.pintaSombra(M); if (this.est === 1) J.fx._pinta([{ tipo: FX.mira, x: this.x, y: this.y, w: RAIO * 2.2, h: RAIO * 2.2, cor: [1, .82, .36], k: 1, chao: 1, alfa: this.alfa * (.75 + .25 * Math.sin(J.t * 6)) }]); if (this.luz > .02) J.fx._pinta([{ tipo: FX.brilho, x: this.x, y: this.y, w: 3.4, h: 3.4, cor: [1, .66, .26], k: .4 * this.luz * this.alfa, chao: 1 }]); }
  pinta(M) { this.a.pinta(M); if (this.luz > .02) J.fx._pinta([{ tipo: FX.brilho, x: this.x - .17, y: this.y - 1.1, w: 1.5, h: 1.5, cor: [1, .72, .32], k: .75 * this.luz * this.alfa, pe: this.y }]); }
}

// corpo de luz que repete um trajeto; não encosta em ninguém
class Fantasma {
  constructor(z, r) { Object.assign(this, { z, P: r.P, T: r.T, sp: r.sp, i: 0 }); const a = this.a = new Ator(temFolha(r.arte) ? r.arte : 'guerreiro', { cor: r.cor, anim: 'heroi', tam: r.tam || 1 }); a.zona = z; a.contC = cor(r.cor); a.flashC = a.contC; a.flash = .58; a.contorno = .9; a.fant = 0; a.alfa = 0; a.sombraF = .25; a.x = r.P[0][0]; a.y = r.P[0][1]; J.extras.push(a); }
  em(t) { const P = this.P, q = Math.min(t * HZ, P.length - 1), i = Math.min(q | 0, P.length - 2), k = q - i; return [mis(P[i][0], P[i + 1][0], k), mis(P[i][1], P[i + 1][1], k)]; }
  vai(t, dt) {
    const a = this.a, [x, y] = this.em(t), dx = x - a.x, dy = y - a.y, v = dt > 0 ? Math.hypot(dx, dy / YV) / dt : 0, h = J.heroi, voa = !this.z.livre(x, y); this.v = segue(this.v || 0, v, 14, dt || .016); a.x = x; a.y = y; if (this.v > .4) a.olha(dx, dy);
    a.alt = segue(a.alt, voa ? .34 : 0, 13, dt); a.pose = (this.v > 5.7 || a.alt > .08) && a.tem('dash') ? 'dash' : null; a.peF = voa || a.alt > .05 ? 1e3 : undefined; a.quadro(dt); a.passoAnim(dt, this.v); a.alfa = segue(a.alfa, distE(a, h) < .7 ? .3 : .68, 7, dt);
    if (Math.random() < dt * 16 && this.v > 1) J.fx.par({ x: x + sorte(-.15, .15), y: y - sorte(.1, 1.1), vy: -.1, tam: sorte(.015, .035), c: a.contC, a: .7, tp: 5, dur: .7 });
  }
  // quanto tempo antes (ou depois) o fantasma passou por este ponto, no trecho entre duas lanternas
  dif(h, i, t) {
    const P = this.P, a = Math.max(0, (i ? this.sp[i - 1] : 0) * HZ - 2 | 0), b = Math.min(P.length - 2, (this.sp[i] ?? this.T) * HZ + 2 | 0); let m = 2.4, q = -1; for (let j = a; j <= b; j++) { const [x0, y0] = P[j], ex = P[j + 1][0] - x0, ey = (P[j + 1][1] - y0) / YV, px = h.x - x0, py = (h.y - y0) / YV, k = lim((px * ex + py * ey) / (ex * ex + ey * ey || 1), 0, 1), d = Math.hypot(px - ex * k, py - ey * k); if (d < m) { m = d; q = j + k; } } return q < 0 ? null : t - q / HZ;
  }
  tira() { const a = this.a, i = () => { const k = J.extras.indexOf(a); if (k >= 0) J.extras.splice(k, 1); }, f = a.alfa; rel.anima(.3, k => a.alfa = f * (1 - k)).then(i); }
}

const comp = (z, L) => { let s = 0; for (let i = 1; i < L.length; i++) s += Math.hypot(L[i].x - L[i - 1].x, (L[i].y - L[i - 1].y) / YV) / z.H; return s; };

export const pista = {
  tk: null, feitos: {}, fS: null, fN: 0,
  existe: id => { const C = CORRIDAS[id]; return !!C && missoes.feita('m3') && (!C.se || C.se(J.S, missoes)); },
  meu: id => J.S.corridas?.[id], medalha: id => J.S.corridas?.[id]?.m || 0,
  tempo: id => seg(J.S.corridas[id].t),
  // cada terra com prata deixa o passo do grupo um pouco mais longo fora da luta
  folego() { if (this.fS !== J.S) { this.fS = J.S; this.fN = Object.values(J.S?.corridas || {}).filter(q => q.m > 1).length; } return 1 + FOLEGO * this.fN; },

  // ---- no mundo
  lista(z) {
    const id = z.id, C = CORRIDAS[id]; this.O = null; if (!C || J.x1 || !this.existe(id)) return []; const q = z.perto(...C.de), m = z.m(q.x, q.y), tem = temFolha('objetos') && folha('objetos').q.largada, a = tem ? J.objs.atorObj('largada', m, z, { tam: 1.02 }) : J.objs.icone('lanterna', m, z, { h: .8, brilha: .6, cor: '#ff9a5a' });
    return [this.O = { tipo: 'corrida', id, x: m.x, y: m.y + .1, raio: 1.05, ic: a, cor: '#ffb45a', get anel() { return !pista.meu(id); }, luz: [1.05, .62, .26, 1.7], rotulo: () => 'Corrida dos acendedores', usa: () => this.abre(z) }];
  },
  nao() { const S = J.S, h = J.heroi; if (J.combate || J.chefe) return 'No meio da briga, não.'; if (h.carga || h.disfarce || S.sozinho || J.aliados.length || J.montaria.nao()) return 'Agora não: a missão que você está seguindo vem antes.'; return ''; },
  rivais(id) {
    const S = J.S, C = CORRIDAS[id], q = this.meu(id), fim = S.sinais.final_todos || S.sinais.final_luz, L = [{ id: 'apr', nome: 'Aprendiz', T: C.t[0] * .97, diz: 'Um aprendiz de pernas curtas. Bom para conhecer o caminho.' }];
    if (q) L.push({ id: 'eu', nome: 'Você', T: q.t, diz: 'Você mesmo, no seu melhor tempo.' }); if (q?.m > 1) L.push({ id: 'ouro', nome: fim ? 'Edran' : '▒▒▒▒▒', T: C.t[2] * .985, diz: fim ? 'Edran, ainda moço. Ninguém acendia mais depressa.' : 'O mais rápido que já passou por aqui. Alguém raspou o nome dele.' }); return L;
  },
  medalhas(id, m) { return `<div class="mds">${GRAUS.map((n, i) => `<i class="md m${i + 1}${m > i ? ' on' : ''}"><b>${J.ui.svg('estrela')}</b><span>${n}</span><small>${seg(CORRIDAS[id].t[i])}${SG}</small></i>`).join('')}</div>`; },
  // o marco: recorde, medalhas e com quem correr
  abre(z) {
    const n = this.nao(); if (J.trava || J.cena || document.querySelector('#pst')) return; if (n) { toca('ui_erro', { forca: .5 }); J.ui.aviso(n, '#ffb07a'); return; } const { ui } = J, id = z.id, q = this.meu(id), R = this.rivais(id), m = this.medalha(id); let r = R.find(v => v.id === (q ? q.m === 2 ? 'ouro' : 'eu' : 'apr')) || R[0]; toca('ui_toque');
    const e = ui.el(`<div class="tela on x1f pst" id="pst"><div><strong>Corrida dos acendedores</strong><p>${q ? `Seu melhor tempo: ${seg(q.t)} s` : 'Aqui os acendedores apostavam corrida antes de escurecer. O marco ainda lembra de quem passou.'}</p>${this.medalhas(id, m)}${m < 3 ? `<p class="est">${m < 2 ? 'Prata: o grupo anda 2% mais rápido fora da luta. Ouro: um Baú da Aurora.' : 'Ouro: um Baú da Aurora.'}</p>` : ''}</div><div><div class="riv" role="radiogroup" aria-label="Correr com">${R.map(v => `<button type="button" role="radio" data-r="${v.id}"><b>${ui.esc(v.nome)}</b><small>${seg(v.T)}${SG}</small></button>`).join('')}</div><p class="diz" aria-live="polite"></p><button type="button" class="bt pri" data-i="vai">Correr</button><button type="button" class="bt" data-i="sai">Agora não</button></div></div>`);
    const marca = () => { for (const b of e.querySelectorAll('[data-r]')) b.setAttribute('aria-checked', b.dataset.r === r.id); e.querySelector('.diz').textContent = r.diz; }; marca(); ui.trancaPausa(1); document.body.append(e);
    e.onclick = v => { const b = v.target.closest('button'); if (!b) return; toca('ui_toque'); if (b.dataset.r) { r = R.find(k => k.id === b.dataset.r); return marca(); } e.remove(); ui.trancaPausa(0); if (b.dataset.i === 'vai') this.comeca(z, r.id); };
  },

  // ---- a corrida
  async comeca(z, rid) {
    const S = J.S, h = J.heroi, id = z.id, C = CORRIDAS[id], tk = this.tk = {}, vale = () => this.tk === tk && J.S === S && J.mundo.atual === z; if (J.corrida) this.limpa(); if (h.caido) return; J.montaria?.desce(); J.trava = 1; h.tk++; h.ocupado = null; h.a.pose = null; h.mx = h.my = 0;
    for (const b of J.inimigos) if (!b.missao && !b.chefe) { b.fim = 1; if (b.grupo) S.limpos[b.grupo] = S.tempo + 60; }      // os bichos da vizinhança não atrapalham; voltam um minuto depois
    const P = daqui(C).map(p => { const q = z.perto(p[0], p[1]); return { ...z.m(q.x, q.y), px: q.x, py: q.y }; }), c = J.corrida = { z, id, h, vel: VEL, rid, P: P.slice(1), n: C.p.length, i: 0, t: 0, on: 0, am: [], sp: [], dv: null, parado: 0 }; c.L = c.P.slice(0, -1).map((m, k) => new Papel(z, m, k)); c.O = c.L.map(l => ({ tipo: 'papel', x: l.x, y: l.y, raio: 0, ic: l }));
    c.fora = J.grupo.filter(o => o !== h && !o.fora); for (const o of c.fora) { o.fora = 1; o.vv = o.mx = o.my = 0; if (o.ocupado) { o.tk++; o.ocupado = null; } o.a.pose = null; } J.objs.lista.push(...c.O); document.body.classList.add('pista'); J.ui.medidor(null);
    const p0 = z.livre(P[0].x, P[0].y + .42) ? { x: P[0].x, y: P[0].y + .42 } : P[0], X = h.x, Y = h.y, r = this.fantasma(z, rid); toca('trompa', { forca: .5 }); h.a.olha(p0.x - X, p0.y - Y); c.L.forEach((l, k) => rel.espera(.05 * k).then(() => { rel.anima(.25, q => l.alfa = q); l.a.estica?.(.8, 1.2, .3); }));
    rel.anima(.35, k => { if (vale()) { h.x = mis(X, p0.x, k); h.y = mis(Y, p0.y, k); h.vv = k < 1 ? 3 : 0; } }); const f = J.foco = { x: mis(P[0].x, P[1].x, .55), y: mis(P[0].y, P[1].y, .55) - .4 }, solta = () => { if (J.foco === f) J.foco = null; };
    const F = await r; if (!vale()) { solta(); return; } c.f = new Fantasma(z, F); c.L[0].est = 1; h.a.olha(P[1].x - h.x, P[1].y - h.y); c.f.a.x = h.x; c.f.a.y = h.y;
    for (const n of [3, 2, 1]) { this.brada(n); toca('sino', { forca: .3, tom: 1.05 }); if (n === 1) solta(); await rel.espera(.62); if (!vale()) return solta(); }
    solta(); this.brada('Já!'); toca('sino', { forca: .5, tom: 1.6 }); toca('trompa', { forca: .45, tom: 1.25 }); J.fx.poeira(h.x, h.y, 10, z.l.poeira); c.on = 1; J.trava = 0;
  },
  brada(n) { document.querySelector('.conta')?.remove(); const e = J.ui.el(`<div class="conta" aria-live="assertive">${n}</div>`); document.body.append(e); setTimeout(() => e.remove(), 700); },
  // quem corre junto: o save guarda o trajeto de verdade; os outros dois seguem o melhor caminho no tempo da medalha
  async fantasma(z, rid) {
    const id = z.id, q = this.meu(id), h = J.heroi; if (rid === 'eu' && q) { const P = []; for (let i = 0; i + 2 < q.g.length; i += 3) { const [x, y] = tiraP(q.g, i), m = z.m(x, y); P.push([m.x, m.y]); } if (P.length > 9) return { P, T: q.t, sp: q.p, arte: h.a.arte, cor: '#9fdcff', tam: h.a.tam }; }
    const ouro = rid === 'ouro', T = this.rivais(id).find(v => v.id === (ouro ? 'ouro' : 'apr'))?.T || CORRIDAS[id].t[0], r = await this.rota(z, ouro); return { ...this.amostra(z, r, T), T, arte: 'edranj', cor: ouro ? '#ffd24a' : '#c6f0b4', tam: ouro ? 1 : .84 };
  },
  // melhor caminho entre as lanternas; com atalhos, compara dar a volta com pular
  async rota(z, pula) {
    const ch = z.id + (pula ? 1 : 0) + (z.id === 'vale' ? JSON.stringify([J.S.vila?.n, J.S.sinais.moema]) : ''); if (this.feitos[ch]) return this.feitos[ch]; const P = daqui(CORRIDAS[z.id]).map(p => z.perto(p[0], p[1])), S = pula ? (SALTOS[z.id] || []).flatMap(s => { const Q = s.p.map(p => ({ x: p[0], y: p[1] })); return s.ida ? [Q] : [Q, Q.slice().reverse()]; }) : [], R = [];
    for (let k = 0; k < P.length - 1; k++) {
      const A = P[k], B = P[k + 1], L = caminho(z, A.x, A.y, B.x, B.y) || [A, B]; let m = [{ L, d: comp(z, L) }], md = m[0].d;
      for (const Q of S) { const a = Q[0], b = Q[Q.length - 1]; if (comp(z, [A, a]) + comp(z, [b, B]) > md) continue; const u = caminho(z, A.x, A.y, a.x, a.y), v = caminho(z, b.x, b.y, B.x, B.y); if (!u || !v) continue; let s = 0; for (let i = 1; i < Q.length; i++) s += tempoDe(comp(z, [Q[i - 1], Q[i]])) + .02; const d = comp(z, u) + comp(z, v) + s * VEL; if (d < md) { md = d; m = [{ L: u, d: comp(z, u) }, { L: Q, d: s * VEL, d0: comp(z, Q) }, { L: v, d: comp(z, v) }]; } }
      R.push(m); await rel.espera(0, 1);
    } return this.feitos[ch] = R;
  },
  amostra(z, R, T) {
    const tot = R.flat().reduce((s, q) => s + q.d, 0), k = T / tot, W = [], sp = []; let t = 0; for (const M of R) { for (const { L, d } of M) { const D = comp(z, L) || 1; for (let i = 0; i < L.length; i++) { if (i) t += comp(z, [L[i - 1], L[i]]) / D * d * k; const m = z.m(L[i].x, L[i].y); W.push([t, m.x, m.y]); } } sp.push(t); }
    const P = []; let j = 0; for (let n = 0; n <= T * HZ + 1; n++) { const s = Math.min(n / HZ, t); while (j < W.length - 2 && W[j + 1][0] < s) j++; const a = W[j], b = W[j + 1], q = b[0] > a[0] ? lim((s - a[0]) / (b[0] - a[0]), 0, 1) : 1; P.push([mis(a[1], b[1], q), mis(a[2], b[2], q)]); } return { P, sp };
  },
  quadro(dt) {
    const c = J.corrida; if (!c) return; const h = J.heroi, z = c.z; if (J.mundo.atual !== z || J.S?.lugar !== c.id && J.S?.lugar) return this.limpa(); if (!c.on || J.trava) return; if (h !== c.h || h.caido || J.combate) return this.limpa();
    c.t += dt; c.parado = Math.hypot(J.entrada.x, J.entrada.y) < .2 && !h.ocupado ? c.parado + dt : 0; while (c.am.length <= c.t * HZ) c.am.push([h.x, h.y]); c.f.vai(c.t, dt); const p = c.P[c.i];
    const d = c.f.dif(h, c.i, c.t); if (d !== null) c.dv = c.dv === null ? d : segue(c.dv, d, 7, dt); if (distE(p, h) < RAIO) return this.passa(c, p);
    if ((c.hud = (c.hud || 0) + dt) > .09) { c.hud = 0; const D = c.dv, a = c.i ? c.P[c.i - 1] : { x: c.P[c.n].x, y: c.P[c.n].y }, k = 1 - lim(distE(p, h) / (distE(a, p) || 1), 0, 1); J.ui.medidor({ nome: D === null || c.t < 1 ? `Lanterna ${Math.min(c.i + 1, c.n)} de ${c.n}` : this.texto(D), txt: `${seg(c.t)}${SG}`, k: (c.i + k) / (c.n + 1), cor: D === null ? '#ffc66a' : D <= 0 ? '#8fe07a' : '#ff9a5a' }); }
  },
  texto: D => Math.abs(D) < .05 ? 'Lado a lado' : D < 0 ? `${seg(-D)} s à frente` : `${seg(D)} s atrás`,
  passa(c, p) {
    const h = J.heroi, i = c.i++, D = c.t - (c.f.sp[i] ?? c.f.T); c.sp.push(Math.round(c.t * 100) / 100); if (i >= c.n) return this.fim(c); const l = c.L[i]; l.est = 2; if (c.L[c.i]) c.L[c.i].est = 1;
    toca('fogo', { forca: .35 }); toca('cristal', { forca: .5, tom: .8 + .9 * i / c.n }); J.fx.onda(p.x, p.y, '#ffd76a', 1.4, .45); J.fx.faiscas(p.x - .17, p.y - 1.1, '#ffd76a', 16, 1.1, { tp: 5 }); l.a.estica?.(1.12, .9, .3); J.fx.numero(D <= 0 ? `-${seg(-D)}` : `+${seg(D)}`, h.x, h.y - h.a.alto - .35, D <= 0 ? '#a8f08a' : '#ffa06a', 1.15, { dur: 1.3 });
  },
  async fim(c) {
    const S = J.S, h = J.heroi, z = c.z, id = c.id, C = CORRIDAS[id], T = Math.round(c.t * 100) / 100, q = this.meu(id), m0 = q?.m || 0, m = C.t.filter(t => T <= t + .049).length, tk = this.tk, nv = Math.max(...J.grupo.map(o => o.s.nv)), novo = !q || T < q.t, D = T - c.f.T; c.on = 0; J.trava = 1; h.mx = h.my = 0; h.a.pose = h.a.tem('joinha') ? 'joinha' : null; J.ui.medidor(null);
    toca(novo ? 'vitoria' : 'nivel', { forca: .6 }); J.fx.coluna(h.x, h.y, m ? CORES[m - 1] : '#fff2c0', 1, 1.2); J.fx.onda(h.x, h.y, '#ffd76a', 2, .7); J.fx.faiscas(h.x, h.y - .6, '#ffd76a', 34, 1.7, { tp: 5 }); c.L.forEach((l, k) => rel.espera(.04 * k).then(() => J.fx.faiscas(l.x - .17, l.y - 1.1, '#ffd76a', 6, .8, { tp: 5 })));
    const M = Math.max(m, m0); if (novo) (S.corridas ??= {})[id] = { t: T, m: M, g: c.am.map(([x, y]) => { const p = z.p(x, y); return poeP(p.x, p.y); }).join(''), p: c.sp }; else q.m = M; this.fS = null; if (M > 1 && m0 < 2) for (const o of J.grupo) o.recalcula?.(); if (M > 2 && m0 < 3) S.sinais.bausDz = (S.sinais.bausDz || 0) + 1; if (M > m0) missoes.xpGrupo((12 + nv * 6) * (M - m0)); missoes.usou('corrida', id); J.jogo.salva();
    await rel.espera(1.05); if (this.tk !== tk || J.S !== S) return; h.a.pose = null; const falta = m < 3 ? C.t[m] : 0, { ui } = J, e = ui.el(`<div class="tela on x1f pst" id="pst"><div><strong>${seg(T)}${SG}</strong><p class="rec">${novo && q ? `Recorde! ${seg(q.t - T)} s mais rápido` : q && !novo ? `Seu melhor tempo: ${seg(q.t)} s` : ''}</p>${this.medalhas(id, M)}<p>${c.rid === 'eu' && novo ? '' : D <= 0 ? 'Você chegou na frente do fantasma.' : `O fantasma chegou ${seg(D)} s antes.`}${falta && M <= m ? `<br>${m ? `Faltam ${seg(T - falta)} s para a próxima medalha.` : `Bronze: ${seg(falta)} s.`}` : ''}</p>${M > 1 && m0 < 2 ? '<p class="rec">Fôlego: o grupo anda 2% mais rápido fora da luta. E um rival novo espera no marco.</p>' : ''}${M > 2 && m0 < 3 ? '<p class="rec">Você ganhou um Baú da Aurora! Ele aparece depois da próxima luta.</p>' : ''}</div><div><button type="button" class="bt pri" data-i="de_novo">De novo</button><button type="button" class="bt" data-i="sai">Sair</button></div></div>`);
    document.body.append(e); e.onclick = v => { const i = v.target.closest('button')?.dataset.i; if (!i) return; toca('ui_toque'); e.remove(); this.limpa(); if (i === 'de_novo') this.comeca(z, M > 1 && m0 < 2 ? 'ouro' : c.rid === 'apr' && (this.meu(id).t < C.t[0] * .97) ? 'eu' : c.rid); };
  },
  // parou de andar no meio da corrida: dá para recomeçar ou desistir
  perto() { const c = J.corrida; if (!c?.on || c.parado < .8) return null; return c.sai ??= { tipo: 'corrida', get x() { return c.P[Math.min(c.i, c.n)].x; }, get y() { return c.P[Math.min(c.i, c.n)].y; }, rotulo: 'Parar a corrida', usa: () => pista.pausa() }; },
  pausa() {
    const c = J.corrida, { ui } = J; if (!c?.on || document.querySelector('#pst')) return; toca('ui_toque'); ui.trancaPausa(1); const e = ui.el('<div class="tela on x1f pst" id="pst"><div><strong>Parar a corrida?</strong></div><div><button type="button" class="bt pri" data-i="de_novo">Recomeçar</button><button type="button" class="bt" data-i="fica">Continuar</button><button type="button" class="bt" data-i="sai">Parar</button></div></div>'); document.body.append(e);
    e.onclick = v => { const i = v.target.closest('button')?.dataset.i; if (!i) return; toca('ui_toque'); e.remove(); ui.trancaPausa(0); if (i === 'fica' || J.corrida !== c) return; const { z, rid } = c; this.limpa(); if (i === 'de_novo') this.comeca(z, rid); };
  },
  // a seta aponta a próxima lanterna
  alvo() { const c = J.corrida, p = c.P[Math.min(c.i, c.n)]; return { z: c.id, x: p.px, y: p.py, semAnel: 1 }; },
  limpa() {
    const c = J.corrida; this.tk = null; if (!c) return; J.corrida = null; for (const o of c.fora) o.fora = 0; J.objs.lista = J.objs.lista.filter(o => !c.O.includes(o)); c.f?.tira(); document.body.classList.remove('pista'); J.ui.medidor(null); if (!c.on) J.trava = 0; J.trilha.length = 0; if (c.h.a.pose === 'joinha') c.h.a.pose = null; document.querySelector('.conta')?.remove(); J.jogo.salva(); J.ui.rastro();
  },
  // o grupo saiu do lugar no meio de tudo
  cai() { if (J.corrida) this.limpa(); },
};
J.pista = pista;
