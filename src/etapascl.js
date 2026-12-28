// Etapas das missões de classe: cada uma usa o jeito de lutar daquela classe. aula e comando (campeão), entre (paladino), vigilia (clérigo), corrente (monge), queimada (mago), tiro (arqueiro), raiva (berserker), tocaia (assassino).
import { J, toca, vivos } from './ctx.js';
import { rel, sorte, lim, escolhe, segue } from './tempo.js';
import { distE, angE, area, poeEfeito, Marca, YV } from './combate.js';
import { ETAPAS, bando, some } from './etapas.js';
import { Figurante, Enfeite } from './aliado.js';
import { GENTE } from './dados/gente.js';
import { balao } from './balao.js';
import { cor } from './gl.js';
import { ent } from './entrada.js';

const OURO = '#ffd76a', C = { ouro: cor(OURO), roxo: cor('#a05aff'), verm: cor('#ff5a4a'), cinza: cor('#8a8a94'), fogo: cor('#ff9a4a'), luz: cor('#fff0b0'), verde: cor('#8fe07a') };
const ponto = (z, x, y) => { const q = z.perto(x, y); return z.m(q.x, q.y); };
const med = (r, o) => { r.med = 1; J.ui.medidor(o); };
const semMed = r => { if (r.med) { r.med = 0; J.ui.medidor(null); } };
const figura = (r, z, id, x, y, o = {}) => { const g = GENTE[id] || {}, f = new Figurante(g.arte || id, x, y, { ...g, id, ...o }, z); r.figs.push(f); return f; };
const fig = id => J.figuras.find(f => f.id === id) || J.npcs.find(n => n.id === id) || J.aliados.find(a => a.id === id);
const anel = (L, m, w, c, alfa = 1, k = 1) => L.push({ tipo: 15, x: m.x, y: m.y, w, h: w, cor: c, k, chao: 1, alfa });
const brilho = (L, m, w, c, k) => L.push({ tipo: 11, x: m.x, y: m.y, w, h: w, cor: c, k, chao: 1 });
const COMECA = '#ff9a5a';
// a prova é de Auren: se outro estiver na frente, ele assume (e vem sozinho se ficou de fora do grupo)
async function auren(M, r) { if (J.heroi.id === 'guerreiro') return; const i = J.grupo.findIndex(h => h.id === 'guerreiro' && !h.caido); if (i >= 0) return J.jogo.troca(i); await M.solo('guerreiro'); r.solou = 1; }
const calma = () => { for (const v of J.inimigos) if (!v.missao && !v.chefe && !v.morto) { v.fim = 1; if (v.grupo) J.S.limpos[v.grupo] = J.S.tempo + 60; } };
// tira os bichos do mato de perto da lição, antes de alguém acordar
export const sossego = (st, z = J.mundo.atual) => { if (!z?.l || st.z && z.id !== st.z) return; const x = st.x ?? st.alvo?.x ?? st.pts?.[0]?.[0] ?? st.rota?.[0]?.[0] ?? st.via?.[0]?.[0], y = st.y ?? st.alvo?.y ?? st.pts?.[0]?.[1] ?? st.rota?.[0]?.[1] ?? st.via?.[0]?.[1]; if (x === undefined) return; (z.l.inimigos || []).forEach((g, i) => { if (Math.hypot(g.x - x, (g.y - y) / .74) > 420) return; const ch = z.id + i; J.S.limpos[ch] = Math.max(J.S.limpos[ch] || 0, J.S.tempo + 420); J.inimigos = J.inimigos.filter(v => v.grupo !== ch || v.acordado); }); };
// as marcas de uma etapa somem com ela
const marcas = (r, extra) => { r.K = []; r.fim = () => { for (const m of r.K) m.tira(); extra?.(); if (r.solou) J.missoes.junta(); }; };
const comecar = (st, z, usa) => { const m = ponto(z, st.x, st.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.2, anel: 1, cor: COMECA, rotulo: () => st.rotulo || 'Começar', usa }]; };
const alvoSimples = (M, id, st) => ({ z: st.z, x: st.x, y: st.y, semAnel: 1 });
const passo = (M, id, s) => { s.n++; J.ui.rastro(1); J.jogo.salva(); };

