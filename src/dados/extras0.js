// Peças das missões extras: gente nova, dois inimigos e a etapa de cavar sem seta. Fica tudo aqui para os capítulos não dependerem disto.
import { J, toca } from '../ctx.js';
import { rel, escolhe, lim } from '../tempo.js';
import { distE, YV } from '../combate.js';
import { cor } from '../gl.js';
import { balao } from '../balao.js';
import { GENTE } from './gente.js';
import { INIMIGOS } from './inimigos.js';
import { LUGARES } from './lugares.js';

export const NOITE = .92, MANHA = .34, TARDE = .7, POENTE = .78;
export const S_ = () => J.S?.sinais || {};
// texto da etapa que muda com o que já foi feito nela
export const pista = (id, L) => S => L[Math.min(S.miss[id]?.n || 0, L.length - 1)];
// gente que comenta enquanto a etapa durar
export const comenta = (id, L, cada = 6) => (M, s) => { const e = s.e; (async () => { let i = 0; while (J.S?.miss[id]?.e === e && i < 40) { await rel.espera(cada + Math.random() * 3); if (J.S?.miss[id]?.e !== e) return; if (J.trava) continue; const [q, t] = L[i++ % L.length], v = J.figuras.find(p => p.id === q) || J.aliados.find(p => p.id === q) || J.npcs.find(p => p.id === q) || J.grupo.find(p => p.id === q); if (v) M.balao(v, t, 2.8); } })(); };
// laço com um herói cresce uma casa
export const laco = id => { const S = J.S; S.lacos ??= {}; if ((S.lacos[id] || 0) >= 5) return; S.lacos[id] = (S.lacos[id] || 0) + 1; for (const h of J.grupo) h.recalcula?.(); J.ui.aviso(`Laço com ${GENTE[id].nome}: +1% de vida, ataque e magia.`, '#ffd9a0'); };
export const enfeita = (z, L) => { LUGARES[z].decor = [...(LUGARES[z].decor || []), ...L]; };

Object.assign(GENTE, {
  x_sete: { arte: 'goblin', tam: .74, nome: 'Trinta e Sete', cor: '#8fd05a' },
  x_pedro: { npc: 'x_pedro', get nome() { return J.S?.sinais.pedro ? 'Pedro' : 'Quarenta'; }, arte: 'goblin', tam: 1.06, cor: '#8fd05a', luta: 1, forca: .8, hp: 1.6, som: 'golpe_martelo', espera: ['Espera Quarenta!'], grito: ['Desculpa, primo!', 'Um! Dois! …Outro!'] },
  x_bento: { npc: 'x_bento', arte: 'padeiro', tam: 1, nome: 'Seu Bento', cor: '#f0c070' },
  x_alda: { npc: 'x_alda', arte: 'alda', tam: .94, nome: 'Alda dos Sinos', cor: '#9fc4e8' },
  x_neve: { npc: 'x_neve', arte: 'yeti', tam: 1.3, nome: 'Dona Avalanche', cor: '#bfe8ff' },
  x_floco: { arte: 'yeti', tam: .62, nome: 'Floco', cor: '#e0f4ff' },
  x_geodo: { npc: 'x_geodo', arte: 'geodo', tam: .78, nome: 'Seixo', cor: '#c07cff' },
  x_pai: { arte: 'lenhador', tam: 1, nome: 'Seu Zeferino', cor: '#d8a878' },
  x_firmino: { arte: 'fantasma', anim: 'flutua', tam: 1.02, nome: 'Firmino', cor: '#d8c8a8' },
  x_morto1: { arte: 'fantasma', anim: 'flutua', tam: .82, nome: 'Dona Celeste', cor: '#ffd0c0' },
  x_morto2: { arte: 'fantasma', anim: 'flutua', tam: .72, nome: 'Os gêmeos do Fosso', cor: '#c0e8ff' },
  x_morto3: { arte: 'fantasma', anim: 'flutua', tam: .92, nome: 'Compadre Heitor', cor: '#d0ffc8' },
  x_violeta: { npc: 'x_violeta', arte: 'violeta', tam: .96, nome: 'Violeta', cor: '#ffc4e0' },
  x_errata: { arte: 'grimorio', anim: 'flutua', voa: .3, tam: 1.9, nome: 'A Errata', cor: '#ffb84a' },
  x_cogu: { arte: 'cogumelo', tam: .62, nome: 'Lume-chapéu', cor: '#8fd8ff' },
});

