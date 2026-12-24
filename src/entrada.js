// Controles: alavanca que aparece onde o dedo toca, botões, teclado, mouse e controle.
import { J } from './ctx.js';
export const ent = { x: 0, y: 0, seg: {}, teclas: new Set(), toque: matchMedia('(pointer: coarse)').matches, mx: 0, my: 0, mouse: 0, ao: {} };
const K = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const AC = { KeyJ: 'atq', KeyK: 'esq', Space: 'esq', Digit1: 'h0', KeyU: 'h0', Digit2: 'h1', KeyI: 'h1', Digit3: 'h2', KeyO: 'h2', Digit4: 'sup', KeyR: 'sup', KeyL: 'sup', KeyQ: 'pocao', KeyE: 'usar', KeyF: 'usar', Enter: 'usar', Tab: 'troca', KeyZ: 'g0', KeyX: 'g1', KeyC: 'g2', KeyM: 'mapa', KeyB: 'mochila', KeyN: 'missoes', KeyP: 'menu', Escape: 'menu', KeyH: 'grupo' };
const MAX = 46;
export function preparaEntrada(area, alav) {
  let id = null, x0 = 0, y0 = 0; const bola = alav.firstElementChild;
  const solta = () => { id = null; ent.jx = ent.jy = 0; alav.classList.remove('on'); bola.style.transform = ''; };
  area.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (e.button === 0) { ent.mouse = 1; ent.mx = e.clientX; ent.my = e.clientY; ent.ao.atq?.(1); } else if (e.button === 2) ent.ao.esq?.(1); return; }
    ent.toque = true; document.body.classList.add('toque'); if (id !== null) return; const W = innerWidth; if (e.clientX > W * .62) { ent.ao.toqueMundo?.(e.clientX, e.clientY); return; }
    id = e.pointerId; x0 = Math.max(62, e.clientX); y0 = Math.min(innerHeight - 62, e.clientY); alav.style.left = x0 + 'px'; alav.style.top = y0 + 'px'; alav.classList.add('on'); try { area.setPointerCapture(id); } catch { /* ok */ } e.preventDefault();
  });
  area.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { ent.mx = e.clientX; ent.my = e.clientY; return; } if (e.pointerId !== id) return; let dx = e.clientX - x0, dy = e.clientY - y0; const d = Math.hypot(dx, dy);
    if (d > MAX * 1.5) { x0 += dx / d * (d - MAX * 1.5); y0 += dy / d * (d - MAX * 1.5); alav.style.left = x0 + 'px'; alav.style.top = y0 + 'px'; dx = e.clientX - x0; dy = e.clientY - y0; }   // a alavanca acompanha o dedo
    const k = Math.min(1, MAX / (Math.hypot(dx, dy) || 1)); bola.style.transform = `translate(${dx * k}px,${dy * k}px)`; ent.jx = dx * k / MAX; ent.jy = dy * k / MAX;
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(n, e => { if (e.pointerType === 'mouse') { ent.mouse = 0; ent.ao.atq?.(0); } else if (e.pointerId === id) solta(); });
  area.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.target.closest?.('input,textarea,select')) return; if (K[e.code]) { ent.teclas.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); return; } const a = AC[e.code]; if (!a) return; if (document.activeElement?.closest?.('.painel,.fala,.titulo') && (e.code === 'Enter' || e.code === 'Space')) return; e.preventDefault(); if (!e.repeat) ent.ao[a]?.(1); });
  addEventListener('keyup', e => { ent.teclas.delete(e.code); const a = AC[e.code]; if (a) ent.ao[a]?.(0); });
  addEventListener('blur', () => { ent.teclas.clear(); ent.mouse = 0; ent.ao.atq?.(0); solta(); });
}
let bp = [];
export function leEntrada() {
  let x = ent.jx || 0, y = ent.jy || 0; for (const c of ent.teclas) { x += K[c][0]; y += K[c][1]; }
  const p = navigator.getGamepads?.()?.[0]; if (p) { const zx = Math.abs(p.axes[0]) > .2 ? p.axes[0] : 0, zy = Math.abs(p.axes[1]) > .2 ? p.axes[1] : 0; x += zx; y += zy; const M = ['usar', 'esq', 'atq', 'h0', 'h1', 'h2', 'pocao', 'sup', 'mapa', 'menu', null, null, 'g0', 'g1', 'g2', 'troca']; p.buttons.forEach((b, i) => { if (b.pressed !== !!bp[i] && M[i]) ent.ao[M[i]]?.(b.pressed ? 1 : 0); bp[i] = b.pressed; }); }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } J.entrada.x = l < .12 ? 0 : x; J.entrada.y = l < .12 ? 0 : y;
}
