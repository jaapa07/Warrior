// Tipos de etapa que pedem mais do que falar, matar e juntar: seguir pegadas, escoltar, defender, correr, perseguir, acertar a ordem, repetir notas, carregar e entrar escondido.
import { J, vivos, toca, pan } from './ctx.js';
import { rel, E, dist, sorte, lim, escolhe, segue } from './tempo.js';
import { distE, angE, visao, YV } from './combate.js';
import { Aliado, Figurante } from './aliado.js';
import { caminho, trilha, mede, em } from './caminho.js';
import { balao } from './balao.js';
import { cor } from './gl.js';
import { GENTE } from './dados/gente.js';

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

export const ETAPAS = {
  // pegadas: vão aparecendo na frente do herói; a seta só ajuda depois de um tempo
  // { pts: [[x, y, texto ou falas], …], de: [x, y], cor, uso }
  rastro: {
    cria(M, id, st, s, r, z) { const P = [st.de || st.pts[0], ...st.pts]; r.tr = st.pts.map((p, i) => mede(z, trilha(z, [P[i], p]))); r.alvos = st.pts.map(p => ponto(z, p[0], p[1])); r.t0 = J.t; },
    async quadro(M, id, st, s, r) {
      const a = r.alvos[s.n], h = J.heroi; if (r.ocup || !a || J.trava || J.combate) return; if (distE(a, h) > (st.raio || .95)) return; r.ocup = 1; const t = st.pts[s.n][2]; J.fx.onda(a.x, a.y, st.brilho || OURO, .9, .5); toca('item', { forca: .6 });
      if (typeof t === 'string') { if (J.aliados[0] && st.quemAcha) balao(aliado(st.quemAcha) || h, t, 3.4); else J.ui.aviso(t); } else if (t) await M.cena(c => c.fala(t)); await st.uso?.(M, s.n, s, a); if (!r.on) return; s.n++; r.t0 = J.t; r.ocup = 0; J.ui.rastro(1); if (s.n >= st.pts.length) M.avanca(id);
    },
    alvo(M, id, st, s, r) { const p = st.pts[s.n]; if (!p) return null; if (J.mundo.atual?.id !== st.z || !r) return { z: st.z, x: st.pts[0][0], y: st.pts[0][1], semAnel: 1 }; return J.t - r.t0 < (st.espera ?? 14) ? null : { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
    texto: (M, id, st, s) => ` (${s.n}/${st.pts.length})`,
    chao(L, st, s, r) {
      const c = r.tr?.[s.n], h = J.heroi; if (!c) return; const C = cor(st.cor || '#241a3a'), passo = st.passo || .44; let i = 0; for (let d = .3; d < c.s - .2; d += passo, i++) { const m = em(c, d), q = Math.hypot(m.x - h.x, (m.y - h.y) / YV); if (q > 4.6) continue; const w = m.ang + 1.571, l = (i % 2 ? .1 : -.1) * (st.tam || 1); L.push({ tipo: 19, x: m.x + Math.cos(w) * l, y: m.y + Math.sin(w) * l * YV, w: .36 * (st.tam || 1), h: .23 * (st.tam || 1), rot: m.ang, cor: C, k: .8 * lim(4.6 - q, 0, 1) * lim((J.t - r.t0) * 1.4 - d * .22, 0, 1), chao: 1 }); if (!(i % 4)) L.push({ tipo: 11, x: m.x, y: m.y, w: .9, h: .9, cor: cor(st.brilho || OURO), k: .2 * lim(4.6 - q, 0, 1) * lim((J.t - r.t0) * 1.4 - d * .22, 0, 1) * (.7 + .3 * Math.sin(J.t * 4 - d * 2)), chao: 1 }); }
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
      const m = ponto(z, st.x, st.y); if (distE(h, m) < (st.r || 1.3) && distE(a, m) < 2.2 && !a.caido) M.avanca(id);
    },
    alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, r: st.r }),
  },

  // segurar um lugar: { alvo: {quem ou arte, x, y, nome, hp}, x, y, ondas: [[{t, n, nv, x, y}]], titulo, rotulo, ja }
  defende: {
    cria(M, id, st, s, r, z) { const g = { ...(GENTE[st.alvo.quem] || {}), objeto: 1, ...st.alvo }; r.v = new Aliado({ ...g, id: 'defesa', modo: 'fica', npc: null }, z); r.v.poe(g.x, g.y); r.v.a.alfa = g.invis ? 0 : 1; if (g.invis) r.v.a.sombraF = 0; J.aliados.push(r.v); r.fim = () => { const i = J.aliados.indexOf(r.v); if (i >= 0) J.aliados.splice(i, 1); }; if (st.ja && !r.roda) this.roda(M, id, st, s, r, z); },
    pontos(M, id, st, s, r, z) { if (r.roda || st.ja) return []; const m = ponto(z, st.x ?? st.alvo.x, st.y ?? st.alvo.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: 1.2, anel: 1, cor: '#ff9a5a', rotulo: () => st.rotulo || 'Começar a defesa', usa: () => this.roda(M, id, st, s, r, z) }]; },
    async roda(M, id, st, s, r, z) {
      if (r.roda) return; r.roda = 1; J.objs.refaz(); await st.comeca?.(M, r); if (!r.on) return; toca('trompa'); const N = st.ondas.length; for (let i = s.n; i < N;) {
        J.ui.nomeGrande(st.titulo || 'Defenda', N > 1 ? `${i + 1} de ${N}` : ''); await rel.espera(1.5); if (!r.on) return; st.antes?.(M, i, r); let V = []; r.V = V; for (const g of st.ondas[i]) { if (g.depois) await rel.espera(g.depois); if (!r.on || r.v.caido) break; V.push(...bando(id, [[g.t, g.n || 1, g.nv, g.x, g.y, g]], g.x, g.y, { quer: g.livre ? null : r.v, corre: g.corre, som: g.som })); }
        while (r.on && !r.v.caido && V.some(v => !v.morto)) await rel.espera(.3); if (!r.on) return; if (r.v.caido) { for (const v of V) some(v); J.ui.aviso(st.perdeu || 'Não segurou. O grupo respira e tenta de novo.', '#ffb07a'); await rel.espera(2.2); if (!r.on) return; r.v.levanta(1); for (const h of vivos()) h.hp = Math.min(h.st.hp, h.hp + h.st.hp * .4); continue; }
        s.n = ++i; J.ui.rastro(1); toca('nivel', { forca: .5 }); r.v.hp = Math.min(r.v.st.hp, r.v.hp + r.v.st.hp * .35); for (const h of vivos()) h.hp = Math.min(h.st.hp, h.hp + h.st.hp * .25); J.jogo.salva();
      } M.avanca(id);
    },
    quadro(M, id, st, s, r) { if (r.roda) med(r, { nome: st.alvo.nome || r.v.nome, k: r.v.hp / r.v.st.hp, cor: '#7fd86a' }); },
    alvo: (M, id, st, s, r) => ({ z: st.z, x: st.x ?? st.alvo.x, y: st.y ?? st.alvo.y, semAnel: 1 }),
    texto: (M, id, st, s) => st.ondas.length > 1 ? ` (${s.n}/${st.ondas.length})` : '',
  },

  // contra o relógio: { tempo, pts: [[x, y, rótulo]], usa: 1, rotulo, inicio: [x, y], rotuloInicio, ordem: 1, uso }
  corre: {
    cria(M, id, st, s, r) { r.max = r.resta = st.tempo * (J.dific < 1 ? 1.35 : 1); r.vale = 0; s.n = 0; s.p = []; if (st.ja) r.espera = J.t + .8; },
    comeca(M, id, st, s, r) { r.vale = 1; r.resta = r.max; toca('trompa', { forca: .6 }); st.comeca?.(M, r); J.objs.refaz(); J.ui.rastro(1); },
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
    alvo(M, id, st, s, r) { if (r && !r.vale && !st.ja) return { z: st.z, x: st.inicio[0], y: st.inicio[1], semAnel: 1 }; const L = st.pts.filter((p, i) => !s.p[i]), z = J.mundo.atual; if (!L.length) return null; const p = st.ordem || z?.id !== st.z ? L[0] : L.map(q => [dist(z.m(q[0], q[1]), J.heroi), q]).sort((a, b) => a[0] - b[0])[0][1]; return { z: st.z, x: p[0], y: p[1], semAnel: !!st.usa, r: st.raio || 1 }; },
    texto: (M, id, st, s) => st.pts.length > 1 ? ` (${s.n}/${st.pts.length})` : '',
  },

  // alguém foge: { quem, via: [[x, y], …], min: parte do caminho antes de dar para pegar, larga: cor da sujeira que atrasa, grito, pega }
  persegue: {
    cria(M, id, st, s, r, z) { const g = GENTE[st.quem] || {}; r.c = mede(z, trilha(z, st.via)); r.f = new Figurante(g.arte || st.quem, st.via[0][0], st.via[0][1], { ...g, ...st.jeito, solto: 1 }, z); r.figs.push(r.f); r.d = 0; r.corre = 0; r.min = st.min ?? .55; r.poca = []; r.prx = 0; },
    quadro(M, id, st, s, r, z, dt) {
      const f = r.f, h = J.heroi, d = distE(f, h); if (r.pegou || J.trava) return; if (!r.corre) { f.olha(h.x); if (d < (st.raio || 3) && !J.combate) { r.corre = 1; balao(f, st.grito || 'Não fui eu!', 2.4); f.salta(); toca('fumaca', { forca: .4 }); r.foge = J.t + .45; } return; } if (J.t < r.foge) return;
      const vh = h.velAtual(), k = r.d / r.c.s; let v = vh * (d < 1.7 ? 1.08 : d < 3 ? .97 : d < 5 ? .8 : .42); if (k < r.min && d < 1 && J.t > (r.salto || 0)) { r.salto = J.t + 2; r.pique = J.t + .8; balao(f, escolhe(st.escapa || ['Quase!', 'Sai, sai, sai!', 'Mão boba!']), 1.6); f.salta(); } if (J.t < (r.pique || 0)) v = vh * 1.75; if (k >= r.min) v *= .86; r.d = Math.min(r.c.s, r.d + v * dt); const m = em(r.c, r.d); if (Math.abs(m.x - f.x) > .002) f.a.vira = m.x > f.x ? 1 : -1; f.x = m.x; f.y = m.y; f.mv = v; if (Math.random() < dt * 9) J.fx.poeira(f.x, f.y, 1, z.l.poeira);
      if (st.larga && J.t > r.prx && d < 5.5 && k < .96) { r.prx = J.t + sorte(1.7, 2.8); r.poca.push({ x: f.x, y: f.y, t: J.t }); toca('erro_golpe', { forca: .3 }); J.fx.faiscas(f.x, f.y - .1, st.larga, 7, .7, { ad: 0 }); } for (const p of r.poca) if (!p.foi && J.t - p.t > .3 && distE(p, h) < .42 && !h.invul) { p.foi = 1; h.ef.lento = { t: 1, v: 0, ac: 0 }; J.fx.faiscas(p.x, p.y - .1, st.larga, 10, .8, { ad: 0 }); toca('erro_golpe'); } r.poca = r.poca.filter(p => !p.foi && J.t - p.t < 9);
      med(r, { nome: st.nome || 'Fugitivo', k: lim(1 - (d - .6) / 7, .02, 1), cor: d < 2 ? '#ffc66a' : '#8fb0d8' }); if (r.d >= r.c.s && d < 1.3 || k >= r.min && d < .85) this.pega(M, id, st, s, r);
    },
    async pega(M, id, st, s, r) { r.pegou = 1; J.ui.medidor(null); r.med = 0; const f = r.f; f.mv = 0; toca('impacto', { forca: .6 }); J.fx.poeira(f.x, f.y, 10); f.a.estica?.(1.2, .8, .3); if (st.pega) await M.cena(async c => { c.foco((f.x + J.heroi.x) / 2, f.y - .4, 1.15); f.olha(J.heroi.x); if (typeof st.pega === 'function') await st.pega(M, c, f); else await c.fala(st.pega); }); if (r.on) M.avanca(id); },
    alvo(M, id, st, s, r) { if (!r?.f || J.mundo.atual?.id !== st.z) return { z: st.z, x: st.via[0][0], y: st.via[0][1], semAnel: 1 }; const p = r.f.zona.p(r.f.x, r.f.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
    chao(L, st, s, r) { const C = cor(st.larga || '#7a5a3a'); for (const p of r.poca || []) L.push({ tipo: 19, x: p.x, y: p.y, w: .8, h: .62, cor: C, k: .85 * lim((9 - J.t + p.t), 0, 1), g: 2, chao: 1 }); },
  },

  // tocar na ordem certa: { pts: [[x, y, rótulo]], certo: [índices], som, cor, errou, erro }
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

  // levar uma coisa nas mãos: { de: [x, y], x, y, pose ou icone, rotulo, solta, chama: { tempo, pts: [[x, y]] } }
  carrega: {
    cria(M, id, st, s, r, z) { r.p = ponto(z, ...(s.p[0] || st.de)); r.fogo = 1; r.ult = r.p; },
    figura(st, m, z) { return st.pose ? J.objs.atorObj(st.pose, m, z, { tam: st.tam || .6 }) : J.objs.icone(st.icone || 'o_orbe', m, z, { h: st.tam || .5, cor: st.cor || OURO, brilha: st.chama ? 1 : .5, boia: .02 }); },
    pontos(M, id, st, s, r, z) {
      if (r.quem) { const m = ponto(z, st.x, st.y); return [{ tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1.1, anel: 1, cor: st.cor, rotulo: () => st.solta || 'Colocar', usa: async () => { const h = r.quem; h.carga = null; r.quem = null; if (r.med) J.ui.medidor(null); toca(st.som || 'item'); J.fx.onda(m.x, m.y, st.cor || OURO, 1.3, .5); await st.uso?.(M, m); M.avanca(id); } }]; }
      return [{ tipo: 'ponto', x: r.p.x, y: r.p.y, raio: 1, anel: 1, cor: st.cor, ic: this.figura(st, r.p, z), rotulo: () => st.rotulo || 'Pegar', usa: () => { const h = J.heroi; r.quem = h; h.carga = { larga: () => this.larga(M, id, st, s, r) }; r.ic = this.figura(st, h, z); toca('item'); J.objs.refaz(); J.ui.rastro(1); st.pegou?.(M); } }];
    },
    larga(M, id, st, s, r, onde) { const h = r.quem; if (!h) return; h.carga = null; r.quem = null; r.p = onde || { x: h.x, y: h.y }; const z = J.mundo.atual, p = z.p(r.p.x, r.p.y); s.p[0] = [Math.round(p.x), Math.round(p.y)]; J.objs.refaz(); J.ui.rastro(1); },
    quadro(M, id, st, s, r, z, dt) {
      const h = r.quem; if (!h) return; if (h.caido || h !== J.heroi) return this.larga(M, id, st, s, r); r.ic.x = h.x; r.ic.y = h.y + .01; r.ic.alt = h.a.alto * .92; if (!st.chama || J.trava) return; r.fogo -= dt / st.chama.tempo; for (const p of st.chama.pts) { const m = z.m(p[0], p[1]); if (distE(m, h) < 1.3) { if (r.fogo < .85) { toca('fogo', { forca: .6 }); J.fx.coluna(h.x, h.y, '#ffb45a', .5, .6); } r.fogo = 1; r.ult = { x: h.x, y: h.y }; } }
      med(r, { nome: st.chama.nome || 'Chama', k: r.fogo, cor: r.fogo < .3 ? '#ff6a4a' : '#ffb45a' }); J.mundo.luz(h.x, h.y - .8, 1 + 2.4 * r.fogo, [1.1, .7, .35], .9); if (r.fogo <= 0) { r.fogo = 1; J.fx.fumo(h.x, h.y - 1, '#5a5a66', { n: 5, tam: .6, dur: .8 }); toca('fumaca'); J.ui.aviso(st.chama.apagou || 'A chama apagou. Volte ao último fogo.', '#ffb07a'); J.ui.medidor(null); this.larga(M, id, st, s, r, r.ult); }
    },
    atores: r => r.quem && r.ic ? [r.ic] : [],
    alvo(M, id, st, s, r) { if (r?.quem) return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; const p = s.p[0] || st.de; return { z: st.z, x: p[0], y: p[1], semAnel: 1 }; },
  },

  // cena que começa quando o herói chega perto (ou na hora, sem x): { x, y, r, fn(M, c) }
  cena: {
    quadro(M, id, st, s, r, z) { if (r.ocup || J.trava || J.combate || J.chefe) return; if (st.x !== undefined && distE(z.m(st.x, st.y), J.heroi) > (st.r || 1.5)) return; r.ocup = 1; M.cena(c => st.fn(M, c, r)).then(() => { if (r.on) M.avanca(id); }); },
    alvo: (M, id, st) => st.x === undefined ? null : ({ z: st.z, x: st.x, y: st.y, r: st.r || 1.2 }),
  },

  // passar sem ser visto, um herói só: { heroi, guardas: [{ arte, rota: [[x, y]…], alc, ab }], inicio: [x, y], x, y, r }
  furtivo: {
    async cria(M, id, st, s, r, z) {
      r.sus = 0; r.G = st.guardas.map((g, i) => { const d = GENTE[g.quem] || {}, c = mede(z, trilha(z, [...g.rota, g.rota[0]])), f = new Figurante(d.arte || g.quem, ...g.rota[0], { ...d, solto: 1 }, z); f.dd = c.s * (g.k ?? i * .37 % 1); f.c0 = c; f.g = g; f.w = 0; f.vel0 = g.vel || .95; r.figs.push(f); return f; }); r.fim = () => { M.junta(); };
      if (st.heroi) { await M.solo(st.heroi); if (!r.on) return; } if (st.inicio && !s.p[0]) { s.p[0] = 1; const m = ponto(z, ...st.inicio); J.heroi.poeXY(m.x, m.y); J.mundo.corta(m.x, m.y - .4); } r.pronto = 1;
    },
    quadro(M, id, st, s, r, z, dt) {
      if (!r.pronto) return; const h = J.heroi; let ve = 0; for (const f of r.G) {
        const c = f.c0; if (!J.trava && !f.desconfia) { f.dd = (f.dd + f.vel0 * dt) % c.s; f.mv = f.vel0; } else f.mv = 0; const m = em(c, f.dd), w = Math.atan2(Math.sin(m.ang) / YV, Math.cos(m.ang)); if (!f.desconfia) { f.w += Math.atan2(Math.sin(w - f.w), Math.cos(w - f.w)) * Math.min(1, dt * 5); f.x = m.x; f.y = m.y; } else { const q = angE(f, h); f.w += Math.atan2(Math.sin(q - f.w), Math.cos(q - f.w)) * Math.min(1, dt * 3); } if (Math.abs(Math.cos(f.w)) > .1) f.a.vira = Math.cos(f.w) > 0 ? 1 : -1;
        const alc = f.g.alc || 3, d = distE(f, h), a = Math.abs(Math.atan2(Math.sin(angE(f, h) - f.w), Math.cos(angE(f, h) - f.w))), on = !h.tem('furtivo') && (d < alc && a < (f.g.ab || .5) || d < .75) && visao(z, f.x, f.y, h.x, h.y); if (on) { ve = Math.max(ve, 1.7 - d / alc); if (!f.desconfia) { f.desconfia = 1; balao(f, escolhe(['Hein?', 'Quem está aí?', 'Ouvi um passo.']), 1.3); toca('ui_erro', { forca: .4 }); } } else if (f.desconfia && r.sus < .05) f.desconfia = 0; f.on = on;
      }
      if (J.trava) return; r.sus = lim(r.sus + (ve ? ve * dt * 1.05 : -dt * .55), 0, 1); if (r.sus > .01) med(r, { nome: 'Atenção dos guardas', k: r.sus, cor: r.sus > .6 ? '#ff5a4a' : '#ffc66a' }); else if (r.med) { r.med = 0; J.ui.medidor(null); }
      if (r.sus >= 1) { r.sus = 0; s.q = (s.q || 0) + 1; this.pego(M, id, st, s, r, z); } else if (distE(z.m(st.x, st.y), h) < (st.r || 1)) M.avanca(id);
    },
    async pego(M, id, st, s, r, z) { J.trava = 1; toca('trompa', { forca: .6 }); const f = pertoDe(r.G, J.heroi); balao(f, st.pego || 'Ali! Nas estantes!', 2); await rel.espera(1.1); await J.ui.cortina(true); if (!r.on) return; const p = st.volta?.(s) || st.inicio, m = ponto(z, ...p); J.heroi.poeXY(m.x, m.y); J.mundo.corta(m.x, m.y - .4); for (const g of r.G) g.desconfia = 0; await J.ui.cortina(false); J.trava = 0; J.ui.aviso(st.perdeu || 'Visto. Vesper sumiu na fumaça e voltou para a entrada.', '#c9a0ff'); },
    alvo: (M, id, st) => ({ z: st.z, x: st.x, y: st.y, r: st.r || 1 }),
    chao(L, st, s, r) { for (const f of r.G || []) { const alc = f.g.alc || 3; L.push({ tipo: 21, x: f.x, y: f.y, w: alc * 2, h: alc * 2, rot: Math.atan2(Math.sin(f.w), Math.cos(f.w)), g: f.g.ab || .5, cor: cor(f.on ? '#ff5a4a' : f.desconfia ? '#ffb04a' : '#ffe9a8'), k: f.on ? .75 : .42, chao: 1 }); } },
  },
};
