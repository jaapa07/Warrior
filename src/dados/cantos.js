// Os cantos escuros de cada terra, na mesma ordem dos bandos em lugares.js: [nome, o que volta com a luz, dx, dy]
import { J, toca } from '../ctx.js';
import { temFolha } from '../ator.js';
export const CANTOS = {
  vale: [
    ['A cerca do trigal', 'Filó voltou para o trigal. Já está reclamando do mato.'], ['A encruzilhada do norte', 'A placa da encruzilhada voltou a ser lida. Estava de cabeça para baixo.'],
    ['O trigo de baixo', 'Zeca trouxe a carroça de volta. A mula veio atrás, por conta própria.'], ['A beira da estrada', 'Alguém deixou um banco embaixo da luz. Dá para esperar por gente aqui.'],
    ['O alto da ponte', 'Os lobos foram embora para a serra. Os passarinhos voltaram a fazer barulho.', -64, 14], ['As pedras de cima', 'As pedras azuis parecem menos sozinhas.'], ['O carvalho do leste', 'Jandira voltou com as cabras. Faltava uma. Agora não falta.']],
  floresta: [
    ['O círculo dos nomes', 'Os cogumelos se afastaram da luz, ofendidos.'], ['A trilha do sul', 'Quem vem do Vale já sabe onde pisar.'], ['O pé da árvore velha', 'Uma teia enorme ficou vazia. Bem, quase vazia.'], ['O alto da nascente', 'Um morto passou, agradeceu e foi embora sem assustar ninguém.'],
    ['A ponta da lagoa', 'Benedita voltou a colher mel. As abelhas não foram consultadas.', -84, 30], ['As pedras que ouvem', 'Os lobos não passam mais daqui. As pedras gostaram.', 60, 10], ['A margem do rio', 'O caminho do rio voltou a aparecer de noite.'], ['A borda da floresta', 'Alguém pendurou um sino. O vento toca quando quer.']],
  costa: [
    ['A areia do meio', 'As redes voltaram a secar na areia.'], ['A praia das pedras', 'Os caranguejos mudaram de endereço. Sem aviso.', 66, -4], ['O cais comprido', 'Um barco viu a luz e atracou de primeira.', 50, 20], ['O começo da vila', 'Lourdes voltou a fazer renda na porta de casa.'],
    ['A enseada do leste', 'Dá para ver o fundo da água. Tem mais bota do que peixe.'], ['A escada do farol', 'Agora dá para subir até o farol de noite sem tropeçar.'], ['O pasto da colina', 'O portão da colina voltou a ficar aberto.']],
  ruinas: [
    ['O arco do oeste', 'Com a luz, as estátuas ficaram bonitas de novo. E sabem disso.'], ['A coxia', 'Os ossos foram embora em fila. Um fez reverência.'], ['O portão da arena', 'Vicente armou o cavalete. Ele pinta ruína desde pequeno.'], ['A saída dos campeões', 'Tem flor nova na pedra dos campeões.'],
    ['O jardim caído', 'Os livros bravos ficaram quietos. Um deles até fechou.'], ['A cabeceira da ponte', 'A ponte balança menos quando dá para ver onde ela acaba.', 10, -24], ['A estrada da montanha', 'A estrada para a montanha voltou a ter placa. E gente para ler.', -60, 40], ['O barranco', 'Alguém varreu as folhas. Todas. Em pleno outono.', 26, -52]],
  vulcao: [
    ['O pátio das brasas', 'Gerda voltou para o carvão. Diz que o ar está fresco.'], ['A roda da bigorna', 'Dá para martelar sem olhar para trás.'], ['O balcão das ferramentas', 'As ferramentas voltaram para o lugar. Sozinhas, dizem.', -46, -10], ['O pátio dos trilhos', 'Um vagão passou no horário. Ninguém sabia que havia horário.', 74, -10],
    ['A escada velha', 'O corrimão foi lustrado por alguém com orgulho.'], ['A forja de cima', 'A forja de cima parou de fazer espada e voltou a fazer panela.'], ['O depósito', 'O depósito foi contado de novo. Sobrou um martelo.']],
  gelo: [
    ['A cerca do sul', 'Tem fumaça de chaminé longe, no branco.', -66, 16], ['O posto da neve', 'Helga pôs água para ferver. Aceita visita.'], ['O campo de cristal', 'O cristal ficou calado. Era vento, no fim das contas.'], ['O passo alto', 'Os lobos uivam mais longe. Quase bonito.'],
    ['A cabeça da ponte', 'O guardião de pedra baixou o machado e sentou.'], ['A margem gelada', 'Alguém riscou uma pista de escorregar. Tem marca de bota grande.'], ['A escada do passo', 'Os degraus apareceram embaixo da neve. São mais do que parecia.']],
  cristais: [
    ['A entrada do Vazio', 'Ninguém acreditava em luz neste lugar. Agora tem uma.'], ['A estrada partida', 'O pedaço de estrada parou de tremer.'], ['As colunas', 'As colunas têm nomes gravados. Agora dá para ler.', 70, -10], ['A árvore seca', 'Tem uma folha. Uma.'],
    ['A trilha de cima', 'As sombras dão a volta para não passar por aqui.'], ['As costas do círculo', 'De longe, alguém vê esta luz e sabe que tem gente.'], ['O fim do mapa', 'O mundo acaba aqui. Agora dá para ver onde.']],
};
// quem volta a morar. `da`: o que a pessoa entrega de tempos em tempos
const P = (id, luz, nome, papel, arte, tam, cor, dx, dy, da, falas) => ({ id, luz, nome, papel, arte, tam, cor, dx, dy, da, falas });
export const VOLTAM = [
  P('lz_filo', 'vale0', 'Filó', 'Dona do trigal', 'filo', .98, '#e8b84a', 34, 22, ['pocao', 1, 'Leve um frasco. É de trigo. Quase tudo aqui é de trigo.'], ['O senhor segurou aquele portão para eu passar, capitão. Aqui no trigal, o senhor é de casa.', 'Goblin não come trigo. Goblin senta em cima. É pior.']),
  P('lz_zeca', 'vale2', 'Zeca', 'Carroceiro', 'zeca', 1, '#c98a4a', 40, 10, ['erva', 2, 'Achei estas ervas presas na roda da carroça. Pode levar.'], ['Naquela noite, a minha mula passou pelo portão antes de mim. Nem olhou para trás. Ainda estou magoado.', 'O senhor acendeu esse poste sozinho? Meu avô dizia que era poste de amarrar boi.']),
  P('lz_jandira', 'vale6', 'Jandira', 'Pastora', 'jandira', .96, '#8fc46a', -40, 14, ['pocao', 2, 'Leite de cabra num frasco. Cura. O gosto é outra conversa.'], ['Naquela noite, só uma cabra fugiu comigo pelo portão. As outras voltaram para casa sozinhas. Cabra sabe o caminho.', 'A da frente se chama Prefeita. Não conte para a prefeita.']),
  P('lz_benedita', 'floresta4', 'Benedita', 'Colhe mel e não pede licença', 'benedita', .96, '#f0c04a', 42, 12, ['elixir', 1, 'Mel do escuro. Um gole e você luta até amanhã.'], ['Eu passei pelo portão de Valdoro com um pote de mel debaixo do braço, capitão. Não derramei uma gota.', 'Vô Ubá diz que a floresta escuta. Por isso eu elogio as árvores em voz alta.']),
  P('lz_lourdes', 'costa3', 'Lourdes', 'Rendeira', 'lourdes', .94, '#a8c8e8', 34, -16, ['perola', 2, 'Estas pérolas não combinaram com a renda. Combinam com você.'], ['Eu caí no meio daquela praça, na noite da queda, e alguém voltou para me levantar. Isso eu não esqueço.', 'O meu marido só volta do mar quando vê luz na porta. Fazia tempo que não tinha luz na porta.']),
  P('lz_vicente', 'ruinas2', 'Vicente', 'Pinta ruínas', 'vicente', 1, '#d88a5a', -36, 46, ['elixir', 1, 'Tome. Eu ia misturar na tinta, mas em você rende mais.'], ['Ruína é fácil de pintar. Ela não se mexe e não pede para sair mais magra.', 'Larguei um quadro naquela praça para fugir mais depressa. Era o meu melhor quadro. Foi uma ótima troca.']),
  P('lz_gerda', 'vulcao0', 'Gerda', 'Carvoeira', 'gerda', .82, '#e0785a', 44, 10, ['minerio', 3, 'Sobrou minério hoje. Leve, antes que alguém conte.'], ['Na noite da queda, uma sombra parou na minha frente. Eu mandei sair. Ela saiu.', 'Se a bota esquentar, ande. Se a bota derreter, corra.']),
  P('lz_helga', 'gelo1', 'Helga', 'Faz chá no fim do mundo', 'helga', .92, '#8fd8ff', 44, 12, ['elixir', 1, 'Chá de Nevasca. Não pergunte do quê. Neve, principalmente.'], ['Eu fiquei. Alguém tem que ter água quente quando os outros voltam.', 'Os yetis tomam sem açúcar. Eu respeito.']),
];
export const poeVoltam = (LUGARES, NPCS, CONVERSAS) => { for (const p of VOLTAM) { const [, z, i] = p.luz.match(/^(\D+)(\d+)$/), g = LUGARES[z]?.inimigos?.[i], c = CANTOS[z][i]; if (!g || !temFolha(p.arte)) continue; const q = { x: g.x + (c[2] || 0), y: g.y + (c[3] ?? -16) }; NPCS[p.id] = { id: p.id, nome: p.nome, papel: p.papel, z, x: q.x + p.dx, y: q.y + p.dy, arte: p.arte, tam: p.tam, cor: p.cor, vira: p.dx > 0 ? -1 : 1, se: S => !!S.luzes?.[p.luz], da: p.da }; CONVERSAS[p.id] = [...p.falas.map(t => ({ f: [[p.id, '', t]] })), ...(CONVERSAS[p.id] || [])]; } };
// a pessoa entrega alguma coisa, e depois de um tempo entrega de novo
export const entrega = d => { const S = J.S, k = 'da_' + d.id; if (!d.da || (S.sinais[k] || 0) > S.tempo) return null; S.sinais[k] = S.tempo + 900; return [[d.id, '', d.da[2]]]; };
export const recebe = d => { J.jogo.ganhaCoisa(d.da[0], d.da[1]); toca('item', { forca: .6 }); };
