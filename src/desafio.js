// Arena do Desafio: ondas de monstros na roda de pedra. Depois de cada onda, quem joga escolhe: guardar as moedas ou pegar uma bênção e arriscar mais uma.
// Usa a arena, os lutadores e os botões do duelo (x1.js); aqui só muda quem vem do outro lado e o que se ganha.
import { J, toca, pan } from './ctx.js';
import { rel, sorte, lim, escolhe, E } from './tempo.js';
import { x1, guarda, envia, ficha, limpaNome, ORD } from './x1.js';
import { Heroi } from './heroi.js';
import { Inimigo, zeraFichas } from './inimigo.js';
import { Figurante } from './aliado.js';
import { fere, poeEfeito, poeEscudo, cura, distE, angE, YV } from './combate.js';
import { derruba } from './peso.js';
import { temFolha } from './ator.js';
import { tex, BASE, arq } from './carga.js';
import { FX } from './fx.js';
import { cor } from './gl.js';
import { ui, el, $, esc } from './ui.js';
import { balao, calaBaloes } from './balao.js';
import { ritmo } from './ritmo.js';
import { LUTADORES } from './dados/lutadores.js';
import { INIMIGOS } from './dados/inimigos.js';
import { TEMAS, PAPEL, BENCAOS, GRITOS, FORCA } from './dados/desafio.js';
import * as salva from './salva.js';

const RAIO = 3.35, NV = 20, VIDA = 2.3, DEF = 20, AURA = '#ffd76a';
const tema = n => TEMAS[Math.floor((n - 1) / 5) % TEMAS.length], ehChefe = n => n % 5 === 0;
const recordes = () => { try { return JSON.parse(guarda('recordes') || '{}') || {}; } catch { return {}; } };

// ---- link do desafio: lutador, onda e apelido
export const linkDesafio = o => `${location.origin}${location.pathname}?desafio=${[o.f, o.n, encodeURIComponent(o.q || '')].join('.')}`;
export function leDesafio(q = location.search) {
  const v = new URLSearchParams(q).get('desafio'); if (!v || v.length > 90) return null; const [f, n, q2 = ''] = v.split('.'); if (!Object.hasOwn(LUTADORES, f) || !/^[1-9]\d{0,2}$/.test(n)) return null;
  let nome = q2; try { nome = decodeURIComponent(q2); } catch { /* fica como veio */ } return { f, n: +n, q: limpaNome(nome) };
}
// ---- o que se ganhou espera no cofre e entra no save quando a campanha abrir
const cofre = () => { try { return JSON.parse(guarda('cofre') || '{}') || {}; } catch { return {}; } };
const par = v => Array.isArray(v) ? [+v[0] || 0, +v[1] || 0] : [0, 0];      // [moedas, baús]
function poeNoCofre(n, b) { const u = salva.ultimo(salva.todos())?.n || 0, c = cofre(), q = par(c[u]); c[u] = [Math.min(99999, q[0] + n), Math.min(99, q[1] + b)]; guarda('cofre', JSON.stringify(c)); return u; }
export function abreCofre(S, novo) { const c = cofre(), v = salva.vaga; if (!(c[v] || c[0])) return null; const a = par(novo ? 0 : c[v]), b = par(c[0]), q = Math.round(Math.max(0, a[0] + b[0])), n = Math.round(Math.max(0, a[1] + b[1])); delete c[v]; delete c[0]; guarda('cofre', JSON.stringify(c)); if (!q && !n) return null; S.ouro += q; if (n) S.sinais.bausDz = (S.sinais.bausDz || 0) + n; return [q, n]; }
// cada dia um lutador rende mais moedas
const doDia = () => ORD[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) * 11 % ORD.length];

