// Por que Auren luta: a noite da queda, o degrau do portão e a mesa da véspera.
import { J, toca } from '../ctx.js';
import { rel } from '../tempo.js';
import { Figurante } from '../aliado.js';
import { outroraNoCais } from './cap4.js';

const NOITE = .95, SEM = { elenor: 0, zaira: 0, marta: 0, olavo: 0, rolf: 0 };
export const ROSTO = ['bento', 'alda', 'ivo', 'raquel', 'tomas', 'lia', 'caio', 'marlene', 'otto', 'samuel'];
const LINHA = [[992, 326], [978, 348], [976, 372], [986, 396], [1006, 416], [1032, 430], [1060, 436], [1088, 432], [1026, 356], [1050, 384]];
const guardas = () => LINHA.map(([x, y], i) => ({ quem: 'g_' + ROSTO[i], pose: ROSTO[i], x, y, vira: -1 }));
const PORTAO = [1056, 326], base = { z: 'cidade', hora: NOITE, muda: SEM, get figs() { return guardas(); } };

// quem ainda está na rua corre para o portão, um de cada vez
const passa = (M, quem, x, y, t, fala) => rel.espera(t).then(async () => {
  if (!J.S.miss.m0) return; const [arte, o] = quem, z = J.mundo.atual, f = new Figurante(arte, x, y, { ...o, id: 'foge' + arte }, z); f.a.alfa = 0; rel.anima(.4, k => { f.a.alfa = k; }); if (fala) M.balao(f, fala, 2.8);
  await f.vai(...PORTAO, 2.5); if (f.fora) return; toca('passo', { forca: .5 }); await rel.anima(.35, k => { f.a.alfa = 1 - k; f.a.sombraF = 1 - k; }); f.tira();
});
const GENTE1 = [[['cota', { tam: 1.06 }], 780, 330, 1.2, 'A panela vai comigo!'], [['avo', { tam: .9 }], 860, 580, 3.4], [['cacadora', {}], 900, 350, 5.2, 'Tem mais gente atrás de mim!']];
const GENTE2 = [[['padeiro', {}], 860, 580, 1.4, 'Deixei o forno aceso!'], [['pescador', {}], 780, 330, 3.8]];

const aQueda = async (M, c) => {
  const p = c.ponto(1010, 372); c.foco(p.x, p.y - .5, .98);
  await c.fala([['g_alda', '', 'Capitão! A luz da torre rachou no meio!']]);
  toca('cristal', { tom: .5 }); c.treme(.16);
  for (const [x, y] of [[720, 330], [900, 560], [640, 420], [860, 340], [780, 590]]) { const m = c.ponto(x, y); J.fx.coluna(m.x, m.y, '#d8f4ff', 1.1, 1.3); toca('raio', { forca: .45 }); await c.espera(.22); }
  await c.espera(.7);
  await c.fala([['g_ivo', '', 'Caiu. Cinco riscos. E a praça… capitão, a praça está ficando de pé.'], ['guerreiro', 'serio', 'Quem ainda está na rua?'], ['g_raquel', '', 'Onze, pelo barulho.'], ['guerreiro', 'grito', 'Segurem o portão! Ele só desce depois dos onze!'], ['g_bento', '', 'Sim, capitão.']]);
};

const aOrdem = async (M, c) => {
  const p = c.ponto(1026, 368); c.foco(p.x, p.y - .5, 1.04); await c.anda('guerreiro', 1062, 362, 2.4);
  await c.fala([['g_marlene', '', 'Dez passaram. Falta uma menina. Ela voltou para buscar um desenho.'], ['guerreiro', 'susto', 'Voltou para onde?']]);
  const n = await c.entra('nina', 1018, 392, { novo: 1, de: [860, 580], vel: 3.1 }); c.olha('guerreiro', n);
  await c.fala([['nina', '', 'Achei! Molhou. Mas dá para ver que é um cavalo.'], ['guerreiro', 'sorriso', 'Dá, sim. Corre, moça.']]);
  await c.anda(n, ...PORTAO, 2.8); await rel.anima(.3, k => { n.a.alfa = 1 - k; n.a.sombraF = 1 - k; });
  await c.fala([['guerreiro', 'serio', 'Onze. Agora a gente segura até clarear.'], ['g_bento', '', 'A gente segura. O senhor leva essa gente.'], ['guerreiro', 'bravo', 'Eu não deixo a minha guarda.'], ['g_alda', '', 'Lá fora é noite, e ninguém ali conhece a estrada. O senhor conhece. É só por isso, capitão.'], ['guerreiro', 'susto', '…'], ['g_samuel', '', 'A ordem foi sua: segurar o portão. Estamos segurando.'], ['g_bento', '', 'Amanhã o senhor faz a chamada.']]);
  await c.anda('guerreiro', ...PORTAO, 1.5); toca('terremoto', { forca: .5 }); toca('bloqueio'); c.treme(.12); J.fx.fumo(c.ponto(...PORTAO).x, c.ponto(...PORTAO).y, '#6a6070', { n: 8, tam: 1, dur: 1 }); await rel.anima(.6, k => { J.heroi.a.alfa = 1 - k; J.heroi.a.sombraF = 1 - k; }); await c.espera(.5);
  await c.fala([['narra', '', 'Atrás dele o ferro desceu devagar, para não assustar a criança.'], ['narra', '', 'Auren andou a noite inteira com onze pessoas atrás. Andou até cair.']]);
  await J.ui.cortina(true); J.heroi.a.alfa = 1; J.heroi.a.sombraF = 1;
};

