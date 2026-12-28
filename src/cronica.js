// A história até aqui, contada pelo que cada missão deixou, e quem é quem.
import { J } from './ctx.js';
import { HEROIS } from './dados/herois.js';
import { MISSOES, NPCS } from './dados/historia.js';
import { GENTE } from './dados/gente.js';
import { QUEM, OQUE } from './dados/quem.js';

const Q = Object.fromEntries(MISSOES.map(q => [q.id, q])), ABERTURA = 'A noite da queda';
// cada capítulo começa na missão que tem `cap`; o que vem antes é a abertura
let CAPS = null; const caps = () => { if (CAPS) return CAPS; CAPS = [{ nome: ABERTURA, ids: [] }]; for (const q of MISSOES) if (q.tipo === 'principal') { if (q.cap) CAPS.push({ nome: q.cap, ids: [] }); CAPS[CAPS.length - 1].ids.push(q.id); } return CAPS; };
export const capDe = id => caps().find(c => c.ids.includes(id))?.nome || '';
// a abertura vale para todo mundo: quem começou antes de ela existir também precisa saber o que houve naquela noite
const passou = id => J.S.feitas.includes(id) || /^(ob_|moema$)/.test(id) && !!J.S.sinais[id] || id === 'm0' && !J.S.miss.m0, chegou = id => Array.isArray(id) ? id.some(chegou) : passou(id) || !!J.S.miss[id], vinda = q => [].concat(q[2]).find(chegou);

// capítulos já começados, na ordem em que foram jogados: { nome, feitas: [missão], total, agora: missão aberta }
export function capitulos() {
  const S = J.S, L = caps().map(c => ({ nome: c.nome, total: c.ids.length, feitas: (c.nome === ABERTURA ? c.ids.filter(passou) : S.feitas.filter(i => c.ids.includes(i))).map(i => Q[i]), agora: Q[c.ids.find(i => S.miss[i])] })).filter(c => c.feitas.length || c.agora), t = c => c.nome === ABERTURA ? -2 : c.feitas[0] ? S.feitas.indexOf(c.feitas[0].id) : 1e6; L.sort((a, b) => t(a) - t(b));
  const H = S.feitas.map(i => Q[i]).filter(q => q?.heroi && q.feito); if (H.length) L.push({ nome: 'Histórias do grupo', total: MISSOES.filter(q => q.heroi).length, feitas: H, lado: 1 }); const K = S.feitas.map(i => Q[i]).filter(q => q?.cl); if (K.length) L.push({ nome: 'Os caminhos de Auren', total: MISSOES.filter(q => q.cl).length, feitas: K, lado: 1 }); return L;
}
// a última coisa que aconteceu na história, em uma frase
export const ultimo = S => { for (let i = S.feitas.length; i--;) { const q = Q[S.feitas[i]]; if (q && (q.tipo === 'principal' || q.heroi)) return q.feito || ''; } return ''; };
export const missaoDe = S => { const q = Q[S.marcada] || Q[Object.keys(S.miss || {}).find(i => Q[i]?.tipo === 'principal')]; return q ? q.nome : ''; };

// a linha que vale agora: a última cuja missão já foi cumprida
const vale = q => { let t = q[3]; if (t.base) t = [t.base, ...t.pistas.filter(p => passou(p[0])).map(p => p[1])].join(' '); for (let i = 4; i < q.length; i += 2) if (passou(q[i])) t = q[i + 1]; return t; };
const nomeAgora = q => q[1] || NPCS[q[0]]?.nome || GENTE[q[0]]?.nome;      // sem nome fixo: vale o que a pessoa usa agora
export function conhecidos() {
  const L = QUEM.filter(q => chegou(q[2])), S = J.S, G = [], poe = (nome, id, nm, txt) => { let g = G.find(c => c.nome === nome); if (!g) G.push(g = { nome, gente: [] }); g.gente.push({ id, nome: nm, txt }); };
  for (const q of L) if (S.herois[q[0]]) poe('Quem anda com você', q[0], nomeAgora(q), vale(q)); const R = L.filter(q => !S.herois[q[0]]), C = capitulos().map(c => c.nome); for (const c of C) for (const q of R) if (capDe(vinda(q)) === c) poe(c, q[0], nomeAgora(q), vale(q)); for (const q of R) if (!C.includes(capDe(vinda(q)))) poe('Pelo caminho', q[0], nomeAgora(q), vale(q)); return G;
}
export const coisas = () => OQUE.filter(q => chegou(q[2])).map(q => ({ ic: q[0], nome: q[1], txt: vale(q) }));

// o que a pessoa faz, ao lado do nome na conversa. Quem já anda com o grupo não precisa de apresentação
const ANTES = { barbara: 'n_brynja', elfo: 'n_vesper', orc: 'n_morga', anao: 'n_durgan', gelo: 'n_skaldur' };
export const papelDe = q => { if (HEROIS[q]) return J.modo !== 'jogo' || J.S?.herois[q] ? '' : NPCS[ANTES[q]]?.papel || ''; const g = GENTE[q]; return g?.papel ?? NPCS[q]?.papel ?? NPCS[g?.npc]?.papel ?? ''; };
