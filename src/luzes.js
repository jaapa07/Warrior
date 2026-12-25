// Os lampiões das terras: cada bando vigia um canto escuro. Limpou, acendeu, os monstros não voltam e alguém volta a morar ali.
import { J, toca } from './ctx.js';
import { rel } from './tempo.js';
import { distE } from './combate.js';
import { LUGARES } from './dados/lugares.js';
import { CANTOS } from './dados/cantos.js';
import { sorteiaEquip } from './dados/itens.js';
import { missoes } from './missoes.js';
import { forma } from './forma.js';

const vivoAli = ch => J.inimigos.some(v => v.grupo === ch && !v.morto);
export const LUZES = {};      // montado com lugares.js, sem depender das missões
for (const [z, L] of Object.entries(CANTOS)) {
  const l = LUGARES[z]; if (!l?.inimigos) continue; LUZES[z] = L.map(([nome, volta, dx = 0, dy = -16], i) => { const g = l.inimigos[i]; return { ch: z + i, nome, volta, x: g.x + dx, y: g.y + dy, cond: g.cond }; });
  (l.decor ??= []).push(...LUZES[z].map(q => ({ q: 'lanterna', x: q.x, y: q.y, tam: 1.75, alt: .69, se: (S, M) => !q.cond || M.feita(q.cond), luz: S => S.luzes?.[q.ch] ? 'ouro' : null })));
}
export const luzes = {
  conta(z) { const L = LUZES[z]; return L ? [L.filter(q => J.S.luzes[q.ch]).length, L.length] : null; },
  acesa: ch => !!J.S.luzes[ch],
  // coisas do chão: acender o que está apagado, descansar no que está aceso
  lista(z) {
    const S = J.S; return (LUZES[z.id] || []).filter(q => !q.cond || missoes.feita(q.cond)).map(q => {
      const p = z.perto(q.x, q.y + 14), m = z.m(p.x, p.y), t = z.m(q.x, q.y), ferido = () => J.grupo.some(h => h.caido || h.hp < h.st.hp * .98);
      const o = { tipo: 'luz', ch: q.ch, x: m.x, y: m.y, get raio() { return J.combate || J.chefe ? 0 : S.luzes[q.ch] ? ferido() ? 1.05 : 0 : vivoAli(q.ch) ? 0 : 1.25; }, get anel() { return !S.luzes[q.ch] && this.raio > 0; }, cor: '#ffd76a', rotulo: () => S.luzes[q.ch] ? 'Descansar embaixo da luz' : 'Acender o lampião', usa: () => S.luzes[q.ch] ? luzes.descansa(o) : luzes.acende(z, q, o) };
      o.quadro = dt => { if (S.luzes[q.ch] || J.trava) return; const d = distE(o, J.heroi); if (d < 9 && Math.random() < dt * 1.5) J.fx.fumo(t.x + Math.random() * 1.4 - .7, t.y - Math.random() * .5, '#4a2f78', { n: 1, tam: 1, dur: 1.9 }); if (d < 5 && o.raio && !o.viu) { o.viu = 1; J.ui.dica?.('luz'); } };
      return o;
    });
  },
  descansa(o) { J.jogo.descansa(0); toca('descanso', { forca: .6 }); for (const h of J.grupo) J.fx.coluna(h.x, h.y, '#ffd76a', .6, .8); J.ui.grupo(); J.ui.aviso('O grupo descansou embaixo da luz.', '#ffe9a8'); },
  async acende(z, q, o) {
    const S = J.S; if (S.luzes[q.ch] || J.trava) return; J.trava = 1; const t = z.m(q.x, q.y); toca('fogo'); J.heroi.a.gesto?.(); await rel.espera(.45);
    S.luzes[q.ch] = 1; delete S.limpos[q.ch]; J.objs.refaz(); toca('memoria'); toca('nivel', { forca: .5 }); J.fx.onda(t.x, t.y, '#ffd76a', 4.2, 1.3); J.fx.onda(t.x, t.y, '#fff2c0', 2.2, .8); J.fx.coluna(t.x, t.y - 1, '#ffe9a8', 1.1, 1.5); J.fx.faiscas(t.x, t.y - 1.1, '#ffd76a', 34, 1.5, { tp: 5 });
    const [n, T] = this.conta(z.id), nv = Math.max(...J.grupo.map(h => h.s.nv)); J.trava = 0; J.ui.nomeGrande(q.nome, `Luz ${n} de ${T} em ${LUGARES[z.id].nome}`); missoes.xpGrupo(20 + nv * 9); J.jogo.ganhaOuro(10 + nv * 4); J.jogo.descansa(0); J.ui.grupo(); rel.espera(2.6).then(() => J.ui.aviso(q.volta, '#ffe9a8')); missoes.usou('luz', q.ch);
    const L = forma.luzes(); forma.busca(); if (L === forma.precisa) rel.espera(6.5).then(() => { toca('vitoria', { forca: .6 }); J.ui.nomeGrande('Forma da Aurora', 'O supremo de Auren agora acende o capitão inteiro.'); }); else if (L < forma.precisa) rel.espera(6.2).then(() => J.ui.aviso(`Faltam ${forma.precisa - L} luzes para a Forma da Aurora.`, '#ffd76a'));
    if (n === T) rel.espera(5.2).then(() => this.clareou(z)); J.jogo.salva();
  },
  clareou(z) { const S = J.S, nv = Math.max(...J.grupo.map(h => h.s.nv)); if (S.sinais['claro_' + z.id]) return; S.sinais['claro_' + z.id] = 1; toca('vitoria'); J.ui.nomeGrande(LUGARES[z.id].nome, 'Todas as luzes acesas. A noite aqui ficou mais clara.'); for (const h of J.grupo) J.fx.coluna(h.x, h.y, '#ffd76a', 1.1, 1.6); missoes.espaco(); J.jogo.ganhaEquip(sorteiaEquip(nv + 2, 1, S.grupo)); J.jogo.ganhaCoisa('fenix', 2); J.jogo.salva(); },
};
