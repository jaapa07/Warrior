// Etapas do capítulo 11: achar casas pelo som, andar com uma brasa que encolhe, abafar sinos antes da onda, carregar ovos que não podem acordar e acalmar a Mariposa-Mãe apagando luzes.
import { J, toca, pan } from './ctx.js';
import { rel, sorte, lim, segue, escolhe } from './tempo.js';
import { distE, angE, YV, poeEfeito } from './combate.js';
import { Figurante } from './aliado.js';
import { Ator } from './ator.js';
import { disfarce } from './disfarce.js';
import { caminho, mede } from './caminho.js';
import { balao } from './balao.js';
import { cor } from './gl.js';

const OURO = '#ffd76a', FRIO = '#a8b4e8';
const ponto = (z, x, y) => { const q = z.perto(x, y); return z.m(q.x, q.y); };
const med = (r, o) => { r.med = 1; J.ui.medidor(o); }, semMed = r => { if (r.med) { r.med = 0; J.ui.medidor(null); } };
const tiraX = a => { const i = J.extras.indexOf(a); if (i >= 0) J.extras.splice(i, 1); };
const poeX = a => { if (!J.extras.includes(a)) J.extras.push(a); };
const oco = (m, c = '#8a7a9a', alto = .8) => ({ x: m.x, y: m.y, a: { alto, voa: 0 }, o: { cor: c } });      // boneco para pendurar um balão onde não há ninguém
const amigo = L => { const V = J.grupo.filter(h => h !== J.heroi && !h.caido); const q = escolhe(L); return [V.find(h => h.id === q[0]) || J.heroi, q[1]]; };
const passos = (z, a, b) => { const p = z.p(a.x, a.y), c = caminho(z, p.x, p.y, b[0], b[1]); return c ? mede(z, c).s : 8; };

// a cor do mundo quando falta uma cor no céu: vermelho, verde e azul que sobram
export const TINTA = { azul: [1.12, 1, .56], quase: [1.04, 1, .82], nenhuma: [.92, .9, .84] };

