// Por que Auren luta: a noite da queda, o degrau do portão e a mesa da véspera.
import { J, toca } from '../ctx.js';
import { rel } from '../tempo.js';
import { Figurante } from '../aliado.js';
import { todos } from '../tropa.js';
import { bando } from '../etapas.js';
import { NA_RUA } from './povo.js';
import { temFolha } from '../ator.js';
import { forma } from '../forma.js';
import { outroraNoCais } from './cap4.js';

const NOITE = .95, SEM = { elenor: 0, zaira: 0, marta: 0, olavo: 0, rolf: 0 };
export const ROSTO = ['bento', 'alda', 'ivo', 'raquel', 'tomas', 'lia', 'caio', 'marlene', 'otto', 'samuel'];      // nomes dos desenhos; Bento e Alda se chamam Davi e Rute no jogo
const LINHA = [[992, 326], [978, 348], [976, 372], [986, 396], [1006, 416], [1032, 430], [1060, 436], [1088, 432], [1026, 356], [1050, 384]];
const guardas = () => LINHA.map(([x, y], i) => ({ quem: 'g_' + ROSTO[i], pose: ROSTO[i], x, y, vira: -1, tropa: 1 }));
const PORTAO = [1056, 326];

// quem ficou na rua, na ordem em que passa pelo portão. o: leva; t: segundos; de: de onde vem; ja: está à vista desde o começo; cai: tropeça ali e espera ajuda
const POVO = [
  { q: 'filo', tam: .98, o: 0, t: .4, de: [900, 330], ja: 1, fala: 'O portão ainda está aberto! Corram!' },
  { q: 'zeca', o: 0, t: 2.2, de: [1040, 560], fala: 'A minha mula fugiu antes de mim!' },
  { q: 'cota', tam: 1.06, o: 0, t: 3.8, de: [690, 560], fala: 'A panela vai comigo!' },
  { q: 'alda', tam: .94, o: 0, t: 5.6, de: [760, 330], ja: 1 },
  { q: 'vicente', o: 0, t: 7.2, de: [880, 590], ja: 1, fala: 'Deixa o quadro! Deixa tudo!' },
  { q: 'benedita', tam: .96, o: 1, t: .5, de: [830, 330] },
  { q: 'jandira', tam: .96, o: 1, t: 2, de: [1000, 580], fala: 'Somos duas! Eu e a cabra!' },
  { q: 'lourdes', tam: .94, o: 1, t: 3, de: [840, 590], cai: [930, 520] },
  { q: 'gerda', tam: .82, o: 1, t: 5, de: [700, 360], fala: 'Sai da frente, sombra!' },
  { q: 'cacadora', o: 1, t: 8, de: [860, 590], fala: 'Nina? NINA! Ela estava comigo!' }];
const CONTA = ['Uma!', 'Duas!', 'Três! E uma panela!', 'Quatro!', 'Cinco! Faltam seis!', 'Seis!', 'Sete! E uma cabra!', 'Oito!', 'Nove!', 'Dez! Falta uma!'];
const passou = () => J.S.miss.m0?.passou || [], quemE = id => J.figuras.find(f => f.id === id && !f.fora);
const naRua = () => POVO.filter(q => q.ja && !passou().includes(q.q)).map(q => ({ id: 'p_' + q.q, arte: q.q, tam: q.tam, x: q.de[0], y: q.de[1], vira: 1 }));
const vizinhos = () => NA_RUA.filter(q => temFolha(q[0])).map(([arte, x, y, vira, pose]) => ({ id: 'viz_' + arte, arte, x, y, vira, pose }));
// a luz racha: quem mora perto larga tudo e corre para dentro de casa
const paraCasa = async () => { for (const [arte, , , , , x, y] of NA_RUA) { const f = quemE('viz_' + arte); if (!f) continue; rel.espera(Math.random() * .5).then(async () => { if (f.fora) return; f.a.pose = f.a.tem('corre') ? 'corre' : null; f.a.estica(1.1, .9, .2); await f.vai(x, y, 3 + Math.random() * .7); if (!f.fora) await apaga(f); }); } };
const gente = () => [...guardas(), ...naRua()], base = { z: 'cidade', hora: NOITE, muda: SEM };
const nova = q => { const v = quemE('p_' + q.q); if (v) return v; const f = new Figurante(q.q, ...q.de, { tam: q.tam, id: 'p_' + q.q }, J.mundo.atual); f.a.alfa = 0; rel.anima(.4, k => { f.a.alfa = k; }); return f; };
const apaga = async f => { await rel.anima(.35, k => { f.a.alfa = 1 - k; f.a.sombraF = 1 - k; }); f.tira(); };

