// Os quatro bichos do Vale que dá para ganhar na conversa: gralha, espantalho, trol e ursa. Cada um tem uma missão curta, com um jeito próprio de jogar, e quem vira amigo passa a morar por perto.
import { J, toca } from '../ctx.js';

const NOITE = .93, DIA = .4;
const am = id => S => S.sinais['am_' + id] === 'paz', luta = id => S => S.sinais['am_' + id] === 'luta';
const poe = (id, v) => { J.S.sinais['am_' + id] = v; J.jogo.salva(); };
export const amigo = (id, S = J.S) => S?.sinais?.['am_' + id] === 'paz';

// moradores novos; `da`: o presente que guardam para o grupo de tempos em tempos
export const NPCSB = {
  gralha: { nome: 'Dona Gralha', papel: 'Junta coisas que brilham', z: 'vale', x: 806, y: 628, arte: 'gralha', pose: 'amigo', tam: .62, cor: '#7aa0ff', vira: -1, se: am('gralha'), da: ['pergaminho', 1, 'Cró! Achei. Não roubei. Achei!'] },
  espantalho: { nome: 'Seu Palha', papel: 'Vigia do trigal', z: 'vale', x: 345, y: 290, arte: 'espantalho', pose: 'amigo', tam: 1.12, cor: '#e8c25a', vira: 1, se: am('espantalho'), da: ['erva', 2, 'Cresceu perto do meu pé. É sua.'] },
  trol: { nome: 'Pedregulho', papel: 'Dono da ponte', z: 'vale', x: 1092, y: 348, arte: 'trol', pose: 'amigo', tam: 1.62, cor: '#8ab4d0', vira: -1, se: am('trol'), da: ['minerio', 1, 'Pedágio ao contrário! Hoje o trol paga!'] },
  ursa: { nome: 'Mamãe Ursa', papel: 'Dorme com um olho só', z: 'vale', x: 846, y: 458, arte: 'ursa', pose: 'amigo', tam: .86, cor: '#8fbf5a', vira: 1, se: am('ursa'), da: ['pocao', 1, '(Ela empurra um pote de mel com o focinho.)'] },
  ursinho: { nome: 'Musgo', papel: 'Filhote de ursa', z: 'vale', x: 812, y: 478, arte: 'ursinho', tam: .5, cor: '#8fbf5a', vira: -1, se: am('ursa') },
};
export const GENTEB = {
  gralha: { arte: 'gralha', nome: 'Gralha', papel: 'Ladra de botões', tam: .62, cor: '#7aa0ff' }, espantalho: { arte: 'espantalho', nome: 'Espantalho', tam: 1.12, cor: '#e8c25a' }, trol: { arte: 'trol', nome: 'Trol', papel: 'Dono da ponte', tam: 1.62, cor: '#8ab4d0' },
  ursa: { arte: 'ursa', nome: 'Ursa', tam: .86, cor: '#8fbf5a' }, ursinho: { arte: 'ursinho', npc: 'ursinho', nome: 'Musgo', tam: .5, cor: '#8fbf5a', hp: 1.4, espera: ['Uuuh?', '(Ele senta e espera.)'] },
};

// ---- charadas do trol: [pergunta, certa, erradas…]
const CHARADAS = [
  ['Quanto mais se tira, maior fica. O que é?', 'O buraco', 'A fome', 'O pão'],
  ['Tem dente e não morde. O que é?', 'O alho', 'O lobo', 'A sua avó'],
  ['Anda deitado e dorme em pé. O que é?', 'O pé', 'O cavalo', 'O rio'],
  ['Passa a ponte e não paga. O que é?', 'A sombra', 'O capitão', 'O Tibo'],
];
const baralha = L => L.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
async function charadas(c) {
  let certas = 0; for (const [q, ...R] of baralha(CHARADAS).slice(0, 3)) {
    const r = await c.escolhe('trol', q, baralha(R).map(t => [t, t])), ok = r === R[0]; certas += ok ? 1 : 0; toca(ok ? 'nivel' : 'ui_erro', { forca: .5 });
    await c.fala([['trol', '', ok ? ['Certo! Hum. Essa era a difícil.', 'Certo! Quem contou para você?', 'Certo de novo! O trol está gostando.'][certas - 1] : `Errado! Era “${R[0].toLowerCase()}”. Ha! O trol é esperto.`]]);
  } return certas >= 2;
}

