// Salvamento no aparelho: três saves. O primeiro usa a chave antiga, então quem já jogava continua no Save 1.
export const VAGAS = [1, 2, 3];
const CH = n => 'warrior-aurora-' + n;
export let vaga = 1; export const usa = n => { vaga = n; };
export const todos = () => VAGAS.map(n => ({ n, S: le(n) }));
export const ultimo = L => L.filter(v => v.S).sort((a, b) => (b.S.quando || 0) - (a.S.quando || 0))[0];
export const novoJogo = () => ({
  v: 1, quando: Date.now(), tempo: 0, hora: .36, grupo: ['guerreiro'], ativo: 'guerreiro', herois: {}, lugar: 'vale', pos: null, ouro: 40, coisas: { pocao: 3 }, mochila: [], miss: {}, feitas: [], marcada: null, baus: [], lascas: [], pedras: [], visitados: ['vale'], limpos: {}, luzes: {}, colhidos: {}, chefes: [], sinais: {}, vistos: [], loja: {}, treino: {}, rodada: 0, estat: { mortes: 0, quedas: 0, ouro: 0, passos: 0, baus: 0, criticos: 0 }, bestas: {}, cacas: {}, emb: { gasto: 0, f: {}, v: {} }, op: { mus: .7, efe: .9, vibra: 1, treme: 1, nums: 1, dif: 1, qual: 0 },
});
export function le(q = vaga) { try { const s = JSON.parse(localStorage.getItem(CH(q)) || 'null'); if (!s || s.v !== 1) return null; const n = novoJogo(); for (const k in n) if (!(k in s)) s[k] = k === 'emb' ? { gasto: 0, f: {} } : n[k]; s.op = { ...n.op, ...s.op }; s.estat = { ...n.estat, ...s.estat }; return s; } catch { return null; } }
export function grava(S) { try { S.quando = Date.now(); localStorage.setItem(CH(vaga), JSON.stringify(S)); return true; } catch { return false; } }
export function apaga(n) { try { localStorage.removeItem(CH(n)); } catch { /* sem armazenamento */ } }
export const exporta = S => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export function importa(t) { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return s && s.v === 1 && s.herois ? s : null; } catch { return null; } }
// idioma do jogo: a página abre o código certo (index.html); trocar guarda a escolha e abre de novo
export const IDIOMAS = [['pt', 'Português'], ['en', 'English'], ['ja', '日本語'], ['zh', '中文']];
export const CJK = __IDIOMA__ === 'ja' || __IDIOMA__ === 'zh', PONTO = CJK ? '。' : '. ';      // sem espaço entre palavras; o qualificativo vem antes do nome e cada letra pede mais tempo de leitura
export function trocaIdioma(l) { if (l === __IDIOMA__) return; try { localStorage.setItem('warrior-idioma', l); } catch { /* sem armazenamento */ } location.reload(); }
