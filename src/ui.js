// Interface: retratos, minimapa, botões, conversas, faixas e avisos. Os menus grandes ficam em menus.js.
import { J, vivos, toca } from './ctx.js';
import { rel, lim, dist } from './tempo.js';
import { HEROIS, ELEM, xpPara, NIVEL_MAX } from './dados/herois.js';
import { INIMIGOS } from './dados/inimigos.js';
import { GENTE } from './dados/gente.js';
import { LUGARES } from './dados/lugares.js';
import { COISAS, COR_RARO, RARO, BASES } from './dados/itens.js';
import { NPCS, Q, missoes } from './missoes.js';
import { nomeIcone, objetos } from './objetos.js';
import { ent, armado } from './entrada.js';
import { NV_GOLPE, GOLPES, temGolpe } from './dados/golpes.js';
import { BASE } from './carga.js';
import { G } from './gl.js';
import * as menus from './menus.js';

const UI = __ICONES__;
export const $ = s => document.querySelector(s);
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export function el(h) { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }
// recorte de uma folha de figuras em CSS (tamanho em px ou unidade)
const fig = (q, arq, n, tam) => { const i = q.i[n]; return `background-image:url(${BASE}${arq});background-size:${q.cols * 100}% ${q.lin * 100}%;background-position:${q.cols > 1 ? (i % q.cols) / (q.cols - 1) * 100 : 0}% ${q.lin > 1 ? Math.floor(i / q.cols) / (q.lin - 1) * 100 : 0}%;` + (tam ? `width:${tam}px;height:${tam}px;` : ''); };
export const icone = (n, tam) => `<i class="ic" style="${fig(UI.ic, 'icones.webp', nomeIcone(n), tam)}"></i>`;
const EXP = { guerreiro: 'serio', barbara: 'sorriso', elfo: 'calmo', orc: 'serio', anao: 'serio', gelo: 'serio' };
export function chaveRetrato(quem, expr) { const R = UI.re.i, d = NPCS[quem], h = HEROIS[quem] ? quem : d?.heroi; if (h) return R[`${h}_${expr}`] !== undefined ? `${h}_${expr}` : `${h}_${EXP[h]}`; const a = d?.arte || INIMIGOS[quem]?.arte || GENTE[quem]?.arte || quem; return R['n_' + a] !== undefined ? 'n_' + a : null; }
export const retrato = (quem, expr, tam) => { const k = chaveRetrato(quem, expr); return k ? `<i class="ret" style="${fig(UI.re, 'retratos.webp', k, tam)}"></i>` : `<i class="ret vazio" style="${tam ? `width:${tam}px;height:${tam}px` : ''}">${esc((NPCS[quem]?.nome || INIMIGOS[quem]?.nome || GENTE[quem]?.nome || '?')[0])}</i>`; };
const quem = id => HEROIS[id] ? { nome: HEROIS[id].nome, cor: HEROIS[id].cor } : NPCS[id] ? { nome: NPCS[id].nome, cor: NPCS[id].cor } : INIMIGOS[id] ? { nome: INIMIGOS[id].nome, cor: INIMIGOS[id].cor } : GENTE[id] ? { nome: GENTE[id].nome, cor: GENTE[id].cor } : id === 'voz' ? { nome: 'Uma voz', cor: '#b47cff' } : { nome: '', cor: '#c9a45a' };

