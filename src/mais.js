// Jogo+: a história recomeça e o grupo guarda o que aprendeu. Os inimigos acompanham o nível de quem volta.
import { novoJogo } from './salva.js';
import { TODOS, grau } from './dados/emblemas.js';
import { COISAS } from './dados/itens.js';
import { novoHeroi } from './heroi.js';

export const podeMais = S => !!S?.feitas?.includes('z1');
export const dificDe = S => [.7, 1, 1.35][S.op.dif ?? 1] * (1 + .12 * Math.min(5, S.mais || 0));
export const ganho = S => 1 + .2 * Math.min(5, S?.mais || 0);
const FICA = ['tempo', 'ouro', 'mochila', 'op', 'estat', 'bestas', 'cacas', 'vistos', 'amiz', 'lacos', 'treino', 'duelo', 'ev'];
export function recomeca(V) {
  const v = JSON.parse(JSON.stringify(V)), S = novoJogo(); for (const k of FICA) if (v[k] !== undefined) S[k] = v[k];
  S.mais = (v.mais || 0) + 1; S.comeco = 1; S.lugar = 'cidade'; S.pos = [900, 590]; S.hora = .95; S.visitados = ['vale', 'cidade'];
  S.coisas = Object.fromEntries(Object.entries(v.coisas).filter(([k]) => COISAS[k] && !COISAS[k].chave));
  S.feitas = v.feitas.filter(k => /^cl_/.test(k));                                       // as missões de classe já abriram a forma evoluída
  S.herois = { guerreiro: v.herois.guerreiro }; S.guarda = { ...v.guarda, ...v.herois }; delete S.guarda.guerreiro;      // os amigos voltam como eram quando a história os encontra
  S.emb = v.emb || { gasto: 0, f: {} }; S.emb.m = Object.fromEntries(TODOS.map(e => [e.id, grau(e, v)]).filter(q => q[1]));   // emblema ganho não se perde
  if (v.vila) { S.vila = v.vila; S.vila.col = {}; delete S.vila.janta; }
  return S;
}
// o herói que entra no grupo: o de antes, se já existiu, nunca abaixo do nível pedido
export function traz(S, id, nv = 1) {
  const g = S.guarda?.[id]; if (!g) return novoHeroi(id, nv); delete S.guarda[id]; if (nv > g.nv) { g.pt = (g.pt || 0) + nv - g.nv; g.nv = nv; g.xp = 0; } return g;
}
