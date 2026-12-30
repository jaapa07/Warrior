// O jogo: laço principal, grupo, travessia entre lugares, inimigos, itens no chão e salvamento.
import { emblemas } from './emblemas.js';
import { lampada } from './lampada.js';
import { montaria } from './montaria.js';
import { G, inicia, zeraEstado, mistura, noAlvo } from './gl.js';
import { rel, E, lim, dist, sorte, escolhe, segue } from './tempo.js';
import { emDuelo } from './defesa.js';
import { J, vivos, toca, pan } from './ctx.js';
import { Mundo, LARG, ALT, temArte } from './mundo.js';
import { preparaAtores, Ator, temFolha, carregaAtor, soltaAtor } from './ator.js';
import { Fx } from './fx.js';
import { Som } from './som.js';
import { Heroi, descansou, calcula } from './heroi.js';
import { dificDe, ganho, traz } from './mais.js';
import { Inimigo, zeraFichas } from './inimigo.js';
import { atualizaCampo, passaEfeitos, passaCorpo, passaProj, passaAreas, separa, distE, YV, cura, poeEfeito } from './combate.js';
import { amizade } from './amizade.js';
import { ergue } from './peso.js';
import { queda } from './queda.js';
import { HEROIS, ORDEM, NIVEL_MAX } from './dados/herois.js';
import { INIMIGOS } from './dados/inimigos.js';
import { LUGARES, LIGACOES, ORDEM_LUGARES } from './dados/lugares.js';
import { COISAS, CD_POCAO, sorteiaEquip, gera, LENDARIOS, BASES, valorDe, renomeia } from './dados/itens.js';
import { podeGolpe, temForte } from './combos.js';
import { forma } from './forma.js';
import { ent, leEntrada, preparaEntrada, armado } from './entrada.js';
import * as salva from './salva.js';
import { missoes, NPCS } from './missoes.js';
import { ui } from './ui.js';
import { objetos } from './objetos.js';
import { carga, tex } from './carga.js';
import { balao, passaBaloes, calaBaloes } from './balao.js';
import { papos } from './papos.js';
import { perigo, escala } from './medida.js';
import { ritmo, RITMO_MAX } from './ritmo.js';
import { terra } from './terra.js';
import { tesouro } from './tesouro.js';
import { gancho } from './gancho.js';
import './pulo.js';
import { pista } from './corrida.js';

J.avisos = []; J.extras = []; J.trilha = []; J.zoomBase = 1; J.combate = 0; J.combateT = -99; J.dific = 1; J.respiro = 0;
let ligado = false, ult = 0, lentos = 0, medidos = 0, soma = 0, salvou = 0, atqBotao = 0, travaSaida = 0, mini = 0, prxVolta = 0, puxadas = 0;

export async function prepara(canvas) {
  inicia(canvas); mede(); J.mundo = new Mundo(); J.fx = new Fx(J.mundo); preparaAtores(); terra.prepara(); J.som = new Som(); J.ui = ui; J.jogo = jogo; J.missoes = missoes; J.balao = balao; J.mundo.posiciona(); J.objs = objetos; redimensiona();
  addEventListener('resize', () => { redimensiona(); if (ligado) pintaTudo(0); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { J.som.pausar(); if (ligado && J.modo === 'jogo') jogo.salva(); } else { ult = performance.now(); J.som.retomar(); } });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ui.caiu(); }); await objetos.prepara();
}
function mede() { const q = J.S?.op?.qual || 0, m = q === 1 ? 1.25 : q === 2 ? 3 : Math.max(1, 2.4 - lentos * .45); G.dpr = J.dprTeste || Math.min(devicePixelRatio || 1, m); G.canvas.width = G.w = Math.max(16, Math.round(innerWidth * G.dpr)); G.canvas.height = G.h = Math.max(16, Math.round(innerHeight * G.dpr)); }
export function redimensiona() { mede(); G.gl.viewport(0, 0, G.w, G.h); if (!J.mundo) return; J.mundo.redimensiona(); ajustaAltura(1); ui.mede?.(); if (J.heroi && J.mundo.atual) J.mundo.corta(J.heroi.x, J.heroi.y - .4); }
// tamanho do herói na tela: cresce em telas grandes e nunca deixa sobrar borda da pintura
function ajustaAltura(ja) {
  const M = J.mundo, z = M.atual, W = innerWidth, H = innerHeight, t = ent.toque, em = t && H > W; M.folga.baixo = em ? .3 : .13; M.folga.limite = em ? .6 : .76; M.folga.cima = em ? .14 : H > W ? .26 : t ? .2 : .1; M.folga.topo = em ? .42 : H > W ? .46 : t ? .42 : .3; M.folga.lado = t && W > H ? .2 : 0; const c = J.chefe && !J.chefe.morto && J.chefe.a ? J.chefe : null; if (c && W > H) { M.folga.cima = t ? .26 : .16; M.folga.topo = .5; } if (J.foco && J.falando) { M.folga.limite = .5; M.folga.baixo = .4; } /* na conversa a caixa cobre a beira: quem fala sobe para o claro */ J.altoPainel = em || H > W && W < 720 ? 218 : t ? W < 780 ? 104 : 52 : 74;
  const b = lim(Math.min(W, H) * .188, 62, 120) * (c && W > H ? lim((H - J.altoPainel - 26) / (lim(Math.min(W, H) * .188, 62, 120) * (c.a.alto + 1.35)), .78, 1) : 1), a = z ? Math.max(b, W / z.q.w * 1.002, H * (em ? .86 : 1) / z.q.h * 1.002) : b; M.alturaHeroi = ja || !M.alturaHeroi ? a : segue(M.alturaHeroi, a, 3, J.dt || .016);
}