// a senhora cai no meio da praça: quem joga ajuda; se demorar, um guarda vai buscar
async function tropeca(M, f, q) {
  await f.vai(...q.cai, 2.3); if (f.fora) return; const a = f.a; toca('impacto', { forca: .35 }); J.fx.poeira(f.x, f.y, 9, f.zona.l.poeira); await rel.anima(.28, k => { a.queda = k * .6; }); M.balao(f, 'Ai! O meu pé!', 3.2); J.ui.aviso('Uma senhora caiu! Ajude-a a levantar.', '#ffe9a8');
  let solta; const veio = new Promise(ok => { solta = ok; }), tira = M.poePonto({ x: f.x, y: f.y, raio: 1.3, cor: '#ffd76a', rotulo: () => 'Ajudar a levantar', usa: () => solta(1) }), eu = await Promise.race([veio, rel.espera(15).then(() => 0)]); tira(); if (f.fora) return;
  if (!eu) { const g = quemE('g_samuel'), p = f.zona.p(f.x, f.y); if (g) { M.balao(g, 'Eu busco a senhora!', 2); await g.vai(p.x + 22, p.y + 4, 2.6); } } if (f.fora) return; toca('passo', { forca: .5 }); await rel.anima(.4, k => { a.queda = .6 * (1 - k); }); M.balao(f, eu ? 'Obrigada, capitão!' : 'Obrigada, meu filho!', 2.2); await rel.espera(.25);
}
async function passa(M, q, s) {
  await rel.espera(q.t); if (!J.S.miss.m0) return; const f = nova(q); if (q.fala) M.balao(f, q.fala, 2.6); if (q.cai) await tropeca(M, f, q); if (f.fora) return; await f.vai(...PORTAO, 2.5); if (f.fora) return;
  if (!s.passou.includes(q.q)) { s.passou.push(q.q); J.ui.rastro(1); const m = quemE('g_marlene'); if (m) M.balao(m, CONTA[s.passou.length - 1] || 'Mais uma!', 1.9); } await apaga(f);
}
// o padeiro chega até o meio do caminho, lembra do forno e corre de volta para casa: por isso ele não está entre os onze
async function padeiro(M) {
  await rel.espera(2.7); if (!J.S.miss.m0) return; const f = nova({ q: 'padeiro', de: [850, 592] }); await f.vai(972, 470, 2.5); if (f.fora) return; f.a.b?.gesticula('susto'); M.balao(f, 'O forno! Deixei o forno aceso!', 2.8); await rel.espera(1.1); if (f.fora) return;
  const casa = f.vai(706, 632, 2.9); await rel.espera(.8); const g = quemE('g_ivo'); if (g) M.balao(g, 'Moço! O portão é para cá!', 2.2); await casa; if (!f.fora) await apaga(f);
}
// três pessoas chegam juntas, e uma é sombra com a cara do seu Zeca, que já passou. As sombras só repetem o que ouviram, e não têm sombra no chão
const FILA = [['benedita', 896, 372], ['falso', 884, 410], ['jandira', 900, 448]], DIZ = { benedita: ['Eu só trouxe a roupa do corpo!', 'Eu moro em cima da padaria, moço!', 'Por favor, está escuro aqui!'], jandira: ['Somos duas! Eu e a cabra!', 'A cabra não morde. Eu, sim!', 'Anda logo, homem!'], falso: ['A minha mula fugiu antes de mim!'] };
async function quemE_a_sombra(M, r, s) {
  const F = {}; for (const [q, x, y] of FILA) { const o = POVO.find(p => p.q === (q === 'falso' ? 'zeca' : q)), f = F[q] = quemE('p_' + q) || new Figurante(o.q, x - 90, y + 30, { tam: o.tam, id: 'p_' + q, vira: 1 }, J.mundo.atual); f.a.alfa = 0; rel.anima(.4, k => { f.a.alfa = k; }); if (q === 'falso') f.a.sombraF = 0; f.vai(x, y, 2.4); } await rel.espera(1.6); if (!r.on) return;
  await M.cena(async c => {
    const p = c.ponto(920, 408); c.foco(p.x, p.y - .5, 1.15); for (const k in F) F[k].a.vira = 1;
    await c.fala([['g_marlene', '', 'Capitão! Chegaram três pessoas de uma vez, e uma delas me deu um arrepio.'], ['g_raquel', '', 'Cuidado! As sombras copiam a cara e a voz da gente. Mas só sabem repetir o que já ouviram.'], ['p_benedita', '', 'Eu só trouxe a roupa do corpo. Abram, por favor!'], ['p_falso', '', 'A minha mula fugiu antes de mim!'], ['p_jandira', '', 'Somos duas! Eu e a cabra!'], ['guerreiro', 'serio', 'Uma dessas pessoas é sombra. Eu vou olhar de perto.']]);
  }); if (!r.on) return;
  J.ui.aviso('Quem é a sombra? Chegue perto, escute e escolha.', '#ffe9a8'); let solta, erros = 0, t = 0; const veio = new Promise(ok => { solta = ok; }), T = {}, NOME = { benedita: 'Benedita', jandira: 'Jandira', falso: 'Zeca' };
  for (const k in F) T[k] = M.poePonto({ x: F[k].x, y: F[k].y, raio: 1.05, cor: '#c9a0ff', rotulo: () => 'Barrar ' + NOME[k], usa: () => { if (k === 'falso') return solta(); T[k](); erros++; r.v.hp = Math.max(1, r.v.hp - r.v.st.hp * .15); F[k].a.b?.gesticula('susto'); toca('ui_erro', { forca: .5 }); M.balao(F[k], k === 'jandira' ? 'Sombra, eu? Com uma CABRA?' : 'Eu? Pode pisar no meu pé, que dói!', 3.2); J.ui.aviso('Não era. As sombras aproveitaram e bateram no portão!', '#ffb07a'); } });
  let achou = 0; veio.then(() => { achou = 1; }); while (r.on && !achou) { const ks = Object.keys(F), k = ks[t % 3], n = (t / 3 | 0); if (!J.trava) M.balao(F[k], DIZ[k][n % DIZ[k].length], 2.1); if (++t === 7) { const g = quemE('g_marlene'); if (g) M.balao(g, 'O seu Zeca… Eu já não contei esse homem?', 3.4); } await Promise.race([veio, rel.espera(2.3)]); }
  for (const k in T) T[k](); if (!r.on) return;
  const f = F.falso, z = f.zona, p = z.p(f.x, f.y); M.balao(f, 'A minha mula… a minha… mula…', 1.5); rel.anima(1, k => { f.a.alfa = 1 - k * .6; }); await rel.espera(1.1); if (!r.on) return; J.fx.fumo(f.x, f.y - .4, '#6a4a9a', { n: 8, tam: 1, dur: 1.2 }); f.tira(); J.ui.aviso(erros ? 'Achou! É a sombra!' : 'De primeira! Era a sombra!', '#ffd76a'); if (!erros) J.fx.numero('+20', J.heroi.x, J.heroi.y - J.heroi.a.alto, '#9fe8ff', .9); J.heroi.ganhaXp(erros ? 8 : 20);
  const V = bando('m0', [['sombra', 1, 1, p.x, p.y, { nome: 'Falso Zeca' }]]); s.sombra = 1; for (const q of ['benedita', 'jandira']) (async () => { const g = F[q]; await rel.espera(.3); if (g.fora) return; await g.vai(...PORTAO, 2.6); if (g.fora) return; if (!s.passou.includes(q)) { s.passou.push(q); J.ui.rastro(1); const m = quemE('g_marlene'); if (m) M.balao(m, CONTA[s.passou.length - 1], 1.9); } await apaga(g); })();
  while (r.on && V.some(v => !v.morto)) await rel.espera(.3);
}