const a = (k, o) => ({ k, alc: 1, prep: .62, m: 1, r: .95, rec: .7, cd: 2.4, peso: 1, ...o });
Object.assign(INIMIGOS, {
  x_errata: { nome: 'A Errata', sub: 'O livro que não gostou do fim', chefe: 1, arte: 'grimorio', tam: 2.1, voa: .3, anim: 'flutua', cor: '#ffb84a', hp: 18000, atq: 112, def: 20, vel: 1.55, r: .6, xp: 900, ouro: [500, 620], fraco: ['fogo', 'espirito'], resiste: ['sombra'], elem: 'sombra', som: 'pagina',
    ataques: [a('bate', { prep: .62, m: 1.15, r: 1.7 }), a('tiro', { alc: 6.5, prep: .8, n: 5, m: .7, cd: 4.2, proj: 'tinta', ef: ['lento', 1.4] }), a('raizes', { alc: 6, prep: .95, m: 1.2, r: 5, n: 3, cd: 6, cor: '#ffb84a', proj: 'tinta' }), a('some', { alc: 7, prep: 1, m: 1.2, r: 1.6, cd: 9 }), a('chuva', { alc: 7, prep: 1, r: .85, n: 6, cd: 6.5, proj: 'fogo', fase: 2 }), a('onda', { alc: 3.6, prep: 1, m: 1.1, r: 2.9, cd: 8, fase: 3 })] },
  x_rimador: { nome: 'O Rimador', arte: 'cassiano', tam: 1.05, anim: 'flutua', cor: '#ffe0a0', hp: 420, atq: 25, def: 12, vel: 1.5, r: .35, xp: 60, ouro: [20, 40], elem: 'espirito', longe: 3.4, som: 'espirito',
    ataques: [a('tiro', { alc: 6, prep: .7, n: 3, m: .8, cd: 3, proj: 'roxo' }), a('bate', { prep: .5, r: 1.2 }), a('cura', { alc: 5, prep: 1, cd: 9 })] },
});

