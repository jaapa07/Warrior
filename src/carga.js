// Busca e guarda arquivos de arte, com contagem para a barra de progresso.
import { deImagem, solta } from './gl.js';
const cache = new Map();
export const carga = { feito: 0, total: 0, ao: null };
export let BASE = 'arte/';      // muda para o endereço reserva se este começar a recusar arquivos
const TAM = typeof __TAM__ === 'undefined' ? {} : __TAM__;
export const arq = n => BASE + n + (TAM[n] ? '?' + TAM[n].toString(36) : '');   // o tamanho no endereço faz o navegador buscar de novo quando a arte muda

// o jogo mora em dois endereços: se este recusar um arquivo (gente demais pedindo ao mesmo tempo), ele vem do outro
const OUTRO = 'https://jaapa07.github.io/Warrior/', RESERVA = location.protocol === 'https:' && !location.href.startsWith(OUTRO);
export async function pede(cam) {
  cam = cam.replace(OUTRO, ''); let erro, fora = BASE !== 'arte/';
  for (let i = 0; i < 5; i++) {
    if (i) await new Promise(ok => setTimeout(ok, fora ? 80 : 350 * i));
    try { const r = await (fora ? fetch(OUTRO + cam, { credentials: 'omit', referrerPolicy: 'no-referrer' }) : fetch(cam)); if (r.ok) return r; erro = new Error(cam + ' ' + r.status); if (!fora && r.status === 404) break; if (!fora && RESERVA && (r.status === 403 || r.status === 429)) BASE = OUTRO + 'arte/'; } catch (e) { erro = e; }
    if (RESERVA) fora = !fora;
  }
  throw erro;
}
export async function bytes(nome, conta = 1) {
  const r = await pede(arq(nome)), b = await r.arrayBuffer(); if (conta) { carga.feito += b.byteLength; carga.ao?.(carga); } return b;
}
export function json(nome) { return guarda('J#' + nome, async () => JSON.parse(new TextDecoder().decode(await bytes(nome)))); }
function guarda(ch, fn) { if (!cache.has(ch)) cache.set(ch, fn().catch(e => { cache.delete(ch); throw e; })); return cache.get(ch); }

export async function imagem(nome, premult = true) {
  const bl = new Blob([await bytes(nome)], { type: 'image/webp' });
  if (self.createImageBitmap) { try { return await createImageBitmap(bl, { premultiplyAlpha: premult ? 'premultiply' : 'none', colorSpaceConversion: 'none' }); } catch { /* cai para <img> */ } }
  const i = new Image(), u = URL.createObjectURL(bl); i.src = u; await i.decode(); URL.revokeObjectURL(u); return i;
}
export function tex(nome, op = {}) {
  return guarda('T#' + nome, async () => { const im = await imagem(nome, op.premult !== false), t = deImagem(im, op); const r = { t, w: im.width, h: im.height }; im.close?.(); return r; });
}
export function soltaTex(nome) { const ch = 'T#' + nome, p = cache.get(ch); if (!p) return; cache.delete(ch); p.then(r => solta(r.t)).catch(() => {}); }
export const temTex = nome => cache.has('T#' + nome);
