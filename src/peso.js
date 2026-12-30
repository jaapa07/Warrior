// Peso dos golpes: o corpo cede para o lado da pancada, cambaleia no golpe forte e cai conforme o que o derrubou.
import { J, toca, pan } from './ctx.js';
import { rel, E, lim } from './tempo.js';
import { materia } from './gravado.js';
import { pisoEm } from './piso.js';
import { move, angE, YV } from './combate.js';

// lascas que saem de cada material: [forma, cor (nada: a do monstro), luz, tamanho, peso]
const LASCA = {
  osso: [7, '#eadfbe', 0, .036, 6], pedra: [7, '#a59c90', 0, .045, 8], cristal: [7, 0, .4, .042, 6], madeira: [2, '#a87444', 0, .046, 5], metal: [1, '#ffc46a', 1, .03, 5], malha: [1, '#ffd08a', 1, .026, 5],
  casca: [7, '#9a6a42', 0, .036, 7], papel: [2, '#f2ead6', 0, .055, 1.1], gosma: [3, 0, .15, .045, 6], sombra: [4, '#4c3274', 0, .085, -.5], couro: [4, '#8f7a5e', 0, .06, .3], carne: [4, '#a8977c', 0, .06, .3],
};
export function lascas(v, n, ang, f = 1, h = .5) { const L = LASCA[materia(v)] || LASCA.carne, a = v.a; J.fx.faiscas(v.x, v.y - a.voa - a.alt - a.alto * h, L[1] || v.cor || '#c8b088', n, f, { ang, ab: .95, tp: L[0], ad: L[2], tam: L[3], g: L[4], dur: .62, esp: .2, sobe: .8 }); }

const forca = (o, de) => o.supremo ? 1.5 : o.forte ? 1 : o.manso ? .2 : .55, ladoDe = (a, w) => Math.abs(Math.cos(w)) < .12 ? -a.vira : Math.sign(Math.cos(w));
// quem leva cede para o lado da pancada e volta balançando; o pesado mal se mexe
export function pancada(v, w, o = {}, de) {
  const a = v.a; if (!a.tranco) return; const P = v.chefe ? 3.6 : Math.max(1, v.peso || 1), f = (o.forte ? 1 : .56) * (.6 + .4 * Math.abs(Math.cos(w))) / P * (v.df ? .4 : 1) * (v.time === 0 ? .8 : 1); a.tranco(ladoDe(a, w) * f); if (de?.mov === 'b' && o.forte && !v.chefe) a.estica?.(1.14, .84, .22);
  if (o.forte || Math.random() < .5) lascas(v, o.forte ? 9 : 4, w, o.forte ? 1.05 : .8);
}
// pausa do impacto: em sequência rápida só a primeira segura, para não arrastar o golpe de muitos acertos
let ult = -9;
export function pausa(s) { if (J.t - ult < .2) s = Math.min(s, .022); else if (s > .03) ult = J.t; rel.congela(s); }

// monstro que levou a pancada e continua de pé
export function reage(v, de, o) {
  const a = v.a, c = Math.cos(o.ang ?? (de ? angE(de, v) : 0)) * a.vira, tras = c > .2; a.b?.apanha((o.forte ? 1 : .6) * (tras ? .3 : 1));
  if (tras || v.ocupado || !a.tem('dor') || !(a.d.mov || v.d.poses && o.forte)) return; a.pose = 'dor'; v.dorT = o.forte ? .34 : .18;
}

// ---- quedas
const GRAV = 11.5;
const jeito = (v, de, o) => {
  const a = v.a, k = a.b?.c.k, m = materia(v), el = o.elem || (o.manso ? '' : de?.elem);
  if (el === 'gelo' && !v.chefe && (v.gelou || o.forte)) return 'estilhaca'; if (a.tem('caido') && !a.d.q.caido.es?.s) return 'poca'; if (k === 'mole') return m === 'metal' || m === 'cristal' || m === 'pedra' ? 'quebra' : 'espirra';
  if (m === 'sombra' && a.voa > .05 || k === 'salto') return 'esvai'; if (k === 'haste' || v.fixo || k === 'coisa' && !(a.voa > .05) || k === 'lacraia') return 'murcha'; if (a.voa > .05) return 'ar';
  if (a.d.mov && a.tem('caido')) return 'voo'; if (k === 'quad') return 'arria'; if (k === 'patas') return v.chefe ? 'arria' : 'vira'; return (v.peso || 1) > 1.8 ? 'arvore' : 'voo';
};
const chega = (v, f, n = 8) => { const a = v.a; J.fx.poeira(v.x + a.rx, v.y, Math.round(n * f), v.zona?.l.poeira); toca('passo', { ch: pisoEm(v), peso: lim(.8 + f * .7, .8, 2), pan: pan(v.x), forca: lim(.35 * f + .15, .2, .8) }); };
const some = (v, dur) => { const a = v.a; rel.anima(dur, k => { a.some = k; if (k > .75) a.sombraF = (1 - k) * 4; }, E.lin).then(() => { v.fim = 1; }); };