const oDegrau = async (M, c) => {
  const p = c.ponto(1046, 344); c.foco(p.x, p.y - .5, 1.06); await Promise.all([c.anda('guerreiro', 1044, 338, 2.2), c.anda('barbara', 1006, 364, 2.2), c.anda('elfo', 1078, 372, 2.2)]); c.olha('barbara', 'guerreiro'); c.olha('elfo', 'guerreiro');
  await c.fala([['barbara', 'serio', 'Rolf dormiu. Olavo ficou lá, falando o nome dele de cinco em cinco minutos.'], ['guerreiro', 'serio', 'Já vou. Só quero sentar aqui um pouco.'], ['elfo', 'calmo', 'Num degrau. Você tem cama, capitão.'], ['guerreiro', 'serio', 'Eu conheço este.']]);
  await outroraNoCais(M, c, 1040, 352, async () => {
    const z = J.mundo.atual, m = await c.entra('aurenj', 1052, 340, { novo: 1, quieto: 1, arte: 'aurenjs', tam: .56, vira: -1 }), v = await c.entra('martim', 940, 412, { novo: 1, quieto: 1, vira: 1 }); let luz = z.acende(1000, 366, 0, 150, .8, [1.2, .85, .45]);
    await J.ui.cortina(false); await c.espera(.4); await c.fala([['narra', '', 'O mesmo degrau, vinte e cinco invernos mais novo. A feira acabou. Um menino ficou.']]); await c.anda(v, 1010, 354, 1.3);
    await c.fala([['martim', '', 'O portão está fechado, rapaz. Só abre quando clarear.'], ['aurenj', '', 'Eu não quero sair. Eu quero que o escuro vá embora.'], ['martim', '', 'Ah. Esse eu conheço. Não adianta empurrar.'], ['aurenj', '', 'Mas você tem uma espada.'], ['martim', '', 'Já bati muito no escuro com ela. Ele nem reparou.'], ['aurenj', '', 'Então para que serve?'], ['martim', '', 'Para eu ter o que segurar enquanto fico. Chega para lá.']]);
    luz(); luz = z.acende(1020, 352, 0, 190, 1, [1.25, .9, .48]); c.tira(v); const s = await c.entra('martims', 1014, 352, { novo: 1, quieto: 1, tam: .74, vira: 1 }); toca('memoria', { forca: .6 }); await c.espera(1);
    await c.fala([['martim', '', 'A gente não luta contra o escuro, menino. A gente fica até clarear.'], ['aurenj', '', 'Você fica?'], ['martim', '', 'É o meu serviço.'], ['narra', '', 'Ele ficou. Contou as pedras da muralha duas vezes e errou nas duas. Quando clareou, a mãe do menino vinha correndo pela rua.']]); luz(); c.tira(s); c.tira(m);
  });
  c.foco(p.x, p.y - .5, 1.06);
  await c.fala([['elfo', 'sorriso', 'E foi assim que você virou guarda.'], ['guerreiro', 'sorriso', 'Quando ele parou, me deu a espada. “Agora fica você.”'], ['barbara', 'sorriso', 'Gostei do velho. Como ele se chama?'], ['guerreiro', 'susto', '…'], ['guerreiro', 'serio', 'Eu sei o nome dele. Eu sabia. Ontem eu sabia.'], ['elfo', 'serio', 'Rasparam.'], ['guerreiro', 'bravo', 'Vinte anos com a espada na mão, e não sei mais dizer de quem ela é.'], ['barbara', 'furia', 'Então a gente pega de volta. O dele e o do Rolf.'],
    { t: 'O que Auren responde?', op: [['“Todos. Um por um.”', () => [['guerreiro', 'bravo', 'O dele, o do Rolf e o de todo mundo. Um por um.'], ['elfo', 'calmo', 'Lista comprida.'], ['guerreiro', 'serio', 'Eu anoto.']]], ['“E se não der para pegar?”', () => [['guerreiro', 'serio', 'E se não der?'], ['barbara', 'serio', 'Aí a gente fica até clarear. Você acabou de contar isso, cabeça de porta.'], ['guerreiro', 'sorriso', '…Fica mesmo.']]]] }]);
};

