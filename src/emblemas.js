// Conta, avisa e troca os emblemas; a isca chama os bichos que faltam.
import { J, toca } from './ctx.js';
import { rel } from './tempo.js';
import { BASE } from './carga.js';
import { TODOS, POR, GRAUS, grau, saldo, FORCAS, F_MAX, custoF, PECAS } from './dados/emblemas.js';
import { BASES, LENDARIOS, gera } from './dados/itens.js';

const COL = 8, LIN = 5;
export const medalha = (e, g, tam, svIcone) => `<i class="med g${g}" style="--t:${tam}px">${e.i === undefined ? svIcone(e.ic, Math.round(tam * .62)) : `<b style="background-image:url(${BASE}emblemas.webp);background-size:${COL * 100}% ${LIN * 100}%;background-position:${e.i % COL / (COL - 1) * 100}% ${Math.floor(e.i / COL) / (LIN - 1) * 100}%"></b>`}</i>`;
const est = () => J.S.emb ??= { gasto: 0, f: {} };
const nvG = () => Math.max(...J.grupo.map(h => h.s.nv));
export const custoIsca = () => 10 + nvG() * 3;
export const emblemas = {
  // chamada a cada monstro caído e a cada salvamento: avisa só o que subiu de grau
  confere() {
    const S = J.S, E = est(), novo = !E.v, V = E.v ??= {}; let n = 0; for (const e of TODOS) { const g = grau(e, S); if (g > (V[e.id] || 0)) { V[e.id] = g; n++; if (!novo) this.avisa(e, g); } }
    if (novo && n) J.ui.faixa(`<small>Novidade</small><strong>Você já tem ${n} ${n > 1 ? 'emblemas' : 'emblema'}</strong><p>Tudo o que o grupo já derrotou conta. Troque por força em Missões, Emblemas.</p>`, 5200);
  },
  avisa(e, g) { toca('vitoria', { forca: .5 }); J.ui.faixa(`${medalha(e, g, 92, J.ui.icone)}<small>${GRAUS[g - 1]}</small><strong>${e.nome}</strong><p>${e.bicho ? `${e.meta[g - 1]} derrotados: ${e.bicho}` : `${e.txt}: ${e.meta[g - 1]}`}</p><p class="pg">+${e.val[g - 1]} para trocar em Missões, Emblemas</p>`, 3600, 'nivel'); },
  forca(id) { const S = J.S, E = est(), n = E.f[id] || 0; if (n >= F_MAX || saldo(S) < custoF(n)) return false; E.gasto += custoF(n); E.f[id] = n + 1; for (const h of J.grupo) h.recalcula(); toca('nivel'); J.ui.grupo(); J.jogo.salva(); return true; },
  peca(id, heroi) {
    const S = J.S, E = est(), p = PECAS.find(q => q.id === id); if (!p || saldo(S) < p.c) return null; const serve = k => !BASES[k].de || S.herois[BASES[k].de]; let L;
    if (id === 'lenda') { const tem = new Set(S.mochila.map(i => i.b)); for (const h of Object.values(S.herois)) for (const k in h.eq) if (h.eq[k]) tem.add(h.eq[k].b); const T = LENDARIOS.filter(serve); L = T.filter(k => !tem.has(k)); if (!L.length) L = T; }
    else L = Object.keys(BASES).filter(k => BASES[k].slot === id && !BASES[k].unico && (id !== 'arma' || BASES[k].de === heroi));
    if (S.mochila.length >= 90) { J.ui.aviso('A mochila está cheia. Venda alguma coisa antes.', '#ffb07a'); return null; }
    E.gasto += p.c; const it = gera(L[Math.floor(Math.random() * L.length)], nvG() + 1, 4); J.jogo.ganhaEquip(it, 1); toca('vitoria', { forca: .6 }); J.jogo.salva(); return it;
  },
  // por que a isca não serve agora; null: serve
  semIsca(e) {
    const S = J.S, z = J.mundo.atual; if (!e.bicho || !e.conta(S)) return 'Derrote o primeiro para aprender a isca.'; if (z.l.seguro || J.heroi.disfarce) return 'Aqui não dá. Use a isca fora da cidade.'; if (J.combate || J.chefe) return 'Termine a luta primeiro.'; if (J.trava || J.cena || J.aliados.length || J.inimigos.some(v => v.isca && !v.morto)) return J.aliados.length ? 'Agora não, tem gente andando com você.' : 'Agora não dá.';
    return S.ouro < custoIsca() ? 'Faltam moedas.' : null;
  },
  isca(id) {
    const e = POR[id]; if (this.semIsca(e)) return false; const S = J.S, z = J.mundo.atual, h = J.heroi, p = z.p(h.x, h.y); S.ouro -= custoIsca(); J.ui.ouro?.(0); toca('fogo', { forca: .7 }); J.fx.fumo(h.x, h.y - .2, '#d8c08a', { n: 8, tam: .8, dur: 1.4, espalha: .5 }); const n = e.meta[0] < 20 ? 2 : 5; J.ui.aviso(`O cheiro da isca atraiu: ${e.bicho}.`, '#ffe9a8');
    rel.espera(1.1).then(() => {
      if (J.mundo.atual !== z || J.chefe) return; toca('folhas', { forca: .6 }); for (let i = 0; i < n; i++) { const w = i / n * 6.283 + Math.random(), q = z.perto(p.x + Math.cos(w) * 190, p.y + Math.sin(w) * 130), [v] = J.jogo.criaGrupo(z, { t: id, n: 1, nv: 1, x: q.x, y: q.y }, undefined); v.isca = 1; v.persegue = 1; v.a.alfa = 0; v.surge = .7; rel.anima(.45, k => { v.a.alfa = k; }).then(() => v.acorda?.(1)); J.fx.fumo(v.x, v.y - .3, '#8f8468', { n: 4, tam: .7, dur: .8, espalha: .5 }); }
    }); return true;
  },
};