export const jogo = {
  // ---- começo de partida
  async comeca(S) {
    J.S = S; S.luzes ??= {}; forma.busca(); J.dific = dificDe(S); J.som.volume({ musica: S.op.mus, efeitos: S.op.efe }); J.trava = 1; for (const id of S.grupo) S.herois[id] ??= traz(S, id); for (const s of Object.values(S.herois)) descansou(s); missoes.antigas(); renomeia(S);
    J.mundo.hora = S.hora; J.grupo = []; J.heroi = null; await this.montaGrupo(); const z = J.mundo.zona(S.lugar), l = z.l; const p = S.pos ? { x: S.pos[0], y: S.pos[1] } : { x: l.volta[0], y: l.volta[1] }; await this.poeEm(S.lugar, p.x, p.y, 1); J.modo = 'jogo'; J.trava = 0; ui.hud(true); missoes.retoma(); ui.nomeLugar(z, 1); this.liga();
  },
  liga() { if (!ligado) { ligado = true; ult = performance.now(); requestAnimationFrame(quadro); } },
  async montaGrupo() {
    const S = J.S, L = []; for (const id of S.grupo) { S.herois[id] ??= traz(S, id); let h = J.grupo.find(q => q.id === id); if (!h) { h = new Heroi(id, S.herois[id]); await h.a._p.catch(() => {}); } h.recalcula(); L.push(h); }
    const lider = L.find(h => h.id === S.ativo) || L[0]; S.ativo = lider.id; const v = J.heroi; for (const h of L) if (v && !h.zona) { h.zona = v.zona; h.poeXY(v.x - .3, v.y); } J.grupo = L; J.heroi = lider; ui.grupo?.(); if (J.modo === 'jogo') missoes.acerta();
  },
  troca(i) {
    if (J.x1) return;
    const h = typeof i === 'number' ? J.grupo[i] : J.grupo[(J.grupo.indexOf(J.heroi) + 1) % J.grupo.length]; if (!h || h === J.heroi || h.caido || h.fora || J.trava || J.heroi.ocupado === 'supremo') return; const v = J.heroi; if (v.ocupado === 'golpe') { v.tk++; v.ocupado = null; v.a.pose = null; } J.heroi = h; J.S.ativo = h.id; J.trilha.length = 0; J.fx.onda(h.x, h.y, h.c, .9, .4); toca('turno', { forca: .6 }); h.a.contC = null; rel.anima(.5, k => h.a.contorno = 1 - k); atqBotao = 0; ui.grupo();
  },
  // coloca o grupo num ponto de um lugar (coordenadas da pintura)
  async poeEm(id, px, py, inicio) {
    missoes.saiu(); const M = J.mundo, z = M.zona(id); J.trava = 1; if (!z.pronta) { ui.cortina?.(true); await z.carrega(); } const velha = M.atual; M.viz = null; M.passagem = 1; M.atual = z; if (velha && velha !== z) velha.esvazia(); const q = z.perto(px, py), g = z.m(q.x, q.y); let i = 0;
    for (const h of J.grupo) { const w = i * 2.2 + .6, r = i ? .55 : 0, n = z.p(g.x + Math.cos(w) * r, g.y + Math.sin(w) * r * YV), l = z.perto(n.x, n.y), m = z.m(l.x, l.y); h.zona = z; h.poeXY(m.x, m.y); h.kx = h.ky = 0; h.a.zona = z; i++; } if (J.heroi) { const h = J.heroi; h.poeXY(g.x, g.y); }
    J.trilha.length = 0; J.S.lugar = id; ajustaAltura(1); M.corta(g.x, g.y - .4); M.medidas(); M.clima(0); this.povoa(z); z.fluxo(M.cam, 1); await z.primeiros?.(); ui.cortina?.(false); this.chegou(z, inicio); J.trava = 0;
  },
  chegou(z, inicio) {
    const S = J.S, id = z.id, volta = S.visitados.includes(id); if (!volta) { S.visitados.push(id); toca('nivel', { forca: .6 }); missoes.xpGrupo(30 + z.l.nivel[0] * 12, 1); } if (!J.derrota && (!inicio || S.tempo > 5)) ui.nomeLugar(z, volta); J.som.ambiente(z.l.ambiente); this.musica(); for (const s of z.sai || []) J.mundo.zona(s.para).carrega().catch(() => {}); missoes.entrou(id); objetos.povoa(z); ui.mapinha?.(z); this.salva();
  },
  musica() { const z = J.mundo.atual; if (!z || J.modo !== 'jogo') return; J.som.musica(J.musCena || (J.chefe ? (J.chefe.d.final ? 'final' : 'chefe') : J.combate && !z.l.seguro ? (J.eliteViva ? 'elite' : 'batalha') : J.musEtapa || (J.t < J.respiro ? 'acampamento' : z.l.musica))); },

  // ---- inimigos do lugar
  povoa(z) {
    J.inimigos = J.inimigos.filter(v => v.missao && v.zona === z); if (J.heroi?.disfarce) return; J.proj.length = 0; J.areas.length = 0; J.avisos.length = 0; zeraFichas(); const S = J.S, quer = missoes.procura(z.id); (z.l.inimigos || []).forEach((g, i) => { const ch = z.id + i; if ((S.limpos[ch] || 0) > S.tempo || S.luzes[ch] && !quer.has(g.t) && !quer.has(g.com)) return; if (g.cond && !missoes.feita(g.cond)) return; this.criaGrupo(z, g, ch); });
  },
  // bandos derrotados voltam depois de uns minutos, longe da vista; quando uma missão precisa deles, voltam logo, até saindo do mato na sua frente
  repoe() {
    const z = J.mundo.atual, S = J.S, h = J.heroi; if (J.chefe || J.trava || J.combate || J.alto || J.corrida || h.disfarce || J.t < J.respiro) return; const quer = missoes.procura(z.id), dista = (x, y) => { const m = z.m(x, y); return Math.hypot(m.x - h.x, m.y - h.y); };
    (z.l.inimigos || []).forEach((g, i) => {
      const ch = z.id + i, urge = quer.has(g.t) || quer.has(g.com); if (S.luzes[ch] ? !urge : !S.limpos[ch] || (g.cond && !missoes.feita(g.cond)) || (S.limpos[ch] || 0) - S.tempo > (urge ? 222 : 0) || J.inimigos.some(v => v.grupo === ch && !v.morto)) return;
      const perto = dista(g.x, g.y) < 8.5; if (perto && !urge) return; delete S.limpos[ch]; const R = this.criaGrupo(z, g, ch); if (perto) { toca('folhas', { forca: .5 }); for (const v of R) { v.a.alfa = 0; v.surge = .7; rel.anima(.45, k => v.a.alfa = k); J.fx.fumo(v.x, v.y - .3, '#8f8468', { n: 4, tam: .7, dur: .8, espalha: .5 }); } }
    });
    if ((z.l.ervas || []).some(([, x, y], i) => { const t = S.colhidos[z.id + '.' + i]; return t && t <= S.tempo && dista(x, y) > 8.5 && !J.objs.lista.some(o => o.ch === z.id + '.' + i); })) J.objs.refaz();
  },
  nivelDe(nv, z) { const m = Math.max(...J.grupo.map(h => h.s.nv)); if (J.S.mais) return Math.max(nv, m - 1); return Math.max(nv, Math.min(m - 2, nv + Math.max(12, m - 24))); },
  criaGrupo(z, g, ch, o = {}) {
    const R = []; for (let i = 0; i < g.n + (g.com ? 1 : 0); i++) { const t = i < g.n ? g.t : g.com, w = i / Math.max(1, g.n) * 6.28 + 1, e = i ? 26 + 8 * i : 0, q = z.perto(g.x + Math.cos(w) * e, g.y + Math.sin(w) * e * .7), m = z.m(q.x, q.y); const elite = o.elite || (!o.missao && i === 0 && g.n > 1 && Math.random() < .07); const nv = o.fixoNv ? g.nv : this.nivelDe(g.nv || 1, z), P = perigo(nv), k = o.cansa || 1, v = new Inimigo(t, nv, m.x, m.y, z, { grupo: ch, ...P, vida: P.vida * k, forca: P.forca * k, ...o, elite }); R.push(v); J.inimigos.push(v); } return R;
  },
  criaChefe(id, z, x, y, o = {}) { const q = z.perto(x, y), m = z.m(q.x, q.y), d = INIMIGOS[id]; const P = perigo(o.nv || 1, 1, o.so), K = escala(o.nv || 1, o.ref), v = new Inimigo(id, o.nv || 1, m.x, m.y, z, { missao: o.missao, vida: P.vida * K.a * (o.vida || 1), forca: P.forca * K.v * (o.forca || 1), desperto: 1 }); v.persegue = 1; J.inimigos.push(v); return v; },

  // ---- passagem de um lugar para outro
  travessia() {
    const h = J.heroi, z = h.zona, p = z.p(h.x, h.y); if (travaSaida > 0) { travaSaida -= J.dt; return; } if (J.trava || J.chefe || J.alto || J.corrida) return;
    for (const s of z.sai || []) {
      const perto = s.lado === 'd' ? LARG - p.x : s.lado === 'e' ? p.x : s.lado === 'c' ? p.y : ALT - p.y, l = s.lado === 'd' || s.lado === 'e' ? p.y : p.x; if (l < s.i - 26 || l > s.f + 26) continue; const N = J.mundo.zona(s.para);
      if (perto < 240 && !N.pronta) N.carrega().catch(() => {}); if (perto > 13) continue; const tr = missoes.trancado(s); if (tr) { travaSaida = 1.2; const c = { e: [1, 0], d: [-1, 0], c: [0, 1], b: [0, -1] }[s.lado]; h.kx += c[0] * 5; h.ky += c[1] * 5; ui.aviso(tr, '#ffb07a'); toca('ui_erro'); return; }
      if (!N.pronta) { N.carrega().then(() => {}).catch(() => {}); return; } this.cruza(s, N); return;
    }
  },
  cruza(s, N) {
    missoes.saiu(); const M = J.mundo, z = M.atual, h = J.heroi; M.viz = z; M.atual = N; N.vindo = s.la.lado; M.passagem = 0; J.S.lugar = N.id; const L = J.grupo.slice().sort(a => a === h ? -1 : 1);
    const p = N.p(h.x, h.y), c = { e: [1, 0], d: [-1, 0], c: [0, 1], b: [0, -1] }[s.la.lado], e = s.la; if (e.lado === 'e') p.x = Math.max(p.x, 26); if (e.lado === 'd') p.x = Math.min(p.x, LARG - 26); if (e.lado === 'c') p.y = Math.max(p.y, 26); if (e.lado === 'b') p.y = Math.min(p.y, ALT - 26); if (c[0]) p.y = lim(p.y, e.i + 4, e.f - 4); else p.x = lim(p.x, e.i + 4, e.f - 4);
    const q = N.perto(p.x, p.y, 60), g = N.m(q.x, q.y); L.forEach((v, i) => { v.zona = N; const n = N.p(g.x + (i ? -c[1] * .45 * (i % 2 ? 1 : -1) : 0), g.y + (i ? c[0] * .35 * (i % 2 ? 1 : -1) : 0)), r = N.perto(n.x, n.y, 60), m = N.m(r.x, r.y); v.poeXY(m.x, m.y); v.kx = v.ky = 0; v.a.zona = N; }); J.trilha.length = 0; travaSaida = .9; this.povoa(N); z.fica = 0; setTimeout(() => { if (J.mundo.atual !== z) z.esvazia(); }, 1600); this.chegou(N);
  },
  async viaja(id) { if (J.heroi.disfarce) { ui.aviso('Agora não. Sozinha, Nina só conhece este caminho.', '#ffb07a'); return; } if (J.S.miss.m0) { ui.aviso('Agora não. Ainda tem gente para sair da cidade.', '#ffb07a'); return; } if (J.combate) { ui.aviso('Não dá para viajar no meio da luta.', '#ffb07a'); return; } const l = LUGARES[id]; ui.fechaPainel?.(); toca('portal'); J.trava = 1; for (const h of J.grupo) J.fx.coluna(h.x, h.y, '#7fd8ff', .9, .7); await rel.espera(.55, 1); await ui.cortina(true); await this.poeEm(id, l.pedra[0], l.pedra[1] + 26); for (const h of J.grupo) J.fx.coluna(h.x, h.y, '#7fd8ff', .9, .8); },

  // porta de um interior: entra ou sai com o grupo todo
  async entra(p) { const tr = J.heroi.disfarce ? 'Por ali não. Sozinha, Nina só conhece este caminho.' : J.S.miss.m0 ? 'Trancado por dentro. Tem gente escondida aí.' : p.cond && missoes.trancado(p); if (tr) { ui.aviso(tr, '#ffb07a'); toca('ui_erro'); return; } if (J.trava || J.combate || J.chefe) return; J.trava = 1; toca('porta', { forca: .8 }); try { await ui.cortina(true); await this.poeEm(p.para, p.px, p.py); } catch (e) { console.warn('porta', p.para, e.message); J.trava = 0; ui.cortina(false); ui.aviso('Não deu para abrir este lugar agora. Tente de novo.', '#ffb07a'); } },

  // ---- vida, queda e descanso
  descansa(tudo = 1) { for (const h of J.grupo) { if (h.caido) h.levanta(1); h.hp = h.st.hp; h.ef = {}; if (tudo) { h.cd = [0, 0, 0]; h.cdK = 0; } } },
  async caiuTodos() {
    if (J.derrota) return; J.derrota = 1; calaBaloes(); J.S.estat.quedas++; J.trava = 1; toca('derrota'); rel.lento = .35; const S = J.S, ch = J.chefe, de = J.inimigos.filter(v => v.acordado && !v.morto), qual = missoes.emQual(ch, de.filter(v => v.missao)), f = queda.faltou(qual, ch, de), per = Math.round(S.ouro * .06), id = missoes.volta() || J.mundo.atual.id, l = LUGARES[id], tv = S.volta?.z === id ? S.volta : null;
    await rel.espera(1.1, 1); rel.lento = 1; const { ir, talento } = await queda.tela({ f, qual, per, onde: tv ? 'Levantar no totem' : l.interno ? 'Levantar na entrada' : 'Levantar na pedra das runas' }); if (qual) { const k = 'caiu_' + qual; S.sinais[k] = (S.sinais[k] || 0) + 1; } J.chefe = null; J.inimigos.length = 0; ui.chefe(null); S.ouro -= per;
    for (const h of J.grupo) { h.caido = 1; h.levanta(.7); ergue(h, 1); h.a.claro = 1; h.ocupado = null; h.a.pose = null; } missoes.saiu(); const a = ir && qual ? await queda.recomeco(qual) : null; await this.poeEm(...(a ? [a.z, a.x, a.y] : [id, tv ? tv.x : l.volta[0], tv ? tv.y : l.volta[1]])); await missoes.depoisDaQueda(qual); if (qual) { const n = 3 - (S.coisas.pocao || 0); if (n > 0) { S.coisas.pocao = 3; ui.pocoes(); rel.espera(2.4).then(() => ui.aviso(`Alguém deixou ${n === 1 ? 'uma poção' : n + ' poções'} na sua bolsa.`, '#c8f0a8')); } } J.derrota = 0; J.trava = 0; this.salva(); if (talento) ui.abre('grupo', { heroi: talento, sec: 'ta', forca: 1 });
  },
  pocao(id = 'pocao') {
    const S = J.S, d = COISAS[id]; if (J.trava || J.derrota) return false; if (J.duelo?.lut) { ui.aviso('Na Roda não vale poção.', '#ffb07a'); toca('ui_erro'); return false; } if (!(S.coisas[id] > 0)) { ui.aviso(`Você não tem ${d.n.toLowerCase()}.`, '#ffb07a'); toca('ui_erro'); return false; } if (id === 'pocao' && J.grupo.every(h => h.caido || h.hp >= h.st.hp)) { ui.aviso('O grupo já está com a vida cheia.'); return false; } if (id === 'fenix' && !J.grupo.some(h => h.caido)) { ui.aviso('Ninguém do grupo está caído.'); return false; } if (J.t < (J.cdPocao || 0)) return false; J.cdPocao = J.t + (id === 'pocao' ? CD_POCAO : 1.6); S.coisas[id]--;
    if (id !== 'pergaminho') toca('gole', { forca: .8 }); if (id === 'pocao') { toca('cura', { atraso: .25, forca: .8 }); for (const h of vivos()) cura(h, h.st.hp * .45); } else if (id === 'antidoto') { toca('cura'); for (const h of vivos()) for (const e of ['veneno', 'queimar', 'lento', 'congelar', 'sangrar']) if (h.ef[e]) h.ef[e].t = 0; J.efeitosGrupo.antidoto = J.t + 10; } else if (id === 'elixir') { toca('buff'); for (const h of vivos()) { h.sup = 100; J.fx.coluna(h.x, h.y, '#ffd76a', .7, .8); } } else if (id === 'fenix') { J.grupo.find(h => h.caido).levanta(.6); } else if (id === 'pergaminho') { missoes.xpGrupo(120); toca('nivel', { forca: .6 }); } ui.pocoes(); return true;
  },

  // ---- prêmios
  ganhaOuro(n, quieto) { n = Math.round(n * ganho(J.S) * (1 + Math.max(...J.grupo.map(h => h.st.ouroP || 0)))); J.S.ouro += n; J.S.estat.ouro += n; if (!quieto) ui.ouro(n); },
  ganhaCoisa(id, n = 1, quieto) { const lim_ = COISAS[id].max, tem = J.S.coisas[id] || 0; if (lim_ && tem + n > lim_) { const s = Math.min(n, tem + n - lim_); n -= s; if (!quieto) this.ganhaOuro(Math.round(s * COISAS[id].preco * .4)); if (!n) { const v = 'cheio_' + id; if (!quieto && !J.S.vistos.includes(v)) { J.S.vistos.push(v); /* uma vez só no jogo inteiro */ ui.aviso(`Só cabem ${lim_} no cinto. O resto virou moeda.`, '#ffd9a0'); } return; } } J.S.coisas[id] = tem + n; if (!quieto) ui.ganhou({ ic: id, nome: COISAS[id].n, n }); missoes.coletou(id, n); ui.pocoes?.(); },
  ganhaEquip(it, quieto) { const S = J.S; if (S.mochila.length >= 90) { if (it.r >= 3) missoes.espaco(); else { const v = valorDe(it); this.ganhaOuro(v, 1); ui.aviso(`Mochila cheia: ${it.nome} virou ${v} moedas.`); return; } } S.mochila.push({ ...it, novo: 1 }); if (!quieto) ui.ganhou({ it, nome: it.nome, r: it.r }); },
  usavel() { return objetos.maisPerto(); },
  usa() { if (J.trava || J.modo !== 'jogo') return; objetos.usa(); },
  salva() { const S = J.S; if (!S || J.x1 || J.modo !== 'jogo' || J.derrota) return; const h = J.heroi, z = h.zona, p = gancho.onde() || z.p(h.x, h.y); S.pos = [Math.round(p.x), Math.round(p.y)]; S.hora = J.mundo.hora; for (const v of J.grupo) v.s.hp = v.caido ? 1 : Math.round(v.hp); emblemas.confere(); salva.grava(S); salvou = J.t; },
};

