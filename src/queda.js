// A queda do grupo: quanto faltou para vencer, o que já dá para melhorar e o recomeço num toque só.
import { J, toca } from './ctx.js';
import { rel } from './tempo.js';
import { GRADE, GX, GY } from './mundo.js';
import { ELEM } from './dados/herois.js';
import { INIMIGOS } from './dados/inimigos.js';
import { LUGARES } from './dados/lugares.js';
import { missoes } from './missoes.js';
import { ui, el, esc } from './ui.js';
import { paraAgora, vesteTudo } from './menus.js';

// passos entre o grupo e o ponto onde a missão recomeça (em alturas de herói): perto de quem fala, longe de quem morde
const PASSOS = { falar: 1.1, duelo: 1.8, chefe: 3.6, matar: 3.6, ondas: 2.6 };

export const queda = {
  // o que faltou: vida do chefe, rodadas ou inimigos de pé. A melhor tentativa contra cada chefe fica guardada
  faltou(qual, ch, L) {
    const S = J.S, st = qual && missoes.etapa(qual);
    if (ch && !ch.morto && ch.st) { const k = Math.min(100, Math.max(1, Math.ceil(ch.hp / ch.st.hp * 100))), c = `perto_${qual || ''}_${ch.id}`, era = S.sinais[c]; if (!(era <= k)) S.sinais[c] = k; return { ch, k, era, bom: k <= 30 }; }
    if (st?.t === 'ondas') { const n = Math.min(st.ondas.length, (S.miss[qual].n || 0) + 1); return { n, de: st.ondas.length, bom: n === st.ondas.length }; }
    return L.length && L.length < 6 ? { resto: L.length, bom: L.length === 1 } : null;
  },
  // uma ajuda por vez, da que resolve na hora para a que só explica
  ajuda(f) {
    const a = paraAgora(), n = J.S.coisas.pocao || 0, fr = f?.ch && INIMIGOS[f.ch.id]?.fraco; if (a.peca) return { t: 'Tem equipamento melhor na mochila', bt: 'Vestir', f: vesteTudo, ok: 'Equipamento trocado' }; if (a.pt) return { t: `${a.pt} ${a.pt > 1 ? 'pontos' : 'ponto'} de talento para gastar`, bt: 'Gastar', ir: a.quem };
    const L = []; if (n > 1) L.push(`Sobraram ${n} poções no cinto. Um gole cura o grupo todo.`); if (fr?.length) L.push(`Ponto fraco: ${fr.map(e => ELEM[e].nome).join(', ')}.`); L.push('O chão marcado avisa o golpe forte. Esquive para fora dele.'); return { t: L[(J.S.estat.quedas || 0) % L.length] };
  },
  // devolve { ir: tentar de novo, talento: herói } quando a pessoa escolhe
  tela({ f, qual, per, onde }) {
    return new Promise(ok => {
      const nome = f?.ch && esc(f.ch.nome), t = f?.k <= 10 ? 'Foi por muito pouco' : f?.bom ? 'Foi por pouco' : 'O grupo caiu', a = this.ajuda(f), rec = f?.ch && f.era !== undefined ? f.k < f.era ? 'Sua melhor tentativa!' : `Sua melhor tentativa: ${f.era}%` : '';
      const q = f?.ch ? `<p>${`${nome} ficou com ${f.k}% da vida.`}</p><div class="falta" style="--k:${f.k / 100}"><i></i>${f.era !== undefined && f.era !== f.k ? `<u style="left:${f.era}%"></u>` : ''}</div>${rec ? `<p class="rec">${rec}</p>` : ''}` : f?.de ? `<p>${f.bom ? 'Era a última rodada.' : `Você chegou à rodada ${f.n} de ${f.de}.`}</p><div class="rod">${Array.from({ length: f.de }, (_, i) => `<i class="${i < f.n - 1 ? 'on' : ''}"></i>`).join('')}</div>` : f?.resto ? `<p>${f.resto > 1 ? `Faltavam ${f.resto} inimigos.` : 'Faltava 1 inimigo.'}</p>` : '';
      const e = el(`<div class="tela derrota"><strong>${t}</strong>${q}<p class="aj"><span>${a.t}</span>${a.bt ? `<button type="button" class="lk" data-q="aj">${a.bt}</button>` : ''}</p><div class="esc"><button type="button" class="bt pri" data-q="1">${qual ? 'Tentar de novo' : 'Levantar'}</button>${qual ? `<button type="button" class="lk" data-q="0">${onde}</button>` : ''}</div><small>${qual ? 'A missão volta ao começo.' : ''}${per ? ` ${`Você perde ${per} moedas.`}` : ''}</small></div>`);
      document.body.append(e); ui.cheia(1); requestAnimationFrame(() => e.classList.add('on')); const t0 = performance.now(), sai = r => { toca('ui_toque'); e.classList.remove('on'); e.style.pointerEvents = 'none'; ui.cheia(0); setTimeout(() => e.remove(), 500); ok(r); };
      e.onclick = v => { const b = v.target.closest('[data-q]'); if (!b || performance.now() - t0 < 450) return;   /* quem ainda estava apertando o ataque não escolhe sem querer */ if (b.dataset.q !== 'aj') return sai({ ir: +b.dataset.q }); if (a.ir) return sai({ ir: 1, talento: a.ir }); a.f(); e.querySelector('.aj').textContent = a.ok; }; e.querySelector('.pri').focus();
    });
  },
  // de onde a missão recomeça: a uns passos do ponto, do lado de quem vem da pedra das runas
  async recomeco(id) {
    missoes.zera(id); const st = missoes.etapa(id), a = st?.inicio ? { z: st.z, x: st.inicio[0], y: st.inicio[1] } : missoes.alvoDe(id); if (!a || !LUGARES[a.z]) return null; const z = J.mundo.zona(a.z); if (!z.pronta) { ui.cortina(true); await z.carrega(); }
    const v = LUGARES[a.z].volta, g = z.g, q = z.perto(a.x, a.y), D = ((a.r || 0) + (PASSOS[st.t] || 1.6)) * z.H / GRADE, i0 = Math.floor(q.x / GRADE) + Math.floor(q.y / GRADE) * GX, d = new Int16Array(GX * GY).fill(-1), F = [i0]; let m = i0, mk = 1e9; d[i0] = 0;
    for (let p = 0; p < F.length; p++) { const k = F[p], n = d[k], i = k % GX, j = Math.floor(k / GX); if (n > D + 2) break; if (n >= D - 2) { const c = Math.hypot((i + .5) * GRADE - v[0], (j + .5) * GRADE - v[1]); if (c < mk) { mk = c; m = k; } } else if (mk === 1e9) m = k; for (const [x, y] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1], [i + 1, j + 1], [i - 1, j - 1], [i + 1, j - 1], [i - 1, j + 1]]) { const w = y * GX + x; if (x < 0 || y < 0 || x >= GX || y >= GY || d[w] >= 0 || g[w] !== 1) continue; d[w] = n + 1; F.push(w); } }
    return { z: a.z, x: (m % GX + .5) * GRADE, y: (Math.floor(m / GX) + .5) * GRADE };
  },
};
