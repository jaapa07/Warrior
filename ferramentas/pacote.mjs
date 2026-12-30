// Junta o código num arquivo só: node ferramentas/pacote.mjs  (precisa do esbuild e do acorn: npm install)
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import { dirname, join, sep } from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import { createHash } from 'node:crypto'; import { traduz } from './idioma.mjs';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), pede = createRequire(process.env.ESBUILD_DE || join(R, 'package.json')), { build } = pede('esbuild'), acorn = pede('acorn');
const T = {}, Z = {}, A = {}; let MT = {}; for (const f of readdirSync(join(R, 'arte'))) T[f] = statSync(join(R, 'arte', f)).size;
for (const f of readdirSync(join(R, 'medidas'))) { const d = JSON.parse(readFileSync(join(R, 'medidas', f))); if (f === '_mato.json') MT = d; else if (f.startsWith('z_')) Z[f.slice(2, -5)] = d; else if (f[0] !== '_') A[f.slice(0, -5)] = d; }
const falta = Object.keys(A).filter(a => !T[`a_${a}.webp`]).concat(Object.keys(Z).filter(z => !T[`z_${z}_p.webp`])); if (falta.length) { console.error('sem arte:', falta.join(', ')); process.exit(1); }
// o jogo sai em português (warrior.js) e uma vez por dicionário de idiomas/ (warrior.en.js)
const comum = { entryPoints: [join(R, 'src/main.js')], bundle: true, format: 'esm', charset: 'utf8', minify: !process.argv.includes('--legivel'), logLevel: 'warning' }, define = { __TAM__: JSON.stringify(T), __ZONAS__: JSON.stringify(Z), __MATO__: JSON.stringify(MT), __ATORES__: JSON.stringify(A), __ICONES__: readFileSync(join(R, 'medidas/_ui.json'), 'utf8') };
const SAI = ['warrior.js']; await build({ ...comum, outfile: join(R, 'warrior.js'), define: { ...define, __IDIOMA__: '"pt"' } });
for (const f of existsSync(join(R, 'idiomas')) ? readdirSync(join(R, 'idiomas')) : []) {
  const l = f.slice(0, -5), dic = JSON.parse(readFileSync(join(R, 'idiomas', f))), us = new Set(), fonte = join(R, 'src') + sep; SAI.push(`warrior.${l}.js`);
  await build({ ...comum, outfile: join(R, `warrior.${l}.js`), define: { ...define, __IDIOMA__: JSON.stringify(l) }, plugins: [{ name: 'idioma', setup(b) { b.onLoad({ filter: /[\\/]src[\\/].*\.js$/ }, a => ({ contents: traduz(readFileSync(a.path, 'utf8'), a.path.slice(fonte.length).replaceAll(sep, '/'), dic, acorn, us), loader: 'js' })); } }] });
  const sobra = Object.keys(dic).filter(k => !us.has(k)); if (sobra.length) console.log(`${f}: ${sobra.length} textos sem uso, como "${sobra[0].slice(0, 70)}"`);
}
// o endereço do código e do estilo muda junto com o conteúdo, para o navegador não usar versão velha
let H = readFileSync(join(R, 'index.html'), 'utf8'); for (const f of [...SAI, 'estilo.css']) H = H.replace(new RegExp(f.replace('.', '\\.') + '(\\?v=\\w+)?"'), `${f}?v=${createHash('sha1').update(readFileSync(join(R, f))).digest('hex').slice(0, 8)}"`); writeFileSync(join(R, 'index.html'), H);
console.log('ok', (statSync(join(R, 'warrior.js')).size / 1024 | 0) + ' KB de código,', Object.keys(T).length, 'arquivos de arte,', (Object.values(T).reduce((a, b) => a + b, 0) / 1048576).toFixed(1) + ' MB');