// o monstro sem vida: segue o embalo da pancada, cai, escorrega, fica um instante no chão e some
export function tomba(v, w, de, o = {}) {
  const a = v.a, dir = de ? ladoDe(a, w) : -a.vira, f = forca(o, de), P = v.chefe ? 2.4 : Math.max(1, v.peso || 1), mov = de === J.heroi ? de.mov : '', tipo = jeito(v, de, o), dorme = v.chefe ? .35 : .5, tam = a.tam, cx = Math.abs(Math.cos(w)) < .12 ? dir * .4 : Math.cos(w), cy = Math.sin(w) * YV;
  a.b?.para(); a.sombraF = 1; a.incl = a.pende = 0; a.balA = 0; a.rx = a.ry = 0; a.sx = a.sy = 1; v.kx = v.ky = 0; const M = { t: 0, vx: 0, vy: 0, vz: 0, th: 0, vt: 0, f: 0, q: 0 }, anda = dt => { if (Math.abs(M.vx) + Math.abs(M.vy) > .02) move(v, M.vx * dt, M.vy * dt); }; rel.espera(6).then(() => { v.fim = 1; });
  if (tipo === 'estilhaca') { a.gelo = 1; a.lampeja('#d8f4ff', 1, .12); toca('gelo', { pan: pan(v.x), forca: .8 }); rel.espera(.05).then(() => { a.alfa = 0; a.sombraF = 0; const y = v.y - a.voa - a.alt - a.alto * .45; J.fx.faiscas(v.x, y, '#bfeaff', 30, 1.5 + f * .5, { tp: 7, ad: .25, tam: .075, g: 7, dur: .8, esp: a.alto * .55 }); J.fx.faiscas(v.x, y, '#ffffff', 14, 1.2, { tp: 5, tam: .05 }); J.fx.onda(v.x, v.y, '#bfeaff', .9 * tam, .35); return rel.espera(.5); }).then(() => { v.fim = 1; }); return; }
  if (tipo === 'quebra') {      // coisa dura racha e voa em pedaços
    const c = v.cor || '#c8d0d8', y = v.y - a.voa - a.alt - a.alto * .4; a.lampeja('#ffffff', .75, .1); a.tranco(dir * f * .5); rel.anima(.12, k => { a.rx = dir * .1 * f * k + Math.sin(k * 40) * .015; a.sy = 1 - .06 * k; }, E.sai).then(() => { a.alfa = 0; a.sombraF = 0; J.fx.faiscas(v.x + a.rx, y, c, 20, 1.15 + f * .5, { tp: 7, ad: .12, tam: .11 * tam, g: 9, dur: .95, esp: a.alto * .6, gira: 5, ang: dir > 0 ? -.7 : -2.44, ab: 1.25 }); J.fx.faiscas(v.x + a.rx, y, c, 14, 1.2, { tp: 7, ad: .3, tam: .045, g: 8, dur: .8, esp: a.alto * .5 }); lascas(v, 10, undefined, 1.2, .4); chega(v, 1.2, 10); toca('impacto', { mat: materia(v), pan: pan(v.x), forca: .7 }); return rel.espera(v.chefe ? 1.4 : .6); }).then(() => { v.fim = 1; }); return;
  }
  if (tipo === 'poca') {      // desmancha: o corpo escorre para dentro da própria capa
    const osso = materia(v) === 'osso', alto = mov === 'c' ? .55 : f > .9 ? .16 : .05, z0 = a.alt; a.vira = -dir; a.pose = a.tem('dor') ? 'dor' : null; a.tranco(dir * f * .8); v.noAr = 0; rel.anima(mov === 'c' ? .5 : .18 + f * .1, (k, l) => { a.rx = dir * (mov === 'c' ? .15 : .42) * f * k; a.alt = z0 * (1 - l) + 4 * alto * l * (1 - l); }, E.sai).then(() => rel.anima(.15, k => { a.sy = 1 - .72 * k; a.sx = 1 + .28 * k; }, E.entra)).then(() => { a.pose = 'caido'; a.sy = 1; a.alt = 0; if (osso) { lascas(v, 18, undefined, 1.15, .22); toca('impacto', { mat: 'osso', pan: pan(v.x), forca: .55 }); } else J.fx.fumo(v.x + a.rx, v.y - .12, '#4c3274', { n: v.chefe ? 9 : 5, tam: .55 * tam, dur: .8, espalha: .5 * tam, sobe: .35 }); chega(v, f, 6); return rel.anima(.26, k => { a.sx = .55 + .45 * k; a.sy = .8 + .2 * k; }, E.mola); }).then(() => rel.espera(dorme)).then(() => some(v, .6)); return;
  }
  if (tipo === 'espirra') { lascas(v, 16, undefined, 1.3, .3); rel.anima(.15, k => { a.sx = 1 + .62 * k; a.sy = 1 - .74 * k; a.alt *= 1 - k; }, E.entra).then(() => { chega(v, .5, 4); return rel.espera(.22); }).then(() => some(v, .45)); return; }
  if (tipo === 'esvai') { const x0 = a.alt; a.tranco(dir * f); rel.anima(v.chefe ? 1.8 : .85, k => { a.some = Math.max(0, k * 1.2 - .2); a.alt = x0 + .4 * k; a.rx = dir * .35 * f * E.sai(k); a.sx = 1 - .3 * k; a.sy = 1 + .25 * k; a.sombraF = 1 - k; }, E.lin).then(() => { v.fim = 1; }); return; }
  if (tipo === 'murcha') { rel.anima(v.chefe ? 1.9 : .8, k => { a.some = Math.max(0, k * 1.25 - .25); a.queda = Math.min(1, k * 1.7); a.alt *= .9; a.rx = dir * .12 * f * E.sai(Math.min(1, k * 2)); }, E.lin).then(() => { v.fim = 1; }); return; }
  // daqui para baixo o corpo tem peso: velocidade, gravidade, quique e atrito
  const lona = a.d.mov && a.tem('caido'), LIM = tipo === 'vira' ? Math.PI : lona ? 1.571 : tipo === 'arria' ? .1 : 1.46; a.vira = -dir; a.pose = a.tem('dor') && (a.d.mov || v.d.poses) ? 'dor' : a.pose === 'tonto' ? 'tonto' : null; if (v.gelou) v.gelou = 0;
  M.vx = cx * (.9 + 1.75 * f) / P; M.vy = cy * (.9 + 1.75 * f) / P; M.vz = v.noAr ? Math.max(v.vz || 0, 1.2) : (1.35 + .95 * f) / Math.sqrt(P); if (mov === 'c') { M.vz = 4.3 / Math.sqrt(P); M.vx *= .4; M.vy *= .4; } if (mov === 'b') { M.vz = .3; M.vx *= .35; M.vy *= .35; }
  if (o.manso) { M.vx *= .3; M.vy *= .3; M.vz = .5; } if (tipo === 'arvore') { M.vz = 0; M.vx *= .5; M.vy *= .5; M.vt = .25 + .5 * f; } if (tipo === 'arria') M.vz *= .55; v.noAr = 0; const z0 = a.voa; if (tipo === 'ar') { a.alt += z0; a.voa = 0; M.vz *= .6; }
  const T = Math.max(.16, (M.vz + Math.sqrt(M.vz * M.vz + 2 * GRAV * a.alt)) / GRAV), giro = a.rot ? Math.min(LIM * .6, -a.rot) : 0; M.th = giro; const vt = (LIM - giro) / T, deita = !lona && (tipo === 'voo' || tipo === 'arvore' || tipo === 'ar');
  const poe = () => { const e = lim(M.th / LIM, 0, 1); if (lona && M.th > .92) { if (a.pose !== 'caido') { a.pose = 'caido'; M.sx = dir * .26 * tam; } a.rot = LIM - M.th; } else a.rot = -M.th; if (M.sx) a.rx = M.sx; if (deita) { a.deita = e; a.base = .1 * tam * e; } else if (tipo === 'vira') a.base = a.alto * .9 * (1 - Math.cos(M.th)) / 2; else if (tipo === 'arria') a.queda = Math.min(1, M.t * 2.6); };
  v.corpo = dt => {
    if (!dt) return; M.t += dt; anda(dt);
    if (M.f === 0) {
      if (tipo === 'arvore') { if (v.chefe && M.t < .22) { a.rx = Math.sin(M.t * 90) * .02; return; } M.vt += (1.2 + 9 * Math.sin(M.th + .12)) * dt; M.th += M.vt * dt; if (M.th >= LIM) { M.th = LIM; pousa(3.2); } } else { M.vz -= GRAV * dt; a.alt = Math.max(0, a.alt + M.vz * dt); M.th = Math.min(LIM, M.th + vt * dt); if (a.alt <= 0 && M.vz < 0) { M.th = LIM; pousa(-M.vz); } } poe();
    } else {
      const q = Math.exp(-dt * (a.alt > .005 ? 1.5 : 7)); M.vx *= q; M.vy *= q; if (a.alt > 0 || M.vz > 0) { M.vz -= GRAV * dt; a.alt = Math.max(0, a.alt + M.vz * dt); if (a.alt <= 0 && M.vz < 0) { const b = -M.vz; M.vz = b > 1.1 && M.q++ < 2 ? b * .34 : 0; if (b > .7) chega(v, .4 * f + .2, 5); } } else if (Math.abs(M.vx) > .7 && Math.random() < dt * 34) J.fx.poeira(v.x, v.y, 1, v.zona?.l.poeira); poe();
    }
  };
  const pousa = b => { M.f = 1; const forte = tipo === 'arvore' || mov === 'b'; M.vz = forte ? 0 : Math.min(1.7, b * .36); if (mov === 'b' && tipo !== 'arvore') M.vz = 1.9; M.vx *= .55; M.vy *= .55; a.estica(1.14, .84, .24); chega(v, tipo === 'arvore' ? 2 : f * .8 + .4, tipo === 'arvore' ? 16 : 9); lascas(v, tipo === 'arvore' ? 14 : 4, -1.571, .7, .15); if (tipo === 'arvore') { J.mundo.treme(v.chefe ? .1 : .05); toca('impacto_pesado', { forca: .8, pan: pan(v.x) }); } rel.espera(dorme + (o.manso ? 0 : f * .12)).then(() => some(v, .55)); };
}

