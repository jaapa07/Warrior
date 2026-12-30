// Itens: armas por herói, armaduras e relíquias com atributos sorteados, lendários fixos, materiais e consumíveis.
import { CJK } from '../salva.js';
export const RARO = ['', 'Comum', 'Incomum', 'Raro', 'Épico', 'Lendário'];
export const COR_RARO = ['', '#b9b4a8', '#7bd06a', '#5ab4ff', '#c07cff', '#ffc04a'];
// bases de equipamento: slot arma | armadura | reliquia
export const BASES = {
  g_espada: { n: 'Montante', slot: 'arma', de: 'guerreiro' }, b_machado: { n: 'Machado do Norte', slot: 'arma', de: 'barbara' }, b_machadao: { n: 'Machadão', slot: 'arma', de: 'barbara' },
  e_adagas: { n: 'Adagas Curvas', g: 'fp', slot: 'arma', de: 'elfo' }, e_facas: { n: 'Facas do Beco', g: 'fp', slot: 'arma', de: 'elfo' }, o_martelo: { n: 'Martelo de Osso', slot: 'arma', de: 'orc' }, a_martelo: { n: 'Martelo a Vapor', slot: 'arma', de: 'anao' }, a_chave: { n: 'Chave de Mestre', g: 'f', slot: 'arma', de: 'anao' },
  i_martelo: { n: 'Martelo do Portão', slot: 'arma', de: 'gelo' },
  placa: { n: 'Peitoral de Aço', slot: 'armadura', def: 1.25, hp: .9 }, couro: { n: 'Couro Batido', slot: 'armadura', def: .85, hp: 1.1, extra: 'velP' }, manto: { n: 'Manto Tecido', slot: 'armadura', def: .65, hp: 1, extra: 'magP' },
  anel_runas: { n: 'Anel de Runas', slot: 'reliquia' }, amuleto_leao: { n: 'Amuleto do Leão', slot: 'reliquia' }, i_pingentes: { n: 'Pingente de Degelo', slot: 'reliquia' }, o_ossos: { n: 'Talismã de Ossos', slot: 'reliquia' }, o_orbe: { n: 'Olho do Ancestral', slot: 'reliquia' }, i_runa: { n: 'Runa do Silêncio', g: 'f', slot: 'reliquia' },
  // lendários: únicos, com efeito próprio
  espada_leao: { n: 'Coração-de-Leão', slot: 'arma', de: 'guerreiro', unico: { supP: .3, h_orbe_fogo: .3 }, conta: 'A lâmina esquenta quando alguém mente perto dela.' },
  machado_selvagem: { n: 'Machado dos Ermos', slot: 'arma', de: 'barbara', unico: { vampiro: .06, furia: .15 }, conta: 'Tem sede. Brynja diz que é charme.' },
  laminas_sombra: { n: 'Lâminas Golpe-Sombrio', slot: 'arma', de: 'elfo', unico: { critDano: .35, executa: .2 }, conta: 'Forjadas para um rei que não acordou.' },
  totem_ancestral: { n: 'Totem dos Ancestrais', slot: 'arma', de: 'orc', unico: { curaP: .3, h_lobo_esp: .3 }, conta: 'Se encostar o ouvido, ele reclama do tempo.' },
  martelo_runas: { n: 'Quebra-Runas', slot: 'arma', de: 'anao', unico: { fraqP: .25, h_cadeia: .3 }, conta: 'Durgan fez, negou, e depois assinou.' },
  i_machado: { n: 'Machado do Degelo', slot: 'arma', de: 'gelo', unico: { predador: .25, h_fenda: .3 }, conta: 'Nunca derreteu. Nem quando pediram.' },
  escudo_bastiao: { n: 'Escudo do Bastião', slot: 'reliquia', unico: { escudoP: .4, defP: .12 }, conta: 'O leão da frente já viu a cidade cair duas vezes.' },
  grimorio_aurora: { n: 'Grimório da Aurora', slot: 'reliquia', unico: { magP: .16, cdP: .1 }, conta: 'As páginas em branco são as mais perigosas.' },
  // os três da vigília: não caem de bicho nenhum, só a história entrega
  aurora_escudo: { n: 'Escudo da Vigília', slot: 'reliquia', historia: 1, unico: { escudoP: .35, hpP: .16, regen: .006 }, conta: 'Ficou anos na parede, de enfeite. Tem marca de dente de lobo na borda de baixo.' },
  aurora_espada: { n: 'Aurora Partida', slot: 'arma', de: 'guerreiro', historia: 1, unico: { atqP: .12, critDano: .25, supP: .35 }, conta: 'Rachou na noite da queda. Com ela na mão, a Forma da Aurora dura 4 segundos a mais.' },
  aurora_livro: { n: 'Livro dos Nomes', slot: 'reliquia', historia: 1, unico: { magP: .18, curaP: .25, cdP: .12 }, conta: 'Veio das estantes do rei. Cada nome lido em voz alta acende uma linha.' },
  // o que os quatro antigos deixam
  casco_teimoso: { n: 'Casco de Teimoso', slot: 'armadura', def: 1.35, hp: 1.1, historia: 1, unico: { defP: .12, espinhos: .12, escudoP: .2 }, conta: 'Feito de dez barcos que afundaram. Este não afunda, porque já afundou tudo o que tinha para afundar.' },
  badalo_bronze: { n: 'Badalo de Bronze', slot: 'reliquia', historia: 1, unico: { atqP: .12, critDano: .3, supP: .15 }, conta: 'Fica quietinho no bolso. Se fizer “dim” sozinho, alguma luta acabou em algum lugar.' },
  cravo_centesimo: { n: 'Cravo do Centésimo Pé', slot: 'reliquia', historia: 1, unico: { velP: .08, cdP: .1, crit: .05 }, conta: 'Prego de trilho, com um D torto na cabeça. Ainda está morno. Durgan conta os bolsos quando você passa.' },
  manto_desejos: { n: 'Manto de Bandeirinhas', slot: 'armadura', def: .9, hp: 1.2, historia: 1, unico: { hpP: .14, regen: .008, magP: .1 }, conta: 'Costurado pelas crianças do Norte. Num canto, em letra miúda: “Quero que caiba.” Coube.' },
  bigorna_runica: { n: 'Lasca da Bigorna Rúnica', slot: 'reliquia', unico: { atqP: .14, crit: .06 }, conta: 'Pesa mais à noite.' },
  reliquia_totem: { n: 'Relíquia do Totem', slot: 'reliquia', unico: { regen: .008, hpP: .12 }, conta: 'Alguém ainda canta dentro dela.' },
};
export const LENDARIOS = Object.keys(BASES).filter(k => BASES[k].unico && !BASES[k].historia);
// nome dos bônus e como mostrar
export const BONUS = {
  atq: ['Ataque', 0], mag: ['Magia', 0], def: ['Defesa', 0], hp: ['Vida', 0], crit: ['Chance crítica', 1], critDano: ['Dano crítico', 1], hpP: ['Vida', 1], atqP: ['Ataque', 1], magP: ['Magia', 1], defP: ['Defesa', 1], velP: ['Velocidade', 1], vampiro: ['Roubo de vida', 1], supP: ['Carga do supremo', 1], cdP: ['Recarga mais rápida', 1], xpP: ['Experiência', 1], ouroP: ['Moedas', 1],
  esqP: ['Esquiva', 1], escudoP: ['Barreiras', 1], curaP: ['Curas', 1], regen: ['Vida por segundo', 1], furia: ['Dano com pouca vida', 1], executa: ['Dano em feridos', 1], predador: ['Dano em lentos e congelados', 1], fraqP: ['Dano em fraquezas', 1], espinhos: ['Dano devolvido', 1],
  h_orbe_fogo: ['Dano do Orbe de Fogo', 1], h_lobo_esp: ['Dano do Lobo Espiritual', 1], h_cadeia: ['Dano do Choque em Cadeia', 1], h_fenda: ['Dano da Fenda Congelante', 1],
};
const AFIXOS = [['crit', .02, .05], ['critDano', .08, .22], ['hpP', .04, .1], ['atqP', .03, .08], ['magP', .03, .08], ['defP', .04, .1], ['velP', .02, .05], ['vampiro', .01, .03], ['supP', .08, .2], ['cdP', .03, .08], ['xpP', .05, .1], ['ouroP', .08, .2]];
const SUFIXO = { crit: 'Certeiro', critDano: 'Cruel', hpP: 'do Urso', atqP: 'da Fúria', magP: 'do Sábio', defP: 'do Muro', velP: 'do Vento', vampiro: 'Sedento', supP: 'da Aurora', cdP: 'Ligeiro', xpP: 'do Aprendiz', ouroP: 'do Mercador' };
const SUFIXO_G = { f: { crit: 'Certeira', vampiro: 'Sedenta', cdP: 'Ligeira' }, fp: { crit: 'Certeiras', critDano: 'Cruéis', vampiro: 'Sedentas', cdP: 'Ligeiras' } };   // chave e runa, adagas e facas
const r2 = (v, k = 3) => Math.round(v * 10 ** k) / 10 ** k, F_RARO = [0, 1, 1.2, 1.45, 1.75, 2.1];
let seq = 1;
export const novoId = () => Date.now().toString(36) + (seq++).toString(36);
const batiza = (base, x) => { const b = BASES[base]; if (b.unico || !x) return b.n; const s = SUFIXO_G[b.g]?.[x] || SUFIXO[x]; return CJK ? s + b.n : b.n + ' ' + s; };
// o nome vai gravado no save: quem troca de idioma ganha os nomes de novo. Peça antiga não guardava a qualidade, então ela sai da ordem dos atributos
export function renomeia(S) {
  const L = [...S.mochila]; for (const G of [S.herois, S.guarda || {}]) for (const h in G) for (const k in G[h].eq || {}) L.push(G[h].eq[k]);
  for (const it of L) { if (!it || (it.l || 'pt') === __IDIOMA__ || !BASES[it.b]) continue; const b = BASES[it.b]; if (!it.x && it.r > 1) it.x = Object.keys(it.m).slice(b.slot === 'armadura' ? 2 + (b.extra ? 1 : 0) : 1).find(k => SUFIXO[k]) || (b.extra && it.nome !== b.n ? b.extra : undefined); it.nome = batiza(it.b, it.x); it.l = __IDIOMA__; }
}
export function gera(base, nv, raro, sorteia = Math.random) {
  const b = BASES[base]; raro = b.unico ? 5 : raro; const pw = (4 + nv * 1.15) * F_RARO[raro], m = {}; let x;
  if (b.slot === 'arma') { const k = b.de === 'orc' ? 'mag' : 'atq'; m[k] = Math.round(pw * .82); if (b.de !== 'orc') m.mag = Math.round(pw * .3); }
  else if (b.slot === 'armadura') { m.def = Math.max(1, Math.round(pw * .55 * b.def)); m.hp = Math.round(pw * 3.4 * b.hp); if (b.extra) m[b.extra] = r2(.02 + raro * .008); }
  else { const q = ['atq', 'mag', 'def', 'hp'][Math.floor(sorteia() * 4)]; m[q] = Math.round(q === 'hp' ? pw * 3 : pw * (q === 'def' ? .4 : .42)); }
  if (b.unico) for (const k in b.unico) m[k] = r2((m[k] || 0) + b.unico[k]); const L = AFIXOS.slice(); for (let i = 0; i < raro - 1 - (b.unico ? 2 : 0); i++) { const j = Math.floor(sorteia() * L.length), [k, lo, hi] = L.splice(j, 1)[0]; m[k] = r2((m[k] || 0) + lo + (hi - lo) * sorteia() * Math.min(1, .5 + nv / 40)); x ||= k; }
  return { id: novoId(), b: base, r: raro, n: nv, m, p: 0, x, l: __IDIOMA__, nome: batiza(base, x) };
}
// bônus novos para a mesma peça: o corpo (ataque, vida, defesa) fica igual, só os extras são sorteados outra vez
export function reencanta(it, sorteia = Math.random) {
  const b = BASES[it.b], pw = (4 + it.n * 1.15) * F_RARO[it.r], m = {}; let x;
  if (b.slot === 'arma') { if (b.de === 'orc') m.mag = Math.round(pw * .82); else { m.atq = Math.round(pw * .82); m.mag = Math.round(pw * .3); } }
  else if (b.slot === 'armadura') { m.def = Math.max(1, Math.round(pw * .55 * b.def)); m.hp = Math.round(pw * 3.4 * b.hp); if (b.extra) m[b.extra] = r2(.02 + it.r * .008); }
  else { const k = Object.keys(it.m)[0]; m[k] = it.m[k]; }
  const L = AFIXOS.slice(); for (let i = 0; i < it.r - 1; i++) { const [k, lo, hi] = L.splice(Math.floor(sorteia() * L.length), 1)[0]; m[k] = r2((m[k] || 0) + lo + (hi - lo) * sorteia() * Math.min(1, .5 + it.n / 40)); x ||= k; }
  return { ...it, m, x, l: __IDIOMA__, nome: batiza(it.b, x) };
}
export function sorteiaRaro(q = 0, rnd = Math.random) { const v = rnd() - q; return v < .03 ? 4 : v < .16 ? 3 : v < .48 ? 2 : 1; }
export function sorteiaEquip(nv, q = 0, grupo = null) {
  const s = Math.random(), slot = s < .4 ? 'arma' : s < .72 ? 'armadura' : 'reliquia', L = Object.keys(BASES).filter(k => { const b = BASES[k]; return b.slot === slot && !b.unico && (!b.de || !grupo || grupo.includes(b.de)); });
  return gera(L[Math.floor(Math.random() * L.length)], nv, sorteiaRaro(q));
}
export const valorDe = it => Math.round((8 + it.n * 4.5) * [0, 1, 1.8, 3.2, 6, 12][it.r] * (1 + it.p * .25));
export const bonusDe = it => { const k = 1 + it.p * .1, o = {}; for (const x in it.m) o[x] = BONUS[x][1] ? r2(it.m[x] * (1 + it.p * .05)) : Math.round(it.m[x] * k + (it.p ? it.p * .5 : 0)); return o; };
export const custoForja = it => ({ ouro: Math.round((20 + it.n * 9) * (1 + it.p * .7) * [0, .8, 1, 1.4, 2, 2.8][it.r]), minerio: 1 + Math.floor(it.p * .8 + it.n / 12), nucleo: it.p >= 5 ? it.p - 4 : 0 });
export const FORJA_MAX = 10;

