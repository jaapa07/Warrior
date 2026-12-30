// Duelo 1x1: escolhe um lutador, enfrenta outro na roda de pedra e manda o desafio por link.
// O link leva só o lutador, o jeito de jogar e um apelido; quem recebe luta contra uma cópia guiada pelo jogo. Nada passa por servidor.
import { temFolha } from './ator.js';
import { J, toca } from './ctx.js';
import { rel, sorte, lim, escolhe } from './tempo.js';
import { Heroi, calcula } from './heroi.js';
import { move, distE, angE, YV, perde } from './combate.js';
import { FX } from './fx.js';
import { derruba, ergue } from './peso.js';
import { BASE, arq } from './carga.js';
import { ui, el, $, esc } from './ui.js';
import { ent } from './entrada.js';
import { ritmo } from './ritmo.js';
import { cor } from './gl.js';
import { Ligacao, temSala, veSala } from './rede.js';
import { Remoto, liga, foto as fotografa } from './aovivo.js';
import { LUTADORES, NV_X1 } from './dados/lutadores.js';
import * as salva from './salva.js';

const TODOS = Object.keys(LUTADORES);
// só entra na lista quem já tem corpo próprio
export const ORD = Object.keys(LUTADORES).filter(k => { const f = LUTADORES[k]; return f.kit || f.h !== 'guerreiro' || f.cl === 'campeao' || temFolha('c_' + f.cl); });
const C = [455, 380], RAIO = 3.1, TEMPO = 99, VIDA = 2.3, DURA = 1.8;   // DURA: vida a mais só na arena, para o round render luta

const ATOS = ['a', 'h0', 'h1', 'h2', 'h4', 'b', 'c', 'l', 'esq'], PADRAO = '955555555' + '4';      // o último número é a distância que a pessoa gosta
const NIVEIS = [['Fácil', .25], ['Normal', .55], ['Difícil', .9]];
const CERCO = 40, CHEIO = 11;               // segundos do fim em que a noite começa a fechar e em que ela para
const VERSAO = 4;                         // muda quando a conversa entre os dois celulares mudar
const ERRO = { codigo: 'Não achei essa sala. Confira o código.', cheia: 'Essa sala já tem duas pessoas.', demorou: 'A sala fechou. Crie outra.', ligar: 'Os celulares não se acharam. Tente com os dois no Wi-Fi.', versao: 'Os dois precisam atualizar o jogo: feche e abra de novo.', saiu: 'Seu amigo saiu.', calma: 'Muitas tentativas. Espere um minuto.' };
export const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem('warrior-x1-' + k) || ''; localStorage.setItem('warrior-x1-' + k, v); } catch { /* sem armazenamento */ } return ''; };
export const limpaNome = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
export const ficha = f => ({ id: f.h, nv: NV_X1, xp: 0, pt: 0, tal: Array(18).fill(0), tc: [0, 0, 0, 0], eq: {}, cl: f.cl, ...(f.kit ? { kit: f.kit } : {}) });

// ---- o link
export const fazLink = o => `${location.origin}${location.pathname}?x1=${[o.f, o.e, o.p, encodeURIComponent(o.n), ...(o.d ? [o.d] : [])].join('.')}`;
export function leLink(q = location.search) {
  const v = new URLSearchParams(q).get('x1'); if (!v || v.length > 120) return null; const [f, e, p, n = '', d] = v.split('.'); if (!Object.hasOwn(LUTADORES, f)) return null;
  let nome = n; try { nome = decodeURIComponent(n); } catch { /* fica como veio */ } return { f, e: /^\d{10}$/.test(e) ? e : PADRAO, p: /^[0-9]$/.test(p) ? +p : 5, n: limpaNome(nome), d: d && Object.hasOwn(LUTADORES, d) ? d : null };
}

