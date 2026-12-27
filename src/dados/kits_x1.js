// Jeito de lutar de quem só aparece no duelo (e desafia Auren na estrada). Mesmo formato de kits.js.
const G = (m, o = {}) => ({ m, alc: 1.15, ab: 1.15, t: .11, f: .3, avanca: .22, ...o });
const T = (tiro, m, o = {}) => ({ tiro, m, alc: 5.4, ab: .3, t: .13, f: .36, avanca: 0, ...o });
const tresG = (a, b, c, o = {}, f = {}) => [G(a, o), G(b, o), G(c, { t: .2, f: .5, ab: 1.7, alc: 1.35, avanca: .3, forte: 1, ...f })];
const tresT = (t, a, b, c) => [T(t, a, { t: .13, f: .34 }), T(t, b, { t: .13, f: .34 }), T(t, c, { t: .22, f: .54, forte: 1 })];
const H = (id, nome, icone, cd, desc, f) => ({ id: 'x_' + id, nome, icone, cd, desc, f });
const LUZ = '#ffe07a', VERDE = '#8dff6a', ROXO = '#b46cff', RUBRO = '#ff4a6a', AZUL = '#5ac8ff', BRASA = '#ff7a3a', NEVOA = '#9ab4ff', OURO = '#ffc85a';