// uma sombra grande arranca o nome do capitão: a guarda não sabe mais quem ele é, até ele juntar as letras
const oRoubo = async (M, c) => {
  const p = c.ponto(960, 400); c.foco(p.x, p.y - .6, 1.08); await c.anda('guerreiro', 972, 404, 2.4); const v = await c.entra('sombra', 906, 396, { novo: 1, tam: 1.7, vira: 1 }); toca('sombra'); c.treme(.12);
  await c.fala([['sombra', '', 'Que nome bonito, capitão. Vou levar.'], ['guerreiro', 'susto', 'O meu… o quê?']]);
  toca('raio', { forca: .5 }); J.heroi.a.lampeja('#b080ff', 1, .6); J.fx.onda(J.heroi.x, J.heroi.y, '#9a5cff', 2.6, .7); for (let i = 0; i < 5; i++) J.fx.faiscas(J.heroi.x, J.heroi.y - .7, '#ffd76a', 10, 2, { tp: 5 }); J.semNome = '?????'; J.ui.grupo(); await c.espera(.5); c.tira(v); J.fx.fumo(v.x, v.y - .4, '#3a3050', { n: 8, tam: 1.1, dur: 1.2 });
  await c.fala([['g_bento', '', 'Ei, moço! Saia da rua, é perigoso! Quem é o senhor?'], ['guerreiro', 'susto', 'Sou eu! O capitão de vocês!'], ['g_alda', '', 'O nosso capitão se chama… se chama… Gente, como ele se chama?'], ['narra', '', 'A sombra arrancou o nome dele, e as letras caíram pela praça. Quem perde o nome é esquecido por todo mundo.']]);
};
const GRITA = [['g_ivo', 'Moço, volte para casa!'], ['g_lia', 'Esse homem luta bem. Quem é?'], ['g_samuel', 'Eu conheço essa cara…'], ['g_marlene', 'Au… Aure… Está na ponta da língua!']];
const oNome = async (M, r, id) => {
  const h = J.heroi; todos('viva', 1, .2); const g = quemE('g_bento'); if (g) M.balao(g, 'AUREN! Capitão Auren!', 3); J.ui.aviso('O seu nome voltou!', '#ffd76a'); await rel.espera(.7); if (!r.on) return; forma.liga(h, 11);
  const V = bando(id, [['sombra', 3, 1, 880, 430], ['sombra', 3, 1, 880, 360]]); const t = J.t; while (r.on && (V.some(v => !v.morto) || h.forma && J.t - t < 3)) await rel.espera(.3); if (r.on) await rel.espera(.8);
};

