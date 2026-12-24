// Motor de missões: etapas, conversas, sinais, prêmios. O conteúdo está em dados/historia.js.
import { J, vivos, toca } from './ctx.js';
import { rel, E, dist, sorte, escolhe } from './tempo.js';
import { distE, YV } from './combate.js';
import { MISSOES, NPCS, TRANCAS, CONVERSAS } from './dados/historia.js';
import { COISAS, BASES, LENDARIOS, gera, sorteiaEquip, valorDe } from './dados/itens.js';
import { LUGARES, rota } from './dados/lugares.js';
import { INIMIGOS } from './dados/inimigos.js';
import { HEROIS } from './dados/herois.js';
import { novoHeroi } from './heroi.js';
export { NPCS };
export const Q = Object.fromEntries(MISSOES.map(q => [q.id, q]));
const cond = c => !c || (typeof c === 'function' ? c(J.S, missoes) : [].concat(c).every(k => k[0] === '!' ? !missoes.feita(k.slice(1)) : missoes.feita(k)));
let ondas = null;
export const grupoNv = () => Math.max(1, ...J.grupo.map(h => h.s.nv));
// quem está de pé hoje no lugar de um morador que se mudou (Nina do Vale para Valdoro)
const existe = d => d && (!d.se || d.se(J.S, missoes));
export function resolve(id) { if (existe(NPCS[id])) return id; for (const k in NPCS) if (NPCS[k].de === id && existe(NPCS[k])) return k; return NPCS[id]?.de && existe(NPCS[NPCS[id].de]) ? NPCS[id].de : id; }
const mesmo = (id, n) => id === n.id || id === n.d.de;

