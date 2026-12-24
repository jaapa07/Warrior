// Estado vivo da partida, compartilhado entre os módulos.
export const J = {
  mundo: null, fx: null, som: null, ui: null, t: 0, modo: 'titulo', grupo: [], heroi: null, reserva: [], inimigos: [], npcs: [], aliados: [], figuras: [], objetos: [], proj: [], areas: [], efeitosGrupo: {},
  S: null,                                  // o que vai para o salvamento
  entrada: { x: 0, y: 0 }, chefe: null, cena: 0, trava: 0, rng: Math.random,
};
export const vivos = () => J.grupo.filter(h => !h.caido && !h.fora);      // fora: assiste de longe (duelos)
// quem os inimigos podem atingir: o grupo e quem luta ao lado dele
export const presas = () => J.aliados.length ? vivos().concat(J.aliados.filter(a => !a.caido && !a.intocavel)) : vivos();
export const toca = (n, o) => J.som?.toca(n, o);
export const pan = x => { const c = J.mundo.cam; return Math.max(-1, Math.min(1, (x - c.x) / (c.vw || 1) * 1.6)); };
