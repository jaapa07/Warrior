// Começo: carrega, mostra o título, conta o prólogo e abre o mundo.
import { fere, lanca, poeEfeito } from './combate.js';
import { ajustaNpcs } from './vila.js';
import { viva, ETAPAS } from './etapas.js';
import { NPCS, MISSOES, CONVERSAS, TRANCAS } from './dados/historia.js';
import { ETAPASX } from './dados/extras.js';
import { ETAPASCL } from './etapascl.js';
import { ETAPAS10 } from './etapas10.js';
import { ETAPAS11 } from './etapas11.js';
import { INIMIGOS } from './dados/inimigos.js';
import { GENTE } from './dados/gente.js';
import { PORTAS } from './dados/interiores.js';
import { J, toca } from './ctx.js';
import { prepara, jogo, passo } from './jogo.js';
import { ui, el, $, esc, retrato } from './ui.js';
import { pergunta } from './menus.js';
import { preparaEntrada, ent } from './entrada.js';
import { carga, tex, bytes, BASE } from './carga.js';
import { HEROIS } from './dados/herois.js';
import { LUGARES } from './dados/lugares.js';
import * as salva from './salva.js';
import { podeMais, recomeca } from './mais.js';
import * as itens from './dados/itens.js';
import { missaoDe } from './cronica.js';
import { x1, campanha, leLink, linkSala } from './x1.js';
import { desafio, leDesafio, abreCofre } from './desafio.js';

Object.assign(ETAPAS, ETAPASX, ETAPAS10, ETAPAS11, ETAPASCL);
const TAM = __TAM__, T = $('#titulo'), I = $('#ini'), espera = s => new Promise(ok => setTimeout(ok, s * 1000));
const PROLOGO = [
  ['narra', '', 'Há trezentos anos, uma luz mágica brilha no alto da torre de Valdoro. Ela se chama Aurora, e mantém as sombras longe.'],
  ['narra', '', 'A estátua da praça diz que foi o rei Leôncio quem acendeu essa luz. Ninguém nunca perguntou se era verdade.'],
  ['narra', '', 'Esta noite, a luz começou a falhar. Você é Auren, capitão da guarda, e os seus dez guardas esperam no portão.'],
];

const DENOVO = [
  ...PROLOGO.slice(0, 2),
  ['narra', '', 'Você é Auren, capitão da guarda, e os seus dez guardas esperam no portão. A luz começa a falhar.'],
  ['guerreiro', 'serio', 'Engraçado. Parece que eu já vivi esta noite.'],
  ['narra', '', 'Os braços lembram de golpes que ele ainda não aprendeu. E as sombras, desta vez, também estão mais fortes.'],
];