// desenhos simples para os botões
const P = {
  bolsa: 'M8 8V6a4 4 0 0 1 8 0v2m-10 0h12l1.6 11a2 2 0 0 1-2 2.2H6.4a2 2 0 0 1-2-2.200zM9 12v2m6-2v2', livro: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zm0 13a3 3 0 0 1 3-3h11M9 8h6', menu: 'M4 7h16M4 12h16M4 17h16', mapa: 'M9 5 4 7v13l5-2 6 2 5-2V5l-5 2zm0 0v13m6-11v13', pessoas: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0', bota: 'M7 3h6v9l6 3a2 2 0 0 1 1 2v2H7zM4 7h2M3 11h3M4 15h2', x: 'M6 6l12 12M18 6 6 18', som: 'M5 9h3l5-4v14l-5-4H5zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12', seta: 'M12 3l7 16-7-4-7 4z', cadeado: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z', visto: 'M5 13l4 4L19 7', mais: 'M12 5v14M5 12h14', ponta: 'M5 9l7 7 7-7', engrenagem: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2',
};
export const svg = (n, c = '') => `<svg class="sv ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

let hud, area, dialogo = null, aberto = 0, tique = 0, setaT = 0, prev = {}, mapaImg = null, mapaZ = null, mapaC = null, faixaFila = [], faixaOn = 0, subidas = [], subT = 0, dicasF = [];
const TOQUE = () => document.body.classList.contains('toque');

export const ui = {
  $, el, esc, icone, retrato, svg,
  monta() {
    hud = $('#hud'); const B = [['atq', 'Atacar', 'J'], ['esq', 'Esquivar', 'Espaço'], ['h0', 'Habilidade 1', '1'], ['h1', 'Habilidade 2', '2'], ['h2', 'Habilidade 3', '3'], ['sup', 'Supremo', 'R'], ['pocao', 'Beber poção', 'Q']];
    hud.innerHTML = `<div class="eu"><button class="cara" data-ab="grupo" aria-label="Abrir grupo"><span class="aro"></span><span class="foto"></span><b class="nv"></b></button><div class="barras"><strong class="nome"></strong><div class="vida"><i></i><i class="v"></i><i class="e"></i><span></span></div><div class="xp"><i></i></div></div></div><div class="outros"></div>
      <button class="rastro" data-ab="missoes" aria-live="polite"></button><div class="canto"><button class="mini" data-ab="mapa" aria-label="Abrir mapa"><canvas width="192" height="192"></canvas><span class="hora"></span></button><div class="bts"><button data-ab="mochila" aria-label="Mochila">${svg('bolsa')}</button><button data-ab="missoes" aria-label="Missões">${svg('livro')}</button><button data-ab="ajustes" aria-label="Menu">${svg('menu')}</button></div><div class="ouro"><i></i><b>0</b></div></div>
      <div class="chefe" hidden><strong></strong><div><i class="v"></i><i></i><i class="e"></i><s style="left:33.300%"></s><s style="left:66.600%"></s></div></div><div class="medidor" hidden><strong></strong><b></b><div><i></i></div></div><div class="ganhos" aria-live="polite"></div><div class="avisos" aria-live="polite"></div><div class="seta" hidden>${svg('seta')}<b></b></div><button class="usar" hidden></button>
      <div class="acoes">${B.map(([k, n, t]) => `<button class="ac ${k}" data-ac="${k}" aria-label="${n}"><span class="fg"></span><i class="cd"></i><b class="ct"></b>${k === 'atq' ? `<i class="rumo">${svg('ponta')}${svg('ponta')}${svg('ponta')}</i>` : ''}<kbd>${t}</kbd></button>`).join('')}</div>`;
    hud.addEventListener('click', e => { const b = e.target.closest('[data-ab]'); if (b && !J.trava) { toca('ui_toque'); this.abre(b.dataset.ab); } });
    for (const b of hud.querySelectorAll('[data-ac]')) { const k = b.dataset.ac, f = v => e => { e.preventDefault(); e.stopPropagation(); b.classList.toggle('ap', !!v); ent.ao[k]?.(v); }; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch { /* ok */ } f(1)(e); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, f(0)); b.addEventListener('contextmenu', e => e.preventDefault());
      // puxar o botão de ataque numa direção também solta o golpe especial
      if (k === 'atq') { let x0 = 0, y0 = 0, on = 0; b.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; on = 1; }); b.addEventListener('pointermove', e => { if (!on) return; const x = e.clientX - x0, y = e.clientY - y0; if (Math.hypot(x, y) < 30) return; on = 0; ent.ao.puxa?.(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'd' : 'e') : y > 0 ? 'b' : 'c'); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => on = 0); } }
    hud.querySelector('.usar').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); ent.ao.usar?.(1); }); hud.querySelector('.outros').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); ent.ao[b.dataset.g]?.(1); }); mapaC = hud.querySelector('.mini canvas').getContext('2d'); menus.monta(this);
    const f = $('#fala'); f.addEventListener('pointerdown', e => { if (!e.target.closest('button')) { e.preventDefault(); dialogo?.passa(); } }); addEventListener('keydown', e => { if (dialogo && ['Enter', 'Space', 'KeyE', 'KeyJ'].includes(e.code) && !e.target.closest?.('.ops')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) dialogo.passa(); } }, true);
  },
  hud(v) { hud.hidden = !v; if (v) { this.grupo(); this.pocoes(); this.rastro(); this.ouro(0); } }, mede() { prev = {}; }, pausa: () => aberto > 0,
  trancaPausa(v) { aberto = Math.max(0, aberto + (v ? 1 : -1)); if (!aberto) ent.ao.atq?.(0); },

  // ---- grupo, ações
  grupo() {
    if (!hud || !J.heroi) return; const h = J.heroi, d = h.d; prev = {}; hud.style.setProperty('--h', d.cor); hud.querySelector('.foto').innerHTML = retrato(h.id, EXP[h.id]); hud.querySelector('.nome').textContent = d.nome; hud.querySelector('.nv').textContent = h.s.nv; hud.querySelector('.cara').classList.toggle('pt', J.grupo.some(q => q.s.pt > 0));
    hud.classList.toggle('solo', J.grupo.length < 2); hud.querySelector('.outros').innerHTML = J.grupo.map((q, i) => q === h ? '' : `<button data-g="g${i}" class="${q.caido ? 'caido' : ''}" aria-label="Trocar para ${esc(q.nome)}" style="--h:${q.d.cor}"><span class="aro"></span><span class="foto">${retrato(q.id, EXP[q.id])}</span><b>${q.s.nv}</b><kbd>${'ZXC'[i]}</kbd></button>`).join('');
    const A = { atq: d.icone, esq: null, h0: d.habs[0].icone, h1: d.habs[1].icone, h2: d.habs[2].icone, sup: d.supremo.icone, pocao: 'pocao' }; for (const k in A) { const b = hud.querySelector('.ac.' + k + ' .fg'); b.innerHTML = A[k] ? icone(A[k]) : svg('bota'); } ['h0', 'h1', 'h2'].forEach((k, i) => { const b = hud.querySelector('.ac.' + k), t = (d.habs[i].nv || 1) > h.s.nv; b.classList.toggle('preso', t); b.setAttribute('aria-label', d.habs[i].nome); if (t) b.querySelector('.ct').textContent = 'nv ' + d.habs[i].nv; }); this.pocoes();
  },
  pocoes() { const b = hud?.querySelector('.ac.pocao'); if (b && J.S) { const n = J.S.coisas.pocao || 0; b.querySelector('.ct').textContent = n; b.classList.toggle('zero', !n); } },
  ouro(n) { const b = hud?.querySelector('.ouro b'); if (b && J.S) { b.textContent = J.S.ouro; if (n) { b.parentNode.classList.remove('pula'); void b.offsetWidth; b.parentNode.classList.add('pula'); } } },

  // ---- cada quadro
  quadro() {
    if (!hud || hud.hidden) return; const h = J.heroi, S = J.S, set = (k, v, fn) => { if (prev[k] !== v) { prev[k] = v; fn(v); } }, q = s => hud.querySelector(s);
    set('hp', Math.round(h.hp / h.st.hp * 200), v => { q('.vida i:not([class])').style.transform = `scaleX(${v / 200})`; q('.vida').classList.toggle('baixa', v < 60); }); set('hpn', Math.ceil(h.hp) + ' / ' + h.st.hp, v => q('.vida span').textContent = v); h.hpUI = (h.hpUI ?? h.hp) + ((h.hp - (h.hpUI ?? h.hp)) * .08); set('hpv', Math.round(h.hpUI / h.st.hp * 200), v => q('.vida .v').style.transform = `scaleX(${lim(v / 200, 0, 1)})`); set('esc', Math.round(lim(h.escudo / h.st.hp, 0, 1) * 100), v => q('.vida .e').style.transform = `scaleX(${v / 100})`);
    set('xp', Math.round(h.s.xp / xpPara(h.s.nv) * 100), v => q('.xp i').style.transform = `scaleX(${lim(v / 100, 0, 1)})`); set('nv', h.s.nv, v => q('.eu .nv').textContent = v); set('sup', Math.round(h.sup), v => { q('.eu .aro').style.setProperty('--p', v + '%'); const b = q('.ac.sup'); b.style.setProperty('--p', v + '%'); b.classList.toggle('cheio', v >= 100); });
    for (let i = 0; i < 3; i++) { const t = h.d.habs[i], c = Math.max(0, h.cd[i]); if ((t.nv || 1) > h.s.nv) continue; set('cd' + i, Math.ceil(c * 10), v => { const b = q('.ac.h' + i); b.style.setProperty('--c', (c / t.cd * 100).toFixed(1) + '%'); b.querySelector('.ct').textContent = v > 10 ? Math.ceil(c) : v ? '0,' + (v % 10 || 9) : ''; if (v === 0 && prev['on' + i]) { b.classList.remove('volta'); void b.offsetWidth; b.classList.add('volta'); } prev['on' + i] = v > 0; }); }
    const ar = armado(), lk = ar && (ar.d === 'b' || ar.d === 'c' ? ar.d : 'l'), pode = ar && temGolpe(S, h.s, lk); set('arm', pode ? ar.d + ar.n + (h.cdC?.[lk] > 0 ? 'x' : '') : '', v => { const b = q('.ac.atq'); b.classList.toggle('arm', !!v); b.dataset.r = v; });
    set('esq', Math.ceil(Math.max(0, h.cdEsq) * 10), v => q('.ac.esq').style.setProperty('--c', lim(v * 12, 0, 100) + '%')); set('pc', J.t < (J.cdPocao || 0) ? 1 : 0, v => q('.ac.pocao').classList.toggle('aguarda', !!v));
    J.grupo.forEach((o, i) => { if (o === h) return; set('o' + o.id, Math.round(o.hp / o.st.hp * 50) + (o.caido ? '!' : '') + (o.sup >= 100 ? '*' : ''), () => { const b = q(`.outros [data-g=g${i}]`); if (b) { b.style.setProperty('--p', o.caido ? '0%' : o.hp / o.st.hp * 100 + '%'); b.classList.toggle('caido', !!o.caido); b.classList.toggle('cheio', o.sup >= 100 && !o.caido); } }); });
    const c = J.chefe; if (c) { const b = q('.chefe'); set('ch', Math.round(c.hp / c.st.hp * 500), v => b.querySelector('i:not([class])').style.transform = `scaleX(${lim(v / 500, 0, 1)})`); set('chv', Math.round(c.hpV / c.st.hp * 300), v => b.querySelector('i.v').style.transform = `scaleX(${lim(v / 300, 0, 1)})`); set('che', Math.round(lim(c.escudo / c.st.hp, 0, 1) * 100), v => b.querySelector('i.e').style.transform = `scaleX(${v / 100})`); }
    if (++tique % 7 === 0) { const u = J.trava ? null : objetos.maisPerto(), t = u ? (typeof u.rotulo === 'function' ? u.rotulo() : u.rotulo) : ''; set('usar', t, v => { const b = q('.usar'); b.hidden = !v; if (v) b.innerHTML = `<kbd>E</kbd><span>${esc(v)}</span>`; }); this.desenhaMini(); } this.poeSeta();
  },
  poeSeta() {
    const s = hud.querySelector('.seta'), a = J.trava || J.chefe ? null : missoes.seta(), h = J.heroi; let on = 0; if (a) { const d = dist(a, h), p = J.mundo.tela(a.x, a.y), W = innerWidth, H = innerHeight, m = 40; if (d > 2.6 && (p.x < m || p.y < m + 40 || p.x > W - m || p.y > H - m)) { const c = J.mundo.tela(h.x, h.y - .5), w = Math.atan2(p.y - c.y, p.x - c.x), r = Math.min(W, H) * .27, x = c.x + Math.cos(w) * r, y = c.y + Math.sin(w) * r; s.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; s.firstElementChild.style.transform = `rotate(${w + 1.5708}rad)`; const t = Math.round(d * 1.8) + ' m'; if (setaT !== t) s.lastElementChild.textContent = setaT = t; on = 1; } } if (s.hidden === !!on) s.hidden = !on;
  },
  mapinha(z) { if (mapaZ === z.id) return; mapaZ = z.id; mapaImg = new Image(); mapaImg.src = `${BASE}z_${z.id}_p.webp`; },
  desenhaMini() {
    const c = mapaC, z = J.mundo.atual, h = J.heroi; if (!z || !mapaImg?.complete || !mapaImg.naturalWidth) return; const T = 192, e0 = z.p(h.x, h.y), k = mapaImg.naturalWidth / 1344, R = Math.min(4.800 * z.H, 340), p = { x: lim(e0.x, R, 1344 - R), y: lim(e0.y, R, 756 - R) }; c.clearRect(0, 0, T, T); c.save(); c.beginPath(); c.arc(T / 2, T / 2, T / 2 - 2, 0, 7); c.clip(); c.fillStyle = '#1d2a26'; c.fillRect(0, 0, T, T); c.drawImage(mapaImg, (p.x - R) * k, (p.y - R) * k, 2 * R * k, 2 * R * k, 0, 0, T, T); const n = 1 - (J.mundo.sol ?? 1); if (n > .05) { c.fillStyle = `rgba(14,20,52,${n * .42})`; c.fillRect(0, 0, T, T); }
    const q = (x, y) => { const m = z.p(x, y); return [(m.x - p.x) / R * T / 2 + T / 2, (m.y - p.y) / R * T / 2 + T / 2]; }, bola = (x, y, r, cor, b = '#1b120a') => { const [a, d] = q(x, y); if (Math.hypot(a - 96, d - 96) > 92) return; c.beginPath(); c.arc(a, d, r, 0, 7); c.fillStyle = cor; c.fill(); c.lineWidth = 2.500; c.strokeStyle = b; c.stroke(); };
    for (const o of objetos.lista) if (o.tipo === 'pedra') bola(o.x, o.y, 6, J.S.pedras.includes(z.id) ? '#7fe0ff' : '#aaa'); else if (o.tipo === 'bau' && !o.aberto && dist(o, h) < 3.500) bola(o.x, o.y, 5, '#ffcf5a'); for (const v of J.inimigos) if (!v.morto && !v.escondido && (v.acordado || dist(v, h) < 4.500)) bola(v.x, v.y, v.chefe ? 9 : v.elite ? 7 : 4.500, v.elite ? '#ffa53a' : '#e5483a'); for (const v of J.npcs) bola(v.x, v.y, 5, missoes.sinal(v.id) ? '#ffe07a' : '#8fd8a0'); for (const v of J.grupo) if (v !== h) bola(v.x, v.y, 4, v.d.cor);
    const al = missoes.seta(); if (al) { let [x, y] = q(al.x, al.y); const d = Math.hypot(x - 96, y - 96), l = 82; if (d > l) { x = 96 + (x - 96) / d * l; y = 96 + (y - 96) / d * l; } c.save(); c.translate(x, y); c.rotate(.785); c.fillStyle = '#ffd75e'; c.strokeStyle = '#3a2208'; c.lineWidth = 3; c.beginPath(); c.rect(-7, -7, 14, 14); c.fill(); c.stroke(); c.restore(); }
    const e = Math.atan2(Math.sin(h.ang ?? 0), Math.cos(h.ang ?? 0)), [ex, ey] = q(h.x, h.y); c.translate(ex, ey); c.rotate(e + 1.571); c.beginPath(); c.moveTo(0, -12); c.lineTo(8, 9); c.lineTo(0, 4); c.lineTo(-8, 9); c.closePath(); c.fillStyle = '#fff6dc'; c.strokeStyle = '#2a1708'; c.lineWidth = 3; c.stroke(); c.fill(); c.restore(); const H = J.mundo.hora; hud.querySelector('.hora').style.setProperty('--w', H * 360 + 'deg');
  },
  // depois de uma luta, ensina o próximo golpe especial que já dá para usar e ninguém explicou
  combate(v) { hud.classList.toggle('luta', !!v); const S = J.S; if (v || S.estat.mortes < 25) return; const k = ['b', 'c', 'l', 'forte'].find(k => !S.vistos.includes('golpe_' + k)); if (k && temGolpe(S, J.heroi.s, k)) rel.espera(1.6).then(() => { if (!J.combate && !J.trava) this.dica('golpe_' + k); }); },

  // ---- missão seguida
  rastro(pulsa) { const b = hud?.querySelector('.rastro'); if (!b || !J.S) return; const id = J.S.marcada, q = id && J.S.miss[id] ? Q[id] : null; b.hidden = !q; if (!q) return; b.innerHTML = `<strong>${esc(q.nome)}</strong><span>${esc(missoes.textoEtapa(id))}</span>`; if (pulsa) { b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); } },

  // ---- faixas e avisos
  aviso(t, c = '#fff3d6') { if (!hud) return; const A = hud.querySelector('.avisos'); if ([...A.children].some(q => q.textContent === t)) return; const e = el(`<p style="--c:${c}"></p>`); e.textContent = t; A.append(e); while (A.children.length > 3) A.firstChild.remove(); setTimeout(() => { e.classList.add('sai'); setTimeout(() => e.remove(), 400); }, 2600 + t.length * 32); },
  ganhou(o) { const A = hud.querySelector('.ganhos'), ic = o.it ? o.it.b : o.ic, r = o.it ? o.it.r : 1, k = ic + (o.nome || ''); const v = [...A.children].find(q => q.dataset.k === k && !q.classList.contains('sai')); if (v && !o.it) { v.dataset.n = +v.dataset.n + (o.n || 1); v.querySelector('b').textContent = '×' + v.dataset.n; clearTimeout(v._t); v._t = setTimeout(() => this._sai(v), 3200); return; } const e = el(`<p data-n="${o.n || 1}" style="--r:${COR_RARO[r]}">${icone(ic, 34)}<span></span><b>${o.n > 1 ? '×' + o.n : ''}</b></p>`); e.dataset.k = k; e.querySelector('span').textContent = o.nome; A.append(e); while (A.children.length > 5) A.firstChild.remove(); e._t = setTimeout(() => this._sai(e), r > 3 ? 5200 : 3200); },
  _sai(e) { e.classList.add('sai'); setTimeout(() => e.remove(), 350); },
  xp(n) { const e = el(`<em>+${Math.round(n)} XP</em>`), b = hud.querySelector('.barras'), v = b.querySelector('em'); if (v && !v._f) { v._n += n; v.textContent = `+${Math.round(v._n)} XP`; return; } e._n = n; b.append(e); setTimeout(() => { e._f = 1; e.classList.add('sai'); setTimeout(() => e.remove(), 400); }, 1500); },
  // faixas grandes entram em fila para não se atropelarem
  async faixa(html, ms = 2600, cls = '') { faixaFila.push([html, ms, cls]); if (faixaOn) return; faixaOn = 1; while (faixaFila.length) { while ($('#lugar') || dialogo || J.chefe) await new Promise(ok => setTimeout(ok, 180)); const [h, m, c] = faixaFila.shift(), e = el(`<div class="faixa ${c}">${h}</div>`); $('#faixas').append(e); document.body.classList.add('faixando'); for (let i = 0; i < m && !J.chefe; i += 100) await new Promise(ok => setTimeout(ok, 100)); e.classList.add('sai'); await new Promise(ok => setTimeout(ok, 320)); e.remove(); document.body.classList.remove('faixando'); } faixaOn = 0; },
  missaoNova(q) { this.faixa(`${q.cap ? `<small>${esc(q.cap)}</small>` : `<small>${q.heroi ? 'História de ' + esc(HEROIS[q.heroi].nome) : q.tipo === 'caca' ? 'Caçada' : q.tipo === 'procurado' ? 'Procurado' : q.tipo === 'lado' ? 'Novo pedido' : 'Nova missão'}</small>`}<strong>${esc(q.nome)}</strong>${q.resumo ? `<p>${esc(q.resumo)}</p>` : ''}`, q.cap ? 4600 : 3000, q.cap ? 'cap' : ''); },
  missaoFeita(q) { const p = q.premio || {}, L = []; if (p.xp) L.push(`${p.xp} XP`); if (p.ouro) L.push(`${p.ouro} moedas`); this.faixa(`<small>Missão cumprida</small><strong>${esc(q.nome)}</strong>${L.length ? `<p>${L.join(' · ')}</p>` : ''}`, 2700, 'feita'); },
  // níveis: junta quem subiu junto e só mostra depois da luta
  subiu(h, n) {
    toca('nivel'); this.grupo(); const v = subidas.find(q => q.h === h); if (v) v.n += n; else subidas.push({ h, n }); clearTimeout(subT);
    const mostra = () => {
      if (J.combate || J.trava) { subT = setTimeout(mostra, 500); return; } const L = subidas.splice(0); if (!L.length) return; const N = L.map(q => q.h.nome), nomes = N.length > 1 ? N.slice(0, -1).join(', ') + ' e ' + N[N.length - 1] : N[0], novas = L.map(q => this._nova(q.h, q.n, L.length > 1)).filter(Boolean).slice(0, 3).join('');
      this.faixa(`<div class="subiram">${L.map(q => `<span>${retrato(q.h.id, 'joinha', L.length > 1 ? 60 : 74)}<b>${q.h.s.nv}</b></span>`).join('')}</div><strong>${esc(nomes)} ${N.length > 1 ? 'subiram' : 'subiu'} de nível</strong>${novas}`, 2500, 'nivel'); if (!J.S.vistos.includes('talento')) setTimeout(() => this.dica('talento'), 3200);
    }; subT = setTimeout(mostra, 900);
  },
  _nova(h, n, varios) { const abre = v => v > 1 && v > h.s.nv - n && v <= h.s.nv, t = h.d.habs.find(q => abre(q.nv || 1)), g = ['c', 'l'].find(k => abre(NV_GOLPE[k])); if (h === J.heroi && (g || abre(NV_GOLPE.forte))) setTimeout(() => this.dica(g ? 'golpe_' + g : 'golpe_forte'), 3600); if (!t && g) return `<p>${varios ? esc(h.nome) + ' aprendeu' : 'Novo golpe:'} ${esc(GOLPES[h.id][g].nome)}</p>`; return t ? `<p>${varios ? esc(h.nome) + ' aprendeu' : 'Nova habilidade:'} ${esc(t.nome)}</p>` : varios ? '' : `<p>${n > 1 ? n + ' pontos' : '1 ponto'} de talento</p>`; },
  recrutou(id) { const d = HEROIS[id]; this.faixa(`${retrato(id, 'joinha', 92)}<small>${esc(d.titulo)}</small><strong>${esc(d.nome)} entrou no grupo</strong><p>${esc(d.papel)}</p>`, 3600, 'nivel'); this.grupo(); },
  estilhaco(l) { const n = 'EDRAN'.split('').map(c => `<b class="${J.S.sinais['letra_' + c] ? 'on' : ''}">${J.S.sinais['letra_' + c] ? c : '·'}</b>`).join(''); this.faixa(`<small>Pedaço da Aurora</small><strong class="letras">${n}</strong><p>Uma letra do nome que a cidade esqueceu.</p>`, 3600, 'cap'); },
  nomeLugar(z) { const l = z.l, m = J.S; this.nomeGrande(l.nome, l.seguro ? l.sub : `${l.sub}, nível ${l.nivel[0]} a ${l.nivel[1]}`); },
  nomeGrande(t, s, chefe) { if (!chefe && faixaOn && $('.faixa')) return setTimeout(() => this.nomeGrande(t, s), 400); const v = $('#lugar'); v?.remove(); const e = el(`<div id="lugar" class="${chefe ? 'mau' : ''}"><strong></strong><span></span></div>`); e.firstChild.textContent = t; e.lastChild.textContent = s || ''; document.body.append(e); document.body.classList.add('lugando'); setTimeout(() => { e.classList.add('sai'); setTimeout(() => { e.remove(); if (!$('#lugar')) document.body.classList.remove('lugando'); }, 700); }, chefe ? 2300 : 2700); },
  chefe(v) { const b = hud.querySelector('.chefe'); prev.ch = prev.chv = prev.che = null; b.hidden = !v; hud.classList.toggle('temchefe', !!v); document.body.classList.toggle('comchefe', !!v); if (v) b.querySelector('strong').textContent = v.nome; },
  // barra de uma etapa: tempo, vida de quem se protege, distância do fugitivo
  medidor(o) { const b = hud?.querySelector('.medidor'); if (!b) return; if (!o) { b.hidden = true; prev.md = prev.mt = prev.mk = null; hud.classList.remove('temmed'); return; } if (b.hidden) { b.hidden = false; hud.classList.add('temmed'); } if (prev.md !== o.nome) b.querySelector('strong').textContent = prev.md = o.nome; const t = o.txt || ''; if (prev.mt !== t) b.querySelector('b').textContent = prev.mt = t; const k = Math.round(lim(o.k, 0, 1) * 200) + (o.cor || ''); if (prev.mk !== k) { prev.mk = k; const i = b.querySelector('i'); i.style.transform = `scaleX(${lim(o.k, 0, 1)})`; if (o.cor) b.style.setProperty('--c', o.cor); } },
  // nome do golpe especial em cima de quem usou; quem está na reserva da luta só mostra a dupla
  golpe(h, nome, forte, c, k) { if (!hud || hud.hidden || h !== J.heroi && !/dupla/.test(nome)) return; hud.querySelector('.golpe')?.remove(); const p = J.mundo.tela(h.x, h.y - h.a.alto - (k === 'b' ? 1.45 : k === 'c' ? .8 : .3)), e = el(`<span class="golpe ${forte ? 'forte' : ''}" style="left:${lim(p.x, 90, innerWidth - 90).toFixed(0)}px;top:${Math.max(60, p.y).toFixed(0)}px;--c:${c}"></span>`); e.textContent = nome; hud.append(e); setTimeout(() => e.remove(), 950); },
  faseChefe(v, f) { const b = hud.querySelector('.chefe'); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); },
  supremo(h, d) { const e = el(`<div class="corte" style="--h:${h.d.cor}"><div>${retrato(h.id, HEROIS[h.id] && h.id === 'elfo' ? 'mau' : h.id === 'guerreiro' || h.id === 'orc' || h.id === 'gelo' || h.id === 'anao' || h.id === 'barbara' ? 'furia' : 'grito', 128)}<strong>${esc(d.nome || h.d.supremo.nome)}</strong></div></div>`); document.body.append(e); setTimeout(() => e.remove(), 1150); },
  cheia(v) { document.body.classList.toggle('cheia', !!v); },
  cinema(v) { document.body.classList.toggle('cinema', !!v); },
  async cortina(v) { const c = $('#cortina'); c.classList.toggle('on', !!v); await new Promise(ok => setTimeout(ok, v ? 330 : 60)); },

  // ---- conversas
  falando(v) { document.body.classList.toggle('falando', v); },
  fala(L) {
    return new Promise(ok => {
      const f = $('#fala'); let i = -1, k = 0, txt = '', tm = 0, fim = 0; const fecha = () => { fim = 1; clearInterval(tm); f.hidden = true; f.innerHTML = ''; dialogo = null; this.falando(false); ok(); };
      const linha = () => { if (++i >= L.length) return fecha(); const [q, x, t] = L[i], d = quem(q); txt = t; k = 0; f.hidden = false; f.className = q === 'narra' ? 'narra' : HEROIS[q] ? 'nosso' : ''; f.style.setProperty('--c', d.cor); f.innerHTML = `<div class="cx">${q === 'narra' || q === 'voz' ? '' : retrato(q, x)}<div class="tx">${d.nome ? `<strong>${esc(d.nome)}</strong>` : ''}<p><span></span><span class="oc"></span></p></div><button class="pula" type="button">Pular</button><i class="mais"></i></div>`; const [a, b] = f.querySelectorAll('p span'); b.textContent = t; f.querySelector('.pula').onclick = () => { toca('ui_volta'); fecha(); }; toca('fala', { forca: .3 }); clearInterval(tm); tm = setInterval(() => { k = Math.min(txt.length, k + 2); a.textContent = txt.slice(0, k); b.textContent = txt.slice(k); if (k >= txt.length) { clearInterval(tm); f.classList.add('pronto'); } }, 26); };
      this.falando(true); dialogo = { passa: () => { if (fim) return; if (k < txt.length) { k = txt.length - 1; } else { toca('ui_toque', { forca: .4 }); linha(); } } }; linha();
    });
  },
  escolhe(n, titulo, ops, q) {
    return new Promise(ok => {
      const f = $('#fala'), p = q?.premio; f.hidden = false; this.falando(true); f.className = 'ops'; f.style.setProperty('--c', n.d?.cor || quem(n.id).cor); const pr = p ? [p.xp ? `${p.xp} XP` : '', p.ouro ? `${p.ouro} moedas` : '', ...(p.coisas || []).map(([c, k]) => `${k}× ${esc(COISAS[c].n)}`), p.equip || p.sorte ? 'equipamento' : ''].filter(Boolean).join(', ') : '';
      f.innerHTML = `<div class="cx">${retrato(n.id)}<div class="tx"><strong>${esc(titulo)}</strong>${q ? `<p>${esc(q.resumo)}</p><p class="pr">${q.nv ? `Nível ${q.nv}. ` : ''}Prêmio: ${pr}</p>` : ''}<div class="bs">${ops.map(([t], i) => `<button type="button" class="bt ${i ? '' : 'pri'}" data-i="${i}">${esc(t)}</button>`).join('')}</div></div></div>`;
      const usa = i => { toca('ui_toque'); f.hidden = true; f.innerHTML = ''; this.falando(false); ok(ops[i][1]); }; f.querySelector('.bs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) usa(+b.dataset.i); }); if (!TOQUE()) f.querySelector('.bt').focus();
    });
  },
  async memoria(letra, L) {
    const m = el(`<div class="memoria"><b>${letra}</b><div></div><small>Toque para continuar</small></div>`); document.body.append(m); this.cheia(1); requestAnimationFrame(() => m.classList.add('on')); toca('memoria'); const D = m.querySelector('div'), toque = () => new Promise(ok => { const f = e => { if (e.type === 'keydown' && !['Enter', 'Space', 'KeyE'].includes(e.code)) return; m.removeEventListener('pointerdown', f); removeEventListener('keydown', f, true); e.preventDefault(); ok(); }; m.addEventListener('pointerdown', f); addEventListener('keydown', f, true); }); await new Promise(ok => setTimeout(ok, 700)); for (const t of L) { const p = el('<p></p>'); p.textContent = t; D.append(p); await new Promise(ok => setTimeout(ok, 450)); await toque(); } m.classList.add('letra'); toca('cristal'); await new Promise(ok => setTimeout(ok, 1500)); m.classList.remove('on'); this.cheia(0); setTimeout(() => m.remove(), 700);
  },

  // ---- ensino curto, uma vez cada
  dica(id) {
    const S = J.S; if (!S || S.vistos.includes(id)) return; S.vistos.push(id); const t = TOQUE(), D = {
      anda: t ? 'Arraste o polegar no lado esquerdo da tela para andar.' : 'Ande com W A S D ou as setas.', luta: t ? 'Toque na espada para atacar. Quando o chão ficar vermelho, saia dele ou use a bota para esquivar.' : 'Ataque com J ou o mouse. Quando o chão ficar vermelho, esquive com Espaço.', troca: t ? 'Toque no retrato pequeno para controlar outro herói. Os dois lutam juntos.' : 'Tab troca de herói. Os dois lutam juntos.', mochila: t ? 'Você ganhou uma armadura. Abra a mochila, no canto direito, para vestir.' : 'Você ganhou uma armadura. Abra a mochila com B para vestir.', mapa: t ? 'Toque no mapa redondo para ver o mundo e viajar entre as pedras despertas.' : 'Aperte M para ver o mundo e viajar entre as pedras despertas.', talento: t ? 'Toque no seu retrato para gastar o ponto de talento.' : 'Aperte H para gastar o ponto de talento.', usar: t ? 'Chegue perto e toque no botão que aparece.' : 'Chegue perto e aperte E.',
      golpe_b: t ? 'Golpe especial: dois toques rápidos para baixo no direcional e depois a espada. Também dá para puxar o botão da espada para baixo.' : 'Golpe especial: aperte S duas vezes rápido e depois J.',
      golpe_c: t ? 'Novo golpe: dois toques rápidos para cima e a espada. O inimigo vai para o ar. Depois, dois para baixo cravam ele no chão.' : 'Novo golpe: W duas vezes e J. O inimigo vai para o ar. Depois, S duas vezes e J crava ele no chão.',
      golpe_l: t ? 'Novo golpe: dois toques rápidos para o lado e a espada. O herói atravessa os inimigos.' : 'Novo golpe: A ou D duas vezes e J. O herói atravessa os inimigos.',
      golpe_forte: t ? 'Com três toques, o golpe sai mais forte e gasta um pouco da energia do supremo.' : 'Com três toques na direção, o golpe sai mais forte e gasta um pouco da energia do supremo.' };
    if (!D[id]) return; const mostra = () => {   // uma de cada vez
      const e = el(`<button type="button" class="dica"><span></span><small>Entendi</small></button>`); e.firstChild.textContent = D[id]; $('#dicas').append(e); toca('ui_abre', { forca: .5 }); let foi = 0, vis = 0; document.body.classList.add('dicando'); const iv = setInterval(() => { if (!faixaOn && !J.chefe && !dialogo && !aberto && !$('#lugar') && (vis += .5) > 11) f(); }, 500), f = () => { if (foi++) return; clearInterval(iv); e.classList.add('sai'); setTimeout(() => { e.remove(); dicasF.shift(); if (dicasF[0]) dicasF[0](); else document.body.classList.remove('dicando'); }, 300); }; e.onclick = f;   // o tempo só corre com ela à vista
    }; dicasF.push(mostra); if (dicasF.length === 1) mostra();
  },

  // ---- telas inteiras
  derrota() { return new Promise(ok => { const e = el(`<div class="tela derrota"><strong>O grupo caiu</strong><p>As runas ainda sabem o caminho de volta.</p><button type="button" class="bt pri">Levantar</button></div>`); document.body.append(e); this.cheia(1); requestAnimationFrame(() => e.classList.add('on')); e.querySelector('button').onclick = () => { toca('ui_toque'); e.classList.remove('on'); this.cheia(0); setTimeout(() => e.remove(), 500); ok(); }; e.querySelector('button').focus(); }); },
  caiu() { if ($('.tela.caiu')) return; const e = el(`<div class="tela caiu on"><strong>O desenho parou</strong><p>O aparelho liberou a memória de vídeo. Seu progresso está salvo.</p><button type="button" class="bt pri">Voltar ao jogo</button></div>`); document.body.append(e); e.querySelector('button').onclick = () => location.reload(); },
  final(q) { return new Promise(ok => { const S = J.S, m = Math.floor(S.tempo / 60), e = el(`<div class="tela final"><img src="${BASE}mapa.webp" alt=""><div><strong>${q === 'luz' ? 'A Aurora de Edran' : 'Mil lâmpadas acesas'}</strong><p>${q === 'luz' ? 'A luz voltou ao céu. Desta vez, com placa.' : 'A luz voltou para casa, dividida em cinco terras e duzentas ruas.'}</p><dl><div><dt>Tempo</dt><dd>${Math.floor(m / 60)} h ${m % 60} min</dd></div><div><dt>Inimigos</dt><dd>${S.estat.mortes}</dd></div><div><dt>Missões</dt><dd>${S.feitas.length}</dd></div><div><dt>Lascas</dt><dd>${S.lascas.length} de 40</dd></div></dl><button type="button" class="bt pri">Continuar jogando</button></div></div>`); document.body.append(e); this.cheia(1); requestAnimationFrame(() => e.classList.add('on')); e.querySelector('button').onclick = () => { e.classList.remove('on'); this.cheia(0); setTimeout(() => e.remove(), 700); ok(); }; }); },

  abre(a, o) { if (J.modo !== 'jogo' || J.trava && !o?.forca || dialogo) return; menus.abre(a, o); }, menu() { if (menus.estaAberto()) menus.fecha(); else this.abre('ajustes'); }, fechaPainel() { menus.fecha(); }, servico(t, n, f) { menus.servico(t, n, f); },
};