export const desafio = Object.assign(Object.create(x1), {
  ondas: 1, regra: { v0: 430, v: 1.1, f0: 250, f: 1.14, cura: .06 },      // vida e força de um miúdo na primeira onda, quanto sobem a cada uma, e quanto se respira entre elas
  forca: FORCA, on: 0, ben: {}, esp: [], fila: [],
  todos: () => [J.heroi], passo: () => 1,

  // ---- contas: o lutador, o que ele bate e o que leva
  mede(h) {
    const k = this.forca[this.f] || 1, B = this.ben, s = h.st; for (const b in B) { const m = BENCAOS[b].m; for (const q in m) s[q] = (s[q] || 0) + m[q] * B[b]; }
    h.fx = k * (1 + .15 * (B.mao || 0)); s.hp = Math.round(s.hp * VIDA * k * (1 + .2 * (B.vida || 0))); s.vel *= 1 + .08 * (B.pes || 0);
  },
  pesa(de, em) { const B = this.ben; return de.time === 0 ? J.heroi.fx * (em.chefe || em.elite ? 1 + .3 * (B.cacador || 0) : 1) : .88 ** (B.pedra || 0); },
  ajusta(v, papel) { const n = this.n - 1, P = PAPEL[papel], R = this.regra, s = v.st; s.hp = v.hp = v.hpV = Math.round(R.v0 * R.v ** n * P.v * sorte(.93, 1.07)); s.atq = s.mag = R.f0 * R.f ** n * P.f; s.def = DEF; v.persegue = 1; return v; },
  servo(v) { this.ajusta(v, 'servo'); },

  // ---- quem vem em cada onda
  monta(n) {
    const T = tema(n), k = (n - 1) % 5, g = Math.floor((n - 1) / 5), L = [], poe = (l, p, q) => { for (let i = 0; i < q; i++) L.push([escolhe(l), p]); };
    if (k === 4) { L.push([T.chefe, 'chefe']); poe(T.m, 'm', Math.min(4, g)); return L; }
    if (k === 2) poe(T.f.concat(T.m), 'elite', g > 2 ? 2 : 1); if (k === 3) poe(T.f, 'f', g > 1 ? 2 : 1); if (k === 1 || k === 3) poe(T.l, 'l', g > 1 ? 2 : 1); poe(T.m, 'm', (n < 3 ? 3 : 4) + Math.min(4, g)); return L;
  },
  // entra pela beira da roda, longe de quem joga
  lugar(perto) { const h = J.heroi, z = this.z; let m = null, mk = -1e9; for (let i = 0; i < 14; i++) { const w = Math.random() * 6.283, r = perto ? 2.2 : sorte(2.5, 3.1), q = { x: this.c.x + Math.cos(w) * r, y: this.c.y + Math.sin(w) * r * YV }; if (!z.livre(q.x, q.y)) continue; const k = Math.min(perto ? 3.4 : 2.6, distE(q, h)) - J.inimigos.reduce((s, v) => s + (v.morto ? 0 : Math.max(0, .9 - distE(q, v))), 0) + Math.random() * .3; if (k > mk) { mk = k; m = q; } } return m || { x: this.c.x, y: this.c.y - 2 }; },
  poe([id, papel]) {
    const [a, e] = id.split(':'), q = this.lugar(papel === 'chefe'), v = new Inimigo(a, NV, q.x, q.y, this.z, { elite: papel === 'elite', desperto: 1, missao: 'dz' /* bicho não fica zonzo pedindo para ser acalmado */ }), c = INIMIGOS[a].cor; this.ajusta(v, papel); if (e) { v.a.tam *= +e; v.r *= 1.25; } v.acordado = true; v.est = 'caca'; v.surge = papel === 'chefe' ? 1.1 : .75; v.a.alfa = 0; v.a.vira = J.heroi.x > q.x ? 1 : -1; rel.anima(.4, k => { v.a.alfa = k; });
    J.fx.fumo(q.x, q.y - .3, '#6a5a86', { n: papel === 'chefe' ? 8 : 4, tam: papel === 'chefe' ? 1.2 : .7, dur: .8, espalha: papel === 'chefe' ? 1.2 : .5 }); J.fx.onda(q.x, q.y, c, papel === 'chefe' ? 2.4 : .9, .5); J.inimigos.push(v); if (papel === 'chefe') { J.chefe = v; ui.chefe(v); toca('rugido', { forca: .9 }); J.mundo.treme(.12); } return v;
  },
  leva() { this.prxL = J.t + 9; const n = Math.min(this.fila.length, 5); toca('sombra', { forca: .4 }); this.fila.splice(0, n).forEach((q, i) => { this.vem++; rel.espera(i * .16).then(() => { this.vem--; if (this.on === 1) this.poe(q); }); }); },

  async onda(n) {
    this.n = n; const h = J.heroi, T = tema(n), chefe = ehChefe(n), B = this.ben; J.horaFixa = T.hora; this.fila = this.monta(n); this.total = this.fila.length; this.vem = 0; J.trava = 0; this.on = 3; this.marca(); zeraFichas(); h.cd = [0, 0, 0]; h.cdK = 0; h.cdC = {};
    J.musCena = chefe ? 'chefe' : 'batalha'; J.jogo.musica(); ui.nomeGrande(`Onda ${n}`, chefe ? INIMIGOS[T.chefe].nome : '', chefe ? 1 : 0, 1); toca('trompa', { forca: chefe ? .8 : .45 }); if (B.escudo) poeEscudo(h, h.st.hp * .15 * B.escudo, 60); if (this.antes && n === this.antes + 2) this.grita('recorde'); else if (chefe) this.grita('chefe'); else if (n === 1) this.grita('comeco'); else if (n === TEMAS.length * 5 + 1) this.grita('volta');
    const vez = this.vez; await rel.espera(chefe ? 1.3 : .8, 1); if (this.fora || vez !== this.vez) return 0; this.on = 1; this.leva(); return new Promise(ok => { this.fimOnda = ok; });
  },
  quadro(dt) {
    if (!this.on) return; const h = J.heroi; for (const v of [h, ...J.inimigos]) { const d = distE(this.c, v), R = RAIO + (v === h ? 0 : .45); if (d > R && !(v.morto && v !== h)) { const w = angE(v, this.c), k = d - R; v.x += Math.cos(w) * k; v.y += Math.sin(w) * k * YV; } }
    this.espadas(dt); if (J.t > (this.prxO || 0)) { this.prxO = J.t + .7; for (const q of this.publico) q.olha(h.x); } if (this.on !== 1) return; J.combateT = J.t; const L = J.inimigos.filter(v => !v.morto); if (this.fila.length && (L.length + this.vem < 3 || J.t > this.prxL)) this.leva(); this.restam = L.length + this.fila.length + this.vem; if (this.restam !== this._r) { this._r = this.restam; this.marca(); }
    if (!this.pouco && h.hp < h.st.hp * .25) { this.pouco = 1; this.grita('pouco'); } if (!this.restam) { this.on = 2; this.fimOnda(1); }
  },
  // uma linha de vez em quando, na voz do arauto
  grita(q) { const c = this.arauto; if (!c || J.t < (this.prxG || 0)) return; this.prxG = J.t + 5; balao(c, escolhe(GRITOS[q])); c.salta?.(q === 'venceu' || q === 'recorde' ? 2 : 1); },

  // ---- bênçãos que agem na luta
  forte(q, m, o = {}) { const h = J.heroi; return fere(h, q, m, { mix: 1, mag: h.st.mag > h.st.atq ? 1 : 0, som: 0, kb: .08, ...o }); },
  // chamado a cada golpe que entra (combate.js)
  bateu(de, em, d, o, cr) {
    const h = J.heroi, B = this.ben; if (de !== h || o.mix || em.time === 0) return; const n = this.golpes = (this.golpes || 0) + 1, forca = Math.max(h.st.atq, h.st.mag) * h.fx;
    if (B.brasa && n % 3 === 0) poeEfeito(em, 'queimar', 3, forca * (.05 + .09 * B.brasa), h); if (B.gelo && n % (11 - 2 * B.gelo) === 0) { if (em.chefe) poeEfeito(em, 'lento', 2); else poeEfeito(em, 'congelar', 1.2); toca('gelo', { forca: .4, pan: pan(em.x) }); J.fx.faiscas(em.x, em.y - em.a.alto * .5, '#bff0ff', 12, 1, { tp: 7, ad: .3 }); }
    if (B.raio && cr) { let p = em; const ja = new Set([em]); for (let i = 0; i < 1 + B.raio; i++) { let m = null, md = 3; for (const v of J.inimigos) { if (v.morto || v.escondido || ja.has(v)) continue; const q = distE(p, v); if (q < md) { md = q; m = v; } } if (!m) break; ja.add(m); const a = p, b = m; rel.espera(.05 + i * .06).then(() => { if (b.morto) return; J.fx.raio(a.x, a.y - a.a.alto * .5, b.x, b.y - b.a.alto * .5, '#43d9ff', .28, .5); this.forte(b, .55, { elem: 'raio' }); }); p = m; } toca('raio', { forca: .35, pan: pan(em.x) }); }
  },
  matou(v) {
    if (v.chefe && J.chefe === v) { J.chefe = null; ui.chefe(null); toca('vitoria', { atraso: 1 }); this.grita('venceu'); } const k = this.ben.estouro; if (!k || this.on !== 1) return;
    const { x, y } = v, r = 1.15 + .3 * k; rel.espera(.14).then(() => { J.fx.figura('fx_explosao', x, y - .35, 1.1 + .3 * k, .4, { brilho: 1.2 }); J.fx.onda(x, y, '#ff9a4a', r, .35); J.fx.faiscas(x, y - .3, '#ffb060', 14, 1.6); toca('explosao', { forca: .4, pan: pan(x) }); for (const q of J.inimigos) if (!q.morto && !q.escondido && distE({ x, y }, q) - q.r < r) this.forte(q, .5 + .25 * k, { elem: 'fogo', kb: .3 }); });
  },
  // a esquiva solta o trovão
  conta(h, k) {
    const n = this.ben.passo; if (k !== 'esq' || h !== J.heroi || !n || this.on !== 1 || J.t < (this.prxP || 0)) return; this.prxP = J.t + 1.1; const x = h.x, y = h.y, r = 1 + .3 * n; J.fx.raio(x + .15, y - 2.8, x, y - .1, '#43d9ff', .3, .8); J.fx.onda(x, y, '#8fe8ff', r, .4); J.fx.faiscas(x, y - .1, '#bff0ff', 14, 1.4, { tp: 5 }); toca('raio', { forca: .5, pan: pan(x) });
    for (const q of J.inimigos) if (!q.morto && !q.escondido && distE({ x, y }, q) - q.r < r) this.forte(q, .7 + .35 * n, { elem: 'raio', kb: .45 });
  },
  // espadas de luz em volta de quem joga
  espadas(dt) {
    const k = this.ben.laminas || 0, h = J.heroi, n = k && !h.caido && this.on ? 1 + k : 0, L = this.esp; if (n && !this.fig) { this.fig = 1; tex('fx_espadaluz.webp', { mip: true }).then(q => { this.fig = q; }, () => {}); } while (L.length > n) J.fx.tira(L.pop()); if (!n || !this.fig.t) return;
    while (L.length < n) L.push(J.fx.add({ tipo: FX.figura, x: h.x, y: h.y, w: .3, h: .85, cor: '#ffffff', m: this.fig.t, g: 1.15, s: 0, k: 1 })); this.gE = (this.gE || 0) + dt * 3.6; const R = 1.12; L.forEach((q, i) => { const w = this.gE + i * 6.283 / n, x = Math.cos(w), y = Math.sin(w) * YV; q.x = h.x + x * R; q.y = h.y - h.a.alto * .4 + y * R; q.rot = Math.atan2(y, x) - 1.571; q.alfa = this.on === 1 ? 1 : .55; if (Math.random() < dt * 9) J.fx.par({ x: q.x, y: q.y, vy: -.2, tam: .03, c: [1, .84, .42], dur: .4 }); });
    if (this.on !== 1) return; for (const v of J.inimigos) { if (v.morto || v.escondido || J.t < (v.corteT || 0)) continue; const d = distE(h, v); if (d > R + .5 + v.r) continue; for (let i = 0; i < n; i++) { const w = this.gE + i * 6.283 / n; if (Math.hypot(h.x + Math.cos(w) * R - v.x, (h.y + Math.sin(w) * R * YV - v.y) / YV) < .36 + v.r) { v.corteT = J.t + .55; this.forte(v, .32, { elem: 'espirito' }); break; } } }
  },

  // ---- cair
  cai(h, de, g) {
    if (this.on !== 1 || h.caido) { h.hp = Math.max(1, h.hp); return; }
    if (this.ben.chance && !this.gastou) { this.gastou = 1; h.hp = Math.round(h.st.hp * .5); h.invul = 2.2; h.ef = {}; J.fx.coluna(h.x, h.y, AURA, 1.2, 1.1); J.fx.onda(h.x, h.y, AURA, 2.6, .6); J.mundo.treme(.1); toca('cura'); toca('nivel', { forca: .7 }); ui.aviso('Segunda Chance: de pé outra vez!', '#ffe08a'); rel.lento = .35; rel.espera(.7, 1).then(() => { rel.lento = 1; }); for (const v of J.inimigos) if (!v.morto && distE(h, v) < 2.6) { v.kx += Math.cos(angE(h, v)) * 6; v.ky += Math.sin(angE(h, v)) * 5; if (!v.chefe) poeEfeito(v, 'atordoar', 1); } this.marca(); return; }
    h.hp = 0; h.caido = .01; h.tk++; h.ocupado = null; h.ef = {}; h.escudo = 0; h.a.alt = 0; derruba(h, de, g); toca('morte', { forca: .8 }); J.mundo.treme(.1); this.on = 2; rel.lento = .35; rel.espera(1.1, 1).then(() => { rel.lento = 1; this.fimOnda(0); });
  },

  // ---- a partida
  premio(n) { return Math.round(this.k * (4 + 1.6 * n) * (ehChefe(n) ? 3 : 1) * (1 + .25 * (this.ben.ouro || 0)) * (this.dia ? 1.5 : 1)); },
  async joga(f, alvo) {
    const vez = this.vez = (this.vez || 0) + 1, parou = () => this.fora || vez !== this.vez; this.f = f; this.alvo = alvo || null; this.lut = LUTADORES[f]; this.dia = f === doDia(); this.antes = recordes()[f] || 0; this.ben = {}; this.gastou = this.pouco = this.golpes = 0; this.fora = 0; this.on = 0; await ui.cortina(1); const esp = el('<p class="dzc">Abrindo a arena</p>'); document.body.append(esp);
    try { await this.entraArena(); await this.poeHeroi(f); await Promise.allSettled(this.artes(1)); } catch (e) { console.error(e); esp.remove(); await ui.cortina(0); return this.falha?.('Não deu para abrir a arena. Tente de novo.'); }
    for (const q of ['#titulo', '#x1f', '#x1t']) $(q)?.remove(); const nv = Math.max(1, ...Object.values(salva.ultimo(salva.todos())?.S?.herois || {}).map(q => q.nv || 1)); this.k = (60 + nv * 16) / 68; this.pote = 0; this.n = 0; J.inimigos.length = J.proj.length = J.areas.length = J.avisos.length = J.aliados.length = J.figuras.length = 0; J.chefe = null; ritmo.zera(); J.modo = 'jogo'; J.derrota = 0; document.body.classList.add('dz'); this.plateia(); const h = J.heroi, M = J.mundo; ui.hud(true); ui.chefe(null); M.hora = J.horaFixa = TEMAS[0].hora; M.corta(h.x, h.y - .4); M.medidas(); M.clima(0); this.z.fluxo(M.cam, 1); J.jogo.liga(); if (!this.sai_) { this.sai_ = el('<button type="button" class="x1s">Sair</button>'); this.sai_.onclick = () => this.pedeSair(); $('#hud').append(this.sai_); } this.marca(); esp.remove();
    await ui.cortina(0); for (let n = this.ini || 1; ; n++) {
      const r = await this.onda(n); if (parou()) return; if (!r) return this.fim(0); this.pote += this.premio(n); this.publico.forEach((q, i) => rel.espera(.1 + i * .09).then(() => q.salta(ehChefe(n) ? 4 : 2))); for (let i = J.proj.length; i--;) J.proj.splice(i, 1); J.areas.length = 0; h.invul = 99; cura(h, h.st.hp * ((ehChefe(n) ? .3 : this.regra.cura) + .1 * (this.ben.respiro || 0))); if (ehChefe(n + 1) || n % 5 === 0) this.artes(n + 1).forEach(p => p.catch(() => {})); await rel.espera(ehChefe(n) ? 1.9 : .75, 1); if (parou()) return; const b = await this.painel(n); if (parou()) return; if (!b) return this.fim(1); this.ganha(b);
    }
  },
  artes(n) { const T = tema(n + (ehChefe(n) ? 1 : 0)); return [...new Set([...T.m, ...T.l, ...T.f, tema(n).chefe, T.chefe])].map(q => INIMIGOS[q.split(':')[0]].arte).filter(temFolha).map(a => tex(`a_${a}.webp`, { mip: true })); },
  async poeHeroi(f) { const F = LUTADORES[f], h = new Heroi(F.h, ficha(F)); h.nome = J.semNome = F.nome; await h.a._p.catch(() => {}); for (let i = 0; i < 200 && h.d.arte && h.a.arte !== h.d.arte && h.temRoupa(); i++) await new Promise(ok => setTimeout(ok, 40)); h.zona = h.a.zona = this.z; h.poeXY(this.c.x, this.c.y); J.grupo = [h]; J.heroi = h; h.sup = 25; },
  // quem veio assistir: o arauto anuncia, a torcida fica atrás da roda
  plateia() { this.publico = []; const P = [['cassiano', 455, 262, 1], ['nhoque', 420, 266, 1], ['pulga', 490, 266, -1], ['soneca', 345, 292, 1], ['dito', 572, 294, -1]]; for (const [a, x, y, vira] of P) if (temFolha(a)) { const q = new Figurante(a, x, y, { vira }, this.z); this.publico.push(q); if (a === 'cassiano') this.arauto = q; } },
  ganha(k) {
    const h = J.heroi, b = BENCAOS[k], c = b.au ? AURA : '#9fe8b0'; this.ben[k] = (this.ben[k] || 0) + 1; h.recalcula(); if (k === 'vida') cura(h, h.st.hp * .2); h.invul = .8; J.fx.coluna(h.x, h.y, c, 1, .9); J.fx.onda(h.x, h.y, c, 1.8, .5); J.fx.faiscas(h.x, h.y - .5, c, 22, 1.4, { tp: 5 }); toca(b.au ? 'nivel' : 'buff', { forca: .7 }); h.a.estica(.94, 1.1, .3); this.marca();
  },
  sorteia(n) {
    const B = this.ben, L = Object.keys(BENCAOS).filter(k => (B[k] || 0) < (BENCAOS[k].max || 3)), R = []; for (let i = 0; i < 3 && L.length; i++) { const au = ehChefe(n) || Math.random() < .27 ? 1 : 0, M = L.filter(k => (BENCAOS[k].au || 0) === au), T = M.length ? M : L, P = T.map(k => B[k] ? 1.7 : 1); let s = Math.random() * P.reduce((a, b) => a + b, 0), k = T[T.length - 1]; for (let j = 0; j < T.length; j++) if ((s -= P[j]) < 0) { k = T[j]; break; } R.push(k); L.splice(L.indexOf(k), 1); } return R;
  },
  // ---- o painel entre as ondas: um toque escolhe a bênção e chama a próxima onda
  painel(n) {
    const B = this.ben, P = this.sorteia(n), prox = n + 1, ch = ehChefe(prox); J.trava = 1; this.on = 2; calaBaloes(); toca('cristal', { forca: .6 });
    const e = el(`<div class="dzp" id="dzp" role="dialog" aria-label="Escolha uma bênção"><div class="cx"><h2>Onda ${n} vencida</h2><p class="pote">${ui.icone('moedas', 30)}<b>${this.pote}</b><span>no pote</span></p><div class="cartas">${P.map((k, i) => { const b = BENCAOS[k], q = (B[k] || 0) + 1, M = b.max || 3; return `<button type="button" class="carta${b.au ? ' au' : ''}" data-k="${k}" style="--i:${i}">${ui.icone(b.ic, 54)}<span><strong>${esc(b.n)}</strong><small>${esc(b.t(q))}</small></span><u aria-label="Nível ${q} de ${M}">${'<i class="on"></i>'.repeat(q)}${'<i></i>'.repeat(M - q)}</u><kbd>${i + 1}</kbd></button>`; }).join('')}</div><p class="prox">${ch ? `Escolha uma bênção e enfrente ${esc(INIMIGOS[tema(prox).chefe].nome)}. Vale mais ${this.premio(prox)} moedas.` : `Escolha uma bênção e siga para a onda ${prox}. Vale mais ${this.premio(prox)} moedas.`}</p><button type="button" class="bt gua" data-k="">Parar e guardar ${this.pote} moedas</button><p class="risco">Se cair, você leva só metade.</p></div></div>`);
    document.body.append(e); const t0 = performance.now(); return new Promise(ok => {
      const fim = k => { if (performance.now() - t0 < 450) return; removeEventListener('keydown', tecla, true); this.fechaP = null; e.classList.add('sai'); setTimeout(() => e.remove(), 220); J.trava = 0; toca('ui_toque'); ok(k); }, tecla = v => { const i = +v.key - 1; if (P[i]) { v.preventDefault(); v.stopImmediatePropagation(); fim(P[i]); } }; this.fechaP = () => { removeEventListener('keydown', tecla, true); e.remove(); ok(null); };
      addEventListener('keydown', tecla, true); e.onclick = v => { const b = v.target.closest('[data-k]'); if (b) fim(b.dataset.k); };
    });
  },
  marca() {
    let h = $('#dzh'); if (!h) { h = el('<div id="dzh"><b></b><span class="po"></span><div class="bn"></div></div>'); $('#hud').append(h); } h.querySelector('b').textContent = `Onda ${Math.max(1, this.n)}`; h.querySelector('.po').innerHTML = `${ui.icone('moedas', 22)}${this.pote}`;
    h.querySelector('.bn').innerHTML = Object.entries(this.ben).map(([k, q]) => `<i class="b${k === 'chance' && this.gastou ? ' foi' : ''}">${ui.icone(BENCAOS[k].ic, 24)}${q > 1 ? `<u>${q}</u>` : ''}</i>`).join('');
  },
  pedeSair() {
    if (!this.on || $('#x1f') || $('#dzq')) return this.on ? 0 : this.sai(); toca('ui_toque'); ui.trancaPausa(1); const m = Math.round(this.pote / 2), e = el(`<div class="tela on x1f" id="dzq"><strong>Parar agora?</strong><p>${m ? `No meio da onda você leva só metade: ${m} moedas.` : 'O pote ainda está vazio.'}</p><button type="button" class="bt pri" data-i="fica">Continuar a luta</button><button type="button" class="bt" data-i="sai">Parar</button></div>`); document.body.append(e);
    e.onclick = v => { const i = v.target.closest('button')?.dataset.i; if (!i) return; toca('ui_toque'); e.remove(); ui.trancaPausa(0); if (i === 'sai') { this.fechaP?.(); this.fora = 1; this.on = 0; rel.lento = 1; this.fim(0, 1); } };
  },
  // ---- o fim: guardou, caiu ou parou
  fim(guardou, parou) {
    const f = this.f, F = this.lut, n = guardou ? this.n : this.n - 1, m = guardou ? this.pote : Math.round(this.pote / 2), R = recordes(), antes = R[f] || 0, novo = n > antes, A = this.alvo, falta = this.restam || 0, bau = n >= 10 && antes < 10 ? 1 : 0, C = J.chefe && !J.chefe.morto ? J.chefe : null, pct = C ? Math.max(2, Math.ceil(C.hp / C.st.hp * 100)) : 0; this.on = 0; calaBaloes(); J.trava = 1; J.musCena = null; J.chefe = null; if (novo) { R[f] = n; guarda('recordes', JSON.stringify(R)); } if (m || bau) this.saveN = poeNoCofre(m, bau); toca(guardou || novo ? 'vitoria' : 'derrota', { forca: .7 });
    const diz = guardou ? 'Você saiu com o pote cheio.' : parou ? n ? 'Você parou no meio da onda.' : '' : C ? `Faltavam ${pct}% da vida de ${C.nome}.` : falta === 1 ? 'Faltava só um monstro para passar!' : `Faltavam ${falta} monstros para passar.`, B = Object.entries(this.ben);
    const e = el(`<div class="tela x1f dzf on" id="x1f"><div><strong>${n ? n === 1 ? 'Você venceu 1 onda' : `Você venceu ${n} ondas` : parou ? 'Você parou na onda 1' : 'Você caiu na onda 1'}</strong>${diz ? `<p>${esc(diz)}</p>` : ''}${B.length ? `<div class="bn">${B.map(([k, q]) => `<i class="b">${ui.icone(BENCAOS[k].ic, 30)}${q > 1 ? `<u>${q}</u>` : ''}</i>`).join('')}</div>` : ''}${m ? `<p class="pote">${ui.icone('moedas', 30)}<b>${m}</b><span>${guardou ? 'moedas' : 'moedas, metade do pote'}</span></p><p class="onde">${this.saveN ? `Elas entram no Save ${this.saveN} quando você continuar a campanha.` : 'Elas ficam guardadas para quando você começar a campanha.'}</p>` : ''}${bau ? '<p class="rec">Você ganhou um Baú da Aurora! Ele aparece na campanha, depois da próxima luta.</p>' : ''}<p class="rec">${novo && n ? `${esc(F.nome)}: recorde novo!` : antes ? `${esc(F.nome)}: seu recorde é ${antes}` : ''}</p>${A ? `<p class="rec">${n > A.n ? A.q ? `Você passou ${esc(A.q)}!` : 'Você passou seu amigo!' : A.q ? `Marca de ${esc(A.q)}: ${A.n}. Dá para passar!` : `Marca do seu amigo: ${A.n}. Dá para passar!`}</p>` : ''}</div><div><button type="button" class="bt pri" data-i="de_novo">Tentar de novo</button>${n || antes ? '<button type="button" class="bt" data-i="manda">Desafiar um amigo</button><p class="est" aria-live="polite"></p>' : ''}<button type="button" class="bt" data-i="troca">Trocar de lutador</button><button type="button" class="lk" data-i="sai">Voltar ao início</button></div></div>`);
    document.body.append(e); e.onclick = v => { const i = v.target.closest('button')?.dataset.i; if (!i) return; toca('ui_toque'); if (i === 'sai') return this.sai(); if (i === 'de_novo') return this.joga(f, A); if (i === 'troca') { e.remove(); return this.tela(A); } const q = Math.max(n, antes); this.ultLink = linkDesafio({ f, n: q, q: guarda('nome') }); return envia(q === 1 ? `Venci 1 onda na Arena do Desafio do Warrior jogando de ${F.nome}. Duvido você passar de mim!` : `Venci ${q} ondas na Arena do Desafio do Warrior jogando de ${F.nome}. Duvido você passar de mim!`, this.ultLink, e.querySelector('.est')); };
  },

  // ---- escolha do lutador
  tela(alvo, volta) {
    $('#x1t')?.remove(); J.trava = 1; const R = recordes(), mel = Math.max(0, ...Object.values(R).map(Number)); const dia = doDia(); let f = alvo?.f || guarda('lutador'); if (!ORD.includes(f)) f = 'campeao';
    const e = el(`<div class="x1t" id="x1t"><div class="cx"><header>${alvo ? `${ui.rostoLut(alvo.f, 84)}<div><h2>${alvo.q ? `${esc(alvo.q)} desafiou você` : 'Um amigo desafiou você'}</h2><p>${alvo.n === 1 ? `Venceu 1 onda jogando de ${esc(LUTADORES[alvo.f].nome)}. Passe disso!` : `Venceu ${alvo.n} ondas jogando de ${esc(LUTADORES[alvo.f].nome)}. Passe disso!`}</p></div>` : `<div><h2>Arena do Desafio</h2><p>Vença ondas de monstros e encha o pote. Depois de cada onda: guardar as moedas ou arriscar mais uma?</p><p class="obs">10 ondas com um lutador valem um Baú da Aurora na campanha.</p></div>`}</header><p class="rec">Lutador do dia: ${esc(LUTADORES[dia].nome)}, com 50% mais moedas${mel ? `<br>${mel === 1 ? 'Seu recorde: 1 onda' : `Seu recorde: ${mel} ondas`}` : ''}</p><div class="gl" role="radiogroup" aria-label="Escolha o seu lutador">${ORD.map(k => `<button type="button" role="radio" data-f="${k}">${ui.rostoLut(k)}<b>${esc(LUTADORES[k].nome)}</b>${R[k] ? `<u${R[k] >= 10 ? ' class="dez"' : ''}>${R[k]}</u>` : ''}${k === dia ? `<em>${ui.icone('moedas', 26)}</em>` : ''}</button>`).join('')}</div><p class="jt"></p><div class="pes"><button type="button" class="lk" data-i="volta">Voltar</button><button type="button" class="bt pri" data-i="vai">Entrar na arena</button></div><p class="est" aria-live="polite"></p></div></div>`), poe = () => { for (const b of e.querySelectorAll('[data-f]')) b.setAttribute('aria-checked', b.dataset.f === f); e.querySelector('.jt').textContent = LUTADORES[f].jeito; }; poe(); document.body.append(e); this.falha = t => { e.vai = 0; if (!e.isConnected) document.body.append(e); e.querySelector('.est').textContent = t; };
    e.onclick = v => { const b = v.target.closest('button'); if (!b || e.vai) return; J.som.iniciar(); toca('ui_toque'); if (b.dataset.f) { f = b.dataset.f; guarda('lutador', f); poe(); } else if (b.dataset.i === 'vai') { e.vai = 1; this.joga(f, alvo); } else if (volta) { e.remove(); J.trava = 0; volta(); } else this.sai(); };
  },
});
