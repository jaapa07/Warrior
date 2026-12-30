// Tipos de etapa que pedem mais do que falar, matar e juntar: seguir pegadas, escoltar, defender, correr, perseguir, acertar a ordem, repetir notas, carregar e entrar escondido.
import { disfarce } from './disfarce.js';
import { lampada } from './lampada.js';
import { etapaPossuidos } from './possuidos.js';
import { J, vivos, toca, pan, atras } from './ctx.js';
import { LUZES } from './luzes.js';
import { rel, E, dist, sorte, lim, escolhe, segue } from './tempo.js';
import { distE, angE, visao, move, fere, YV } from './combate.js';
import { Aliado, Enfeite, Figurante } from './aliado.js';
import { Ator } from './ator.js';
import { caminho, trilha, mede, em } from './caminho.js';
import { balao } from './balao.js';
import { cor } from './gl.js';
import { GENTE } from './dados/gente.js';
import { INIMIGOS } from './dados/inimigos.js';

const OURO = '#ffd76a';
export const viva = {};                     // estado da etapa em curso; não vai para o salvamento
export const abre = id => viva[id] || (viva[id] = { on: 1, figs: [] });
export function limpaEtapa(id) { const r = viva[id]; if (!r) return; delete viva[id]; r.on = 0; r.fim?.(); for (const f of r.figs.slice()) if (!f.fora) { f.tf = J.t; (J.ultFig ??= {})[f.id] = f; f.tira?.(); } if (r.med) J.ui.medidor(null); if (r.quem) { r.quem.carga = null; } }
export const limpaTudo = () => { for (const id in viva) limpaEtapa(id); };

// ---- ajudas
const ponto = (z, x, y) => { const q = z.perto(x, y); return z.m(q.x, q.y); };
const med = (r, o) => { r.med = 1; J.ui.medidor(o); };
export const aliado = id => J.aliados.find(a => a.id === id);
export const some = v => { if (v.morto) return; v.morto = true; v.tk++; v.ocupado = null; J.fx.fumo(v.x, v.y - .4, '#8a8478', { n: 3, tam: .7, dur: .8 }); rel.anima(.45, k => v.a.alfa = 1 - k).then(() => v.fim = 1); };
// inimigos que surgem já sabendo a que vieram: L = [[tipo, quantos, nível, x, y], …]
export function bando(id, L, px, py, o = {}) {
  const z = J.mundo.atual, V = []; for (const [t, n, nv, x, y, e] of L) for (const v of J.jogo.criaGrupo(z, { t, n, nv, x: x ?? px, y: y ?? py }, 'e:' + id, { missao: id, desperto: 1, elite: e?.elite, nome: e?.nome })) { v.a.alfa = 0; rel.anima(.5, k => v.a.alfa = k); if (o.corre) J.fx.poeira(v.x, v.y, 6); else J.fx.fumo(v.x, v.y - .4, v.cor || '#6a4a9a', { n: 3, tam: .7, dur: .7 }); v.surge = .6; v.persegue = 1; if (o.quer) v.quer = o.quer; rel.espera(.6).then(() => v.acorda(1)); V.push(v); }
  toca(o.som || 'sombra', { forca: .5 }); return V;
}
// pontos livres em volta do herói, longe o bastante para dar tempo de reagir
export function emVolta(r = 2.6) { const h = J.heroi, z = J.mundo.atual, w = Math.random() * 6.28; for (let i = 0; i < 12; i++) { const a = w + i * .52, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r * YV; if (z.livre(x, y) && visao(z, h.x, h.y, x, y)) return z.p(x, y); } return z.p(h.x, h.y); }
const pertoDe = (L, v) => { let m = null, md = 1e9; for (const p of L) { const d = distE(p, v); if (d < md) { md = d; m = p; } } return m; };

// chão que respira: qualquer etapa pode ter `bocas: { pts: [[x, y, raio, atraso]], ciclo, aviso, sopra, dano, nome }`. A montanha puxa o ar (o anel enche) e depois sopra fogo: queima quem estiver em cima, dos dois lados
export const respira = {
  cria(st, r, z) { r.B = st.bocas.pts.map(([x, y, q, a]) => ({ ...ponto(z, x, y), r: q || .85, a: a || 0, k: 0, est: 0 })); r.tb = 0; r.tq = 0; },
  quadro(st, r, dt) {
    if (J.trava) return; const o = st.bocas, C = o.ciclo || 5.4, av = o.aviso || 1.8, so = o.sopra || 1.1, h = J.heroi; r.tb += dt; r.tq += dt; const bate = r.tq > .3; if (bate) r.tq = 0; let perto = 99, kk = 0, sop = 0;
    for (const b of r.B) {
      const t = (r.tb + b.a * C) % C, e = t < C - av - so ? 0 : t < C - so ? 1 : 2, d = distE(b, h), v = b.est; b.est = e; b.k = e === 1 ? (t - C + av + so) / av : e ? 1 : Math.max(0, b.k - dt * 2.5); if (d < perto) { perto = d; kk = b.k; sop = e === 2; }
      if (e === 1 && v !== 1 && d < 4) toca('vapor', { forca: .16, tom: .5 }); if (e !== 2) continue; if (v !== 2) { if (d < 6) { toca('fogo', { forca: d < 2.5 ? .6 : .25, tom: .8 }); J.mundo.treme(d < 2.5 ? .035 : .012); } J.fx.onda(b.x, b.y, '#ff8a3a', b.r * 1.3, .5); }
      J.mundo.luz(b.x, b.y - .4, b.r * 3, [1.3, .6, .22], .9); if (!bate) continue; if (d < 7) { J.fx.coluna(b.x, b.y, '#ff8a3a', b.r * 1.1, .5); J.fx.faiscas(b.x, b.y - .2, '#ffb04a', 6, 1); }
      for (const v of [...vivos(), ...J.aliados]) { if (v.caido || v.fora || v.intocavel || v.invul > 0 || v.objeto || distE(b, v) > b.r) continue; const eu = v === h, min = v.st.hp * (eu ? .12 : .4), q = Math.round(v.st.hp * (o.dano || .07) * (eu ? 1 : .35) * (J.dific || 1)); if (v.hp - q < min) continue; v.hp -= q; J.fx.numero(q, v.x, v.y - v.a.alto, '#ff8a3a', eu ? .9 : .6); if (eu) { v.a.lampeja('#ff7a3a', .8, .14); toca('impacto', { forca: .5 }); } }
      for (const v of J.inimigos) if (!v.morto && !v.escondido && !v.chefe && distE(b, v) < b.r) fere(h, v, .9, { elem: 'fogo', kb: .2, som: 0 });
    }
    if (o.nome) { if (perto < 6.5) { r.med = 1; r.mb = 1; J.ui.medidor({ nome: sop ? 'A montanha sopra!' : o.nome, k: kk, cor: sop ? '#ff5a3a' : kk > .55 ? '#ff9a4a' : '#ffc66a' }); } else if (r.mb) { r.mb = 0; J.ui.medidor(null); } }
  },
  chao(L, r) { for (const b of r.B) { const w = b.r * 2, c = b.est === 2 ? [1.6, .7, .25] : [1.2, .42, .12]; L.push({ tipo: 19, x: b.x, y: b.y, w: w * .9, h: w * .68, cor: [.05, .015, .01], k: .55, g: 2, chao: 1 }, { tipo: 11, x: b.x, y: b.y, w: w * (.7 + b.k * .6), h: w * (.7 + b.k * .6), cor: c, k: .25 + b.k * 1.1, chao: 1 }, { tipo: 15, x: b.x, y: b.y, w: w * 1.08, h: w * 1.08, cor: c, k: 1, chao: 1, alfa: .35 + .65 * b.k }); } },
};

