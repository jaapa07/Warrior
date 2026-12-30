// Achar as coisas: índice da busca do menu, lugares úteis e o que está pendente.
import { dDe, golpesDe } from './dados/kits.js';
import { J } from './ctx.js';
import { HEROIS, ORDEM } from './dados/herois.js';
import { INIMIGOS } from './dados/inimigos.js';
import { LUGARES, ORDEM_LUGARES } from './dados/lugares.js';
import { COISAS, BASES, RARO } from './dados/itens.js';
import { GOLPES, NV_GOLPE, LADOS } from './dados/golpes.js';
import { missoes, Q, NPCS } from './missoes.js';
import { luzes, LUZES } from './luzes.js';
import { CJK, PONTO } from './salva.js';

export const limpo = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const terraDe = z => LUGARES[z]?.pai || z;
const SERV = {
  loja: ['Loja', 'Comprar e vender', 'loja comprar vender mercado pocao moeda dinheiro ouro encomendar encomenda material minerio nucleo', 'bolsa'], forja: ['Forja', 'Melhorar peças e trocar bônus', 'forja ferreira melhorar arma armadura minerio trocar bonus', 'g_espada'],
  taverna: ['Taverna', 'Dormir, treinar e preparar poções', 'taverna dormir descansar curar cozinhar receita pocao noite dia treino treinar rodada experiencia', 'pocao'], mural: ['Mural', 'Caçadas e procurados', 'mural cacada procurado recompensa dinheiro xp', 'moedas'],
};
const fui = z => J.S.visitados.includes(z) || J.S.lugar === z;
// gente que está em algum lugar já visitado
export const gente = () => Object.keys(NPCS).map(id => missoes.onde(NPCS[id])).filter(n => n && n.nome && fui(n.z));
export function servicos() { const G = gente(); return Object.keys(SERV).map(k => { const [nome, faz, , ic] = SERV[k], n = G.find(q => q.servico === k); return { k, nome, faz, ic, n }; }); }
export const guiaDe = n => ({ npc: n.id, nome: n.nome, onde: LUGARES[n.z].nome });
export const temPresente = d => !!d.da && !((J.S.sinais['da_' + d.id] || 0) > J.S.tempo);
export function luzPerto() {      // lampião apagado mais perto, na terra de agora
  const S = J.S, z = J.mundo.atual, L = (LUZES[z?.id] || []).filter(q => !S.luzes[q.ch] && (!q.cond || missoes.feita(q.cond))); if (!L.length) return null; const p = z.p(J.heroi.x, J.heroi.y), d = q => Math.hypot(q.x - p.x, q.y - p.y); return L.sort((a, b) => d(a) - d(b))[0];
}
// de onde vem cada material: quem deixa cair e em que terra
function fonte(c) {
  const T = Object.keys(INIMIGOS).filter(k => INIMIGOS[k].saque?.some(q => q[0] === c)), L = new Set(), N = new Set(); for (const z of ORDEM_LUGARES) if (fui(z)) for (const g of LUGARES[z].inimigos || []) for (const t of [g.t, g.com]) if (T.includes(t)) { L.add(z); N.add(INIMIGOS[t].nome); }
  return { onde: [...L], quem: [...N] };
}

