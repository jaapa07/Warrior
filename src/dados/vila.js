// A vila que cresce no Vale: obras, comidas, visitas, ataques, conversas da fogueira e os desenhos de Nina.
// Só dados e contas, sem depender das telas: heroi.js e menus.js leem daqui.
import { J } from '../ctx.js';

const O = (ouro, ...coisas) => ({ ouro, coisas });
// x, y: a quina da frente da construção na pintura; px, py: onde a pessoa encosta para usar; campo: fica dentro do trigal, onde ninguém anda
export const OBRAS = {
  cozinha: { nome: 'Cozinha', quem: 'Dona Cota', x: 555, y: 612, px: 512, py: 632, usa: 'Entrar na cozinha', faz: 'Refeições que deixam o grupo mais forte por 10 minutos.', nv: [
    { n: 'Fogo e panela', d: 'Caldo de erva: mais vida para todo o grupo.', c: O(60, ['erva', 2]) },
    { n: 'Cozinha de madeira', d: 'Assado da estrada: mais ataque e magia.', c: O(350, ['carne', 4], ['pele', 3]) },
    { n: 'Cozinha de pedra', d: 'Banquete do Vale: vida, ataque, magia e defesa de uma vez.', c: O(1100, ['minerio', 6], ['essencia', 4]) }] },
  horta: { nome: 'Horta', quem: 'Filó', x: 270, y: 462, px: 330, py: 500, campo: 1, usa: 'Ver a horta', pronta: 'Colher a horta', cada: 480, faz: 'Ervas e poções de tempos em tempos, para colher quando passar por aqui.', nv: [
    { n: 'Terra virada', d: 'Duas ervas por colheita.', c: O(80, ['erva', 3]), da: [['erva', 2]] },
    { n: 'Canteiros', d: 'Quatro ervas e uma poção por colheita.', c: O(320, ['pele', 3], ['presa', 3]), da: [['erva', 4], ['pocao', 1]] },
    { n: 'Horta do arco', d: 'Cinco ervas, duas poções e um elixir por colheita.', c: O(950, ['minerio', 4], ['essencia', 5]), da: [['erva', 5], ['pocao', 2], ['elixir', 1]] }] },
  escola: { nome: 'Escolinha', quem: 'Professor Anísio', x: 545, y: 330, px: 505, py: 352, usa: 'Entrar na escolinha', faz: 'O grupo ganha mais experiência. Os desenhos que Nina manda ficam na parede.', nv: [
    { n: 'Aula na sombra', d: 'Mais 4% de experiência.', c: O(90, ['pele', 2]) },
    { n: 'Escolinha de palha', d: 'Mais 7% de experiência.', c: O(360, ['pele', 4], ['erva', 4]) },
    { n: 'Escola do sino', d: 'Mais 10% de experiência.', c: O(1150, ['minerio', 5], ['essencia', 4]) }] },
  curral: { nome: 'Curral', quem: 'Zeca', x: 290, y: 712, px: 340, py: 560, campo: 1, usa: 'Ver o curral', pronta: 'Descarregar a carroça', cada: 600, faz: 'Zeca traz materiais de viagem, sem você precisar caçar.', nv: [
    { n: 'Cerca de vara', d: 'Pele e carne a cada viagem.', c: O(80, ['presa', 2]), da: [['pele', 2], ['carne', 1]] },
    { n: 'Curral com cocheira', d: 'Também traz minério.', c: O(340, ['presa', 4], ['erva', 3]), da: [['pele', 3], ['carne', 2], ['minerio', 2]] },
    { n: 'Estábulo', d: 'Viagem longa: traz também um núcleo.', c: O(1000, ['minerio', 5], ['essencia', 4]), da: [['pele', 3], ['carne', 3], ['minerio', 3], ['nucleo', 1]] }] },
  torre: { nome: 'Torre de vigia', quem: 'Ilva', x: 652, y: 392, px: 636, py: 412, usa: 'Subir na torre', faz: 'De cima, Ilva enxerga os baús que ainda não foram abertos. E a vila é atacada por menos monstros.', nv: [
    { n: 'Mirante de tronco', d: 'Mostra os baús do Vale.', c: O(100, ['presa', 2], ['pele', 1]) },
    { n: 'Torre de madeira', d: 'Mostra os baús de todas as terras que você já visitou.', c: O(380, ['pele', 4], ['presa', 4]) },
    { n: 'Torre do leão', d: 'Mostra também as lascas da Aurora.', c: O(1200, ['minerio', 6], ['nucleo', 1]) }] },
  forja: { nome: 'Forja', quem: 'Dalva', x: 585, y: 180, px: 500, py: 190, usa: 'Usar a forja', faz: 'Melhora equipamento sem precisar ir até Valdoro.', nv: [
    { n: 'Bigorna no toco', d: 'Mesmo preço da forja de Marta.', c: O(120, ['minerio', 2]) },
    { n: 'Forja coberta', d: 'Melhorias 15% mais baratas.', c: O(400, ['minerio', 5], ['pele', 2]) },
    { n: 'Forja do leão', d: 'Melhorias 30% mais baratas.', c: O(1300, ['minerio', 9], ['nucleo', 1]) }] },
};
export const IDS = Object.keys(OBRAS);
export const nivel = (id, S = J.S) => S?.vila?.n?.[id] || 0;
export const total = (S = J.S) => IDS.reduce((a, i) => a + nivel(i, S), 0);
export const PORTE = [[14, 'Vila do Vale'], [8, 'Aldeia do Vale'], [3, 'Povoado do Vale'], [0, 'Acampamento do Vale']];
// o nome que quem joga escolheu para a vila
export const NOMES = { onze: 'Vila dos Onze', volta: 'Volta', alecrim: 'Alecrim' };
export const batismo = (S = J.S) => NOMES[S?.sinais?.nomevila] || '';
export const porte = (S = J.S) => batismo(S) || PORTE.find(([n]) => total(S) >= n)[1];
// quantos níveis a vila inteira precisa ter antes de uma obra passar para o 2 e para o 3
export const PEDE = [0, 3, 8];
export const DESCONTO = [0, 0, .15, .3], ESTUDO = [0, .04, .07, .1];

