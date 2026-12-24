// Junta o código num arquivo só: node ferramentas/pacote.mjs  (precisa do esbuild: npm install)
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), { buildSync } = createRequire(process.env.ESBUILD_DE || join(R, 'package.json'))('esbuild');
const T = {}, Z = {}, A = {}; for (const f of readdirSync(join(R, 'arte'))) T[f] = statSync(join(R, 'arte', f)).size;
for (const f of readdirSync(join(R, 'medidas'))) { const d = JSON.parse(readFileSync(join(R, 'medidas', f))); if (f.startsWith('z_')) Z[f.slice(2, -5)] = d; else if (f[0] !== '_') A[f.slice(0, -5)] = d; }
const falta = Object.keys(A).filter(a => !T[`a_${a}.webp`]).concat(Object.keys(Z).filter(z => !T[`z_${z}_p.webp`])); if (falta.length) { console.error('sem arte:', falta.join(', ')); process.exit(1); }
buildSync({ entryPoints: [join(R, 'src/main.js')], bundle: true, format: 'esm', charset: 'utf8', minify: !process.argv.includes('--legivel'), outfile: join(R, 'warrior.js'), logLevel: 'warning', define: { __TAM__: JSON.stringify(T), __ZONAS__: JSON.stringify(Z), __ATORES__: JSON.stringify(A), __ICONES__: readFileSync(join(R, 'medidas/_ui.json'), 'utf8') } });
console.log('ok', (statSync(join(R, 'warrior.js')).size / 1024 | 0) + ' KB de código,', Object.keys(T).length, 'arquivos de arte,', (Object.values(T).reduce((a, b) => a + b, 0) / 1048576).toFixed(1) + ' MB');
