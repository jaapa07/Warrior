// Emblemas: cada espécie derrotada muitas vezes vira medalha de bronze, prata e ouro, e as medalhas compram força ou equipamento.
import { INIMIGOS } from './inimigos.js';
import { CJK } from '../salva.js';
import { total as obras } from './vila.js';

// na ordem dos desenhos em arte/emblemas.webp; `g` são os grandes, que aparecem menos
export const ESPECIES = [
  ['goblin', 'do Goblin', 'vale'], ['goblin_arq', 'do Arqueiro', 'vale'], ['javali', 'do Javali', 'vale'], ['lobo_c', 'do Lobo', 'vale'], ['sombra', 'da Sombra', 'vale'], ['rato', 'do Rato', 'vale'],
  ['tinta', 'do Borrão', 'cidade'], ['tintinha', 'do Pingo', 'cidade'], ['copista', 'do Copista', 'cidade'], ['raspador', 'do Raspador', 'cidade'],
  ['cogumelo', 'do Lume-chapéu', 'floresta'], ['aranha', 'da Tecelã', 'floresta'], ['lobo', 'do Lobo Espectral', 'floresta'], ['fantasma', 'do Lamento', 'floresta'], ['totem', 'do Totem', 'floresta', 'g'], ['tronco', 'do Toco', 'floresta'], ['lenhador', 'do Lenhador', 'floresta'],
  ['caranguejo', 'do Caranguejo', 'costa'], ['lampiao', 'do Peixe-lampião', 'costa'], ['afogado', 'do Afogado', 'costa'],
  ['esqueleto', 'do Legionário', 'ruinas'], ['esq_arq', 'da Arqueira', 'ruinas'], ['laminas', 'das Lâminas', 'ruinas'], ['grimorio', 'do Grimório', 'ruinas'], ['escudo', 'do Escudo', 'ruinas'], ['gladiador', 'do Gladiador', 'ruinas'], ['soldado', 'do Mármore', 'ruinas'],
  ['salamandra', 'da Salamandra', 'vulcao'], ['magma', 'do Magma', 'vulcao', 'g'], ['drone', 'do Drone', 'vulcao'], ['bigorna', 'da Bigorna', 'vulcao'], ['ferro', 'do Ferro', 'vulcao'],
  ['lobo_g', 'da Geada', 'gelo'], ['yeti', 'do Yeti', 'gelo', 'g'], ['cristal', 'do Broto', 'gelo'], ['congelado', 'do Congelado', 'gelo'], ['vigia', 'do Vigia', 'gelo', 'g'],
  ['geodo', 'do Geodo', 'cristais'], ['golem_c', 'do Golem', 'cristais', 'g'], ['guardiao', 'do Guardião', 'gelo', 'g'],
  ['gralha', 'da Gralha', 'vale'], ['espantalho', 'do Espantalho', 'vale'], ['trol', 'do Trol', 'vale', 'g'], ['ursa', 'da Ursa', 'vale', 'g'],
].map(([id, de, z, g], i) => ({ id, i, z, nome: CJK ? de + 'Emblema ' : 'Emblema ' + de, bicho: INIMIGOS[id].nome, meta: g ? [10, 25, 50] : [20, 50, 100], val: [1, 2, 3], conta: S => S.bestas[id] || 0 }));