const mal = o => ({ get nv() { return Math.max(2, J.S.grupo.reduce((m, h) => Math.max(m, J.S.herois[h].nv), 1) - 1); }, ...o });
const PALHA = [[262, 330], [345, 290], [452, 330], [404, 236]];
const palha = (i, o) => ({ arte: 'espantalho', nome: 'Espantalho', tam: 1.12, x: PALHA[i][0], y: PALHA[i][1], vira: i % 2 ? -1 : 1, pose: 'dorme', fica: 'dorme', ...o });

export const MISSB = [
  { id: 'b_gralha', nome: 'Onze botões', tipo: 'lado', de: 'tibo', pre: 'm2', nv: 2, resumo: 'Alguém arrancou os onze botões do casaco de Tibo. Ele jura que foi um pássaro. Siga as penas.', feito: 'A ladra era uma gralha gigante que ama tudo o que brilha. Os botões voltaram para Tibo.', oferta: [['tibo', '', 'Capitão, fui roubado! Onze botões!'], ['guerreiro', 'serio', 'Goblins?'], ['tibo', '', 'Um pássaro. Do tamanho de um cachorro. Arrancou os botões do meu casaco.'], ['guerreiro', 'susto', 'E o senhor não viu?'], ['tibo', '', 'Vi muito bem. Eu estava dentro do casaco.']], etapas: [
    { t: 'rastro', z: 'vale', hora: DIA, txt: 'Siga as penas pretas', cor: '#1a2030', brilho: '#7aa0ff', tam: .7, de: [474, 150], pts: [[560, 120, 'Uma pena do tamanho de um braço. E um botão mastigado.'], [492, 318, 'Mais penas. Ela para em tudo o que brilha.'], [438, 470, 'Uma colher torta. Cheia de marca de bico.']] },
    { t: 'cena', z: 'vale', hora: DIA, x: 470, y: 470, r: 1.8, figs: [{ quem: 'gralha', x: 520, y: 470, vira: -1 }], txt: 'Chegue perto do ninho', fn: async (M, c) => {
      const p = c.ponto(500, 460); c.foco(p.x, p.y - .3, 1.3); toca('voz', { v: { g: ['bicho'], t: 2.2, f: .8, e: .1 }, e: 'acorda', forca: .4 }); await c.fala([['gralha', '', 'CRÓ! Meu! Tudo meu!'], ['guerreiro', 'susto', 'Você fala.'], ['gralha', '', 'Gralha ouve. Gralha repete. Gralha pega botão.'], ['guerreiro', 'serio', 'Os botões têm dono.'], ['gralha', '', 'Dono não olha para o botão. Gralha olha o dia inteiro.']]);
      const r = await c.escolhe('guerreiro', 'O que Auren faz?', [['Propor uma troca: três coisas brilhantes', 'paz'], ['Tomar os botões à força', 'luta']]); poe('gralha', r === 'paz' ? 'trato' : 'luta');
      await c.fala(r === 'paz' ? [['gralha', '', 'Três coisas? Que brilham MUITO?'], ['guerreiro', 'sorriso', 'Mais que botão.'], ['gralha', '', 'Trato! Gralha espera aqui. Sentada nos botões.']] : [['guerreiro', 'bravo', 'Então vai ser do jeito difícil.'], ['gralha', '', 'CRÓ! LADRÃO! LADRÃO!']]);
    } },
    { t: 'usar', se: S => S.sinais.am_gralha === 'trato', z: 'vale', figs: [{ quem: 'gralha', x: 520, y: 470, vira: -1 }], txt: 'Ache três coisas que brilham', rotulo: 'Pegar', cor: '#9fd8ff', som: 'cristal', gesto: 0, dur: .3, pts: [[600, 262], [345, 262], [560, 690]], uso: (M, i) => J.ui.aviso(['Um caco de vidro azul, polido pelo rio.', 'Uma fivela de goblin. Brilha, se você limpar.', 'Uma tampa de panela. É quase um sol.'][i], '#cfe6ff') },
    { t: 'cena', se: S => S.sinais.am_gralha === 'trato', z: 'vale', x: 480, y: 470, r: 1.6, figs: [{ quem: 'gralha', x: 520, y: 470, vira: -1 }], txt: 'Leve os tesouros à gralha', fn: async (M, c) => {
      const p = c.ponto(500, 460), g = c.acha('gralha'); c.foco(p.x, p.y - .3, 1.3); if (g) g.a.pose = 'amigo'; await c.fala([['gralha', '', 'Azul! Dourado! E um SOL!'], ['guerreiro', 'sorriso', 'É uma tampa de panela.'], ['gralha', '', 'Gralha tem um sol. Ninguém mais tem um sol.'], ['gralha', '', 'Toma botão. Botão agora é feio.'], ['guerreiro', 'serio', 'Se você parar de roubar, pode ficar no acampamento.'], ['gralha', '', 'Tem coisa que brilha lá?'], ['guerreiro', 'sorriso', 'Tem uma fogueira.'], ['gralha', '', '…Gralha faz a mala.']]); poe('gralha', 'paz'); J.ui.aviso('Dona Gralha agora mora perto da fogueira.', '#bcd0ff'); if (g) await g.some('leve');
    } },
    { t: 'matar', se: luta('gralha'), z: 'vale', n: 1, elite: 1, cria: [{ t: 'gralha', x: 520, y: 470, n: 1, nv: 3, elite: 1, nome: 'Rainha dos Botões' }], txt: 'Vença a Rainha dos Botões' },
    { t: 'falar', npc: 'tibo', txt: 'Devolva os botões a Tibo', fala: S => amigo('gralha', S) ? [['tibo', '', 'Onze! E ainda lustrados!'], ['guerreiro', 'sorriso', 'Ela cuidou bem deles.'], ['tibo', '', 'Diga a ela que eu pago por lustre. Pouco. Mas pago.']] : [['tibo', '', 'Onze! Um está bicado, mas é meu.'], ['guerreiro', 'serio', 'Ela não volta mais.'], ['tibo', '', 'Que pena. Ninguém nunca gostou tanto do meu casaco.']] }],
    premio: { xp: 80, ouro: 35, coisas: [['pocao', 1]] } },

  { id: 'b_espantalho', nome: 'Tem um espantalho a mais', tipo: 'lado', de: 'osmar', pre: 'v1', nv: 2, resumo: 'Ontem o trigal tinha três espantalhos. Hoje tem quatro. Descubra, com a lamparina, qual deles está vivo.', feito: 'Uma sombra vestia um espantalho para espiar o Vale. Sem ela, Seu Palha ficou só com a parte boa: a vigia.', oferta: [['osmar', '', 'Capitão, quantos espantalhos tem o trigal?'], ['guerreiro', 'serio', 'Três. Contei quando cheguei.'], ['osmar', '', 'Conte de novo.'], ['guerreiro', 'susto', '…Quatro.'], ['osmar', '', 'Espantalho não tem filho. Vá de noite, com a lamparina. A luz não mente.']], etapas: [
    { t: 'possuidos', z: 'vale', hora: NOITE, musica: 'triste', txt: 'Ilumine os quatro espantalhos', gente: [
      palha(0, { diz: ['(Palha seca. Um grilo mora no chapéu.)'], ok: '(Nada. Só o grilo reclamou.)' }),
      palha(1, { fica: 'amigo', mau: mal({ nome: 'Sombra de palha' }), diz: ['Eu sou um espantalho. Espantalho não fala.', 'Não tem ninguém aqui. Só palha.'], salvo: 'Luz… Que luz boa. Eu não quero mais espiar ninguém.' }),
      palha(2, { diz: ['(Range com o vento.)'], ok: '(Cheira a naftalina. O casaco era do Osmar.)' }),
      palha(3, { diz: ['(Um passarinho dorme no ombro dele.)'], ok: '(O passarinho olhou feio para você.)' })] },
    { t: 'cena', z: 'vale', hora: NOITE, x: 345, y: 310, r: 1.8, figs: [{ quem: 'espantalho', x: 345, y: 290, vira: 1, pose: 'amigo' }, ...[0, 2, 3].map(i => ({ quem: 'espantalho', x: PALHA[i][0], y: PALHA[i][1], vira: i % 2 ? -1 : 1, pose: 'dorme' }))], txt: 'Fale com o espantalho', fn: async (M, c) => {
      const p = c.ponto(345, 280); c.foco(p.x, p.y - .6, 1.25); await c.fala([['espantalho', '', 'Não me apague, por favor. Eu acabei de acender.'], ['guerreiro', 'serio', 'A sombra saiu. E você ainda está falando.'], ['espantalho', '', 'Ela me deu a voz para mentir. Foi embora e esqueceu a voz.'], ['espantalho', '', 'Eu não sei fazer muita coisa. Sei ficar de pé e assustar corvo.'], ['guerreiro', 'sorriso', 'Este vale está precisando de um vigia.'], ['espantalho', '', 'Vigia? Eu? Então preciso de um nome.'], ['guerreiro', 'serio', 'O que você tem mais?'], ['espantalho', '', '…Palha.'], ['guerreiro', 'sorriso', 'Muito prazer, Seu Palha.']]); poe('espantalho', 'paz'); J.ui.aviso('Seu Palha agora vigia o trigal.', '#ffe9a8');
    } },
    { t: 'falar', npc: 'osmar', hora: .3, txt: 'Conte a Osmar', fala: [['osmar', '', 'Então eram quatro mesmo.'], ['guerreiro', 'serio', 'O quarto se chama Seu Palha. Ele vigia de noite.'], ['osmar', '', 'E ronca?'], ['guerreiro', 'sorriso', 'Não.'], ['osmar', '', 'Já é o melhor vigia que tivemos.']] }],
    premio: { xp: 95, ouro: 25, coisas: [['elixir', 1]] } },

  { id: 'b_trol', nome: 'O dono da ponte', tipo: 'lado', de: 'ilva', pre: 'v1', nv: 3, resumo: 'Um trol se instalou na ponte de pedra e cobra pedágio. Pague, vença as charadas dele ou lute.', feito: 'O trol da ponte só queria conversa: todo mundo corria antes de ele terminar a frase.', oferta: [['ilva', '', 'Apareceu um trol na ponte de pedra. Ninguém passa sem pagar.'], ['guerreiro', 'serio', 'Quanto ele cobra?'], ['ilva', '', 'Não sei. Todo mundo corre antes de ele falar o preço.']], etapas: [
    { t: 'cena', z: 'vale', hora: DIA, x: 960, y: 318, r: 1.7, figs: [{ quem: 'trol', x: 1026, y: 292, vira: -1 }], txt: 'Vá até a ponte de pedra', fn: async (M, c) => {
      const p = c.ponto(995, 306), S = J.S; c.foco(p.x, p.y - .7, 1.05); J.mundo.treme(.05); toca('impacto', { forca: .4 }); await c.fala([['trol', '', 'ALTO! Ponte do trol! Pedágio de quarenta moedas!'], ['guerreiro', 'serio', 'Esta ponte tem duzentos anos.'], ['trol', '', 'E o trol tem duzentos e um. Ou pagamento, ou charada. Quem acerta duas de três passa de graça.']]);
      for (;;) {
        const r = await c.escolhe('guerreiro', 'O que Auren faz?', [['Tentar as charadas', 'charada'], ...(S.ouro >= 40 ? [['Pagar as 40 moedas', 'paga']] : []), ['Desafiar o trol', 'luta']]);
        if (r === 'luta') { poe('trol', 'luta'); return void await c.fala([['guerreiro', 'bravo', 'A ponte é de todos. Saia.'], ['trol', '', 'Ninguém nunca quis a charada… O trol ficou TRISTE. O trol triste BATE!']]); }
        if (r === 'paga') { S.ouro -= 40; J.ui.ouro(0); toca('moeda'); await c.fala([['trol', '', 'Você… pagou?'], ['guerreiro', 'serio', 'Era o preço.'], ['trol', '', 'Todo mundo corre. O trol nunca nem usou a palavra “troco”.']]); }
        else if (!await charadas(c)) { await c.fala([['trol', '', 'Ha! O trol ganhou! Outra vez? O trol tem a tarde toda.']]); continue; }
        const q = c.acha('trol'); if (q) q.a.pose = 'amigo'; await c.fala([['trol', '', 'Ficou. Conversou. Não correu. Você é o primeiro.'], ['guerreiro', 'sorriso', 'Posso voltar para conversar.'], ['trol', '', 'Pode? PODE! Trol se chama Pedregulho. Amigo não paga ponte.']]); break;
      } poe('trol', 'paz'); J.ui.aviso('Pedregulho agora cuida da ponte de graça.', '#cfe6ff');
    } },
    { t: 'matar', se: luta('trol'), z: 'vale', n: 1, elite: 1, cria: [{ t: 'trol', x: 1026, y: 292, n: 1, nv: 3, elite: 1, nome: 'Pedregulho' }], txt: 'Vença Pedregulho, o trol da ponte' },
    { t: 'falar', npc: 'ilva', txt: 'Conte a Ilva', fala: S => amigo('trol', S) ? [['ilva', '', 'E então? Quanto ele cobra?'], ['guerreiro', 'sorriso', 'Uma conversa.'], ['ilva', '', 'Caro. Mas eu pago.']] : [['ilva', '', 'A ponte está livre. Ouvi o barulho daqui.'], ['guerreiro', 'serio', 'Ele só queria que alguém ficasse para ouvir.'], ['ilva', '', 'Da próxima vez, a gente ouve primeiro.']] }],
    premio: { xp: 110, ouro: 45, coisas: [['minerio', 2]] } },

  { id: 'b_ursa', nome: 'Um choro pequeno', tipo: 'lado', de: 'nina', pre: 'v2', nv: 3, resumo: 'Nina ouviu um choro pequeno no mato. Siga as pegadinhas e descubra quem está perdido.', feito: 'Os goblins tinham prendido um filhote de urso. Auren o levou de volta para a mãe.', oferta: [['nina', '', 'Tem alguém chorando no mato. É um choro pequeno.'], ['guerreiro', 'serio', 'Uma criança?'], ['nina', '', 'Uma criança com unha. Eu vi a pegada. Desenhei.'], ['guerreiro', 'susto', 'Isto é um urso, Nina.'], ['nina', '', 'Um urso PEQUENO.']], etapas: [
    { t: 'rastro', z: 'vale', hora: DIA, txt: 'Siga as pegadinhas', cor: '#4a3320', brilho: '#c7ff9a', tam: .8, de: [600, 655], pts: [[470, 610, 'Pegadas redondas, com cinco unhas. Ele estava mancando.'], [330, 565, 'Um tufo de pelo com musgo, preso num galho.'], [185, 560, [['guerreiro', 'serio', 'Aqui tem pegada de goblin também. Muitas.'], ['voz', '', 'Uuuuh… uuuh…']]]] },
    { t: 'matar', z: 'vale', n: 3, figs: [{ quem: 'ursinho', x: 88, y: 566, vira: 1 }], cria: [{ t: 'goblin', x: 112, y: 548, n: 2, nv: 2 }, { t: 'goblin_arq', x: 84, y: 536, n: 1, nv: 2 }], txt: 'Espante os goblins que prenderam o filhote' },
    { t: 'usar', z: 'vale', figs: [{ quem: 'ursinho', x: 88, y: 566, vira: 1 }], txt: 'Solte o filhote', rotulo: 'Cortar a corda', som: 'golpe_adaga', dur: .7, pts: [[104, 572]], uso: async M => { await M.cena(c => c.fala([['ursinho', '', 'Uuh?'], ['guerreiro', 'sorriso', 'Calma, pequeno. Está solto.'], ['narra', '', 'O filhote cheira a sua mão. Espirra. Decide que você serve.'], ['guerreiro', 'serio', 'Se o filhote é deste tamanho, eu não quero ver o susto da mãe.']])); } },
    { t: 'escolta', z: 'vale', quem: 'ursinho', com: ['ursinho'], x: 820, y: 505, r: 1.5, txt: 'Leve o filhote até a toca, na margem do rio', papo: [[.1, 'ursinho', 'Uh! Uh!'], [.3, 'guerreiro', 'Você tem musgo na cabeça. Vai se chamar Musgo.'], [.5, 'ursinho', '(Ele espirra, contente.)'], [.8, 'guerreiro', 'Estas marcas na árvore… são bem altas.']], embosca: [[.55, [['lobo_c', 2, 3]], 'UUUH!']] },
    { t: 'cena', z: 'vale', com: ['ursinho'], x: 815, y: 505, r: 2, figs: [{ quem: 'ursa', x: 850, y: 458, vira: -1 }], txt: 'Entregue o filhote', fn: async (M, c) => {
      const p = c.ponto(835, 478), u = c.acha('ursa'); c.foco(p.x, p.y - .5, 1.15); if (u) u.a.pose = 'ga'; J.mundo.treme(.12); toca('rugido', { forca: .9, tom: .9 }); await c.fala([['ursa', '', 'GRRROOOAAARRR!'], ['guerreiro', 'susto', 'Ela acha que fui eu.']]);
      let r = await c.escolhe('guerreiro', 'O que Auren faz?', [['Largar a espada no chão, bem devagar', 'larga'], ['Ficar entre a ursa e o filhote', 'meio'], ['Atacar antes dela', 'luta']]);
      if (r === 'meio') { J.mundo.treme(.08); toca('rugido', { forca: .7 }); await c.fala([['narra', '', 'A ursa vê você tampando o filhote. O rugido fica pior.'], ['guerreiro', 'susto', 'Ideia ruim. Ideia muito ruim.']]); r = await c.escolhe('guerreiro', 'E agora?', [['Sair da frente e largar a espada', 'larga'], ['Atacar', 'luta']]); }
      if (r === 'luta') { poe('ursa', 'luta'); return void await c.fala([['guerreiro', 'bravo', 'Desculpe. Eu não vou morrer aqui.']]); }
      if (u) u.a.pose = null; toca('item', { forca: .4 }); await c.fala([['narra', '', 'A espada cai na grama. O filhote corre, tropeça e bate de cara na mãe.'], ['ursinho', '', 'Uh! Uuuh! Uh!']]); if (u) u.a.pose = 'amigo'; await c.fala([['narra', '', 'A ursa cheira o filhote inteiro. Depois cheira você. E deita.'], ['guerreiro', 'sorriso', 'Acho que passei na prova.']]); poe('ursa', 'paz'); J.ui.aviso('A ursa e Musgo agora confiam em você.', '#d4f0a8');
    } },
    { t: 'matar', se: luta('ursa'), z: 'vale', n: 1, elite: 1, cria: [{ t: 'ursa', x: 850, y: 458, n: 1, nv: 4, elite: 1, nome: 'Ursa furiosa' }], txt: 'Vença a ursa' },
    { t: 'falar', npc: 'nina', txt: 'Conte a Nina', fala: S => amigo('ursa', S) ? [['nina', '', 'Era um urso pequeno?'], ['guerreiro', 'sorriso', 'Era. Ele se chama Musgo. Está com a mãe.'], ['nina', '', 'Posso visitar?'], ['guerreiro', 'serio', 'Só comigo. E sem correr.'], ['nina', '', 'Vou desenhar a família inteira. Vai precisar de duas folhas.']] : [['nina', '', 'Ele achou a mãe?'], ['guerreiro', 'serio', 'Achou. Mas ela fugiu com ele, para longe. Eu a assustei.'], ['nina', '', '…Eu também rujo quando estou com medo.']] }],
    premio: { xp: 125, ouro: 35, coisas: [['pocao', 2]] } },
];