export const PRATOS = [
  { id: 'caldo', nv: 1, n: 'Caldo de erva', d: 'Mais 12% de vida por 10 minutos.', c: [['erva', 2]], b: { hpP: .12 }, ic: 'erva' },
  { id: 'assado', nv: 2, n: 'Assado da estrada', d: 'Mais 10% de ataque e magia por 10 minutos.', c: [['carne', 2]], b: { atqP: .1, magP: .1 }, ic: 'carne' },
  { id: 'banquete', nv: 3, n: 'Banquete do Vale', d: 'Mais 12% de vida, ataque, magia e defesa por 10 minutos.', c: [['carne', 2], ['erva', 2]], b: { hpP: .12, atqP: .12, magP: .12, defP: .12 }, ic: 'pocao' },
];
export const jantou = (S = J.S) => S?.vila?.janta && S.vila.janta.ate > S.tempo ? PRATOS.find(p => p.id === S.vila.janta.q) : null;
// o que a vila soma aos heróis
// cada decisão deixa um bônus pequeno para o grupo
const ESCOLHAS = [['casa', 'juvencio', { defP: .04 }], ['casa', 'jurema', { curaP: .1 }], ['preso', 'solto', { ouroP: .08 }], ['preso', 'guarda', { atqP: .03 }]];
export const bonusVila = (S = J.S) => ({ ...jantou(S)?.b, ...(nivel('escola', S) ? { xpP: ESTUDO[nivel('escola', S)] } : {}), ...ESCOLHAS.reduce((a, [k, v, b]) => { if (S?.sinais?.[k] === v) for (const q in b) a[q] = (a[q] || 0) + b[q]; return a; }, {}) });

// ---- quem mora
const f = id => (S, M) => M.feita(id);
export const NPCSV = {
  dalva: { nome: 'Dalva', papel: 'Ferreira da vila', z: 'vale', x: 496, y: 206, arte: 'dalva', tam: 1, cor: '#e06a4a', vira: 1, se: S => nivel('forja', S) > 0 },
  anisio: { nome: 'Professor Anísio', papel: 'Dá aula para quem quiser', z: 'vale', x: 476, y: 372, arte: 'mestre', tam: .97, cor: '#7aa85a', vira: 1, se: S => nivel('escola', S) > 0 },
  moema: { nome: 'Moema', papel: 'Andava sem parar. Parou aqui', z: 'vale', x: 420, y: 196, arte: 'viajante', tam: .98, cor: '#b89a6a', vira: 1, se: S => !!S.sinais.moema },
  juvencio: { nome: 'Juvêncio', papel: 'Faz corda para a vila', z: 'vale', x: 758, y: 560, arte: 'cordeiro', tam: 1, cor: '#d8b070', vira: -1, se: S => !!S.miss.vl_casa || S.sinais.casa === 'juvencio' },
  jurema: { nome: 'Jurema', papel: 'Cuida das ervas da vila', z: 'vale', x: 700, y: 540, arte: 'erveira', tam: 1, cor: '#8fc06a', vira: 1, se: S => !!S.miss.vl_casa || S.sinais.casa === 'jurema' },
  toco: { nome: 'Toco', papel: 'Goblin que se perdeu do bando', z: 'vale', x: 840, y: 650, arte: 'goblin', tam: .74, cor: '#8fd05a', vira: -1, se: S => !!S.miss.vl_preso && S.sinais.preso !== 'guarda' || S.sinais.preso === 'solto' },
  graveto: { nome: 'Graveto', papel: 'Primo de Toco', z: 'vale', x: 790, y: 672, arte: 'goblin', tam: .66, cor: '#8fd05a', vira: 1, se: S => S.sinais.preso === 'solto' },
  elias: { nome: 'Cabo Elias', papel: 'Guarda da vila', z: 'vale', x: 840, y: 650, arte: 'guarda', tam: 1, cor: '#8ab0e0', vira: -1, se: S => S.sinais.preso === 'guarda' },
};