const aMesa = async (M, c) => {
  const p = c.ponto(400, 706); c.foco(p.x, p.y - .5, 1.02); await c.fala([['guerreiro', 'serio', 'Era esta mesa. Na véspera.']]);
  await outroraNoCais(M, c, 400, 706, async () => {
    const z = J.mundo.atual, L = [[322, 724], [346, 742], [384, 750], [424, 748], [462, 736], [480, 716], [470, 692], [300, 704], [446, 676], [506, 700]], F = []; for (let i = 0; i < 10; i++) F.push(await c.entra('g_' + ROSTO[i], ...L[i], { novo: 1, quieto: 1, pose: ROSTO[i], vira: L[i][0] < 400 ? 1 : -1 })); const a = await c.entra('eu', 430, 716, { novo: 1, quieto: 1, arte: 'guerreiro', vira: -1 }), luz = z.acende(396, 716, 0, 210, 1, [1.25, .9, .48]);
    await J.ui.cortina(false); await c.espera(.5);
    await c.fala([['narra', '', 'Dez pessoas em volta de uma panela que dava para seis.'], ['g_marlene', '', 'Quem comeu o meu pão?'], ['g_caio', '', 'Nimguém comeu o feu pão.'], ['g_lia', '', 'Capitão, este capacete é de adulto.'], ['guerreiro', 'sorriso', 'Você é adulta, Lia.'], ['g_lia', '', 'Eu sou. A cabeça ainda não.'], ['g_samuel', '', 'Minha mãe mandou perguntar se a gente come direito aqui.'], ['g_marlene', '', 'Diga que sim e esconda esse prato.'], ['g_bento', '', 'Senta, capitão. O senhor janta em pé, igual cavalo.'], ['guerreiro', 'sorriso', 'Amanhã eu sento.']]);
    luz(); for (const f of [...F, a]) c.tira(f);
  });
  c.foco(p.x, p.y - .5, 1.02); await c.fala([['guerreiro', 'serio', 'Não teve amanhã.'], ['barbara', 'serio', 'Teve. É hoje. Senta.'], ['elfo', 'calmo', 'O que eles pediam?'], ['guerreiro', 'serio', 'Sopa. E o pão da Marlene.'], ['narra', '', 'Auren jantou sentado. Demorou o tempo de dez pessoas.']]);
};

export const M0 = { id: 'm0', antes: 'm1', nome: 'A noite da queda', tipo: 'principal', auto: 1, oculta: 1, nv: 1, resumo: 'A Aurora se partiu. Ainda há gente na rua, e o portão não pode cair.',
  velho: S => { if (S.feitas.includes('m0') && !S.feitas.includes('m1') && !S.miss.m1) { S.lugar = 'vale'; S.pos = null; } },      // fechou o jogo no meio da estrada
  etapas: [
    { t: 'ir', ...base, get figs() { return guardas(); }, x: 1030, y: 380, r: 1.5, txt: 'Corra até os seus guardas, no portão' },
    { t: 'cena', ...base, get figs() { return guardas(); }, txt: 'O portão de Valdoro', fn: aQueda },
    { t: 'defende', ...base, get figs() { return guardas(); }, musica: 'batalha', ja: 1, alvo: { arte: 'bau', invis: 1, x: 1030, y: 360, nome: 'O portão', hp: 4 }, x: 960, y: 390, titulo: 'Segurem', txt: 'Segure o portão até todos passarem', perdeu: 'A linha dobrou, mas não abriu. De novo!',
      antes: (M, i) => { const v = J.figuras.find(q => q.id === (i ? 'g_otto' : 'g_tomas')); if (v) rel.espera(.4).then(() => M.balao(v, i ? 'Mais gente! Abre passagem!' : 'Tem gente vindo! Deixa passar!', 2.4)); for (const q of i ? GENTE2 : GENTE1) passa(M, ...q); },
      ondas: [[{ t: 'sombra', n: 2, nv: 1, x: 880, y: 430 }], [{ t: 'sombra', n: 2, nv: 1, x: 860, y: 350 }, { t: 'sombra', n: 1, nv: 1, x: 880, y: 560, depois: 5 }]] },
    { t: 'cena', ...base, get figs() { return guardas(); }, musica: 'triste', txt: 'Falta uma pessoa', fn: aOrdem }],
  fim: () => { const S = J.S; S.hora = J.mundo.hora = .36; S.visitados = S.visitados.filter(q => q !== 'cidade'); J.jogo.descansa(); J.jogo.poeEm('vale', ...J.mundo.zona('vale').l.volta); } };
export const DEGRAU = { id: 'au1', antes: 'm4', nome: 'O degrau', tipo: 'principal', auto: 1, pre: 'c6', nv: 10, resumo: 'Auren não consegue dormir. Tem um degrau no portão que ele conhece desde menino.', etapas: [
  { t: 'cena', z: 'cidade', hora: NOITE, musica: 'triste', muda: { semnome: 0, rolf: 0 }, x: 1040, y: 344, r: 1.4, txt: 'Vá até o degrau do portão', fn: oDegrau }], premio: { xp: 160, ouro: 0 } };
export const MESA = { t: 'cena', z: 'cidade', hora: NOITE, musica: 'triste', muda: { olavo: 0, edran: 0 }, x: 330, y: 716, r: 1.5, txt: 'Sente à mesa de fora da taverna', fn: aMesa };