J.aoMorrer = (v, de) => {
  if (J.x1) return J.x1.matou?.(v, de);
  const S = J.S, z = v.zona; S.estat.mortes++; S.bestas[v.id] = (S.bestas[v.id] || 0) + 1; emblemas.confere(); if (!v.servo) { missoes.xpGrupo(v.xp); objetos.solta(v); } if (v.levou) { S.ouro += v.levou; ui.ouro(1); } if (v.missao) missoes.caiu(v); missoes.matou(v.id, v); if (v.chefe) { if (J.chefe === v) { J.chefe = null; ui.chefe(null); toca('vitoria', { atraso: 1 }); J.respiro = J.t + 30; papos.logo(9); } if (!S.chefes.includes(v.id)) S.chefes.push(v.id); }
  if (v.missao || de || v.paz) amizade.lutou(v);
  if (v.grupo && !J.inimigos.some(q => q !== v && q.grupo === v.grupo && !q.morto)) { S.limpos[v.grupo] = S.tempo + 240; tesouro.limpou(v); }
};
J.aoCair = h => { if (h === J.heroi) { const o = vivos()[0]; if (o) { rel.espera(.4).then(() => { if (J.heroi === h && !o.caido) { J.trava = 0; jogo.troca(J.grupo.indexOf(o)); } }); ui.aviso(`${h.nome} caiu. ${o.nome} assume.`, '#ff9a8a'); } } else ui.aviso(`${h.nome} caiu.`, '#ff9a8a'); if (!vivos().length) jogo.caiuTodos(); ui.grupo(); };

