// Estado vivo da partida, compartilhado entre os módulos.
export const J = {
  mundo: null, fx: null, som: null, ui: null, t: 0, modo: 'titulo', grupo: [], heroi: null, reserva: [], inimigos: [], npcs: [], aliados: [], figuras: [], objetos: [], proj: [], areas: [], efeitosGrupo: {},
  S: null,                                  // o que vai para o salvamento
  entrada: { x: 0, y: 0 }, chefe: null, cena: 0, trava: 0, rng: Math.random,
};
export const NOVAS = globalThis.__novas ? 1 : 0;               // classes novas de Auren e duelos da campanha: só aparecem quando estiverem prontos (o duelo do título já usa tudo)
export const vivos = h => h?.rival ? J.x1?.par ? J.inimigos.filter(q => !q.caido) : [h] : J.grupo.filter(q => !q.caido && !q.fora);      // o rival do duelo só ajuda a si mesmo; fora: assiste de longe (duelos)
// quem os inimigos podem atingir: o grupo e quem luta ao lado dele
export const presas = () => J.aliados.length ? vivos().concat(J.aliados.filter(a => !a.caido && !a.intocavel)) : vivos();
export const toca = (n, o) => J.som?.toca(n, o);
export const pan = x => { const c = J.mundo.cam; return Math.max(-1, Math.min(1, (x - c.x) / (c.vw || 1) * 1.6)); };
// ponto da trilha do líder a tantos metros para trás (por distância, para não depender da velocidade do aparelho)
export function atras(m) { const T = J.trilha; let i = T.length - 1; if (i < 0) return null; for (; i > 0; i--) { const a = T[i], b = T[i - 1], d = Math.hypot(a.x - b.x, a.y - b.y); if (d >= m) { const k = m / (d || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; } m -= d; } return T[0]; }