export const KITS_X1 = {
  paladina: {
    arte: 'c_paladina', cor: LUZ, selo: 'seloluz', elem: 'fogo', som: 'golpe_espada', icone: 'g_escudo', titulo: 'Lâmina do Sol',
    golpes: tresG(.86, .9, 1.5),
    habs: [H('disco', 'Escudo que Volta', 'escudo_bastiao', 6, 'Lança um escudo de luz que atravessa e deixa lento.', [['tiros', { n: 1, tipo: 'luz', corpo: ['escudoluz', .85, 0, 8], m: 1.9, atravessa: 1, vel: 8, r: .4, ef: ['lento', 2] }]]), H('espada_ceu', 'Espada do Céu', 'orbe_fogo', 8, 'Uma espada de luz cai sobre o alvo.', [['chuva', { r: .2, n: 1, dur: .1, m: 2.2, raio: 1.1, cai: 'espada' }]]), H('voto', 'Voto de Luz', 'aurora_escudo', 15, 'Uma barreira e 10% de vida.', [['apoio', { eu: 1, escudo: .16, arte: 'escudoluz', cura: .1 }]])],
    supremo: H('sol', 'Sol Nascente', 'fx_investida', 0, 'Espadas de luz caem em volta e a última explode.', [['chuva', { r: 1.9, n: 7, dur: 1.4, m: .9, raio: .8, cai: 'espada' }], ['onda', { r: 2.3, m: 2.6, ef: ['atordoar', 1.2], colunas: 6, arte: 'cruz' }]]),
    esp: { b: { nome: 'Corte do Meio-Dia', txt: 'Salta e corta de cima para baixo.', cor: LUZ, m: 1.8, r: 1.4, ef: ['atordoar', .8] }, c: { nome: 'Lâmina ao Alto', txt: 'Corta para cima.', cor: LUZ, m: 1.4, r: 1.3 }, l: { nome: 'Investida de Luz', txt: 'Atravessa atrás do escudo.', cor: LUZ, m: 1.3, d: 2.9 } },
  },
  verde: {
    arte: 'c_verde', cor: VERDE, elem: 'aco', som: 'flecha', icone: 'e_facas', titulo: 'Olho da Mata',
    golpes: tresT('seta', .92, .96, 1.6),
    habs: [H('perfura', 'Flecha Perfurante', 'e_facas', 6, 'Uma flecha grande que atravessa tudo.', [['tiros', { n: 1, tipo: 'seta', corpo: ['flechaforte', .8], m: 2.3, atravessa: 1, vel: 12, r: .34, pose: 'mag' }]]), H('armadilha', 'Laço de Raiz', 'semente', 9, 'Raízes prendem o alvo.', [['chuva', { r: .2, n: 1, dur: .1, m: .9, raio: .9, sobe: 'galho', ef: ['atordoar', 1.1] }]]), H('recuo', 'Pulo de Gato', 'bussola', 7, 'Pula para trás e atira duas flechas.', [['corre', { d: -2.4, m: 0 }], ['tiros', { n: 2, ab: .12, tipo: 'seta', m: 1 }]])],
    supremo: H('floresta', 'Mil Folhas', 'fx_turbilhao', 0, 'Flechas verdes caem por 2,5 segundos.', [['chuva', { r: 1.9, n: 22, dur: 2.4, m: .62, tipo: 'seta', cai: 'flecha' }]]),
    esp: { b: { nome: 'Flechas do Alto', txt: 'As flechas caem no alvo.', cor: VERDE, longe: 5.4, m: 1, r: 1.1, f: [['chuva', { r: .9, n: 6, dur: .5, m: .5, cai: 'flecha' }]] }, c: { nome: 'Flecha que Ergue', txt: 'Joga o alvo no ar.', cor: VERDE, longe: 5.4, m: 1.3, r: .8, f: [['ergue', { r: .8, m: 1.2 }]] }, l: { nome: 'Cambalhota', txt: 'Rola e atira.', cor: VERDE, m: 1, d: 4, f: [['corre', { d: 2.2, m: .3 }], ['tiros', { n: 1, tipo: 'seta', m: 1.2 }]] } },
  },
  azul: {
    arte: 'c_azul', cor: AZUL, elem: 'gelo', som: 'cristal', icone: 'o_orbe', titulo: 'Arquimago', conv: 1,
    golpes: tresT('gelo', .95, 1, 1.75),
    habs: [H('meteoro', 'Meteoro Azul', 'orbe_fogo', 8, 'Um meteoro cai devagar e explode forte.', [['chuva', { r: .1, n: 1, dur: .5, m: 2.7, raio: 1.4, cai: 'gelo', sobe: 'azul' }]]), H('cristal', 'Fileira de Cristais', 'i_runa', 7, 'Cristais de gelo saem do chão em linha.', [['fileira', { n: 5, m: 1.6, r: .55, sobe: 'cristal', ef: ['lento', 3] }]]), H('pisco', 'Piscar', 'mascara', 9, 'Some e aparece longe, com uma onda de frio.', [['corre', { d: -3, m: 0, some: 1 }], ['onda', { r: 1.4, m: .6, ef: ['lento', 2] }]])],
    supremo: H('ceu', 'Queda das Estrelas', 'grimorio_aurora', 0, 'Seis meteoros azuis.', [['chuva', { r: 1.9, n: 6, dur: 1.8, m: 1.25, raio: 1, cai: 'gelo', sobe: 'azul' }], ['onda', { r: 2, m: 1.6, noAlvo: 1, ef: ['atordoar', 1.1] }]]),
    esp: { b: { nome: 'Gelo que Cai', txt: 'Um bloco de gelo cai no alvo.', cor: AZUL, longe: 5.2, m: 1.6, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.6, raio: 1.1 }]] }, c: { nome: 'Cristal Erguido', txt: 'Um cristal joga o alvo no ar.', cor: AZUL, longe: 5.2, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.25, sobe: 'cristal' }]] }, l: { nome: 'Rastro de Neve', txt: 'Desliza e solta três cristais.', cor: AZUL, m: 1, d: 3.6, f: [['corre', { d: 1.7, m: .5 }], ['tiros', { n: 3, ab: .2, tipo: 'gelo', m: .6 }]] } },
  },
  viking: {
    arte: 'c_viking', cor: BRASA, elem: 'aco', som: 'golpe_machado', icone: 'b_machadao', titulo: 'Lobo do Norte',
    golpes: tresG(1.25, 1.32, 2.1, { t: .18, f: .46, ab: 1.4, alc: 1.3 }, { t: .26, f: .62, ab: 1.9, alc: 1.5 }),
    habs: [H('machado', 'Machado Voador', 'b_machadao', 6, 'Joga um machado que corta e sangra.', [['tiros', { n: 1, tipo: 'faca', m: 2, atravessa: 1, vel: 7, r: .4, ef: ['sangrar', 4, .16], reto: 1 }]]), H('racha', 'Racha-Chão', 'machado_selvagem', 9, 'O chão se abre em linha, com lava.', [['fileira', { n: 5, m: 2, r: .6, sobe: 'lava', ef: ['queimar', 3, .14] }]]), H('uivo', 'Uivo', 'brasao', 14, 'Bate 30% mais forte por 7 segundos.', [['onda', { r: 1.9, m: .4, kb: .8, ruge: 1 }], ['apoio', { eu: 1, forca: [7, .3] }]])],
    supremo: H('terremoto', 'Terremoto', 'fx_salto', 0, 'Dois saltos que quebram o chão.', [['salto', { r: 1.7, m: 2.6, eu: .05 }], ['salto', { sobe: 'lava', r: 2.3, m: 3.8, eu: .06, ef: ['atordoar', 1.4] }]]),
    esp: { b: { nome: 'Machadada', txt: 'Salta e racha o chão.', cor: BRASA, m: 2.1, r: 1.5, ef: ['atordoar', .8] }, c: { nome: 'Machado Acima', txt: 'Corta para cima.', cor: BRASA, m: 1.6, r: 1.4 }, l: { nome: 'Trombada', txt: 'Corre de cabeça baixa.', cor: BRASA, m: 1.5, d: 2.8 } },
  },
  negro: {
    arte: 'c_negro', cor: ROXO, elem: 'sombra', som: 'golpe_machado', icone: 'laminas_sombra', titulo: 'Paladino Negro',
    golpes: tresG(1.1, 1.16, 1.95, { t: .17, f: .42, ab: 1.4, alc: 1.3 }, { t: .26, f: .6, ab: 1.9, alc: 1.5 }),
    habs: [H('onda_negra', 'Onda Sombria', 'fx_investida', 7, 'Uma onda escura corre pelo chão.', [['fileira', { n: 6, m: 1.8, r: .55, sobe: 'onda' }]]), H('sede', 'Sede de Vida', 'pocao', 9, 'Três cortes que roubam vida.', [['rajada', { n: 3, m: 1, suga: .5, t: .13 }]]), H('pacto', 'Pacto', 'mascara', 14, 'Bate 35% mais forte por 6 segundos.', [['apoio', { eu: 1, forca: [6, .35], escudo: .08, arte: 'esfera' }]])],
    supremo: H('noite_negra', 'Última Noite', 'laminas_sombra', 0, 'A espada cai e a sombra se abre em volta.', [['salto', { sobe: 'onda', r: 1.9, m: 3.2, eu: .1 }], ['onda', { r: 2.6, m: 2.8, ef: ['lento', 3], colunas: 8, arte: 'buraco' }]]),
    esp: { b: { nome: 'Queda da Lâmina', txt: 'Salta e crava a espada.', cor: ROXO, m: 2, r: 1.45, ef: ['atordoar', .8] }, c: { nome: 'Garra Erguida', txt: 'Corta para cima.', cor: ROXO, m: 1.5, r: 1.35 }, l: { nome: 'Passo do Abismo', txt: 'Atravessa com um corte pesado.', cor: ROXO, m: 1.45, d: 2.8 } },
  },
  ninja: {
    arte: 'c_ninja', cor: '#c07aff', elem: 'sombra', som: 'golpe_adaga', icone: 'e_adagas', titulo: 'Passo de Fumaça',
    golpes: [G(.68, { t: .07, f: .2 }), G(.7, { t: .07, f: .2 }), G(.76, { t: .08, f: .22, avanca: .3 }), G(1.4, { t: .12, f: .36, ab: 1.6, alc: 1.3, avanca: .4, forte: 1 })],
    habs: [H('estrelas', 'Três Estrelas', 'e_facas', 5, 'Lança três shurikens.', [['tiros', { n: 3, ab: .16, tipo: 'estrela', m: .9, pose: 'gb' }]]), H('costas', 'Troca de Lugar', 'mascara', 9, 'Some na fumaça e aparece nas costas do alvo.', [['costas', { m: 1.9 }]]), H('fumaca', 'Bomba de Fumaça', 'mascara', 12, 'Some por 2,5 segundos e deixa o alvo lento.', [['onda', { r: 1.7, m: .4, ef: ['lento', 3], fumo: 1 }], ['apoio', { eu: 1, furtivo: 2.5 }]])],
    supremo: H('gigante', 'Estrela Gigante', 'laminas_sombra', 0, 'Uma shuriken enorme atravessa a arena e volta.', [['tiros', { n: 1, tipo: 'estrela', m: 3.2, atravessa: 1, vel: 6, r: .8, reto: 1, tam: 2.6 }], ['pisca', { n: 4, m: 1.3 }]]),
    esp: { b: { nome: 'Queda Silenciosa', txt: 'Cai sobre o alvo com a lâmina.', cor: ROXO, longe: 4.4, m: 1.5, r: 1, ef: ['sangrar', 4, .14] }, c: { nome: 'Meia-Lua', txt: 'Um chute para cima.', cor: ROXO, m: 1.25, r: 1.25 }, l: { nome: 'Vulto', txt: 'Atravessa o alvo.', cor: ROXO, m: 1.25, d: 3.4 } },
  },
  lanceiro: {
    arte: 'c_lanceiro', cor: AZUL, elem: 'aco', som: 'golpe_espada', icone: 'g_espada', titulo: 'Ponta da Tempestade',
    golpes: [G(.88, { alc: 1.7, ab: .55 }), G(.92, { alc: 1.7, ab: .55 }), G(1.6, { t: .2, f: .5, ab: .7, alc: 2, avanca: .35, forte: 1 })],
    habs: [H('estocadas', 'Cem Pontas', 'g_espada', 6, 'Cinco estocadas rápidas.', [['rajada', { n: 5, m: .55, alc: 1.5 }]]), H('lanca_ceu', 'Lança do Céu', 'orbe_fogo', 8, 'Uma lança de luz azul cai sobre o alvo.', [['chuva', { r: .2, n: 1, dur: .1, m: 2.2, raio: 1, cai: 'lanca' }]]), H('salto_l', 'Salto do Dragão', 'fx_salto', 10, 'Salta alto e cai com a lança.', [['salto', { r: 1.3, m: 2.4, ef: ['atordoar', .9] }]])],
    supremo: H('chuva_l', 'Chuva de Lanças', 'fx_turbilhao', 0, 'Oito lanças azuis e um salto final.', [['chuva', { r: 1.8, n: 8, dur: 1.5, m: .85, raio: .7, cai: 'lanca' }], ['salto', { sobe: 'azul', r: 1.8, m: 2.6, ef: ['atordoar', 1.2] }]]),
    esp: { b: { nome: 'Mergulho', txt: 'Salta e finca a lança.', cor: AZUL, m: 1.8, r: 1.3, ef: ['atordoar', .7] }, c: { nome: 'Ponta ao Alto', txt: 'Ergue o alvo com a lança.', cor: AZUL, m: 1.35, r: 1.5 }, l: { nome: 'Carga', txt: 'Uma investida longa.', cor: AZUL, m: 1.35, d: 3.6 } },
  },
  necro: {
    arte: 'c_necro', cor: ROXO, elem: 'sombra', som: 'sombra', icone: 'grimorio_aurora', titulo: 'Necromante', conv: 1, selo: 'seloverde', flutua: 1,
    golpes: tresT('caveira', .92, .96, 1.7),
    habs: [H('caveiras', 'Caveiras do Chão', 'orbe_fogo', 6, 'Três caveiras saem do chão e perseguem o alvo.', [['caveiras', { n: 3, m: .95 }]]), H('maos', 'Mãos da Cova', 'i_runa', 9, 'Mãos de osso prendem o alvo.', [['chuva', { r: .1, n: 1, dur: .1, m: 1, raio: .95, sobe: 'maos', ef: ['atordoar', 1.2] }]]), H('dreno', 'Dreno', 'pocao', 11, 'Puxa a vida do alvo para si.', [['dreno', { m: .5, n: 5, suga: .7 }]])],
    supremo: H('legiao', 'Noite dos Ossos', 'grimorio_aurora', 0, 'Dez caveiras saem do chão, uma atrás da outra.', [['caveiras', { n: 10, m: .85 }], ['onda', { r: 2, m: 1.8, colunas: 6, arte: 'espirito' }]]),
    esp: { b: { nome: 'Lápide', txt: 'Um peso sombrio cai no alvo.', cor: ROXO, longe: 5.2, m: 1.6, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.6, raio: 1.1 }]] }, c: { nome: 'Ossos que Sobem', txt: 'Ossos jogam o alvo no ar.', cor: ROXO, longe: 5.2, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.25, sobe: 'maos' }]] }, l: { nome: 'Véu', txt: 'Desliza como sombra e solta duas caveiras.', cor: ROXO, m: 1, d: 3.6, f: [['corre', { d: 1.9, m: .4, some: 1 }], ['tiros', { n: 2, ab: .3, tipo: 'caveira', m: .7 }]] } },
  },
  druida: {
    arte: 'c_druida', cor: VERDE, elem: 'espirito', som: 'cristal', icone: 'semente', titulo: 'Voz da Floresta', conv: 1,
    golpes: tresT('raiz', .9, .94, 1.65),
    habs: [H('espinhos', 'Fileira de Espinhos', 'semente', 7, 'Espinhos saem do chão em linha.', [['fileira', { n: 5, m: 1.6, r: .55, ef: ['veneno', 4, .14] }]]), H('seiva', 'Seiva', 'pocao', 12, 'O chão cura e machuca por 5 segundos.', [['zona', { r: 1.6, dur: 5, m: .35, cura: .014 }]]), H('folhas', 'Vento de Folhas', 'bussola', 6, 'Cinco folhas cortantes.', [['tiros', { n: 5, ab: .2, tipo: 'raiz', m: .6, corpo: ['folhas', .5, .8] }]])],
    supremo: H('mata', 'A Mata Acorda', 'fx_totem', 0, 'Raízes explodem em volta do alvo e curam.', [['chuva', { r: 1.8, n: 10, dur: 1.7, m: .75, raio: .75, sobe: 'galho' }], ['apoio', { eu: 1, cura: .14 }]]),
    esp: { b: { nome: 'Tronco', txt: 'Um tronco cai no alvo.', cor: VERDE, longe: 5, m: 1.5, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.5, raio: 1.1 }]] }, c: { nome: 'Raiz que Sobe', txt: 'Uma raiz ergue o alvo.', cor: VERDE, longe: 5, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.2 }]] }, l: { nome: 'Passo da Corça', txt: 'Corre e deixa folhas cortantes.', cor: VERDE, m: 1, d: 3.6, f: [['corre', { d: 2.2, m: .8 }]] } },
  },
  anciao: {
    arte: 'c_anciao', cor: '#b8f06a', elem: 'espirito', som: 'cristal', icone: 'o_totem', titulo: 'Raiz Mais Velha', conv: 1,
    golpes: tresG(1, 1.05, 1.8, { t: .16, f: .4, ab: 1.3, alc: 1.45 }, { t: .24, f: .56, alc: 1.7 }),
    habs: [H('casca', 'Casca Grossa', 'escudo_bastiao', 13, 'Sofre 40% menos dano por 5 segundos e recupera vida.', [['apoio', { eu: 1, protecao: [5, .4], cura: .08, arte: 'galho' }]]), H('raizes', 'Raízes Presas', 'semente', 8, 'Raízes seguram o alvo no lugar.', [['chuva', { r: .1, n: 1, dur: .1, m: 1.2, raio: 1, sobe: 'galho', ef: ['atordoar', 1.2] }]]), H('tremor', 'Pisada do Cervo', 'fx_totem', 7, 'O chão treme em volta e empurra.', [['onda', { r: 1.9, m: 1.7, kb: 1.2, arte: 'vortice' }]])],
    supremo: H('cervo', 'Grande Cervo', 'fx_investida', 0, 'Corre com a força de um cervo e a terra se abre atrás dele.', [['corre', { arte: ['cervo', 1.15], d: 3.8, m: 2.8 }], ['corre', { arte: ['cervo', 1.15], d: -3.6, m: 2.2 }], ['onda', { r: 2.2, m: 1.8, ef: ['atordoar', 1.2] }]]),
    esp: { b: { nome: 'Cajado no Chão', txt: 'Salta e bate o cajado.', cor: VERDE, m: 1.8, r: 1.45, ef: ['atordoar', .8] }, c: { nome: 'Galhada', txt: 'Joga o alvo para cima.', cor: VERDE, m: 1.4, r: 1.35 }, l: { nome: 'Investida', txt: 'Corre de cabeça baixa.', cor: VERDE, m: 1.35, d: 2.8 } },
  },
  xama: {
    arte: 'c_xama', cor: NEVOA, elem: 'espirito', som: 'espirito', icone: 'o_totem', titulo: 'Quem Ouve os Mortos', conv: 1,
    golpes: tresT('esp', .9, .95, 1.65),
    habs: [H('espiritos', 'Espíritos Famintos', 'o_orbe', 7, 'Três espíritos perseguem o alvo.', [['caveiras', { n: 3, m: .85, tipo: 'esp' }]]), H('danca', 'Dança da Chuva', 'o_tambor', 11, 'Raios caem em volta do alvo.', [['chuva', { r: 1.1, n: 5, dur: 1, m: .7, raio: .6 }]]), H('transe', 'Transe', 'pocao', 14, 'Mais rápido e 25% mais forte por 7 segundos.', [['apoio', { eu: 1, forca: [7, .25], pressa: 7 }]])],
    supremo: H('ancestral', 'Todos os Ancestrais', 'fx_totem', 0, 'Os mortos giram em volta e depois atacam.', [['onda', { r: 2, m: 2.2, colunas: 8, arte: 'cervo' }], ['caveiras', { n: 7, m: .85, tipo: 'esp' }]]),
    esp: { b: { nome: 'Punho do Avô', txt: 'Um punho de espírito cai no alvo.', cor: NEVOA, longe: 5, m: 1.5, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.5, raio: 1.1 }]] }, c: { nome: 'Sopro', txt: 'Um sopro ergue o alvo.', cor: NEVOA, longe: 5, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.2 }]] }, l: { nome: 'Lobo Azul', txt: 'Corre com um lobo de luz.', cor: NEVOA, m: 1.35, d: 3.2 } },
  },
  ruiva: {
    arte: 'c_ruiva', cor: OURO, elem: 'fogo', som: 'flecha', icone: 'e_facas', titulo: 'Flecha de Brasa',
    golpes: tresT('brasa', .92, .96, 1.6),
    habs: [H('rajada', 'Rajada', 'e_facas', 6, 'Quatro flechas, uma atrás da outra.', [['tiros', { n: 1, tipo: 'brasa', m: .8 }], ['tiros', { n: 1, tipo: 'brasa', m: .8 }], ['tiros', { n: 2, ab: .1, tipo: 'brasa', m: .8 }]]), H('explosiva', 'Flecha Explosiva', 'orbe_fogo', 8, 'Uma flecha que explode e queima.', [['tiros', { n: 1, tipo: 'brasa', corpo: ['bolafogo', .6], m: 1.9, expl: 1.2, vel: 8, ef: ['queimar', 4, .16], pose: 'mag' }]]), H('finta', 'Finta', 'bussola', 8, 'Salta para trás e fica mais rápida.', [['corre', { d: -2.6, m: 0 }], ['apoio', { eu: 1, pressa: 4 }]])],
    supremo: H('chuva_ouro', 'Chuva de Ouro', 'fx_turbilhao', 0, 'O céu se enche de flechas de fogo.', [['chuva', { r: 1.9, n: 20, dur: 2.2, m: .66, cai: 'flecha', ef: ['queimar', 2, .1] }]]),
    esp: { b: { nome: 'Flechas do Alto', txt: 'As flechas caem no alvo.', cor: OURO, longe: 5.4, m: 1, r: 1.1, f: [['chuva', { r: .9, n: 6, dur: .5, m: .5, cai: 'flecha' }]] }, c: { nome: 'Fagulha', txt: 'Uma explosão ergue o alvo.', cor: OURO, longe: 5.4, m: 1.3, r: .8, f: [['ergue', { r: .8, m: 1.2 }]] }, l: { nome: 'Passo Ligeiro', txt: 'Corre e atira.', cor: OURO, m: 1, d: 4, f: [['corre', { d: 2.3, m: .4 }], ['tiros', { n: 2, ab: .12, tipo: 'brasa', m: .75 }]] } },
  },
  engenheira: {
    arte: 'c_engenheira', cor: '#ff9a4a', elem: 'raio', som: 'explosao', icone: 'd_drone', titulo: 'Mão de Pólvora',
    golpes: tresT('bala', .9, .94, 1.65),
    habs: [H('granada', 'Granada', 'd_mina', 6, 'Uma granada explode no alvo.', [['chuva', { r: .1, n: 1, dur: .3, m: 2, raio: 1.2, cai: 'cometa', sobe: 'estouro' }]]), H('escudo_e', 'Escudo de Engrenagem', 'escudo_bastiao', 13, 'Um escudo gira na frente dela.', [['apoio', { eu: 1, escudo: .2, arte: 'engrenagem' }]]), H('sobrecarga', 'Sobrecarga', 'o_orbe', 8, 'Um tiro de raio que atravessa.', [['tiros', { n: 1, tipo: 'runa', m: 2.1, atravessa: 1, vel: 10, r: .4, reto: 1 }]])],
    supremo: H('salva', 'Tudo de Uma Vez', 'fx_turbilhao', 0, 'Solta tudo o que tem no cinto.', [['tiros', { n: 5, ab: .16, tipo: 'bala', m: .8 }], ['chuva', { r: 1.6, n: 7, dur: 1.2, m: .9, raio: .8, sobe: 'estouro' }]]),
    esp: { b: { nome: 'Bomba de Teto', txt: 'Uma bomba cai no alvo.', cor: BRASA, longe: 5.2, m: 1.5, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.6, raio: 1.1 }]] }, c: { nome: 'Mola', txt: 'Uma mola joga o alvo no ar.', cor: BRASA, longe: 5.2, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.2 }]] }, l: { nome: 'Recuo do Canhão', txt: 'Atira e é jogada para trás.', cor: BRASA, m: 1, d: 3.6, f: [['tiros', { n: 3, ab: .2, tipo: 'bala', m: .65 }], ['corre', { d: -2, m: 0 }]] } },
  },
  canhao: {
    arte: 'c_canhao', cor: BRASA, elem: 'fogo', som: 'explosao', icone: 'd_mina', titulo: 'Barba de Trovão', alto: .86,
    golpes: [T('bala', 1.35, { t: .22, f: .55 }), T('bala', 2.1, { t: .28, f: .7, forte: 1 })],
    habs: [H('bolao', 'Bolão', 'd_mina', 7, 'Uma bala enorme que explode e empurra.', [['tiros', { n: 1, tipo: 'bala', m: 2.6, expl: 1.4, vel: 5, r: .4, reto: 1, corpo: ['bolagrande', .9, 0, 5] }]]), H('barreira', 'Parede de Luz', 'escudo_bastiao', 13, 'Sofre 45% menos dano por 5 segundos.', [['apoio', { eu: 1, protecao: [5, .45], escudo: .08, arte: 'torre' }]]), H('coice', 'Coice', 'fx_salto', 8, 'Atira no chão, empurra quem está perto e recua.', [['onda', { r: 1.6, m: 1.6, kb: 1.6, arte: 'explofumo' }], ['corre', { d: -1.8, m: 0 }]])],
    supremo: H('bombardeio', 'Bombardeio', 'fx_turbilhao', 0, 'Dez bombas caem na arena.', [['chuva', { r: 2.1, n: 10, dur: 2, m: 1.05, raio: .95, cai: 'cometa', sobe: 'estouro' }]]),
    esp: { b: { nome: 'Tiro para Cima', txt: 'A bala sobe e cai no alvo.', cor: BRASA, longe: 5.4, m: 1.8, r: 1.2, f: [['chuva', { r: .2, n: 1, dur: .2, m: 1.9, raio: 1.25 }]] }, c: { nome: 'Estouro', txt: 'Uma explosão ergue o alvo.', cor: BRASA, longe: 5, m: 1.4, r: .9, f: [['ergue', { r: .9, m: 1.35 }]] }, l: { nome: 'Rolo', txt: 'Corre com o canhão na frente.', cor: BRASA, m: 1.6, d: 2.4 } },
  },
  orcao: {
    arte: 'c_orcao', cor: '#a8e04a', elem: 'aco', som: 'golpe_machado', icone: 'machado_selvagem', titulo: 'Punho da Serra',
    golpes: tresG(1.22, 1.3, 2.05, { t: .18, f: .46, ab: 1.45, alc: 1.35 }, { t: .27, f: .62, ab: 1.95, alc: 1.55 }),
    habs: [H('serra', 'Serra que Anda', 'machado_selvagem', 8, 'Pedras rompem o chão em linha.', [['fileira', { n: 5, m: 1.9, r: .6, sobe: 'rocha' }]]), H('rodopio', 'Rodopio', 'fx_turbilhao', 8, 'Gira o machado e puxa quem está perto.', [['giro', { r: 1.6, dur: .85, m: .7, arte: 'arcoverde' }]]), H('berro', 'Berro da Serra', 'brasao', 14, 'Empurra e bate 30% mais forte por 6 segundos.', [['onda', { r: 1.9, m: .5, kb: 1.1, ruge: 1, arte: 'vento' }], ['apoio', { eu: 1, forca: [6, .3] }]])],
    supremo: H('montanha', 'A Montanha Cai', 'fx_salto', 0, 'Salta duas vezes e a pedra sobe em volta.', [['salto', { r: 1.7, m: 2.4, sobe: 'pedra' }], ['salto', { r: 2.3, m: 3.6, eu: .06, sobe: 'rocha', ef: ['atordoar', 1.3] }]]),
    esp: { b: { nome: 'Lenhador', txt: 'Salta e racha o chão.', cor: VERDE, m: 2.1, r: 1.5, ef: ['atordoar', .8] }, c: { nome: 'Gancho Verde', txt: 'Joga o alvo para cima.', cor: VERDE, m: 1.6, r: 1.4 }, l: { nome: 'Estouro da Boiada', txt: 'Corre com o ombro na frente.', cor: VERDE, m: 1.5, d: 2.8 } },
  },
  punhos: {
    arte: 'c_punhos', cor: OURO, elem: 'fogo', som: 'golpe_martelo', icone: 'luva', titulo: 'Punhos de Ferro',
    golpes: [G(.8, { t: .09, f: .24 }), G(.8, { t: .09, f: .24 }), G(.95, { t: .1, f: .26 }), G(1.75, { t: .18, f: .46, ab: 1.5, alc: 1.35, avanca: .4, forte: 1 })],
    habs: [H('voador', 'Punho Voador', 'luva', 6, 'O punho de luz voa e empurra.', [['tiros', { n: 1, tipo: 'punho', m: 2, kb: .8, r: .34 }]]), H('sequencia', 'Sequência', 'fx_investida', 8, 'Seis socos sem respirar.', [['rajada', { n: 6, m: .5, t: .075 }]]), H('guarda', 'Guarda Alta', 'escudo_bastiao', 13, 'Sofre 40% menos dano por 4 segundos.', [['apoio', { eu: 1, protecao: [4, .4], cura: .05, arte: 'punho' }]])],
    supremo: H('ringue', 'Último Assalto', 'fx_salto', 0, 'Uma chuva de socos e um murro que abre o chão.', [['rajada', { n: 8, m: .55, t: .07 }], ['salto', { r: 2, m: 3.2, sobe: 'fogo', ef: ['atordoar', 1.3] }]]),
    esp: { b: { nome: 'Martelada', txt: 'Salta e bate os dois punhos.', cor: OURO, m: 1.9, r: 1.4, ef: ['atordoar', .8] }, c: { nome: 'Gancho', txt: 'Um soco de baixo para cima.', cor: OURO, m: 1.45, r: 1.25 }, l: { nome: 'Direto', txt: 'Avança com um soco reto.', cor: OURO, m: 1.4, d: 3 } },
  },
  elfa: {
    arte: 'c_elfa', cor: AZUL, elem: 'gelo', som: 'golpe_adaga', icone: 'laminas_sombra', titulo: 'Lua Fria',
    golpes: [G(.7, { t: .07, f: .2 }), G(.72, { t: .07, f: .2 }), G(.78, { t: .08, f: .22, avanca: .3 }), G(1.4, { t: .13, f: .37, ab: 1.7, alc: 1.35, avanca: .4, forte: 1 })],
    habs: [H('meia_lua', 'Meia-Lua Azul', 'laminas_sombra', 6, 'Um corte de luz atravessa e deixa lento.', [['tiros', { n: 1, tipo: 'cresazul', reto: 1, m: 1.9, atravessa: 1, r: .45, ef: ['lento', 2] }]]), H('ciranda', 'Ciranda', 'fx_turbilhao', 8, 'Gira com as duas lâminas.', [['giro', { r: 1.4, dur: .7, m: .62 }]]), H('sumico', 'Sumiço', 'mascara', 9, 'Some e aparece nas costas do alvo.', [['costas', { m: 1.8 }]])],
    supremo: H('noite_azul', 'Noite sem Lua', 'laminas_sombra', 0, 'Pisca em volta do alvo e o gelo se fecha.', [['pisca', { n: 6, m: 1 }], ['onda', { r: 2, m: 2, arte: 'cristais', ef: ['atordoar', 1.1] }]]),
    esp: { b: { nome: 'Queda da Coruja', txt: 'Cai com as duas lâminas.', cor: AZUL, longe: 4.4, m: 1.5, r: 1, ef: ['sangrar', 4, .14] }, c: { nome: 'Lua Crescente', txt: 'Um corte para cima.', cor: AZUL, m: 1.25, r: 1.25 }, l: { nome: 'Rastro Frio', txt: 'Atravessa o alvo.', cor: AZUL, m: 1.25, d: 3.4 } },
  },
  taverneiro: {
    arte: 'c_taverneiro', cor: '#ffb04a', elem: 'fogo', som: 'golpe_martelo', icone: 'cerveja', titulo: 'Dono do Barril',
    golpes: tresG(1.05, 1.1, 1.85, { t: .16, f: .42, ab: 1.35 }, { t: .24, f: .56, ab: 1.8, alc: 1.45 }),
    habs: [H('bafo', 'Bafo de Fogo', 'orbe_fogo', 7, 'Cospe cinco labaredas de perto.', [['tiros', { n: 5, ab: .17, tipo: 'bolafogo', m: .62, vida: .5, ef: ['queimar', 3, .1] }]]), H('gole', 'Mais um Gole', 'cerveja', 13, 'Recupera vida e bate mais forte.', [['apoio', { eu: 1, cura: .14, forca: [6, .2] }]]), H('barrigada', 'Barrigada', 'fx_salto', 8, 'Cai de barriga e empurra.', [['salto', { r: 1.5, m: 2, kb: 1, sobe: 'pedra' }]])],
    supremo: H('rodada', 'Rodada da Casa', 'cerveja', 0, 'Barris em chamas caem para todo mundo.', [['chuva', { r: 1.9, n: 8, dur: 1.6, m: .95, raio: .9, cai: 'cometa', sobe: 'estouro', ef: ['queimar', 3, .12] }], ['apoio', { eu: 1, cura: .1 }]]),
    esp: { b: { nome: 'Barril no Chão', txt: 'Salta e cai com tudo.', cor: OURO, m: 1.9, r: 1.45, ef: ['atordoar', .8] }, c: { nome: 'Brinde', txt: 'Ergue a caneca e o alvo junto.', cor: OURO, m: 1.4, r: 1.3 }, l: { nome: 'Fora da Taverna', txt: 'Empurra de barriga.', cor: OURO, m: 1.45, d: 2.6 } },
  },
  maga: {
    arte: 'c_maga', cor: '#ff7a2a', elem: 'fogo', som: 'fogo', icone: 'orbe_fogo', titulo: 'Filha do Vulcão', conv: 1, selo: 'selofogo',
    golpes: tresT('bolafogo', .9, .95, 1.7),
    habs: [H('coluna', 'Coluna de Fogo', 'orbe_fogo', 7, 'O fogo sobe debaixo do alvo.', [['chuva', { r: .1, n: 1, dur: .15, m: 2.1, raio: 1.05, sobe: 'fogo', ef: ['queimar', 4, .14] }]]), H('brasas', 'Leque de Brasas', 'fx_turbilhao', 6, 'Cinco bolas de fogo em leque.', [['tiros', { n: 5, ab: .2, tipo: 'bolafogo', m: .62 }]]), H('labareda', 'Labareda', 'fx_investida', 10, 'Um redemoinho de fogo empurra quem está perto.', [['onda', { r: 1.7, m: 1.3, kb: 1.3, arte: 'redemoinho', ef: ['queimar', 3, .12] }]])],
    supremo: H('sol_cai', 'O Sol Desce', 'orbe_fogo', 0, 'Bolas de fogo caem e a última cobre tudo.', [['chuva', { r: 1.9, n: 7, dur: 1.6, m: 1, raio: .9, cai: 'fogo', sobe: 'lava' }], ['onda', { r: 2.2, m: 2, noAlvo: 1, arte: 'bolagrande', ef: ['queimar', 4, .16] }]]),
    esp: { b: { nome: 'Fogo do Céu', txt: 'Uma bola de fogo cai no alvo.', cor: BRASA, longe: 5.2, m: 1.6, r: 1.1, f: [['chuva', { r: .2, n: 1, dur: .1, m: 1.6, raio: 1.1, cai: 'fogo' }]] }, c: { nome: 'Chama Erguida', txt: 'O fogo joga o alvo no ar.', cor: BRASA, longe: 5.2, m: 1.3, r: .9, f: [['ergue', { r: .85, m: 1.25, sobe: 'fogo' }]] }, l: { nome: 'Rastro de Brasa', txt: 'Desliza e solta três brasas.', cor: BRASA, m: 1, d: 3.6, f: [['corre', { d: 1.7, m: .5 }], ['tiros', { n: 3, ab: .2, tipo: 'bolafogo', m: .6 }]] } },
  },
  samurai: {
    arte: 'c_samurai', cor: '#7fc8ff', elem: 'aco', som: 'golpe_espada', icone: 'g_espada', titulo: 'Lâmina Calada',
    golpes: tresG(.95, 1, 1.7, { t: .12, f: .32, alc: 1.35 }, { t: .19, f: .48, alc: 1.6 }),
    habs: [H('corte_vento', 'Corte do Vento', 'g_espada', 6, 'Um corte de luz voa e atravessa.', [['tiros', { n: 1, tipo: 'cresazul', reto: 1, m: 2.1, atravessa: 1, r: .45 }]]), H('iai', 'Um Só Corte', 'fx_investida', 8, 'Atravessa o alvo num piscar e faz sangrar.', [['corre', { d: 3.4, m: 2.2, ef: ['sangrar', 4, .16] }]]), H('calma', 'Calma', 'aurora_espada', 13, 'Bate 30% mais forte por 6 segundos.', [['apoio', { eu: 1, forca: [6, .3], cura: .05 }]])],
    supremo: H('mil_cortes', 'Mil Cortes', 'fx_turbilhao', 0, 'Some, corta sete vezes e guarda a espada.', [['pisca', { n: 7, m: 1 }], ['onda', { r: 2, m: 1.9, arte: 'cristalazul', ef: ['atordoar', 1.1] }]]),
    esp: { b: { nome: 'Lua Partida', txt: 'Salta e corta de cima.', cor: AZUL, m: 1.8, r: 1.4, ef: ['atordoar', .7] }, c: { nome: 'Garça', txt: 'Corta de baixo para cima.', cor: AZUL, m: 1.4, r: 1.35 }, l: { nome: 'Passo Calado', txt: 'Avança com a lâmina na frente.', cor: AZUL, m: 1.4, d: 3.3 } },
  },
  anja: {
    arte: 'c_anja', cor: LUZ, elem: 'fogo', som: 'golpe_espada', icone: 'aurora_escudo', titulo: 'Asa da Manhã', selo: 'seloluz',
    golpes: tresG(.9, .95, 1.6, { alc: 1.25 }, { alc: 1.5 }),
    habs: [H('dardos', 'Dardos de Luz', 'orbe_fogo', 6, 'Três dardos de luz.', [['tiros', { n: 3, ab: .15, tipo: 'dardo', m: .85 }]]), H('pilar', 'Pilar da Manhã', 'fx_totem', 8, 'Uma coluna de luz cai sobre o alvo.', [['chuva', { r: .1, n: 1, dur: .15, m: 2.1, raio: 1.05, sobe: 'pilar' }]]), H('asas', 'Asas Fechadas', 'aurora_escudo', 14, 'As asas viram barreira e curam 8%.', [['apoio', { eu: 1, escudo: .15, cura: .08, arte: 'asas' }]])],
    supremo: H('ceu_aberto', 'Céu Aberto', 'aurora_espada', 0, 'Pilares de luz descem e ela mergulha no fim.', [['chuva', { r: 1.8, n: 6, dur: 1.4, m: .95, raio: .8, sobe: 'pilar' }], ['salto', { r: 2.1, m: 2.6, eu: .06, sobe: 'raioluz', ef: ['atordoar', 1.2] }]]),
    esp: { b: { nome: 'Mergulho', txt: 'Voa e cai com a espada.', cor: LUZ, m: 1.8, r: 1.4, ef: ['atordoar', .8] }, c: { nome: 'Voo Curto', txt: 'Sobe e leva o alvo junto.', cor: LUZ, m: 1.4, r: 1.3 }, l: { nome: 'Rasante', txt: 'Voa baixo e atravessa.', cor: LUZ, m: 1.3, d: 3.3 } },
  },
  mestre: {
    arte: 'c_mestre', cor: OURO, elem: 'espirito', som: 'golpe_martelo', icone: 'luva', titulo: 'Mestre do Templo',
    golpes: [G(.74, { t: .08, f: .22 }), G(.76, { t: .08, f: .22 }), G(.82, { t: .09, f: .24 }), G(1.55, { t: .16, f: .42, ab: 1.5, alc: 1.35, avanca: .4, forte: 1 })],
    habs: [H('palma', 'Palma de Fogo', 'orbe_fogo', 6, 'Uma palma de luz voa e empurra.', [['tiros', { n: 1, tipo: 'crescente', m: 1.95, r: .36 }]]), H('cem_palmas', 'Cem Palmas', 'luva', 8, 'Sete golpes rápidos.', [['rajada', { n: 7, m: .45, t: .07 }]]), H('respiro', 'Respiro', 'pocao', 13, 'Respira fundo: cura 12% e fica mais rápido.', [['apoio', { eu: 1, cura: .12, pressa: 5, arte: 'anel' }]])],
    supremo: H('dragao', 'O Templo Inteiro', 'fx_investida', 0, 'Atravessa, volta e solta toda a força.', [['corre', { d: 3.4, m: 1.8, arte: 'crescente' }], ['rajada', { n: 6, m: .6, t: .07 }], ['onda', { r: 2.2, m: 2, arte: 'impactoluz', ef: ['atordoar', 1.2] }]]),
    esp: { b: { nome: 'Pé no Chão', txt: 'Salta e pisa forte.', cor: OURO, m: 1.75, r: 1.4, ef: ['atordoar', .8] }, c: { nome: 'Joelho Alto', txt: 'Joga o alvo para cima.', cor: OURO, m: 1.35, r: 1.25 }, l: { nome: 'Voadora', txt: 'Um chute que atravessa.', cor: OURO, m: 1.35, d: 3.3 } },
  },
};