// ---- botões de ação
Object.assign(ent.ao, {
  atq: v => { atqBotao = J.atqSeguro = v; if (v && J.modo === 'jogo' && !J.trava) { const g = armado(); if (g && J.heroi?.especial(g.d, g.n)) { armado(1); return; } miraMouse(); J.heroi?.ataca(null, 1); } },
  // já estava com o ataque apertado, ou puxou o botão de ataque numa direção
  lampada: v => { if (v && J.modo === 'jogo') lampada.troca(); }, montaria: v => { if (v && J.modo === 'jogo') montaria.troca(); }, direcao: (d, n) => { if (atqBotao && J.modo === 'jogo' && !J.trava && J.heroi.especial(d, n)) armado(1); }, podeForte: d => J.modo === 'jogo' && !J.trava && podeGolpe(J.heroi, d) && temForte(J.heroi), puxa: (d, n = 2) => { const v = puxadas = puxadas + 1, t = J.t, h = J.heroi, vai = () => { if (v !== puxadas || J.modo !== 'jogo' || J.trava || h !== J.heroi || h.especial(d, n) || J.t - t > .6) return; rel.espera(.04).then(vai); }; if (J.modo === 'jogo' && !J.trava && h) vai(); }, esq: v => { if (v && J.modo === 'jogo' && !J.trava) J.heroi.esquiva(J.entrada.x, J.entrada.y); }, h0: v => v && usaHab(0), h1: v => v && usaHab(1), h3: v => v && usaHab(4), h2: v => v && usaHab(2), sup: v => v && usaHab(3), def: v => { J.defQuer = v && emDuelo() ? 1 : 0; }, pocao: v => { if (emDuelo()) J.defQuer = v ? 1 : 0; else if (v && J.modo === 'jogo') jogo.pocao(); }, usar: v => v && jogo.usa(), troca: v => v && J.modo === 'jogo' && jogo.troca(), g0: v => v && J.modo === 'jogo' && jogo.troca(0), g1: v => v && J.modo === 'jogo' && jogo.troca(1), g2: v => v && J.modo === 'jogo' && jogo.troca(2),
  mapa: v => v && ui.abre('mapa'), mochila: v => v && ui.abre('mochila'), missoes: v => v && ui.abre('missoes'), grupo: v => v && ui.abre('grupo'), menu: v => v && ui.menu(),
});
const usaHab = i => { if (J.modo === 'jogo' && !J.trava) { miraMouse(); J.heroi.usa(i); } };
function miraMouse() { if (!ent.mouse || !J.heroi) return; const p = J.mundo.daTela(ent.mx, ent.my), h = J.heroi; h.ang = Math.atan2((p.y - h.y + .4) / YV, p.x - h.x); }

