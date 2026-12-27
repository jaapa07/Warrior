// Onde gastar moedas: treino do grupo, rodada na taverna, encomenda e materiais na loja, bônus novos na forja. Só dados e contas.
import { BASES, valorDe } from './itens.js';

// treino para o grupo inteiro, para sempre; cada nível custa mais que o anterior
export const TREINOS = [
  { id: 'hpP', n: 'Fôlego', d: 'vida', v: .02, ic: 'pocao' }, { id: 'atqP', n: 'Braço', d: 'ataque', v: .015, ic: 'g_espada' },
  { id: 'magP', n: 'Concentração', d: 'magia', v: .015, ic: 'orbe_fogo' }, { id: 'defP', n: 'Guarda', d: 'defesa', v: .02, ic: 'g_escudo' },
];
export const TREINO_MAX = 10;
export const custoTreino = n => Math.round(12 * (n + 1) ** 1.6) * 10;
export const bonusMoedas = S => { const o = {}; for (const q of TREINOS) { const n = S?.treino?.[q.id]; if (n) o[q.id] = q.v * n; } if (S?.rodada > S?.tempo) o.xpP = RODADA.xp; return o; };

export const RODADA = { xp: .15, dur: 600 };                   // dura em segundos de jogo
export const custoRodada = nv => 40 + nv * 10;

// encomenda: quem joga escolhe o tipo e a qualidade; chega no nível do herói
export const TIPOS = [['arma', 'Arma'], ['armadura', 'Armadura'], ['reliquia', 'Relíquia']];
export const NV_EPICO = 20;
export const custoEncomenda = (nv, r) => Math.round(valorDe({ n: nv, r, p: 0 }) * 4.4 / 10) * 10;
export const basesDe = (tipo, id) => Object.keys(BASES).filter(k => { const b = BASES[k]; return b.slot === tipo && !b.unico && (!b.de || b.de === id); });
export const custoEstoque = nv => 30 + nv * 6;

// materiais que Tibo vende (bem mais caro do que compra)
export const MATERIAIS = [['minerio', 60], ['essencia', 90], ['nucleo', 420]];

// trocar os bônus de uma peça: cada troca na mesma peça sai mais cara
export const custoEncanto = it => Math.round((30 + it.n * 12) * [0, 0, 1, 1.5, 2.3][it.r] * (1 + (it.e || 0) * .3));
export const encantavel = it => it.r > 1 && !BASES[it.b].unico;
