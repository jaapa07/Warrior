// Controles: alavanca que aparece onde o dedo toca, botões, teclado, mouse e controle.
import { J } from './ctx.js';
export const ent = { tq: { d: null, n: 0, t: -9e9 }, x: 0, y: 0, seg: {}, teclas: new Set(), toque: matchMedia('(pointer: coarse)').matches, mx: 0, my: 0, mouse: 0, ao: {} };
const K = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const AC = { KeyF: 'atq', KeyJ: 'atq', KeyK: 'esq', Space: 'esq', Digit1: 'h0', KeyU: 'h0', Digit2: 'h1', KeyI: 'h1', Digit3: 'h2', KeyO: 'h2', Digit4: 'h3', KeyT: 'h3', Digit5: 'sup', KeyR: 'sup', KeyL: 'sup', KeyQ: 'pocao', KeyG: 'lampada', KeyV: 'montaria', KeyE: 'usar', Enter: 'usar', Tab: 'troca', KeyZ: 'g0', KeyX: 'g1', KeyC: 'g2', KeyM: 'mapa', KeyB: 'mochila', KeyN: 'missoes', KeyP: 'menu', Escape: 'menu', KeyH: 'grupo' };
const MAX = 46;
// toques seguidos na mesma direção: ↓↓, ↑↑, →→ (três toques no máximo)
function toque(d) { const T = ent.tq, t = performance.now(); T.n = T.d === d && t - T.t < (ent.toque ? 520 : 420) ? Math.min(3, T.n + 1) : 1; T.d = d; T.t = t; if (T.n > 1) ent.ao.direcao?.(d, T.n); }
export function armado(gasta) { const T = ent.tq; if (T.n < 2 || performance.now() - T.t > (ent.toque ? 850 : 650)) return null; const r = { d: T.d, n: T.n }; if (gasta) { T.n = 0; T.d = null; } return r; }
const rumoDe = (x, y) => Math.abs(x) > Math.abs(y) ? (x > 0 ? 'd' : 'e') : y > 0 ? 'b' : 'c'; let puxado = null;
function sente(x, y) { const f = Math.hypot(x, y); if (f < .36) puxado = null; else if (f > .62) { const ax = Math.abs(x), ay = Math.abs(y), q = Math.max(ax, ay) > Math.min(ax, ay) * 1.3 ? rumoDe(x, y) : puxado; if (q && q !== puxado) { puxado = q; toque(q); } } }
export function preparaEntrada(area, alav) {
  semZoom();
  let id = null, tid = null, novo = 0, xm = 0, x0 = 0, y0 = 0; const bola = alav.firstElementChild;
  const solta = () => { id = tid = null; novo = 0; ent.jx = ent.jy = 0; alav.classList.remove('on'); bola.style.transform = ''; };
  area.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') { if (e.button === 0) { ent.mouse = 1; ent.mx = e.clientX; ent.my = e.clientY; ent.ao.atq?.(1); } else if (e.button === 2) ent.ao.esq?.(1); return; }
    ent.toque = true; document.body.classList.add('toque'); const W = innerWidth; if (e.clientX > W * .62) { ent.ao.toqueMundo?.(e.clientX, e.clientY); return; }
    if (id !== null) solta();   /* o toque novo sempre vale: se o aparelho perdeu a saída do dedo antigo, a alavanca não fica presa */
    id = e.pointerId; novo = 1; x0 = Math.max(62, e.clientX); xm = Math.max(x0, W * .36); y0 = Math.min(innerHeight - 62, e.clientY); alav.style.left = x0 + 'px'; alav.style.top = y0 + 'px'; alav.classList.add('on'); try { area.setPointerCapture(id); } catch { /* ok */ } e.preventDefault();
  });
  area.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { ent.mx = e.clientX; ent.my = e.clientY; return; } if (e.pointerId !== id) return; let dx = e.clientX - x0, dy = e.clientY - y0; const d = Math.hypot(dx, dy);
    if (d > MAX * 1.5) { x0 = Math.min(xm, x0 + dx / d * (d - MAX * 1.5)); y0 += dy / d * (d - MAX * 1.5); alav.style.left = x0 + 'px'; alav.style.top = y0 + 'px'; dx = e.clientX - x0; dy = e.clientY - y0; }   // a alavanca acompanha o dedo, sem subir nos botões
    const k = Math.min(1, MAX / (Math.hypot(dx, dy) || 1)); bola.style.transform = `translate(${dx * k}px,${dy * k}px)`; ent.jx = dx * k / MAX; ent.jy = dy * k / MAX;
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(n, e => { if (e.pointerType === 'mouse') { ent.mouse = 0; ent.ao.atq?.(0); } else if (e.pointerId === id) solta(); });
  area.addEventListener('contextmenu', e => e.preventDefault());
  // o iPhone às vezes não avisa que o dedo saiu (gesto do sistema, notificação, dois dedos). A lista de toques diz a verdade: quem não está nela já foi embora
  const confereDedos = e => {
    if (e.type === 'touchstart' && novo) { const t = [...e.changedTouches].find(t => t.target === area); if (t) { tid = t.identifier; novo = 0; } }
    if (id !== null && (!e.touches.length || tid !== null && ![...e.touches].some(t => t.identifier === tid))) solta();
    if (!e.touches.length) for (const b of document.querySelectorAll('.ac.ap')) b.dispatchEvent(new PointerEvent('pointercancel'));
  };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) addEventListener(n, confereDedos, { capture: true, passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === id) solta(); }, true);
  addEventListener('pagehide', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) solta(); });
  addEventListener('keydown', e => { if (e.target.closest?.('input,textarea,select')) return; if (K[e.code]) { if (!e.repeat && !ent.teclas.has(e.code)) toque(rumoDe(...K[e.code])); ent.teclas.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); return; } const a = AC[e.code]; if (!a) return; if (document.activeElement?.closest?.('.painel,.fala,.titulo') && (e.code === 'Enter' || e.code === 'Space')) return; e.preventDefault(); if (!e.repeat) ent.ao[a]?.(1); });
  addEventListener('keyup', e => { ent.teclas.delete(e.code); const a = AC[e.code]; if (a) ent.ao[a]?.(0); });
  addEventListener('blur', () => { ent.teclas.clear(); ent.mouse = 0; ent.ao.atq?.(0); solta(); });
}
// o navegador do celular amplia a página com dois toques rápidos ou com pinça e corta as falas: aqui isso não existe
export function semZoom() {
  const no = e => { if (e.cancelable) e.preventDefault(); }, d = document, o = { passive: false }; let t = -999, dedos = 0, tm = 0, vezes = 0;
  for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) d.addEventListener(n, no, o);
  d.addEventListener('touchstart', e => { dedos = e.touches.length; if (dedos > 1 && !e.target.closest?.('button,input')) no(e); }, o);
  d.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) no(e); }, o);
  d.addEventListener('touchend', e => { dedos = e.touches.length; const a = e.timeStamp; if (a - t < 420 && !e.target.closest?.('button,a,input,label,#painel')) no(e); t = a; }, o); d.addEventListener('touchcancel', e => { dedos = e.touches.length; });
  // se mesmo assim a página abrir ampliada, volta sozinha ao tamanho certo
  const v = window.visualViewport, m = d.querySelector('meta[name=viewport]'); if (!v || !m) return; const certo = m.content;
  const volta = () => { if (v.scale < 1.02) { vezes = 0; return; } if (dedos) return confere(); if (++vezes > 6) return; m.content = certo.replace(', user-scalable=no', '').replace('maximum-scale=1', 'maximum-scale=1.001'); setTimeout(() => { m.content = certo; scrollTo(0, 0); confere(); }, 60); }, confere = () => { clearTimeout(tm); tm = setTimeout(volta, 180); };
  v.addEventListener('resize', confere); v.addEventListener('scroll', confere); d.addEventListener('visibilitychange', () => { vezes = 0; confere(); }); addEventListener('pageshow', confere); addEventListener('orientationchange', () => { vezes = 0; confere(); }); confere();
}
let bp = [];
export function leEntrada() {
  let x = ent.jx || 0, y = ent.jy || 0, gx = 0, gy = 0;   // no celular a alavanca só anda: o golpe especial sai deslizando da espada
  const p = navigator.getGamepads?.()?.[0]; if (p) { const zx = Math.abs(p.axes[0]) > .2 ? p.axes[0] : 0, zy = Math.abs(p.axes[1]) > .2 ? p.axes[1] : 0; gx = zx; gy = zy; x += zx; y += zy; const M = ['usar', 'esq', 'atq', 'h0', 'h1', 'h2', 'pocao', 'sup', 'mapa', 'menu', null, null, 'g0', 'g1', 'g2', 'troca']; p.buttons.forEach((b, i) => { if (b.pressed !== !!bp[i] && M[i]) ent.ao[M[i]]?.(b.pressed ? 1 : 0); bp[i] = b.pressed; }); }
  sente(gx, gy); for (const c of ent.teclas) { x += K[c][0]; y += K[c][1]; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } J.entrada.x = l < .12 ? 0 : x; J.entrada.y = l < .12 ? 0 : y;
}