// ---- visitas: três ou quatro pessoas pedem abrigo; alguém pode ter uma sombra dentro
const P1 = [470, 640], P2 = [800, 588], P3 = [690, 706], P4 = [640, 480], P5 = [900, 600];
const gente = (arte, [x, y], vira, o) => ({ arte, x, y, vira, ...o }), mal = (nome, o) => ({ n: 2, get nv() { return Math.max(4, Math.max(...J.S.grupo.map(h => J.S.herois[h].nv)) - 1); }, nome, ...o });
const TURMAS = [
  [gente('viajante', P1, 1, { diz: ['Eu fico só esta noite. Eu sempre fico só esta noite.', 'O fogo aqui é bom. Não falha.'], ok: 'Pode olhar. Dentro de mim só tem cansaço.' }),
    gente('batedora', P2, -1, { jeito: 'costas', mau: mal('Sombra de Yara'), diz: ['Não olha para mim.', 'Está tudo vigiado. Vai dormir.'], salvo: 'Capitão? Eu estava na estrada. Como eu vim parar aqui?' }),
    gente('cordeiro', P3, 1, { diz: ['Corda, corda… Cadê a outra ponta?', 'Este toco daria um bom banco.'], ok: 'Ô, luz boa! Acende de novo que eu perdi um botão.' })],
  [gente('varredor', P2, 1, { pose: 'faz', jeito: 'corrido', mau: mal('Sombra de Tadeu'), diz: ['Tem folha. Tem mais folha. Tem mais folha.', 'Não para. Não para.'], salvo: 'De novo, capitão? Sombra gosta mesmo de vassoura.' }),
    gente('carregador', P4, 1, { diz: ['Vim a pé, com a caixa! Não perguntem por quê!', 'Se eu sentar, eu durmo. Se eu durmo, cai a caixa.'], ok: 'É só suor, capitão! Suor brilha!' }),
    gente('desenhista', P3, -1, { pose: 'faz', diz: ['Desenho de noite é mais fácil. Ninguém vê os erros.'], ok: 'Pronto, agora eu vejo os erros. Obrigada.' })],
  [gente('malhador', P1, 1, { diz: ['Esta tenaz é da mestra Marta. Ela não sabe que veio.', 'Dalva! Quanto cobra uma noite?'], ok: 'Olha à vontade. Só não conta da tenaz.' }),
    gente('copeira', P5, -1, { jeito: 'tras', ate: [800, 588], mau: mal('Sombra de Dirce'), diz: ['Servido. Servido. Servido.', 'Mesa nenhuma quer nada.'], salvo: 'Ai! Eu andei de costas outra vez? Cadê a minha bandeja?' }),
    gente('erveira', P3, 1, { jeito: 'repete', foge: [470, 640], mau: mal('Sombra de Jurema'), diz: ['Que cheiro bom de manhã.'], salvo: 'Eu falava de manhã, e era noite. Que vergonha. Obrigada.' })],
  [gente('batedora', P4, 1, { diz: ['Ouvi três corujas e um sapo. O sapo está mentindo.'], ok: 'Desta vez sou eu mesma. Pode conferir as orelhas.' }),
    gente('cordeiro', P2, -1, { jeito: 'corrido', mau: mal('Sombra de Juvêncio'), diz: ['Puxa. Puxa. Puxa. Puxa.', 'Não solta. Nunca solta.'], salvo: 'As minhas mãos! Quantos metros eu puxei?' }),
    gente('malhador', P3, 1, { jeito: 'costas', mau: mal('Sombra de Rufino'), diz: ['Não tem ninguém aqui.', 'Continua andando.'], salvo: 'Conta o meu nariz. Um só? Então está certo.' }),
    gente('carregador', P1, 1, { diz: ['Esta caixa é para a vila! Só não sei o que tem dentro!'], ok: 'Se for mofo, capitão, veio da caixa!' })],
];
const vez = id => J.S?.sinais['fez_' + id] || 0, turma = () => TURMAS[vez('vl_visita') < 1 ? 0 : 1 + (vez('vl_visita') - 1) % (TURMAS.length - 1)];
const maior = () => Math.max(3, ...(J.S?.grupo || []).map(h => J.S.herois[h]?.nv || 1));
const livre = k => S => (S.sinais[k] || 0) <= S.tempo, daqui = (k, s) => { J.S.sinais[k] = J.S.tempo + s; };
const NOITE = .93, MANHA = .31;
// o bando muda com o nível do grupo; cada nível da torre tira gente da primeira leva
const BANDOS = [[12, ['goblin', 'javali'], 'Bando sem chefe'], [24, ['goblin', 'lobo_c'], 'Matilha faminta'], [99, ['sombra', 'lobo_c'], 'Noite comprida']];
const bandos = () => BANDOS.find(([n]) => maior() < n)[1];
const levas = () => { const nv = maior(), [a, b] = bandos(), t = nivel('torre'); return [
  [{ t: a, n: Math.max(1, 4 - t), nv, x: 300, y: 540 }], [{ t: a, n: 2, nv, x: 380, y: 300 }, { t: b, n: 2, nv, x: 960, y: 600 }], [{ t: b, n: 2, nv, x: 300, y: 540 }, { t: a, n: 1, nv: nv + 1, x: 960, y: 600, elite: 1 }]]; };

