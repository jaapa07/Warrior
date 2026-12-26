// Gente com um monstro dentro: de longe é um vizinho qualquer com uma mania esquisita. Perto da lamparina, a sombra aparece atrás da pessoa e, com a luz firme, sai.
import { J, toca } from './ctx.js';
import { rel, lim, segue } from './tempo.js';
import { distE } from './combate.js';
import { Figurante } from './aliado.js';
import { Ator } from './ator.js';
import { balao } from './balao.js';
import { cor } from './gl.js';
import { INIMIGOS } from './dados/inimigos.js';
import { lampada } from './lampada.js';

const PERTO = 1.9, ROXO = '#a86cff', OURO = '#ffd76a', LEVA = 2.3;
// { gente: [{ arte, nome, x, y, vira, tam, pose, diz: [falas soltas], ok: 'fala de quem não tem nada', mau: { q, nv }, jeito, ate: [x, y], foge: [x, y], salvo: 'fala de quem voltou' }] }
// jeito: costas (nunca mostra o rosto) | tras (anda de costas) | corrido (o trabalho acelerado demais) | repete (a mesma frase, sempre)
export const etapaPossuidos = bando => ({
  cria(M, id, st, s, r, z) {
    s.v ??= {}; r.t0 = J.t; r.fim = () => { if (r.zm && !J.cena) J.mundo.cam.alvoZoom = J.zoomBase; }; r.G = st.gente.map((g, i) => {
      const f = new Figurante(g.arte, g.x, g.y, { tam: g.tam || 1, id: 'ps_' + i, vira: g.vira || 1, pose: g.pose }, z); r.figs.push(f); const m = { x: f.x, y: f.y }, q = { g, i, f, l: 0, k: 0, casa: m, ida: 1, fala: J.t + 1.5 + i * 1.3, n: 0 }; if (g.ate) { const e = z.perto(...g.ate); q.fim = z.m(e.x, e.y); }
      if (g.mau && !s.p.includes(i)) { const d = INIMIGOS[g.mau.q || 'sombra'], a = new Ator(d.arte || d.a || g.mau.q || 'sombra', { tam: (d.tam || 1) * 1.1, cor: ROXO, anim: 'flutua' }); a.zona = z; a.eco = .9; a.alfa = 0; a.sombraF = 0; q.s = a; } return q;
    });
  },
  atores: r => (r.G || []).filter(q => q.s && q.s.alfa > .01).map(q => q.s),
  quadro(M, id, st, s, r, z, dt) {
    const h = J.heroi, luz = lampada.acesa() && !J.trava; let perto = null, pd = 99; for (const q of r.G) if (!q.f.fora && !q.ocup) { const d = distE(q.f, h) + (s.v[q.i] || s.p.includes(q.i) ? 6 : 0);   /* quem já foi olhado não rouba a luz de quem falta */ if (d < pd) { pd = d; perto = q; } }
    for (const q of r.G) {
      const { g, f, i } = q; if (f.fora) continue; const mau = g.mau && !s.p.includes(i), d = distE(f, h);
      // a mania
      if (!J.trava && !q.ocup) {
        if (mau && g.jeito === 'corrido') f.a.t += dt * 2.4; if (mau && g.jeito === 'costas' && d < 4) f.a.vira = h.x > f.x ? -1 : 1;
        if (mau && g.jeito === 'tras' && q.fim && q.l < .2) { const a = q.ida ? q.fim : q.casa, dx = a.x - f.x, dy = a.y - f.y, m = Math.hypot(dx, dy); if (m < .06) q.ida ^= 1; else { const p = Math.min(m, .62 * dt); f.x += dx / m * p; f.y += dy / m * p; f.a.vira = dx > 0 ? -1 : 1; f.mv = .62; } } else if (!f.c) f.mv = 0;
        if (!mau && d < 1.7 && Math.abs(h.x - f.x) > .15 && !g.pose) f.a.vira = h.x > f.x ? 1 : -1;
        if (J.t > q.fala && q === perto && d < 5 && !J.combate && !(luz && d < PERTO)) { const L = s.p.includes(i) ? null : g.diz; q.fala = J.t + (mau && g.jeito === 'repete' ? 3.4 : 7 + i % 3 * 1.4); if (L?.length) balao(f, L[q.n++ % L.length], 2.4); }
      }
      // a luz
      const vê = luz && d < PERTO && q === perto; q.l = vê ? q.l + dt : Math.max(0, q.l - dt * 1.5);
      if (q.s) { q.s.x = f.x - (f.a.vira || 1) * .06; q.s.y = f.y - .03; q.s.vira = f.a.vira; q.s.alt = .3 + .12 * lim(q.l, 0, 2); q.s.quadro(dt); q.s.alfa = segue(q.s.alfa, q.sai ? 0 : mau && vê ? lim(.45 + q.l * .4, 0, .95) : 0, 7, dt); }
      if (!vê) continue;
      if (!mau) { if (!s.v[i] && q.l > .9) { s.v[i] = 1; r.t0 = J.t; J.fx.faiscas(f.x, f.y - .8, OURO, 10, .8, { tp: 5 }); if (!s.p.includes(i)) balao(f, g.ok || 'O quê? Nunca viu gente?', 3); q.fala = J.t + 9; toca('item', { forca: .4 }); } continue; }
      if (!q.viu) { q.viu = 1; toca('sombra', { forca: .5 }); J.mundo.treme(.04); f.a.b?.gesticula?.('medo'); J.ui.aviso('Tem um monstro ali dentro! Segure a luz perto.', '#d8b8ff'); }
      if (Math.random() < dt * 14) J.fx.fumo(f.x, f.y - .5, '#6a4a9a', { n: 1, tam: .4, dur: .6 });
      if (g.foge && !q.fugiu && q.l > 1.1) { q.fugiu = 1; q.ocup = 1; balao(f, 'Apaga! Apaga isso!', 2); toca('sombra', { tom: 1.3, forca: .5 }); f.a.pose = null; f.vai(g.foge[0], g.foge[1], 3).then(() => { q.ocup = 0; q.l = 0; r.t0 = J.t; }); continue; }
      if (q.l >= LEVA) this.livra(M, id, st, s, r, q).catch(e => console.error('possuidos', e));
    }
    const zm = perto && perto.l > .15 && !J.combate && !J.cena ? 1 : 0; if (zm !== (r.zm || 0)) { r.zm = zm; if (!J.cena) J.mundo.cam.alvoZoom = J.zoomBase * (zm ? 1.28 : 1); }
    // sem a lamparina, um lembrete de vez em quando
    lampada.falta = J.combate ? 0 : 1; if (!lampada.on && !J.trava && !J.combate && J.t - (r.lem ?? r.t0) > 7) { r.lem = J.t + 18; J.ui.dica('lampada'); if (J.S.vistos.includes('lampada')) J.ui.aviso('Erga a lamparina e chegue perto de cada pessoa.', '#ffe9a8'); }
  },
  async livra(M, id, st, s, r, q) {
    const { g, f, i } = q, z = f.zona; q.ocup = 1; q.sai = 1; toca('morte', { tom: 1.2, forca: .6 }); J.mundo.treme(.08); f.a.lampeja('#ffe9b0', 1, .5); J.fx.onda(f.x, f.y, ROXO, 2.2, .6); J.fx.fumo(f.x, f.y - .7, '#4a2f7a', { n: 10, tam: 1.1, dur: 1.1 }); f.a.pose = g.fica || null; f.a.b?.gesticula?.('susto');
    s.p.push(i); s.v[i] = 1; s.n++; J.ui.rastro(1); J.S.estat.possuidos = (J.S.estat.possuidos || 0) + 1; const p = z.p(f.x + (f.x > J.heroi.x ? 1 : -1) * .9, f.y), V = bando(id, [[g.mau.q || 'sombra', g.mau.n || 1, g.mau.nv, p.x, p.y, { nome: g.mau.nome }]]);
    await rel.espera(1.1); if (!r.on) return; balao(f, g.salvo || 'O que… onde eu estava?', 3.6); while (r.on && V.some(v => !v.morto)) await rel.espera(.3); if (!r.on) return; q.ocup = 0; r.t0 = J.t; f.a.b?.gesticula?.('viva');
    if (s.p.length >= st.gente.filter(o => o.mau).length) { r.fecho = 1; await rel.espera(1.6); if (r.on) M.avanca(id); }
  },
  // a seta leva a quem ainda não foi olhado de perto, sem dizer quem é
  alvo(M, id, st, s, r) { if (J.mundo.atual?.id !== st.z || !r?.G) return { z: st.z, x: st.gente[0].x, y: st.gente[0].y, semAnel: 1 }; if (r.fecho || J.t - r.t0 < 5) return null; const q = r.G.filter(o => !s.v?.[o.i]).sort((a, b) => distE(a.f, J.heroi) - distE(b.f, J.heroi))[0]; if (!q) return null; const p = q.f.zona.p(q.f.x, q.f.y); return { z: st.z, x: p.x, y: p.y, semAnel: 1 }; },
  texto: (M, id, st, s) => ` (${s.n}/${st.gente.filter(o => o.mau).length})`,
  chao(L, st, s, r) { for (const q of r.G || []) if (q.l > .05 && !q.ocup && q.g.mau && !s.p.includes(q.i)) { const k = lim(q.l / LEVA, 0, 1), w = 2.6 - 1.5 * k; L.push({ tipo: 15, x: q.f.x, y: q.f.y, w, h: w, cor: cor(ROXO), k: 1, chao: 1, alfa: .5 + .5 * k }); } },
});