// antes da luz cair: a rua percebe, e a guarda chama o capitão
const chamado = async () => { const diz = async (t, id, x, g) => { await rel.espera(t); const f = J.S.miss.m0?.e === 0 && quemE(id); if (f) { if (g) f.a.b?.gesticula(g); J.missoes.balao(f, x, 2.8); } }; for (const f of [diz(1.6, 'p_vicente', 'A luz da torre está piscando!', 'medo'), diz(4.2, 'p_filo', 'O que está acontecendo com a Aurora?', 'medo'), diz(6.4, 'g_alda', 'Capitão! Aqui, no portão!', 'aceno'), diz(13, 'g_alda', 'Capitão! Depressa!', 'aceno')]) f.catch(() => {}); };

const aQueda = async (M, c) => {
  const p = c.ponto(1010, 372); c.foco(p.x, p.y - .5, .98);
  await c.fala([['g_alda', '', 'Capitão! A luz da torre está rachando!']]);
  toca('cristal', { tom: .5 }); c.treme(.16); todos('susto'); for (const f of J.figuras) if (!f.casa) f.a.b?.gesticula('medo');
  const pr = c.ponto(800, 440); c.foco(pr.x, pr.y, .92); await c.espera(.35); paraCasa(); for (const [x, y] of [[720, 330], [900, 560], [640, 420], [860, 340], [780, 590]]) { const m = c.ponto(x, y); J.fx.coluna(m.x, m.y, '#d8f4ff', 1.1, 1.3); toca('raio', { forca: .45 }); await c.espera(.22); }
  await c.espera(1.1); for (const [x, y] of [[880, 430], [866, 356], [900, 520]]) { const m = c.ponto(x, y); J.fx.fumo(m.x, m.y - .3, '#3a3050', { n: 7, tam: 1, dur: 1.6 }); } toca('sombra', { forca: .5 }); await c.espera(.7); c.foco(p.x, p.y - .5, .98);
  await c.fala([['g_ivo', '', 'Ela se partiu! Cinco pedaços, e cada um caiu para um lado!'], ['g_raquel', '', 'E, sem a luz, as sombras da praça estão se levantando!'], ['guerreiro', 'serio', 'O povo correu para dentro. Quantas pessoas ficaram na rua?'], ['g_raquel', '', 'Onze, capitão. As sombras cortaram o caminho de casa.'], ['guerreiro', 'grito', 'Então elas saem por aqui! O portão só fecha depois que as onze passarem!']]);
  todos('viva', .8, .2); await c.fala([['g_bento', '', 'Sim, capitão!']]);
};