export const MISSV = [
  { id: 'vl1', nome: 'Um teto para cada um', tipo: 'lado', de: 'cota', pre: 'v5', nv: 4, resumo: 'O acampamento está cheio e só tem barraca. Dona Cota quer começar por uma cozinha.', feito: 'Auren ergueu a primeira cozinha do Vale. O acampamento começou a virar um lugar para morar.',
    oferta: [['cota', '', 'Capitão, conta as barracas. Três. Agora conta as pessoas.'], ['guerreiro', 'serio', 'Mais do que três.'], ['cota', '', 'Muito mais! E gente que dorme mal acorda brava. E gente brava reclama do MEU guisado.'], ['nhoque', '', 'Nhoque dorme na panela. É boa. Mas é panela.'], ['cota', '', 'Isto aqui não vai ser acampamento para sempre. Me ajuda a levantar uma cozinha. O resto vem atrás do cheiro.']],
    etapas: [
      { t: 'fazer', q: 'obra', id: 'cozinha', z: 'vale', x: 512, y: 632, conta: S => nivel('cozinha', S) ? 1 : 0, txt: 'Construa a cozinha no terreno marcado' },
      { t: 'falar', npc: 'cota', txt: 'Mostre a cozinha a Dona Cota', fala: [['cota', '', 'Olha só. Um fogo no lugar certo. Já parece casa.'], ['ilva', '', 'E, se a gente tem casa, precisa cuidar dela. Eu queria uma torre.'], ['nina', '', 'Eu queria uma escola. Com sino.'], ['cota', '', 'Já marquei os terrenos com corda. Faça no seu tempo, capitão. Ninguém aqui tem pressa.'], ['guerreiro', 'sorriso', 'E quem vai morar?'], ['cota', '', 'Quem chegar. Foi assim com você.']] }],
    fim: () => { daqui('vl_vt', 300); daqui('vl_at', 700); }, premio: { xp: 120, ouro: 60, coisas: [['presa', 3], ['pele', 3], ['erva', 4]] } },
  { id: 'vl_visita', get nome() { return vez('vl_visita') ? 'Mais gente pede abrigo' : 'Alguém pede abrigo'; }, tipo: 'lado', de: 'ilva', repete: 1, segue: 1, pre: (S, M) => M.feita('m4') && M.feita('vl1') && total(S) >= 2 && livre('vl_vt')(S), nv: 6, resumo: 'Tem gente nova perto do fogo esta noite. Confira com a lamparina antes de deixar todo mundo dormir.', feito: 'Todos passaram pela luz. Quem era gente ganhou sopa e cobertor.',
    get oferta() { return vez('vl_visita') ? [['ilva', '', 'Chegou mais gente, capitão. Pedem uma noite perto do fogo.'], ['guerreiro', 'serio', 'Alguém estranho?'], ['ilva', '', 'Todos. Mas estranho não é crime. Leva a lamparina.']] : [['ilva', '', 'Três pessoas chegaram pela estrada. Querem passar a noite.'], ['guerreiro', 'sorriso', 'Lugar tem.'], ['ilva', '', 'Tem. Só que uma delas não piscou desde que chegou.'], ['guerreiro', 'serio', 'Então eu levo a lamparina junto com o cobertor.']]; },
    etapas: [
      { t: 'possuidos', z: 'vale', hora: NOITE, musica: 'triste', get gente() { return turma(); }, txt: 'Chegue a lamparina perto de cada visitante' },
      { t: 'falar', npc: 'ilva', hora: MANHA, txt: 'Conte a Ilva como foi a noite', get fala() { return vez('vl_visita') ? [['ilva', '', 'Dormi com um olho aberto. Os dois ficaram cansados.'], ['guerreiro', 'sorriso', 'Todo mundo acordou sendo quem é.'], ['ilva', '', 'É só isso que eu peço de uma manhã.']]
        : [['ilva', '', 'A moça da mochila não foi embora. Está lá, olhando para as casas.'], ['guerreiro', 'serio', 'Qual é o nome dela?'], ['ilva', '', 'Moema. Disse que anda há dois anos, porque ninguém pediu para ela ficar.'], ['guerreiro', 'sorriso', 'Alguém pediu agora?'], ['ilva', '', 'A Cota. Aos gritos. Com um prato na mão.']]; } }],
    fim: () => { if (!J.S.sinais.moema) { J.S.sinais.moema = 1; } daqui('vl_vt', 1500); }, premio: { nivel: .16, ouro: 60, coisas: [['essencia', 2], ['pele', 2]] } },
  { id: 'vl_ataque', get nome() { return BANDOS.find(([n]) => maior() < n)[2]; }, tipo: 'lado', de: 'ilva', repete: 1, segue: 1, pre: (S, M) => M.feita('vl1') && M.feita('m3') && total(S) >= 3 && livre('vl_at')(S) && !S.miss.vl_visita, nv: 5, resumo: 'Ilva viu um bando vindo para a vila. Segure os monstros longe do fogo até amanhecer.', feito: 'A vila passou a noite inteira. Nenhuma telha saiu do lugar.',
    get oferta() { return [['ilva', '', nivel('torre') ? 'Da torre eu vi olhos no trigo. Muitos. Ainda estão longe, dá tempo de preparar.' : 'Ouvi passos no trigo. Se eu tivesse uma torre, teria visto antes.'], ['guerreiro', 'serio', 'Quantos?'], ['ilva', '', 'O bastante para eu ter vindo falar com você.']]; },
    etapas: [
      { t: 'defende', z: 'vale', hora: NOITE, musica: 'elite', get ondas() { return levas(); }, com: [{ id: 'ilva', modo: 'fica', x: 610, y: 640 }], alvo: { arte: 'barricada', invis: 1, objeto: 1, x: 712, y: 640, nome: 'A vila', hp: 3 }, txt: 'Defenda a vila', titulo: 'Defenda a vila', rotulo: 'Tocar o alarme', perdeu: 'Eles chegaram ao fogo, mas ninguém se feriu. O grupo respira e tenta de novo.' },
      { t: 'falar', npc: 'ilva', hora: MANHA, txt: 'Fale com Ilva', get fala() { return [['ilva', '', 'Contei telha por telha. Estão todas lá.'], ['guerreiro', 'sorriso', 'E as pessoas?'], ['ilva', '', ['Também. Comecei pelas pessoas. As telhas foram por hábito.', 'Todas. A Cota já está gritando com alguém. Bom sinal.', 'Todas. O Osmar dormiu a briga inteira.'][vez('vl_ataque') % 3]]]; } }],
    fim: () => daqui('vl_at', 1800), premio: { nivel: .22, ouro: 110, coisas: [['presa', 2], ['minerio', 2]] } },
  { id: 'vl_casa', nome: 'A última casa', tipo: 'lado', de: 'cota', segue: 1, pre: (S, M) => M.feita('vl1') && M.feita('m3') && total(S) >= 4, nv: 6, resumo: 'Sobrou uma casa e duas pessoas querem morar nela. Escute as duas antes de decidir.', feito: 'A última casa da vila ganhou dono, e a outra pessoa voltou para o lugar dela sem mágoa.',
    oferta: [['cota', '', 'Capitão, tenho uma casa e duas malas na porta.'], ['guerreiro', 'serio', 'Não cabem os dois?'], ['cota', '', 'Um guarda corda até o teto. A outra guarda planta. Já tentei. Espirraram a noite inteira.'], ['cota', '', 'Eu gosto dos dois, então não posso escolher. Escute cada um e me diga.']],
    etapas: [
      { t: 'falar', npc: 'juvencio', txt: 'Escute Juvêncio', fala: [['juvencio', '', 'Puxo corda desde menino, capitão. Do outro lado nunca tem ninguém.'], ['juvencio', '', 'Aqui precisam de corda para a cerca, a torre, o poço. Pela primeira vez, alguém ia puxar de volta.'], ['guerreiro', 'serio', 'E se não der?'], ['juvencio', '', 'Volto para o pátio. Lá eu já conheço as pedras.']] },
      { t: 'falar', npc: 'jurema', txt: 'Escute Jurema', fala: [['jurema', '', 'Eu colho erva na floresta e vendo na estrada. Quando alguém adoece, eu sempre chego depois.'], ['jurema', '', 'Se eu morar aqui, chego antes. Só isso.'], ['guerreiro', 'serio', 'E se não der?'], ['jurema', '', 'A floresta me aguenta. Ela reclama menos do que gente.']] },
      { t: 'falar', npc: 'cota', txt: 'Conte a Dona Cota quem fica', fala: [['cota', '', 'E então? Quem eu mando desfazer a mala?'], { t: 'Quem fica com a casa?', op: [
        ['Juvêncio. A vila precisa de corda.', () => { J.S.sinais.casa = 'juvencio'; return [['juvencio', '', 'Eu? De verdade? Alguém segura a outra ponta, que eu preciso sentar!'], ['jurema', '', 'Merecido. Deixo um chá para a primeira noite. Casa nova range.'], ['cota', '', 'Pronto. E o senhor não esmagou ninguém. Isso é raro em capitão.']]; }],
        ['Jurema. A vila precisa de cura.', () => { J.S.sinais.casa = 'jurema'; return [['jurema', '', 'Então vou plantar hortelã na porta. Hortelã espanta tristeza e formiga.'], ['juvencio', '', 'Boa escolha. Eu amarro a cerca dela antes de ir. Nó de três voltas.'], ['cota', '', 'Pronto. E o senhor não esmagou ninguém. Isso é raro em capitão.']]; }]] }] }],
    fim: () => J.S.herois && J.grupo.forEach(h => h.recalcula()), premio: { nivel: .15, ouro: 80, coisas: [['erva', 3], ['pele', 2]] } },
  { id: 'vl_preso', nome: 'O goblin da corda', tipo: 'lado', de: 'ilva', segue: 1, pre: (S, M) => M.feita('vl1') && vez('vl_ataque') > 0, nv: 6, resumo: 'Ilva pegou um goblin perto da cozinha. Ele não lutou. Alguém precisa decidir o que fazer com ele.', feito: 'Auren decidiu o destino do goblin. A vila inteira ainda comenta.',
    oferta: [['ilva', '', 'Peguei um goblin ontem, capitão. Estava perto da cozinha.'], ['guerreiro', 'serio', 'Atacou alguém?'], ['ilva', '', 'Atacou um pão. Está amarrado perto da estrada. Não sei o que fazer com ele, e não gosto de não saber.']],
    etapas: [
      { t: 'falar', npc: 'toco', com: ['nhoque'], txt: 'Fale com o goblin amarrado', fala: [['toco', '', 'Toco não ia brigar! O bando correu, Toco tropeçou. Toco sempre tropeça.'], ['nhoque', '', 'Nhoque conhece Toco. Toco chora quando pisa em flor.'], ['toco', '', 'Era uma flor boa.'], ['ilva', '', 'O bando dele queria queimar a vila. Se ele fugir, conta onde a gente dorme.'], { t: 'O que fazer com Toco?', op: [
        ['Soltar. Ele pode ficar, se trabalhar.', () => { J.S.sinais.preso = 'solto'; return [['toco', '', 'Toco fica? Toco carrega lenha! Toco carrega Nhoque!'], ['toco', '', 'Toco tem um primo. Um só. Pequeno. Come pouco. Quase pouco.'], ['ilva', '', 'Vou ficar de olho nos dois.'], ['guerreiro', 'sorriso', 'Eu sei. Por isso eu consigo dormir.']]; }],
        ['Mandar para Valdoro, com um guarda.', () => { J.S.sinais.preso = 'guarda'; return [['toco', '', 'Em Valdoro tem comida?'], ['guerreiro', 'serio', 'Tem. E ninguém vai te bater. Eu escrevo isso na carta.'], ['ilva', '', 'O sargento Rolf manda um guarda no lugar dele. Um que saiba ficar acordado.'], ['nhoque', '', 'Nhoque vai mandar bolo. Com lima dentro. Lima de fruta.']]; }]] }] },
      { t: 'falar', npc: 'ilva', txt: 'Conte a Ilva que está resolvido', get fala() { return J.S.sinais.preso === 'solto' ? [['ilva', '', 'O primo chegou. É menor que uma bota. Já varreu a escada da torre.'], ['guerreiro', 'sorriso', 'Dormiu melhor?'], ['ilva', '', 'Dormi. Não conta para ninguém.']] : [['ilva', '', 'O cabo Elias chegou antes do sol. Trouxe lança, manta e um baralho.'], ['guerreiro', 'sorriso', 'Dormiu melhor?'], ['ilva', '', 'Perdi três partidas. Então, não.']]; } }],
    fim: () => J.grupo.forEach(h => h.recalcula()), premio: { nivel: .15, ouro: 90, coisas: [['carne', 3], ['minerio', 1]] } },
  { id: 'vl_nome', nome: 'Uma placa na estrada', tipo: 'lado', de: 'cota', segue: 1, pre: (S, M) => M.feita('vl1') && total(S) >= 7, nv: 7, resumo: 'Quem viaja pergunta que lugar é este, e ninguém sabe responder. A vila precisa de um nome.', feito: 'A vila tem nome, e o nome está na placa.',
    oferta: [['cota', '', 'Passou um mercador hoje. Perguntou o nome daqui. Sabe o que eu respondi?'], ['guerreiro', 'serio', 'O quê?'], ['cota', '', '“Ali.” Eu respondi “ali”, capitão. Que vergonha. Vá ouvir o povo e me traga um nome.']],
    etapas: [
      { t: 'falar', npc: 'osmar', txt: 'Pergunte a Osmar', fala: [['osmar', '', 'Onze pessoas chegaram ao Vale na primeira noite. Eu pus onze pedras na beira do fogo.'], ['osmar', '', 'Vila dos Onze. As pedras já concordaram.']] },
      { t: 'falar', npc: 'nhoque', txt: 'Pergunte a Nhoque', fala: [['nhoque', '', 'Alecrim! Nhoque pôs alecrim no caldo e a dona Cota não bateu em Nhoque.'], ['nhoque', '', 'Foi o melhor dia. Lugar bom tem nome de dia bom.']] },
      { t: 'falar', npc: 'cota', txt: 'Diga a Dona Cota o nome da vila', fala: [['cota', '', 'Eu também pensei num. “Volta”. É o que eu digo para todo mundo que sai por aquela estrada.'], ['cota', '', 'Mas quem segura o pincel é o senhor.'], { t: 'O que escrever na placa?', op: [
        ['Vila dos Onze', () => { J.S.sinais.nomevila = 'onze'; return [['cota', '', 'Onze. Para ninguém esquecer de quem chegou primeiro, nem de quem ficou no portão.'], ['guerreiro', 'serio', 'Ninguém vai esquecer.']]; }],
        ['Alecrim', () => { J.S.sinais.nomevila = 'alecrim'; return [['cota', '', 'Alecrim! O goblin vai ficar insuportável.'], ['nhoque', '', 'Nhoque já está!']]; }],
        ['Volta', () => { J.S.sinais.nomevila = 'volta'; return [['cota', '', 'Olha só. Agora a estrada inteira vai ouvir o que eu digo.'], ['guerreiro', 'sorriso', 'E vai obedecer.']]; }]] }] }],
    fim: () => J.ui.nomeGrande(batismo(), 'A placa já está na estrada'), premio: { nivel: .15, ouro: 120, coisas: [['essencia', 2]] } },
];

