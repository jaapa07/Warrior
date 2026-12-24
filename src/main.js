// Começo: carrega, mostra o título, conta o prólogo e abre o mundo.
import { J, toca } from './ctx.js';
import { prepara, jogo } from './jogo.js';
import { ui, el, $, esc } from './ui.js';
import { pergunta } from './menus.js';
import { preparaEntrada } from './entrada.js';
import { carga, tex, bytes, BASE } from './carga.js';
import { HEROIS } from './dados/herois.js';
import { LUGARES } from './dados/lugares.js';
import * as salva from './salva.js';
import * as itens from './dados/itens.js';

const TAM = __TAM__, T = $('#titulo'), I = $('#ini'), espera = s => new Promise(ok => setTimeout(ok, s * 1000));
const PROLOGO = [
  ['narra', '', 'Durante duzentos anos, uma luz atravessou o céu de Valdoro todas as noites. Chamavam de Aurora.'],
  ['narra', '', 'Diziam que o rei Aldemar a acendeu com a própria espada. Há uma estátua dele na praça. Ninguém confere uma estátua.'],
  ['narra', '', 'Há três noites, a Aurora se partiu. Os pedaços caíram nas cinco terras, e uma coisa sem rosto passou a andar pelas estradas.'],
  ['narra', '', 'O castelo caiu na primeira noite. Auren, o último da guarda, saiu carregando quem conseguiu carregar.'],
];

async function abre() {
  addEventListener('error', e => falha(e.message)); addEventListener('unhandledrejection', e => { console.error(e.reason); });
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('toque');
  const S = salva.le(), z = S?.lugar || 'vale', G = S?.grupo || ['guerreiro'], L = ['icones.webp', 'retratos.webp', 'a_objetos.webp', ...['p', 'b', 'm', 'f'].map(k => `z_${z}_${k}.webp`), ...G.map(h => `a_${h}.webp`)].filter(f => TAM[f]); carga.total = L.reduce((a, f) => a + TAM[f], 0); const b = I.querySelector('.barra i'); carga.ao = c => b.style.transform = `scaleX(${Math.min(1, c.feito / c.total)})`;
  try { await prepara($('#tela')); } catch (e) { console.error(e); return falha(/webgl/i.test(e.message) ? 'Este navegador não abriu o WebGL2, que desenha o mundo. Tente um navegador mais novo.' : e.message); }
  ui.monta(); preparaEntrada($('#area'), $('#alav')); if (J.dprTeste === undefined && new URLSearchParams(location.search).has('leve')) J.dprTeste = 1;
  await Promise.allSettled([...L.filter(f => f.startsWith('a_')).map(f => tex(f, { mip: true })), J.mundo.zona(J.mundo.z[z] ? z : 'vale').carrega(), bytes('icones.webp'), bytes('retratos.webp'), document.fonts?.load('700 40px "Grenze Gotisch"'), document.fonts?.load('400 18px Grenze')]);
  carga.ao = null; menuInicial(S);
}
function falha(m) { const e = I.querySelector('.est') || I.appendChild(el('<p class="est"></p>')); e.textContent = 'Não deu para abrir o jogo. ' + m; e.classList.add('mal'); }
function menuInicial(S) {
  const h = S && Math.floor(S.tempo / 3600), m = S && Math.floor(S.tempo / 60) % 60, a = S?.herois?.[S.ativo]; T.classList.add('pronto');
  I.innerHTML = `${S ? `<button type="button" class="bt pri gr" data-i="cont"><strong>Continuar</strong><small>${esc(HEROIS[S.ativo].nome)} nível ${a?.nv || 1}, ${esc(LUGARES[S.lugar].nome)}, ${h ? h + ' h ' : ''}${m} min</small></button>` : ''}<button type="button" class="bt ${S ? '' : 'pri gr'}" data-i="novo">${S ? 'Começar de novo' : '<strong>Começar</strong>'}</button><button type="button" class="lk" data-i="traz">Tenho um código</button>`;
  I.onclick = e => { const b = e.target.closest('button'); if (!b) return; J.som.iniciar(); toca('ui_toque'); if (b.dataset.i === 'cont') entra(S); else if (b.dataset.i === 'traz') codigo(); else if (S) pergunta('Começar de novo apaga o progresso guardado neste aparelho.', 'Começar de novo', () => entra(null)); else entra(null); };
}
function codigo() { I.innerHTML = '<label class="cola"><span>Cole aqui o código do seu progresso</span><textarea id="traz" rows="4"></textarea></label><button type="button" class="bt pri" data-i="abre">Abrir</button><button type="button" class="lk" data-i="volta">Voltar</button><p class="est" aria-live="polite"></p>'; I.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i === 'volta') return menuInicial(salva.le()); const s = salva.importa(I.querySelector('textarea').value); if (s) { salva.grava(s); location.reload(); } else I.querySelector('.est').textContent = 'Esse código não abriu. Confira se copiou inteiro.'; }; }
async function entra(S) {
  I.onclick = null; I.innerHTML = ''; J.som.iniciar(); const novo = !S; if (novo) { S = salva.novoJogo(); J.som.volume({ musica: S.op.mus, efeitos: S.op.efe }); J.som.musica('titulo'); T.classList.add('conta'); await espera(.9); await ui.fala(PROLOGO); T.classList.add('longe'); }
  await ui.cortina(1); try { await jogo.comeca(S); } catch (e) { console.error(e); await ui.cortina(0); return falha(e.message); } T.remove(); await ui.cortina(0); if (novo) setTimeout(() => ui.dica('anda'), 4900);
}
if (window.__leve) { J.dprTeste = window.__leve; window.J = J; J.itens = itens; }
abre();