// ---------------------------------------------------------------- campeão
const ORDEM = { a: 'Espada!', b: 'Para baixo!', c: 'Para cima!', l: 'Para o lado!', q: 'Esquiva!', h4: 'O salto do leão!' };
const COMO = { a: ['ataque', 'ataque'], b: ['deslize a espada para baixo', 'baixo, baixo e ataque'], c: ['deslize a espada para cima', 'cima, cima e ataque'], l: ['deslize a espada para o lado', 'lado, lado e ataque'], q: ['botão de esquiva', 'espaço'], h4: ['o poder da classe', 'tecla 4'] };
const como = k => COMO[k][ent.toque ? 0 : 1];
// qual foi o último movimento do herói? devolve o código uma vez só
function movimentoNovo(r, h) { if (h.tEsq !== r.tq) { const v = r.tq !== undefined; r.tq = h.tEsq; if (v && h.tEsq) return 'q'; } if (h.movN !== r.mv) { const v = r.mv !== undefined; r.mv = h.movN; if (v) return h.mov; } return null; }
const recarrega = h => { h.cdC = {}; h.cdK = 0; h.cdEsq = 0; };
// o mestre grita a sequência; Auren faz, os alunos copiam: { x, y, raio, quem, alunos, seqs: [[…]], fala: [[quem, texto]] por rodada, rotulo }
const aula = {
  cria(M, id, st, s, r) { marcas(r); },
  pontos(M, id, st, s, r, z) { return r.vai ? [] : comecar(st, z, () => this.roda(M, id, st, s, r, z)); },
  async roda(M, id, st, s, r, z) {
    if (r.vai) return; r.vai = 1; await auren(M, r); calma(); J.objs.refaz(); const c = ponto(z, st.x, st.y);
    for (; s.n < st.seqs.length;) {
      const S = st.seqs[s.n]; r.i = 0; r.erro = 0; r.pode = 0; recarrega(J.heroi); J.ui.nomeGrande('Lição', `${s.n + 1} de ${st.seqs.length}`); await rel.espera(1.2); if (!r.on) return;
      for (const k of S) { balao(fig(st.quem) || J.heroi, ORDEM[k], .85); toca('trompa', { forca: .25, tom: 1.2 }); await rel.espera(.75); if (!r.on) return; }
      r.mv = J.heroi.movN; r.tq = J.heroi.tEsq; r.pode = 1; r.t = 0; r.S = S; while (r.on && r.i < S.length && !r.erro) await rel.espera(.08); if (!r.on) return; r.pode = 0; semMed(r);
      if (r.erro) { toca('ui_erro', { forca: .5 }); J.fx.poeira(c.x, c.y, 8); balao(fig(st.alunos[s.n % st.alunos.length]) || J.heroi, escolhe(['Espera, era o outro pé?', 'Copiei errado também!', 'De novo? De novo.']), 2); await rel.espera(1.6); if (!r.on) return; continue; }
      toca('nivel', { forca: .5 }); J.fx.onda(c.x, c.y, OURO, 2, .6); const f = st.fala?.[s.n]; passo(M, id, s); if (f) balao(fig(f[0]) || J.heroi, f[1], 1.4 + f[1].length * .05); await rel.espera(2.2); if (!r.on) return;
    } M.avanca(id);
  },
  quadro(M, id, st, s, r, z, dt) {
    if (!r.pode || J.trava) return; const h = J.heroi, S = r.S, q = S[r.i], T = 7 * (J.dific < 1 ? 1.4 : 1); r.t += dt; if (q) med(r, { nome: ORDEM[q], txt: como(q), k: 1 - r.t / T, cor: r.t > T * .65 ? '#ff7a4a' : '#ffcf7a' }); const k = movimentoNovo(r, h);
    if (r.t > T) { r.erro = 1; return; } if (!k || !q) return;
    if (k === q) { r.i++; r.t = 0; st.alunos.forEach((a, i) => rel.espera(.18 + i * .12).then(() => { const f = r.on && fig(a); if (!f) return; f.a.estica?.(1.16, .9, .3); f.a.pose = q === 'a' && f.a.tem?.('ga') ? 'ga' : null; if (q === 'c' || q === 'h4' || q === 'q') f.salta?.(1); J.fx.corte?.(f.x + f.a.vira * .4, f.y - .5, f.a.vira > 0 ? 0 : 3.14, OURO, .7, { dur: .2 }); rel.espera(.3).then(() => { f.a.pose = null; }); })); toca('cristal', { forca: .4, tom: .8 + r.i * .1 }); }
    else if (k !== 'a' && k !== 'q') r.erro = 1;   /* um ataque ou uma esquiva a mais não estraga a lição */
  },
  chao(L, st, s, r) { const z = J.mundo.atual; if (r.vai) anel(L, r.c ??= z.m(st.x, st.y), (st.raio || 2.6) * 2, C.ouro, .5); },
  alvo: alvoSimples, texto: (M, id, st, s) => ` (${s.n}/${st.seqs.length})`,
};
// defesa em que o grito manda: quando a ordem aparece, fazer o golpe pedido põe os recrutas para bater juntos. Mesmos campos de `defende` + { quem, alunos, ordens: ['b', 'l', …] }
const comando = {
  __proto__: ETAPAS.defende,
  cria(M, id, st, s, r, z) { ETAPAS.defende.cria.call(this, M, id, st, s, r, z); const f0 = r.fim; r.fim = () => { f0?.(); if (r.solou) M.junta(); }; },
  async roda(M, id, st, s, r, z) { if (r.roda) return; await auren(M, r); return ETAPAS.defende.roda.call(this, M, id, st, s, r, z); },
  quadro(M, id, st, s, r, z, dt) {
    const h = J.heroi; if (!r.roda || J.trava) return; const L = r.V?.filter(v => !v.morto) || [], k = movimentoNovo(r, h); r.prx ??= J.t + 4;
    if (r.ord) { r.t -= dt; med(r, { nome: ORDEM[r.ord], txt: como(r.ord), k: r.t / r.tm, cor: '#ffcf7a' }); if (k === r.ord) { r.certas = (r.certas || 0) + 1; this.junto(st, h, L); r.ord = null; r.prx = J.t + 5.5; } else if (r.t <= 0 || !L.length) { r.ord = null; r.prx = J.t + 3.5; } }
    else { med(r, { nome: st.alvo.nome || r.v.nome, k: r.v.hp / r.v.st.hp, cor: '#7fd86a' }); if (L.length && J.t > r.prx) { r.io = (r.io ?? -1) + 1; r.ord = st.ordens[r.io % st.ordens.length]; h.cdC && (h.cdC[r.ord] = 0); r.t = r.tm = 5 * (J.dific < 1 ? 1.4 : 1); balao(fig(st.quem) || h, ORDEM[r.ord], 1.6); toca('trompa', { forca: .35, tom: 1.2 }); } }
  },
  junto(st, h, L) {
    J.ui.nomeGrande('Todos juntos!', ''); toca('rugido', { forca: .45, tom: 1.3 }); J.mundo.treme(.07); J.fx.onda(h.x, h.y, OURO, 4.5, .7);
    st.alunos.forEach((a, i) => { const f = J.aliados.find(q => q.id === a && !q.caido), v = L[i % L.length]; if (!f || !v) return; rel.espera(.1 + i * .12).then(() => { if (v.morto) return; J.fx.poeira(f.x, f.y, 6); const w = angE(v, f); f.poeXY(v.x + Math.cos(w) * .7, v.y + Math.sin(w) * .7 * YV); f.a.vira = v.x > f.x ? 1 : -1; J.fx.corte(v.x, v.y - .4, 0, OURO, 1.2, { dur: .25 }); area(h, v.x, v.y, 1.1, 1.9, { kb: .5, ef: ['atordoar', 1.2] }); toca('golpe_espada', { forca: .6 }); }); });
  },
};