const aOrdem = async (M, c) => {
  const p = c.ponto(1026, 368); c.foco(p.x, p.y - .5, 1.04); await c.anda('guerreiro', 1062, 362, 2.4);
  await c.fala([['g_marlene', '', 'Dez passaram, capitão. Falta uma menina. Ela voltou para buscar um desenho.'], ['guerreiro', 'susto', 'Voltou para onde?']]);
  const n = await c.entra('nina', 1018, 392, { novo: 1, de: [860, 580], vel: 3.1 }); c.olha('guerreiro', n);
  await c.fala([['nina', '', 'Achei! Molhou um pouco, mas dá para ver que é um cavalo.'], ['guerreiro', 'sorriso', 'Dá, sim. Agora corre, moça.']]);
  await c.anda(n, ...PORTAO, 2.8); await rel.anima(.3, k => { n.a.alfa = 1 - k; n.a.sombraF = 1 - k; });
  await c.fala([['guerreiro', 'serio', 'Onze. Fechem o portão. A gente segura aqui até clarear.'], ['g_bento', '', 'A gente segura, capitão. O senhor vai com eles.'], ['guerreiro', 'bravo', 'Eu não deixo a minha guarda.'], ['g_alda', '', 'São onze pessoas no escuro, e nenhuma conhece a estrada. O senhor conhece.'], ['guerreiro', 'susto', '…'], ['g_samuel', '', 'Enquanto a gente segurar este portão, nenhuma sombra vai atrás deles. Vá, capitão.']]);
  todos('sim', 1, .25); await c.fala([['g_bento', '', 'Amanhã o senhor volta e faz a chamada. A gente responde.']]);
  await c.anda('guerreiro', ...PORTAO, 1.5); toca('terremoto', { forca: .5 }); toca('bloqueio'); c.treme(.12); J.fx.fumo(c.ponto(...PORTAO).x, c.ponto(...PORTAO).y, '#6a6070', { n: 8, tam: 1, dur: 1 }); await rel.anima(.6, k => { J.heroi.a.alfa = 1 - k; J.heroi.a.sombraF = 1 - k; }); await c.espera(.5);
  await c.fala([['narra', '', 'O portão desceu devagar, com os dez guardas do lado de dentro.'], ['narra', '', 'Auren andou a noite inteira com onze pessoas atrás dele. Andou até cair de cansaço.']]);
  await J.ui.cortina(true); J.heroi.a.alfa = 1; J.heroi.a.sombraF = 1;
};

