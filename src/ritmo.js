// O que faz a luta valer mais do que apertar o botão: golpe no tempo certo, golpes variados, guarda para quebrar e contra-ataque depois da esquiva.
import { J, toca, pan } from './ctx.js';
import { ent } from './entrada.js';

export const GUARDA = { escudo: 3, ferro: 4, bigorna: 3, caranguejo: 3, esqueleto: 2, soldado: 4, congelado: 3, lenhador: 2, geodo: 3, gladiador: 3 };
export const RITMO_MAX = 4;
const facil = () => J.dific < 1, FORCA = { b: 2, c: 2, l: 2, s: 5 };
export const guardaDe = v => v.d.fixo || v.nv < 3 ? 0 : Math.round(((v.chefe ? 6 + Math.min(4, v.nv / 9) : (GUARDA[v.id] || (v.peso >= 2 ? 3 : 0)) + (v.elite ? 1 : 0))) * (facil() ? .7 : 1));
const conta = (h, t, c, tam = .75) => { if (h === J.heroi) J.fx.numero([t], h.x, h.y - h.a.alto * 1.05, c, tam, { dur: 1 }); };

// ensino de uma linha, uma vez no jogo inteiro; espera a luta acabar
export function uma(id, t) { const S = J.S; if (!S || S.vistos.includes(id)) return; S.vistos.push(id); J.ui?.nota?.(J.ui.svg('ponta'), t, 3600); }
// começa um movimento: 'a' espada, 'b'/'c'/'l' especiais, 'h0'… habilidades, 's' supremo, 'k' faca ou bomba
export function movimento(h, k) { J.x1?.conta(h, k); h.mov = k; h.movN = (h.movN || 0) + 1; h.movOk = 0; h.movX = h.contra > J.t ? 1 : 0; if (h.movX) h.contra = 0; }
export const ritmo = {
  v: 0, t: 0, hist: [], rep: 0, dono: null,
  zera() { this.v = 0; this.rep = 0; this.hist = []; },
  quadro() { if (this.dono !== J.heroi) { this.dono = J.heroi; this.hist = []; this.rep = 0; } if (this.v && (J.t > this.t || !J.combate && !J.chefe)) this.zera(); if (this.rep && J.t > this.t) this.rep = 0; },
  // acertou alguém com este movimento: variar sobe, repetir desce
  acertou(h, forte) {
    if (h !== J.heroi || h.movOk || h.mov === 'a' && !forte) return; h.movOk = 1; this.t = J.t + 5.5; const k = h.mov, rep = this.hist.slice(-2).includes(k); this.hist.push(k); if (this.hist.length > 4) this.hist.shift();
    if (h.cert && k === 'a') { this.rep = 0; this.v = Math.min(RITMO_MAX, this.v + 1); } else if (rep) { this.v = Math.max(0, this.v - 1); if (k === 'a') this.rep++; } else { this.rep = 0; this.v = Math.min(RITMO_MAX, this.v + 1); }
    if (this.v === RITMO_MAX && !this.cheio) { uma('ritmo', 'Variar os golpes aumenta o dano. Repetir diminui.'); } this.cheio = this.v === RITMO_MAX;
  },
  levou() { this.v = Math.max(0, this.v - 2); },
};
// quanto o golpe vale contra este alvo; mexe na guarda dele
export function pesa(de, em, o) {
  if (de.rival) return FORCA[de.mov] === 2 ? 1.45 : 1; if (de.time !== 0) return 1; const h = de, her = h === J.heroi, k = h.mov || 'a', forte = !!o.forte, novo = em._mv !== h.uid * 1e5 + (h.movN || 0); let m = 1;
  if (her) {
    m = 1 + ritmo.v * .14; if (k === 'a' && !facil()) m *= ritmo.rep > 2 ? .6 : ritmo.rep > 1 ? .8 : 1; if (h.movX) m *= 2.2 * (1 + (h.st.contraP || 0)); if (h.cert && forte && k === 'a') m *= 1.7 * (1 + (h.st.certP || 0));
    if (h.movX && h._cx !== h.movN) { h._cx = h.movN; conta(h, 'Contra-ataque', '#9fe8ff'); toca('critico', { forca: .7, pan: pan(em.x) }); } else if (h.cert && forte && k === 'a' && h._cc !== h.movN) { h._cc = h.movN; conta(h, 'Certeiro', '#ffe08a', .7); J.fx.onda(em.x, em.y, '#ffe9a8', .9, .3); }
    ritmo.acertou(h, forte);
  }
  if (FORCA[k] === 2) m *= 1.45 * (1 + (h.st.golpeP || 0));      // o golpe especial compensa a espada que deixou de bater
  if (em.gd > 0) {
    if (novo) { em._mv = h.uid * 1e5 + (h.movN || 0); em._mg = 0; }
    const q = (k === 'a' || k === 'k' ? (forte ? (her && h.cert ? 2 : her ? 1 : .34) : 0) : (FORCA[k] || 1.5) * (her ? 1 : .5)) + (her && h.movX ? 3 : 0);
    if (q > em._mg) { em.gd -= q - em._mg; em._mg = q; em.gdT = J.t; }
    if (em.gd <= .01) { abre(em); m *= 1.25; } else { m *= k === 'a' ? forte ? .65 : .4 : .85; if (her && k === 'a') { J.fx.faiscas(em.x, em.y - em.a.alto * .5, '#a9d6ff', 5, .8, { tp: 7 }); if (J.S && !J.S.vistos.includes('guarda')) { J.S.vistos.push('guarda'); J.ui?.nota?.(J.ui.svg('ponta'), ent.toque ? 'Barra azul: deslize da espada para quebrar' : 'Barra azul: use um golpe especial para quebrar', 4200, 1); } } }
  } else if (em.aberto > J.t) m *= em.chefe ? 1.35 : 1.5;
  return m;
}
function abre(v) {
  v.gd = 0; v.aberto = J.t + (v.chefe ? 3.4 : 2.4); v.gdV = v.aberto + (v.chefe ? 9 : 7); J.fx.numero(['Guarda aberta'], v.x, v.y - v.a.voa - v.a.alto * 1.12, '#a9e0ff', v.chefe ? 1 : .8, { dur: 1.2 }); J.fx.faiscas(v.x, v.y - v.a.alto * .5, '#cfe8ff', 24, 1.6, { tp: 7 }); J.fx.onda(v.x, v.y, '#cfe8ff', 1.3, .4); toca('bloqueio', { forca: 1, pan: pan(v.x) }); J.mundo.treme(.07); v.zonzeia?.(v.chefe ? 2.6 : 1.7);
}
export function guarda(v) { if (v.gM && v.gd <= 0 && J.t > v.gdV && !v.parado) { v.gd = v.gM; v.gdV = 0; } }