// ---------------------------------------------------------------- paladino
// ficar na linha do tiro para proteger quem leva a luz: { quem, rota: [[x, y]…], de: [[x, y]…] (de onde vêm os tiros), cada, aviso, arte, nome, papo: [[passo, quem, texto]] }
const entre = {
  cria(M, id, st, s, r, z) { marcas(r); const p = st.rota[s.n] || st.rota[0]; r.f = figura(r, z, st.quem, p[0], p[1], { solto: 0 }); r.vela = 1; r.prx = J.t + 3; r.A = st.de.map(q => { const f = figura(r, z, st.arte || 'cl_vulto', q[0], q[1]); f.a.alfa = .0; return f; }); r.P = {}; },
  async roda(M, id, st, s, r) { r.vai = 1; await auren(M, r); calma(); J.objs.refaz(); },
  pontos(M, id, st, s, r) { return r.vai || !r.f ? [] : [{ tipo: 'ponto', x: r.f.x, y: r.f.y, raio: 1.2, anel: 1, cor: COMECA, rotulo: () => st.rotulo || 'Ir na frente da luz', usa: () => this.roda(M, id, st, s, r) }]; },
  quadro(M, id, st, s, r, z, dt) {
    const f = r.f, h = J.heroi; if (!f) return; J.mundo.luz(f.x, f.y - .7, 1.4 + 1.8 * r.vela, [1.15, .85, .45], .5 + .4 * r.vela); if (!r.vai || J.trava) { f.pausa = 1; return; } f.pausa = distE(f, h) > 4.4 || !!r.tiro && r.tiro.para || J.combate;
    if (!f.c && !r.anda) { const q = st.rota[s.n + 1]; if (!q) { if (!r.foi) { r.foi = 1; semMed(r); M.avanca(id); } return; } r.anda = 1; f.vai(q[0], q[1], st.vel || .85).then(() => { if (!r.on || r.volta) return; r.anda = 0; s.n++; J.ui.rastro(1); for (const [n, q2, t] of st.papo || []) if (n === s.n) balao(fig(q2) || J.grupo.find(g => g.id === q2) || h, t, 1.6 + t.length * .05); r.vela = Math.min(1, r.vela + .15); J.jogo.salva(); }); }
    if (r.vela < .999 || r.tiro) med(r, { nome: st.chama || 'Chama da vela', k: r.vela, cor: r.vela < .4 ? '#ff6a4a' : '#ffd76a' });
    if (!r.tiro && J.t > r.prx) { const V = r.A.filter(a => { const d = distE(a, f); return d > 2.2 && d < 8.5; }); if (!V.length) { r.prx = J.t + .6; return; } const n = r.vezes = (r.vezes || 0) + 1, a = escolhe(V); r.tiro = { a, t: 0, T: (st.aviso || 2) * (J.dific < 1 ? 1.35 : 1) * Math.max(.72, 1 - n * .025) }; rel.anima(.25, k => a.a.alfa = k); a.a.vira = f.x > a.x ? 1 : -1; toca('sombra', { forca: .35 }); if (n < 3) J.ui.aviso(n < 2 ? 'Fique na linha, entre o tiro e a luz.' : 'O escudo aguenta. A vela não.', '#ffe9a8'); }
    const T = r.tiro; if (!T) return; T.t += dt; const dx = f.x - T.a.x, dy = f.y - T.a.y, L2 = dx * dx + dy * dy || 1, k = lim(((h.x - T.a.x) * dx + (h.y - T.a.y) * dy) / L2, 0, 1), px = T.a.x + dx * k, py = T.a.y + dy * k; T.dentro = k > .12 && k < .97 && distE({ x: px, y: py }, h) < .62; T.k = k; T.px = px; T.py = py;
    if (T.t < T.T) return; r.tiro = null; r.prx = J.t + sorte(...(st.cada || [1.5, 2.6])); toca('flecha', { forca: .7 }); const at = T.a, fx = T.dentro ? h.x : f.x, fy = T.dentro ? h.y : f.y; rel.anima(.16, q => { J.fx.par({ x: at.x + (fx - at.x) * q, y: at.y + (fy - at.y) * q - .5, tam: .14, c: [.7, .4, 1], a: .9, dur: .3 }); });
    rel.espera(.17).then(() => { if (!r.on) return; rel.anima(.4, q => at.a.alfa = 1 - q); if (T.dentro) { r.bons = (r.bons || 0) + 1; h.a.lampeja?.('#fff0b0', .8, .2); toca('bloqueio', { forca: .9 }); J.fx.onda(h.x, h.y, '#fff0b0', 1.4, .35); J.fx.faiscas(h.x, h.y - .5, '#fff0b0', 18, 1.4); h.kx += Math.sign(fx - at.x) * 1.6; h.sup = Math.min(100, h.sup + 6); return; } r.vela -= st.dano || .34; toca('fumaca', { forca: .6 }); J.fx.fumo(f.x, f.y - .8, '#5a5a66', { n: 4, tam: .5, dur: .7 }); balao(f, escolhe(['A chama!', 'Quase!', 'Ainda está acesa.']), 1.3); if (r.vela <= .02) this.apagou(M, id, st, s, r, z); });
  },
  async apagou(M, id, st, s, r, z) { if (r.volta) return; r.volta = 1; r.vai = 0; J.ui.aviso('A vela apagou. A gente acende de novo e volta um pouco.', '#ffb07a'); await rel.espera(1.2); if (!r.on) return; const f = r.f; f.c = null; f.ok?.(); s.n = Math.max(0, s.n - 1); const q = st.rota[s.n]; await f.vai(q[0], q[1], 2.2); if (!r.on) return; r.vela = 1; r.anda = 0; r.volta = 0; r.tiro = null; r.vezes = Math.max(0, (r.vezes || 0) - 6); r.prx = J.t + 2.5; J.objs.refaz(); },
  chao(L, st, s, r) { const f = r.f, T = r.tiro; if (!f) return; brilho(L, f, 2.4, C.fogo, .35 * r.vela); if (!T) return; const k = T.t / T.T, c = T.dentro ? C.luz : C.roxo, dx = f.x - T.a.x, dy = f.y - T.a.y, n = Math.ceil(Math.hypot(dx, dy / YV) / .34); for (let i = 1; i < n; i++) L.push({ tipo: 19, x: T.a.x + dx * i / n, y: T.a.y + dy * i / n, w: .2 + .12 * k, h: .15 + .08 * k, cor: c, k: i / n < k ? 1 : .45, g: 2, chao: 1 }); if (T.dentro) anel(L, { x: T.px, y: T.py }, 1.2, C.luz, .9); },
  alvo: (M, id, st, s, r) => { const z = J.mundo.atual; if (r?.f && z?.id === st.z) { const p = z.p(r.f.x, r.f.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; } return { z: st.z, x: st.rota[0][0], y: st.rota[0][1], semAnel: 1 }; },
};

// ---------------------------------------------------------------- clérigo
// doentes com a vida caindo: a luz de Auren levanta a de quem ele escolher. { gente: [{ quem, x, y, nome, cai, k }], dur, piora: [[segundo, índice, texto]], vem: [[segundo, bando]], x, y, titulo }
const vigilia = {
  cria(M, id, st, s, r, z) {
    marcas(r); r.t = 0; r.v = {}; r.L = st.gente.map((g, i) => { const f = figura(r, z, g.quem, g.x, g.y, { solto: 1, vira: g.vira || 1, deitado: g.deitado, nome: g.nome }); const o = { g, f, k: g.k ?? .7, m: 0, i }; r.K.push(new Marca(z, f.x, f.y, { r: .42, escondido: 1, ao: (m, h, q) => { if (!r.vai) return; o.k = Math.min(1, o.k + .085 * Math.min(1.8, .6 + q)); if (J.t - o.m > .12) { o.m = J.t; J.fx.sobe(f.x, f.y, '#fff0b0', 5, .3); f.a.estica?.(1.05, .96, .2); } } })); return o; });
  },
  pontos(M, id, st, s, r, z) { return r.vai ? [] : comecar(st, z, () => this.roda(M, id, st, s, r)); },
  async roda(M, id, st, s, r) { if (r.vai) return; await auren(M, r); calma(); r.vai = 1; for (const m of r.K) m.escondido = false; J.objs.refaz(); J.ui.nomeGrande(st.titulo || 'Vigília', 'Mande luz para quem estiver pior'); toca('espirito', { forca: .5 }); },
  quadro(M, id, st, s, r, z, dt) {
    if (!r.vai || J.trava || r.foi) return; r.t += dt; const f0 = (st.f || 1) * (J.dific < 1 ? .72 : 1) * (J.combate ? .55 : 1), mv = movimentoNovo(r, J.heroi); if (/^h/.test(mv)) { for (const o of r.L) if (distE(o.f, J.heroi) < 3.6) { o.k = Math.min(1, o.k + .16); J.fx.sobe(o.f.x, o.f.y, '#fff0b0', 8, .4); } if (!r.dito) r.dito = 1; } if (!r.dito && r.t > 6) { r.dito = 1; J.ui.aviso('As habilidades cuidam de todos que estiverem perto.', '#ffe9a8'); } const pior = r.L.reduce((a, b) => b.k < a.k ? b : a);
    (st.piora || []).forEach(([t, i, tx], j) => { if (r.t > t && !r.v[j]) { r.v[j] = 1; const o = r.L[i]; o.pior = 6; if (tx) balao(o.f, tx, 1.6 + tx.length * .05); J.fx.fumo(o.f.x, o.f.y - .4, '#7a4a9a', { n: 3, tam: .5, dur: .7 }); } });
    (st.vem || []).forEach(([t, B], j) => { if (r.t > t && !r.v['b' + j]) { r.v['b' + j] = 1; bando(id, B); } });
    for (const o of r.L) { const v = (o.g.cai || .035) * (o.pior > 0 ? 2.1 : 1) * f0; if (o.pior > 0) o.pior -= dt; o.k = Math.max(0, o.k - v * dt); for (const h of vivos()) if (h.s?.cl === 'clerigo' && h.ocupado === 'supremo') o.k = Math.min(1, o.k + dt * .2); J.mundo.luz(o.f.x, o.f.y - .4, 1.2, o.k < .3 ? [1.1, .3, .4] : [1, .9, .6], .25 + .4 * o.k); }
    med(r, { nome: pior.k < .35 ? `${pior.g.nome} precisa de você` : st.medo || 'Até amanhecer', k: pior.k < .35 ? pior.k : r.t / st.dur, cor: pior.k < .35 ? '#ff6a5a' : '#ffe9a8' }); if (pior.k <= 0) { r.foi = 1; this.caiu(M, id, st, s, r, pior); return; }
    if (r.t >= st.dur && !J.inimigos.some(v => v.missao === id && !v.morto)) { r.foi = 1; semMed(r); s.v = r.L.map(o => Math.round(o.k * 100)); M.avanca(id); }
  },
  async caiu(M, id, st, s, r, o) { for (const v of J.inimigos) if (v.missao === id) some(v); balao(o.f, 'Está escurecendo…', 2); J.ui.aviso(`${o.g.nome} piorou demais. Respire e recomece a vigília.`, '#ffb07a'); toca('derrota', { forca: .4 }); await rel.espera(2.4); if (!r.on) return; for (const q of r.L) { q.k = Math.max(.55, q.g.k ?? .7); q.pior = 0; } r.t = 0; r.v = {}; r.foi = 0; r.vai = 0; for (const m of r.K) m.escondido = true; semMed(r); J.objs.refaz(); },
  chao(L, st, s, r) { for (const o of r.L || []) { const c = o.k < .3 ? C.verm : o.k < .6 ? C.fogo : C.verde; anel(L, o.f, 1.5, C.cinza, .35); if (r.vai) { anel(L, o.f, .25 + 1.25 * o.k, c, 1, 1.2); brilho(L, o.f, 1.8, c, o.k < .3 ? .4 + .3 * Math.sin(J.t * 8) : .25); } } },
  alvo: alvoSimples,
};

// ---------------------------------------------------------------- monge
// sinos (ou lanternas) que acendem dois de cada vez: não deixe a corrente cair, não toque o roxo. { x, y, pts, icone, metas: [8, 12], tempo: [2.6, 2.1], roxos: [0, 1], fala }
const corrente = {
  cria(M, id, st, s, r, z) { marcas(r); r.E = st.pts.map(p => { const e = new Enfeite({ icone: st.icone || 'lanterna', x: p[0], y: p[1], h: st.tam || .52, alt: st.alt ?? .5, brilha: .15, boia: .05 }, z); r.figs.push(e); return e; }); st.pts.forEach((p, i) => { const m = z.m(...p); r.K.push(new Marca(z, m.x, m.y, { r: .34, escondido: 1, i, ao: () => this.toque(M, id, st, s, r, i) })); }); r.on2 = new Set(); r.n = 0; },
  pontos(M, id, st, s, r, z) { return r.vai ? [] : comecar(st, z, () => this.roda(M, id, st, s, r)); },
  async roda(M, id, st, s, r) { if (r.vai) return; await auren(M, r); calma(); r.vai = 1; J.objs.refaz(); J.ui.nomeGrande(st.titulo || 'Corrente', `${s.n + 1} de ${st.metas.length}`); await rel.espera(1); if (r.on) this.abre(st, s, r); },
  abre(st, s, r) { r.n = 0; r.t = 0; r.on2.clear(); r.ruim = null; r.ult = -1; r.K.forEach(m => m.escondido = true); r.anda = 1; for (let i = 0; i < 2; i++) this.acende(st, s, r); },
  acende(st, s, r) { const h = J.heroi, L = r.K.filter(m => !r.on2.has(m.i) && m.i !== r.ult && m.i !== r.ruim).sort((a, b) => distE(a, h) - distE(b, h)), m = L[Math.min(L.length - 1, Math.random() * 3 | 0)]; if (!m) return; r.on2.add(m.i); m.escondido = false; if (st.roxos?.[s.n] && Math.random() < .5) { if (r.ruim !== null) r.K[r.ruim].escondido = true; const q = L.filter(k => k !== m)[0]; r.ruim = q ? q.i : null; if (q) { q.escondido = false; r.tr = J.t; } } },
  toque(M, id, st, s, r, i) {
    if (!r.anda || J.t - (r.ut || 0) < .07) return; r.ut = J.t; const m = r.K[i]; if (i === r.ruim) { if (J.t - r.tr < .45) return; return this.quebra(st, s, r, 'Esse não era para tocar.'); } if (!r.on2.has(i)) return; r.on2.delete(i); r.ult = i; m.escondido = true; r.n++; r.t = 0; toca('cristal', { forca: .6, tom: .7 + (r.n % 8) * .1 }); J.fx.onda(m.x, m.y, OURO, 1, .35); J.fx.faiscas(m.x, m.y - .6, OURO, 10, 1.1); r.E[i].a.estica?.(1.2, .8, .3); J.fx.numero([String(r.n)], m.x, m.y - 1.1, OURO, .9);
    if (r.n >= st.metas[s.n]) { r.anda = 0; r.K.forEach(k => k.escondido = true); semMed(r); toca('nivel', { forca: .6 }); const f = st.fala?.[s.n]; passo(M, id, s); if (f) balao(fig(f[0]) || J.grupo.find(h => h.id === f[0]) || J.heroi, f[1], 1.6 + f[1].length * .05); rel.espera(2).then(() => { if (!r.on) return; if (s.n >= st.metas.length) return M.avanca(id); r.vai = 0; this.roda(M, id, st, s, r); }); return; } this.acende(st, s, r);
  },
  quebra(st, s, r, t) { if (!r.anda) return; r.anda = 0; semMed(r); toca('ui_erro', { forca: .6 }); balao(J.heroi, t, 1.6); r.K.forEach(k => k.escondido = true); rel.espera(1.7).then(() => r.on && this.abre(st, s, r)); },
  quadro(M, id, st, s, r, z, dt) { if (!r.anda || J.trava) return; const T = (st.tempo[s.n] || 2.4) * (J.dific < 1 ? 1.4 : 1); if (r.n) r.t += dt; med(r, { nome: 'Corrente', txt: `${r.n}/${st.metas[s.n]}`, k: 1 - r.t / T, cor: r.t > T * .6 ? '#ff7a4a' : '#8ae0ff' }); for (const i of r.on2) J.mundo.luz(r.K[i].x, r.K[i].y - .6, 1.6, [1.2, .9, .4], .8); if (r.t > T) this.quebra(st, s, r, 'O som acabou. De novo.'); },
  chao(L, st, s, r) { for (const m of r.K || []) { const on = r.on2.has(m.i), ruim = r.ruim === m.i && r.anda; if (on && r.anda) { anel(L, m, 1.05, C.ouro, .8 + .2 * Math.sin(J.t * 7), 1.4); brilho(L, m, 1.7, C.ouro, .8); } else if (ruim) { anel(L, m, 1.05, C.roxo, .9, 1.6); brilho(L, m, 1.7, C.roxo, .8); } else anel(L, m, .8, C.cinza, .25); } },
  alvo: alvoSimples, texto: (M, id, st, s) => ` (${s.n}/${st.metas.length})`,
};

// ---------------------------------------------------------------- mago
// queimar o espinheiro sem queimar o que está no meio dele. Moita seca pega fogo; no ponto (anel dourado) um tiro apaga e ela vira cinza; se passar, o fogo pula para as vizinhas. { pts: [[x, y]], salva: [{ x, y, icone | quem, nome }], x, y }
const queimada = {
  cria(M, id, st, s, r, z) {
    marcas(r); r.L = st.pts.map((p, i) => { const m = z.m(...p), e = new Enfeite({ icone: 'semente', x: p[0], y: p[1], h: .02, brilha: 0 }, z), o = { i, x: m.x, y: m.y, est: s.v?.[i] ? 3 : 0, t: 0, moita: null }; r.figs.push(e); o.moita = figura(r, z, st.arte || 'cl_moita', p[0], p[1], { solto: 1, vira: i % 2 ? 1 : -1 }); if (o.est === 3) o.moita.a.alfa = 0; o.m = new Marca(z, m.x, m.y, { r: .4, escondido: 1, ao: () => this.toque(M, id, st, s, r, o) }); r.K.push(o.m); return o; });
    r.N = (st.salva || []).map(g => { const m = z.m(g.x, g.y); r.figs.push(g.quem ? figura(r, z, g.quem, g.x, g.y, { solto: 1 }) : new Enfeite({ icone: g.icone, x: g.x, y: g.y, h: g.h || .5, brilha: .2 }, z)); return { ...m, g, k: 0 }; });
  },
  pontos(M, id, st, s, r, z) { return r.vai ? [] : comecar(st, z, () => this.roda(M, id, st, s, r)); },
  async roda(M, id, st, s, r) { if (r.vai) return; await auren(M, r); calma(); r.vai = 1; for (const o of r.L) if (o.est === 0) o.m.escondido = false; J.objs.refaz(); J.ui.nomeGrande(st.titulo || 'Queimada', 'O anel dourado é a hora de apagar'); toca('fogo', { forca: .5 }); },
  fogo(o) { if (o.est !== 0) return; o.est = 1; o.t = 0; o.m.escondido = true; toca('fogo', { forca: .45, tom: 1.1 }); J.fx.coluna(o.x, o.y, '#ff9a4a', .5, .5); },
  toque(M, id, st, s, r, o) { if (!r.vai || J.t - (o.ut || 0) < .25) return; o.ut = J.t; if (o.est === 0) return this.fogo(o); if (o.est === 2) { this.cinza(M, id, st, s, r, o, 1); } },
  cinza(M, id, st, s, r, o, bem) { o.est = 3; o.m.escondido = true; o.moita.a.alfa = 0; (s.v ??= [])[o.i] = 1; toca(bem ? 'vapor' : 'fumaca', { forca: .4 }); J.fx.fumo(o.x, o.y - .3, '#8a8a8a', { n: 4, tam: .5, dur: .9 }); if (bem) { J.fx.onda(o.x, o.y, OURO, 1, .4); r.bons = (r.bons || 0) + 1; } J.ui.rastro(1); if (r.L.every(q => q.est === 3) && !r.foi) { r.foi = 1; semMed(r); toca('nivel', { forca: .6 }); rel.espera(1).then(() => r.on && M.avanca(id)); } },
  quadro(M, id, st, s, r, z, dt) {
    if (!r.vai || J.trava || r.foi) return; const lento = J.dific < 1 ? .75 : 1, al = st.pula || 1.25; let calor = 0; const hz = J.heroi; if (hz.ocupado === 'golpe') for (const o of r.L) if ((o.est === 0 || o.est === 2) && distE(o, hz) < .55) this.toque(M, id, st, s, r, o);   /* colado na moita, o tiro nasce depois dela */
    for (const o of r.L) { if (o.est !== 1 && o.est !== 2) continue; o.t += dt * lento; J.mundo.luz(o.x, o.y - .4, 2, [1.3, .65, .25], .8); if (Math.random() < dt * 14) J.fx.par({ x: o.x + sorte(-.3, .3), y: o.y - sorte(.1, .5), vy: -sorte(.5, 1.2), tam: sorte(.08, .18), c: [1, sorte(.4, .7), .2], a: .8, dur: .6 }); o.moita.a.claro = 1 - .5 * Math.min(1, o.t / 5); if (o.est === 1 && o.t > 1.1) { o.est = 2; o.m.escondido = false; }
      if (o.t > 3.6 && !o.pulou) { o.pulou = 1; for (const q of r.L) if (q.est === 0 && distE(o, q) < al) this.fogo(q); } if (o.t > 2.7) for (const n of r.N) if (distE(o, n) < al) { n.k += dt * .5 * lento; } if (o.t > 5.2) this.cinza(M, id, st, s, r, o); }
    for (const n of r.N) { calor = Math.max(calor, n.k); if (n.k > .02 && n.k < 1) n.k = Math.max(0, n.k - dt * .07); if (n.k >= 1) return this.queimou(M, id, st, s, r, n); } med(r, { nome: calor > .05 ? st.medo || 'Calor no ninho' : 'Espinheiro', k: calor > .05 ? calor : 1 - r.L.filter(o => o.est === 3).length / r.L.length, cor: calor > .5 ? '#ff5a3a' : calor > .05 ? '#ff9a4a' : '#8fc46a' });
  },
  async queimou(M, id, st, s, r, n) { r.vai = 0; toca('fumaca', { forca: .7 }); J.fx.fumo(n.x, n.y - .3, '#6a6a70', { n: 7, tam: .8, dur: 1.1 }); balao(J.heroi, st.perdeu || 'Perto demais. Apaga tudo, começa de novo.', 2.4); semMed(r); await rel.espera(2.2); if (!r.on) return; s.v = []; for (const o of r.L) { o.est = 0; o.t = 0; o.pulou = 0; o.moita.a.alfa = 1; o.moita.a.claro = 1; o.m.escondido = true; } for (const q of r.N) q.k = 0; J.objs.refaz(); J.ui.rastro(1); },
  chao(L, st, s, r) { for (const o of r.L || []) { if (o.est === 0) brilho(L, o, 1.5, [.62, .2, .95], .75); if (o.est === 3) L.push({ tipo: 19, x: o.x, y: o.y, w: .9, h: .6, cor: [.06, .05, .05], k: .6, g: 2, chao: 1 }); else if (o.est === 1) brilho(L, o, 1.5, C.fogo, .7); else if (o.est === 2) { anel(L, o, 1.15, o.t > 2.7 ? C.verm : C.ouro, 1, 1.5); brilho(L, o, 1.8, C.fogo, 1); } } for (const n of r.N || []) { anel(L, n, 1.2, n.k > .4 ? C.verm : C.verde, .8); if (n.k > .02) brilho(L, n, 1.6, C.verm, n.k); } },
  alvo: alvoSimples, texto: (M, id, st, s) => ` (${(s.v || []).filter(Boolean).length}/${st.pts.length})`,
};

// ---------------------------------------------------------------- arqueiro
// alvos que abrem e fecham, sempre da mesma roda no chão: a flecha certa é a que espera. { x, y, raio, rodadas: [{ L: [[x, y, fase, x2, y2]], abre, fecha, meta, tempo }], arte | icone, fala }
const tiro = {
  cria(M, id, st, s, r, z) { marcas(r); r.c = ponto(z, st.x, st.y); r.z = z; },
  pontos(M, id, st, s, r, z) { return r.vai ? [] : comecar(st, z, () => this.roda(M, id, st, s, r, z)); },
  async roda(M, id, st, s, r, z) { if (r.vai) return; await auren(M, r); calma(); r.vai = 1; J.objs.refaz(); const R = st.rodadas[s.n]; J.ui.nomeGrande(st.titulo || 'Alvos', `${s.n + 1} de ${st.rodadas.length}`); this.limpa(r); r.R = R; r.q = 0; r.t = 0; r.T = R.L.map(([x, y, f, x2, y2], i) => { const a = z.m(x, y), b = x2 === undefined ? a : z.m(x2, y2), e = st.arte ? figura(r, z, st.arte, x, y, { solto: 1 }) : new Enfeite({ icone: st.icone || 'maca', x, y, h: st.tam || .5, alt: .45, brilha: .5 }, z); if (!st.arte) r.figs.push(e); const o = { a, b, f: f || 0, e, i, x: a.x, y: a.y, foi: 0 }; o.m = new Marca(z, a.x, a.y, { r: .36, ao: () => this.toque(M, id, st, s, r, o, z) }); r.K.push(o.m); return o; }); await rel.espera(.9); if (r.on) r.anda = 1; },
  limpa(r) { for (const o of r.T || []) { o.m.tira(); o.e.tira?.(); const i = r.figs.indexOf(o.e); if (i >= 0) r.figs.splice(i, 1); } r.T = []; r.K.length = 0; },
  aberto: (r, o) => { const C2 = r.R.abre + r.R.fecha, t = (r.t + o.f * C2) % C2; return t > r.R.fecha; },
  toque(M, id, st, s, r, o) {
    if (!r.anda || o.foi || J.t - (o.ut || 0) < .3) return; o.ut = J.t; const h = J.heroi; if (distE(r.c, h) > (st.raio || 1.2) + .35) { balao(h, 'De dentro da roda.', 1.3); return; } if (!this.aberto(r, o)) { toca('bloqueio', { forca: .5 }); J.fx.numero(['Fechado'], o.x, o.y - 1, '#b0b0b8', .7); r.falhas = (r.falhas || 0) + 1; r.t2 = Math.max(0, (r.t2 || 0) - 3); return; }
    r.q++; toca('critico', { forca: .6 }); J.fx.onda(o.x, o.y, OURO, 1, .35); J.fx.faiscas(o.x, o.y - .6, OURO, 14, 1.2); o.foi = 1; o.m.escondido = true; const a = o.e.a; a.alfa = .15; J.ui.rastro(1);
    if (r.T.every(q => q.foi)) { r.anda = 0; semMed(r); toca('nivel', { forca: .6 }); const f = st.fala?.[s.n]; passo(M, id, s); if (f) balao(fig(f[0]) || J.grupo.find(g => g.id === f[0]) || h, f[1], 1.6 + f[1].length * .05); rel.espera(2).then(() => { if (!r.on) return; if (s.n >= st.rodadas.length) return M.avanca(id); r.vai = 0; this.roda(M, id, st, s, r, r.z); }); }
  },
  quadro(M, id, st, s, r, z, dt) {
    if (!r.anda || J.trava) return; r.t += dt; const T = r.R.tempo * (J.dific < 1 ? 1.4 : 1); r.t2 = r.t2 ?? T; r.t2 -= dt; for (const o of r.T) { const k = .5 - .5 * Math.cos(r.t * .8 + o.f * 6); o.x = o.a.x + (o.b.x - o.a.x) * k; o.y = o.a.y + (o.b.y - o.a.y) * k; o.m.x = o.x; o.m.y = o.y; o.e.a.x = o.x; o.e.a.y = o.y; if (o.e.x !== undefined) { o.e.x = o.x; o.e.y = o.y; } const ab = this.aberto(r, o); if (!o.foi) { o.e.a.claro = ab ? 1.25 : .5; if (ab) J.mundo.luz(o.x, o.y - .5, 1.5, [1.2, .95, .5], .8); } }
    med(r, { nome: distE(r.c, J.heroi) > (st.raio || 1.2) + .35 ? 'Volte para a roda' : 'Fôlego', txt: `${r.q}/${r.T.length}`, k: r.t2 / T, cor: r.t2 < T * .3 ? '#ff7a4a' : '#c8ff7a' }); if (r.t2 <= 0) { r.anda = 0; r.t2 = undefined; semMed(r); toca('ui_erro', { forca: .5 }); balao(J.heroi, 'Pressa. De novo, sem pressa.', 1.8); rel.espera(1.8).then(() => { if (!r.on) return; r.vai = 0; this.roda(M, id, st, s, r, z); }); }
  },
  chao(L, st, s, r) { if (r.c && r.vai) anel(L, r.c, (st.raio || 1.2) * 2, C.verde, .8); for (const o of r.T || []) if (!o.foi && r.anda) { const ab = this.aberto(r, o); anel(L, o, ab ? 1.1 : .8, ab ? C.ouro : C.cinza, ab ? 1 : .5, ab ? 1.5 : 1); } },
  alvo: alvoSimples, texto: (M, id, st, s) => ` (${s.n}/${st.rodadas.length})`,
};

// ---------------------------------------------------------------- berserker
// a raiva sobe com as fagulhas; o golpe só vale no dourado. { x, y, raio, fontes: [[x, y]], metas: [3, 3], ritmo: [1.1, .8], fala, som }
const raiva = {
  cria(M, id, st, s, r, z) { marcas(r); r.c = ponto(z, st.x, st.y); r.k = 0; r.F = []; r.K.push(new Marca(z, r.c.x, r.c.y, { r: .5, escondido: 1, ao: () => this.toque(M, id, st, s, r) })); r.O = st.fontes.map(p => z.m(...p)); },
  pontos(M, id, st, s, r) { return r.vai ? [] : [{ tipo: 'ponto', x: r.c.x, y: r.c.y + .5, raio: 1.4, anel: 1, cor: COMECA, rotulo: () => st.rotulo || 'Começar', usa: () => this.roda(M, id, st, s, r) }]; },
  async roda(M, id, st, s, r) { if (r.vai) return; await auren(M, r); calma(); r.vai = 1; r.b = 0; r.k = 0; r.F = []; r.prx = J.t + 1.4; r.K[0].escondido = false; J.objs.refaz(); J.ui.nomeGrande(st.titulo || 'Conta até dez', `${s.n + 1} de ${st.metas.length}`); if (!r.disse) { r.disse = 1; J.ui.aviso('Junte raiva com as fagulhas. Bata só no dourado.', '#ffcf7a'); } },
  toque(M, id, st, s, r) {
    if (!r.vai || r.fora || J.t - (r.ut || 0) < .5) return; r.ut = J.t; const h = J.heroi, c = r.c; if (r.k < .68) { toca('erro_golpe', { forca: .5 }); J.fx.numero(['Cedo'], c.x, c.y - 1.1, '#b0b0b8', .8); r.k = Math.max(0, r.k - .16); return; }
    r.b++; r.k = 0; r.F = []; r.prx = J.t + 1; toca('impacto_pesado', { forca: .9 }); J.mundo.treme(.09); J.fx.onda(c.x, c.y, '#ffb04a', 2.4, .5); J.fx.faiscas(c.x, c.y - .5, '#ffb04a', 34, 2); J.fx.numero([`${r.b}/${st.metas[s.n]}`], c.x, c.y - 1.2, OURO, 1.1); J.ui.rastro(1);
    if (r.b >= st.metas[s.n]) { r.vai = 0; r.K[0].escondido = true; semMed(r); toca('nivel', { forca: .6 }); const f = st.fala?.[s.n]; passo(M, id, s); if (f) balao(fig(f[0]) || J.grupo.find(g => g.id === f[0]) || h, f[1], 1.6 + f[1].length * .05); r.vai = 1; r.fora = 1; rel.espera(2.2).then(() => { if (!r.on) return; r.fora = 0; if (s.n >= st.metas.length) return M.avanca(id); r.vai = 0; this.roda(M, id, st, s, r); }); }
  },
  quadro(M, id, st, s, r, z, dt) {
    if (!r.vai || r.fora || J.trava) return; const h = J.heroi, longe = distE(r.c, h) > (st.raio || 3.4), q = J.dific < 1 ? 1.25 : 1; if (J.t > r.prx) { r.prx = J.t + (st.ritmo[s.n] || 1) * sorte(.8, 1.2) * q; if (!longe) { const o = escolhe(r.O); r.F.push({ x: o.x, y: o.y, t: 0 }); } }
    for (const f of r.F) { f.t += dt; const w = angE(f, h), v = (2 + s.n * .35) * dt / q; f.x += Math.cos(w) * v; f.y += Math.sin(w) * v * YV; J.fx.par({ x: f.x, y: f.y - .5, tam: .12, c: [1, .55, .2], a: .9, dur: .25 }); J.mundo.luz(f.x, f.y - .5, 1.1, [1.2, .6, .25], .6); if (distE(f, h) < .32 && !(h.invul > 0)) { f.fim = 1; r.k += .13; h.a.lampeja?.('#ff7a3a', .7, .15); toca('impacto', { forca: .35 }); } else if (f.t > 6) f.fim = 1; } r.F = r.F.filter(f => !f.fim); r.k = Math.max(0, r.k - dt * .022);
    const bom = r.k >= .68; med(r, { nome: longe ? 'Volte para perto' : bom ? r.k > .88 ? 'Agora, ou transborda!' : 'Agora!' : 'Raiva', k: r.k, cor: r.k > .88 ? '#ff4a3a' : bom ? '#ffd76a' : '#c85a4a' }); if (r.k >= 1) { r.k = 0; r.F = []; r.b = Math.max(0, r.b - 1); r.prx = J.t + 2; toca('rugido', { forca: .7 }); J.mundo.treme(.12); J.fx.onda(h.x, h.y, '#ff4a3a', 2.6, .6); poeEfeito(h, 'atordoar', 1.1); balao(h, escolhe(['Passou do ponto.', 'Não era isso que eu queria.', 'Respira. De novo.']), 1.8); J.ui.rastro(1); }
  },
  chao(L, st, s, r) { if (!r.c || !r.vai) return; const bom = r.k >= .68; anel(L, r.c, 1.5, bom ? C.ouro : C.verm, bom ? 1 : .4, bom ? 1.6 : 1); if (bom) brilho(L, r.c, 2.4, C.ouro, .8); for (const f of r.F) brilho(L, f, .8, C.fogo, .7); },
  alvo: alvoSimples, texto: (M, id, st, s, r) => ` (${s.n}/${st.metas.length})`,
};

// ---------------------------------------------------------------- assassino
// `furtivo` ao contrário: chegar por trás de cada guarda e resolver com um toque. Mesmos campos + { golpe: frase de quem dorme, premio }
const tocaia = {
  __proto__: ETAPAS.furtivo,
  async cria(M, id, st, s, r, z) {
    r.K = []; const L = st.guardas.filter((g, i) => !s.v?.[i]); st = { ...st, x: -9999, y: -9999, guardas: L }; await ETAPAS.furtivo.cria.call(this, M, id, st, s, r, z); const f0 = r.fim; r.fim = () => { for (const m of r.K) m.tira(); f0?.(); }; if (!r.on) { r.fim(); return; }
    r.G.forEach(f => { f.k = new Marca(z, f.x, f.y, { r: .3, ao: () => this.toque(M, id, st, s, r, f, z) }); r.K.push(f.k); });
  },
  toque(M, id, st, s, r, f, z) {
    if (f.dorme || J.trava || !r.on) return; const h = J.heroi, w = angE(f, h), d = Math.abs(Math.atan2(Math.sin(w - f.w), Math.cos(w - f.w))); if (f.on || d < 1.25 && !h.tem('furtivo')) { r.sus = Math.min(1, r.sus + .55); f.desconfia = 1; balao(f, 'Ei!', 1); toca('ui_erro', { forca: .4 }); return; }
    f.dorme = 1; f.k.escondido = true; const orig = J.missoes.etapa(id).guardas.indexOf(f.g); (s.v ??= [])[orig] = 1; s.n = s.v.filter(Boolean).length; r.G.splice(r.G.indexOf(f), 1); f.mv = 0; toca('golpe_adaga', { forca: .5 }); J.fx.fumo(f.x, f.y - .4, '#8a7aa0', { n: 5, tam: .6, dur: .9 }); balao(f, escolhe(st.dorme || ['Zzz…', 'Que sono…', 'Só cinco minutos…']), 1.8); rel.anima(.6, k => { f.a.rot = -1.35 * k; f.a.claro = 1 - .3 * k; }); J.ui.rastro(1); J.jogo.salva(); st.uso?.(M, s.n, f); if (!r.G.length) { semMed(r); rel.espera(1.2).then(() => r.on && M.avanca(id)); }
  },
  quadro(M, id, st, s, r, z, dt) { if (!r.pronto || !r.G.length) return; ETAPAS.furtivo.quadro.call(this, M, id, { ...st, x: -9999, y: -9999, pts: null, r: 0, toque: .34 }, s, r, z, dt); for (const f of r.G) if (f.k) { f.k.x = f.x; f.k.y = f.y; } },
  pontos: () => [],
  texto: (M, id, st, s) => ` (${(s.v || []).filter(Boolean).length}/${st.guardas.length})`,
  alvo(M, id, st, s, r) { const z = J.mundo.atual; if (z?.id === st.z && r?.G?.length) { const f = r.G.slice().sort((a, b) => distE(a, J.heroi) - distE(b, J.heroi))[0], p = z.p(f.x, f.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; } return { z: st.z, x: st.inicio?.[0] ?? st.guardas[0].rota[0][0], y: st.inicio?.[1] ?? st.guardas[0].rota[0][1], semAnel: 1 }; },
  chao(L, st, s, r) { ETAPAS.furtivo.chao.call(this, L, st, s, r); for (const f of r.G || []) if (!f.on) { const m = { x: f.x - Math.cos(f.w) * .55, y: f.y - Math.sin(f.w) * .55 * YV }; anel(L, m, .5, C.roxo, .8); } },
};

export const ETAPASCL = { aula, comando, entre, vigilia, corrente, queimada, tiro, raiva, tocaia };
for (const e of Object.values(ETAPASCL)) { const c = e.cria; e.cria = function (M, id, st, s, r, z) { sossego(st, z); return c.call(this, M, id, st, s, r, z); }; }