const oDegrau = async (M, c) => {
  const p = c.ponto(1046, 344); c.foco(p.x, p.y - .5, 1.06); await Promise.all([c.anda('guerreiro', 1044, 338, 2.2), c.anda('barbara', 1006, 364, 2.2), c.anda('elfo', 1078, 372, 2.2)]); c.olha('barbara', 'guerreiro'); c.olha('elfo', 'guerreiro');
  await c.fala([['barbara', 'serio', 'O Rolf finalmente dormiu. O Olavo ficou do lado, repetindo o nome dele, para ninguém esquecer.'], ['guerreiro', 'serio', 'Já vou dormir também. Só quero sentar aqui um pouco.'], ['elfo', 'calmo', 'Num degrau? O senhor tem cama, capitão.'], ['guerreiro', 'serio', 'Este degrau eu conheço desde menino.']]);
  await outroraNoCais(M, c, 1040, 352, async () => {
    const z = J.mundo.atual, m = await c.entra('aurenj', 1052, 340, { novo: 1, quieto: 1, arte: 'aurenjs', tam: .56, vira: -1 }), v = await c.entra('martim', 940, 412, { novo: 1, quieto: 1, vira: 1 }); let luz = z.acende(1000, 366, 0, 150, .8, [1.2, .85, .45]);
    await J.ui.cortina(false); await c.espera(.4); await c.fala([['narra', '', 'O mesmo degrau, trinta anos atrás. A feira acabou, e um menino se perdeu da mãe.']]); await c.anda(v, 1010, 354, 1.3);
    await c.fala([['martim', '', 'O portão está fechado, rapaz. Só abre quando clarear.'], ['aurenj', '', 'Eu não quero sair. Eu quero que o escuro vá embora.'], ['martim', '', 'Ah. Esse eu conheço. Não adianta empurrar.'], ['aurenj', '', 'Mas você tem uma espada.'], ['martim', '', 'Já bati muito no escuro com ela. Ele nem reparou.'], ['aurenj', '', 'Então para que serve?'], ['martim', '', 'Para eu ter o que segurar enquanto fico. Chega para lá.']]);
    luz(); luz = z.acende(1020, 352, 0, 190, 1, [1.25, .9, .48]); c.tira(v); const s = await c.entra('martims', 1014, 352, { novo: 1, quieto: 1, tam: .74, vira: 1 }); toca('memoria', { forca: .6 }); await c.espera(1);
    await c.fala([['martim', '', 'A gente não luta contra o escuro, menino. A gente fica até clarear.'], ['aurenj', '', 'Você fica?'], ['martim', '', 'É o meu serviço.'], ['narra', '', 'Ele ficou. Contou as pedras da muralha duas vezes e errou nas duas. Quando clareou, a mãe do menino vinha correndo pela rua.']]); luz(); c.tira(s); c.tira(m);
  });
  c.foco(p.x, p.y - .5, 1.06);
  await c.fala([['elfo', 'sorriso', 'E foi assim que você virou guarda.'], ['guerreiro', 'sorriso', 'Quando ele se aposentou, me deu a espada. “Agora fica você”, ele disse.'], ['barbara', 'sorriso', 'Gostei do velho. Como ele se chama?'], ['guerreiro', 'susto', '…'], ['guerreiro', 'serio', 'Eu sei o nome dele. Eu sabia. Ontem eu sabia.'], ['elfo', 'serio', 'Os Raspadores. Rasparam o nome dele também.'], ['guerreiro', 'bravo', 'Vinte anos com a espada dele na mão, e eu não sei mais dizer de quem ela era.'], ['barbara', 'furia', 'Então a gente pega de volta. O nome dele e o do Rolf.'],
    { t: 'O que Auren responde?', op: [['“Vou devolver todos os nomes. Um por um.”', () => [['guerreiro', 'bravo', 'O dele, o do Rolf e o de todo mundo que perdeu o nome. Um por um.'], ['elfo', 'calmo', 'É uma lista comprida.'], ['guerreiro', 'serio', 'Eu anoto.']]], ['“E se a gente não conseguir?”', () => [['guerreiro', 'serio', 'E se a gente não conseguir?'], ['barbara', 'serio', 'Aí a gente fica junto até clarear. Você acabou de contar isso, cabeça de porta.'], ['guerreiro', 'sorriso', '…Fica mesmo.']]]] }]);
};

