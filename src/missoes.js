// Motor de missões: etapas, conversas, sinais, prêmios. O conteúdo está em dados/historia.js.
import { lampada } from './lampada.js';
import { J, vivos, toca } from './ctx.js';
import { rel, E, dist, sorte, escolhe } from './tempo.js';
import { distE, YV } from './combate.js';
import { MISSOES, NPCS, TRANCAS, CONVERSAS } from './dados/historia.js';
import { COISAS, BASES, LENDARIOS, gera, sorteiaEquip, valorDe } from './dados/itens.js';
import { LUGARES, rota } from './dados/lugares.js';
import { entrega, recebe } from './dados/cantos.js';
import { INIMIGOS } from './dados/inimigos.js';
import { HEROIS, xpPara } from './dados/herois.js';
import { descansou } from './heroi.js';
import { traz } from './mais.js';
import { caminho } from './caminho.js';
import { ETAPAS, respira, viva, abre, limpaEtapa, limpaTudo, some, bando } from './etapas.js';
import { Aliado, Figurante, Chama, Enfeite } from './aliado.js';
import { Guarda } from './tropa.js';
import { balao, calaBaloes } from './balao.js';
import { minijogo } from './jogos.js';
import { acampa } from './acampa.js';
import { GENTE } from './dados/gente.js';
export { NPCS };
export const Q = Object.fromEntries(MISSOES.map(q => [q.id, q]));
// missão de classe: só vale enquanto Auren estiver naquela classe
const daClasse = q => !q.cl || J.S?.herois.guerreiro?.cl === q.cl;
const cond = c => !c || (typeof c === 'function' ? c(J.S, missoes) : [].concat(c).every(k => k[0] === '!' ? !missoes.feita(k.slice(1)) : missoes.feita(k)));
let ondas = null;
// figuras de uma etapa: as fixas e as que mudam quando o ponto é usado (gaiola que abre, barricada que fica). `ate`: fica até o fim da conversa
const figura = (g, z) => g.fogo ? new Chama(g, z) : g.icone ? new Enfeite(g, z) : new (g.tropa ? Guarda : Figurante)(g.arte || GENTE[g.quem]?.arte || g.quem, g.x, g.y, { ...GENTE[g.quem], ...g, id: g.id || g.quem }, z);
function peca(r, st, i, z, feito) { const P = r.pc ??= [], fica = (P[i] || []).filter(f => { if (f.o.ate && feito) return 1; f.tira(); }), L = (feito ? st.pecas.depois : st.pecas.antes)?.(i, st.pts[i]) || []; P[i] = [...fica, ...L.map(g => { const f = figura({ x: st.pts[i][0], y: st.pts[i][1], solto: 1, ...g }, z); r.figs.push(f); if (feito) f.a.estica?.(1.25, .75, .35); return f; })]; }
export const grupoNv = () => Math.max(1, ...J.grupo.map(h => h.s.nv));
// missões de ordem livre (`terra`) acompanham o grupo; `nivel` no prêmio é a parte de um nível que a missão vale
export const nvDe = q => J.S?.mais ? Math.max(q.nv || 1, grupoNv()) : q.terra || q.segue ? Math.max(q.nv || 1, Math.min(J.S ? grupoNv() : 1, (q.nv || 1) + (q.folga || 20))) : q.nv || 1;
export function premioDe(q) { let p = q.premio || {}; if (!p.nivel && J.S?.mais && p.xp) p = { ...p, nivel: q.tipo === 'principal' ? .5 : .35 }; if (!p.nivel) return p; const n = nvDe(q), g = Math.max(n, grupoNv()), k = Math.max(.4, Math.min(1, 1 - (g - 13) * .033)); /* os níveis altos chegam mais devagar, para durar até o fim da história */ return { ...p, xp: Math.round(xpPara(g) * p.nivel * k / 10) * 10, ouro: Math.round((p.ouro || 0) * (1 + (n - (q.nv || 1)) * .05) / 5) * 5 }; }
// quem está de pé hoje no lugar de um morador que se mudou (Nina do Vale para Valdoro)
const existe = d => d && (missoes.mudado(d.id) || !d.se || d.se(J.S, missoes));
const casa = z => LUGARES[z]?.pai || z;                  // um interior pertence à terra onde fica a porta
export function resolve(id) { if (existe(NPCS[id])) return id; for (const k in NPCS) if (NPCS[k].de === id && existe(NPCS[k])) return k; return NPCS[id]?.de && existe(NPCS[NPCS[id].de]) ? NPCS[id].de : id; }
const mesmo = (id, n) => id === n.id || id === n.d.de;
const CONTEUDO = 10;      // versão da história: jogos salvos antes dela passam por `velho`
const PREM = ['matar', 'juntar', 'usar', 'ondas', 'fazer'];