// cada casa tem um som. O sininho manda uma onda; quem é tocado por ela responde e aparece por um instante.
// { pts: [{ x, y, som: [nome, opções], diz, cor, fala, errado }], } a casa da vez é a de s.n, pedida no texto da missão
const vozes = {
  cria(M, id, st, s, r, z) {
    r.P = st.pts.map(p => ({ ...p, m: ponto(z, p.x, p.y), k: 0 })); r.t0 = J.t; r.R = 9e9; r.prx = 0; r.dica = J.t + 5;
    r.sino = { tipo: 'ponto', get x() { return J.heroi.x + .94 * J.heroi.a.vira; }, get y() { return J.heroi.y; }, raio: 1, anel: 0, semSinal: 1, rotulo: () => 'Tocar o sininho', usa: () => vozes.toque(r) };
  },
  toque(r) { if (J.t < r.prx || J.trava) return; const h = J.heroi; r.prx = J.t + 1.1; r.R = 0; r.o = { x: h.x, y: h.y }; r.usou = 1; toca('cristal', { forca: .7, tom: 1.25 }); J.fx.onda(h.x, h.y - .4, FRIO, 2, .7); for (const p of r.P) p.ouviu = 0; },
  pontos(M, id, st, s, r) { return [...r.P.map((p, i) => ({ tipo: 'ponto', x: p.m.x, y: p.m.y, raio: 1.25, anel: 0, semSinal: 1, rotulo: () => 'Bater na porta', usa: () => this.bate(M, id, st, s, r, i) })).filter((_, i) => i >= s.n), r.sino]; },
  async bate(M, id, st, s, r, i) {
    if (r.ocup || J.trava) return; const p = r.P[i]; r.ocup = 1; toca('impacto', { forca: .35, tom: 1.5 }); p.k = 1;
    if (i !== s.n) { toca('ui_erro', { forca: .3 }); balao(oco(p.m, p.cor, 1.2), p.errado || 'Casa errada! Boa noite!', 2.6); await rel.espera(.8); r.ocup = 0; return; }
    r.claro = p; await M.cena(async c => { c.foco(p.m.x, p.m.y - .6, 1.16); await st.abre(M, c, i, p); }); r.claro = null; if (!r.on) return; s.n++; r.t0 = J.t; r.ocup = 0; J.ui.rastro(1); J.jogo.salva(); if (s.n >= r.P.length) return M.avanca(id); J.objs.refaz();
  },
  quadro(M, id, st, s, r, z, dt) {
    if (r.claro) J.mundo.luz(r.claro.m.x, r.claro.m.y - .6, 3, [.5, .56, .9], .8); if (r.R < 24) { r.R += dt * 8.5; for (const p of r.P) if (!p.ouviu && distE(p.m, r.o) < r.R) { p.ouviu = 1; p.k = 1; toca(p.som[0], { forca: .75, ...p.som[1], pan: pan(p.m.x) }); if (distE(p.m, J.heroi) < 13) { balao(oco(p.m, p.cor, 1.2), p.diz, 1.7); J.fx.onda(p.m.x, p.m.y - .6, p.cor, 1.8, .8); } } if (r.R < 9) J.mundo.luz(r.o.x, r.o.y, r.R * .8, [.3, .36, .62], .5 * (1 - r.R / 9)); }
    for (const p of r.P) if (p.k > 0) { p.k -= dt / 2.4; J.mundo.luz(p.m.x, p.m.y - .7, 2.8, [.62, .66, 1], .95 * Math.sin(Math.max(0, p.k) * 3.14)); }
    if (!r.usou && J.t > r.dica && !J.trava) { r.dica = J.t + 12; J.ui.aviso('Toque o sininho: cada casa responde com o som dela.', '#cfd6ff'); }
  },
  alvo(M, id, st, s, r) { const p = st.pts[Math.min(s.n, st.pts.length - 1)]; if (J.mundo.atual?.id !== st.z || !r?.P) return { z: st.z, x: st.pts[0].x, y: st.pts[0].y, semAnel: 1 }; return J.t - r.t0 < (st.espera || 45) ? null : { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
};

// na pele do menino Edran, no escuro, com uma brasa que vai encolhendo. { pts: [[x, y, rótulo]], lenha: [[x, y]], uso, inicio, dura }
const brasa = {
  async cria(M, id, st, s, r, z) {
    r.k = 1; r.t0 = J.t; r.L = (st.lenha || []).map(p => { const m = ponto(z, ...p), a = J.objs.icone('vara', m, z, { h: .46, cor: '#ffb070', brilha: .3, boia: 0 }); J.extras.push(a); return { m, a, on: 1 }; }); r.P = st.pts.map(p => ponto(z, ...p)); r.fim = () => { if (r.b) tiraX(r.b); for (const l of r.L) tiraX(l.a); disfarce.desliga(J.heroi); if (!M.ativas().some(k => M.etapa(k)?.solo)) M.junta(); };
    await M.solo('guerreiro'); if (!r.on) return; await disfarce.liga(J.heroi, 'menino'); if (!r.on) return disfarce.desliga(J.heroi); if (st.inicio && !s.p.includes(1) && !s.v) { s.v = [1]; const m = ponto(z, ...st.inicio); J.heroi.poeXY(m.x, m.y); J.mundo.corta(m.x, m.y - .4); }
    r.b = J.objs.icone('semente', J.heroi, z, { h: .3, brilha: 0, boia: .05, alt: .5, cor: '#ff9a3a' }); J.extras.push(r.b); r.pronto = 1; J.objs.refaz();
  },
  pontos(M, id, st, s, r) { return !r.pronto ? [] : st.pts.map((p, i) => ({ tipo: 'ponto', x: r.P[i].x, y: r.P[i].y, raio: 1.15, anel: 0, semSinal: 1, rotulo: () => p[2], usa: () => this.olha(M, id, st, s, r, i) })).filter((_, i) => !s.p[i]); },
  async olha(M, id, st, s, r, i) { if (r.ocup || J.trava) return; r.ocup = 1; await M.cena(async c => { const m = r.P[i]; c.foco(m.x, m.y - .5, 1.2); await st.uso(M, c, i, s); }); if (!r.on) return; s.p[i] = 1; s.n++; r.k = 1; r.t0 = J.t; r.ocup = 0; J.ui.rastro(1); J.jogo.salva(); J.objs.refaz(); if (s.n >= st.pts.length) M.avanca(id); },
  quadro(M, id, st, s, r, z, dt) {
    if (!r.pronto) return; const h = J.heroi, b = r.b; poeX(b); b.x = h.x + .28 * h.a.vira; b.y = h.y + .02; b.h = .2 + .14 * r.k; if (!J.trava) r.k = Math.max(.16, r.k - dt / (st.dura || 34)); const f = 1 + .08 * Math.sin(J.t * 11) + .05 * Math.sin(J.t * 23); J.mundo.luz(b.x, b.y - .6, (1.7 + 2.3 * r.k) * f, [1.7, 1, .46], .95); J.mundo.luz(b.x, b.y - .3, 1.5 + .5 * r.k, [2.3, 1.4, .72], .9);
    if (Math.random() < dt * 5) J.fx.par({ x: b.x, y: b.y - .7, vx: sorte(-.1, .1), vy: -.5, tam: .025, c: [1, .6, .2], a: .9, dur: .7 }); if (J.trava) return;
    for (const l of r.L) { l.a.alfa = l.on ? lim((4.4 - distE(l.m, h)) / 1.6, .1, 1) : 0; if (!l.on) { if (J.t > l.volta) l.on = 1; continue; } if (distE(l.m, h) < .75) { l.on = 0; l.volta = J.t + 26; r.k = 1; toca('fogo', { forca: .55 }); J.fx.faiscas(h.x, h.y - .6, '#ffb45a', 16, 1); if (!r.fl) { r.fl = 1; balao(h, 'Graveto seco! Come, brasinha.', 2); } } }
    med(r, { nome: r.k < .3 ? 'Ache um graveto' : 'Brasa', k: r.k, cor: r.k < .3 ? '#ff6a4a' : '#ffb45a' }); if (r.k < .2 && J.t > (r.lem || 0)) { r.lem = J.t + 9; balao(h, escolhe(['Não dorme, brasinha.', 'Fica comigo só mais um pouco.', 'Cadê graveto?']), 2); }
  },
  alvo(M, id, st, s, r) { if (J.mundo.atual?.id !== st.z || !r?.pronto) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; if (J.t - r.t0 < (st.espera ?? 12)) return null; const L = r.P.map((m, i) => [distE(m, J.heroi), i]).filter(q => !s.p[q[1]]).sort((a, b) => a[0] - b[0])[0]; return L ? { z: st.z, x: st.pts[L[1]][0], y: st.pts[L[1]][1], semAnel: 1 } : null; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) {
    const h = J.heroi; if (!r.pronto) return; 
    r.P.forEach((m, i) => { if (s.p[i]) return; const k = lim((3.6 - distE(m, h)) / 1.6, 0, 1); if (k > 0) L.push({ tipo: 15, x: m.x, y: m.y, w: 1.5, h: 1.5, cor: cor('#ffc88a'), k: 1, chao: 1, alfa: .7 * k }); });
  },
};

// o sino grande da torre manda uma onda; cada sino pequeno repete, a não ser que alguém o segure antes. { torre: [x, y], pts: [[x, y]], inicio, papo }
const abafa = {
  cria(M, id, st, s, r, z) { r.T = z.m(...st.torre); r.P = st.pts.map(p => ponto(z, ...p)); r.est = 'espera'; r.t = J.t + 2.4; r.folga = 3.6; },
  pontos(M, id, st, s, r) { const m = r.P[s.n]; if (!m || r.est !== 'onda') return []; return [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.2, anel: 1, cor: FRIO, rotulo: () => 'Segurar o sino', usa: () => this.segura(M, id, st, s, r) }]; },
  segura(M, id, st, s, r) { if (r.est !== 'onda') return; const m = r.P[s.n]; r.est = 'espera'; r.t = J.t + 2.1; r.erro = 0; toca('bloqueio', { forca: .5, tom: 1.3 }); toca('cristal', { forca: .25, tom: .5 }); J.fx.onda(m.x, m.y - .6, FRIO, 1.3, .5); const p = st.papo?.[s.n]; if (p) balao(J.grupo.find(h => h.id === p[0] && !h.caido) || J.heroi, p[1], 2.2); s.n++; J.objs.refaz(); J.ui.rastro(1); semMed(r); J.jogo.salva(); if (s.n >= st.pts.length) { r.est = 'fim'; rel.espera(1.4).then(() => r.on && M.avanca(id)); } },
  quadro(M, id, st, s, r, z, dt) {
    if (J.trava || J.combate) return; const h = J.heroi, m = r.P[s.n]; if (r.est === 'espera' && J.t > r.t && m) { r.est = 'onda'; r.k = 0; r.dur = passos(z, h, st.pts[s.n]) / 3.1 + r.folga + (r.erro || 0) * 2; toca('impacto_pesado', { forca: .5, tom: .6 }); toca('cristal', { forca: .9, tom: .32 }); J.mundo.treme(.05); J.objs.refaz(); J.ui.rastro(1); balao(oco(r.T, '#cfc8e0', 2.2), 'DÓÓÓM', 1.6); }
    if (r.est !== 'onda') return; r.k += dt / r.dur; med(r, { nome: 'Antes da onda', k: 1 - lim(r.k, 0, 1), cor: r.k > .7 ? '#ff6a4a' : FRIO });
    if (r.k >= 1) { r.est = 'espera'; r.t = J.t + 3; r.erro = (r.erro || 0) + 1; semMed(r); toca('cristal', { forca: .8, tom: .8 }); J.fx.onda(m.x, m.y - .8, OURO, 2.4, .8); const o = st.sombra?.(); balao(h, escolhe(['Tocou! De novo. Eu pego o próximo.', 'Tarde demais. Mais uma vez.', 'Ela ouviu este.']), 2); J.objs.refaz(); return o; }
  },
  alvo(M, id, st, s) { const p = st.pts[Math.min(s.n, st.pts.length - 1)]; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) { if (r.est !== 'onda') return; const m = r.P[s.n], R = distE(r.T, m) * lim(r.k, .02, 1) * 2; for (const [d, a] of [[0, .9], [.5, .45], [1, .2]]) L.push({ tipo: 15, x: r.T.x, y: r.T.y, w: Math.max(.2, R - d), h: Math.max(.2, R - d), cor: cor('#ffd0a0'), k: 1, chao: 1, alfa: a }); L.push({ tipo: 11, x: m.x, y: m.y, w: 2.2, h: 2.2, cor: cor(FRIO), k: .5 + .3 * Math.sin(J.t * 6), chao: 1 }); },
};

// levar um ovo sem acordar o que dorme nele: andar aos poucos, sem virada brusca e longe das manchas de luz. { pts: [[x, y]], x, y, r, manchas: [[x, y, vai x, vai y, segundos]], papo }
const berco = {
  cria(M, id, st, s, r, z) { r.O = st.pts.map((p, i) => { const m = ponto(z, ...p), a = J.objs.icone('ovo', m, z, { h: .62, cor: '#d8c8ff', brilha: .35, boia: .02 }); if (!s.p[i]) J.extras.push(a); return { m, a }; }); r.D = ponto(z, st.x, st.y); r.leva = -1; r.k = 1; r.F = (st.manchas || []).map(p => ({ a: z.m(p[0], p[1]), b: z.m(p[2], p[3]), d: p[4], x: 0, y: 0 })); r.fim = () => { for (const o of r.O) tiraX(o.a); if (r.leva >= 0) { const h = J.heroi; h.carga = 0; } }; r.vx = r.vy = 0; },
  pontos(M, id, st, s, r) { if (r.leva >= 0) return [{ tipo: 'ponto', x: r.D.x, y: r.D.y, raio: st.r || 1.4, anel: 1, cor: '#c8b8ff', rotulo: () => st.rotuloFim || 'Pôr no escuro', usa: () => this.poe(M, id, st, s, r) }]; return r.O.map((o, i) => ({ tipo: 'ponto', x: o.m.x, y: o.m.y, raio: 1.1, anel: 1, cor: '#c8b8ff', altura: 1, rotulo: () => 'Pegar o ovo', usa: () => this.pega(M, st, s, r, i) })).filter((_, i) => !s.p[i]); },
  pega(M, st, s, r, i) { if (r.leva >= 0 || J.trava) return; r.leva = i; r.k = 1; r.ox = J.heroi.x; r.oy = J.heroi.y; r.vx = r.vy = 0; r.pt = J.t; toca('item', { forca: .5, tom: .8 }); J.objs.refaz(); J.ui.rastro(1); const p = st.papo?.[s.n]; if (p) { const [v, t] = amigo([p]); balao(v, t, 2.8); } else balao(J.heroi, 'Está morno. E respira.', 2); if (!s.v) { s.v = [1]; J.ui.aviso('Ande um pouco, pare um pouco. Virada brusca e luz acordam o ovo.', '#d8ccff'); } },
  async poe(M, id, st, s, r) { if (r.leva < 0 || r.ocup) return; r.ocup = 1; const i = r.leva, o = r.O[i]; r.leva = -1; tiraX(o.a); s.p[i] = 1; s.n++; semMed(r); toca('cura', { forca: .45, tom: .7 }); J.fx.onda(r.D.x, r.D.y - .3, '#c8b8ff', 1.8, .9); J.fx.sobe(r.D.x, r.D.y, '#c8b8ff', 10, .5); J.ui.rastro(1); J.jogo.salva(); if (st.uso) await M.cena(c => { c.foco(r.D.x, r.D.y - .5, 1.16); return st.uso(M, c, s.n - 1); }); if (!r.on) return; r.ocup = 0; if (s.n >= st.pts.length) return M.avanca(id); J.objs.refaz(); },
  quadro(M, id, st, s, r, z, dt) {
    const h = J.heroi; for (const f of r.F) { const w = .5 - .5 * Math.cos(J.t / f.d * 6.283); f.x = f.a.x + (f.b.x - f.a.x) * w; f.y = f.a.y + (f.b.y - f.a.y) * w; J.mundo.luz(f.x, f.y, 2, [1.1, .95, .6], .8); }
    if (r.leva < 0 || J.trava) return; const o = r.O[r.leva], a = o.a; poeX(a); a.x = h.x + .22 * h.a.vira; a.y = h.y + .03; a.alt = .42; a.boia = .015 + .03 * (1 - r.k); a.rot = 0; if (J.combate) return;
    const vx = (h.x - r.ox) / Math.max(dt, .004), vy = (h.y - r.oy) / Math.max(dt, .004) / YV, v = Math.hypot(vx, vy); r.ox = h.x; r.oy = h.y; if (v > 9) return; const ba = Math.hypot(vx - r.vx, vy - r.vy); r.vx = segue(r.vx, vx, 7, dt); r.vy = segue(r.vy, vy, 7, dt);
    const luz = r.F.find(f => distE(f, h) < 1.05), vira = ba > 3.6 && v > 1.2 && Math.hypot(r.vx, r.vy) > 1.4; r.k = lim(r.k + (luz ? -dt * .85 : v < .3 ? dt * .3 : v < 1.9 ? dt * .03 : -dt * .085) - (vira ? dt * 1.1 : 0), 0, 1);
    if (luz && J.t > (r.av || 0)) { r.av = J.t + 3; toca('ui_erro', { forca: .3 }); balao(h, 'A luz! Sai da luz!', 1.4); } else if (vira && J.t > (r.av || 0)) { r.av = J.t + 4; balao(h, 'Devagar na curva.', 1.4); } else if (r.k < .35 && J.t > (r.av || 0)) { r.av = J.t + 4; balao(h, escolhe(['Shhh. Vou parar um pouco.', 'Dorme, dorme. Eu também parei.']), 1.8); }
    med(r, { nome: luz ? 'Luz demais!' : r.k < .35 ? 'Pare um pouco' : 'Sono do ovo', k: r.k, cor: r.k < .35 ? '#ff8a6a' : '#c8b8ff' });
    if (r.k <= 0) { r.leva = -1; semMed(r); toca('sombra', { forca: .4, tom: 1.6 }); a.x = o.m.x; a.y = o.m.y; a.alt = 0; a.boia = .02; J.fx.fumo(h.x, h.y - .6, '#cfc8e0', { n: 4, tam: .5, dur: .7 }); J.fx.onda(o.m.x, o.m.y, '#c8b8ff', 1.4, .6); balao(h, 'Acordou! Rolou de volta para o ninho dele.', 2.4); J.objs.refaz(); J.ui.rastro(1); }
  },
  alvo(M, id, st, s, r) { if (J.mundo.atual?.id !== st.z || !r?.O) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; if (r.leva >= 0) return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; const q = r.O.map((o, i) => [distE(o.m, J.heroi), i]).filter(q => !s.p[q[1]]).sort((a, b) => a[0] - b[0])[0]; return q ? { z: st.z, x: st.pts[q[1]][0], y: st.pts[q[1]][1], semAnel: 1 } : null; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) { for (const f of r.F) L.push({ tipo: 11, x: f.x, y: f.y, w: 3, h: 3, cor: [1, .86, .5], k: .6, chao: 1 }, { tipo: 15, x: f.x, y: f.y, w: 2.1, h: 2.1, cor: [1, .8, .45], k: 1, chao: 1, alfa: .6 }, { tipo: 4, x: f.x, y: f.y - 1.6, w: 1.5, h: 3.4, cor: [1, .88, .55], k: .5, alfa: .35 }); },
};

// ---- a Mariposa-Mãe. A luz é que a deixa brava: enquanto houver lanterna acesa, quase nada a fere. Cada luz apagada abre uns segundos; no fim, Auren apaga a dele e ela pousa.
// { luzes: [[x, y]], bichos: tipo que nasce da luz derramada }
const PISO = [.8, .6, .4, .2, .02], JANELA = 6.5;
export function acalmaMae(M, id, st) {
  const s0 = J.S.miss[id], e0 = s0?.e; if (!s0) return; const naEtapa = () => J.S?.miss[id] === s0 && s0.e === e0, dela = () => J.mundo.atual?.id === st.z && !J.heroi?.fora && J.inimigos.find(q => q.missao === id && q.chefe && !q.morto);
  (async () => { while (naEtapa()) { await rel.espera(.2); const v = dela(); if (v) await lutaMae(M, id, st, v, () => naEtapa() && dela() === v); } })();      // saiu do ninho, caiu ou recarregou: a luta recomeça com as lanternas acesas
}
async function lutaMae(M, id, st, v, viva) {
  const z = J.mundo.atual, Lz = st.luzes.map(p => ({ p, m: ponto(z, ...p), apaga: z.acende(p[0], p[1] - 14, 1, 230, .95, [1.25, .95, .5]), on: 1 })), K = [1.08, 1, .72], tiraP = []; let n = 0, janela = 0, prox = 0, avisou = 0, pousou = 0, feito = 0;
  const solta = () => { for (const f of tiraP.splice(0)) f(); }, limpa = () => { if (feito) return; feito = 1; solta(); for (const l of Lz) if (l.on) { l.on = 0; l.apaga(); } J.mundo.filtro = J.tinta || [1, 1, 1]; }; M.aoSair.push(limpa);
  const abre = (l, eu) => { janela = J.t + JANELA; v.guarda = 0; v.tk++; v.ocupado = null; v.aviso(); v.imune = 0; poeEfeito(v, 'atordoar', JANELA - 1.5); poeEfeito(v, 'exposto', JANELA); toca('fumaca', { forca: .7 }); toca('cristal', { forca: .5, tom: .5 }); J.fx.fumo(l.x, l.y - .6, '#5a5a66', { n: 6, tam: .7, dur: 1 }); J.fx.onda(v.x, v.y, FRIO, 3, .9); v.a.bate = .7; if (!eu) balao(J.grupo.find(h => h.id === 'barbara' && !h.caido) || J.heroi, ['Ela abaixou! Agora!', 'Está funcionando. AGORA!', 'Mais escuro, mais calma!', 'Todas apagadas!'][n - 1] || 'Agora!', 2); };
  const apaga = l => { if (!l.on || !v || v.morto) return; l.on = 0; l.apaga(); n++; solta(); prox = J.t + JANELA + 5; abre(l.m); if (n % 2 === 0) for (const q of J.jogo.criaGrupo(z, { t: st.bichos || 'respingo', x: l.p[0], y: l.p[1], n: 2, nv: v.nv, desperto: 1 }, 'm:' + id, { missao: id, desperto: 1 }) || []) { q.servo = v; q.acorda?.(1); } };
  const oferece = () => { solta(); for (const l of Lz) if (l.on) tiraP.push(M.poePonto({ x: l.m.x, y: l.m.y, raio: 1.3, altura: 1.5, cor: '#ffb45a', rotulo: () => 'Apagar a lanterna', usa: () => apaga(l) })); J.podeUsar = 1; };
  const minha = () => { solta(); tiraP.push(M.poePonto({ x: J.heroi.x, y: J.heroi.y, raio: 1.2, anel: 0, altura: 1.9, cor: FRIO, rotulo: () => 'Apagar a sua lamparina', usa: () => { pousou = 1; solta(); } })); const q = M.extra[M.extra.length - 1]; Object.defineProperties(q, { x: { get: () => J.heroi.x + .5 * J.heroi.a.vira }, y: { get: () => J.heroi.y } }); J.objs.refaz(); J.podeUsar = 1; };
  v.a.bate = 1.25; v.cai = de => {
    if (v.morto) return; if (!pousou) { v.hp = Math.max(1, Math.round(v.st.hp * .02)); return; } v.morto = true; v.tk++; v.ocupado = null; v.ef = {}; v.guarda = 0; for (const q of J.inimigos) if (q !== v && !q.morto && (q.servo === v || q.missao === id)) q.cai(null); for (let i = J.proj.length - 1; i >= 0; i--) if (J.proj[i].de === v) J.proj.splice(i, 1);
    M._mae = z.p(v.x, v.y); toca('cura', { forca: .8, tom: .6 }); J.fx.onda(v.x, v.y, FRIO, 4, 1.4); v.a.bate = .5; rel.anima(1.5, k => { v.a.voa = v.d.voa * (1 - k); v.a.fecha = k; v.a.claro = 1 - .25 * k; }).then(() => { v.fim = 1; }); J.aoMorrer(v, de);
  };
  while (viva() && !feito) {
    await rel.espera(.1); if (!viva()) break;
    const lt = Lz.filter(l => l.on).length / Lz.length; J.mundo.filtro = v.acordado ? [.7 + .38 * lt, .74 + .26 * lt, 1.02 - .3 * lt] : K; if (J.trava || !v.acordado || J.chefe !== v) { prox = Math.max(prox, J.t + 1.5); continue; }
    if (pousou) { await M.cena(async c => { const h = J.heroi; c.foco((h.x + v.x) / 2, (h.y + v.y) / 2 - .6, 1.08); toca('fumaca', { forca: .5 }); J.fx.fumo(h.x, h.y - 1, '#6a6a7a', { n: 5, tam: .5, dur: .9 }); J.mundo.filtro = [.5, .56, .95]; await c.fala(st.sopro || [['narra', '', 'Auren sopra a própria lamparina.']]); }); v.cai(J.heroi); return limpa(); }
    const piso = PISO[n]; if (v.hp < v.st.hp * piso) v.hp = Math.round(v.st.hp * piso); if (J.t > janela && n < Lz.length) { v.guarda = .93; v.a.bate = 1.25; } else if (n >= Lz.length && J.t > janela) v.guarda = .35;
    if (n < Lz.length && J.t > prox && !tiraP.length) { oferece(); if (!avisou) { avisou = 1; J.ui.aviso('A luz a deixa brava. Chegue às lanternas e apague uma por uma.', '#ffe9a8'); } else balao(J.grupo.find(h => h.id === 'elfo' && !h.caido) || J.heroi, 'Outra lanterna, capitão. Rápido.', 2); }
    if (n < Lz.length && avisou && J.t - prox > 16 && J.t > (avisou > 1 ? avisou : 0)) { avisou = J.t + 14; J.ui.aviso('As pancadas não resolvem. Apague outra lanterna.', '#ffe9a8'); }
    if (n >= Lz.length && J.t > janela && v.hp <= v.st.hp * .3 && !tiraP.length) { minha(); J.ui.aviso('Só falta uma luz acesa: a sua.', '#cfd6ff'); }
  }
  limpa();
}
// a Mãe pousada, de asas fechadas, para as cenas
export const maePousada = (z, x, y, tam = 1.9) => { const f = new Figurante('mariposa_p', x, y, { id: 'mae', solto: 1, tam, vira: -1, nome: 'Mariposa-Mãe', cor: '#e8dcc0' }, z); return f; };
// a Mãe voando por cima da vila: de = [x, y], para = [x, y]; arco: sai do chão e volta para ele; some: entra em algum lugar no fim
export function voaMae(z, de, para, dur = 4, tam = 2.2, alt = 2.6, claro = 1, { arco, some } = {}) { const a = new Ator('mariposa', { tam, voa: 0 }); const p = z.m(...de), q = z.m(...para); a.zona = z; a.x = p.x; a.y = p.y; a.vira = q.x > p.x ? 1 : -1; a.sombraF = .6; a.alt = alt; a.ordem = 3; a.bate = .9; a.claro = claro; J.extras.push(a); return rel.anima(dur, k => { a.x = p.x + (q.x - p.x) * k; a.y = p.y + (q.y - p.y) * k; a.alt = arco ? alt * Math.sin(k * 3.1416) : alt + Math.sin(k * 7) * .25; if (some) a.alfa = lim((1 - k) * 4, 0, 1); a.quadro(J.dt || .016); if (Math.random() < .5) J.fx.par({ x: a.x + sorte(-1, 1) * tam / 2.2, y: a.y - a.alt + sorte(0, .8), vy: .35, tam: .035, c: [1, .84, .5], a: .7, dur: 1.4 }); }).then(() => tiraX(a)); }

// levar a Mãe pelo escuro: ela só avança depois que a poça de luz da frente é coberta. { pts: [[x, y, rótulo]], mae: [onde ela espera antes de cada poça, e no fim], uso }
const cobre = {
  cria(M, id, st, s, r, z) { r.P = st.pts.map(p => ponto(z, p[0], p[1])); r.k = r.P.map((_, i) => s.p[i] ? 0 : 1); const q = z.perto(...st.mae[s.n]); r.mae = maePousada(z, q.x, q.y); r.mae.a.fecha = .55; r.mae.a.vira = st.mae[Math.min(s.n + 1, st.mae.length - 1)][0] > q.x ? 1 : -1; r.fim = () => { if (r.mae && !r.mae.fora) r.mae.tira(); }; },
  pontos(M, id, st, s, r) { const m = r.P[s.n]; return m && !r.ocup ? [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.35, anel: 1, cor: OURO, rotulo: () => st.pts[s.n]?.[2] || 'Cobrir a luz', usa: () => this.tapa(M, id, st, s, r) }] : []; },
  async tapa(M, id, st, s, r) {
    if (r.ocup || J.trava) return; r.ocup = 1; const i = s.n, m = r.P[i]; toca('pagina'); toca('fumaca', { forca: .3, tom: 1.4 });
    await M.cena(async c => { c.foco(m.x, m.y - .7, 1.04); await rel.anima(.8, k => { r.k[i] = 1 - k; }); J.fx.fumo(m.x, m.y - .1, '#4a4a60', { n: 5, tam: .7, dur: .9 }); await this.pula(r, st.mae[i + 1]); await st.uso(M, c, i, s); });
    if (!r.on) return; s.p[i] = 1; s.n++; r.ocup = 0; J.ui.rastro(1); J.jogo.salva(); if (s.n >= r.P.length) return M.avanca(id); J.objs.refaz();
  },
  async pula(r, p) { const z = J.mundo.atual, f = r.mae, a = z.p(f.x, f.y), q = z.perto(...p), m = z.m(q.x, q.y); if (f.fora) return; f.a.alfa = 0; toca('turbilhao', { forca: .2, tom: .8 }); await voaMae(z, [a.x, a.y], [q.x, q.y], 1.8, 1.9, 1.5, 1, { arco: 1 }); if (f.fora) return; f.a.vira = m.x > f.x ? 1 : -1; f.x = m.x; f.y = m.y; f.a.x = m.x; f.a.y = m.y; f.a.alfa = 1; toca('folhas', { forca: .25, tom: .7 }); },
  quadro(M, id, st, s, r, z) { r.P.forEach((m, i) => { if (r.k[i] > .02) J.mundo.luz(m.x, m.y, 2.3, [1.1, .95, .6], .8 * r.k[i]); }); if (!J.trava && J.t > (r.prx ??= J.t + 9)) { r.prx = J.t + 14; toca('folhas', { forca: .2, tom: .6 }); balao(r.mae, 'Frrrr.', 1.4); } },
  alvo(M, id, st, s) { const p = st.pts[Math.min(s.n, st.pts.length - 1)]; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  chao(L, st, s, r) { r.P.forEach((m, i) => { const k = r.k[i]; if (k < .02) return; const w = 1 + .06 * Math.sin(J.t * 1.7 + i * 2); L.push({ tipo: 11, x: m.x, y: m.y, w: 3.3 * w, h: 3.3 * w, cor: [1, .86, .5], k: .65 * k, chao: 1 }, { tipo: 4, x: m.x, y: m.y - 1.6, w: 1.6, h: 3.4, cor: [1, .88, .55], k: .5, alfa: .35 * k }); }); },
};

export const ETAPAS11 = { vozes, brasa, abafa, berco, cobre };