export const missoes = {
  feita: id => J.S.feitas.includes(id) || !!J.S.sinais[id],
  ativa: id => !!J.S.miss[id],
  sinalPoe(k, v = 1) { J.S.sinais[k] = v; },
  etapa(id) { const s = J.S.miss[id]; return s ? Q[id].etapas[s.e] : null; },
  ativas() { return Object.keys(J.S.miss).filter(id => Q[id]); },
  podePegar(q) { return !this.ativa(q.id) && !J.S.feitas.includes(q.id) && cond(q.pre); },
  ofertas(npc) { const d = NPCS[npc]; return MISSOES.filter(q => q.de && (q.de === npc || q.de === d?.de) && this.podePegar(q)); },
  lista(tipo) { return MISSOES.filter(q => q.tipo === tipo); },
  trancado(s) { const t = TRANCAS[s.cond]; return t && !cond(t.abre) ? typeof t.txt === 'function' ? t.txt(J.S) : t.txt : null; },
  volta() { const S = J.S, z = J.mundo.atual.id; return S.pedras.includes(z) || !S.pedras.length ? z : null; },

  // ---- começo, avanço e fim
  pega(id, quieto) {
    const S = J.S, q = Q[id]; if (!q || this.ativa(id)) return; S.miss[id] = { e: 0, n: 0, p: [] }; if (!q.oculta) { if (q.tipo === 'principal' && !(S.marcada && Q[S.marcada]?.tipo === 'principal' && S.miss[S.marcada] && S.marcada !== id) || !S.marcada || !S.miss[S.marcada]) S.marcada = id; if (!quieto) { toca('buff', { forca: .6 }); J.ui.missaoNova(q); } } this.inicia(id);
  },
  inicia(id) {
    const st = this.etapa(id), S = J.S, s = S.miss[id]; if (!st) return this.conclui(id); s.n = 0; s.p = []; st.ini?.(this, s); if (st.t === 'lugar' && J.mundo.atual?.id === st.z) return this.avanca(id); this.conta(st, s); if (st.t === 'juntar') { s.n = Math.min(st.n, S.coisas[st.q] || 0); } J.objs?.refaz(); this.cria(id); J.ui.rastro(); this.confere(id);
  },
  // etapas que contam o que já se tem (as quarenta lascas, por exemplo) leem o número verdadeiro
  conta(st, s) { if (st?.conta) s.n = Math.min(st.n || 1, st.conta(J.S)); },
  // inimigos ou chefes que a etapa coloca no mundo
  cria(id) {
    const st = this.etapa(id), s = J.S.miss[id], z = J.mundo.atual; if (!st || !z || (st.z && st.z !== z.id)) return; if (J.inimigos.some(v => v.missao === id && !v.morto)) return;
    if (st.t === 'chefe') { if (s.fora || s.n) return; const mais = Math.max(0, grupoNv() - (st.nv || Q[id].nv)), v = J.jogo.criaChefe(st.q, z, st.x, st.y, { nv: st.nv || Q[id].nv, missao: id, vida: (1 + .09 * mais) * (J.dific || 1) }); v.st.atq *= 1 + .05 * mais; v.st.mag *= 1 + .05 * mais; v.acordado = false; v.est = 'calmo'; v.persegue = 1; v.surge = 0; v.espera = 1; v.escondido = !!st.surge; v.atordoadoMais = 1; }
    else if (st.t === 'matar' && st.cria) { for (const g of st.cria) J.jogo.criaGrupo(z, { ...g, n: g.n || 1, nv: g.nv || Q[id].nv || 1 }, 'm:' + id, { missao: id, elite: g.elite, nome: g.nome }); }
  },
  confere(id) { const st = this.etapa(id), s = J.S.miss[id]; if (!st) return; if (['matar', 'juntar', 'usar', 'ondas', 'fazer'].includes(st.t) && s.n >= (st.n || (st.pts || st.ondas || []).length || 1)) this.avanca(id); else if (st.t === 'sinal' && this.feita(st.q)) this.avanca(id); },
  async avanca(id) {
    const s = J.S.miss[id], q = Q[id]; if (!s || s.indo) return; const st = q.etapas[s.e]; s.indo = 1; try { if (st.ao) await st.ao(this, s); } catch (e) { console.error('missão', id, s.e, e); } delete s.indo; if (!J.S.miss[id]) return; s.e++; delete s.fora; if (s.e >= q.etapas.length) return this.conclui(id); toca('item', { forca: .6 }); this.inicia(id); J.jogo.salva();
  },
  conclui(id) {
    const S = J.S, q = Q[id]; delete S.miss[id]; if (!q.repete) S.feitas.push(id); else S.sinais['fez_' + id] = (S.sinais['fez_' + id] || 0) + 1; let p = q.premio || {}; if (p.fresta) { const n = grupoNv(), l = Math.random() < .14; p = { xp: Math.round(60 + n * n * 3), ouro: 60 + n * 16, coisas: [['minerio', 2 + (n / 6 | 0)], [n > 11 ? 'nucleo' : 'essencia', 1]], sorte: l ? 0 : .5, nv: n }; if (l) { const d = [...J.S.grupo]; p.lenda = 1; } } if (!q.oculta || p.xp) { toca('vitoria', { forca: .7 }); J.ui.missaoFeita(q); } if (p.ouro) J.jogo.ganhaOuro(p.ouro); if (p.xp) this.xpGrupo(p.xp); for (const [c, n] of p.coisas || []) J.jogo.ganhaCoisa(c, n); for (const e of p.equip || []) { const it = typeof e === 'string' ? gera(e, p.nv || q.nv || 1, 3) : gera(e[0], p.nv || q.nv || 1, e[1]); this.espaco(); J.jogo.ganhaEquip(it); } if (p.sorte) this.espaco(), J.jogo.ganhaEquip(sorteiaEquip(Math.max(q.nv || p.nv || 1, grupoNv() - 1) + 1, p.sorte, S.grupo)); if (p.lenda) this.espaco(), J.jogo.ganhaEquip(gera(escolhe(LENDARIOS.filter(b => !BASES[b].de || S.herois[BASES[b].de])), grupoNv() + 1));
    if (S.marcada === id) { const p = k => Q[k].tipo === 'principal' ? 0 : Q[k].oculta ? 2 : 1; S.marcada = this.ativas().sort((a, b) => p(a) - p(b))[0] || null; }   /* a história primeiro, os pedidos depois, as frestas por último */ q.fim?.(this); this.autos(); J.objs?.refaz(); J.ui.rastro(); J.jogo.salva();
  },
  // mochila cheia não engole prêmio de missão: sai a peça mais fraca
  espaco() { const S = J.S, L = S.mochila; if (L.length < 90) return; let i = 0; L.forEach((q, k) => { if (valorDe(q) < valorDe(L[i])) i = k; }); const [q] = L.splice(i, 1), v = valorDe(q); J.jogo.ganhaOuro(v, 1); J.ui.aviso(`Mochila cheia: ${q.nome} virou ${v} moedas.`); },
  xpGrupo(n, quieto) { for (const id in J.S.herois) { const h = J.grupo.find(q => q.id === id); if (h) h.ganhaXp(n); else { const s = J.S.herois[id]; s.reserva = (s.reserva || 0) + n * .7; } } if (!quieto && n > 0) J.ui.xp?.(n); },

  autos() { for (const n of MISSOES) if (n.auto && this.podePegar(n)) this.pega(n.id); },

  // ---- acontecimentos
  retoma() {
    this.autos(); for (const id of this.ativas()) {
      const s = J.S.miss[id], st = this.etapa(id); delete s.indo; delete s.ocup; if (!st) continue;   /* gravado no meio de uma conversa ou de um gesto */ this.conta(st, s); if (st.t === 'ondas' && s.n < st.ondas.length) s.n = 0;   // o desafio recomeça da primeira rodada
      if (st.t === 'chefe' && s.n || st.t === 'falar' && J.S.herois[NPCS[st.npc]?.heroi]) { this.avanca(id); continue; }      // o jogo fechou entre a queda do chefe, ou a entrada do herói no grupo, e a etapa seguinte
      this.cria(id); this.confere(id);
    } J.ui.rastro();
  },
  entrou(z) { ondas = null; this.autos(); for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'lugar' && st.z === z) this.avanca(id); else this.cria(id); } },
  matou(t, v) { for (const id of this.ativas()) { const st = this.etapa(id), s = J.S.miss[id]; if (!st) continue; if (st.t === 'matar' && (st.cria ? v.missao === id : (!st.q || [].concat(st.q).includes(t)) && (!st.z || st.z === v.zona.id) && !v.servo && (!st.elite || v.elite))) { s.n++; J.ui.rastro(1); this.confere(id); } } if (ondas && v.missao === ondas.id) ondas.vivos--; },
  caiu(v) { const id = v.missao, st = this.etapa(id); if (st?.t === 'chefe' && v.chefe) { J.S.miss[id].n = 1; rel.espera(1.9, 1).then(() => this.avanca(id)); } },
  coletou(c, n) { for (const id of this.ativas()) { const st = this.etapa(id), s = J.S.miss[id]; if (st?.t === 'juntar' && st.q === c) { s.n = Math.min(st.n, J.S.coisas[c] || 0); J.ui.rastro(1); this.confere(id); } } },
  usou(t, q) { for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'fazer' && st.q === t && (!st.id || st.id === q)) { const s = J.S.miss[id]; s.n++; this.conta(st, s); J.ui.rastro(1); if (s.n >= (st.n || 1)) this.avanca(id); } } },

  // ---- pontos de uso (alavancas, braseiros, círculos…)
  pontos(z) {
    const L = []; for (const id of this.ativas()) {
      const st = this.etapa(id), s = J.S.miss[id]; if (!st || st.z !== z.id) continue; if (st.t === 'usar') st.pts.forEach((p, i) => { if (s.p[i]) return; const q = z.perto(p[0], p[1]), m = z.m(q.x, q.y), c = z.m(p[0], p[1]); L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1.05, altura: st.altura, cor: st.cor, anel: 1, rotulo: () => p[2] || st.rotulo || 'Usar', usa: async () => { if (s.p[i] || s.ocup) return; s.ocup = 1; try { if (st.gesto !== 0) { J.heroi.a.pose = J.heroi.a.tem('mag') ? 'mag' : 'ga'; J.heroi.ocupado = 'usa'; await rel.espera(st.dur || .55); J.heroi.a.pose = null; J.heroi.ocupado = null; } s.p[i] = 1; s.n++; J.fx.onda(c.x, c.y, st.cor || '#ffd76a', 1.4, .6); J.fx.coluna(c.x, c.y, st.cor || '#ffd76a', .8, 1); toca(st.som || 'cristal'); await st.uso?.(this, i, s, c); } finally { delete s.ocup; } J.objs.refaz(); J.ui.rastro(1); this.confere(id); } }); });
      if (st.t === 'ondas' && !(ondas && ondas.id === id)) { const q = z.perto(st.x, st.y), m = z.m(q.x, q.y); L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: 1.3, anel: 1, cor: st.fenda ? '#b47cff' : '#ff9a5a', fenda: st.fenda, ic: st.fenda ? J.objs.fenda(m, z) : null, luz: st.fenda ? [.7, .4, 1, 2] : null, rotulo: () => st.rotulo || 'Começar o desafio', usa: () => this.comecaOndas(id) }); }
    } return L;
  },
  async comecaOndas(id) {
    const st = this.etapa(id), z = J.mundo.atual, s = J.S.miss[id]; if (ondas || !st) return; ondas = { id, vivos: 0 }; J.objs.refaz(); toca('trompa'); const N = st.ondas.length;
    for (let i = 0; i < N; i++) { J.ui.nomeGrande(st.titulo || 'Onda', `${i + 1} de ${N}`); await rel.espera(1.6); if (!ondas || ondas.id !== id) return; for (const g0 of st.ondas[i]) { const g = st.fenda ? { ...g0, nv: grupoNv() + 1 } : g0, R = J.jogo.criaGrupo(z, { ...g, x: g.x ?? st.x + sorte(-110, 110), y: g.y ?? st.y + sorte(-70, 70) }, 'o:' + id, { missao: id, elite: g.elite, nome: g.nome, desperto: 1, fixoNv: st.fenda }); ondas.vivos += R.length; for (const v of R) { v.a.alfa = 0; rel.anima(.5, k => v.a.alfa = k); J.fx.fumo(v.x, v.y - .4, '#6a4a9a', { n: 3, tam: .7, dur: .7 }); v.surge = .6; v.persegue = 1; rel.espera(.6).then(() => v.acorda(1)); } } while (ondas && ondas.id === id && J.inimigos.some(v => v.missao === id && !v.morto)) await rel.espera(.4); if (!ondas || ondas.id !== id) return; s.n = i + 1; J.ui.rastro(1); toca('nivel', { forca: .5 }); for (const h of vivos()) h.hp = Math.min(h.st.hp, h.hp + h.st.hp * .25); }
    ondas = null; this.avanca(id);
  },
  depoisDaQueda() { ondas = null; J.inimigos = J.inimigos.filter(v => !v.missao); for (const id of this.ativas()) { const s = J.S.miss[id], st = this.etapa(id); if (st?.t === 'ondas') s.n = 0; this.cria(id); } J.objs.refaz(); J.ui.rastro(); },

  // que inimigos servem para esta etapa, e quais as missões ativas pedem agora neste lugar
  quem(st) { return new Set(st.t === 'matar' ? [].concat(st.q || Object.keys(INIMIGOS)) : Object.keys(INIMIGOS).filter(k => INIMIGOS[k].saque?.some(q => q[0] === st.q))); },
  procura(z) { const R = new Set(); for (const id of this.ativas()) { const st = this.etapa(id); if (st && !st.cria && (st.t === 'matar' || st.t === 'juntar') && (!st.z || st.z === z)) for (const t of this.quem(st)) R.add(t); } return R; },

  // ---- para onde ir
  alvoDe(id) {
    const st = this.etapa(id), s = J.S.miss[id]; if (!st) return null; if (st.t === 'falar') { const n = NPCS[resolve(st.npc)]; return n ? { z: n.z, x: n.x, y: n.y, npc: st.npc } : null; } if (st.t === 'usar') { const i = st.pts.findIndex((p, k) => !s.p[k]); return i < 0 ? null : { z: st.z, x: st.pts[i][0], y: st.pts[i][1], semAnel: 1 }; } if (st.t === 'ondas') return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; if (st.t === 'chefe' || st.t === 'ir') return { z: st.z, x: st.x, y: st.y, r: st.r, semAnel: st.t === 'chefe' }; if (st.t === 'lugar') return { z: st.z, x: LUGARES[st.z].volta[0], y: LUGARES[st.z].volta[1], semAnel: 1 }; if (st.cria && st.cria[0]) { const v = J.inimigos.filter(q => q.missao === id && !q.morto && (!st.elite || q.elite)).sort((a, b) => dist(a, J.heroi) - dist(b, J.heroi))[0]; if (v) { const p = v.zona.p(v.x, v.y); return { z: v.zona.id, x: p.x, y: p.y, semAnel: 1 }; } return { z: st.z, x: st.cria[0].x, y: st.cria[0].y, semAnel: 1 }; }
    const cur = J.mundo.atual; if ((st.t === 'matar' || st.t === 'juntar') && cur && (!st.z || st.z === cur.id)) {
      const quer = this.quem(st), h = J.heroi, perto = L => L.sort((a, b) => dist(a, h) - dist(b, h))[0], v = perto([...J.inimigos.filter(q => !q.morto && !q.missao && quer.has(q.id)), ...(st.t === 'juntar' ? J.objs.lista.filter(o => o.tipo === 'erva' && o.coisa === st.q) : [])]); if (v) { const p = cur.p(v.x, v.y); return { z: cur.id, x: p.x, y: p.y, semAnel: 1 }; }
      const g = (cur.l.inimigos || []).map((g, i) => ({ g, t: J.S.limpos[cur.id + i] || 0 })).filter(q => (quer.has(q.g.t) || quer.has(q.g.com)) && (!q.g.cond || this.feita(q.g.cond))).sort((a, b) => a.t - b.t)[0]; if (g) return { z: cur.id, x: g.g.x, y: g.g.y, semAnel: 1, espera: 1 };   // ninguém agora: onde o próximo bando sai do mato
    } if (st.x !== undefined) return { z: st.z, x: st.x, y: st.y, r: st.r, semAnel: st.t !== 'ir' }; if (st.z) return { z: st.z, x: LUGARES[st.z].volta[0], y: LUGARES[st.z].volta[1], semAnel: 1 }; return st.onde ? { z: st.onde[0], x: st.onde[1], y: st.onde[2], semAnel: 1 } : null;
  },
  // a missão marcada (ou outra em curso) pede este item?
  pede(c) { return this.ativas().some(id => { const st = this.etapa(id); return st?.t === 'juntar' && st.q === c; }); },
  alvo() { const id = J.S?.marcada; return id && J.S.miss[id] ? this.alvoDe(id) : null; },
  // ponto no lugar atual para onde a seta deve apontar
  seta() { const a = this.alvo(), z = J.mundo.atual; if (!a || !z) return null; if (a.z === z.id) return z.m(a.x, a.y); const r = rota(z.id, a.z); if (!r || !r[0]) return null; const s = r[0].sai, c = (s.i + s.f) / 2; return z.m(s.lado === 'd' ? 1340 : s.lado === 'e' ? 4 : c, s.lado === 'c' ? 4 : s.lado === 'b' ? 752 : c); },
  textoEtapa(id) { const st = this.etapa(id), s = J.S.miss[id]; if (!st) return ''; const n = st.n || (st.pts || []).length || (st.ondas || []).length; return (typeof st.txt === 'function' ? st.txt(J.S) : st.txt) + (n > 1 && ['matar', 'juntar', 'usar', 'ondas', 'fazer'].includes(st.t) ? ` (${Math.min(s.n, n)}/${n})` : '') + (id === J.S.marcada && this.falta ? '. Mais um bando já vem' : ''); },

  // ---- vigia o tempo todo
  quadro() {
    if (J.t > (this.prx || 0)) { this.prx = J.t + 1; const f = !!this.alvo()?.espera; if (f !== !!this.falta) { this.falta = f; J.ui.rastro(); } }
    const z = J.mundo.atual, h = J.heroi; if ((this._v = (this._v || 0) + 1) % 6 || J.trava) return; for (const id of this.ativas()) {
      const st = this.etapa(id), s = J.S.miss[id]; if (!st || s.indo) continue; if (st.t === 'ir' && st.z === z.id) { const m = z.m(st.x, st.y); if (distE(m, h) < (st.r || .9) + .2) this.avanca(id); } else if (st.t === 'chefe' && st.z === z.id && !J.chefe && !J.cena) { const v = J.inimigos.find(q => q.missao === id && q.chefe && !q.morto); if (v && distE(v, h) < (st.raio || 3.6)) this.abreChefe(id, st, v); }
    }
  },
  async abreChefe(id, st, v) {
    J.chefe = v; if (st.fala && !J.S.sinais['viu_' + id]) { J.S.sinais['viu_' + id] = 1; await this.cena(async c => { c.foco(v.x, v.y - v.a.alto * .4, 1.12); if (v.escondido) { v.escondido = false; v.a.alfa = 0; J.fx.fumo(v.x, v.y - .5, v.cor, { n: 10, tam: 1.4, dur: 1.2, espalha: 1 }); toca('sombra'); rel.anima(.8, k => v.a.alfa = k); await c.espera(.7); } await c.fala(st.fala); }); } v.escondido = false; v.a.alfa = 1; toca('rugido'); J.mundo.treme(.08); v.a.estica(1.15, .9, .5); J.ui.chefe(v); v.acorda(1); v.espera = 0; v.surge = .7; J.jogo.musica(); J.ui.nomeGrande(v.nome, v.d.sub, 1);
  },

  // ---- cenas
  async cena(fn) { J.cena = 1; J.trava = 1; J.ui.cinema(true); try { await fn({ fala: L => this.fala(L), espera: s => rel.espera(s), foco: (x, y, z) => { J.foco = { x, y }; J.mundo.cam.alvoZoom = z || 1; }, solta: () => { J.foco = null; J.mundo.cam.alvoZoom = J.zoomBase; }, ponto: (x, y) => J.mundo.atual.m(x, y) }); } catch (e) { console.error('cena', e); } J.foco = null; J.mundo.cam.alvoZoom = J.zoomBase; J.ui.cinema(false); J.cena = 0; J.trava = 0; },
  // linhas: [quem, expressão, texto] ou { op: [[texto, resposta|função], …] } ; quem pode ser '?orc' = só se estiver na companhia
  async fala(L) { const S = J.S; L = typeof L === 'function' ? L(S, this) : L; const R = L.filter(l => l && (!Array.isArray(l) || l[0][0] !== '?' || S.herois[l[0].slice(1)])).map(l => Array.isArray(l) && l[0][0] === '?' ? [l[0].slice(1), ...l.slice(1)] : l); if (R.length) return J.ui.fala(R); },
  sinal(npc) { for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'falar' && resolve(st.npc) === npc) return { s: '?', c: Q[id].tipo === 'principal' ? '#ffd76a' : '#9fe4ff' }; } const o = this.ofertas(npc)[0]; return o ? { s: '!', c: o.tipo === 'principal' ? '#ffd76a' : '#9fe4ff' } : null; },
  async conversa(n) {
    const d = n.d, S = J.S; if (J.cena || J.trava) return; toca('ui_toque'); n.a.vira = J.heroi.x > n.x ? 1 : -1;
    for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'falar' && mesmo(st.npc, n)) { if (st.leva) { const f = st.leva.find(([c, k]) => (S.coisas[c] || 0) < k); if (f) { const k = f[1] - (S.coisas[f[0]] || 0), s = S.miss[id], a = Q[id].etapas[s.e - 1]; await this.cena(c => c.fala(st.falta || [[n.id, '', `Ainda falta${k > 1 ? 'm' : ''} ${k}: ${COISAS[f[0]].n}.`]])); if (a?.t === 'juntar' && a.q === f[0]) { s.e--; this.inicia(id); J.jogo.salva(); } return; } } await this.cena(async c => { c.foco((n.x + J.heroi.x) / 2, n.y - .5, 1.15); await c.fala(st.fala); }); for (const [c, k] of st.leva || []) S.coisas[c] = Math.max(0, (S.coisas[c] || 0) - k); await this.avanca(id); return; } }
    const of = this.ofertas(n.id).find(q => !((S.sinais['rec_' + q.id] || 0) > S.tempo)); if (of) { let r = 1; await this.cena(async c => { c.foco((n.x + J.heroi.x) / 2, n.y - .5, 1.15); if (of.oferta) await c.fala(of.oferta); if (of.tipo !== 'principal') r = await J.ui.escolhe(n, of.nome, [['Aceitar', 1], ['Agora não', 0]], of); }); if (r) this.pega(of.id); else { S.sinais['rec_' + of.id] = S.tempo + 100; if (d.servico) J.ui.servico(d.servico, n); } return; }
    const L = CONVERSAS[n.id] || [], ok = L.filter(q => cond(q.se)), q = ok.length ? ok[(S.sinais['c_' + n.id] = (S.sinais['c_' + n.id] || 0) + 1) % ok.length] : null; const fl = q ? q.f : [[n.id, '', d.fala || 'Boa estrada.']]; if (d.servico) { J.ui.servico(d.servico, n, fl[0][2]); return; } await this.cena(async c => { c.foco((n.x + J.heroi.x) / 2, n.y - .5, 1.1); await c.fala(fl); });
  },
  // junta um herói à companhia
  async recruta(id, nv) { const S = J.S; if (S.herois[id]) return; const m = Math.max(...Object.values(S.herois).map(h => h.nv)), onde = J.npcs.find(n => n.d.heroi === id); S.herois[id] = novoHeroi(id, Math.max(nv || 1, m - 1)); if (S.grupo.length < 3) S.grupo.push(id); await J.jogo.montaGrupo(); const h = J.grupo.find(q => q.id === id); if (h && onde) { h.poeXY(onde.x, onde.y); h.a.vira = onde.a.vira; } toca('vitoria', { forca: .8 }); J.ui.recrutou(id); J.objs?.refaz(); },
};