// ---- o código curto (oito letras): lutador, parceiro, força e jeito de jogar, com conferência. A ordem de LUTADORES não pode mudar, só crescer no fim.
const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', GRAU = [1, 4, 7, 9], FORCA = [2, 4, 6, 8], perto = (L, n) => L.reduce((m, v, i) => Math.abs(v - n) < Math.abs(L[m] - n) ? i : m, 0);
const soma = b => { let c = 21; for (const q of b) { c = c << 1 | +q; if (c & 64) c ^= 67; } for (let i = 0; i < 6; i++) { c <<= 1; if (c & 64) c ^= 67; } return c; };      // CRC de 6 bits: pega qualquer letra trocada
export function fazCodigo(o) {
  const B = [TODOS.indexOf(o.f), o.d ? TODOS.indexOf(o.d) + 1 : 0, perto(FORCA, o.p)]; for (let i = 0; i < 10; i += 2) B.push(perto(GRAU, +o.e[i]) * 4 + perto(GRAU, +o.e[i + 1]));
  let b = ''; [6, 6, 2, 4, 4, 4, 4, 4].forEach((n, i) => { b += B[i].toString(2).padStart(n, '0'); }); b += soma(b).toString(2).padStart(6, '0'); const t = b.match(/.{5}/g).map(q => LETRAS[parseInt(q, 2)]).join(''); return t.slice(0, 4) + '-' + t.slice(4);
}
const arruma = t => String(t || '').slice(0, 40).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V');
// sala ao vivo: cinco letras, no código ou no link
export const leSala = t => { const s = arruma(t); return s.length === 5 ? s : null; }, linkSala = () => leSala(new URLSearchParams(location.search).get('sala'));
export function leCodigo(t) {
  t = arruma(t); if (t.length !== 8) return null; let b = [...t].map(c => LETRAS.indexOf(c).toString(2).padStart(5, '0')).join(''); const certo = soma(b.slice(0, 34)); const B = [6, 6, 2, 4, 4, 4, 4, 4, 6].map(n => { const q = parseInt(b.slice(0, n), 2); b = b.slice(n); return q; });
  const s = B.pop(), f = TODOS[B[0]], d = B[1] ? TODOS[B[1] - 1] : null; return s !== certo || !f || d === undefined ? null : { f, d, p: FORCA[B[2]], e: B.slice(3).map(q => '' + GRAU[q >> 2] + GRAU[q & 3]).join(''), n: '' };
}
// manda pelo celular ou copia; devolve o aviso para a tela
export async function envia(t, l, est) {
  if (ent.toque && navigator.share) { try { await navigator.share({ title: 'Warrior: duelo', text: t, url: l }); est.textContent = 'Desafio enviado.'; return; } catch (x) { if (x.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(t + ' ' + l); est.textContent = 'Link copiado. Cole na conversa com seu amigo.'; } catch { est.innerHTML = `Copie o link:<input readonly value="${esc(l)}">`; est.querySelector('input').select(); }
}

// ---- quem joga do outro lado
class Rival extends Heroi {
  constructor(f, s) { super(f.h, s); this.time = 1; this.rival = 1; this.acordado = 1; this.barraT = 0; this.nv = s.nv; this.hpV = this.hp; }
  acorda() {} aviso() {}
  quadro(dt) { super.quadro(dt); this.hpV += (this.hp - this.hpV) * Math.min(1, dt * 4); }
}
const LONGE = new Set(['tiros', 'chuva', 'ergue', 'pisca', 'caveiras', 'dreno', 'costas', 'fileira']), LONGE_H = new Set(['facas', 'lobo_esp', 'lamento', 'cadeia', 'drone', 'fenda', 'danca', 'orbe_fogo', 'quebra_cranio', 'investida', 'fumaca', 'totem_vida', 'baluarte', 'geleira', 'trompa']);
const CURA = new Set(['x_seiva', 'x_casca', 'k_oracao', 'totem_vida', 'k_respira']);
const alcance = h => h.f ? h.f[0][0] === 'apoio' ? 9 : h.f[0][0] === 'corre' ? h.f[0][1].d < 0 ? 2 : h.f[0][1].d + .3 : LONGE.has(h.f[0][0]) ? 4.6 : 1.9 : LONGE_H.has(h.id) ? 3.4 : 2;

// no 2x2 cada um briga com o adversário mais perto, sem ficar trocando toda hora
function alvo(h) {
  if (!J.x1) return h === J.heroi ? x1.rival : J.heroi; let m = null, md = 1e9; for (const v of h.time ? J.grupo : J.inimigos) { if (v.caido || v.morto || v.escondido) continue; const d = distE(h, v) * (v === h.quem ? .7 : 1); if (d < md) { md = d; m = v; } } return h.quem = m;
}
// a cópia: lê o que o outro faz, escolhe os golpes na proporção de quem mandou o desafio
function pensa(h, dt) {
  const b = h.ia ??= { e: PADRAO, q: .55 }, al = alvo(h); if (!al || J.trava || al.caido) { h.embala(0, 0, 14, dt); return; } if (h.parado) return; const e = i => +b.e[i], q = b.q, d = distE(h, al) - al.r, w = angE(h, al), tiro = !!h.d.golpes[0].tiro;
  b.t = (b.t || 0) - dt; b.vai = (b.vai || 0) - dt; b.lado ??= 1; if ((b.tl = (b.tl || 0) - dt) < 0) { b.tl = sorte(.8, 2.2); if (Math.random() < .5) b.lado *= -1; }
  // foge do golpe que está vindo (cada golpe é olhado uma vez só)
  if (h.cdEsq <= 0 && (!h.ocupado || h.ocupado === 'golpe')) {
    const pg = al.ocupado && !al.d.golpes?.[0].tiro && d < 1.7 && al.tk !== b.vi, pr = J.proj.find(p => p.time !== h.time && !p.vi && distE(p, h) < 1.8 && Math.abs(((angE(p, h) - p.ang + 9.4248) % 6.2832) - 3.1416) < .5);
    if (pg) b.vi = al.tk; if (pr) pr.vi = 1; if ((pg || pr) && Math.random() < (.1 + .75 * q) * (.35 + e(8) / 9) * (h.ocupado ? .3 : 1) * (pr ? .75 : .8)) { const a = pr ? pr.ang + 1.57 * b.lado : tiro ? w + 3.14 + sorte(-.6, .6) : w + (Math.random() < .5 ? 1.7 : 3.1) * b.lado; h.esquiva(Math.cos(a), Math.sin(a) * YV); return; }
    if ((pg || pr) && !h.ocupado && h.fol > .3 && Math.random() < .12 + q * .5) b.def = sorte(.35, .9);
  }
  if (h.ocupado) return; const vida = h.hp / h.st.hp, zonzo = al.parado || al.ocupado === 'hab';
  if (b.t <= 0) {
    b.t = sorte(.12, .5) * (1.7 - q) * (zonzo ? .4 : 1); if (h.sup >= 100 && d < (tiro ? 3.6 : 2) && Math.random() < .4 + q * .4) { h.usa(3); return; }
    const L = []; for (let i = 0; i < 3; i++) { const v = h.d.habs[i]; if (!h.podeHab(i) || d > alcance(v)) continue; if (CURA.has(v.id) && vida > .7) continue; L.push([e(i + 1) * (CURA.has(v.id) ? 2.5 : 1), () => h.usa(i)]); }
    if (h.podeClasse() && d < 3) L.push([e(4), () => h.usaClasse()]); for (const [k, i] of [['b', 5], ['c', 6], ['l', 7]]) if (!(h.cdC?.[k] > 0) && d < (tiro ? 4 : 2.3)) L.push([e(i) * .7, () => h.especial(k === 'l' ? 'livre' : k, h.sup > 60 && h.sup < 85 && Math.random() < q * .5 ? 3 : 2)]);
    if (d < (tiro ? 4.4 : .9)) L.push([e(0) * (tiro ? 1.5 : 1.8), () => { b.seq = 1 + (Math.random() * (2 + q * 3) | 0) + (tiro ? 0 : 1); }]); if (!L.length && !tiro && d < 3.4 && Math.random() < .35 + q * .5) b.vai = .9;      /* sem golpe à mão: parte para cima */ let s = L.reduce((a, v) => a + v[0], 0) + (1 - q) * 9; s *= Math.random(); for (const v of L) if ((s -= v[0]) < 0) { v[1](); break; } if (h.ocupado) return;
  }
  if (b.seq > 0 && d < (tiro ? 5 : 1.35)) { b.seq--; h.ataca(al); return; } b.seq = 0;
  if (b.foge) {       // só nos testes: foge em círculo e atira, como quem joga de longe costuma fazer
    let m = null, mk = -1e9; for (let i = 0; i < 16; i++) { const g = i * .3927, x = h.x + Math.cos(g) * 1.3, y = h.y + Math.sin(g) * 1.3 * YV, c = distE(x1.c, { x, y }), k = Math.min(4, distE({ x, y }, al)) - (c > x1.raio - .2 ? (c - x1.raio + .2) * 6 : 0) + Math.cos(g - (b.gf ?? g)) * .35; if (k > mk) { mk = k; m = g; } } b.gf = m;
    if (d < 1.3 && h.cdEsq <= 0) { h.esquiva(Math.cos(m), Math.sin(m) * YV); return; } if (d < 3.4) h.passeia(Math.cos(m), Math.sin(m) * YV, dt, 1); else h.embala(0, 0, 14, dt); h.ang = w; return;
  }
  // anda: chega perto, guarda distância ou rodeia
  const quer = tiro ? b.foge ? 4.2 : 2.1 + e(9) * .17 : zonzo || b.t < .15 || b.vai > 0 ? .55 : .7 + e(9) * .09, dc = distE({ x: x1.c.x, y: x1.c.y }, h); let vx = 0, vy = 0; if (d > quer + .25) { vx = Math.cos(w); vy = Math.sin(w); } else if (d < quer - .35 && dc < x1.raio - .35) { vx = -Math.cos(w) * .9; vy = -Math.sin(w) * .9; } vx += -Math.sin(w) * b.lado * .55; vy += Math.cos(w) * b.lado * .55;
  if (dc > x1.raio - .5) { const k = angE(h, x1.c), f = dc > x1.raio - .1 && x1.raio < RAIO ? 2.4 : .8; vx += Math.cos(k) * f; vy += Math.sin(k) * f; } const l = Math.hypot(vx, vy); if (l > .1) h.passeia(vx / l, vy / l * YV, dt, Math.min(1, l) * (.72 + q * .28)); h.a.olha(Math.cos(w), 0); if (d < 4) h.ang = w;
}

// ---- duelo dentro da campanha: a força do rival parte das contas de quem joga e se ajusta um pouco a cada resultado (perto de 7 vitórias em 10)
export const campanha = {
  // medido com robô: a força que dá umas 7 vitórias em 10 cresce com o nível (talentos e equipamento somam o que a conta não vê)
  get f() { return (J.S.duelo?.f ?? 1) * (1.1 + lim((J.heroi.s.nv - 4) / 20, 0, 1) ** 1.4 * 1.02 + lim(J.heroi.s.nv - 24, 0, 40) * .016); },
  pensa,
  aprende(g) { const d = J.S.duelo ??= { f: 1, v: 0, p: 0 }; d.f = lim(d.f * (g ? 1.05 : .88), .5, 1.9); d[g ? 'v' : 'p']++; },
  async desafiante(st, z, L, r) {
    const F = LUTADORES[st.lut], s = { ...ficha(F), nv: L.s.nv }, v = new Rival(F, s); v.nome = st.titulo; v.ia = { e: PADRAO, q: [.4, .55, .7][J.S.op.dif ?? 1] ?? .55 }; await v.a._p.catch(() => {}); for (let i = 0; i < 100 && v.a.arte !== v.d.arte && v.temRoupa(); i++) await new Promise(ok => setTimeout(ok, 40));
    const B = calcula('guerreiro', { id: 'guerreiro', nv: s.nv, tal: Array(18).fill(0), tc: [0, 0, 0, 0], eq: {}, cl: 'campeao' }), forca = q => Math.max(q.atq, q.mag) * (1 + q.crit * (.6 + (q.critDano || 0))) * (1 + (q.golpeP || 0)), casca = q => q.hp * (100 + q.def * 2.1), k = this.f * (st.leve || 1);
    v.st.hp = v.hp = v.hpV = Math.round(v.st.hp * VIDA * (F.hp || 1) * forca(L.st) / forca(B) * k); v.fx = (F.f || 1) * casca(L.st) / casca(B) / VIDA * k / (J.dific || 1); v.zona = v.a.zona = z; J.inimigos.push(v); x1.rival = v; x1.c = r.c; return v;
  },
};

export const x1 = {
  c: { x: 0, y: 0 }, rival: null, par: null, lados: [[], []], on: 0,
  todos() { return this.lados.flat(); }, vida(t) { return this.lados[t].reduce((s, v) => s + (v.caido ? 0 : v.hp / v.st.hp), 0); },
  placar: [0, 0], usos: null, raio: RAIO,
  // o cerco: no fim do tempo a noite fecha em volta da roda. Fora da luz a vida escorre, e ninguém ganha fugindo
  cerca(dt) {
    if (this.resta > CERCO) return; const k = lim((CERCO - this.resta) / (CERCO - CHEIO), 0, 1), L = 13; this.raio = RAIO - (RAIO - (this.par ? 1.8 : 1.35)) * k * k * (3 - 2 * k); let q = this.noite;
    if (!q) { q = this.noite = J.fx.add({ tipo: FX.noite, x: this.c.x, y: this.c.y, w: L, h: L * YV / .62, cor: '#a06cff', chao: 1, s: 3 }); ui.nomeGrande('Fique dentro da luz', '', 0, 1); toca('sombra', { forca: .9 }); } q.k = Math.min(1, q.k + dt * .8); q.g = this.raio / L * 2;
    if (Math.random() < dt * 40) { const w = Math.random() * 6.283, x = this.c.x + Math.cos(w) * this.raio, y = this.c.y + Math.sin(w) * this.raio * YV; J.fx.par({ x, y, vx: sorte(-.15, .15), vy: -sorte(.35, .9), tam: sorte(.03, .07), c: [.66, .42, 1], dur: sorte(.6, 1.1), tp: Math.random() < .4 ? 4 : 0 }); }
    for (const v of this.todos()) { if (v.caido || v.morto || v.remoto || distE(this.c, v) <= this.raio) { v.frio = 0; continue; } v.frio = (v.frio || .3) + dt; if (v.frio >= .5 && this.on === 1) { v.frio -= .5; perde(v, v.st.hp * .016, null, '#c9a0ff', .8); v.a.lampeja('#a06cff', .6, .2); } }
  },
  amanhece() { this.raio = RAIO; const q = this.noite; if (!q) return; this.noite = null; rel.anima(.5, k => { q.alfa = 1 - k; }).then(() => J.fx.tira(q)); },
  mede(h) { const f = h.lut || LUTADORES[TODOS.find(k => LUTADORES[k].h === h.id && LUTADORES[k].cl === h.s.cl && LUTADORES[k].kit === h.s.kit)] || {}; h.fx = f.f || 1; h.st.hp = Math.round(h.st.hp * VIDA * DURA * (f.hp || 1)); },
  // quem luta de longe: o golpe chega mais fraco quanto maior a distância, e recuar é mais lento; quem luta de perto corre um pouco mais para alcançar
  B: { d0: 1.7, d1: 3.8, min: .6, corre: 1.2, recua: .72 },
  pesa(de, em) { let k = de.fx || 1; if (em && de.d.golpes[0].tiro) { const B = this.B, d = distE(de, em) - em.r; k *= 1 - (1 - B.min) * lim((d - B.d0) / (B.d1 - B.d0), 0, 1); } return k; },
  passo(h, vx, vy) { const o = this.on === 1 && alvo(h); if (!o || o.caido) return 1; const d = distE(h, o), l = Math.hypot(vx, vy) || 1, vai = (vx * (o.x - h.x) + vy * (o.y - h.y) / YV) / l / (d || 1); return h.d.golpes[0].tiro ? vai < -.35 ? this.B.recua : 1 : d > 1.7 && vai > .5 ? this.B.corre : 1; },
  pensa,
  // conta o que a pessoa usa, para a cópia dela lutar parecido
  conta(h, k) { if (h === J.heroi && this.on && this.usos && k in this.usos) this.usos[k]++; },
  estilo() { const u = this.usos, n = ATOS.reduce((s, k) => s + (k === 'a' ? 0 : u[k]), 0); if (n + u.a < 12) return PADRAO; const m = Math.max(1, ...ATOS.slice(1, 8).map(k => u[k])); return ATOS.map(k => k === 'a' ? lim(Math.round(u.a / Math.max(1, n) * 3), 3, 9) : k === 'esq' ? lim(Math.round(u.esq / Math.max(4, u.t) * 27), 0, 9) : lim(Math.round(u[k] / m * 9), 1, 9)).join('') + lim(Math.round(u.d / Math.max(1, u.nd) * 2), 0, 9); },
  quadro(dt) {
    if (!this.on) return; J.combateT = J.t; const h = J.heroi, r = this.par ? this.lados[1].filter(v => !v.caido).sort((a, b) => distE(h, a) - distE(h, b))[0] || this.rival : this.rival; for (const v of this.todos()) { const d = distE(this.c, v); if (d > RAIO) { const w = angE(v, this.c), k = d - RAIO; v.x += Math.cos(w) * k; v.y += Math.sin(w) * k * YV; if (!v.zona.livre(v.x, v.y)) move(v, 0, 0); } }
    if (this.on !== 1) return; this.resta -= dt; this.usos.t += dt; this.usos.d += distE(h, r); this.usos.nd++; this.cerca(dt); if (this.on !== 1) return; const s = Math.max(0, Math.ceil(this.resta)); if (s !== this._s) { this._s = s; const t = $('#x1h b'); if (t) { t.textContent = s; t.classList.toggle('fim', s < 11); } if (s < 6 && s) toca('ui_toque', { forca: .5 }); } if (this.rede && J.t > (this.prxE || 0)) { this.prxE = J.t + .045; this.rede.ligeiro(fotografa(this.lados[0], this.c, this.resta)); } if (this.resta <= 0 && (!this.rede || this.rede.dono)) this.acaba(this.vida(0) >= this.vida(1) ? 0 : 1);
  },
  acaba(quem) { if (this.on !== 1) return; if (this.rede?.dono) this.rede.manda({ t: 'fim', n: this.nr, q: 1 - quem }); this.on = 2; this.amanhece(); this.fimRound?.(quem); },

  // ---- prepara o lugar uma vez só
  async entraArena() {
    if (this.pronta) return; const S = salva.novoJogo(), op = salva.ultimo(salva.todos())?.S?.op; if (op) S.op = { ...S.op, ...op }; S.op.dif = 1; S.vistos = { includes: () => true, push() {} }; S.lugar = 'ruinas'; J.S = S; J.x1 = this; J.dific = 1; J.som.volume({ musica: S.op.mus, efeitos: S.op.efe });
    const M = J.mundo, z = M.zona('ruinas'); M.hora = J.horaFixa = .52; if (!z.pronta) await z.carrega(); M.viz = null; M.passagem = 1; const velha = M.atual; M.atual = z; if (velha && velha !== z) velha.esvazia(); this.c = z.m(...C); this.z = z; await z.primeiros?.(); this.pronta = 1; document.body.classList.add('x1');
    J.duelo = { perde: (h, de, g) => this.cai(h, de, g) };
  },
  // no 2x2 a luta segue enquanto houver alguém de pé; se você cai, assume o parceiro
  cai(h, de, g) {
    const sobra = this.lados[h.time].find(v => v !== h && !v.caido); if (this.rede && !h.remoto && sobra && this.on === 1 && !h.caido) this.rede.manda({ t: 'caiu', n: this.nr, k: this.lados[0].indexOf(h) });      // ao vivo no 2x2: caiu um, o outro continua
    else if (this.rede) { if (this.on !== 1 || h.caido || h.remoto && !sobra) { h.hp = Math.max(1, h.hp); return; } if (!h.remoto) { h.hp = 1; h.invul = 99; h.tk++; h.ocupado = 'fim'; h.ef = {}; Object.assign(h.a, { pose: 'dor', alt: 0 }); this.ultimo = h; if (this.rede.dono) this.acaba(1); else this.rede.manda({ t: 'cai', n: this.nr }); return; } }
    if (h.caido || this.on !== 1) { h.hp = Math.max(1, h.hp); return; } h.hp = 1; h.invul = 99; h.tk++; h.ocupado = 'fim'; h.ef = {}; h.a.pose = 'dor'; h.a.alt = 0; this.ultimo = h; const o = this.lados[h.time].find(v => v !== h && !v.caido); if (!o) { this.deita(h, de, g); return this.acaba(h.time ? 0 : 1); }
    h.caido = .01; h.hp = 0; if (h.time) h.morto = 1; this.deita(h, de, g); toca('morte', { forca: .8 }); J.mundo.treme(.08); if (h === this.rival) { this.rival = o; J.chefe = o; ui.chefe(o); }
    if (h === J.heroi) { ui.aviso(`Agora você é ${o.nome}.`, '#ffd76a'); rel.espera(.5).then(() => { if (this.on === 1 && J.heroi === h && !o.caido) { if (o.ocupado === 'golpe') { o.tk++; o.ocupado = null; o.a.pose = null; } J.heroi = o; J.semNome = o.nome; ui.grupo(); } }); }
  },
  deita(p, de, g) { return p.corpo ? p.deitou : (p.deitou = derruba(p, de || this.lados[1 - p.time].find(v => !v.caido), g)); },
  async poeLutadores(eu, ele, ia, par, iaP) {
    const F = LUTADORES[eu], R = LUTADORES[ele], h = new Heroi(F.h, ficha(F)), r = new (this.rede ? Remoto : Rival)(R, ficha(R)), T = [h, r]; h.nome = F.nome; r.nome = R.nome; r.ia = ia; this.par = par || null; if (par) { const A = LUTADORES[par[0]], B = LUTADORES[par[1]], a = new Heroi(A.h, ficha(A)), b = new (this.rede ? Remoto : Rival)(B, ficha(B)); a.nome = A.nome; b.nome = B.nome; a.ia = iaP || { e: PADRAO, q: .6 }; b.ia = { ...ia, e: PADRAO }; T.push(a, b); } document.body.classList.toggle('x2', !!par); J.semNome = F.nome; await Promise.all(T.map(async v => { await v.a._p.catch(() => {}); for (let i = 0; i < 200 && v.d.arte && v.a.arte !== v.d.arte && v.temRoupa(); i++) await new Promise(ok => setTimeout(ok, 40)); }));
    this.lados = [T.filter(v => !v.time), T.filter(v => v.time)]; J.grupo = this.lados[0]; J.heroi = h; J.inimigos = this.lados[1].slice(); this.rival = r; for (const v of T) { v.zona = this.z; v.a.zona = this.z; }
  },
  poeNoLugar() {
    this.amanhece(); const [A, B] = this.lados; J.heroi = A[0]; this.rival = B[0]; J.semNome = A[0].nome; J.inimigos = B.slice(); this.ultimo = null; J.proj.length = 0; J.areas.length = 0; J.extras.length = 0; J.avisos.length = 0; this.todos().forEach(v => { const i = v.time, n = this.lados[i].indexOf(v), dy = this.par ? n ? -.75 : .75 : 0; ergue(v, 1); v.caido = 0; v.morto = 0; v.quem = null; v.tk++; v.ocupado = null; v.ef = {}; v.hp = v.hpV = v.hpUI = v.st.hp; v.escudo = 0; v.invul = 0; v.noAr = 0; v.vz = 0; v.kx = v.ky = 0; v.cd = [0, 0, 0]; v.cdC = {}; v.cdK = 0; v.cdEsq = 0; v.fol = 1; v.df = 0; if (v.ia) v.ia.def = 0; v.contra = 0; v.imune = 0; v.fila = 0; v.provoca = 0; const L = i !== (this.rede && !this.rede.dono ? 1 : 0); v.net = null; v.poeXY(this.c.x + (L ? 1 : -1) * (n ? 2 : 1.7), this.c.y + dy); v.ang = L ? Math.PI : 0; Object.assign(v.a, { pose: null, alt: 0, rot: 0, incl: 0, alfa: 1, claro: 1, dir: 'lado', vira: L ? -1 : 1 }); }); ritmo.zera(); J.combateT = J.t;
  },
  async round(n) {
    this.nr = n; this.poeNoLugar(); this.on = 3; this.resta = TEMPO; this._s = null; J.trava = 1; ui.grupo(); J.chefe = this.rival; ui.chefe(this.rival); this.marca(); ui.nomeGrande(this.placar[0] === 1 && this.placar[1] === 1 ? 'Último round' : 'Round ' + n, '', 1); toca('trompa', { forca: .6 }); await rel.espera(1.5, 1); J.trava = 0; this.on = 1; ui.nomeGrande('Lute!', '', 0, 1); if (this.jaFim) rel.espera(.05).then(() => this.acaba(this.jaFim.q)); toca('turno');
    const q = await new Promise(ok => { this.fimRound = ok; }), V = this.lados[q].filter(v => !v.caido), p = this.ultimo?.time === 1 - q ? this.ultimo : this.lados[1 - q].find(v => !v.caido) || this.lados[1 - q][0]; this.placar[q]++; this.marca(); J.trava = 1; for (let i = J.proj.length; i--;) J.proj.splice(i, 1); J.areas.length = 0; for (const v of V) v.invul = 99; rel.lento = .3; J.mundo.treme(.1); toca('impacto_pesado'); J.fx.impacto(p.x, p.y - p.a.alto * .5, p.c, 1.6, .5); await rel.espera(.8, 1); rel.lento = 1; await Promise.race([rel.espera(2.6, 1), Promise.all(this.lados[1 - q].filter(v => !v.caido).map(v => { v.tk++; v.ocupado = 'fim'; return this.deita(v); }))]); for (const v of V) { v.tk++; v.ocupado = 'fim'; v.a.pose = v.a.tem('mag') ? 'mag' : null; v.a.alt = 0; v.a.rot = 0; } toca(q ? 'derrota' : 'vitoria', { forca: .7 }); await rel.espera(1.5, 1); return q;
  },
  marca() { let h = $('#x1h'); if (!h) { h = el('<div id="x1h"><span></span><b></b><span></span></div>'); $('#hud').append(h); } const b = n => '<i class="on"></i>'.repeat(n) + '<i></i>'.repeat(2 - n), S = h.querySelectorAll('span'); S[0].innerHTML = b(this.placar[0]); S[1].innerHTML = b(this.placar[1]); h.querySelector('b').textContent = Math.ceil(this.resta); },
  async luta(eu, des, nivel, meuPar) {
    this.des = des; this.eu = eu; this.nivel = nivel; const livre = !des, ele = des?.f || escolhe(ORD.filter(k => k !== eu && k !== meuPar)), par2 = meuPar ? des?.d || escolhe(ORD.filter(k => k !== eu && k !== meuPar && k !== ele)) : null, q = des ? .4 + des.p * .06 : NIVEIS[nivel][1]; await ui.cortina(1);
    try { await this.entraArena(); await this.poeLutadores(eu, ele, { e: des?.e || PADRAO, q }, par2 && [meuPar, par2]); } catch (e) { console.error(e); await ui.cortina(0); return this.falha?.('Não deu para abrir a arena. Tente de novo.'); }
    $('#titulo')?.remove(); $('#x1f')?.remove(); if (des?.n) this.rival.nome = `${des.n}, ${LUTADORES[ele].nome}`; this.ele = ele; this.meuPar = meuPar || null; this.nomes = this.lados[1].map(v => v.nome); this.placar = [0, 0]; this.usos = Object.fromEntries(ATOS.map(k => [k, 0]).concat([['t', 0], ['d', 0], ['nd', 0]])); this.t0 = J.t; J.modo = 'jogo'; J.derrota = 0; this.poeNoLugar(); ui.hud(true); this.marca(); const M = J.mundo; M.corta(this.c.x, this.c.y - .4); M.medidas(); M.clima(0); this.z.fluxo(M.cam, 1); J.jogo.liga(); J.musCena = 'chefe'; J.jogo.musica(); if (!this.sai_) { this.sai_ = el(`<button type="button" class="x1s">Sair</button>`); this.sai_.onclick = () => this.sai(); $('#hud').append(this.sai_); }
    await ui.cortina(0); let n = 1; while (Math.max(...this.placar) < 2) { await this.round(n++); if (this.fora) return; } this.fim(livre);
  },
  fim() {
    const [a, b] = this.placar, g = a > b, d = this.des, F = LUTADORES[this.eu], nome = guarda('nome'); this.on = 0; J.trava = 1; J.musCena = null;
    const p = lim(Math.round((g ? 5 : 2) + (g ? (2 - b) * 1.5 : a) + (d ? d.p * .1 : this.nivel)), 0, 9), meu = { f: this.eu, e: this.estilo(), p, n: nome, d: this.meuPar }; guarda('estilo_' + this.eu, meu.e + p);
    const e = el(`<div class="tela x1f on" id="x1f"><strong>${g ? 'Você venceu' : 'Você perdeu'}</strong><p>${a} a ${b} contra ${esc(this.nomes.join(' e '))}</p><label><span>Seu apelido (aparece no desafio)</span><input maxlength="12" value="${esc(nome)}" autocomplete="off" enterkeyhint="done"></label><button type="button" class="bt pri" data-i="manda">${d ? 'Mandar a resposta' : 'Desafiar um amigo'}</button><p class="est" aria-live="polite">${esc(d ? 'Seu amigo luta contra a cópia do seu ' : 'Ele vai lutar contra uma cópia do seu ') + esc(F.nome)}${this.meuPar ? ' e do parceiro' : ''}.</p><button type="button" class="bt" data-i="de_novo">Lutar de novo</button><button type="button" class="bt" data-i="troca">Trocar de lutador</button><button type="button" class="lk" data-i="sai">Voltar ao início</button></div>`);
    document.body.append(e); e.onclick = async v => { const i = v.target.closest('button')?.dataset.i; if (!i) return; toca('ui_toque'); if (i === 'sai') return this.sai(); if (i === 'de_novo') { e.remove(); return this.luta(this.eu, d, this.nivel, this.meuPar); } if (i === 'troca') { e.remove(); return this.tela(d); } meu.n = limpaNome(e.querySelector('input').value); guarda('nome', meu.n); const l = fazLink(meu), t = (g ? `Venci com o ${F.nome}. Duvido você ganhar de mim no duelo do Warrior!` : `Te desafio para um duelo no Warrior. Eu vou de ${F.nome}!`) + ` Código: ${fazCodigo(meu)}`; this.ultLink = l; return envia(t, l, e.querySelector('.est')); };
  },
  // ---- ao vivo: a mesma arena, com o amigo do outro lado
  marco(k) { const R = this.rede, M = R.marcos ??= {}; R.manda({ t: 'marco', k }); return new Promise(ok => { if (M[k]) ok(); else M[k + '!'] = ok; }); },
  chega(m) {
    const R = this.rede, r = this.rival; const quem = k => { const v = k === 0 || k === 1 ? this.lados[1][k] : null; return v?.remoto && this.on === 1 ? v : null; }; if (m.t === 'e') { if (r?.remoto && this.on === 1 && Array.isArray(m.L)) { this.lados[1].forEach((v, k) => { if (m.L[k]) v.estado({ i: m.i, e: m.L[k].e, s: m.L[k].s }); }); if (!R.dono && m.r > 0 && m.r <= TEMPO && Math.abs(m.r - this.resta) > .4) this.resta = m.r; } } else if (m.t === 'g') quem(m.n)?.golpe(m); else if (m.t === 'caiu') { const v = m.n === this.nr && quem(m.k); if (v) this.cai(v); } else if (m.t === 'marco' && /^[a-z]\d{1,4}$/.test(m.k)) { const M = R.marcos ??= {}; M[m.k] = 1; M[m.k + '!']?.(); if (m.k[0] === 'v') R.querRev?.(); }
    else if (m.t === 'cai' && R.dono && m.n === this.nr) this.acaba(0); else if (m.t === 'fim' && !R.dono && m.n === this.nr && (m.q === 0 || m.q === 1)) { if (this.on === 3) this.jaFim = m; else this.acaba(m.q); } else if (m.t === 'oi') R.oi?.(m);
  },
  // os dois dizem com quem lutam e o apelido; versões diferentes do jogo não se entendem
  apresenta(R, eu) { this.rede = R; R.ouve(m => this.chega(m)); return new Promise((ok, no) => { R.oi = m => m.v === VERSAO && Object.hasOwn(LUTADORES, m.f) ? ok({ f: m.f, n: limpaNome(m.n), d: Object.hasOwn(LUTADORES, m.d) ? m.d : 'paladina', m: m.m === 2 ? 2 : 1 }) : no(Object.assign(new Error('versao'), { cod: 'versao' })); R.manda({ t: 'oi', v: VERSAO, n: guarda('nome'), ...eu() }); }); },
  async aoVivo(eu, ele, nome, par) {
    const R = this.rede; this.eu = eu; this.ele = ele; this.parVivo = par; R.aoCair = c => this.soltou(c); R.lento = v => { if (v !== this._lento) { this._lento = v; if (v && this.on === 1) ui.aviso('A internet está lenta.', '#ffd9a0'); } }; await ui.cortina(1); try { await this.entraArena(); await this.poeLutadores(eu, ele, null, par); } catch (e) { console.error(e); R.fecha(); return; }
    const r = this.rival; for (const v of this.lados[1]) { v.base = this.c; v.rede = R; } this.lados[0].forEach((v, k) => liga(v, R, this.c, k, this.lados[1])); if (nome) r.nome = `${nome}, ${LUTADORES[ele].nome}`; $('#x1t')?.remove(); $('#titulo')?.remove(); $('#x1f')?.remove(); this.nomes = this.lados[1].map(v => v.nome); this.placar = [0, 0]; this.usos = Object.fromEntries(ATOS.map(k => [k, 0]).concat([['t', 0], ['d', 0], ['nd', 0]])); this.meuPar = null; J.modo = 'jogo'; J.derrota = 0; this.poeNoLugar(); ui.hud(true); this.marca(); const M = J.mundo; M.corta(this.c.x, this.c.y - .4); M.medidas(); M.clima(0); this.z.fluxo(M.cam, 1); J.jogo.liga(); J.musCena = 'chefe'; J.jogo.musica(); if (!this.sai_) { this.sai_ = el(`<button type="button" class="x1s">Sair</button>`); this.sai_.onclick = () => this.sai(); $('#hud').append(this.sai_); }
    await ui.cortina(0); const b = this.luta_ = (this.luta_ || 0) + 1; let n = b * 10; while (Math.max(...this.placar) < 2) { await this.marco('r' + ++n); if (this.fora) return; this.jaFim = null; await this.round(n - b * 10); if (this.fora) return; } this.fimVivo();
  },
  fimVivo() {
    const [a, b] = this.placar, R = this.rede, k = 'v' + this.luta_; this.on = 0; J.trava = 1; J.musCena = null; const e = el(`<div class="tela x1f on" id="x1f"><strong>${a > b ? 'Você venceu' : 'Você perdeu'}</strong><p>${a} a ${b} contra ${esc(this.nomes.join(' e '))}</p><button type="button" class="bt pri" data-i="rev">Revanche</button><p class="est" aria-live="polite">${R.marcos?.[k] ? 'Seu amigo quer revanche.' : ''}</p><button type="button" class="lk" data-i="sai">Voltar ao início</button></div>`), est = e.querySelector('.est');
    document.body.append(e); R.querRev = () => { if (!e.vai) est.textContent = 'Seu amigo quer revanche.'; }; e.onclick = async v => { const i = v.target.closest('button')?.dataset.i; if (!i || e.vai) return; toca('ui_toque'); if (i === 'sai') return this.sai(); e.vai = 1; e.querySelector('.pri').disabled = true; est.textContent = 'Esperando o seu amigo aceitar…'; await this.marco(k); if (this.fora) return; R.querRev = null; this.aoVivo(this.eu, this.ele, this.nomes[0].includes(', ') ? this.nomes[0].split(', ')[0] : '', this.parVivo); };
  },
  soltou(c) { if (this.fora) return; this.fora = 1; this.on = 0; J.trava = 1; rel.lento = 1; $('#x1f')?.remove(); const e = el(`<div class="tela x1f on" id="x1f"><strong>A luta parou</strong><p>${c === 'saiu' ? 'Seu amigo saiu ou a internet caiu.' : 'A ligação entre os celulares caiu.'}</p><button type="button" class="bt pri" data-i="sai">Voltar ao início</button></div>`); document.body.append(e); e.onclick = v => { if (v.target.closest('button')) this.sai(); }; },
  sai() { this.fora = 1; if (this.rede && !this.rede.fim) { this.rede.fecha(); return setTimeout(() => { location.href = location.pathname; }, 120); } location.href = location.pathname; },

  // ---- escolha do lutador
  tela(des = this.des, volta, sala) {
    $('#x1t')?.remove(); let f = guarda('lutador'), nv = +(guarda('nivel') || 1); if (!Object.hasOwn(LUTADORES, f)) f = 'campeao'; if (!NIVEIS[nv]) nv = 1; let par = guarda('par'), dois = des ? !!des.d : guarda('modo') === '2', vez = 0; if (!ORD.includes(par)) par = 'paladina'; if (!ORD.includes(f)) f = 'campeao'; J.trava = 1; const foto = k => { const i = TODOS.indexOf(k); return `<i class="lut" style="background-image:url(${arq('lutadores.webp').startsWith(BASE) ? arq('lutadores.webp') : BASE + 'lutadores.webp'});background-position:${i % 6 * 20}% ${(i / 6 | 0) * 20}%"></i>`; };
    const e = el(`<div class="x1t" id="x1t"><div class="cx"><header>${des ? `${foto(des.f)}<div><h2>${esc(des.n || 'Um amigo')} desafiou você</h2><p>Vai lutar de ${esc(LUTADORES[des.f].nome)}. ${des.d ? `O parceiro é ${esc(LUTADORES[des.d].nome)}. ` : ''}Quem ganhar dois rounds vence.</p></div>` : sala ? '<div><h2>Luta ao vivo</h2><p>Um amigo está esperando você. Escolha o seu lutador e entre. Quem ganhar dois rounds vence.</p></div>' : '<div><h2>Duelo</h2><p>Quem ganhar dois rounds vence. Segure o escudo para defender.</p></div>'}</header>${des || sala ? '' : '<section class="cod"><button type="button" class="bt pri" data-i="vivo">Jogar ao vivo com um amigo</button><div class="cria sala" hidden><output></output><p>Mande o código e volte para esta tela. A luta começa quando o seu amigo entrar. Você ainda pode trocar o lutador.</p><button type="button" class="bt pri" data-i="chama">Mandar para o amigo</button><button type="button" class="lk" data-i="fecha">Fechar a sala</button><p class="nota">Os dois celulares se ligam direto. Jogue com quem você conhece.</p></div><div class="chips dois"><button type="button" data-i="tenho" aria-expanded="false">Tenho um código</button><button type="button" data-i="cria" aria-expanded="false">Mandar a minha cópia</button></div><div class="cria copia" hidden><output></output><p></p><button type="button" class="bt pri" data-i="envia">Mandar para o amigo</button></div><form class="tenho" hidden><input maxlength="12" placeholder="CÓDIGO" aria-label="Código do amigo" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="bt pri">Entrar</button></form><p class="est2" aria-live="polite"></p></section><div class="chips dois" role="group" aria-label="Quantos lutam"><button type="button" data-m="1">1x1</button><button type="button" data-m="2">2x2 com parceiro</button></div>'}<div class="dupla" role="group" aria-label="Sua dupla"><button type="button" data-v="0"><span></span><b></b><small>Você</small></button><button type="button" data-v="1"><span></span><b></b><small>Parceiro (o jogo controla)</small></button></div><div class="gl" role="radiogroup" aria-label="Escolha o seu lutador">${ORD.map(k => `<button type="button" role="radio" data-f="${k}" aria-checked="${k === f}">${foto(k)}<b>${esc(LUTADORES[k].nome)}</b></button>`).join('')}</div><p class="jt"></p>${des || sala ? '' : `<div class="chips" role="group" aria-label="Dificuldade">${NIVEIS.map(([n], i) => `<button type="button" data-n="${i}" aria-pressed="${i === nv}">${n}</button>`).join('')}</div>`}<div class="pes"><button type="button" class="lk" data-i="volta">Voltar</button><button type="button" class="bt pri" data-i="luta">${sala ? 'Entrar na luta' : 'Lutar'}</button></div><p class="est" aria-live="polite"></p></div></div>`);
    const meu = () => { const g = guarda('estilo_' + f), ok = /^\d{11}$/.test(g); return { f, e: ok ? g.slice(0, 10) : PADRAO, p: ok ? +g[10] : 5, n: guarda('nome'), d: dois ? par : null }; }, abre = q => { for (const k of ['cria', 'tenho']) { const c = e.querySelector(k === 'cria' ? '.copia' : '.tenho'), s = k === q && c.hidden; c.hidden = !s; e.querySelector(`[data-i=${k}]`).setAttribute('aria-expanded', s); } e.querySelector('.est2').textContent = ''; if (q === 'tenho') e.querySelector('.tenho input').focus(); };
    const poe = () => { if (!dois) vez = 0; const at = vez ? par : f; for (const b of e.querySelectorAll('[data-f]')) { b.setAttribute('aria-checked', b.dataset.f === at); b.classList.toggle('ja', dois && b.dataset.f === (vez ? f : par)); } for (const b of e.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', (b.dataset.m === '2') === dois); e.querySelector('.dupla').hidden = !dois; for (const b of e.querySelectorAll('[data-v]')) { const k = +b.dataset.v ? par : f; b.setAttribute('aria-pressed', +b.dataset.v === vez); b.querySelector('span').innerHTML = foto(k); b.querySelector('b').textContent = LUTADORES[k].nome; } for (const b of e.querySelectorAll('[data-n]')) b.setAttribute('aria-pressed', +b.dataset.n === nv); e.querySelector('.jt').textContent = LUTADORES[at].jeito; if (!des && !sala) { e.querySelector('.copia output').textContent = fazCodigo(meu()); e.querySelector('.copia p').textContent = `${LUTADORES[f].nome}${dois ? ` e ${LUTADORES[par].nome}` : ''}. Troque o lutador lá embaixo e o código muda. Seu amigo toca em Duelo, depois em “Tenho um código”, e luta contra a sua cópia quando quiser.`; } }; poe(); document.body.append(e); this.falha = t => { e.querySelector('.est').textContent = t; };
    const fo = e.querySelector('.tenho'); if (fo) fo.onsubmit = v => { v.preventDefault(); const cod = fo.querySelector('input').value, s = leSala(cod), q = leCodigo(cod); if (s) { fo.querySelector('input').blur(); return this.tela(null, volta, s); } if (!q) { e.querySelector('.est2').textContent = 'Código errado. Confira as letras e os números.'; return; } fo.querySelector('input').blur(); this.tela(q, volta); };
    // ---- ao vivo: abre a sala e espera, ou entra na sala do amigo
    let lig = null; const diz = t => { const p = e.querySelector(sala ? '.est' : '.est2'); if (p) p.textContent = t; }, solta = () => { const l = lig; lig = null; l?.caiu('saiu'); const q = e.querySelector('.sala'); if (q) { q.hidden = true; e.querySelector('[data-i=vivo]').hidden = false; } };
    const vivo = async cod => {
      const l = lig = new Ligacao(); let nome = ''; try {
        if (!await temSala()) throw { cod: 'semsala' }; if (cod) { diz('Procurando a sala…'); await l.entra(cod, () => { if (lig === l) diz('Achei! Esperando o seu amigo voltar para o jogo…'); }); }
        else await l.cria(s => { if (lig !== l) return; this.codSala = s; e.querySelector('.sala output').textContent = s; e.querySelector('.sala').hidden = false; e.querySelector('[data-i=vivo]').hidden = true; diz('Esperando o seu amigo entrar…'); }, dois ? 2 : 1);
        if (lig !== l) return l.fecha(); e.vai = 1; diz('Seu amigo chegou!'); const m2 = dois ? 2 : 1, o = await this.apresenta(l, () => ({ f, d: par === f ? ORD.find(k => k !== f) : par, m: m2 })); nome = o.n; const dupla = cod ? o.m === 2 : dois; lig = null; history.replaceState(null, '', location.pathname); this.falha = null; setTimeout(() => e.remove(), 400); this.aoVivo(f, o.f, nome, dupla ? [par === f ? ORD.find(k => k !== f) : par, o.d] : null);
      } catch (x) { if (lig !== l) return; e.vai = 0; this.rede = null; if (!x?.cod) console.error(x); if (l.vivo) l.fecha(); solta(); diz(Object.hasOwn(ERRO, x?.cod) ? ERRO[x.cod] : 'As salas não responderam. Tente daqui a pouco.'); e.querySelector('[data-i=luta]').disabled = false; }
    };
    if (sala) { dois = false; poe(); veSala(sala).then(q => { if (!e.isConnected) return; dois = q.m === 2; poe(); if (dois) e.querySelector('header p').textContent = 'Um amigo está esperando você para um 2x2. Escolha o seu lutador e o parceiro, depois entre.'; }).catch(x => diz(ERRO[x?.cod] || '')); }
    e.onclick = async v => { const b = v.target.closest('button'); if (!b || e.vai) return; J.som.iniciar(); toca('ui_toque'); if (b.dataset.i === 'vivo') { if (lig) return; for (const k of ['.copia', '.tenho']) e.querySelector(k).hidden = true; diz('Abrindo a sala…'); return vivo(); } if (b.dataset.i === 'fecha') { solta(); return diz(''); } if (b.dataset.i === 'chama') return envia(`Bora lutar ao vivo no Warrior? Código da sala: ${this.codSala}`, `${location.origin}${location.pathname}?sala=${this.codSala}`, e.querySelector('.est2')); if (b.dataset.i === 'luta' && sala) { b.disabled = true; return vivo(sala); } if (b.dataset.m || ['luta', 'volta', 'cria', 'tenho'].includes(b.dataset.i)) { if (lig) { solta(); diz(''); } } if (b.dataset.m) { dois = b.dataset.m === '2'; guarda('modo', b.dataset.m); poe(); } else if (b.dataset.v) { vez = +b.dataset.v; poe(); } else if (b.dataset.f) { if (vez) { par = b.dataset.f; guarda('par', par); } else { f = b.dataset.f; guarda('lutador', f); } poe(); } else if (b.dataset.n) { nv = +b.dataset.n; guarda('nivel', nv); poe(); } else if (b.dataset.i === 'cria' || b.dataset.i === 'tenho') abre(b.dataset.i); else if (b.dataset.i === 'envia') { const m = meu(), l = this.ultLink = fazLink(m); envia(`Te desafio para um duelo no Warrior. Eu vou de ${LUTADORES[f].nome}! Código: ${fazCodigo(m)}`, l, e.querySelector('.est2')); } else if (b.dataset.i === 'volta') { if (volta) { e.remove(); J.trava = 0; volta(); } else this.sai(); } else if (b.dataset.i === 'luta') { e.vai = 1; const t = setTimeout(() => e.remove(), 400); this.falha = m => { clearTimeout(t); e.vai = 0; if (!e.isConnected) document.body.append(e); e.querySelector('.est').textContent = m; }; this.luta(f, des, nv, dois ? par : null); } };
  },
};