// ponto sem volta: depois que alguém entrou no grupo ou um presente único foi entregue, a missão recomeça dali
const UNICO = /\.(recruta|ganhaCoisa|ganhaEquip)\(/, fonte = (o, n = 0) => { let r = ''; if (o && n < 4) for (const k of Object.keys(o)) { const d = Object.getOwnPropertyDescriptor(o, k), v = d.get || d.value; if (typeof v === 'function') r += v; else if (v && typeof v === 'object') r += fonte(v, n + 1); } return r; };
export const inicioDe = (q, e) => { for (let i = Math.min(e, q.etapas.length); i-- > 0;) if (UNICO.test(fonte(q.etapas[i]))) return i + 1; return 0; };

export const missoes = {
  feita: id => J.S.feitas.includes(id) || !!J.S.sinais[id],
  ativa: id => !!J.S.miss[id],
  sinalPoe(k, v = 1) { J.S.sinais[k] = v; },
  etapa(id) { const s = J.S.miss[id]; return s ? Q[id].etapas[s.e] : null; },
  ativas() { return Object.keys(J.S.miss).filter(id => Q[id] && daClasse(Q[id])); },
  // Auren mudou de classe: a missão da outra classe sai de cena (o que já foi feito fica guardado) e a da nova entra
  trocouClasse() {
    const S = J.S, era = Q[S.marcada]?.cl; if (ondas && !daClasse(Q[ondas.id])) ondas = null; for (const id in viva) if (Q[id] && !daClasse(Q[id])) limpaEtapa(id); J.inimigos = J.inimigos.filter(v => !(v.missao && Q[v.missao] && !daClasse(Q[v.missao])));
    this.autos(); const L = this.ativas(); if (era || !L.includes(S.marcada)) S.marcada = era && L.find(i => Q[i].cl) || L.filter(i => !Q[i].oculta).sort((a, b) => (Q[b].tipo === 'principal') - (Q[a].tipo === 'principal'))[0] || null;
    this.acerta(); for (const id of L) if (Q[id].cl) { const s = S.miss[id], st = this.etapa(id); delete s.indo; delete s.ocup; if (st?.t === 'ondas') s.n = 0; if (st) { this.cria(id); this.confere(id); } } J.objs?.refaz(); J.ui.rastro(1); J.jogo.salva();
  },
  podePegar(q) { return daClasse(q) && !this.ativa(q.id) && !J.S.feitas.includes(q.id) && cond(q.pre); },
  ofertas(npc) { const d = NPCS[npc]; return MISSOES.filter(q => q.de && (q.de === npc || q.de === d?.de) && this.podePegar(q)); },
  lista(tipo) { return MISSOES.filter(q => q.tipo === tipo); },
  trancado(s) { const t = TRANCAS[s.cond]; return t && !cond(t.abre) ? typeof t.txt === 'function' ? t.txt(J.S) : t.txt : null; },
  volta() { const S = J.S, z = J.mundo.atual.id; return S.pedras.includes(z) || !S.pedras.length ? z : null; },

  // ---- começo, avanço e fim
  pega(id, quieto) {
    const S = J.S, q = Q[id]; if (!q || this.ativa(id)) return; S.miss[id] = { e: 0, n: 0, p: [] }; if (!q.oculta) { if (q.tipo === 'principal' && !(S.marcada && Q[S.marcada]?.tipo === 'principal' && S.miss[S.marcada] && S.marcada !== id) || !S.marcada || !S.miss[S.marcada]) S.marcada = id; if (!quieto && !q.quieta) { toca('buff', { forca: .6 }); J.ui.missaoNova(q); } } this.inicia(id);
  },
  inicia(id) {
    const st = this.etapa(id), S = J.S, s = S.miss[id]; if (!st) return this.conclui(id); if (st.se && !st.se(S, this)) { s.e++; return this.inicia(id); } s.n = 0; s.p = []; delete s.v; st.ini?.(this, s); if (st.t === 'lugar' && J.mundo.atual?.id === st.z) return this.avanca(id); this.conta(st, s); if (st.t === 'juntar') { s.n = Math.min(st.n, S.coisas[st.q] || 0); } this.acerta(); this.cria(id); J.objs?.refaz(); J.ui.rastro(); this.confere(id);
  },
  // perdeu nesta missão? os inimigos dela voltam um pouco mais cansados
  cansa: id => Q[id].oculta || Q[id].repete ? 1 : 1 - .09 * Math.min(4, J.S.sinais['caiu_' + id] || 0),
  // etapas que contam o que já se tem (as quarenta lascas, por exemplo) leem o número verdadeiro
  conta(st, s) { if (st?.conta) s.n = Math.min(st.n || 1, st.conta(J.S)); },
  // nível de um chefe ou de um duelo: nas terras de ordem livre, `nv` é só a referência das medidas dele
  doNivel(id, st) { const q = Q[id], n = st.nv || q.nv || 1; return q.terra || q.segue || J.S.mais ? { nv: Math.max(n, nvDe(q)), ref: n } : { nv: n }; },
  // inimigos ou chefes que a etapa coloca no mundo
  cria(id) {
    const st = this.etapa(id), s = J.S.miss[id], z = J.mundo.atual; if (!st || !z || (st.z && st.z !== z.id)) return; const T = ETAPAS[st.t]; if ((T || st.figs || st.pecas || st.bocas) && !viva[id]) { const r = abre(id); for (const g of st.figs || []) r.figs.push(figura(g, z)); if (st.pecas) st.pts.forEach((p, i) => peca(r, st, i, z, s.p[i])); T?.cria?.(this, id, st, s, r, z); if (st.bocas) respira.cria(st, r, z); } if (T || J.inimigos.some(v => v.missao === id && !v.morto && (st.t !== 'chefe' || v.chefe))) return;   /* resto da etapa anterior não impede o chefe de nascer */
    if (st.t === 'chefe') { if (s.fora || s.n) return; const aj = this.cansa(id), v = J.jogo.criaChefe(st.q, z, st.x, st.y, { ...this.doNivel(id, st), missao: id, vida: aj * (st.vida || 1), forca: aj * (st.forca || 1) });   /* perdeu para ele? volta um pouco mais cansado */ v.acordado = false; v.est = 'calmo'; v.persegue = 1; v.surge = 0; v.espera = 1; v.escondido = !!st.surge; v.atordoadoMais = 1; if (st.fase) v.falaFase = f => st.fase(this, v, f); }
    else if (st.t === 'matar' && st.cria) { for (const g of st.cria) J.jogo.criaGrupo(z, { ...g, n: g.n || 1, nv: g.nv || Q[id].nv || 1 }, 'm:' + id, { missao: id, elite: g.elite, nome: g.nome, cansa: this.cansa(id) }); }
  },
  confere(id) { const st = this.etapa(id), s = J.S.miss[id]; if (!st) return; if (PREM.includes(st.t) && s.n >= (st.n || (st.pts || st.ondas || []).length || 1)) this.avanca(id); else if (st.t === 'sinal' && this.feita(st.q)) this.avanca(id); },
  async avanca(id) {
    const s = J.S.miss[id], q = Q[id]; if (!s || s.indo) return; const st = q.etapas[s.e]; s.indo = 1; try { if (st.ao) await st.ao(this, s); } catch (e) { console.error('missão', id, s.e, e); } delete s.indo; if (J.S.miss[id] !== s) return; limpaEtapa(id); s.e++; delete s.fora; delete s.q; if (s.e >= q.etapas.length) return this.conclui(id); toca('item', { forca: .6 }); this.inicia(id); J.jogo.salva();
  },
  conclui(id) {
    const S = J.S, q = Q[id]; limpaEtapa(id); delete S.miss[id]; if (!q.repete) S.feitas.push(id); else S.sinais['fez_' + id] = (S.sinais['fez_' + id] || 0) + 1; let p = premioDe(q); const nq = nvDe(q); if (p.fresta) { const n = grupoNv(), l = Math.random() < .14; p = { xp: Math.round(60 + n * n * 3), ouro: 60 + n * 16, coisas: [['minerio', 2 + (n / 6 | 0)], [n > 11 ? 'nucleo' : 'essencia', 1]], sorte: l ? 0 : .5, nv: n }; if (l) { const d = [...J.S.grupo]; p.lenda = 1; } } if (!q.oculta && !q.quieta || p.xp) { toca('vitoria', { forca: .7 }); J.ui.missaoFeita(q, p); } if (p.ouro) J.jogo.ganhaOuro(p.ouro); if (p.xp) this.xpGrupo(p.xp); for (const [c, n] of p.coisas || []) J.jogo.ganhaCoisa(c, n); for (const e of p.equip || []) { const it = typeof e === 'string' ? gera(e, p.nv || nq, 3) : gera(e[0], p.nv || nq, e[1]); this.espaco(); J.jogo.ganhaEquip(it); } if (p.sorte) this.espaco(), J.jogo.ganhaEquip(sorteiaEquip(Math.max(nq, p.nv || 1, grupoNv() - 1) + 1, p.sorte, S.grupo)); if (p.lenda) this.espaco(), J.jogo.ganhaEquip(gera(escolhe(LENDARIOS.filter(b => !BASES[b].de || S.herois[BASES[b].de])), grupoNv() + 1));
    const era = S.marcada === id, tinha = this.ativas(); if (era) S.marcada = null; q.fim?.(this); this.autos();
    if (era) { const p = k => Q[k].tipo === 'principal' ? 0 : Q[k].oculta ? 2 : 1, L = this.ativas(); S.marcada = L.find(k => !tinha.includes(k) && p(k) === 0) || L.sort((a, b) => p(a) - p(b))[0] || null; }   // segue a mesma estrada; senão a história, os pedidos e, por último, as frestas
    if (q.terra && q.tipo === 'principal' && S.miss) { const T = MISSOES.filter(n => n.terra && n.tipo === 'principal' && S.miss[n.id]); if (T.length && !T.some(n => !tinha.includes(n.id))) rel.espera(5).then(() => J.ui.terras(T)); }   // acabou uma terra: mostra as estradas que faltam
    this.acerta(); J.objs?.refaz(); J.ui.rastro(); J.jogo.salva();
  },
  // mochila cheia não engole prêmio de missão: sai a peça mais fraca
  espaco() { const S = J.S, L = S.mochila; if (L.length < 90) return; let i = 0; L.forEach((q, k) => { if (valorDe(q) < valorDe(L[i])) i = k; }); const [q] = L.splice(i, 1), v = valorDe(q); J.jogo.ganhaOuro(v, 1); J.ui.aviso(`Mochila cheia: ${q.nome} virou ${v} moedas.`); },
  xpGrupo(n, quieto) { for (const id in J.S.herois) { const h = J.grupo.find(q => q.id === id); if (h) h.ganhaXp(n); else { descansou(J.S.herois[id], n * .7); } } if (!quieto && n > 0) { J.ui.xp?.(n); } },

  autos() {
    const L = MISSOES.filter(n => n.auto && this.podePegar(n)), T = L.filter(n => n.terra); for (const n of L) this.pega(n.id, T.length > 2 && n.terra);
    if (T.length > 2) { toca('buff', { forca: .6 }); J.ui.terras(T); }   // cinco estradas de uma vez: um aviso só
  },

  // ---- acontecimentos
  retoma() {
    if (J.S.sozinho && !this.ativas().some(id => this.etapa(id)?.t === 'furtivo' || this.etapa(id)?.solo)) this.junta(); this.autos(); this.acerta(); const S = J.S; if (!S.marcada || !this.ativas().includes(S.marcada)) S.marcada = this.ativas().filter(id => !Q[id].oculta).sort((a, b) => (Q[b].tipo === 'principal') - (Q[a].tipo === 'principal'))[0] || null; J.ui.rastro(); for (const id of this.ativas()) {
      const s = J.S.miss[id], st = this.etapa(id); delete s.indo; delete s.ocup; if (!st) continue;   /* gravado no meio de uma conversa ou de um gesto */ this.conta(st, s); if (st.t === 'ondas' && s.n < st.ondas.length) s.n = 0;   // o desafio recomeça da primeira rodada
      if (st.t === 'chefe' && s.n || st.t === 'falar' && J.S.herois[NPCS[st.npc]?.heroi]) { this.avanca(id); continue; }      // o jogo fechou entre a queda do chefe, ou a entrada do herói no grupo, e a etapa seguinte
      if (st.viva) st.ini?.(this, s); this.cria(id); this.confere(id);   // viva: o que a etapa mostra o tempo todo volta com o salvamento
    } J.objs?.refaz(); J.ui.rastro();
  },
  // ponto de uso que uma cena ou um chefe põe no mapa por um tempo; e o que desfazer se o grupo sair dali
  extra: [], aoSair: [], poePonto(o) { const p = { tipo: 'ponto', raio: 1.15, anel: 1, ...o }; this.extra.push(p); J.podeUsar = 1; J.objs.refaz(); J.ui.rastro(); return () => { const i = this.extra.indexOf(p); if (i < 0) return; this.extra.splice(i, 1); J.podeUsar = this.extra.length ? 1 : 0; J.objs.refaz(); J.ui.rastro(); }; },
  saiu() { J.gancho?.cai(); J.pista?.cai(); ondas = null; for (const q of this.aoSair.splice(0)) q(); this.extra.length = 0; J.podeUsar = 0; limpaTudo(); for (const a of J.aliados.slice()) a.sai = 1; J.aliados.length = 0; for (const f of J.figuras.slice()) f.tira(); calaBaloes(); },
  entrou(z) { ondas = null; this.autos(); this.acerta(); for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'lugar' && st.z === z) this.avanca(id); else this.cria(id); } },
  matou(t, v) { for (const id of this.ativas()) { const st = this.etapa(id), s = J.S.miss[id]; if (!st) continue; if (st.t === 'matar' && (st.cria ? v.missao === id : (!st.q || [].concat(st.q).includes(t)) && (!st.z || st.z === v.zona.id) && !v.servo && (!st.elite || v.elite))) { s.n++; st.uso?.(this, s.n, v); J.ui.rastro(1); this.confere(id); } } if (ondas && v.missao === ondas.id) ondas.vivos--; },
  caiu(v) { const id = v.missao, st = this.etapa(id); if (st?.t === 'chefe' && v.chefe) { const s = J.S.miss[id]; s.n = 1; rel.espera(1.9, 1).then(() => J.S?.miss[id] === s && this.avanca(id)); } },
  coletou(c, n) { for (const id of this.ativas()) { const st = this.etapa(id), s = J.S.miss[id]; if (st?.t === 'juntar' && st.q === c) { s.n = Math.min(st.n, J.S.coisas[c] || 0); J.ui.rastro(1); this.confere(id); } } },
  usou(t, q) { for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'fazer' && st.q === t && (!st.id || st.id === q)) { const s = J.S.miss[id]; s.n++; this.conta(st, s); J.ui.rastro(1); if (s.n >= (st.n || 1)) this.avanca(id); } } },

  // ---- pontos de uso (alavancas, braseiros, círculos…)
  pontos(z) {
    const L = this.extra.slice(); for (const id of this.ativas()) {
      const st = this.etapa(id), s = J.S.miss[id]; if (!st || st.z !== z.id) continue; const T = ETAPAS[st.t]; if (T?.pontos && viva[id]) L.push(...T.pontos(this, id, st, s, viva[id], z)); if (st.t === 'usar') st.pts.forEach((p, i) => { if (s.p[i]) return; const q = z.perto(p[0], p[1]), m = z.m(q.x, q.y), c = z.m(p[0], p[1]); L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: st.raio || 1.05, altura: st.altura, cor: st.cor, anel: 1, rotulo: () => p[2] || st.rotulo || 'Usar', usa: async () => { if (s.p[i] || s.ocup) return; s.ocup = 1; try { if (st.gesto !== 0) { J.heroi.a.pose = J.heroi.a.tem('mag') ? 'mag' : 'ga'; J.heroi.ocupado = 'usa'; await rel.espera(st.dur || .55); J.heroi.a.pose = null; J.heroi.ocupado = null; } s.p[i] = 1; s.n++; J.fx.onda(c.x, c.y, st.cor || '#ffd76a', 1.4, .6); J.fx.coluna(c.x, c.y, st.cor || '#ffd76a', .8, 1); toca(st.som || 'cristal'); const r = viva[id]; if (st.pecas && r) peca(r, st, i, z, 1); await st.uso?.(this, i, s, c); if (r?.on) for (const f of r.pc?.[i]?.filter(f => f.o.ate) || []) f.some('leve'); } finally { delete s.ocup; } J.objs.refaz(); J.ui.rastro(1); this.confere(id); } }); });
      if (st.t === 'ondas' && !(ondas && ondas.id === id)) { const q = z.perto(st.x, st.y), m = z.m(q.x, q.y); L.push({ tipo: 'ponto', x: m.x, y: m.y, raio: 1.3, anel: 1, cor: st.fenda ? '#b47cff' : '#ff9a5a', fenda: st.fenda, ic: st.fenda ? J.objs.fenda(m, z) : null, luz: st.fenda ? [.7, .4, 1, 2] : null, rotulo: () => st.rotulo || 'Começar o desafio', usa: () => this.comecaOndas(id) }); }
    } return L;
  },
  async comecaOndas(id) {
    const st = this.etapa(id), z = J.mundo.atual, s = J.S.miss[id]; if (ondas || !st) return; ondas = { id, vivos: 0 }; J.objs.refaz(); toca('trompa'); const N = st.ondas.length;
    for (let i = 0; i < N; i++) { J.ui.nomeGrande(st.titulo || 'Onda', `${i + 1} de ${N}`); await rel.espera(1.6); if (!ondas || ondas.id !== id) return; for (const g0 of st.ondas[i]) { const g = st.fenda ? { ...g0, nv: grupoNv() + 1 } : g0, R = J.jogo.criaGrupo(z, { ...g, x: g.x ?? st.x + sorte(-110, 110), y: g.y ?? st.y + sorte(-70, 70) }, 'o:' + id, { missao: id, elite: g.elite, nome: g.nome, desperto: 1, fixoNv: st.fenda, cansa: this.cansa(id) }); ondas.vivos += R.length; for (const v of R) { v.a.alfa = 0; rel.anima(.5, k => v.a.alfa = k); J.fx.fumo(v.x, v.y - .4, '#6a4a9a', { n: 3, tam: .7, dur: .7 }); v.surge = .6; v.persegue = 1; rel.espera(.6).then(() => v.acorda(1)); } } while (ondas && ondas.id === id && J.inimigos.some(v => v.missao === id && !v.morto)) await rel.espera(.4); if (!ondas || ondas.id !== id) return; s.n = i + 1; J.ui.rastro(1); toca('nivel', { forca: .5 }); for (const h of vivos()) h.hp = Math.min(h.st.hp, h.hp + h.st.hp * .25); }
    ondas = null; this.avanca(id);
  },
  // o grupo caiu: a missão em que ele estava volta ao começo. Nível, itens e moedas ficam
  emQual(ch, L) { const z = J.mundo.atual, aqui = id => { const st = this.etapa(id); return st && (!st.z || casa(st.z) === casa(z.id)); }; return [ch?.missao, ...L.map(v => v.missao), J.S.marcada].find(id => id && this.ativa(id) && aqui(id)) || null; },
  zera(id) { const s = J.S.miss[id]; if (Q[id] && s) J.S.miss[id] = { e: inicioDe(Q[id], s.e), n: 0, p: [] }; },
  async depoisDaQueda(id) {
    this.saiu(); J.inimigos = J.inimigos.filter(v => !v.missao); const S = J.S; this.zera(id);
    if (S.sozinho && !this.ativas().some(k => this.etapa(k)?.t === 'furtivo' || this.etapa(k)?.solo)) await this.junta(); this.acerta(); for (const k of this.ativas()) { const s = S.miss[k], st = this.etapa(k); if (k === id) { this.inicia(k); continue; } if (st?.t === 'ondas') s.n = 0; this.cria(k); } J.objs.refaz(); J.ui.rastro();
  },

  // que inimigos servem para esta etapa, e quais as missões ativas pedem agora neste lugar
  quem(st) { return new Set(st.t === 'matar' ? [].concat(st.q || Object.keys(INIMIGOS)) : Object.keys(INIMIGOS).filter(k => INIMIGOS[k].saque?.some(q => q[0] === st.q))); },
  procura(z) { const R = new Set(); for (const id of this.ativas()) { const st = this.etapa(id); if (st && !st.cria && (st.t === 'matar' || st.t === 'juntar') && (!st.z || st.z === z)) for (const t of this.quem(st)) R.add(t); } return R; },

  // ---- para onde ir
  alvoDe(id) {
    const st = this.etapa(id), a = st && this.alvoEtapa(id, st), v = LUGARES[st?.z]?.volta; if (a || !v || !J.mundo.atual || J.mundo.atual.id === st.z) return a || null;
    return { z: st.z, x: v[0], y: v[1], semAnel: 1 };      // quem saiu de onde a missão acontece sempre tem seta para voltar
  },
  alvoEtapa(id, st) {
    const s = J.S.miss[id], T = ETAPAS[st.t]; if (T?.alvo) return T.alvo(this, id, st, s, viva[id]); if (st.t === 'falar') { const b = NPCS[resolve(st.npc)], n = this.onde(b) || (b?.x !== undefined ? b : null); return n ? { z: n.z, x: n.x, y: n.y, npc: st.npc } : null; } if (st.t === 'usar') { const i = st.pts.findIndex((p, k) => !s.p[k]); return i < 0 ? null : { z: st.z, x: st.pts[i][0], y: st.pts[i][1], semAnel: 1 }; } if (st.t === 'ondas') return { z: st.z, x: st.x, y: st.y, semAnel: 1 }; if (st.t === 'chefe' || st.t === 'ir') return { z: st.z, x: st.x, y: st.y, r: st.r, semAnel: st.t === 'chefe' }; if (st.t === 'lugar') return { z: st.z, x: LUGARES[st.z].volta[0], y: LUGARES[st.z].volta[1], semAnel: 1 }; if (st.cria && st.cria[0]) { const v = J.inimigos.filter(q => q.missao === id && !q.morto && (!st.elite || q.elite)).sort((a, b) => dist(a, J.heroi) - dist(b, J.heroi))[0]; if (v) { const p = v.zona.p(v.x, v.y); return { z: v.zona.id, x: p.x, y: p.y, semAnel: 1 }; } return { z: st.z, x: st.cria[0].x, y: st.cria[0].y, semAnel: 1 }; }
    const cur = J.mundo.atual; if ((st.t === 'matar' || st.t === 'juntar') && cur && (!st.z || st.z === cur.id)) {
      const quer = this.quem(st), h = J.heroi, perto = L => L.sort((a, b) => dist(a, h) - dist(b, h))[0], v = perto([...J.inimigos.filter(q => !q.morto && !q.missao && quer.has(q.id)), ...(st.t === 'juntar' ? J.objs.lista.filter(o => o.tipo === 'erva' && o.coisa === st.q) : [])]); if (v) { const p = cur.p(v.x, v.y); return { z: cur.id, x: p.x, y: p.y, semAnel: 1 }; }
      const g = (cur.l.inimigos || []).map((g, i) => ({ g, t: J.S.limpos[cur.id + i] || 0 })).filter(q => (quer.has(q.g.t) || quer.has(q.g.com)) && (!q.g.cond || this.feita(q.g.cond))).sort((a, b) => a.t - b.t)[0]; if (g) return { z: cur.id, x: g.g.x, y: g.g.y, semAnel: 1, espera: 1 };   // ninguém agora: onde o próximo bando sai do mato
    } if (st.x !== undefined) return { z: st.z, x: st.x, y: st.y, r: st.r, semAnel: st.t !== 'ir' }; if (st.z) return { z: st.z, x: LUGARES[st.z].volta[0], y: LUGARES[st.z].volta[1], semAnel: 1 }; return st.onde ? { z: st.onde[0], x: st.onde[1], y: st.onde[2], semAnel: 1 } : null;
  },
  // a missão marcada (ou outra em curso) pede este item?
  pede(c) { return this.ativas().some(id => { const st = this.etapa(id); return st?.t === 'juntar' && st.q === c; }); },
  alvo() { if (J.corrida) return J.pista.alvo(); const g = this.alvoGuia(); if (g) return g; const id = J.S?.marcada; return id && J.S.miss[id] ? this.alvoDe(id) : null; },
  // caminho pedido no menu: { npc } ou { z, x, y }, com nome para mostrar
  alvoGuia() { const g = J.S?.guia; if (!g) return null; if (g.npc) { const n = this.onde(NPCS[g.npc]); return n ? { z: n.z, x: n.x, y: n.y, npc: g.npc } : null; } return { z: g.z, x: g.x, y: g.y, semAnel: 1 }; },
  guia(g) { J.S.guia = g; J.ui.rastro(1); },
  // ponto no lugar atual para onde a seta deve apontar
  seta() { const z = J.mundo.atual, e = J.corrida ? null : this.extra[0]; if (e && z) return { x: e.x, y: e.y }; const a = this.alvo(); if (!a || !z) return null; if (a.z === z.id) return z.m(a.x, a.y); const r = rota(z.id, a.z); if (!r || !r[0]) return null; const s = r[0].sai, c = (s.i + s.f) / 2; if (s.porta) return z.m(...s.porta); return z.m(s.lado === 'd' ? 1340 : s.lado === 'e' ? 4 : c, s.lado === 'c' ? 4 : s.lado === 'b' ? 752 : c); },
  textoEtapa(id) { const st = this.etapa(id), s = J.S.miss[id]; if (!st) return ''; const T = ETAPAS[st.t]; if (T) return (typeof st.txt === 'function' ? st.txt(J.S) : st.txt) + (T.texto?.(this, id, st, s) || ''); const n = st.n || (st.pts || []).length || (st.ondas || []).length; return (typeof st.txt === 'function' ? st.txt(J.S) : st.txt) + (n > 1 && PREM.includes(st.t) ? ` (${Math.min(s.n, n)}/${n})` : '') + (id === J.S.marcada && this.falta ? '. Mais um bando já vem' : ''); },

  // ---- vigia o tempo todo
  quadro(d) {
    lampada.falta = 0; if (J.alto || J.corrida) return;      // no alto e na corrida, as missões esperam
    for (const id of this.ativas()) { const st = this.etapa(id), r = viva[id], s = J.S.miss[id]; if (r?.B && st?.bocas && !s.indo) respira.quadro(st, r, d); if (r && !s.indo && ETAPAS[st?.t]?.quadro) try { ETAPAS[st.t].quadro(this, id, st, s, r, J.mundo.atual, d); } catch (e) { if (!r.erro) { r.erro = 1; console.error('etapa', id, s.e, e); } } }
    if (J.S.guia && J.t > (this.gt || 0)) { this.gt = J.t + .3; const a = this.alvoGuia(), z = J.mundo.atual; if (!a) this.guia(null); else if (z && a.z === z.id && !J.trava) { const m = z.m(a.x, a.y); if (dist(m, J.heroi) < 1.7) { const n = J.S.guia.nome; this.guia(null); J.ui.aviso(`Você chegou: ${n}`, '#ffe9a8'); toca('ui_abre', { forca: .5 }); } } }
    if (J.t > (this.prx || 0)) { this.prx = J.t + 1; const f = !!this.alvo()?.espera; if (f !== !!this.falta) { this.falta = f; J.ui.rastro(); } }
    const z = J.mundo.atual, h = J.heroi; if ((this._v = (this._v || 0) + 1) % 6 || J.trava) return; for (const id of this.ativas()) {
      const st = this.etapa(id), s = J.S.miss[id]; if (!st || s.indo) continue; if (st.t === 'ir' && st.z === z.id) { const m = z.m(st.x, st.y); if (distE(m, h) < (st.r || .9) + .2) this.avanca(id); } else if (st.t === 'chefe' && st.z === z.id && !J.chefe && !J.cena) { const v = J.inimigos.find(q => q.missao === id && q.chefe && !q.morto); if (v && distE(v, h) < (st.raio || 3.6)) this.abreChefe(id, st, v); }
    }
  },
  async abreChefe(id, st, v) {
    J.chefe = v; for (const b of J.inimigos) if (b !== v && !b.missao && !b.chefe) b.fim = 1;   /* os bichos da vizinhança não entram em briga de chefe */ if (st.fala && !J.S.sinais['viu_' + id]) { J.S.sinais['viu_' + id] = 1; await this.cena(async c => { c.foco(v.x, v.y - v.a.alto * .4, 1.12); if (v.escondido) { v.escondido = false; v.a.alfa = 0; J.fx.fumo(v.x, v.y - .5, v.cor, { n: 10, tam: 1.4, dur: 1.2, espalha: 1 }); toca('sombra'); rel.anima(.8, k => v.a.alfa = k); await c.espera(.7); } await c.fala(st.fala); }); } v.escondido = false; v.a.alfa = 1; toca('rugido'); J.mundo.treme(.08); v.a.estica(1.15, .9, .5); J.ui.chefe(v); v.acorda(1); v.espera = 0; v.surge = .7; J.jogo.musica(); J.ui.nomeGrande(v.nome, v.d.sub, 1);
  },

  // ---- quem anda junto, a hora do dia, o tempo e a música que a etapa pede
  mudado(id) { for (const k of this.ativas()) { const m = this.etapa(k)?.muda?.[id]; if (m !== undefined) return m || null; } return null; },
  some(id) { return this.ativas().some(k => this.etapa(k)?.muda?.[id] === 0); },
  // onde o morador está agora (nulo: escondido ou andando com o grupo)
  onde(d) { if (!d || J.aliados.some(a => a.o.npc === d.id) || J.figuras.some(f => f.o.indo === d.id) || this.some(d.id)) return null; const m = this.mudado(d.id); return m ? { ...d, z: m[0], x: m[1], y: m[2], vira: m[3] ?? d.vira } : !d.se || d.se(J.S, this) ? d : null; },
  acerta() {
    const z = J.mundo.atual; if (!z || !J.heroi) return; const quer = new Map(); let hora = null, clima = null, mus = null, escuro = 0, tinta = null, calma = 1; for (const id of this.ativas()) { const st = this.etapa(id); if (!st || st.z && casa(st.z) !== casa(z.id)) continue; for (const g of st.com || Q[id].com || []) { const o = typeof g === 'string' ? { id: g } : g; if (o.z && o.z !== z.id || J.S.grupo.includes(o.id)) continue; if (!quer.has(o.id)) quer.set(o.id, o); } hora = st.hora ?? hora; clima = st.clima ?? clima; escuro = st.escuro ?? escuro; tinta = st.tinta ?? tinta; calma = st.calma ?? calma; mus = st.musica ?? mus; }
    for (const a of J.aliados.slice()) if (a.id !== 'defesa' && !quer.has(a.id) && !a.sai) { const d = NPCS[a.o.npc]; a.sai = 1; a.o.npc = null; J.aliados.splice(J.aliados.indexOf(a), 1); const c = d && this.onde(d), m = c && c.z === z.id && z.m(c.x, c.y); if (m && dist(m, a) > .8 && dist(m, a) < 16 && !this.ativas().some(k => { const e = this.etapa(k); return e?.t === 'falar' && resolve(e.npc) === d.id; })) { const p = z.p(a.x, a.y), f = new Figurante(a.o.arte, p.x, p.y, { ...GENTE[a.id], id: a.id, indo: d.id }, z); f.a.vira = a.a.vira; f.vai(c.x, c.y, 2).then(() => { if (f.fora) return; f.tira(); J.objs?.refaz(); }); continue; } J.extras.push(a.a); rel.anima(.5, k => a.a.alfa = 1 - k).then(() => J.extras.splice(J.extras.indexOf(a.a), 1)); }
    for (const [id, o] of quer) { const v = J.aliados.find(a => a.id === id); if (v) { if (o.modo && o.modo !== v.modo) { v.modo = o.modo; if (o.x !== undefined) v.casa = z.m(o.x, o.y); } else if (!o.modo) v.modo = 'segue'; continue; } const g = { ...GENTE[id], ...o }, a = new Aliado(g, z), n = J.npcs.find(q => q.id === g.npc && q.a.zona === z), h = J.heroi, k = J.aliados.length + J.grupo.length, w = k * 2.1 + .8, p = o.x !== undefined ? o : z.p(h.x + Math.cos(w) * .8, h.y + Math.sin(w) * .8 * YV); a.poe(p.x, p.y); const i = J.figuras.find(f => g.npc && f.o.indo === g.npc), u = i || J.ultFig?.[id]; if (i) i.tira(); if (n) { a.poeXY(n.x, n.y); a.a.vira = n.a.vira; } else if (u && u.zona === z && (i || J.t - u.tf < 1.5)) { a.poeXY(u.x, u.y); a.a.vira = u.a.vira; } else { a.a.alfa = 0; rel.anima(.4, q => { if (!a.a.sumido) a.a.alfa = q; }); } J.aliados.push(a); }
    J.horaFixa = hora; J.climaX = clima; J.calma = calma; if ((J.breu || 0) !== escuro || J.tinta !== tinta) { J.breu = escuro; J.tinta = tinta; J.mundo.filtro = escuro >= 1 ? [.72, .76, 1] : tinta || [1, 1, 1]; J.ui.lampada?.(); J.ui.montaria?.(); }   /* escuro: 1 = nem a própria luz, .5 = lampiões apagados */ if (J.musEtapa !== mus) { J.musEtapa = mus; J.jogo.musica(); }
  },
  chao(L, z) { for (const id of this.ativas()) { const r = viva[id], st = this.etapa(id); if (r?.B && st?.bocas && st.z === z.id) respira.chao(L, r); if (r && st && ETAPAS[st.t]?.chao && (!st.z || st.z === z.id)) ETAPAS[st.t].chao(L, st, J.S.miss[id], r, z); } },
  atores() { const L = []; for (const id of this.ativas()) { const r = viva[id], st = this.etapa(id); if (r && st && ETAPAS[st.t]?.atores) L.push(...ETAPAS[st.t].atores(r, st)); } return L; },
  // um herói só por um tempo (entrar escondido, duelo); depois o grupo volta como era
  async solo(id) { const S = J.S; if (S.sozinho) { if (S.grupo.length === 1 && S.grupo[0] === id) return; S.grupo = S.sozinho.g; } S.sozinho = { g: S.grupo.slice(), a: S.ativo }; const h = J.heroi; S.grupo = [id]; S.ativo = id; await J.jogo.montaGrupo(); const n = J.heroi; if (n !== h) n.poeXY(h.x, h.y); J.trilha.length = 0; J.ui.grupo(); },
  async junta() { const S = J.S, q = S.sozinho; if (!q) return; delete S.sozinho; const h = J.heroi; S.grupo = q.g.filter(i => S.herois[i]); S.ativo = S.grupo.includes(q.a) ? q.a : S.grupo[0]; await J.jogo.montaGrupo(); J.grupo.forEach((v, i) => { const z = J.mundo.atual, p = z.p(h.x + (i ? .5 * (i % 2 ? 1 : -1) : 0), h.y + (i ? .3 : 0)), l = z.perto(p.x, p.y), m = z.m(l.x, l.y); v.zona = z; v.poeXY(m.x, m.y); }); J.trilha.length = 0; J.ui.grupo(); },
  // salvamentos de antes de uma missão existir: quem já passou daquele ponto não volta atrás
  // (se a missão só abre depois daquela, como a ceia do c7 depois do Carrasco, aquela em curso não conta: só pronta)
  antigas() { const S = J.S, passou = id => S.feitas.includes(id) || !!S.miss[id]; for (let i = MISSOES.length; i--;) { const q = MISSOES[i]; if (q.antes && !passou(q.id) && [].concat(q.antes).some(k => S.feitas.includes(k) || S.miss[k] && ![].concat(q.pre || []).includes(k))) S.feitas.push(q.id); } for (const q of MISSOES) q.velho?.(S, S.cont || 1); S.cont = CONTEUDO; },
  bando(id, L, x, y, o) { return bando(id, L, x, y, o); }, balao, dispersa(L) { for (const v of L) some(v); },
  acampa(c, o) { return acampa(this, c, o); },

  // ---- cenas
  async cena(fn) { J.cena = 1; J.trava = 1; J.ui.cinema(true); const figs = [], acha = id => J.grupo.find(q => q.id === id) || J.aliados.find(q => q.id === id) || J.figuras.find(q => q.id === id || q.o?.quem === id) || J.npcs.find(q => q.id === id); try { await fn({ acha,
    // alguém chega: quem já está por perto anda até lá, quem não está aparece
    // uma coisa erguida na mão do herói, enquanto se fala dela
    mostra: (icone, o = {}) => { const h = J.heroi, z = h.zona || J.mundo.atual, p = z.p(h.x, h.y), f = new Enfeite({ icone, x: p.x + (o.dx || 0), y: p.y + (o.dy ?? 1), h: o.h || .5, alt: o.alt ?? h.a.alto * .98, cor: o.cor, brilha: .7, boia: .03 }, z); f.a.frente = 1; f.a.ordem = 4; f.a.alfa = 0; rel.anima(.3, k => f.a.alfa = k); toca('item', { forca: .7 }); figs.push(f); return f; },
    entra: async (id, x, y, o = {}) => { const v = o.novo ? null : acha(id); if (v && v.a) { if (!o.parado) await missoes.anda(v, x, y, o.vel); return v; } const g = { ...GENTE[id], ...o, id }, f = new Figurante(g.arte || id, o.de ? o.de[0] : x, o.de ? o.de[1] : y, g); if (!o.fica) figs.push(f); if (o.de) { f.a.alfa = 0; rel.anima(.4, k => f.a.alfa = k); await f.vai(x, y, o.vel); } else if (!o.quieto) await f.aparece(o.fumo); return f; },
    anda: (id, x, y, vel) => { const v = typeof id === 'string' ? acha(id) : id; return v ? missoes.anda(v, x, y, vel) : null; }, balao: (id, t, s) => balao(typeof id === 'string' ? acha(id) : id, t, s), olha: (id, x) => { const v = typeof id === 'string' ? acha(id) : id, q = typeof x === 'string' ? acha(x) : x; if (v && q) v.a.vira = q.x > v.x ? 1 : -1; },
    escolhe: (id, t, L) => { const g = GENTE[id] || HEROIS[id] || NPCS[id] || {}; return J.ui.escolhe({ id, d: { nome: g.nome, cor: g.cor } }, t, L); }, treme: v => J.mundo.treme(v || .06), toca, jogo: async (tipo, o) => { J.ui.cinema(false); try { return await minijogo(tipo, o); } finally { J.ui.cinema(true); } }, tira: f => { f?.tira?.(); const i = figs.indexOf(f); if (i >= 0) figs.splice(i, 1); }, fala: L => this.fala(L), espera: s => rel.espera(s), foco: (x, y, z) => { J.foco = { x, y }; J.mundo.cam.alvoZoom = z || 1; }, solta: () => { J.foco = null; J.mundo.cam.alvoZoom = J.zoomBase; }, ponto: (x, y) => J.mundo.atual.m(x, y) }); } catch (e) { console.error('cena', e); } for (const f of figs) if (!f.fora) f.some('leve'); for (const h of J.grupo) h.vaiA = null; J.foco = null; J.mundo.cam.alvoZoom = J.zoomBase; J.ui.cinema(false); J.cena = 0; J.trava = 0; },
  // linhas: [quem, expressão, texto] ou { op: [[texto, resposta|função], …] } ; quem pode ser '?orc' = só se estiver na companhia
  async fala(L) {
    const S = J.S; L = typeof L === 'function' ? L(S, this) : L; if (!L) return; const R = L.filter(l => l && (!Array.isArray(l) || l[0][0] !== '?' || S.herois[l[0].slice(1)])).map(l => Array.isArray(l) && l[0][0] === '?' ? [l[0].slice(1), ...l.slice(1)] : l); let B = [];
    for (const l of R) { if (Array.isArray(l)) { B.push(l); continue; } if (B.length) await J.ui.fala(B); B = []; const g = GENTE[l.quem] || HEROIS[l.quem] || HEROIS.guerreiro, r = await J.ui.escolhe({ id: l.quem || 'guerreiro', d: { nome: g.nome, cor: g.cor } }, l.t || 'O que Auren diz?', l.op); await this.fala(typeof r === 'function' ? await r(S, this) : r); } if (B.length) return J.ui.fala(B);
  },
  sinal(npc) { for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'falar' && resolve(st.npc) === npc) return { s: '?', c: Q[id].tipo === 'principal' ? '#ffd76a' : '#9fe4ff' }; } const o = this.ofertas(npc)[0]; return o ? { s: '!', c: o.tipo === 'principal' ? '#ffd76a' : '#9fe4ff' } : null; },
  async conversa(n) {
    const d = n.d, S = J.S; if (J.cena || J.trava) return; toca('ui_toque'); n.a.vira = J.heroi.x > n.x ? 1 : -1;
    for (const id of this.ativas()) { const st = this.etapa(id); if (st?.t === 'falar' && mesmo(st.npc, n)) { if (st.leva) { const f = st.leva.find(([c, k]) => (S.coisas[c] || 0) < k); if (f) { const k = f[1] - (S.coisas[f[0]] || 0), s = S.miss[id], a = Q[id].etapas[s.e - 1]; await this.cena(c => c.fala(st.falta || [[n.id, '', `Ainda falta${k > 1 ? 'm' : ''} ${k}: ${COISAS[f[0]].n}.`]])); if (a?.t === 'juntar' && a.q === f[0]) { s.e--; this.inicia(id); J.jogo.salva(); } return; } } await this.cena(async c => { c.foco((n.x + J.heroi.x) / 2, n.y - .5, 1.15); await c.fala(st.fala); }); for (const [c, k] of st.leva || []) S.coisas[c] = Math.max(0, (S.coisas[c] || 0) - k); await this.avanca(id); return; } }
    const of = this.ofertas(n.id).find(q => !((S.sinais['rec_' + q.id] || 0) > S.tempo)); if (of) { let r = 1; await this.cena(async c => { c.foco((n.x + J.heroi.x) / 2, n.y - .5, 1.15); if (of.oferta) await c.fala(of.oferta); if (of.tipo !== 'principal') r = await J.ui.escolhe(n, of.nome, [['Aceitar', 1], ['Agora não', 0]], of); }); if (r) this.pega(of.id); else { S.sinais['rec_' + of.id] = S.tempo + 100; if (d.servico) J.ui.servico(d.servico, n); } return; }
    const L = CONVERSAS[n.id] || [], ok = L.filter(q => cond(q.se)), q = ok.length ? ok[(S.sinais['c_' + n.id] = (S.sinais['c_' + n.id] || 0) + 1) % ok.length] : null; const dado = entrega(d), fl = dado || (q ? q.f : [[n.id, '', d.fala || 'Boa estrada.']]); if (d.servico) { J.ui.servico(d.servico, n, fl[0][2]); return; } await this.cena(async c => { c.foco((n.x + J.heroi.x) / 2, n.y - .5, 1.1); await c.fala(fl); }); if (dado) recebe(d);
  },
  anda(v, px, py, vel) { if (v.vai) return v.vai(px, py, vel ? vel * 1.25 : v instanceof Aliado ? .95 : 2.1); const z = J.mundo.atual, a = z.p(v.x, v.y), L = caminho(z, a.x, a.y, px, py); if (!L) return Promise.resolve(); v.velCena = (vel || .62) * 1.1; v.vaiA = L.slice(1).map(p => z.m(p.x, p.y)); return new Promise(ok => { v.okCena = ok; rel.espera(9).then(ok); }); },
  // junta um herói à companhia; com o grupo cheio, quem joga escolhe quem descansa
  async recruta(id, nv) {
    const S = J.S; if (S.herois[id]) return; const m = Math.max(...Object.values(S.herois).map(h => h.nv)), onde = J.npcs.find(n => n.d.heroi === id && n.a.zona === J.mundo.atual) || J.aliados.find(a => a.id === id), cheio = S.grupo.length >= 3; S.herois[id] = traz(S, id, Math.max(nv || 1, m - 1)); if (!cheio) S.grupo.push(id); await J.jogo.montaGrupo();
    const poe = () => { const h = J.grupo.find(q => q.id === id); if (h && onde) { h.poeXY(onde.x, onde.y); h.a.vira = onde.a.vira; } }; poe(); toca('vitoria', { forca: .8 }); J.ui.recrutou(id, cheio); J.objs?.refaz(); if (!cheio) return;
    await rel.espera(1.6); const nome = HEROIS[id].nome; await this.cena(async c => { const r = await c.escolhe(id, 'O grupo leva três. Quem vai na frente?', [...S.grupo.filter(k => k !== 'guerreiro').map(k => [`${nome}. ${HEROIS[k].nome} descansa`, k]), [`O grupo fica como está`, '']]); if (!r) return; S.grupo[S.grupo.indexOf(r)] = id; if (S.ativo === r) S.ativo = S.grupo[0]; await J.jogo.montaGrupo(); poe(); J.objs?.refaz(); }); J.ui.aviso('Para trocar quem vai com você: menu, Grupo.');
  },
};