// materiais, chaves e consumíveis
export const COISAS = {
  pocao: { n: 'Poção vermelha', d: 'Recupera 45% da vida de todo o grupo. Cabem 20 no cinto.', uso: 1, preco: 28, max: 20 }, antidoto: { n: 'Antídoto de musgo', d: 'Tira veneno, fogo e gelo do grupo e protege por 10 segundos.', uso: 1, preco: 22, max: 12 }, elixir: { n: 'Elixir da Aurora', d: 'Enche a barra do supremo.', uso: 1, preco: 60, max: 9 }, fenix: { n: 'Sangue de dragão', d: 'Levanta quem caiu com 60% da vida.', uso: 1, preco: 55, max: 9 },
  gancho: { n: 'Gancho do Vesper', d: 'Sobe onde houver uma argola de ferro. Na luta, ataque de longe e ele puxa o inimigo. É emprestado.', chave: 1 }, estilhaco: { n: 'Pedaço da Aurora', d: 'Parte da luz que caiu da torre de Valdoro. São cinco. Cada um é morno como uma mão.', chave: 1 }, vara: { n: 'Vara do acendedor', d: 'Vara comprida, com pavio na ponta, para acender lampião de rua. Clareia o caminho e mostra o que foi apagado.', chave: 1 }, desenho: { n: 'Desenho de Nina', d: 'Um homem com uma vara e uma chama. No canto, cinco letras: N, A, D, R, E.', chave: 1 },
  erva: { n: 'Erva-lume', d: 'Mato que brilha à noite. Na taverna, duas viram uma poção.', v: 5 }, presa: { n: 'Presa de javali', d: 'Dente grande e duro. Serve para vender.', v: 7 }, pele: { n: 'Pele grossa', d: 'Couro de bicho grande. Na taverna, vira pergaminho de treino.', v: 9 }, carne: { n: 'Carne de caça', d: 'Do mato direto para a panela. Serve para vender.', v: 8 }, seda: { n: 'Seda de Lumevivo', d: 'Fio de aranha gigante, mais forte que corda. Serve para vender.', v: 14 }, osso: { n: 'Osso antigo', d: 'De algum esqueleto que não vai sentir falta. Na taverna, vira antídoto.', v: 12 }, perola: { n: 'Pérola do Farol', d: 'Os caranguejos da Costa guardam na casca. Vende por um bom preço.', v: 26 }, minerio: { n: 'Minério de Brasafunda', d: 'Na forja, melhora armas, armaduras e relíquias.', v: 12 }, nucleo: { n: 'Núcleo de lava', d: 'Quente até hoje. Na forja, serve para melhorar acima de +5.', v: 34 }, gelo: { n: 'Lasca de gelo eterno', d: 'Gelo que não derrete nunca. Vende por um bom preço.', v: 22 }, lasca_roxa: { n: 'Lasca do Vazio', d: 'Cristal roxo do Coração do Vazio. Vende por um bom preço.', v: 30 }, essencia: { n: 'Essência espectral', d: 'O que sobra de uma sombra quando ela some. Na taverna, vira elixir.', v: 16 }, bolsa: { n: 'Bolsa perdida', d: 'Alguém correu e deixou cair. Serve para vender.', v: 20 }, pergaminho: { n: 'Pergaminho de treino', d: 'Dá 120 de experiência a todo o grupo.', uso: 1, preco: 90 },
};
export const CD_POCAO = 5;                   // segundos entre uma poção e outra
export const nomeDe = k => COISAS[k]?.n || BASES[k]?.n || k;
