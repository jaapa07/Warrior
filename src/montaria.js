// O cervo que não apaga: montaria que Auren ganha na missão p5. Anda mais depressa fora de luta e some de cena quando o caminho pede pé no chão.
// Desenho provisório: enquanto não existir a folha `cervo` (arte/a_cervo.webp e medidas/cervo.json), entra o lobo cinzento com lampiões na cabeça.
import { J, toca } from './ctx.js';
import { rel, segue, sorte } from './tempo.js';
import { Ator, temFolha } from './ator.js';
import { cor } from './gl.js';

// para cada folha: tamanho, altura da sela e onde ficam os lampiões da galhada (x para a frente, altura)
const FOLHAS = { cervo: { tam: 1.7, sela: .5, pinta: 1, lume: [[.09, 1.25], [.37, 1.41]] }, lobo_c: { tam: 1.08, cor: '#ffd9a0', sela: .4, galho: 1, lume: [[.6, 1.08], [.9, 1.05]] } };
export const folhaCervo = () => temFolha('cervo') ? 'cervo' : 'lobo_c';
const F = () => FOLHAS[folhaCervo()];
export const tamCervo = () => F().tam;

// as luzes da galhada: duas chamas pequenas que seguem o bicho
class Galhada {
  constructor(dono) { Object.assign(this, { dono, alt: 0, voa: 0, ordem: 0, alfa: 1, alto: .3, forca: 1, s: Math.random() * 50 }); }
  get x() { return this.dono.x; } get y() { return this.dono.y + .004; }
  pontos() { const a = this.dono; const k = F().pinta ? a.pasto || 0 : 0; return F().lume.map(([x, h]) => ({ x: a.x + (x + k * .72) * a.vira, y: a.y - h + k * .78 - (a.alt || 0) })); }
  pintaSombra() { if (this.forca > .02) J.fx._pinta([{ tipo: 11, x: this.x, y: this.y, w: 3.6, h: 3.6, cor: LUME, k: .16 * this.forca * this.dono.alfa * (.93 + .07 * Math.sin(J.t * 5 + this.s)), chao: 1 }]); }
  pinta() { const k = this.forca * this.dono.alfa; if (k > .02) J.fx._pinta((F().galho ? this.pontos().map((p, i) => ({ tipo: 19, x: p.x + (i ? -.06 : .07) * this.dono.vira, y: p.y + .16, w: .05, h: .36, rot: (i ? -.35 : .4) * this.dono.vira, cor: GALHO, k: k, g: 2, pe: this.y })) : []).concat(this.pontos().flatMap((p, i) => [...(F().pinta ? [] : [{ tipo: 23, x: p.x, y: p.y - .13, w: .24 * k, h: .29 * k, cor: LUME, k: 1, s: this.s + i * 7, alfa: k, pe: this.y }]), { tipo: 11, x: p.x, y: p.y - .1, w: .8, h: .8, cor: LUME, k: .22 * k, pe: this.y }]))); }
  luz() { const p = this.pontos()[0]; if (this.forca > .02) J.mundo.luz(p.x, p.y + .4, 4.6, [1.2, .85, .45], .55 * this.forca * this.dono.alfa); }
}
const LUME = cor('#ffb14a'), GALHO = cor('#5a3c22');
export const novaGalhada = a => new Galhada(a);
export function novoCervo(z, x, y) { const f = F(), a = new Ator(folhaCervo(), { tam: f.tam, anim: 'agil', cor: '#ffd9a0' }); a.x = x; a.y = y; a.zona = z; a.claro = f.galho ? 1.12 : 1; return a; }

const APE = new Set(['persegue', 'corre', 'acompanha', 'escolta', 'furtivo', 'duelo', 'carrega', 'quieto', 'atrai', 'cervo', 'sinos']);      // etapas que se fazem a pé
const tira = a => { const i = J.extras.indexOf(a); if (i >= 0) J.extras.splice(i, 1); };

