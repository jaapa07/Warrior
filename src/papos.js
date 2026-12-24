// Conversa de estrada: de tempos em tempos, quem está andando junto puxa assunto. Cada uma acontece uma vez.
import { J } from './ctx.js';
import { rel, sorte } from './tempo.js';
import { PAPOS } from './dados/papos.js';
import { balao } from './balao.js';

let t = 40, em = 0, anda = 0;
const acha = id => J.grupo.find(h => h.id === id && !h.caido) || J.aliados.find(a => a.id === id && !a.caido);
const calmo = () => J.modo === 'jogo' && !J.combate && !J.cena && !J.trava && !J.chefe && !J.derrota && J.t - (J.mudou || 0) > 5;
export const papos = {
  quadro(dt) {
    if (!calmo()) return; if (J.heroi.vv > .2) anda += dt; if (em || (t -= dt) > 0 || anda < 6) return; const S = J.S, z = J.mundo.atual.id, L = PAPOS.filter(p => !(S.papos ||= []).includes(p.id) && (!p.z || [].concat(p.z).includes(z)) && p.q.every(acha) && (!p.se || p.se(S, J.missoes))); if (!L.length) { t = 20; return; }
    const m = Math.max(...L.map(p => p.p || 0)), R = L.filter(p => (p.p || 0) === m); this.diz(R[Math.random() * R.length | 0]);
  },
  async diz(p) { em = 1; for (const [q, x] of p.f) { const v = acha(q); if (!v || !calmo()) break; const d = 1.5 + x.length * .052; balao(v, x, d); await rel.espera(d * .86); } J.S.papos.push(p.id); em = 0; anda = 0; t = sorte(75, 115); },
  logo(s = 4) { t = Math.min(t, s); anda = 9; },
  livre: () => !em,
};
