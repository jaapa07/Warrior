// Conversas de estrada. q: quem precisa estar andando junto; z: lugar; se: condição; p: prioridade
import { f, nao } from './ajudas.js';
const e = (...L) => (S, M) => L.every(t => t(S, M)), hora = (a, b) => S => { const h = S.hora ?? .4; return a < b ? h > a && h < b : h > a || h < b; }, noite = hora(.84, .22), novo = { p: 2 };

export const PAPOS = [
  // ---- capítulo 1: sozinho e com o povo do acampamento
  { id: 'v_solo1', q: ['guerreiro'], z: 'vale', se: nao('m2'), f: [['guerreiro', 'Dois braços, duas pernas. Ótimo. Veio tudo.']] },
  { id: 'v_solo2', q: ['guerreiro'], z: 'vale', se: e(f('m1'), nao('m3')), f: [['guerreiro', 'O casaco que a Ilva me deu é quente. E cheira a cebola.'], ['guerreiro', 'O irmão dela devia ser boa gente.']] },
  { id: 'v_solo3', q: ['guerreiro'], z: 'vale', se: e(f('v1'), nao('m3')), f: [['guerreiro', 'Se a água disser o meu nome, eu não respondo.'], ['guerreiro', '…Ela não disse. Agora fiquei ofendido.']] },
  { id: 'v_solo4', q: ['guerreiro'], z: 'vale', se: e(f('v2'), nao('m3')), f: [['guerreiro', 'Fiquei amigo de um goblin que usa panela na cabeça.'], ['guerreiro', 'A minha guarda não ia acreditar.']] },
  { id: 'v_solo5', q: ['guerreiro'], z: 'vale', se: e(f('m1'), nao('m3')), f: [['guerreiro', 'Dez guardas ficaram segurando aquele portão.'], ['guerreiro', 'Eu prometi voltar. Eu vou voltar.']], ...novo },
  { id: 'v_osmar1', q: ['osmar'], z: 'vale', f: [['osmar', 'Aquela pedra ali mudou de lugar.'], ['guerreiro', 'Quando?'], ['osmar', 'Em sessenta anos, uns dois dedos. Está com pressa.']], ...novo },
  { id: 'v_ilva1', q: ['ilva'], z: 'vale', f: [['ilva', 'Você faz barulho até parado, capitão.'], ['guerreiro', 'É a armadura.'], ['ilva', 'É o suspiro.']], ...novo },
  { id: 'v_ilva2', q: ['ilva'], z: 'vale', se: f('v3'), f: [['ilva', 'Flecha custa caro. Depois da briga, eu cato todas do chão.'], ['guerreiro', 'E acha todas?'], ['ilva', 'Menos as que acertam. Essas saem correndo.']], ...novo },
  { id: 'v_nina1', q: ['nina'], z: 'vale', f: [['nina', 'Quando a luz encosta numa sombra, dói nela?'], ['guerreiro', 'Eu não sei.'], ['nina', 'Então acende devagar.']], ...novo },
  { id: 'v_nhoque1', q: ['nhoque'], z: 'vale', f: [['nhoque', 'Homem de lata, o que é aposentadoria?'], ['guerreiro', 'É quando a pessoa para de trabalhar e continua comendo.'], ['nhoque', '…Isso existe?!']], ...novo },
  { id: 'v_nhoque2', q: ['nhoque'], z: 'vale', se: f('v4'), f: [['nhoque', 'Nhoque bateu num goblin. Nhoque É um goblin.'], ['guerreiro', 'Está arrependido?'], ['nhoque', 'Não. Ele cuspia na panela.']], ...novo },
  { id: 'gr_nhoque1', q: ['nhoque'], z: 'gruta', f: [['nhoque', 'Ali Nhoque dormia. Ali Nhoque chorava. Ali Nhoque ralava queijo.'], ['guerreiro', 'É a mesma pedra.'], ['nhoque', 'Era uma casa pequena.']], ...novo },
  { id: 'gr_nhoque2', q: ['nhoque'], z: 'gruta', f: [['nhoque', 'Goblin grande come primeiro. Goblin pequeno come depois. Nhoque comia quando dava.'], ['guerreiro', 'E o cozinheiro não provava?'], ['nhoque', 'Provar é obrigação. Nhoque provava MUITO.']], ...novo },
  { id: 'gr_nhoque3', q: ['nhoque'], z: 'gruta', f: [['nhoque', 'Se Nhoque morrer, o avental de Nhoque fica para a menina Nina.'], ['guerreiro', 'Ninguém vai morrer.'], ['nhoque', 'Então Nhoque empresta. Só empresta.']], ...novo },
  { id: 'v_cota1', q: ['cota'], z: 'vale', f: [['cota', 'Já comeu hoje, capitão?'], ['guerreiro', 'Já. Comi pão.'], ['cota', 'Pão não é comida. Pão é o que segura a comida.']], ...novo },

  // ---- Auren e Brynja
  { id: 'gb1', q: ['guerreiro', 'barbara'], f: [['barbara', 'Oito pratas.'], ['guerreiro', 'Eu sei.'], ['barbara', 'Não estou cobrando. Só gosto de dizer.']] },
  { id: 'gb2', q: ['guerreiro', 'barbara'], f: [['barbara', 'Você sempre anda na frente?'], ['guerreiro', 'Alguém tem que levar a primeira flecha.'], ['barbara', 'Eu ia dizer que você é lento, mas agora ficou feio.']] },
  { id: 'gb3', q: ['guerreiro', 'barbara'], f: [['guerreiro', 'Quantos trabalhos você já teve?'], ['barbara', 'Contando só os que me pagaram? Dois.']] },
  { id: 'gb4', q: ['guerreiro', 'barbara'], se: f('m4'), f: [['barbara', 'Capitão de quê, se agora somos só três?'], ['guerreiro', 'De três.'], ['barbara', '…Resposta melhor do que eu esperava.']] },
  { id: 'gb5', q: ['guerreiro', 'barbara'], se: noite, f: [['barbara', 'De onde eu venho, a noite dura dois meses.'], ['guerreiro', 'E o que vocês fazem?'], ['barbara', 'Bebemos até ela ficar com vergonha e ir embora.']] },
  { id: 'gb6', q: ['guerreiro', 'barbara'], z: 'gelo', f: [['barbara', 'Isto é o frio de casa. Está vendo? Ele morde, mas lambe depois.'], ['guerreiro', 'Eu só senti a mordida.']], ...novo },
  { id: 'gb7', q: ['guerreiro', 'barbara'], z: 'vale', se: f('m4'), f: [['barbara', 'Aqui cheira a pão.'], ['guerreiro', 'É a Dona Cota.'], ['barbara', 'Se eu sumir hoje à noite, procure perto do forno.']] },
  // para quem se perdeu na história: o que estamos fazendo
  { id: 'gb8', q: ['guerreiro', 'barbara'], se: e(f('c7'), nao('x0')), f: [['barbara', 'Explica de novo. O que a gente procura?'], ['guerreiro', 'Os pedaços da Aurora. Caiu um em cada terra.'], ['barbara', 'E depois?'], ['guerreiro', 'Depois a gente acende a luz outra vez.']], ...novo },
  { id: 'gb9', q: ['guerreiro', 'elfo'], se: e(f('c7'), nao('rl2')), f: [['elfo', 'Alguém está apagando o nome de quem acendeu a Aurora.'], ['guerreiro', 'Então a gente tem que achar esse nome primeiro.'], ['elfo', 'Uma letra por terra, capitão. Eu estou contando.']], ...novo },
  // ---- Auren e Vesper
  { id: 'ge1', q: ['guerreiro', 'elfo'], f: [['elfo', 'A sua bolsa está aberta, capitão.'], ['guerreiro', 'Obrigado.'], ['elfo', 'De nada. Fui eu.']] },
  { id: 'ge2', q: ['guerreiro', 'elfo'], f: [['guerreiro', 'Você ainda está preso, oficialmente.'], ['elfo', 'E o senhor me leva para passear. Que cadeia boa.']] },
  { id: 'ge3', q: ['guerreiro', 'elfo'], f: [['elfo', 'O senhor nunca roubou nada?'], ['guerreiro', 'Uma maçã. Eu tinha seis anos.'], ['elfo', 'E?'], ['guerreiro', 'Devolvi.'], ['elfo', 'Depois de comer?'], ['guerreiro', '…']] },
  { id: 'ge4', q: ['guerreiro', 'elfo'], z: 'cidade', f: [['elfo', 'Conheço esta rua por cima.'], ['guerreiro', 'Por cima?'], ['elfo', 'As telhas são melhores que o calçamento.']], ...novo },
  { id: 'ge5', q: ['guerreiro', 'elfo'], se: noite, f: [['guerreiro', 'Você enxerga no escuro?'], ['elfo', 'Não. Eu só não conto para o escuro.']] },
  // ---- Brynja e Vesper
  { id: 'be1', q: ['barbara', 'elfo'], f: [['barbara', 'Você luta pelas costas.'], ['elfo', 'É onde as pessoas deixam menos armadura.']] },
  { id: 'be2', q: ['barbara', 'elfo'], f: [['elfo', 'Dois machados. Medo de esquecer um?'], ['barbara', 'Medo de alguém pedir emprestado.']] },
  { id: 'be3', q: ['barbara', 'elfo'], f: [['barbara', 'Quanto você ganhava por mês?'], ['elfo', 'Depende da janela.']] },
  { id: 'be4', q: ['barbara', 'elfo'], z: 'costa', f: [['barbara', 'Sabe nadar, ladrão?'], ['elfo', 'Sei não cair na água.']], ...novo },
  // ---- com Morga
  { id: 'go1', q: ['guerreiro', 'orc'], f: [['orc', 'Tem um morto antigo andando do seu lado, capitão.'], ['guerreiro', 'O que ele quer?'], ['orc', 'Diz que você amarra a bota errado.']] },
  { id: 'go2', q: ['guerreiro', 'orc'], f: [['guerreiro', 'Os espíritos falam o tempo todo?'], ['orc', 'Só quando eu quero dormir.']] },
  { id: 'go3', q: ['guerreiro', 'orc'], z: 'floresta', f: [['orc', 'Pise onde eu piso.'], ['guerreiro', 'É perigoso fora da trilha?'], ['orc', 'Não. É que ali nasceu uma flor.']], ...novo },
  { id: 'bo1', q: ['barbara', 'orc'], f: [['barbara', 'Os seus avós brigavam bem?'], ['orc', 'Estão brigando agora.'], ['barbara', 'Quem está ganhando?'], ['orc', 'A avó.']] },
  { id: 'bo2', q: ['barbara', 'orc'], f: [['orc', 'Você ri alto para espantar o quê?'], ['barbara', '…Mosca.'], ['orc', 'Mosca. Certo.']] },
  { id: 'eo1', q: ['elfo', 'orc'], f: [['elfo', 'Os seus mortos ficam olhando a gente?'], ['orc', 'Ficam.'], ['elfo', 'Até quando eu…'], ['orc', 'Principalmente.']] },
  { id: 'eo2', q: ['elfo', 'orc'], z: 'floresta', f: [['orc', 'A floresta gosta de você.'], ['elfo', 'Por quê?'], ['orc', 'Você não fala com ela. Ela estava cansada.']], ...novo },
  // ---- com Durgan
  { id: 'ga1', q: ['guerreiro', 'anao'], f: [['anao', 'Quem cuida dessa sua espada?'], ['guerreiro', 'A Marta, ferreira de Valdoro.'], ['anao', 'Hum. Trabalho bom. Só a terceira martelada saiu torta. Diga a ela, com carinho.']] },
  { id: 'ga2', q: ['guerreiro', 'anao'], f: [['guerreiro', 'Esse apito na sua mochila é normal?'], ['anao', 'É ótimo. Ruim é quando ele para.']] },
  { id: 'ga3', q: ['guerreiro', 'anao'], z: 'vulcao', f: [['anao', 'Sinta esse calorzinho.'], ['guerreiro', 'A minha bota está derretendo.'], ['anao', 'Bota barata. Calor bom.']], ...novo },
  { id: 'ba1', q: ['barbara', 'anao'], f: [['barbara', 'Põe vapor no meu machado.'], ['anao', 'No machado não. Na bota, quem sabe.'], ['barbara', 'Nas DUAS botas.'], ['anao', 'Eu gosto dela.']] },
  { id: 'ea1', q: ['elfo', 'anao'], f: [['anao', 'Cofre de anão ninguém abre.'], ['elfo', 'Claro que não.'], ['anao', 'Por que você está sorrindo?']] },
  { id: 'oa1', q: ['orc', 'anao'], f: [['orc', 'A sua máquina tem espírito.'], ['anao', 'Tem pressão.'], ['orc', 'Ela pediu para você parar de chutar.']] },
  // ---- com Skaldur
  { id: 'gg1', q: ['guerreiro', 'gelo'], f: [['guerreiro', 'Trezentos anos de guarda. Nunca pensou em sentar?'], ['gelo', 'Pensei. Em pé.']] },
  { id: 'gg2', q: ['guerreiro', 'gelo'], f: [['gelo', 'No meu tempo, capitão não pedia “por favor”.'], ['guerreiro', 'E funcionava?'], ['gelo', 'Não.']] },
  { id: 'bg1', q: ['barbara', 'gelo'], f: [['barbara', 'Conhece o clã do Urso?'], ['gelo', 'Bebiam muito.'], ['barbara', 'São eles.']] },
  { id: 'eg1', q: ['elfo', 'gelo'], f: [['elfo', 'O senhor dorme de olho aberto?'], ['gelo', 'Congelaram abertos. Acostumei.']] },
  { id: 'og1', q: ['orc', 'gelo'], f: [['orc', 'Tem muitos mortos em volta de você, Skaldur.'], ['gelo', 'Eu sei. É o meu turno e o deles.']] },
  { id: 'ag1', q: ['anao', 'gelo'], f: [['anao', 'Primo! Prove o meu ensopado.'], ['gelo', 'Está quente.'], ['anao', 'É ensopado!'], ['gelo', 'Eu sou de gelo, primo.']] },
  { id: 'ag2', q: ['anao', 'gelo'], f: [['gelo', 'O que é essa caldeira nas suas costas?'], ['anao', 'Progresso.'], ['gelo', 'O progresso está pingando.']] },
];