export const CONVV = {
  juvencio: [{ f: [['juvencio', '', 'Ontem puxei a corda e puxaram de volta! Era a mula do Zeca. Conta mesmo assim.']] }, { f: [['juvencio', '', 'Amarrei as barracas todas. Agora o vento passa e pede licença.']] }],
  jurema: [{ f: [['jurema', '', 'Já curei dois resfriados e uma saudade. Saudade leva mais hortelã.']] }, { f: [['jurema', '', 'Aprendi o nome de todo mundo pela tosse.']] }],
  toco: [{ f: [['toco', '', 'Toco ganhou uma cama. Toco dorme do lado, para não gastar.']] }, { f: [['toco', '', 'Toco não tropeçou hoje. Ainda é cedo.']] }],
  graveto: [{ f: [['graveto', '', 'Graveto é forte! Graveto carregou uma colher!']] }, { f: [['graveto', '', 'Aqui ninguém chuta Graveto. Graveto estranhou. Depois gostou.']] }],
  elias: [{ f: [['elias', '', 'Posto calmo, capitão. A coisa mais perigosa daqui é a panela da dona Cota.']] }, { f: [['elias', '', 'O goblin está bem. Trabalha na cozinha do quartel. Já tropeçou no sargento duas vezes.']] }],
  dalva: [{ f: [['dalva', '', 'A Marta me ensinou tudo. Depois disse que eu fazia barulho demais. Numa forja!']] }, { f: [['dalva', '', 'Bigorna boa canta. Esta aqui desafina, mas eu gosto dela.']] }, { se: S => nivel('forja', S) > 1, f: [['dalva', '', 'Agora tem telhado. Chuva em ferro quente é bonito só na primeira vez.']] }, { se: S => nivel('forja', S) > 2, f: [['dalva', '', 'O leão na parede fui eu que fiz. Era para ser um cachorro. Ficou melhor.']] }],
  anisio: [{ f: [['anisio', '', 'Tenho quatro alunos e um goblin. O goblin é o único que faz a lição.']] }, { f: [['anisio', '', 'Ensino a escrever o próprio nome. Hoje em dia, é a matéria mais importante.']] }, { se: f('m4'), f: [['anisio', '', 'Nina manda um desenho por semana, lá de Valdoro. A parede é dela. Eu só ponho os pregos.']] }, { se: S => nivel('escola', S) > 2, f: [['anisio', '', 'O sino toca na hora da aula. E quando venta. Então temos muita aula.']] }],
  moema: [{ f: [['moema', '', 'Ainda deixo a mochila pronta. É costume. Mas ontem usei ela de travesseiro.']] }, { f: [['moema', '', 'Conheço todas as estradas do reino. Nenhuma tinha uma porta com o meu nome.']] }, { se: S => total(S) >= 8, f: [['moema', '', 'Quando cheguei, isto era meia dúzia de barracas. Eu vou contar isso para alguém um dia.']] }],
  lz_filo: [{ se: S => nivel('horta', S) > 0, f: [['lz_filo', '', 'Horta não é trigo, mas eu perdoo. Passe de vez em quando para colher.']] }],
  lz_zeca: [{ se: S => nivel('curral', S) > 0, f: [['lz_zeca', '', 'A mula aprovou a cerca. Ela só aprovou três coisas na vida.']] }],
  cota: [{ se: S => nivel('cozinha', S) > 1, f: [['cota', '', 'Tenho parede, capitão! Bati a panela nela só para ouvir o som.']] }],
  nhoque: [{ se: S => nivel('cozinha', S) > 0, f: [['nhoque', '', 'Nhoque tem cozinha. Nhoque limpou três vezes. Não estava suja nenhuma.']] }],
  ilva: [{ se: S => nivel('torre', S) > 0, f: [['ilva', '', 'Lá de cima, dá para ver a estrada inteira. E a careca do Osmar.']] }],
};

