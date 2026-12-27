// Defender no duelo: segurar o botão corta quase todo o dano, mas gasta fôlego. Sem fôlego, a guarda quebra e a pessoa fica zonza.
import { J, toca, pan } from './ctx.js';
import { lim } from './tempo.js';
import { poeEfeito } from './combate.js';

export const CORTA = .28;                 // quanto do golpe ainda passa
export const emDuelo = () => !!(J.x1 || J.duelo?.lut);
const quer = h => h === J.heroi && !J.x1?.auto && !J.x1c?.auto ? J.defQuer : (h.ia?.def || 0) > 0;
export function defende(h, dt) {
  h.fol ??= 1; if (h.ia?.def > 0) h.ia.def -= dt; const on = h.ocupado === 'defesa', pode = quer(h) && !h.parado && !h.caido && !J.trava && h.fol > 0;
  if (on && !pode) { h.ocupado = null; h.a.incl = 0; } else if (!on && pode && !h.ocupado && h.fol > .18) { h.ocupado = 'defesa'; h.tk++; h.a.pose = null; h.a.dir = 'lado'; h.a.incl = -.07; h.mx *= .4; h.my *= .4; toca('bloqueio', { forca: .3, pan: pan(h.x) }); brilho(h); }
  h.df = h.ocupado === 'defesa' ? 1 : 0; if (h.df) { h.folT = .5; h.fol -= dt * .24; } else if ((h.folT = (h.folT || 0) - dt) < 0) h.fol = Math.min(1, h.fol + dt * .24);
  if (h.fol <= 0 && h.df) quebra(h);
}
// o golpe bateu na guarda: gasta fôlego conforme a força dele
export function segurou(h, d) {
  if (!h.remoto) h.fol -= lim(d / h.st.hp * 3.2, .05, .5); J.fx.faiscas(h.x + h.a.vira * .3, h.y - h.a.alto * .5, '#a9d6ff', 10, .9, { tp: 7 }); toca('bloqueio', { pan: pan(h.x), forca: .8 }); if (h.fol <= 0 && !h.remoto) quebra(h);
}
function quebra(h) {
  h.fol = 0; h.df = 0; h.folT = 1.2; h.ocupado = null; h.a.incl = 0; if (h.ia) h.ia.def = 0; J.fx.faiscas(h.x, h.y - h.a.alto * .5, '#8fd0ff', 24, 1.3, { tp: 7 }); J.fx.numero(['Guarda quebrada'], h.x, h.y - h.a.alto * 1.15, '#ffb07a', .7); toca('critico', { pan: pan(h.x), forca: .7 }); poeEfeito(h, 'atordoar', 1.6);
}
export function brilho(h) {
  let some = 0; const f = q => { q.x = h.x + h.a.vira * .3; q.y = h.y - (h.a.voa || 0) - h.a.alto * .5; some = lim(some + (h.df || h.ocupado === 'defesa' ? .18 : -.14), 0, 1); q.alfa = some * (.45 + .4 * lim(h.fol, 0, 1)); q.w = Math.abs(q.w) * h.a.vira; };
  J.fx.figura('fx_escudoluz', h.x, h.y, h.a.alto * .85, 5, { mov: f, cresce: 0 });
}
