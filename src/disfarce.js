// Jogar um trecho na pele de outra pessoa: troca a figura do herói, tira a espada e deixa só andar, se esconder e mexer nas coisas.
import { J } from './ctx.js';
import { Ator } from './ator.js';
import { GENTE } from './dados/gente.js';

export const disfarce = {
  async liga(h, quem) {
    if (h.disfarce) return; const g = GENTE[quem], n = new Ator(g.arte, { tam: g.tam }); await n._p; const a = h.a; h.disfarce = { quem, nome: g.nome, cor: g.cor, d: a.d, m: a.m, tw: a.tw, th: a.th, tam: a.tam, anim: a.anim };
    a.d = n.d; a.m = n.m; a.tw = n.tw; a.th = n.th; a.tam = g.tam; a.anim = 'agil'; a.dir = 'lado'; a.pose = null; J.inimigos = J.inimigos.filter(v => v.missao); document.body.classList.add('disfarce'); J.ui.grupo(); J.objs?.refaz();
  },
  desliga(h) { const f = h?.disfarce; document.body.classList.remove('disfarce'); if (!f) return; h.disfarce = null; const a = h.a; a.d = f.d; a.m = f.m; a.tw = f.tw; a.th = f.th; a.tam = f.tam; a.anim = f.anim; J.ui.grupo(); J.objs?.refaz(); },
};