// ---- noites de fogueira: aparecem as que combinam com a história; as já ouvidas vão para o fim da fila
const R = (id, de, t, falas, se) => ({ id, de, t, f: falas, se });
export const RODAS = [
  R('r1', 'cota', 'Dona Cota conta as cabeças', [['cota', '', 'Vinte e dois pratos hoje. Na primeira noite foram onze. Eu contei, para não chorar.'], ['guerreiro', 'serio', 'E chorou?'], ['cota', '', 'Era cebola. Sempre é cebola.']]),
  R('r2', 'nhoque', 'Nhoque quer saber de telhado', [['nhoque', '', 'Telhado serve para quê? O céu cai?'], ['guerreiro', 'sorriso', 'Às vezes cai. Em gotas.'], ['nhoque', '', 'E o telhado segura. Todo dia. Sem ninguém agradecer.'], ['nhoque', '', 'Obrigado, telhado.']]),
  R('r3', 'ilva', 'Ilva não consegue dormir', [['ilva', '', 'Quando eu era menina, meu pai deixava uma vela na janela para eu achar a casa.'], ['guerreiro', 'serio', 'E achava?'], ['ilva', '', 'Sempre. Agora sou eu que olho para cá do alto do morro. E acho.']]),
  R('r4', 'osmar', 'Osmar fala com uma pedra', [['osmar', '', 'Esta aqui estava embaixo da barraca. Está ofendida.'], ['guerreiro', 'sorriso', 'O que ela quer?'], ['osmar', '', 'Uma parede. Toda pedra sonha em ser parede.']]),
  R('r5', 'barbara', 'Brynja acha casa apertada', [['barbara', 'serio', 'Eu nunca morei num lugar com porta. Acampamento, estrada, navio. Porta, não.'], ['guerreiro', 'sorriso', 'E o que acha?'], ['barbara', 'sorriso', 'Bati três vezes hoje. Só para alguém dizer “entra”.']]),
  R('r6', 'elfo', 'Vesper testou as fechaduras', [['elfo', 'sorriso', 'Todas as portas desta vila abrem com um grampo.'], ['guerreiro', 'serio', 'Você trocou as fechaduras?'], ['elfo', 'serio', 'Troquei. Agora abrem com dois. Aqui mora gente de quem eu gosto.']]),
  R('r7', 'orc', 'Morga escuta o chão', [['orc', 'serio', 'Já teve uma vila aqui. Faz muito tempo.'], ['guerreiro', 'susto', 'Você está ouvindo os mortos?'], ['orc', 'sorriso', 'Estou. Eles gostaram da cozinha. Pediram para não mexer no trigo.']]),
  R('r8', 'anao', 'Durgan mediu as paredes', [['anao', 'serio', 'A parede da cozinha está um dedo torta.'], ['guerreiro', 'serio', 'Vai cair?'], ['anao', 'riso', 'Não. Eu escorei. Depois entortei a outra, para combinar.']], (S, M) => nivel('cozinha', S) > 1),
  R('r9', 'gelo', 'Skaldur sente calor', [['gelo', 'serio', 'Trezentos anos num portão. Ninguém nunca me deu um banco.'], ['cota', '', 'Senta aqui, homem. E come.'], ['gelo', 'sorriso', 'Se eu soubesse, tinha empurrado aquele portão para este lado.']]),
  R('r10', 'dalva', 'Dalva e o martelo de Marta', [['dalva', '', 'Este martelo era da Marta. Ela disse que era para jogar fora.'], ['guerreiro', 'serio', 'Está novo.'], ['dalva', '', 'Pois é. Ela embrulhou num pano, com laço. Para jogar fora.']], S => nivel('forja', S) > 0),
  R('r11', 'anisio', 'A lição de casa', [['anisio', '', 'Pedi uma redação: “O que é uma casa?”. Uma aluna escreveu uma palavra só.'], ['guerreiro', 'serio', 'Qual?'], ['anisio', '', '“Volta.” Dei nota dez.']], S => nivel('escola', S) > 0),
  R('r12', 'moema', 'Moema desfez a mochila', [['moema', '', 'Tinha uma pedra no fundo da mochila. Carreguei dois anos sem saber.'], ['guerreiro', 'sorriso', 'E o que fez com ela?'], ['moema', '', 'Dei para o Osmar. Ele disse que ela estava cansada de viajar.']], S => !!S.sinais.moema),
  R('r13', 'nina', 'Nina desenha a vila', [['nina', '', 'Desenhei a vila de quando ela crescer. Tem um castelo, um dragão e uma padaria.'], ['guerreiro', 'sorriso', 'Um dragão?'], ['nina', '', 'Ele mora na padaria. Assa o pão. É lógico.']], (S, M) => !M.feita('m4')),
  R('r14', 'cota', 'O nome no portão', [['cota', '', 'O povo quer pôr o seu nome na vila, capitão.'], ['guerreiro', 'susto', 'O meu, não.'], ['cota', '', 'Foi o que eu disse. Um nome só não segura telhado. Vamos escrever o de todo mundo.']], S => total(S) >= 14 && !batismo(S)),
];
// quem senta em volta do fogo, além do grupo
export const RODA = (S, M) => ['cota', 'ilva', 'nhoque', 'osmar', ...(M.feita('m4') ? [] : ['nina']), ...(nivel('forja', S) ? ['dalva'] : []), ...(nivel('escola', S) ? ['anisio'] : []), ...(S.sinais.moema ? ['moema'] : [])].slice(0, 6);

