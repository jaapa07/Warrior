// Balões de fala no meio da caminhada: ninguém para, o jogo segue.
import { J } from './ctx.js';
import { lim } from './tempo.js';

const L = []; let caixa = null;
export function balao(v, texto, dur = 0) {
  if (!v || !v.a || !texto) return; caixa ??= document.querySelector('#baloes') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'baloes' })); caixa.setAttribute('aria-live', 'polite');
  const velho = L.find(q => q.v === v); if (velho) tira(velho); while (L.length > 2) tira(L[0]); const e = document.createElement('p'); e.textContent = texto; e.style.setProperty('--c', v.d?.cor || v.o?.cor || '#d8a43a'); caixa.append(e); const o = { v, e, t: 0, dur: dur || 1.6 + texto.length * .055 }; L.push(o); poe(o); return o;
}
function tira(o) { const i = L.indexOf(o); if (i >= 0) L.splice(i, 1); o.e.classList.add('sai'); setTimeout(() => o.e.remove(), 260); }
function poe(o) { const v = o.v, p = J.mundo.tela(v.x, v.y - (v.a.voa || 0) - (v.a.alto || 1) - .12), W = innerWidth, l = o.w ||= o.e.offsetWidth || 160, x = lim(p.x, l / 2 + 8, W - l / 2 - 8), y = lim(p.y, 74, innerHeight - 90); o.e.style.transform = `translate(${(x - l / 2).toFixed(1)}px,${y.toFixed(1)}px) translateY(-100%)`; o.e.style.setProperty('--s', lim(p.x - x + l / 2, 14, l - 14) + 'px'); }
export function passaBaloes(dt) { for (const o of L.slice()) { o.t += dt; if (o.t > o.dur || J.cena || o.v.fora || o.v.morto) { tira(o); continue; } if (o.t < o.dur - .9 && o.v.a) o.v.a.fala = 1; poe(o); } }
export const falandoAgora = () => L.length > 0;
export function calaBaloes() { for (const o of L.slice()) tira(o); }