export function indice() {
  const S = J.S, R = [], mais = (g, t, s, k, ic, ir) => R.push({ g, t, s, b: limpo(`${t} ${s} ${k}`), n: limpo(t), ic, ir }); const lug = z => LUGARES[z].nome;
  for (const id of missoes.ativas()) { const q = Q[id]; if (q.oculta) continue; mais('Missões', q.nome, missoes.textoEtapa(id), 'missao tarefa', { sv: 'livro' }, { a: 'segue2', id }); }
  for (const s of servicos()) if (s.n) mais('Lugares', `${s.nome}: ${s.n.nome}`, s.faz + PONTO + lug(s.n.z), SERV[s.k][2], { ic: s.ic }, { a: 'vai', npc: s.n.id });
  for (const n of gente()) mais('Pessoas', n.nome, (n.papel || 'Morador') + PONTO + lug(n.z), 'pessoa', { re: n.id }, { a: 'vai', npc: n.id });
  for (const z of ORDEM_LUGARES) if (fui(z)) mais('Lugares', lug(z), LUGARES[z].sub, 'terra mapa viajar pedra', { sv: 'mapa' }, { a: 'mapaDe', l: z });
  for (const z in LUGARES) if (LUGARES[z].pai && fui(z)) mais('Lugares', lug(z), `Dentro de ${lug(LUGARES[z].pai)}`, 'casa interior', { sv: 'mapa' }, { a: 'vaiZ', l: z });
  for (const [t, s, ab, sv] of [['Mapa', 'Terras, viagem e quem mora em cada uma', 'mapa', 'mapa'], ['Mochila', 'Armas, armaduras, relíquias e itens', 'mochila', 'bolsa'], ['Missões', 'Abertas e cumpridas', 'missoes', 'livro'], ['Grupo', 'Equipar, talentos e golpes', 'grupo', 'pessoas'], ['Ajustes', 'Som, dificuldade e imagem', 'ajustes', 'engrenagem']]) mais('Menu', t, s, 'menu aba', { sv }, { ab });
  mais('Menu', 'Emblemas', 'Medalhas de monstros e feitos, para trocar por força ou equipamento', 'emblema conquista medalha trofeu trocar forca isca', { sv: 'estrela' }, { a: 'parte', p: 'emb' }); mais('Menu', 'História até aqui', 'O que já aconteceu, capítulo por capítulo', 'resumo contexto entender', { sv: 'livro' }, { a: 'parte', p: 'his' }); mais('Menu', 'Quem é quem', 'As pessoas que você conheceu e o que é cada coisa', 'personagem contexto entender aurora sombra', { sv: 'pessoas' }, { a: 'parte', p: 'gen' });
  for (const z of ORDEM_LUGARES) if (fui(z)) { if (J.pista.existe(z)) mais('Lugares', 'Corrida dos acendedores', J.pista.meu(z) ? `${lug(z)}. Melhor tempo: ${J.pista.tempo(z)} s` : lug(z), 'corrida correr fantasma tempo medalha recorde marco lanterna', { ic: 'bandeirinha' }, { a: 'marco', l: z }); if (J.gancho.tem() && J.gancho.existe(z)) mais('Lugares', 'Lugar alto', lug(z), 'gancho argola subir torre lanterna', { ic: 'gancho' }, { a: 'alto', l: z }); }
  const l = luzPerto(); if (l) mais('Lugares', 'Lampião apagado mais perto', l.nome, 'luz lampiao lanterna acender', { sv: 'mapa' }, { a: 'luz' });
  for (const it of S.mochila) mais('Itens', it.nome + (it.p ? ' +' + it.p : ''), `${RARO[it.r]}. Na mochila`, `equipamento ${BASES[it.b].slot} ${{ arma: 'espada machado', armadura: 'roupa', reliquia: 'amuleto' }[BASES[it.b].slot]}`, { ic: it.b }, { a: 'verItem', id: it.id });
  for (const h of ORDEM) if (S.herois[h]) for (const s in S.herois[h].eq) { const it = S.herois[h].eq[s]; if (it) mais('Itens', it.nome + (it.p ? ' +' + it.p : ''), `Em uso por ${HEROIS[h].nome}`, `equipamento ${BASES[it.b].slot}`, { ic: it.b }, { a: 'verGrupo', h, s: 'eq' }); }
  for (const c in COISAS) { const n = S.coisas[c] || 0, d = COISAS[c]; if (d.chave && !n) continue; const f = fonte(c), o = f.onde.length ? `Cai de ${f.quem.slice(0, 2).join(' e ').toLowerCase()}, em ${f.onde.slice(0, 2).map(lug).join(' e ')}` : d.preco ? 'À venda na loja' : c === 'erva' ? 'Cresce no mato, brilhando' : ''; if (!n && !o) continue; mais('Itens', d.n, `${n ? `Você tem ${n}. ` : ''}${o}`, 'item material ' + d.d, { ic: c }, n ? { a: 'verCoisas' } : f.onde.length ? { a: 'mapaDe', l: f.onde[0] } : d.preco && servicos()[0].n ? { a: 'vai', npc: servicos()[0].n.id } : { a: 'verCoisas' }); }
  for (const h of ORDEM) { const s = S.herois[h], d = dDe(h, s), GP = golpesDe(h, s); if (!s) continue; mais('Grupo', d.nome, `${d.titulo}, nível ${s.nv}`, 'heroi personagem atributo vida ' + d.papel, { re: h }, { a: 'verGrupo', h, s: 'fi' });
    for (const q of [...d.habs, { ...d.supremo, su: 1 }]) mais('Grupo', q.nome, `${q.su ? 'Supremo' : 'Habilidade'} de ${d.nome}`, 'habilidade magia ' + q.desc, { ic: q.icone }, { a: 'verGrupo', h, s: 'go' });
    for (const k of ['b', 'c', 'l']) mais('Grupo', GP[k].nome, `Golpe especial de ${d.nome}, ${LADOS[k]}${s.nv < NV_GOLPE[k] ? `, no nível ${NV_GOLPE[k]}` : ''}`, 'golpe combo especial deslizar ' + GP[k].txt, { sv: 'ponta' }, { a: 'verGrupo', h, s: 'go' });
    for (const t of d.talentos) mais('Grupo', t[0], `Talento de ${d.nome}. ${t[1]}`, 'talento ponto', { sv: 'mais' }, { a: 'verGrupo', h, s: 'ta' }); }
  for (const [t, s, k] of [['Som e música', 'Volume da música e dos efeitos', 'audio barulho volume mudo'], ['Dificuldade', 'Leve, normal ou dura', 'facil dificil nivel'], ['Imagem', 'Qualidade do desenho', 'grafico lento travando qualidade'], ['Vibração e tremor', 'Ligar ou desligar', 'vibrar camera'], ['Copiar o progresso', 'Levar o jogo para outro aparelho', 'salvar save codigo backup'], ['Voltar ao início do jogo', 'Salva e abre a tela do título', 'sair titulo novo jogo']]) mais('Ajustes', t, s, k, { sv: 'engrenagem' }, { a: 'verAjustes' });
  return R;
}
export function busca(I, t, max = 14) {
  const P = limpo(t).split(/\s+/).filter(Boolean); if (!P.length) return []; const v = q => { let s = 0; for (const p of P) { if (q.n.startsWith(p)) s += 6; else if (q.n.includes(' ' + p)) s += 4; else if (q.n.includes(p)) s += 3; else if (q.b.includes(' ' + p)) s += 2; else if ((CJK || p.length > 3) && q.b.includes(p)) s += 1; else return 0; } return s; };
  return I.map(q => [v(q), q]).filter(q => q[0]).sort((a, b) => b[0] - a[0]).slice(0, max).map(q => q[1]).map((q, i, L) => [L.findIndex(o => o.g === q.g), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(q => q[2]);
}