// ---- cavar sem seta: o jogador lê a pista, olha a pintura e escolhe onde cavar.
// { pts: [[x, y]], r, livre: em qualquer ordem, acha: [falas ou fn(M, c, i)], falso: [[x, y, raio, texto]], quem: quem comenta, diz: { quente, morno, frio },
//   quente: palpites enquanto anda, som: apito que acelera perto, rotulo, gesto, ajuda: erros até a seta, espera: segundos até a seta }
const noChao = (z, x, y) => { const q = z.perto(x, y); return z.m(q.x, q.y); };
const LONGE = { quente: ['Quente! Quase pisei em cima.', 'Está fervendo. É por aqui.', 'Aqui do lado!'], morno: ['Morno.', 'Hum. Não está longe.', 'Está esquentando.'], frio: ['Frio.', 'Aqui só tem chão.', 'Gelado. Leia a pista de novo.'] };
export const cava = {
  cria(M, id, st, s, r, z) { r.t0 = J.t; r.mal = 0; r.furo = []; r.f = {}; r.A = st.pts.map(p => noChao(z, p[0], p[1])); r.prx = 0; r.dd = null; },
  // o buraco que se procura agora: o próximo da lista ou, nas de ordem livre, o mais perto
  perto(st, s, r, h) { let m = null, md = 1e9; r.A.forEach((a, i) => { if (s.p.includes(i) || !st.livre && i !== s.n) return; const d = distE(a, h); if (d < md) { md = d; m = i; } }); return [m, md]; },
  pontos(M, id, st, s, r, z) {
    const T = this, h = () => J.heroi, outro = () => { const e = h(); for (const n of J.npcs) if (n.raio && distE(n, e) < n.raio) return 1; for (const o of J.objs.lista) if (o !== P && o.raio && !o.auto && distE(o, e) < o.raio) return 1; };
    const P = { tipo: 'ponto', semSinal: 1, get x() { return h().x + .01; }, get y() { return h().y; }, get raio() { if (!r.on || r.ocup) return 0; const d = T.perto(st, s, r, h())[1]; return d < (st.r || 1.25) || (J.S.marcada === id || d < 2.6) && !outro() ? 1.2 : 0; }, rotulo: () => st.rotulo || 'Cavar aqui', usa: () => T.cava(M, id, st, s, r, z) }; return [P];
  },
  async cava(M, id, st, s, r, z) {
    if (r.ocup || J.trava || J.combate) return; r.ocup = 1; const h = J.heroi, x = h.x, y = h.y; J.trava = 1;
    try { h.a.pose = h.a.tem('ga') ? 'ga' : 'mag'; h.ocupado = 'usa'; for (let i = 0; i < 2; i++) { toca(st.bate || 'impacto', { forca: .45, tom: .8 + i * .1 }); if (!st.semTerra) J.fx.poeira(x, y, 7); await rel.espera(.26); } } finally { h.a.pose = null; h.ocupado = null; J.trava = 0; }
    if (!r.on) return; if (!st.semTerra) { r.furo.push({ x, y }); if (r.furo.length > 8) r.furo.shift(); } const [i, d] = this.perto(st, s, r, { x, y });
    if (i !== null && d < (st.r || 1.25)) { const m = r.A[i]; s.p.push(i); s.n++; toca(st.somAcha || 'bau', { forca: .7 }); J.fx.coluna(m.x, m.y, st.cor || '#ffd76a', .9, 1.2); J.fx.onda(m.x, m.y, st.cor || '#ffd76a', 1.5, .6); await rel.espera(.4); if (!r.on) return; const L = st.acha?.[st.livre ? s.n - 1 : i]; if (L) await M.cena(async c => { c.foco(m.x, m.y - .4, 1.12); await (typeof L === 'function' ? L(M, c, i) : c.fala(L)); }); await st.uso?.(M, i, s, m); if (!r.on) return; r.ocup = 0; r.t0 = J.t; r.mal = 0; r.dd = null; r.A.length && J.ui.rastro(1); J.jogo.salva(); if (s.n >= st.pts.length) return M.avanca(id); J.objs.refaz(); return; }
    r.ocup = 0; r.mal++; toca('erro_golpe', { forca: .3 }); const p = z.p(x, y), k = (st.falso || []).findIndex(([a, b, q], j) => !r.f[j] && Math.hypot(a - p.x, b - p.y) < q); const D = { ...LONGE, ...st.diz }, v = (st.quem && (J.aliados.find(q => q.id === st.quem) || J.grupo.find(q => q.id === st.quem))) || h;
    if (k >= 0) { r.f[k] = 1; toca('item', { forca: .5 }); balao(v, st.falso[k][3], 3.2); } else balao(v, escolhe(d < 2.7 ? D.quente : d < 5.4 ? D.morno : D.frio), 2); J.ui.rastro(1);
  },
  quadro(M, id, st, s, r, z, dt) {
    if (J.trava || J.combate || r.ocup || J.S.marcada !== id) return; const h = J.heroi, [i, d] = this.perto(st, s, r, h); if (i === null) return;
    if (st.som && J.t > r.prx) { r.prx = J.t + lim(.32 + d * .17, .34, 2.6); if (d < 14) { const k = lim(1 - d / 14, 0, 1); toca('cristal', { forca: .12 + k * .75, tom: .55 + k * .95 }); J.fx.onda(h.x, h.y, st.cor || '#c79aff', .5 + k * 1.1, .5); } }
    if (st.quente && J.t > r.prx) { r.prx = J.t + 3.6; if (r.dd !== null && Math.abs(r.dd - d) > .5) { const v = J.aliados.find(q => q.id === st.quem) || h, D = { ...LONGE, ...st.diz }; balao(v, d < 1.6 ? escolhe(D.quente) : d < r.dd ? escolhe(D.sobe || ['Mais quente.', 'Isso. Por aí.']) : escolhe(D.desce || ['Mais frio.', 'Não, não. Volte.']), 1.9); } r.dd = d; }
  },
  chao(L, st, s, r) { for (const f of r.furo || []) L.push({ tipo: 19, x: f.x, y: f.y, w: .8, h: .55, cor: cor('#2a1c12'), k: .7, g: 2, chao: 1 }); for (const i of s.p) { const a = r.A?.[i]; if (a) L.push({ tipo: 19, x: a.x, y: a.y, w: 1.1, h: .75, cor: cor(st.semTerra ? '#1c2030' : '#1c120b'), k: .75, g: 2, chao: 1 }); } },
  alvo(M, id, st, s, r) {
    const z = J.mundo.atual; if (z?.id !== st.z || !r?.A) { const [x, y] = st.centro || LUGARES[st.z].volta; return { z: st.z, x, y, semAnel: 1 }; } if (r.mal < (st.ajuda ?? 6) && J.t - r.t0 < (st.espera ?? 130)) return null; const [i] = this.perto(st, s, r, J.heroi); return i === null ? null : { z: st.z, x: st.pts[i][0], y: st.pts[i][1], semAnel: 1 };
  },
  texto: (M, id, st, s) => st.pts.length > 1 ? ` (${s.n}/${st.pts.length})` : '',
};