// ---- laço
const olho = { x: 0, y: 0 };                 // quanto a câmera olha adiante
function quadro(ts) {
  requestAnimationFrame(quadro); if (document.hidden) return; let dt = Math.min(.05, Math.max(0, (ts - ult) / 1000)); const bruto = (ts - ult); ult = ts; mediaQuadro(bruto); if (ui.pausa()) { rel.passo(0); if ((mini += dt) > .5) { mini = 0; } return; } passo(dt); pintaTudo(dt);
}
function mediaQuadro(ms) { if (J.dprTeste || J.S?.op?.qual || ms > 200) return; soma += ms; if (++medidos < 100) return; const m = soma / medidos; medidos = soma = 0; if (m > 27 && lentos < 3) { lentos++; J.fx.qualidade = 1 - lentos * .2; redimensiona(); } }
export function passo(real) {
  const d = rel.passo(real * (J.velTeste || 1)); J.dt = d; J.t += d; const M = J.mundo; M.t += d; M.dt = d; if (J.modo !== 'jogo') { M.camera(d, M.alvo?.x ?? M.cam.x, M.alvo?.y ?? M.cam.y, 2); return; }
  const S = J.S, h = J.heroi; S.tempo += d; if (S.rodada && S.rodada <= S.tempo) { S.rodada = 0; for (const v of J.grupo) v.recalcula(); } if (J.horaFixa != null) { const q = ((J.horaFixa - M.hora + 1.5) % 1) - .5; M.hora = (M.hora + Math.sign(q) * Math.min(Math.abs(q), d * .16) + 1) % 1; } else if (!J.trava) M.hora = (M.hora + d / 900) % 1; leEntrada(); if (J.trava) { J.entrada.x = J.entrada.y = 0; }
  atualizaCampo(M.atual, h.x, h.y); if (atqBotao && !J.trava && !h.ocupado && !h.caido) { miraMouse(); h.ataca(); }
  for (const v of J.grupo) { passaEfeitos(v, d); passaCorpo(v, d); v.quadro(d); } for (const v of J.inimigos) { if (!v.morto) { passaEfeitos(v, d); passaCorpo(v, d); } const longe = Math.abs(v.x - h.x) > 15 || Math.abs(v.y - h.y) > 12; if (!longe || v.acordado) v.quadro(d); } J.inimigos = J.inimigos.filter(v => !v.fim);
  for (const v of J.aliados.slice()) { if (!v.caido) { passaEfeitos(v, d); passaCorpo(v, d); } v.quadro(d); } for (const f of J.figuras.slice()) f.quadro(d);
  passaProj(d); passaAreas(d); separa([...J.grupo.filter(q => !q.caido && q.ocupado !== 'salto' && !(J.alto && q === h)), ...J.aliados.filter(q => !q.caido), ...J.inimigos.filter(q => !q.morto && !q.escondido && Math.abs(q.x - h.x) < 9)]); for (const n of J.npcs) n.quadro(d); terra.quadro(d); objetos.quadro(d); lampada.quadro(d); montaria.quadro(d); gancho.quadro(d); pista.quadro(d); if (J.quemFala) for (const L of [J.npcs, J.figuras, J.aliados, J.grupo, J.inimigos]) for (const v of L) if (v.a && (v.id === J.quemFala || v.d?.arte === J.quemFala)) { v.a.fala = 1; if (v.a.dir === 'costas' && !v.vv) v.a.dir = 'lado'; }      // quem está falando gesticula, e não fala de costas para quem joga
  const u = J.trilha[J.trilha.length - 1]; if (!u || dist(u, h) > .1) { J.trilha.push({ x: h.x, y: h.y }); if (J.trilha.length > 60) J.trilha.shift(); S.estat.passos += .1; }
  const antes = J.combate; J.combate = J.t - J.combateT < 1.8 && J.inimigos.some(v => v.acordado && !v.morto && v.est !== 'volta') ? 1 : 0; J.eliteViva = J.combate && J.inimigos.some(v => v.elite && v.acordado && !v.morto); if (antes !== J.combate) { J.mudou = J.t; if (!J.combate) { for (const v of J.grupo) if (v.caido && !J.derrota) rel.espera(1.2).then(() => { if (v.caido && !J.combate && !J.derrota) { v.levanta(.35); ui.grupo(); } }); } ui.combate?.(J.combate); } if (J.combate && J.t - (J.mudou || 0) > .5 || !J.combate && J.t - (J.mudou || 0) > 3) jogo.musica(); if (!J.combate && !J.trava && !J.x1) for (const v of vivos()) if (v.hp < v.st.hp) v.hp = Math.min(v.st.hp, v.hp + v.st.hp * d * (J.t - (J.mudou || 0) > 4 ? .035 : .008));
  // respiro depois do chefe: música de fogueira, luz subindo do chão e nenhum bicho voltando por meio minuto. Acaba se outra briga começa
  if (J.respiro) { if (J.trava) J.respiro = Math.max(J.respiro, J.t + 18); if (J.t > J.respiro || J.chefe || J.combate && J.t - J.mudou > 2.5 && J.respiro - J.t < 27) J.respiro = 0; else if (Math.random() < d * 11 * Math.min(1, (J.respiro - J.t) / 6)) J.fx.par({ x: h.x + sorte(-2.4, 2.4), y: h.y + sorte(-1.6, 1.9), vx: sorte(-.12, .12), vy: -sorte(.12, .4), tam: sorte(.022, .055), c: [1, .84, .42], a: .85, dur: sorte(1.8, 3.4), onda: .5, tp: Math.random() < .25 ? 5 : 0 }); }
  if (J.x1) J.x1.quadro(d); else if (J.t > prxVolta) { prxVolta = J.t + 1.5; jogo.repoe(); }
  if (!J.x1) { jogo.travessia(); missoes.quadro(d); } ritmo.quadro(); if (J.t - salvou > 25 && !J.combate && !J.trava && !J.chefe) jogo.salva();
  // câmera: um pouco à frente do herói; na luta, puxa para o meio da briga
  olho.x = segue(olho.x, J.entrada.x * .8, 2.6, d); olho.y = segue(olho.y, J.entrada.y * .55, 2.6, d); let ax = h.x + olho.x, ay = h.y - .45 + olho.y; if (J.foco) { ax = J.foco.x; ay = J.foco.y + (J.falando ? .11 * M.cam.vh : 0); /* a caixa de conversa cobre a parte de baixo */ } else if (J.combate && !J.olhoLivre) { let sx = 0, sy = 0, n = 0; for (const v of J.inimigos) if (v.acordado && !v.morto && distE(v, h) < 6) { sx += v.x; sy += v.y; n++; } if (n) { ax = h.x + lim((sx / n - h.x) * .32, -1.3, 1.3); ay = h.y - .4 + lim((sy / n - h.y) * .3, -1.2, 1.2); } }
  const cf = J.chefe; if (cf && !J.foco && !J.olhoLivre && !cf.morto && !cf.escondido && cf.a && distE(cf, h) < 7) { const vh = M.cam.vh, topo = cf.y - (cf.a.voa || 0) - cf.a.alto - .12; ay = Math.max(Math.min(ay, topo + vh / 2 - J.altoPainel / M.alturaHeroi), h.y + .1 - vh * (J.altoPainel < 200 ? .37 : ent.toque ? .16 : .32)); if (J.altoPainel > 200) ax = h.x + lim((cf.x - h.x) * .5, -1.5, 1.5); }   // a cabeça do chefe abaixo da barra de vida, sem perder o herói
  if (J.x1?.rival) { const L = J.x1.par ? J.x1.todos().filter(v => !v.caido).concat(h) : [h, J.x1.rival], X = L.map(v => v.x), Y = L.map(v => v.y), x0 = Math.min(...X), x9 = Math.max(...X), y0 = Math.min(...Y), y9 = Math.max(...Y), dx = x9 - x0, dy = y9 - y0; ax = (x0 + x9) / 2; ay = (y0 + y9) / 2 - .4; if (J.x1.par) { ax = lim(ax, h.x - 1.5, h.x + 1.5); ay = lim(ay, h.y - 1.9, h.y + 1.1); } J.zoomBase = lim(Math.min(innerWidth / M.alturaHeroi / (dx + 2.1), innerHeight * .55 / M.alturaHeroi / (dy + 1.9)), .7, 1.1); if (rel.lento === 1) M.cam.alvoZoom = J.zoomBase; }   // no duelo os dois ficam sempre na tela
  else if (J.x1?.on && !J.foco) { const L = J.inimigos.filter(v => !v.morto && !v.escondido), P = v => Math.max(0, v.a.tam - 1) * .55, x0 = Math.max(h.x - 3.6, Math.min(h.x, ...L.map(v => v.x - P(v)))), x9 = Math.min(h.x + 3.6, Math.max(h.x, ...L.map(v => v.x + P(v)))), y0 = Math.max(h.y - 3, Math.min(h.y, ...L.map(v => v.y))), y9 = Math.min(h.y + 3, Math.max(h.y, ...L.map(v => v.y))); ax = lim((x0 + x9) / 2, h.x - 1.5, h.x + 1.5); if (!J.chefe) ay = lim((y0 + y9) / 2 - .4, h.y - 1.7, h.y + .6); J.zoomBase = segue(J.zoomBase, lim(Math.min(innerWidth / M.alturaHeroi / (x9 - x0 + 1.6), innerHeight * .55 / M.alturaHeroi / (y9 - y0 + 1.7)), .8, 1), 1.6, d); if (rel.lento === 1) M.cam.alvoZoom = J.zoomBase; }   // no desafio a câmera abre quando os monstros se espalham
  else if (M.folga.lado && !J.foco) ax += .42;
  ajustaAltura(0); M.camera(d, ax, ay, J.foco ? 3.2 : 6.5); M.atual.fluxo(M.cam); if (M.viz) M.viz.fluxo?.(M.cam); J.fx.ambiente(M.atual, d); J.fx.quadro(d); ui.quadro(d); passaBaloes(d); papos.quadro(d);
}

