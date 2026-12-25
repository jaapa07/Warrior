// Salvamento no aparelho.
const CH = 'warrior-aurora-1';
export const novoJogo = () => ({
  v: 1, quando: Date.now(), tempo: 0, hora: .36, grupo: ['guerreiro'], ativo: 'guerreiro', herois: {}, lugar: 'vale', pos: null, ouro: 40, coisas: { pocao: 3 }, mochila: [], miss: {}, feitas: [], marcada: null, baus: [], lascas: [], pedras: [], visitados: ['vale'], limpos: {}, luzes: {}, colhidos: {}, chefes: [], sinais: {}, vistos: [], loja: {}, estat: { mortes: 0, quedas: 0, ouro: 0, passos: 0, baus: 0, criticos: 0 }, bestas: {}, cacas: {}, op: { mus: .7, efe: .9, vibra: 1, treme: 1, nums: 1, dif: 1, qual: 0 },
});
export function le() { try { const s = JSON.parse(localStorage.getItem(CH) || 'null'); if (!s || s.v !== 1) return null; const n = novoJogo(); for (const k in n) if (!(k in s)) s[k] = n[k]; s.op = { ...n.op, ...s.op }; s.estat = { ...n.estat, ...s.estat }; return s; } catch { return null; } }
export function grava(S) { try { S.quando = Date.now(); localStorage.setItem(CH, JSON.stringify(S)); return true; } catch { return false; } }
export function apaga() { try { localStorage.removeItem(CH); } catch { /* sem armazenamento */ } }
export const exporta = S => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export function importa(t) { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return s && s.v === 1 && s.herois ? s : null; } catch { return null; } }