export const montaria = {
  on: 0, k: 0, a: null, g: null, h: null,
  nome() { const n = J.S?.sinais.montaria; return n ? { pavio: 'Pavio', candeia: 'Candeia', boanoite: 'Boa-Noite' }[n] || 'Pavio' : ''; },      // o save guarda um código: o nome muda com o idioma
  tem() { return !!J.S?.sinais.montaria; },
  // onde o botão nem aparece
  aqui() { const z = J.mundo.atual, S = J.S; return !!z && !z.l.interno && !J.x1 && !J.duelo && !(J.breu >= 1) && !S.sozinho && !S.miss.m0 && !J.heroi?.disfarce && !J.alto && !J.corrida; },
  // por que não dá para montar agora
  nao() {
    const M = J.missoes, h = J.heroi; if (J.combate || J.chefe) return 'No meio da briga, não. Ele tem mais juízo que a gente.'; if (h.carga) return 'Com as mãos ocupadas, não dá.';
    const id = J.S.marcada, st = id && J.S.miss[id] && M.etapa(id); return st && APE.has(st.t) && (!st.z || st.z === J.mundo.atual.id) ? 'Este pedaço se faz a pé.' : '';
  },
  troca() {
    if (!this.tem() || !this.aqui() || J.trava || J.cena || J.modo !== 'jogo') return; if (this.on) return this.desce(); const h = J.heroi, n = this.nao(); if (n) { toca('ui_erro', { forca: .5 }); J.ui.aviso(n, '#ffb07a'); return; } if (h.caido || h.ocupado) return; this.sobe();
  },
  sobe(quieto) {
    const h = J.heroi, z = h.zona, v = h.a.vira || 1; this.solta(); this.on = 1; this.k = 0; this.h = h; this.a = novoCervo(z, h.x - v * (quieto ? 0 : 1.7), h.y); this.a.vira = v; this.g = new Galhada(this.a); J.extras.push(this.a, this.g); this.vem = quieto ? 1 : 0; J.S.sinais.montado = 1; this.t0 = J.t;
    if (!quieto) { this.a.alfa = 0; toca('equipar', { forca: .5 }); J.fx.poeira(this.a.x, this.a.y, 8, z.l.poeira); } J.ui.montaria();
  },
  // desce com um pulinho; o cervo sai de lado e some na poeira
  desce() {
    if (!this.on) return; const { a, g, h } = this; this.on = 0; this.a = this.g = null; delete J.S?.sinais.montado; J.ui.montaria?.(); if (h) { h.a.monta = 0; const alt = h.a.alt; h.a.sombraF = 1; rel.anima(.16, k => { if (!this.on && !h.ocupado) h.a.alt = alt * (1 - k); }).then(() => { if (!this.on && !h.ocupado) h.a.alt = 0; }); }
    if (!a) return; J.fx.poeira(a.x, a.y, 8, h?.zona.l.poeira); const x0 = a.x, v = -a.vira; a.vira = v; rel.anima(.5, k => { a.x = x0 + v * k * 1.4; a.alfa = 1 - k; a.quadro(.016); a.passoAnim(.016, 3); }).then(() => { tira(a); tira(g); });
  },
  solta() { if (this.a) { tira(this.a); tira(this.g); } this.a = this.g = null; },
  quadro(dt) {
    const S = J.S, h = J.heroi; if (this.S !== S) { this.solta(); this.S = S; this.on = 0; this.quer = !!S.sinais.montado; }      // outro jogo aberto: quem saiu montado volta montado
    if (!this.on) { if (this.quer && !J.trava && !J.cena) { this.quer = 0; if (this.tem() && this.aqui() && !this.nao() && !h.caido) this.sobe(1); else delete S.sinais.montado; } return; }
    if (h !== this.h || h.caido || h.carga || J.combate || J.chefe || J.cena || !this.aqui()) return this.desce();
    const a = this.a, f = F(); if (a.zona !== h.zona) a.zona = h.zona; for (const q of [a, this.g]) if (!J.extras.includes(q)) J.extras.push(q);
    this.vem = segue(this.vem, 1, 9, dt); this.k = segue(this.k, this.vem > .82 ? 1 : 0, 11, dt); const v = h.a.vira || 1, vv = h.vv || 0; if (this.vem > .9) a.vira = v; a.alfa = Math.min(1, a.alfa + dt * 5);
    a.x += (h.x - a.x) * (this.vem > .97 ? 1 : Math.min(1, dt * 14)); a.y = h.y - .008; a.quadro(dt); a.passoAnim(dt, Math.max(vv, this.vem < .9 ? 3 : 0)); const bal = a.andando * Math.abs(Math.sin(a.passo * 6.283)) * .05; a.alt = bal;
    if (!h.ocupado) { h.a.alt = this.k * f.sela + bal; h.a.andando = 0; h.a.pende = 0; h.a.dir = 'lado'; } h.a.monta = h.ocupado ? 0 : this.k; h.a.sombraF = 1 - this.k; if (vv > 2 && Math.random() < dt * 5) J.fx.par({ x: a.x - v * .4 + sorte(-.2, .2), y: h.y - sorte(.5, 1.1), vy: -.15, tam: sorte(.012, .028), c: [1, .8, .45], tp: 5, dur: .9 });
  },
  luz() { this.g?.luz(); },
  // quem corre junto acompanha o passo do cervo
  passo() { return this.on ? 1.5 : 1; },
};
J.montaria = montaria;