const ANTIGOS = ['a_casco', 'a_touro', 'a_lacraia', 'a_mamute'];
const f = (id, ic, nome, txt, meta, conta) => ({ id: 'f_' + id, ic, nome, txt, meta, val: [2, 3, 5], conta });
export const FEITOS = [
  f('chefes', 'coroa', 'Derruba-gigantes', 'Chefes derrotados', [3, 7, 12], S => S.chefes.length),
  f('mortes', 'g_espada', 'Mão pesada', 'Inimigos derrotados', [100, 500, 1500], S => S.estat.mortes),
  f('luzes', 'lanterna', 'Acendedor', 'Lampiões acesos', [5, 20, 45], S => Object.keys(S.luzes).length),
  f('baus', 'caixinha', 'Mão no baú', 'Baús abertos', [8, 25, 50], S => S.baus.length),
  f('lascas', 'lasca', 'Catador de luz', 'Lascas da Aurora', [5, 20, 40], S => S.lascas.length),
  f('missoes', 'pergaminho', 'Palavra dada', 'Missões cumpridas', [15, 45, 90], S => S.feitas.length),
  f('vila', 'a_martelo', 'Mestre de obras', 'Níveis de obra na vila', [3, 9, 18], S => obras(S)),
  f('amigos', 'maca', 'Amigo dos bichos', 'Bichos acalmados sem matar', [3, 12, 30], S => S.estat.amigos || 0),
  { ...f('breu', 'carta', 'Amigo do escuro', 'Passos na estrada de Breu', [3, 6, 8], S => S.feitas.filter(k => /^p[1-8]$/.test(k)).length), se: S => S.feitas.includes('z1') },
  { ...f('antigos', 'antigos', 'Amigo dos antigos', 'Bichos antigos que fizeram as pazes', [1, 2, 4], S => ANTIGOS.filter(k => S.feitas.includes(k)).length), se: S => ANTIGOS.some(k => S.miss[k] || S.feitas.includes(k)) },
  { ...f('noite', 'sino', 'Zelador da noite', 'Passos dentro de Breu', [3, 6, 8], S => S.feitas.filter(k => /^b[1-8]$/.test(k)).length), se: S => S.feitas.includes('p8') },
  { ...f('caminhos', 'aurora_espada', 'Muitos caminhos', 'Formas evoluídas de Auren', [1, 4, 8], S => Object.keys(S.herois.guerreiro?.ev || {}).length), se: S => !!S.herois.guerreiro?.cl },
  { ...f('altos', 'gancho', 'Olhar de cima', 'Lugares altos e atalhos achados', [3, 9, 19], S => Object.values(S.altos || {}).filter(v => v & 1).length + (S.saltos || []).length), se: S => !!S.sinais.gancho || !!S.saltos },
  { ...f('corridas', 'bandeirinha', 'Pé ligeiro', 'Medalhas nas corridas dos acendedores', [3, 12, 24], S => Object.values(S.corridas || {}).reduce((n, q) => n + (q.m || 0), 0)), se: S => !!S.corridas },
  f('roda', 'cachimbo', 'Bom de conversa', 'Conversas na fogueira da vila', [3, 7, 12], S => S.vila?.rodas?.length || 0),
];
export const GRAUS = ['Bronze', 'Prata', 'Ouro'];
export const TODOS = [...ESPECIES, ...FEITOS], POR = Object.fromEntries(TODOS.map(e => [e.id, e]));
export const grau = (e, S) => { const n = e.conta(S); return Math.max(e.meta.filter(m => n >= m).length, S.emb?.m?.[e.id] || 0); };
export const ganhos = S => TODOS.reduce((a, e) => a + e.val.slice(0, grau(e, S)).reduce((x, y) => x + y, 0), 0);
export const saldo = S => ganhos(S) - (S.emb?.gasto || 0);

// força para o grupo inteiro, para sempre
export const FORCAS = [
  { id: 'hpP', n: 'Vida', v: .03, ic: 'pocao' }, { id: 'atqP', n: 'Ataque', v: .02, ic: 'g_espada' }, { id: 'magP', n: 'Magia', v: .02, ic: 'orbe_fogo' },
  { id: 'defP', n: 'Defesa', v: .03, ic: 'g_escudo' }, { id: 'crit', n: 'Chance crítica', v: .01, ic: 'e_adagas' }, { id: 'cdP', n: 'Recarga mais rápida', v: .015, ic: 'bussola' },
];
export const F_MAX = 5, custoF = n => 3 + n * 2;
export const bonusEmb = S => { const o = {}; for (const q of FORCAS) { const n = S?.emb?.f?.[q.id]; if (n) o[q.id] = q.v * n; } return o; };
export const PECAS = [
  { id: 'arma', n: 'Arma épica', d: h => `Feita para ${h}.`, c: 8, ic: 'g_espada' }, { id: 'armadura', n: 'Armadura épica', d: () => 'Serve em qualquer herói.', c: 8, ic: 'placa' },
  { id: 'reliquia', n: 'Relíquia épica', d: () => 'Serve em qualquer herói.', c: 8, ic: 'anel_runas' }, { id: 'lenda', n: 'Peça lendária', d: () => 'De preferência, uma que você ainda não tem.', c: 20, ic: 'grimorio_aurora' },
];
