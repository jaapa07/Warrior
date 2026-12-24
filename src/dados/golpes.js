// Golpes especiais: dois toques rápidos no direcional e ataque. b = baixo, c = cima, l = para o lado.
export const NV_GOLPE = { b: 1, c: 3, l: 5, forte: 7 };       // nível em que cada um abre
// o golpe para cima também abre quando Brynja ensina, seja qual for o nível
export const temGolpe = (S, s, k) => s.nv >= NV_GOLPE[k] || !!S?.sinais?.['golpe_' + k];
export const CUSTO_FORTE = 35;                                 // energia que a versão de três toques gasta
export const GOLPES = {
  guerreiro: {
    b: { nome: 'Queda do Leão', txt: 'Salta e crava a espada no chão. Atordoa em volta.', f3: 'Deixa um círculo de fogo no chão.', cor: '#ffb04a', m: 1.9, r: 1.5, ef: ['atordoar', .9] },
    c: { nome: 'Espada ao Céu', txt: 'Corte de baixo para cima que joga o inimigo no ar.', f3: 'Uma coluna de luz atinge quem estiver perto e recupera vida.', cor: '#ffd98a', m: 1.45, r: 1.35 },
    l: { nome: 'Passo de Aço', txt: 'Atravessa os inimigos com um corte.', f3: 'Vai mais longe e ganha uma barreira.', cor: '#ffe9b0', m: 1.35, d: 2.9 },
  },
  barbara: {
    b: { nome: 'Racha-Chão', txt: 'Salta com os dois machados. O chão racha para a frente.', f3: 'A rachadura sai para três lados.', cor: '#ff8a5a', m: 1.75, r: 1.35, ef: ['atordoar', .7] },
    c: { nome: 'Gancho do Norte', txt: 'Puxa quem está perto e joga todos para o alto.', f3: 'Bate duas vezes e deixa sangrando.', cor: '#ff9a6a', m: 1.4, r: 1.6 },
    l: { nome: 'Machado que Volta', txt: 'Lança o machado. Ele acerta na ida e na volta.', f3: 'Lança os dois.', cor: '#ffb08a', m: .85, d: 3.6 },
  },
  elfo: {
    b: { nome: 'Guilhotina', txt: 'Some e cai em cima do alvo. Sempre acerta crítico.', f3: 'Cai sobre três inimigos, um depois do outro.', cor: '#b47cff', m: 1.55, r: .95 },
    c: { nome: 'Meia-Lua', txt: 'Chute giratório que joga o alvo no ar. Vesper fica difícil de ver.', f3: 'Solta oito facas em volta.', cor: '#c9a0ff', m: 1.25, r: 1.2 },
    l: { nome: 'Passo da Sombra', txt: 'Aparece atrás do inimigo e corta. Deixa sangrando.', f3: 'Passa por três inimigos.', cor: '#a070f0', m: 1.4, d: 4.2 },
  },
  orc: {
    b: { nome: 'Raiz Funda', txt: 'Bate o cajado e raízes prendem o alvo, mesmo de longe.', f3: 'As raízes se espalham e curam o grupo.', cor: '#5dfcb0', m: 1.55, r: 1.35, longe: 4.8, ef: ['atordoar', .8] },
    c: { nome: 'Sopro dos Avós', txt: 'Os espíritos levantam o alvo do chão.', f3: 'Levantam todos em volta dele.', cor: '#8affc8', m: 1.35, r: .9, longe: 4.8 },
    l: { nome: 'Chamado do Lobo', txt: 'Um lobo espectral corre na direção escolhida.', f3: 'Vem a matilha: três lobos.', cor: '#5dfcb0', m: 1.35, d: 4 },
  },
  anao: {
    b: { nome: 'Martelo da Forja', txt: 'Esmaga o chão. Um raio salta para os inimigos próximos.', f3: 'O raio alcança mais gente e atordoa.', cor: '#43d9ff', m: 2, r: 1.45, ef: ['atordoar', .6] },
    c: { nome: 'Tampa de Caldeira', txt: 'Um jato de vapor joga o inimigo no ar.', f3: 'O jato queima e alcança todos em volta.', cor: '#ffc89a', m: 1.4, r: 1.35 },
    l: { nome: 'Empurrão a Vapor', txt: 'Investida curta que arremessa quem estiver na frente.', f3: 'Vai mais longe e atordoa.', cor: '#ffd0a0', m: 1.55, d: 2.2 },
  },
  gelo: {
    b: { nome: 'Estilhaço', txt: 'Racha o chão e espalha pontas de gelo. Deixa lento.', f3: 'Congela quem estiver em volta.', cor: '#8fe3ff', m: 1.85, r: 1.55, ef: ['lento', 2.6] },
    c: { nome: 'Estaca do Norte', txt: 'Uma estaca de gelo sobe e levanta o inimigo.', f3: 'Sobem três estacas.', cor: '#bfeeff', m: 1.45, r: 1.3 },
    l: { nome: 'Avalanche', txt: 'Desliza pelo gelo e derruba quem estiver no caminho.', f3: 'Vai mais longe, deixa o chão gelado e ganha uma barreira.', cor: '#a8e8ff', m: 1.4, d: 2.7 },
  },
};
export const LADOS = { b: 'para baixo', c: 'para cima', l: 'para o lado' };