const aMesa = async (M, c) => {
  const p = c.ponto(400, 706); c.foco(p.x, p.y - .5, 1.02); await c.fala([['guerreiro', 'serio', 'Foi nesta mesa. Na véspera da queda, a minha guarda jantou aqui.']]);
  await outroraNoCais(M, c, 400, 706, async () => {
    const z = J.mundo.atual, L = [[322, 724], [346, 742], [384, 750], [424, 748], [462, 736], [480, 716], [470, 692], [300, 704], [446, 676], [506, 700]], F = []; for (let i = 0; i < 10; i++) F.push(await c.entra('g_' + ROSTO[i], ...L[i], { novo: 1, quieto: 1, pose: ROSTO[i], vira: L[i][0] < 400 ? 1 : -1 })); const a = await c.entra('eu', 430, 716, { novo: 1, quieto: 1, arte: 'guerreiro', vira: -1 }), luz = z.acende(396, 716, 0, 210, 1, [1.25, .9, .48]);
    await J.ui.cortina(false); await c.espera(.5);
    await c.fala([['narra', '', 'Dez pessoas em volta de uma panela que dava para seis.'], ['g_marlene', '', 'Quem comeu o meu pão?'], ['g_caio', '', 'Ninguém comeu o feu pão! (Ele está de boca cheia.)'], ['g_lia', '', 'Capitão, este capacete é de adulto.'], ['guerreiro', 'sorriso', 'Você é adulta, Lia.'], ['g_lia', '', 'Eu sou. A cabeça ainda não.'], ['g_samuel', '', 'Minha mãe mandou perguntar se a gente come direito aqui.'], ['g_marlene', '', 'Diga que sim e esconda esse prato.'], ['g_bento', '', 'Senta, capitão. O senhor janta em pé, igual cavalo.'], ['guerreiro', 'sorriso', 'Amanhã eu sento.']]);
    luz(); for (const f of [...F, a]) c.tira(f);
  });
  c.foco(p.x, p.y - .5, 1.02); await c.fala([['guerreiro', 'serio', 'Eu disse “amanhã”. E não teve amanhã.'], ['barbara', 'serio', 'Teve. É hoje. Senta.'], ['elfo', 'calmo', 'O que eles costumavam pedir?'], ['guerreiro', 'serio', 'Sopa. E o pão da Marlene.'], ['narra', '', 'Auren jantou sentado. Comeu devagar, como quem espera mais dez pessoas.']]);
};