// ---- desenhos de Nina, a giz de cera: [missão que libera, legenda, desenho]
const T = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`, B = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".75" stroke="${c}" stroke-width="3"/>`;
const boneco = (x, y, c, k = 1) => B(x, y - 34 * k, 9 * k, '#f0c090') + T(`M${x} ${y - 25 * k}v${26 * k}M${x} ${y}l${-8 * k} ${18 * k}M${x} ${y}l${8 * k} ${18 * k}M${x - 13 * k} ${y - 14 * k}h${26 * k}`, c, 6 * k);
const sol = B(170, 26, 13, '#f0b020') + T('M170 4v-6M148 26h-9M154 10l-6-6M154 43l-7 7M186 10l6-6M172 47v8', '#f0b020', 4), chao = T('M4 128q50-9 96 0t96-2', '#5a9a3a', 7);
export const DESENHOS = [
  ['v5', 'O capitão chegando. Eu fiz a espada maior porque sobrou papel.', sol + chao + boneco(70, 104, '#3a6ac0', 1.2) + T('M88 88L128 34', '#8a8a96', 7) + boneco(142, 112, '#e0608a', .7)],
  ['m3', 'Gorbak caindo. Fez PUM.', chao + B(110, 84, 30, '#5aa83a') + T('M92 74l12 8M104 74l-12 8M122 72l12 8M134 72l-12 8M100 102q12-9 26 0', '#2a2a2a', 4) + T('M40 40l16 18M60 28l6 22M170 40l-16 18', '#e04a3a', 5) + boneco(34, 108, '#e0603a', 1)],
  ['m4', 'A minha casa nova. Tem escada DENTRO da casa.', sol + chao + T('M50 126V66h84v60M42 68l50-40 50 40M82 126V96h20v30', '#a0522d', 6) + T('M60 78h14v14H60zM112 78h14v14h-14z', '#3a8ac0', 4)],
  ['f1', 'A floresta que lembra. Todo galho tem um nome.', chao + T('M60 126V70M60 90l-22-20M60 84l24-24M140 126V60M140 86l-20-18M140 78l22-22', '#7a4a20', 7) + B(60, 52, 24, '#3a9a4a') + B(140, 42, 26, '#4aa83a')],
  ['k1', 'O mar. É igual ao rio, mas sem o outro lado.', sol + T('M4 96q16-14 32 0t32 0 32 0 32 0 32 0 32 0M4 116q16-14 32 0t32 0 32 0 32 0 32 0 32 0', '#2a7ac0', 6) + T('M66 84h56l-10 16H76zM94 82V34l28 34H94', '#a0522d', 5)],
  ['r1', 'Um teatro com fantasma. O fantasma bateu palma.', T('M20 126V24h160v102M20 24q20 34 0 70M180 24q-20 34 0 70', '#b03048', 7) + T('M84 116V72q16-24 32 0v44l-8-8-8 8-8-8z', '#7a8ac8', 5) + B(94, 74, 2, '#222') + B(107, 74, 2, '#222')],
  ['l1', 'O dragão estava com dor de dente. Eu acho.', chao + T('M30 110q30-54 80-34l40-30 16 18-28 26q10 34-30 34H52z', '#c0402a', 7) + T('M96 74L84 30l34 34', '#e08a2a', 6) + B(148, 62, 3, '#222') + T('M168 66l18-6M168 72l20 4', '#f0a020', 5)],
  ['g1', 'Neve. Usei o lápis branco. Não aparece, mas tem.', T('M20 126L70 40l30 46 26-34 54 74z', '#7ab0d8', 6) + B(100, 112, 12, '#dfeaf4') + B(100, 92, 8, '#dfeaf4') + T('M107 92h10', '#e0802a', 4)],
  ['z1', 'Todo mundo. Não coube, então virei a folha.', sol + chao + ['#3a6ac0', '#e0603a', '#7a4ac0', '#3aa07a', '#c08a2a', '#4aa0d0'].map((c, i) => boneco(24 + i * 30, 108, c, .85)).join('')],
];
export const desenhos = M => DESENHOS.filter(([m]) => M.feita(m));
