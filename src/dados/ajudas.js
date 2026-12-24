// Peças que os capítulos usam: condições, emboscadas e lembranças.
import { J } from '../ctx.js';
import { rel } from '../tempo.js';

export const tem = id => S => !!S.herois[id], sem = id => S => !S.herois[id];
export const f = id => (S, M) => M.feita(id), nao = id => (S, M) => !M.feita(id);
export const embosca = (z, L, nv) => { if (J.mundo.atual.id !== z) return; const Z = J.mundo.atual; for (const [t, n, x, y] of L) for (const v of J.jogo.criaGrupo(Z, { t, x, y, n, nv }, 'emb', { desperto: 1 })) { v.a.alfa = 0; rel.anima(.45, k => v.a.alfa = k); J.fx.fumo(v.x, v.y - .4, v.cor || '#6a4a9a', { n: 3, tam: .7, dur: .7 }); v.surge = .5; rel.espera(.55).then(() => v.acorda(1)); } };
// lembrança do acendedor: tela escurece, a voz fala, uma letra brilha
export const lembranca = (letra, L, depois) => async M => { if (!M.feita('letra_' + letra)) J.jogo.ganhaCoisa('estilhaco', 1, 1); M.sinalPoe('letra_' + letra); await M.cena(async c => { J.musCena = 'triste'; J.jogo.musica(); await J.ui.memoria?.(letra, L); if (depois) await c.fala(depois); J.musCena = null; }); J.ui.estilhaco?.(letra); J.jogo.musica(); };
export const quantos = S => ['f1', 'k1', 'r1', 'l1', 'g1'].filter(k => S.feitas.includes(k)).length;
// fogo no chão da pintura (trigo em chamas, tochas): liga e desliga
export const fogos = { L: [], poe(z, pts, t = 1) { this.tira(); this.L = pts.map(([x, y]) => [z.acende(x, y, .45, 105, .5), ...[[0, 0, 1.15], [-26, 7, .8], [25, 5, .9], [8, -13, .75]].map(([a, b, h], i) => J.objs.labareda(z.m(x + a, y + b), h * t, undefined, i ? 0 : .2))]); }, apaga(i) { for (const f of this.L[i] || []) f(); this.L[i] = null; }, tira() { this.L.forEach((_, i) => this.apaga(i)); this.L = []; } };