const COR_VIDA = [.86, .2, .16], COR_ELITE = [1, .66, .2], COR_FUNDO = [.05, .04, .05], COR_ESC = [.55, .82, 1], COR_GUARDA = [.42, .72, 1], COR_ABERTA = [1, .86, .4], COR_RITMO = [1, .8, .36], COR_CHEIO = [1, .5, .2], COR_AMIGO = [.36, .85, .42];
export function pintaTudo() {
  const M = J.mundo, fx = J.fx; if (!M.atual) return; M.clima(J.dt || 0); objetos.luzes(); M.pintaLuz(); M.pinta(); terra.pintaChao(); fx.pintaChao(); objetos.pintaChao(); const L = [...J.inimigos, ...J.grupo, ...J.aliados, ...J.npcs].filter(v => !v.escondido).map(v => v.a).concat(J.extras, objetos.atores()); const c = M.cam, vis = L.filter(a => (a.vx0 === undefined ? Math.abs(a.x - c.x) < c.vw / 2 + 2.5 : a.vx0 < c.x + c.vw / 2 + .3 && a.vx1 > c.x - c.vw / 2 - .3) && a.y > c.y - c.vh / 2 - 1 && a.y - a.alto * 1.6 - a.voa - (a.alt || 0) < c.y + c.vh / 2 + 1);
  mistura('normal'); for (const a of vis) a.pintaSombra(M); vis.sort((a, b) => a.y + a.ordem - b.y - b.ordem); for (const a of vis) { terra.pintaAte(a.y + a.ordem); a.pinta(M); } terra.pintaAte(1e9); objetos.pintaAlto(); fx.pintaAlto();
  if (J.modo === 'jogo' && !J.cena) for (const v of J.inimigos) { if (v.morto || v.chefe || !(v.barraT > 0 || v.acordado && v.hp < v.st.hp) || v.escondido) continue; const p = M.tela(v.x, v.y - v.a.voa - v.a.alto - .13), w = v.elite ? 58 : 40, k = lim(v.hp / v.st.hp, 0, 1), kv = lim(v.hpV / v.st.hp, 0, 1); fx.barra(p.x - w / 2 - 1, p.y - 1, w + 2, 6, COR_FUNDO, .75); fx.barra(p.x - w / 2, p.y, w * kv, 4, [1, .85, .6], .8); if (k > 0) fx.barra(p.x - w / 2, p.y, Math.max(3, w * k), 4, v.elite ? COR_ELITE : COR_VIDA, 1); if (v.escudo > 0) fx.barra(p.x - w / 2, p.y - 3, w * lim(v.escudo / v.st.hp, 0, 1), 2, COR_ESC, 1); if (v.gM && (v.gd > 0 || v.aberto > J.t)) { const n = v.gM, g = 2, l = (w - (n - 1) * g) / n, ab = v.gd <= 0; for (let i = 0; i < n; i++) if (ab || i < v.gd) fx.barra(p.x - w / 2 + i * (l + g), p.y + 7, l * (ab ? 1 : lim(v.gd - i, 0, 1)), 3, ab ? COR_ABERTA : COR_GUARDA, ab ? .4 + .6 * Math.abs(Math.sin(J.t * 9)) : .95); } }
  if (J.modo === 'jogo' && J.heroi && !J.heroi.caido && ritmo.v && !J.cena) { const p = M.tela(J.heroi.x, J.heroi.y - J.heroi.a.alto - .12), x = p.x - 23; for (let i = 0; i < RITMO_MAX; i++) { fx.barra(x + i * 12 - 1, p.y - 1, 10, 5, COR_FUNDO, .5); if (i < ritmo.v) fx.barra(x + i * 12, p.y, 8, 3, ritmo.v === RITMO_MAX ? COR_CHEIO : COR_RITMO, 1); } }
  if (J.modo === 'jogo' && J.combate) for (const v of J.grupo.concat(J.aliados)) { if (v.caido || v === J.heroi) continue; const p = M.tela(v.x, v.y - v.a.alto - .1), w = 32, k = v.hp / v.st.hp; if (k > .995) continue; fx.barra(p.x - w / 2 - 1, p.y - 1, w + 2, 5, COR_FUNDO, .6); fx.barra(p.x - w / 2, p.y, Math.max(3, w * k), 3, COR_AMIGO, .95); }
  objetos.marcas(); fx.pintaTela();
}
