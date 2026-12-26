// Troca os textos do código por outro idioma na hora de juntar. O dicionário fica em idiomas/<sigla>.json:
// { "texto em português": "tradução" }. Pedaços variáveis viram {0}, {1}…  "arquivo.js|texto" vale só para aquele arquivo.
export function acha(src, acorn) {
  const L = [], anda = (n, p, k) => {
    if (!n || typeof n.type !== 'string' || /^(Import|ExportAll)/.test(n.type)) return;
    if (n.type === 'Literal' && typeof n.value === 'string') L.push({ ini: n.start, fim: n.end, txt: n.value, t: 's', chave: p?.type === 'Property' && k === 'key' });
    if (n.type === 'TemplateLiteral') { let s = ''; n.quasis.forEach((q, i) => { s += q.value.cooked + (i < n.expressions.length ? `{${i}}` : ''); }); L.push({ ini: n.start, fim: n.end, txt: s, t: 't', ex: n.expressions.map(e => [e.start, e.end]) }); }
    for (const c in n) { if (c === 'type') continue; const v = n[c]; if (Array.isArray(v)) v.forEach(q => q && anda(q, n, c)); else if (v && typeof v === 'object' && v.type) anda(v, n, c); }
  };
  anda(acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' })); return L;
}
export function traduz(src, arq, dic, acorn, usados) {
  const L = acha(src, acorn).filter(q => !q.chave).sort((a, b) => a.ini - b.ini || b.fim - a.fim);
  const de = q => { for (const k of [arq + '|' + q.txt, q.txt]) if (Object.hasOwn(dic, k)) { usados?.add(k); return dic[k]; } };
  const trecho = (a, b) => {
    let r = '', p = a; for (const q of L) { if (q.ini < p || q.fim > b) continue; const e = de(q); if (e === undefined) { if (q.t === 't') { /* os textos de dentro ainda contam */ } continue; }
      r += src.slice(p, q.ini); p = q.fim;
      r += q.t === 's' ? JSON.stringify(e) : '`' + e.split(/(\{\d+\})/).map((s, i) => { if (i % 2 === 0) return s.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${'); const x = q.ex[+s.slice(1, -1)]; if (!x) throw Error(`${arq}: ${s} sobrando em "${e.slice(0, 80)}"`); return '${' + trecho(x[0], x[1]) + '}'; }).join('') + '`'; }
    return r + src.slice(p, b);
  };
  return trecho(0, src.length);
}