// herói ou aliado que cai: a pancada leva para trás, ele bate de costas, escorrega um pouco e fica no chão até alguém levantar
export function derruba(v, de, o = {}) {
  const a = v.a, w = de && de !== v ? angE(de, v) : a.vira > 0 ? Math.PI : 0, dir = ladoDe(a, w), f = o.manso ? .55 : o.forte ? 1.05 : .8, quad = a.b?.c.k === 'quad', lona = a.tem('caido'), LIM = lona ? 1.571 : 1.46; let vx = (Math.abs(Math.cos(w)) < .12 ? dir * .4 : Math.cos(w)) * 1.7 * f, vy = Math.sin(w) * YV * 1.7 * f, vz = 1.9 + .9 * f, th = 0, q = 0, no = 0, sx = 0;
  a.b?.para?.(); v.tEr = 0; a.incl = a.pende = a.balA = a.rx = a.ry = 0; a.dir = 'lado'; a.vira = -dir; a.pose = a.tem('dor') ? 'dor' : null; a.tranco?.(dir * f); const T = 2 * vz / GRAV;
  if (a.tem('cai2')) return new Promise(ok => { v.corpo = dt => { if (!dt) return; const k = Math.exp(-dt * 6); vx *= k; vy *= k; no += dt; if (Math.abs(vx) + Math.abs(vy) > .03) { if (v.remoto) a.rx += vx * dt; else move(v, vx * dt, vy * dt); } if (no > .2 && !q) { q = 1; a.pose = 'caido'; chega(v, .8, 7); ok(); } }; });      // tem a queda desenhada: cambaleia para trás, ajoelha e tomba
  const poe = () => { const e = lim(th / LIM, 0, 1); if (quad) { a.queda = e; return; } if (lona && th > .92) { if (a.pose !== 'caido') { a.pose = 'caido'; sx = dir * .26 * a.tam; } a.rot = LIM - th; } else a.rot = -th; a.rx = sx + (v.remoto ? a.rx - sx : 0); if (!lona) { a.deita = e; a.base = .1 * a.tam * e; } };
  return new Promise(ok => {
    v.corpo = dt => {
      if (!dt) return; const k = Math.exp(-dt * (a.alt > .005 ? 1.4 : 7)); vx *= k; vy *= k; if (Math.abs(vx) + Math.abs(vy) > .02) { if (v.remoto) a.rx += vx * dt; else move(v, vx * dt, vy * dt); }
      if (!no) th = Math.min(LIM, th + LIM / T * dt); if (!no || a.alt > 0 || vz > 0) { vz -= GRAV * dt; a.alt = Math.max(0, a.alt + vz * dt); if (a.alt <= 0 && vz < 0) { const b = -vz; vz = b > 1 && q++ < 2 ? b * .36 : 0; chega(v, no ? .35 : .9, no ? 5 : 10); if (!no) { no = 1; th = LIM; a.estica(1.13, .85, .24); ok(); } } } else if (Math.abs(vx) > .7 && Math.random() < dt * 30) J.fx.poeira(v.x, v.y, 1, v.zona?.l.poeira); poe();
    };
  });
}
// levanta do chão; reto: de uma vez, sem o movimento
export function ergue(v, reto) {
  const a = v.a, r = a.pose === 'caido' ? -1.35 : a.rot, d = a.deita, b = a.base, x = a.rx, n = v.tEr = (v.tEr || 0) + 1; v.corpo = null; a.queda = 0; if (a.pose === 'dor' || a.pose === 'caido') a.pose = null; const poe = k => { a.rot = r * k; a.deita = d * k; a.base = b * k; a.rx = x * k; a.alt = 0; }; if (reto) return poe(0); rel.anima(.4, k => { if (n === v.tEr) poe(1 - k); }, E.sai);
}
