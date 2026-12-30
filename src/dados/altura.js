// "É emprestado": o Vesper mostra a argola da torre e empresta o gancho. Do alto, a missão manda o jogador de volta à cachoeira por onde ele já passou.
import { J } from '../ctx.js';
import { ALTOS } from './altos.js';

const foi = (id, k) => S => (S.altos?.[id] || 0) & k ? 1 : 0, C = ALTOS.cidade, V = ALTOS.vale;
// no meio de outro serviço (escolta, disfarce, alguém no colo), a conversa espera
const livre = () => { const h = J.heroi, S = J.S; return !S.sozinho && !J.aliados.length && !h.carga && !h.disfarce && !J.x1; };

export const MISSH = [
  { id: 'al1', nome: 'É emprestado', tipo: 'lado', auto: 1, pre: 'c2', nv: 7, resumo: 'Vesper tem um gancho e uma torre em mente. Dizem que ninguém sobe lá há muito tempo.', feito: 'Vesper emprestou o gancho. Lá do alto, alguém deixou uma lanterna apagada e uma frase na pedra.', etapas: [
    { t: 'cena', z: 'cidade', x: C.de[0], y: C.de[1], r: 2.6, pode: livre, txt: 'Encontre Vesper embaixo da torre da praça', fn: async (M, c) => {
      const p = c.ponto(...C.de), g = c.ponto(...C.argola); c.foco(p.x - .3, p.y - .5, 1.1); await Promise.all([c.anda('guerreiro', C.de[0] + 26, C.de[1] + 8), c.entra('elfo', C.de[0] - 30, C.de[1] + 6)]); c.olha('elfo', 'guerreiro'); c.olha('guerreiro', 'elfo');
      await c.fala([['elfo', 'calmo', 'Capitão, olhe para cima. Um pouco mais. Ali.']]); c.foco(g.x + .3, g.y + .5, 1.1); await c.espera(1.3); await c.fala([['guerreiro', 'serio', 'A torre da praça. A escada caiu faz anos. Ninguém sobe.'], ['elfo', 'sorriso', 'Ninguém sobe pela escada.']]);
      c.foco(p.x - .3, p.y - .5, 1.15); await c.fala([['narra', '', 'Vesper tira do manto um gancho de ferro com dez braças de corda e uma fita roxa.'], ['barbara', 'riso', 'Esse gancho é seu?'], ['elfo', 'calmo', 'É emprestado. Eu também.'], ['elfo', 'calmo', 'Mire na argola de ferro. Onde houver uma dessas, dá para subir.']]);
      J.S.sinais.gancho = 1; const f = c.mostra('gancho', { h: .62 }); await c.espera(1.2); c.tira(f); J.jogo.ganhaCoisa('gancho', 1); } },
    { t: 'fazer', q: 'alto', id: 'cidade', z: 'cidade', x: C.de[0], y: C.de[1], conta: foi('cidade', 1), txt: 'Lance o gancho na argola da torre', ini: () => { J.S.sinais.gancho = 1; } },
    { t: 'fazer', q: 'luzalto', id: 'cidade', z: 'cidade', get x() { return J.alto ? C.luz[0] : C.de[0]; }, get y() { return J.alto ? C.luz[1] : C.de[1]; }, conta: foi('cidade', 4), txt: 'Acenda a lanterna esquecida no alto da torre' },
    { t: 'cena', z: 'cidade', txt: 'Desça da torre', pode: livre, fn: async (M, c) => {
      const h = J.heroi, z = J.mundo.atual, p = z.p(h.x, h.y); c.foco(h.x - .3, h.y - .5, 1.12); await c.entra('elfo', p.x - 44, p.y + 6); c.olha('elfo', h.id); c.olha(h.id, 'elfo');
      await c.fala([['elfo', 'serio', 'A fita da argola está desbotada, mas o nó é de acendedor. Alguém subia aqui toda noite.'], ['barbara', 'serio', 'Para acender uma lanterna que ninguém vê?'], ['guerreiro', 'serio', 'A gente viu.'], ['elfo', 'calmo', 'Reparei numa argola igual no Vale, na pedra ao lado da cachoeira. O senhor passou por ela mil vezes.'], ['guerreiro', 'susto', 'Eu achava que era de amarrar cavalo.'], ['barbara', 'riso', 'Que cavalo, capitão? Um que voa?']]); } },
    { t: 'fazer', q: 'alto', id: 'vale', z: 'vale', x: V.de[0], y: V.de[1], conta: foi('vale', 1), txt: 'Suba na pedra da cachoeira, no Vale' },
  ], premio: { nivel: .3, coisas: [['minerio', 3], ['essencia', 2]] } },
];