async function abre() {
  addEventListener('error', e => falha(e.message)); addEventListener('unhandledrejection', e => { console.error(e.reason); });
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('toque');
  const S = salva.ultimo(salva.todos())?.S, z = S?.lugar || 'cidade', G = S?.grupo || ['guerreiro'], L = ['icones.webp', 'retratos.webp', 'a_objetos.webp', ...['p', 'b', 'm', 'f'].map(k => `z_${z}_${k}.webp`), ...G.map(h => `a_${h}.webp`)].filter(f => TAM[f]); carga.total = L.reduce((a, f) => a + TAM[f], 0); const b = I.querySelector('.barra i'); carga.ao = c => b.style.transform = `scaleX(${Math.min(1, c.feito / c.total)})`;
  try { await prepara($('#tela')); } catch (e) { console.error(e); return falha(/webgl/i.test(e.message) ? 'Este navegador não abriu o WebGL2, que desenha o mundo. Tente um navegador mais novo.' : e.message); }
  ui.monta(); preparaEntrada($('#area'), $('#alav')); if (J.dprTeste === undefined && new URLSearchParams(location.search).has('leve')) J.dprTeste = 1;
  await Promise.allSettled([...L.filter(f => f.startsWith('a_')).map(f => tex(f, { mip: true })), J.mundo.zona(J.mundo.z[z] ? z : 'vale').carrega(), bytes('icones.webp'), bytes('retratos.webp'), document.fonts?.load('700 40px "Grenze Gotisch"'), document.fonts?.load('400 18px Grenze')]);
  carga.ao = null; menuInicial(); const des = leLink(); const sala = linkSala(), limpa = () => { history.replaceState(null, '', location.pathname); }; if (sala) x1.tela(null, limpa, sala); else if (des) x1.tela(des, limpa); else { const d = leDesafio(); if (d) desafio.tela(d, limpa); }
}
function falha(m) { const e = I.querySelector('.est') || I.appendChild(el('<p class="est"></p>')); e.textContent = 'Não deu para abrir o jogo. ' + m; e.classList.add('mal'); }
const falta = S => { const m = missaoDe(S); return m ? `<small class="mi">${esc(m)}</small>` : ''; };
const resumo = S => { const mais = S.mais ? `Jogo+${S.mais > 1 ? ' ' + S.mais : ''}, ` : ''; const h = Math.floor(S.tempo / 3600), m = Math.floor(S.tempo / 60) % 60; return `${mais}${esc(HEROIS[S.ativo].nome)} nível ${S.herois?.[S.ativo]?.nv || 1}, ${esc(LUGARES[S.lugar]?.nome || 'Valdoro')}, ${h ? h + ' h ' : ''}${m} min`; };
const abreVaga = (n, S) => { salva.usa(n); entra(S); };
function menuInicial() {
  const L = salva.todos(), u = salva.ultimo(L), livre = L.find(v => !v.S); T.classList.add('pronto'); T.classList.remove('cod', 'vagas');
  I.innerHTML = u ? `<button type="button" class="bt pri gr" data-i="cont"><strong>Continuar</strong>${falta(u.S)}<small>${resumo(u.S)}</small></button><button type="button" class="bt" data-i="novo">Novo jogo</button><button type="button" class="bt" data-i="saves">Jogos salvos <small>${L.filter(v => v.S).length} de 3</small></button>`
    : '<button type="button" class="bt pri gr" data-i="novo"><strong>Começar</strong></button><button type="button" class="lk" data-i="traz">Tenho um código</button>';
  I.innerHTML += `<div class="lutas"><button type="button" class="bt x1b" data-i="x1">Duelo</button><button type="button" class="bt x1b" data-i="dz">Desafio</button></div><div class="idi" role="group" aria-label="Idioma">${salva.IDIOMAS.map(([l, n]) => `<button type="button" lang="${l}" data-l="${l}" aria-pressed="${l === __IDIOMA__}">${n}</button>`).join('')}</div>`;
  I.onclick = e => { const b = e.target.closest('button'); if (!b) return; J.som.iniciar(); toca('ui_toque'); if (b.dataset.l) return salva.trocaIdioma(b.dataset.l); const i = b.dataset.i; if (i === 'x1') x1.tela(null, () => {}); else if (i === 'dz') desafio.tela(null, () => {}); else if (i === 'cont') abreVaga(u.n, u.S); else if (i === 'traz') codigo(); else if (i === 'saves') saves(); else if (livre) abreVaga(livre.n, null); else saves('Os 3 saves estão ocupados. Apague um para começar outro jogo.'); };
}
// os três saves: tocar abre, vazio começa um jogo novo, apagar pede confirmação
function saves(aviso = '') {
  const L = salva.todos(); T.classList.remove('cod'); T.classList.add('vagas');
  I.innerHTML = L.map(({ n, S }) => S ? `<div class="vaga"><button type="button" class="bt" data-i="abre" data-n="${n}">${retrato(S.ativo, 'serio', 52)}<span><strong>Save ${n}</strong>${falta(S)}<small>${resumo(S)}</small></span></button><button type="button" class="bt mau" data-i="apaga" data-n="${n}" aria-label="Apagar o Save ${n}">Apagar</button>${podeMais(S) ? `<button type="button" class="bt mais" data-i="mais" data-n="${n}"><strong>Jogo+</strong><small>Recomeçar a história com a força que você já tem</small></button>` : ''}</div>` : `<div class="vaga"><button type="button" class="bt livre" data-i="abre" data-n="${n}"><span><strong>Save ${n}</strong><small>Vazio. Toque para começar um jogo novo.</small></span></button></div>`).join('') + `<p class="est" aria-live="polite">${aviso}</p><div class="pes"><button type="button" class="lk" data-i="volta">Voltar</button><button type="button" class="lk" data-i="traz">Tenho um código</button></div>`;
  I.onclick = e => { const b = e.target.closest('button'); if (!b) return; J.som.iniciar(); toca('ui_toque'); const i = b.dataset.i, v = L[b.dataset.n - 1]; if (i === 'volta') menuInicial(); else if (i === 'traz') codigo(); else if (i === 'abre') abreVaga(v.n, v.S); else if (i === 'mais') { const w = L.find(q => !q.S) || v; pergunta(w === v ? `Os 3 saves estão ocupados. O Jogo+ vai ficar no lugar do Save ${v.n}.` : `O Jogo+ abre no Save ${w.n}. O Save ${v.n} continua como está.`, 'Começar', () => { const S = recomeca(v.S); salva.usa(w.n); salva.grava(S); abreVaga(w.n, S); }); } else pergunta(`Apagar o Save ${v.n}? ${HEROIS[v.S.ativo].nome} nível ${v.S.herois?.[v.S.ativo]?.nv || 1} some deste aparelho para sempre.`, 'Apagar', () => { salva.apaga(v.n); if (salva.todos().some(q => q.S)) saves(); else menuInicial(); }); };
}
function codigo() {
  const livre = salva.todos().find(v => !v.S); if (!livre) return saves('Os 3 saves estão ocupados. Apague um para abrir o código.'); T.classList.remove('vagas'); T.classList.add('cod');
  I.innerHTML = `<label class="cola"><span>Cole aqui o código. Ele abre no Save ${livre.n}</span><textarea id="traz" rows="4"></textarea></label><button type="button" class="bt pri" data-i="abre">Abrir</button><button type="button" class="lk" data-i="volta">Voltar</button><p class="est" aria-live="polite"></p>`;
  I.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i === 'volta') return menuInicial(); const s = salva.importa(I.querySelector('textarea').value), diz = t => { I.querySelector('.est').textContent = t; }; if (!s) return diz('Esse código não abriu. Confira se copiou inteiro.'); salva.usa(livre.n); if (salva.grava(s)) location.reload(); else diz('O navegador não deixou guardar. Libere espaço ou saia da janela anônima.'); };
}
async function entra(S) {
  I.onclick = null; I.innerHTML = ''; J.som.iniciar(); const zero = !S, novo = zero || !!S.comeco, faz = Date.now() - (S?.quando || 0); if (novo) { const P = S ? DENOVO : PROLOGO; if (!S) { S = salva.novoJogo(); S.lugar = 'cidade'; S.pos = [900, 590]; S.hora = .95; S.visitados = ['vale', 'cidade']; } delete S.comeco; J.som.volume({ musica: S.op.mus, efeitos: S.op.efe }); J.som.musica('titulo'); T.classList.add('conta'); await espera(.9); await ui.fala(P); T.classList.add('longe'); }
  await ui.cortina(1); try { await jogo.comeca(S); } catch (e) { console.error(e); await ui.cortina(0); return falha(e.message); } const cof = abreCofre(S, zero); if (cof) jogo.salva(); T.remove(); await ui.cortina(0); if (cof) setTimeout(() => ui.nota(ui.icone('moedas', 26), cof[1] ? `Arena do Desafio: ${cof[0]} moedas e um Baú da Aurora` : `A Arena do Desafio rendeu ${cof[0]} moedas`, 3200), 1600); if (novo) { const { x, y } = J.heroi; setTimeout(() => { if (Math.hypot(J.heroi.x - x, J.heroi.y - y) < 1) ui.dica('anda'); }, 3400); } else if (faz > 12e5) setTimeout(() => ui.recorda(), 900);      // voltou depois de vinte minutos: lembra onde parou
}
ajustaNpcs();
J.x1c = campanha;
if (window.__leve) { J.dprTeste = window.__leve; window.J = J; J.itens = itens; J.duelo1 = x1; J.desafio = desafio; J.passo = passo; J.ent = ent; J.fere = fere; J.lanca = lanca; J.poeEfeito = poeEfeito; J.viva = viva; J.dados = { NPCS, MISSOES, LUGARES, PORTAS, ETAPAS, CONVERSAS, TRANCAS, INIMIGOS, GENTE, HEROIS }; }
abre();