export const CONVB = {
  gralha: [{ f: [['gralha', '', 'Gralha contou os botões do capitão. Quatro. Por enquanto.']] }, { f: [['gralha', '', 'Fogueira brilha, mas morde. Gralha testou.']] }, { se: 'm3', f: [['gralha', '', 'A coroa do Gorbak era lata pintada. Gralha provou.']] }],
  espantalho: [{ f: [['espantalho', '', 'Noite tranquila. Assustei dois corvos e um goblin.']] }, { f: [['espantalho', '', 'Chapéu bom é o que tem grilo dentro. Faz companhia.']] }, { f: [['espantalho', '', 'Eu não durmo. Aproveito e decoro as estrelas.']] }],
  trol: [{ f: [['trol', '', 'O que é, o que é? Verde, pula e o trol comeu.'], ['guerreiro', 'susto', 'Um sapo?'], ['trol', '', 'ERA um sapo.']] }, { f: [['trol', '', 'Hoje passaram três pessoas. Uma deu bom dia! O trol chorou um pouco.']] }, { f: [['trol', '', 'Ponte é igual a amigo. Tem que aguentar peso.']] }],
  ursa: [{ f: [['narra', '', 'A ursa abre um olho. Vê que é você. Fecha o olho.']] }, { f: [['narra', '', 'Ela ronca tão forte que os cogumelos das costas balançam.']] }],
  ursinho: [{ f: [['ursinho', '', 'Uh!'], ['guerreiro', 'sorriso', 'Também senti saudade.']] }, { f: [['narra', '', 'Musgo traz um graveto. Não solta o graveto. Quer que você puxe.']] }],
};

// bandos soltos: entram no fim da lista do Vale, para não mexer nos lampiões, que contam pela ordem
export const BANDOSB = [
  { t: 'gralha', x: 640, y: 150, n: 2, nv: 2, cond: 'b_gralha' }, { t: 'espantalho', x: 300, y: 335, n: 2, nv: 2, cond: 'b_espantalho' },
  { t: 'trol', x: 1060, y: 660, n: 1, nv: 3, cond: 'b_trol' }, { t: 'ursa', x: 1000, y: 150, n: 1, nv: 4, cond: 'b_ursa' },
];
