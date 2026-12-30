// Missões extras: uma por herói, o fio do acampamento, uma busca por terra, a arena que cresce e o livro que não gostou do fim.
import { NPCSX1, LADOX1, CONVERSASX1 } from './extras1.js';
import { NPCSX2, LADOX2, CONVERSASX2 } from './extras2.js';
import { NPCSX3, LADOX3, CONVERSASX3 } from './extras3.js';
import { cava } from './extras0.js';
import { acompanha } from './extras3.js';
import { LADOX4, CONVERSASX4 } from './extras4.js';
import { CAPCL, CONVERSASCL } from './capcl.js';
import { NPCSV, MISSV, CONVV } from './vila.js';
import { NPCSB, MISSB, CONVB } from './bichos.js';
import { NPCSD, MISSD, CONVD } from './desafios.js';
import { MISSA, CONVA } from './antigos.js';
import { MISSH } from './altura.js';

export const NPCSX = {};
for (const N of [NPCSX1, NPCSX2, NPCSX3, NPCSV, NPCSB, ...[NPCSD]]) Object.defineProperties(NPCSX, Object.getOwnPropertyDescriptors(N));
export const LADOX = [...LADOX1, ...LADOX2, ...LADOX3, ...LADOX4, ...CAPCL, ...MISSV, ...MISSB, ...MISSD, ...MISSA, ...MISSH];
export const CONVERSASX = {};
for (const C of [CONVERSASX1, CONVERSASX2, CONVERSASX3, CONVERSASX4, CONVERSASCL, CONVV, CONVB, CONVD, CONVA]) for (const k in C) CONVERSASX[k] = [...(CONVERSASX[k] || []), ...C[k]];
// etapas novas: main.js junta às outras quando tudo já carregou
export const ETAPASX = { cava, acompanha };