export const ETAPAS = {
  // acender o lampião de um canto do mundo (src/luzes.js): { z, ch: 'vale0' }
  luz: {
    quadro(M, id, st, s) { if (J.S.luzes[st.ch] && !J.trava && !s.indo) M.avanca(id); },
    alvo(M, id, st) { const q = LUZES[st.z].find(l => l.ch === st.ch); return { z: st.z, x: q.x, y: q.y + 14, r: 1 }; },
  },
  possuidos: etapaPossuidos((...a) => bando(...a)),
  // pegadas: vão aparecendo na frente do herói; com lamp: 1, só a lamparina mostra; a seta só ajuda depois de um tempo
  // { pts: [[x, y, texto ou falas], …], de: [x, y], cor, uso }
  rastro: {
    cria(M, id, st, s, r, z) { const P = [st.de || st.pts[0], ...st.pts]; r.tr = st.pts.map((p, i) => mede(z, trilha(z, [P[i], p]))); r.alvos = st.pts.map(p => ponto(z, p[0], p[1])); r.t0 = J.t; },
    async quadro(M, id, st, s, r) {
      if (st.lamp && lampada.tem()) { lampada.falta = J.combate ? 0 : 1; if (!lampada.on && !J.trava && !J.combate && J.t - (r.lem ?? r.t0) > 4) { r.lem = J.t + 16; J.ui.dica('lampada'); if (J.S.vistos.includes('lampada')) J.ui.aviso('Erga a lamparina para ver as pegadas.', '#ffe9a8'); } }
      const a = r.alvos[s.n], h = J.heroi; if (r.ocup || !a || J.trava || J.combate) return; if (distE(a, h) > (st.raio || .95)) return; r.ocup = 1; const t = st.pts[s.n][2]; J.fx.onda(a.x, a.y, st.brilho || OURO, .9, .5); toca('item', { forca: .6 });
      if (typeof t === 'string') { if (J.aliados[0] && st.quemAcha) balao(aliado(st.quemAcha) || h, t, 3.4); else J.ui.aviso(t); } else if (t) await M.cena(c => c.fala(t)); await st.uso?.(M, s.n, s, a); if (!r.on) return; s.n++; r.t0 = J.t; r.ocup = 0; J.ui.rastro(1); if (s.n >= st.pts.length) M.avanca(id);
    },
    alvo(M, id, st, s, r) { const p = st.pts[s.n]; if (!p) return null; if (J.mundo.atual?.id !== st.z || !r) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; return J.t - r.t0 < (st.espera ?? 14) ? null : { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
    texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
    chao(L, st, s, r) {
      const c = r.tr?.[s.n], h = J.heroi; if (!c) return; const lz = st.lamp && lampada.tem() ? lampada.k : 1, bri = st.lamp ? 1 + lz * 1.3 : 1; if (lz < .02) return; const C = cor(st.cor || '#241a3a'), passo = st.passo || .44; let i = 0; for (let d = .3; d < c.s - .2; d += passo, i++) { const m = em(c, d), q = Math.hypot(m.x - h.x, (m.y - h.y) / YV); if (q > 4.6) continue; const w = m.ang + 1.571, l = (i % 2 ? .1 : -.1) * (st.tam || 1); L.push({ tipo: 19, x: m.x + Math.cos(w) * l, y: m.y + Math.sin(w) * l * YV, w: .36 * (st.tam || 1), h: .23 * (st.tam || 1), rot: m.ang, cor: C, k: .8 * lz * lim(4.6 - q, 0, 1) * lim((J.t - r.t0) * 1.4 - d * .22, 0, 1), chao: 1 }); if (!(i % 4)) L.push({ tipo: 11, x: m.x, y: m.y, w: .9, h: .9, cor: cor(st.brilho || OURO), k: .2 * bri * lz * lim(4.6 - q, 0, 1) * lim((J.t - r.t0) * 1.4 - d * .22, 0, 1) * (.7 + .3 * Math.sin(J.t * 4 - d * 2)), chao: 1 }); }
      const a = r.alvos[s.n]; if (distE(a, h) < 3.4) L.push({ tipo: 15, x: a.x, y: a.y, w: 1.1, h: 1.1, cor: cor(st.brilho || OURO), k: 1, chao: 1, alfa: .55 + .25 * Math.sin(J.t * 3) });
    },
  },

  // levar alguém em segurança: { quem, x, y, r, embosca: [[quanto do caminho, inimigos, fala], …] }   quem precisa estar em `com`
  escolta: {
    cria(M, id, st, s, r) { r.k = 0; r.tot = 0; r.d = 99; },
    quadro(M, id, st, s, r, z) {
      const h = J.heroi, a = aliado(st.quem); if (!a || J.trava) return; if (J.t > (r.prx || 0)) { r.prx = J.t + .6; const p = z.p(h.x, h.y), c = caminho(z, p.x, p.y, st.x, st.y); r.d = c ? mede(z, c).s : 0; r.tot = Math.max(r.tot, r.d); r.k = 1 - r.d / (r.tot || 1); }
      if (J.combate) return; (st.embosca || []).forEach(([k, L, f], i) => { if (s.p[i] || r.k < k || J.combate) return; s.p[i] = 1; if (f) balao(a, f, 2.6); const p = emVolta(2.8); bando(id, L, p.x, p.y); });
      if (!J.combate && J.t > (r.prxFala || 0)) { const i = (st.papo || []).findIndex(([k], i) => !s.v?.[i] && r.k >= k); if (i >= 0) { const [, q, t] = st.papo[i]; (s.v ??= [])[i] = 1; const v = q === 'guerreiro' ? h : aliado(q) || J.grupo.find(g => g.id === q); if (v) { const d = 1.5 + t.length * .055; balao(v, t, d); r.prxFala = J.t + d * .9; } } }
      const m = ponto(z, st.x, st.y); if (st.ouve && (st.papo.some((_, i) => !s.v?.[i]) || J.t < (r.prxFala || 0))) return; if (distE(h, m) < (st.r || 1.3) && distE(a, m) < 2.2 && !a.caido) M.avanca(id);
    },
    alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, r: st.r }),
  },

  // segurar um lugar: { alvo: {quem ou arte, x, y, nome, hp}, x, y, ondas: [[{t, n, nv, x, y}]], titulo, rotulo, ja, antes: começo de cada onda, vencida: fim de cada onda (pode esperar), placar: texto no lugar do número de ondas }
  defende: {
    cria(M, id, st, s, r, z) { const g = { ...(GENTE[st.alvo.quem] || {}), objeto: 1, ...st.alvo }; r.v = new Aliado({ ...g, id: 'defesa', modo: 'fica', npc: null }, z); r.v.poe(g.x, g.y); r.v.a.alfa = g.invis ? 0 : 1; if (g.invis) r.v.a.sombraF = 0; J.aliados.push(r.v); r.fim = () => { const i = J.aliados.indexOf(r.v); if (i >= 0) J.aliados.splice(i, 1); }; if (st.ja && !r.roda) this.roda(M, id, st, s, r, z); },
    pontos(M, id, st, s, r, z) { if (r.roda || st.ja) return []; const m = ponto(z, st.x ?? st.alvo.x, st.y ?? st.alvo.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.2, anel: 1, cor: '#ff9a5a', rotulo: () => st.rotulo || 'Começar a defesa', usa: () => this.roda(M, id, st, s, r, z) }]; },
    async roda(M, id, st, s, r, z) {
      if (r.roda) return; r.roda = 1; J.objs.refaz(); await st.comeca?.(M, r); if (!r.on) return; toca('trompa'); const N = st.ondas.length; for (let i = s.n; i < N;) {
        J.ui.nomeGrande(st.titulo || 'Defenda', N > 1 ? `${i + 1} de ${N}` : ''); await rel.espera(1.5); if (!r.on) return; st.antes?.(M, i, r); let V = []; r.V = V; for (const g of st.ondas[i]) { if (g.depois) await rel.espera(g.depois); if (!r.on || r.v.caido) break; V.push(...bando(id, [[g.t, g.n || 1, g.nv, g.x, g.y, g]], g.x, g.y, { quer: g.livre ? null : r.v, corre: g.corre, som: g.som })); }
        while (r.on && !r.v.caido && V.some(v => !v.morto)) await rel.espera(.3); if (!r.on) return; if (r.v.caido) { for (const v of V) some(v); J.ui.aviso(st.perdeu || 'Não segurou. O grupo respira e tenta de novo.', '#ffb07a'); await rel.espera(2.2); if (!r.on) return; r.v.levanta(1); for (const h of vivos()) h.hp = Math.min(h.st.hp, h.hp + h.st.hp * .4); continue; }
        await st.vencida?.(M, i, r); if (!r.on) return; s.n = ++i; J.ui.rastro(1); toca('nivel', { forca: .5 }); r.v.hp = Math.min(r.v.st.hp, r.v.hp + r.v.st.hp * .35); for (const h of vivos()) h.hp = Math.min(h.st.hp, h.hp + h.st.hp * .25); J.jogo.salva();
      } M.avanca(id);
    },
    quadro(M, id, st, s, r) { if (r.roda) med(r, { nome: st.alvo.nome || r.v.nome, k: r.v.hp / r.v.st.hp, cor: '#7fd86a' }); },
    alvo: (M, id, st, s, r) => ({ z: st.z, x: st.x ?? st.alvo.x, y: st.y ?? st.alvo.y, semAnel: 1 }),
    texto: (M, id, st, s) => st.placar ? ` (${st.placar(s)})` : st.ondas.length > 1 ? ` (${s.n}/${st.ondas.length})` : '',
  },

  // contra o relógio: { tempo, pts: [[x, y, rótulo]], usa: 1, rotulo, inicio: [x, y], rotuloInicio, ordem: 1, uso }
  corre: {
    cria(M, id, st, s, r, z) { if (st.icone || st.icones) { r.I = st.pts.map((p, i) => { const m = ponto(z, p[0], p[1]); return J.objs.icone(st.icones?.[i] || st.icone, m, z, { h: st.tam || .42, cor: st.cor || OURO, brilha: .7, boia: .06, alt: .12 }); }); r.s = s; } r.max = r.resta = Math.round(st.tempo * 1.25) * (J.dific < 1 ? 1.35 : 1); r.vale = 0; s.n = 0; s.p = []; if (st.ja) r.espera = J.t + .8; },
    comeca(M, id, st, s, r) { for (const b of J.inimigos) if (!b.missao && !b.chefe) { b.fim = 1; if (b.grupo) J.S.limpos[b.grupo] = J.S.tempo + 60; }   /* os bichos da vizinhança não atrapalham a corrida; voltam um minuto depois */
      r.vale = 1; r.resta = r.max; toca('trompa', { forca: .6 }); st.comeca?.(M, r); J.objs.refaz(); J.ui.rastro(1); },
    pontos(M, id, st, s, r, z) {
      if (!r.vale) { if (st.ja) return []; const m = ponto(z, st.inicio[0], st.inicio[1]); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.1, anel: 1, cor: '#ff9a5a', rotulo: () => st.rotuloInicio || 'Começar', usa: () => this.comeca(M, id, st, s, r) }]; } if (!st.usa) return [];
      return st.pts.map((p, i) => ({ p, i })).filter(q => !s.p[q.i]).map(({ p, i }) => { const m = ponto(z, p[0], p[1]); return { tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1, anel: 1, cor: st.cor, rotulo: () => p[2] || st.rotulo || 'Usar', usa: () => this.pega(M, id, st, s, r, i, m) }; });
    },
    pega(M, id, st, s, r, i, m) { if (s.p[i] || !r.vale) return; s.p[i] = 1; s.n++; J.fx.onda(m.x, m.y, st.cor || OURO, 1.2, .5); toca(st.som || 'item'); st.uso?.(M, i, s, m); J.ui.rastro(1); if (st.usa) J.objs.refaz(); if (s.n >= st.pts.length) { r.vale = 0; M.avanca(id); } },
    quadro(M, id, st, s, r, z, dt) {
      if (r.espera && J.t > r.espera && !J.trava) { r.espera = 0; this.comeca(M, id, st, s, r); } if (!r.vale || J.trava) return; r.resta -= dt; med(r, { nome: st.nome || 'Tempo', k: r.resta / r.max, txt: Math.max(0, Math.ceil(r.resta)) + ' s', cor: r.resta < r.max * .3 ? '#ff6a4a' : '#ffc66a' });
      if (!st.usa) st.pts.forEach((p, i) => { if (s.p[i] || st.ordem && i !== s.n) return; const m = ponto(z, p[0], p[1]); if (distE(m, J.heroi) < (st.raio || 1)) this.pega(M, id, st, s, r, i, m); });
      if (r.resta <= 0) { r.vale = 0; r.max *= 1.22; s.n = 0; s.p = []; J.ui.medidor(null); J.ui.aviso(st.perdeu || 'O tempo acabou. Mais uma vez.', '#ffb07a'); toca('ui_erro'); st.falhou?.(M, r); J.objs.refaz(); J.ui.rastro(); if (st.ja) r.espera = J.t + 3; }
    },
    atores: (r, st) => r.I && (r.vale || st.ja) ? r.I.filter((_, i) => !r.s.p[i]) : [],
    alvo(M, id, st, s, r) { if (r && !r.vale && !st.ja) return { z: st.z, x: st.inicio[0], y: st.inicio[1], semAnel: 1 }; const L = st.pts.filter((p, i) => !s.p[i]), z = J.mundo.atual; if (!L.length) return null; const p = st.ordem || z?.id !== st.z ? L[0] : L.map(q => [dist(z.m(q[0], q[1]), J.heroi), q]).sort((a, b) => a[0] - b[0])[0][1]; return { z: st.z, x: p[0], y: p[1], semAnel: !!st.usa, r: st.raio || 1 }; },
    texto: (M, id, st, s) => st.pts.length > 1 ? ` (${s.n}/${st.pts.length})` : '',
  },

  // alguém foge: { quem, via: [[x, y], …], min: parte do caminho antes de dar para pegar, larga: cor da sujeira que atrasa, grito, pega }
  persegue: {
    cria(M, id, st, s, r, z) { const g = GENTE[st.quem] || {}; r.c = mede(z, trilha(z, st.via)); r.f = new Figurante(g.arte || st.quem, st.via[0][0], st.via[0][1], { ...g, ...st.jeito, solto: 1 }, z); r.figs.push(r.f); if (st.chapeu) { r.ch = new Enfeite({ icone: st.chapeu, x: st.via[0][0], y: st.via[0][1], h: .42, brilha: .25, boia: 0 }, z); r.figs.push(r.ch); } r.d = 0; r.corre = 0; r.min = st.min ?? .55; r.poca = []; r.prx = 0; },
    quadro(M, id, st, s, r, z, dt) {
      const f = r.f, h = J.heroi, d = distE(f, h); if (r.ch) { const q = r.ch.a; q.x = f.x; q.y = f.y + .01; q.alt = f.a.alt + f.a.alto * .74; } if (r.pegou || J.trava) return; if (!r.corre) { f.olha(h.x); if (d < (st.raio || 3) && !J.combate) { r.corre = 1; balao(f, st.grito || 'Não fui eu!', 2.4); f.salta(); toca('fumaca', { forca: .4 }); r.foge = J.t + .45; } return; } if (J.t < r.foge) return;
      const vh = h.velAtual(), k = r.d / r.c.s; let v = vh * (d < 1.7 ? 1.08 : d < 3 ? .97 : d < 5 ? .8 : .42); if (k < r.min && d < 1 && J.t > (r.salto || 0)) { r.salto = J.t + 2; r.pique = J.t + .8; balao(f, escolhe(st.escapa || ['Quase!', 'Sai, sai, sai!', 'Mão boba!']), 1.6); f.salta(); } if (J.t < (r.pique || 0)) v = vh * 1.75; if (k >= r.min) v *= .86; r.d = Math.min(r.c.s, r.d + v * dt); const m = em(r.c, r.d); if (Math.abs(m.x - f.x) > .002) f.a.vira = m.x > f.x ? 1 : -1; f.x = m.x; f.y = m.y; f.mv = v; if (Math.random() < dt * 9) J.fx.poeira(f.x, f.y, 1, z.l.poeira);
      if (st.larga && J.t > r.prx && d < 5.5 && k < .96) { r.prx = J.t + sorte(1.7, 2.8); r.poca.push({ x: f.x, y: f.y, t: J.t }); toca('erro_golpe', { forca: .3 }); J.fx.faiscas(f.x, f.y - .1, st.larga, 7, .7, { ad: 0 }); } for (const p of r.poca) if (!p.foi && J.t - p.t > .3 && distE(p, h) < .42 && !h.invul) { p.foi = 1; h.ef.lento = { t: 1, v: 0, ac: 0 }; J.fx.faiscas(p.x, p.y - .1, st.larga, 10, .8, { ad: 0 }); toca('erro_golpe'); } r.poca = r.poca.filter(p => !p.foi && J.t - p.t < 9);
      med(r, { nome: st.nome || 'Fugitivo', k: lim(1 - (d - .6) / 7, .02, 1), cor: d < 2 ? '#ffc66a' : '#8fb0d8' }); if (r.d >= r.c.s && d < 1.3 || k >= r.min && d < .85) this.pega(M, id, st, s, r);
    },
    async pega(M, id, st, s, r) { r.pegou = 1; J.ui.medidor(null); r.med = 0; const f = r.f; f.mv = 0; toca('impacto', { forca: .6 }); J.fx.poeira(f.x, f.y, 10); f.a.estica?.(1.2, .8, .3); if (st.pega) await M.cena(async c => { c.foco((f.x + J.heroi.x) / 2, f.y - .4, 1.15); f.olha(J.heroi.x); if (typeof st.pega === 'function') await st.pega(M, c, f); else await c.fala(st.pega); }); if (r.on) M.avanca(id); },
    alvo(M, id, st, s, r) { if (!r?.f || J.mundo.atual?.id !== st.z) return { z: st.z, x: st.via[0][0], y: st.via[0][1], semAnel: 1 }; const p = r.f.zona.p(r.f.x, r.f.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
    chao(L, st, s, r) { const C = cor(st.larga || '#7a5a3a'); for (const p of r.poca || []) L.push({ tipo: 19, x: p.x, y: p.y, w: .8, h: .62, cor: C, k: .85 * lim((9 - J.t + p.t), 0, 1), g: 2, chao: 1 }); },
  },

  // tocar na ordem certa: { pts: [[x, y, rótulo]], certo: [índices], som, cor, errou, erro }
  // o nome de quem joga caiu pelo chão, letra por letra: { nome, pts: [[x, y]] na ordem das letras, comeca: cena, bandos: [[t, n, nv, x, y]], acaba: (M, r) => fim }
  letras: {
    escrito: (st, s) => [...st.nome].map((l, i) => s.p[i] ? l : '?').join(''),
    cria(M, id, st, s, r, z) { r.L = st.pts.map(([x, y], i) => ({ i, l: st.nome[i].toUpperCase(), ...ponto(z, x, y) })); r.fim = () => { J.semNome = null; J.ui.grupo(); }; J.semNome = this.escrito(st, s); J.ui.grupo(); st.antes?.(M, r); if (!s.v) { r.ocup = 1; M.cena(c => st.comeca(M, c)).then(() => { if (!r.on) return; s.v = 1; r.ocup = 0; bando(id, st.bandos); J.ui.rastro(1); }); } else if (s.n < r.L.length) bando(id, st.bandos); },
    quadro(M, id, st, s, r, z) {
      if (r.ocup || J.trava) return; const h = J.heroi; if (h.caido) return;
      for (const q of r.L) if (!s.p[q.i]) { const d = distE(q, h); J.fx.rotulo(q.l, q.x, q.y - .42 - .06 * Math.sin(J.t * 3 + q.i), OURO, 2.1 + .15 * Math.sin(J.t * 4 + q.i)); if (Math.random() < .08) J.fx.sobe(q.x, q.y, OURO, 1, .3); if (d > .8) continue;
        s.p[q.i] = 1; s.n++; J.semNome = this.escrito(st, s); J.ui.grupo(); J.ui.rastro(1); toca('cristal', { tom: .8 + s.n * .1, forca: .8 }); J.fx.coluna(q.x, q.y, OURO, .7, .8); J.fx.faiscas(q.x, q.y - .4, OURO, 14, 1, { tp: 5 }); st.pega?.(M, s.n); }
      if (s.n >= r.L.length) { r.ocup = 1; J.semNome = null; J.ui.grupo(); st.acaba(M, r, id).then(() => { if (r.on) M.avanca(id); }); }
    },
    chao(L, st, s, r) { for (const q of r.L || []) if (!s.p[q.i] && !r.ocup) L.push({ tipo: 15, x: q.x, y: q.y, w: 1, h: 1, cor: cor(OURO), k: 1, chao: 1, alfa: .7 }); },
    alvo(M, id, st, s, r) { const z = J.mundo.atual; if (z?.id !== st.z || !r?.L) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; const q = r.L.filter(l => !s.p[l.i]).sort((a, b) => dist(a, J.heroi) - dist(b, J.heroi))[0]; return q ? { z: st.z, ...z.p(q.x, q.y), semAnel: 1 } : null; },
    texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  },
  ordem: {
    cria(M, id, st, s, r) { r.erros = 0; },
    pontos(M, id, st, s, r, z) { return st.pts.map((p, i) => ({ p, i })).filter(q => !s.p.includes(q.i)).map(({ p, i }) => { const m = ponto(z, p[0], p[1]); return { tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1, anel: 1, cor: st.cor, semSinal: 1, rotulo: () => p[2] || st.rotulo || 'Tocar', usa: () => this.toca(M, id, st, s, r, i, z.m(p[0], p[1])) }; }); },
    toca(M, id, st, s, r, i, m) {
      if (r.ocup) return; const ok = st.certo[s.n] === i, c = st.cor || OURO; J.fx.onda(m.x, m.y, ok ? c : '#ff5a4a', 1.3, .5); if (ok) { s.p.push(i); s.n++; J.fx.coluna(m.x, m.y, c, .8, 1); toca(st.som || 'cristal', { tom: 1 + s.n * .12 }); st.uso?.(M, i, s, m); } else { s.n = 0; s.p = []; r.erros++; toca('ui_erro'); J.mundo.treme(.05); J.ui.aviso(typeof st.errou === 'function' ? st.errou(i, r.erros) : st.errou || 'Não era essa. Tudo se apaga.', '#ffb07a'); st.erro?.(M, i, r.erros); }
      J.objs.refaz(); J.ui.rastro(1); if (s.n >= st.certo.length) M.avanca(id);
    },
    alvo(M, id, st, s, r) { const z = J.mundo.atual, L = st.pts, cx = st.x ?? L.reduce((a, p) => a + p[0], 0) / L.length, cy = st.y ?? L.reduce((a, p) => a + p[1], 0) / L.length; if (z?.id !== st.z || !r) return { z: st.z, x: cx, y: cy, semAnel: 1 }; if (r.erros >= (st.ajuda || 3)) { const p = L[st.certo[s.n]]; return p && { z: st.z, x: p[0], y: p[1], semAnel: 1 }; } return dist(z.m(cx, cy), J.heroi) > 7 ? { z: st.z, x: cx, y: cy, semAnel: 1 } : null; },
    texto: (M, id, st, s) => ` (${s.n}/${st.certo.length})`,
    chao(L, st, s, r, z) { for (const i of s.p) { const m = z.m(st.pts[i][0], st.pts[i][1]); L.push({ tipo: 3, x: m.x, y: m.y, w: 1.7, h: 1.7, cor: cor(st.cor || OURO), k: .7, g: J.t * .3, chao: 1, m: J.fx.runas }); } },
  },

  // repetir a melodia pisando nas pedras: { x, y, pts: [[x, y]], seq: [[0, 2, 1], …], cores }
  notas: {
    cria(M, id, st, s, r, z) { r.P = st.pts.map(p => ({ ...z.m(p[0], p[1]), b: 0 })); r.fase = 'longe'; r.k = 0; r.em = -1; },
    som(r, i, f = 1) { r.P[i].b = 1; toca('cristal', { tom: [.75, .89, 1, 1.12, 1.33][i] || 1, forca: .8 * f }); const p = r.P[i]; J.fx.onda(p.x, p.y, r.cores[i], .8, .45); },
    async mostra(M, id, st, s, r) { r.fase = 'mostra'; await rel.espera(.6); for (const i of st.seq[s.n]) { if (!r.on || r.fase !== 'mostra') return; this.som(r, i); await rel.espera(st.ritmo || .62); } if (!r.on || r.fase !== 'mostra') return; r.fase = 'vez'; r.k = 0; r.em = r.P.findIndex(p => distE(p, J.heroi) < .55); },
    quadro(M, id, st, s, r, z, dt) {
      r.cores ??= st.cores || ['#7fe0ff', '#ffd76a', '#ff9ac0', '#9dff8a', '#c79aff']; for (const p of r.P) p.b = segue(p.b, 0, 3.2, dt); if (J.trava || J.combate) return; const c = z.m(st.x, st.y), h = J.heroi; if (distE(c, h) > (st.raio || 3.4)) { r.fase = 'longe'; return; } if (r.fase === 'longe') return void this.mostra(M, id, st, s, r); if (r.fase !== 'vez') return;
      const i = r.P.findIndex(p => distE(p, h) < .5); if (i === r.em) { r.q = -1; return; } if (i < 0) { r.em = r.q = -1; return; } if (r.q !== i) { r.q = i; r.qt = J.t; return; } if (J.t - r.qt < .15) return;   /* passar raspando não conta */ r.em = i; const L = st.seq[s.n]; this.som(r, i); if (L[r.k] === i) { if (++r.k >= L.length) { s.n++; r.fase = 'fim'; J.ui.rastro(1); toca('nivel', { forca: .5 }); for (const p of r.P) J.fx.coluna(p.x, p.y, '#fff0c0', .5, .8); if (s.n >= st.seq.length) M.avanca(id); else rel.espera(1).then(() => r.on && this.mostra(M, id, st, s, r)); } }
      else { r.fase = 'erro'; r.erros = (r.erros || 0) + 1; toca('ui_erro'); J.mundo.treme(.04); balao(h, escolhe(['Não era essa.', 'De novo.', 'Quase.']), 1.4); st.erro?.(M, r.erros); rel.espera(1).then(() => r.on && this.mostra(M, id, st, s, r)); }
    },
    alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, semAnel: 1 }), texto: (M, id, st, s) => ` (${s.n}/${st.seq.length})`,
    chao(L, st, s, r) { (r.P || []).forEach((p, i) => { const c = cor(r.cores?.[i] || '#7fe0ff'); L.push({ tipo: 19, x: p.x, y: p.y, w: 1.22, h: .9, cor: [.03, .05, .1], k: .62, g: 2, chao: 1 }, { tipo: 11, x: p.x, y: p.y, w: 1.25 + p.b * .9, h: 1.25 + p.b * .9, cor: c, k: .3 + p.b * 1.1, chao: 1 }, { tipo: 3, x: p.x, y: p.y, w: 1.08, h: 1.08, cor: c, k: .8 + p.b * .9, g: J.t * .2 + i, chao: 1, m: J.fx.runas }); }); },
  },

  // chamar com a trompa e ir atrás de quem responde, sem seta: { pts: [[x, y, rótulo]], voz: [[frases]], tom, uso(M, i) }
  eco: {
    cria(M, id, st, s, r, z) { r.P = st.pts.map(p => ponto(z, p[0], p[1])); r.viu = new Set(); r.prx = J.t + 1.4; r.t0 = J.t; r.k = 0; },
    perto(s, r) { let m = -1, md = 1e9; r.P.forEach((p, i) => { const d = distE(p, J.heroi); if (!s.p[i] && d < md) { md = d; m = i; } }); return [m, md]; },
    pontos(M, id, st, s, r) { return r.P.flatMap((m, i) => s.p[i] || !r.viu.has(i) ? [] : [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.1, anel: 1, cor: st.cor, rotulo: () => st.pts[i][2] || st.rotulo || 'Procurar', usa: async () => { if (r.ocup) return; r.ocup = 1; s.p[i] = 1; s.n++; J.fx.poeira(m.x, m.y, 12); toca(st.som || 'item'); await st.uso?.(M, i, s, m); if (!r.on) return; r.ocup = 0; r.t0 = J.t; r.prx = J.t + 2; J.objs.refaz(); J.ui.rastro(1); if (s.n >= st.pts.length) M.avanca(id); } }]); },
    quadro(M, id, st, s, r) {
      if (J.trava || J.combate || r.ocup) return; const [i, d] = this.perto(s, r), h = J.heroi; if (i < 0) return; const m = r.P[i]; if (d < 1.7 && !r.viu.has(i)) { r.viu.add(i); toca('item', { forca: .5 }); J.objs.refaz(); }
      if (J.t < r.prx) return; r.prx = J.t + (st.cada || 3.4); const w = angE(h, m), R = Math.min(d, 1.9), x = h.x + Math.cos(w) * R, y = h.y + Math.sin(w) * R * YV, V = st.voz?.[i]; toca('trompa', { forca: lim(.8 - d * .05, .2, .7), tom: st.tom?.[i] || .8, pan: pan(m.x) }); J.fx.onda(x, y, st.cor || OURO, .6 + lim(2.4 / d, .1, 1.2), 1); if (V) balao({ x, y: y + .35, a: { alto: .5, voa: 0 }, o: { cor: st.cor || OURO } }, V[r.k++ % V.length], 1.9);
    },
    alvo(M, id, st, s, r) { if (!r?.P || J.mundo.atual?.id !== st.z) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; if (J.t - r.t0 < (st.espera || 40)) return null; const [i] = this.perto(s, r); return i < 0 ? null : { z: st.z, x: st.pts[i][0], y: st.pts[i][1], semAnel: 1 }; },
    texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
  },

  // levar uma coisa nas mãos: { de: [x, y], x, y, pose ou icone, rotulo, solta, chama: { tempo, pts: [[x, y]], acende(M, i), vento: { cada: [de, até], dur, peso } } }. No vento, quem para fica protegido pela roda
  carrega: {
    cria(M, id, st, s, r, z) { r.p = ponto(z, ...(s.p[0] || st.de)); r.fogo = 1; r.ult = r.p; },
    figura(st, m, z) { if (st.arte) { const a = new Ator(st.arte, { tam: st.tam || .4, cor: st.cor || OURO, anim: 'agil' }); a.x = m.x; a.y = m.y; a.zona = z; a.dir = 'frente'; return a; } return st.pose ? J.objs.atorObj(st.pose, m, z, { tam: st.tam || .6 }) : J.objs.icone(st.icone || 'o_orbe', m, z, { h: st.tam || .5, cor: st.cor || OURO, brilha: st.chama ? 1 : .5, boia: .02 }); },
    pontos(M, id, st, s, r, z) {
      if (r.quem) { const m = ponto(z, st.x, st.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1.1, anel: 1, cor: st.cor, rotulo: () => st.solta || 'Colocar', usa: async () => { const h = r.quem; if (!h) return; h.carga = null; r.quem = null; if (r.med) J.ui.medidor(null); toca(st.som || 'item'); J.fx.onda(m.x, m.y, st.cor || OURO, 1.3, .5); await st.uso?.(M, m); M.avanca(id); } }]; }
      return [{ tipo: 'ponto', x: r.p.x, y: r.p.y, raio: 1, anel: 1, cor: st.cor, ic: this.figura(st, r.p, z), rotulo: () => st.rotulo || 'Pegar', usa: () => { const h = J.heroi; r.quem = h; h.carga = { larga: () => this.larga(M, id, st, s, r) }; r.ic = this.figura(st, h, z); toca('item'); J.objs.refaz(); J.ui.rastro(1); st.pegou?.(M); } }];
    },
    larga(M, id, st, s, r, onde) { const h = r.quem; if (!h) return; h.carga = null; r.quem = null; r.p = onde || { x: h.x, y: h.y }; const z = J.mundo.atual, p = z.p(r.p.x, r.p.y); s.p[0] = [Math.round(p.x), Math.round(p.y)]; J.objs.refaz(); J.ui.rastro(1); },
    quadro(M, id, st, s, r, z, dt) {
      const h = r.quem; if (!h) return; if (h.caido || h !== J.heroi) return this.larga(M, id, st, s, r); r.ic.x = h.x; r.ic.y = h.y + .01; r.ic.alt = h.a.alto * .92; if (!st.chama || J.trava) return; r.fogo -= dt / (st.chama.tempo * 1.25); for (const p of st.chama.pts) { const m = z.m(p[0], p[1]); if (distE(m, h) < 1.3) { if (r.fogo < .85) { toca('fogo', { forca: .6 }); J.fx.coluna(h.x, h.y, '#ffb45a', .5, .6); } r.fogo = 1; r.ult = { x: h.x, y: h.y }; const i = st.chama.pts.indexOf(p); if (!s.v?.[i]) { (s.v ??= [])[i] = 1; st.chama.acende?.(M, i, m); if (r.quem !== h) return; } } }
      if (st.chama.vento) this.vento(st.chama, r, h, dt);
      med(r, { nome: r.sopra ? 'Vento! Fique parado' : st.chama.nome || 'Chama', k: r.fogo, cor: r.fogo < .3 ? '#ff6a4a' : '#ffb45a' }); J.mundo.luz(h.x, h.y - .8, 1 + 2.4 * r.fogo, [1.1, .7, .35], .9); if (r.fogo <= 0) { r.fogo = 1; J.fx.fumo(h.x, h.y - 1, '#5a5a66', { n: 5, tam: .6, dur: .8 }); toca('fumaca'); J.ui.aviso(st.chama.apagou || 'A chama apagou. Volte ao último fogo.', '#ffb07a'); J.ui.medidor(null); this.larga(M, id, st, s, r, r.ult); }
    },
    // rajadas: andando, a chama some depressa; parado, os companheiros fecham a roda e ela aguenta
    vento(C, r, h, dt) {
      const V = C.vento, [a, b] = V.cada || [6, 9]; if (J.combate) { r.sopra = r.avisou = 0; r.vp = J.t + 3; return; } r.vp ??= J.t + 4; if (!r.avisou && J.t > r.vp - 1.2) { r.avisou = 1; toca('assobio', { tom: .45, forca: .5 }); balao(h, escolhe(['Lá vem vento!', 'Vento! Parem!', 'Fechem a roda!']), 1.5); }
      if (J.t > r.vp) { r.vt = J.t + (V.dur || 2.6); r.vp = r.vt + sorte(a, b); r.avisou = 0; toca('fumaca', { tom: .5, forca: .6 }); } r.sopra = J.t < (r.vt || 0); const quieto = (h.vv || 0) < .3, L = [...J.grupo.filter(q => q !== h && !q.caido && !q.fora), ...J.aliados.filter(q => !q.caido && !q.objeto && q.modo === 'segue')];
      if ((r.sopra || r.avisou) && quieto) L.forEach((q, i) => { const w = (i - (L.length - 1) / 2) * .85, x = h.x + Math.cos(w) * .58, y = h.y + Math.sin(w) * .58 * YV; if (Math.hypot(q.x - x, q.y - y) > 3 || !q.zona.livre(x, y)) return; q.x = segue(q.x, x, 9, dt); q.y = segue(q.y, y, 9, dt); q.a.vira = -1; });
      if (!r.sopra) return; const c = J.mundo.cam; for (let k = 0; k < 3; k++) if (Math.random() < dt * 34) J.fx.par({ x: c.x + sorte(-.2, .7) * c.vw, y: c.y + sorte(-.6, .5) * c.vh, vx: -sorte(6, 9), vy: sorte(.5, 1.4), tam: sorte(.1, .2), rot: 1.45, c: [.95, .98, 1], a: .5, tp: 8, ad: .4, dur: sorte(.5, .9), el: .8, some: 0 });
      if (quieto) r.fogo += dt / C.tempo; else r.fogo -= dt / C.tempo * (V.peso || 3);
    },
    atores: r => r.quem && r.ic ? [r.ic] : [],
    alvo(M, id, st, s, r) { if (r?.quem) return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; const p = s.p[0] || st.de; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
  },

  // um contra um, sem matar: { contra: tipo, quem: figura de antes e depois, x, y, nv, raio, antes, vence: falas|fn(M, c), perde: falas, comLider, papo: [[fração da vida, quem, frase], …] ditas durante a luta }
  duelo: {
    cria(M, id, st, s, r, z) { const g = GENTE[st.quem] || (st.lut ? { arte: 'c_' + st.lut, lut: st.lut, solto: 0 } : {}); r.f = new Figurante(g.arte || st.quem, st.x + 48, st.y, { ...g, id: st.quem, vira: -1 }, z); r.figs.push(r.f); r.fim = () => this.limpa(r); r.c = z.m(st.x, st.y); },
    limpa(r) { J.duelo = null; document.body.classList.remove('rz'); if (r.longe) { J.inimigos.push(...r.longe); r.longe = null; } for (const h of J.grupo) h.fora = 0; for (const a of J.aliados) { a.olheiro = 0; a.intocavel = r.into?.has(a) || 0; } if (r.v) { const i = J.inimigos.indexOf(r.v); if (i >= 0) J.inimigos.splice(i, 1); if (J.chefe === r.v) { J.chefe = null; J.ui.chefe(null); } r.v = null; } },
    pontos(M, id, st, s, r, z) { if (r.roda) return []; const m = ponto(z, st.x, st.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.2, anel: 1, cor: '#ff9a5a', rotulo: () => st.rotulo || 'Aceitar o duelo', usa: () => this.roda(M, id, st, s, r, z) }]; },
    async roda(M, id, st, s, r, z) {
      if (r.roda || J.trava || J.heroi.disfarce) return; const qi = J.grupo.findIndex(h => h.id === st.luta && !h.caido); if (qi >= 0) J.jogo.troca(qi); else if (st.luta && J.S.herois[st.luta] && !J.S.sozinho) { await M.solo(st.luta); r.solou = 1; } r.roda = 1; J.objs.refaz(); const R = (st.raio || 3.1), rx = R * z.H, L = J.heroi, outros = J.grupo.filter(h => h !== L && !h.caido); r.into = new Set(J.aliados.filter(a => a.intocavel));
      await M.cena(async c => { c.foco(r.c.x, r.c.y - .4, 1); if (st.antes && !r.viu) { r.viu = 1; await c.fala(st.antes); } await Promise.all([c.anda(L.id, st.x - 48, st.y), ...outros.map((h, i) => c.anda(h.id, st.x + (i ? 1 : -1) * rx * .62, st.y - rx * YV * (.98 + .1 * i))), ...J.aliados.map((a, i) => c.anda(a.id, st.x + (i % 2 ? 1 : -1) * rx * .3, st.y - rx * YV * 1.16))]); }); if (!r.on) return;
      for (const h of outros) { h.fora = 1; h.a.dir = 'lado'; h.a.vira = h.x < r.c.x ? 1 : -1; } for (const a of J.aliados) { a.olheiro = 1; a.intocavel = 1; } L.hp = L.st.hp; L.ef = {}; L.a.vira = 1; if (st.lut) { r.longe = J.inimigos.splice(0); J.proj.length = 0; J.areas.length = 0; } const p = z.p(r.f.x, r.f.y), v = r.v = st.lut ? await J.x1c.desafiante(st, z, L, r) : J.jogo.criaChefe(st.contra, z, p.x, p.y, { ...M.doNivel(id, st), so: [L], vida: .8 * (1 - .12 * Math.min(4, r.vezes || 0)), forca: (st.forca || 1) * (1 - .1 * Math.min(4, r.vezes || 0)) }); if (!r.on) return; v.poeXY(r.f.x, r.f.y); v.a.vira = -1; v.persegue = 1; v.surge = 9; r.f.a.alfa = 0; r.f.a.sombraF = 0; let fim = 0; v.cai = () => { if (fim) return; fim = 1; v.hp = 1; v.invul = 99; v.tk++; v.ocupado = 'fim'; v.escondido = false; if (v.rival) v.a.pose = 'dor'; else v.pose('dor'); }; document.body.classList.toggle('rz', !!st.lut); J.duelo = { lut: st.lut, perde: h => { if (h.rival) return v.cai(); h.hp = 1; h.invul = 99; if (!fim) fim = 2; } };
      J.chefe = v; J.ui.chefe(v); J.ui.nomeGrande(st.titulo || 'Duelo', st.regra || v.nome); toca('trompa', { forca: .7 }); await rel.espera(1.3); if (!r.on) return; v.surge = 0; v.acorda(1); J.jogo.musica(); while (r.on && !fim) await rel.espera(.1); if (!r.on) return; rel.lento = .3; J.mundo.treme(.08); toca('vitoria', { forca: fim === 1 ? .7 : .01 }); await rel.espera(.7, 1); rel.lento = 1; for (let i = J.proj.length - 1; i >= 0; i--) J.proj.splice(i, 1); J.avisos.length = 0; L.tk++; L.ocupado = null; L.a.pose = null; L.a.alt = 0; L.a.rot = 0; L.ef = {};
      r.f.x = v.x; r.f.y = v.y; r.f.a.vira = L.x > v.x ? 1 : -1; r.f.a.alfa = 1; r.f.a.sombraF = 1; this.limpa(r); if (st.lut) J.x1c.aprende(fim === 1); L.hp = L.st.hp; L.invul = 0; J.combateT = -9; J.jogo.musica(); if (r.solou) { r.solou = 0; await M.junta(); } await M.cena(async c => { c.foco((L.x + r.f.x) / 2, Math.min(L.y, r.f.y) - .4, 1.1); L.a.vira = r.f.x > L.x ? 1 : -1; if (fim === 1) { if (typeof st.vence === 'function') await st.vence(M, c, r.f); else await c.fala(st.vence); } else { r.vezes = (r.vezes || 0) + 1; await c.fala(st.perde || [[st.quem, '', 'De novo?']]); } }); if (!r.on) return; if (fim === 1) return M.avanca(id); r.roda = 0; const q = ponto(z, st.x + 48, st.y); r.f.x = q.x; r.f.y = q.y; r.f.a.vira = -1; J.objs.refaz();
    },
    // a roda segura os dois lá dentro
    quadro(M, id, st, s, r) { if (!r.v || J.trava) return; const i = st.papo ? (r.papo ??= 0) : 0, p = st.papo?.[i]; if (p && r.v.hp < r.v.st.hp * p[0] && J.t > (r.prxP || 0)) { r.papo++; const d = 1.3 + p[2].length * .05; r.prxP = J.t + d * .8; balao(p[1] === J.heroi.id ? J.heroi : r.v, p[2], d); } const R = st.raio || 3.1; for (const v of [J.heroi, r.v]) { const d = distE(r.c, v); if (d > R) { const w = angE(v, r.c), k = (d - R); v.x += Math.cos(w) * k; v.y += Math.sin(w) * k * YV; if (!v.zona.livre(v.x, v.y)) move(v, 0, 0); } } },
    alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, semAnel: 1 }),
    chao(L, st, s, r) { if (!r.c) return; const R = (st.raio || 3.1) * 2 + .5; L.push({ tipo: 15, x: r.c.x, y: r.c.y, w: R, h: R, cor: cor('#ffcf7a'), k: 1, chao: 1, alfa: r.v ? .8 : .4 }); },
  },

  // cada um no seu lugar: { quem: [{ id, x, y, certo, dica: falas, curta, erra: { ponto: frase }, acerta: falas|fn(M, c, f), icone, nome }], pts: [[x, y, rótulo]], pega, uso }
  // gente segue o herói; coisa (com `icone`) vai nas mãos. O jogador descobre o destino pela dica; a seta só ajuda depois de dois erros ou de um tempo
  devolve: {
    cria(M, id, st, s, r, z) {
      r.leva = null; r.erros = 0; r.t0 = J.t; r.viu = {}; r.L = st.quem.map((q, i) => { const foi = s.p.includes(i), d = st.pts[q.certo], x = foi ? d[0] + (q.dx ?? 26) : q.x, y = foi ? d[1] + (q.dy ?? 4) : q.y; let f = null; if (!q.icone) { const g = GENTE[q.id] || {}; f = new Figurante(g.arte || q.id, x, y, { ...g, ...q.jeito, id: q.id, solto: foi ? 1 : 0, vira: q.vira }, z); r.figs.push(f); } return { q, f, i }; });
    },
    nome: q => q.nome || GENTE[q.id]?.nome || 'isso',
    icone(q, m, z) { return J.objs.icone(q.icone, m, z, { h: q.tam || .46, cor: q.cor || OURO, brilha: .5, boia: .04, alt: .06 }); },
    solta(r) { const o = r.L[r.leva]; r.leva = null; r.ic = null; if (o?.f) o.f.vai(o.q.x, o.q.y, 2.4); },
    pontos(M, id, st, s, r, z) {
      const L = []; for (const o of r.L) { if (s.p.includes(o.i) || r.leva === o.i) continue; const { q, f } = o, m = f ? { x: f.x, y: f.y } : ponto(z, q.x, q.y); L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: 1.05, anel: 1, cor: st.cor, ic: f ? null : this.icone(q, m, z), rotulo: () => f ? (st.pega || 'Falar com ') + this.nome(q) : 'Pegar ' + this.nome(q), usa: async () => { if (r.ocup) return; r.ocup = 1; if (r.leva !== null) this.solta(r); await M.cena(async c => { if (f) c.foco((f.x + J.heroi.x) / 2, f.y - .4, 1.12); await c.fala(r.viu[o.i] && q.curta ? q.curta : q.dica); }); r.viu[o.i] = 1; r.ocup = 0; if (!r.on) return; r.leva = o.i; r.t0 = J.t; if (!f) { r.ic = this.icone(q, J.heroi, z); toca('item'); } J.objs.refaz(); J.ui.rastro(1); } }); }
      if (r.leva !== null) st.pts.forEach((p, k) => { if (r.L.some(o => s.p.includes(o.i) && o.q.certo === k)) return; const m = ponto(z, p[0], p[1]); L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1.15, anel: 1, cor: st.cor2 || OURO, semSinal: 1, rotulo: () => p[2], usa: () => this.entrega(M, id, st, s, r, k, m) }); }); return L;
    },
    async entrega(M, id, st, s, r, k, m) {
      if (r.ocup || r.leva === null) return; const o = r.L[r.leva], { q, f } = o; if (q.certo !== k) { r.erros++; toca('ui_erro', { forca: .6 }); const t = typeof q.erra === 'string' ? q.erra : q.erra?.[k] || 'Não é aqui.'; balao(f || J.heroi, t, 2.8); return; }
      r.ocup = 1; r.leva = null; r.ic = null; s.p.push(o.i); s.n++; toca('nivel', { forca: .5 }); J.fx.onda(m.x, m.y, st.cor || OURO, 1.4, .6); J.fx.coluna(m.x, m.y, st.cor || OURO, .8, 1); if (f) { f.mv = 0; const d = st.pts[k]; f.vai(d[0] + (q.dx ?? 26), d[1] + (q.dy ?? 4), 1.4); } J.objs.refaz(); J.ui.rastro(1); if (q.acerta) await M.cena(async c => { c.foco(m.x, m.y - .5, 1.15); await (typeof q.acerta === 'function' ? q.acerta(M, c, f) : c.fala(q.acerta)); }); await st.uso?.(M, o.i, s, m); r.ocup = 0; r.t0 = J.t; if (!r.on) return; J.jogo.salva(); if (s.n >= st.quem.length) M.avanca(id);
    },
    quadro(M, id, st, s, r, z, dt) {
      if (r.leva === null) return; const { f } = r.L[r.leva], h = J.heroi; if (!f) { if (r.ic) { r.ic.x = h.x; r.ic.y = h.y + .01; r.ic.alt = h.a.alto * .95; } return; } if (J.trava || f.c) { f.mv = 0; return; }
      const q = atras((J.grupo.filter(g => !g.caido).length + J.aliados.length) * .62) || h, dx = q.x - f.x, dy = (q.y - f.y) / YV, d = Math.hypot(dx, dy); if (d < .14) { f.mv = 0; return; } const v = Math.min(d * 3, h.st.vel * 1.3); f.x += dx / d * v * dt; f.y += dy / d * v * dt * YV; f.mv = v; if (Math.abs(dx) > .03) f.a.vira = dx > 0 ? 1 : -1;
    },
    atores: r => r.ic ? [r.ic] : [],
    alvo(M, id, st, s, r) { const z = J.mundo.atual; if (z?.id !== st.z || !r?.L) return { z: st.z, x: st.quem[0].x, y: st.quem[0].y, semAnel: 1 }; if (r.leva !== null) { if (r.erros < 2 && J.t - r.t0 < (st.espera ?? 40)) return null; const p = st.pts[r.L[r.leva].q.certo]; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; } const L = r.L.filter(o => !s.p.includes(o.i)).map(o => o.f ? z.p(o.f.x, o.f.y) : o.q); if (!L.length) return null; const h = z.p(J.heroi.x, J.heroi.y), p = L.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
    texto: (M, id, st, s) => ` (${s.n}/${st.quem.length})`,
  },

  // levar um raio de luz de espelho em espelho: { de: [x, y], fim: [x, y], pts: [[x, y, [para onde dá para virar]]], comeca: [posições], cor, fere, tam }   vizinho: número de outro espelho, 'fim' ou [x, y] (parede)
  feixe: {
    cria(M, id, st, s, r, z) { s.v ??= (st.comeca || st.pts.map(() => 0)).slice(); r.E = st.semArte ? [] : st.pts.map(p => { const f = new Figurante('espelho', p[0], p[1], { objeto: 1, solto: 1, tam: st.tam || .95 }, z); r.figs.push(f); return f; }); r.S = []; r.fim = () => { for (const q of r.S) J.fx.tira(q.fx); r.S = []; }; this.corre(M, id, st, s, r, z); },
    corre(M, id, st, s, r, z) {
      const P = [st.de, st.pts[st.primeiro || 0]], vis = new Set([st.primeiro || 0]); let i = st.primeiro || 0, ok = 0; for (;;) { const V = st.pts[i][2], n = V[s.v[i] % V.length]; if (n === 'fim') { P.push(st.fim); ok = 1; break; } if (Array.isArray(n)) { P.push(n); break; } P.push(st.pts[n]); if (vis.has(n)) break; vis.add(n); i = n; } r.ult = i;
      r.fim(); const h = st.alto ?? .62, C = st.cor || '#ffe9a8'; for (let k = 1; k < P.length; k++) { const a = z.m(P[k - 1][0], P[k - 1][1]), b = z.m(P[k][0], P[k][1]), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), f = J.fx.add({ tipo: 20, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - h, w: d, h: .3, cor: C, k: 0, rot: Math.atan2(dy, dx), g: d }); rel.espera((k - 1) * .07).then(() => rel.anima(.15, q => f.k = q)); r.S.push({ fx: f, a, b }); } r.E.forEach((f, k) => { const V = st.pts[k][2], n = V[s.v[k] % V.length], q = n === 'fim' ? st.fim : Array.isArray(n) ? n : st.pts[n]; f.a.vira = q[0] >= st.pts[k][0] ? 1 : -1; f.a.claro = vis.has(k) ? 1.12 : .86; });
      if (ok && !r.ok) { r.ok = 1; J.objs.refaz(); rel.espera(.5).then(async () => { if (!r.on) return; const m = z.m(...st.fim); toca('memoria', { forca: .7 }); J.fx.coluna(m.x, m.y, C, 1.1, 1.2); J.fx.onda(m.x, m.y, C, 2, .8); await rel.espera(.9); if (!r.on) return; await st.uso?.(M, m, r); if (r.on) M.avanca(id); }); }
    },
    pontos(M, id, st, s, r, z) { if (r.ok) return []; return st.pts.map((p, i) => ({ p, i })).filter(q => q.p[2].length > 1).map(({ p, i }) => { const m = ponto(z, p[0], p[1] + 14); return { tipo: 'ponto', x: m.x, y: m.y, raio: .95, anel: 1, cor: st.cor, semSinal: 1, rotulo: () => 'Girar o espelho', usa: () => { if (r.ok) return; s.v[i]++; toca('equipar', { forca: .6 }); r.E[i]?.a.estica(.55, 1.06, .3); this.corre(M, id, st, s, r, z); if (!r.ok) toca('cristal', { forca: .35, tom: 1 + i * .1 }); J.ui.rastro(1); } }; }); },
    quadro(M, id, st, s, r, z, dt) { for (const q of r.S) J.mundo.luz((q.a.x + q.b.x) / 2, (q.a.y + q.b.y) / 2 - .4, 1.6, cor(st.cor || '#ffe9a8'), .35); if (!st.fere || J.t < (r.prx || 0)) return; r.prx = J.t + .35; for (const v of J.inimigos.slice()) if (!v.morto && !v.escondido) for (const { a, b } of r.S) { const dx = b.x - a.x, dy = b.y - a.y, k = lim(((v.x - a.x) * dx + (v.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (distE(v, { x: a.x + dx * k, y: a.y + dy * k }) < .5 + v.r * .5) { fere(J.heroi, v, st.fere, { elem: 'fogo', kb: 0 }); break; } } },
    alvo(M, id, st, s, r) { const p = st.pts[r?.ult ?? 0]; return { z: st.z, x: p[0], y: p[1] + 14, semAnel: 1 }; },
  },

  // um minijogo num ponto do mapa: { x, y, rotulo, jogo: 'fechadura', o: {…}, antes: falas, depois: falas|fn(M, c, nota), uso }
  jogo: {
    pontos(M, id, st, s, r, z) { const m = ponto(z, st.x, st.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1.1, anel: 1, cor: st.cor, rotulo: () => st.rotulo || 'Tentar', usa: () => this.abre(M, id, st, s, r) }]; },
    async abre(M, id, st, s, r) { if (r.ocup || J.trava) return; r.ocup = 1; let n = false; await M.cena(async c => { if (st.antes && !r.viu) { r.viu = 1; await c.fala(st.antes); } n = await c.jogo(st.jogo, typeof st.o === 'function' ? st.o(J.S, M) : st.o); if (n && st.depois) await (typeof st.depois === 'function' ? st.depois(M, c, n) : c.fala(st.depois)); }); r.ocup = 0; if (!r.on) return; if (n) { await st.uso?.(M, n, s); M.avanca(id); } else J.ui.aviso(st.desistiu || 'Dá para tentar de novo quando quiser.'); },
    alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, semAnel: 1 }),
  },

  // cena que começa quando o herói chega perto (ou na hora, sem x): { x, y, r, fn(M, c) }
  cena: {
    quadro(M, id, st, s, r, z) { if (r.ocup || J.trava || J.combate || J.chefe || st.pode && !st.pode()) return; if (st.x !== undefined && distE(z.m(st.x, st.y), J.heroi) > (st.r || 1.5)) return; r.ocup = 1; M.cena(c => st.fn(M, c, r)).then(() => { if (r.on) M.avanca(id); }); },
    alvo: (M, id, st) => st.x === undefined ? null : ({ z: st.z, x: st.x, y: st.y, r: Math.min(1.5, st.r || 1.2) }),
  },

  // passar sem ser visto, um herói só: { heroi, guardas: [{ arte, rota: [[x, y]…], alc, ab }], inicio: [x, y], x, y, r }
  // com pts: [[x, y, rótulo]] é preciso passar em cada um antes do fim; encurta: quanto a vista dos guardas diminui a cada ponto; o que já foi feito não se perde
  furtivo: {
    async cria(M, id, st, s, r, z) {
      r.sus = 0; r.G = st.guardas.map((g, i) => { const d = GENTE[g.quem] || {}, c = mede(z, trilha(z, [...g.rota, g.rota[0]])), f = new Figurante(d.arte || g.quem, ...g.rota[0], { ...d, solto: 1 }, z); f.dd = c.s * (g.k ?? i * .37 % 1); f.c0 = c; f.g = g; f.w = 0; f.vel0 = (g.vel || .95) * 1.25; r.figs.push(f); return f; }); r.fim = () => { disfarce.desliga(J.heroi); if (!st.segueSolo) M.junta(); };
      if (st.heroi) { await M.solo(st.heroi); if (!r.on) return; } if (st.disfarce) { await disfarce.liga(J.heroi, st.disfarce); if (!r.on) return disfarce.desliga(J.heroi); } if (st.inicio && !s.p[0]) { s.p[0] = 1; const m = ponto(z, ...st.inicio); J.heroi.poeXY(m.x, m.y); J.mundo.corta(m.x, m.y - .4); } r.deixa = i => { if (st.deixa?.[i]) r.figs.push(new Figurante(st.deixa[i], st.pts[i][0], st.pts[i][1], { objeto: 1, solto: 1, deitado: 1 }, z)); }; (s.v || []).forEach((v, i) => v && r.deixa(i)); if (st.antes && !s.p[1]) { s.p[1] = 1; await M.cena(c => { c.foco(J.heroi.x, J.heroi.y - .3, 1.2); return c.fala(st.antes); }); if (!r.on) return; } r.pronto = 1;
    },
    quadro(M, id, st, s, r, z, dt) {
      if (!r.pronto) return; for (const v of J.inimigos) if (!v.missao && !v.morto) v.fim = 1; /* sozinho e escondido: os bichos soltos da terra ficam fora disso */ const h = J.heroi, menos = (st.encurta || 0) * s.n; let ve = 0; for (const f of r.G) {
        const c = f.c0; if (!J.trava && !f.desconfia) { f.dd = (f.dd + f.vel0 * dt) % c.s; f.mv = f.vel0; } else f.mv = 0; const m = em(c, f.dd), w = Math.atan2(Math.sin(m.ang) / YV, Math.cos(m.ang)); if (!f.desconfia) { f.w += Math.atan2(Math.sin(w - f.w), Math.cos(w - f.w)) * Math.min(1, dt * 5); f.x = m.x; f.y = m.y; } else { const q = angE(f, h); f.w += Math.atan2(Math.sin(q - f.w), Math.cos(q - f.w)) * Math.min(1, dt * 3); } if (Math.abs(Math.cos(f.w)) > .1) f.a.vira = Math.cos(f.w) > 0 ? 1 : -1;
        const alc = f.alc = segue(f.alc || (f.g.alc || 3) * 1.3, (f.g.alc || 3) * 1.3 - menos, 3, dt), d = distE(f, h), a = Math.abs(Math.atan2(Math.sin(angE(f, h) - f.w), Math.cos(angE(f, h) - f.w))), on = !h.tem('furtivo') && (d < alc && a < (f.g.ab || .5) || d < (st.toque ?? .75)) && visao(z, f.x, f.y, h.x, h.y); if (on) { ve = Math.max(ve, 1.7 - d / alc); if (!f.desconfia) { f.desconfia = 1; balao(f, escolhe(st.hein || ['Hein?', 'Quem está aí?', 'Ouvi um passo.']), 1.3); toca('ui_erro', { forca: .4 }); } } else if (f.desconfia && r.sus < .05) f.desconfia = 0; f.on = on;
      }
      if (J.trava) return; r.sus = lim(r.sus + (ve ? ve * dt * 1.05 : -dt * .55), 0, 1); if (r.sus > .01) med(r, { nome: st.medo || 'Atenção dos guardas', k: r.sus, cor: r.sus > .6 ? '#ff5a4a' : '#ffc66a' }); else if (r.med) { r.med = 0; J.ui.medidor(null); }
      if (r.sus >= 1) { r.sus = 0; s.q = (s.q || 0) + 1; this.pego(M, id, st, s, r, z); } else if ((!st.pts || s.n >= st.pts.length) && distE(z.m(st.x, st.y), h) < (st.r || 1)) M.avanca(id);
    },
    pontos(M, id, st, s, r, z) {
      if (!st.pts) return []; s.v ??= []; return st.pts.map((p, i) => ({ p, i })).filter(q => !s.v[q.i]).map(({ p, i }) => { const m = ponto(z, p[0], p[1]); return { tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || .95, anel: 1, cor: st.cor, rotulo: () => p[2] || st.rotulo || 'Usar', usa: () => { if (s.v[i]) return; s.v[i] = 1; s.n++; r.deixa?.(i); J.fx.onda(m.x, m.y, st.cor || OURO, 1.1, .45); toca(st.som || 'item', { forca: .6 }); st.uso?.(M, i, s, z.m(p[0], p[1])); J.objs.refaz(); J.ui.rastro(1); } }; });
    },
    texto: (M, id, st, s) => st.pts && s.n < st.pts.length ? ` (${s.n}/${st.pts.length})` : '',
    async pego(M, id, st, s, r, z) { J.trava = 1; toca('trompa', { forca: .6 }); const f = pertoDe(r.G, J.heroi); balao(f, st.pego || 'Ali! Nas estantes!', 2); await rel.espera(1.1); await J.ui.cortina(true); if (!r.on) return; const p = st.volta?.(s) || st.inicio, m = ponto(z, ...p); J.heroi.poeXY(m.x, m.y); J.mundo.corta(m.x, m.y - .4); for (const g of r.G) g.desconfia = 0; await J.ui.cortina(false); J.trava = 0; J.ui.aviso(st.perdeu || 'Visto. Vesper sumiu na fumaça e voltou para a entrada.', '#c9a0ff'); },
    alvo(M, id, st, s) { const z = J.mundo.atual, L = (st.pts || []).filter((p, i) => !s.v?.[i]); if (L.length) { const p = z?.id !== st.z ? L[0] : L.map(q => [dist(z.m(q[0], q[1]), J.heroi), q]).sort((a, b) => a[0] - b[0])[0][1]; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; } return { z: st.z, x: st.x, y: st.y, r: st.r || 1 }; },
    chao(L, st, s, r) { for (const f of r.G || []) { const alc = f.alc || (f.g.alc || 3) * 1.3; L.push({ tipo: 21, x: f.x, y: f.y, w: alc * 2, h: alc * 2, rot: Math.atan2(Math.sin(f.w), Math.cos(f.w)), g: f.g.ab || .5, cor: cor(f.on ? '#ff5a4a' : f.desconfia ? '#ffb04a' : '#ffe9a8'), k: f.on ? .75 : .42, chao: 1 }); } },
  },
};