export const M0 = { id: 'm0', antes: 'm1', nome: 'A noite da queda', tipo: 'principal', auto: 1, quieta: 1, nv: 1, resumo: 'A luz da Aurora se partiu e as sombras tomaram a praça. Quem ficou na rua só tem uma saída: o portão.', feito: 'A Aurora se partiu. Dez guardas seguraram o portão para onze pessoas fugirem, e Auren as guiou no escuro.',
  velho: S => { if (S.feitas.includes('m0') && !S.feitas.includes('m1') && !S.miss.m1) { S.lugar = 'vale'; S.pos = null; } },      // fechou o jogo no meio da estrada
  etapas: [
    { t: 'ir', ...base, get figs() { return [...gente(), ...vizinhos()]; }, ini: chamado, x: 1030, y: 380, r: 1.5, txt: 'Corra até os seus guardas, no portão' },
    { t: 'cena', ...base, get figs() { return [...gente(), ...vizinhos()]; }, txt: 'O portão de Valdoro', fn: aQueda },
    { t: 'defende', ...base, get figs() { return gente(); }, musica: 'batalha', ja: 1, alvo: { arte: 'bau', invis: 1, x: 1030, y: 360, nome: 'O portão', hp: 4 }, x: 960, y: 390, titulo: 'Segurem o portão!', txt: 'Segure o portão até as onze pessoas passarem', placar: s => `${(s.passou || []).length}/11`, perdeu: 'As sombras chegaram ao portão. Respire e tente de novo!',
      antes: (M, i, r) => { const s = J.S.miss.m0; J.ui.dica('luta'); s.passou ??= []; r.voo ??= {}; r.correm = Promise.all(POVO.filter(q => q.o === i && !s.passou.includes(q.q)).map(q => r.voo[q.q] ??= passa(M, q, s))); if (!i && !s.forno) { s.forno = 1; padeiro(M); } },
      vencida: async (M, i, r) => { if (!i && !J.S.miss.m0?.sombra) { await Promise.race([r.correm, rel.espera(28)]); const s = J.S.miss.m0; if (r.on && s) await quemE_a_sombra(M, r, s); if (!r.on) return; } todos('viva'); await Promise.race([r.correm, rel.espera(28)]); const s = J.S.miss.m0; if (s) for (const q of POVO) if (q.o === i && !s.passou.includes(q.q)) s.passou.push(q.q); },
      ondas: [[{ t: 'sombra', n: 2, nv: 1, x: 880, y: 430 }, { t: 'sombra', n: 1, nv: 1, x: 866, y: 356, depois: 4.5 }], [{ t: 'sombra', n: 2, nv: 1, x: 866, y: 356 }, { t: 'sombra', n: 2, nv: 1, x: 890, y: 560, depois: 5 }]] },
    { t: 'letras', ...base, get figs() { return guardas(); }, musica: 'batalha', nome: 'Auren', txt: 'Junte as letras do seu nome', pts: [[840, 356], [744, 556], [890, 540], [660, 410], [930, 460]], bandos: [['sombra', 2, 1, 800, 440], ['sombra', 1, 1, 860, 560]], antes: () => forma.busca(1), comeca: oRoubo, acaba: oNome, pega: (M, n) => { const q = GRITA[n - 1], f = q && quemE(q[0]); if (f) M.balao(f, q[1], 2.6); } },
    { t: 'cena', ...base, get figs() { return guardas(); }, musica: 'triste', txt: 'Falta uma pessoa', fn: aOrdem }],
  fim: () => { const S = J.S; S.hora = J.mundo.hora = .36; S.visitados = S.visitados.filter(q => q !== 'cidade'); J.jogo.descansa(); J.jogo.poeEm('vale', ...J.mundo.zona('vale').l.volta); } };
export const DEGRAU = { id: 'au1', antes: 'm4', nome: 'O degrau', tipo: 'principal', auto: 1, pre: 'c6', nv: 10, resumo: 'Auren não consegue dormir. Ele foi se sentar num degrau do portão, que conhece desde menino.', feito: 'Auren contou por que virou guarda: um velho ficou com ele no escuro até clarear. O nome do velho foi raspado.', etapas: [
  { t: 'cena', z: 'cidade', hora: NOITE, musica: 'triste', muda: { semnome: 0, rolf: 0 }, x: 1040, y: 344, r: 1.4, txt: 'Vá até o degrau do portão', fn: oDegrau }], premio: { xp: 160, ouro: 0 } };
export const MESA = { t: 'cena', z: 'cidade', hora: NOITE, musica: 'triste', muda: { olavo: 0, edran: 0 }, x: 330, y: 716, r: 1.5, txt: 'Sente à mesa de fora da taverna', fn: aMesa };
