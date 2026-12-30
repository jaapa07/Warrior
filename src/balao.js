// Balões de fala no meio da caminhada: ninguém para, o jogo segue.
import { J } from './ctx.js';
import { CJK } from './salva.js';
import { lim, segue } from './tempo.js';

const L = []; let caixa = null;
export function balao(v, texto, dur = 0) {
  if (!v || !v.a || !texto || J.derrota) return; caixa ??= document.querySelector('#baloes') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'baloes' })); caixa.setAttribute('aria-live', 'polite');
  const velho = L.find(q => q.v === v); if (velho) tira(velho); while (L.length > 2) tira(L[0]); const e = document.createElement('p'); e.textContent = texto; e.style.setProperty('--c', v.d?.cor || v.o?.cor || '#d8a43a'); caixa.append(e); const o = { v, e, t: 0, dur: (dur || 1.6 + texto.length * .055) + (CJK ? texto.length * .05 : 0) }; L.push(o); poe(o); return o;
}
function tira(o) { const i = L.indexOf(o); if (i >= 0) L.splice(i, 1); o.e.classList.add('sai'); setTimeout(() => o.e.remove(), 260); }
// acima de quem fala; se ali fica o painel do jogo, embaixo dos pés
const topo = () => innerHeight < 481 ? 66 : innerWidth < 720 ? 134 : 84;
function poe(o, dt = 0) {
  const v = o.v, W = innerWidth, T = topo(), p = J.mundo.tela(v.x, v.y - (v.a.voa || 0) - (v.a.alto || 1) - .12), l = o.w ||= o.e.offsetWidth || 160, h = o.h ||= o.e.offsetHeight || 40, x = lim(p.x, l / 2 + 8, W - l / 2 - 8), pe = p.y - h < T ? J.mundo.tela(v.x, v.y + .1).y : 0, baixo = pe > T - 6; let y = lim(baixo ? pe + h + 9 : p.y, T + h, innerHeight - 90), quer = 0;
  // dois balões no mesmo lugar: o mais novo se afasta um pouco
  for (const q of L) { if (q === o) break; if (Math.abs(q.x - x) < (q.w + l) / 2 + 4 && y > q.y - q.h - 10 && y - h < q.y + 10) quer = (y - h / 2 < q.y - q.h / 2 && q.y - q.h - 14 - h > T ? q.y - q.h - 14 : q.y + h + 14) - y; }
  o.dy = dt ? segue(o.dy, quer, 12, dt) : quer; y += o.dy; o.x = x; o.y = y;
  if (baixo !== !!o.b) { o.b = baixo; o.e.classList.toggle('embaixo', baixo); } o.e.style.transform = `translate(${(x - l / 2).toFixed(1)}px,${y.toFixed(1)}px) translateY(-100%)`; o.e.style.setProperty('--s', lim(p.x - x + l / 2, 14, l - 14) + 'px');
}
export function passaBaloes(dt) { for (const o of L.slice()) { o.t += dt; if (o.t > o.dur || J.cena || J.derrota || o.v.fora || o.v.morto) { tira(o); continue; } if (o.t < o.dur - .9 && o.v.a) o.v.a.fala = 1; poe(o, dt); } }
export const falandoAgora = () => L.length > 0;
export function calaBaloes() { for (const o of L.slice()) tira(o); }
