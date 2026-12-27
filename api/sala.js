// Sala do duelo ao vivo: só apresenta dois celulares um ao outro. A luta passa direto entre eles, nunca por aqui.
// Rota aberta de propósito (o jogo não tem login). Por isso: limite por endereço, textos curtos e conferidos, chave para cada lado, e tudo some sozinho em minutos.
import { createHash, randomBytes, randomInt } from 'node:crypto';

const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', VIDA = 900, SITES = new Set(['https://warrior-delta-seven.vercel.app', 'https://jaapa07.github.io']);
const acha = fim => { const k = Object.keys(process.env).find(k => fim.some(f => k.endsWith(f))); return k && process.env[k]; };
const URL_ = () => acha(['KV_REST_API_URL', 'REDIS_REST_URL']), TOKEN = () => acha(['KV_REST_API_TOKEN', 'REDIS_REST_TOKEN']);
async function banco(...cmds) {
  const r = await fetch(URL_().replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { authorization: 'Bearer ' + TOKEN(), 'content-type': 'application/json' }, body: JSON.stringify(cmds), signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('banco ' + r.status); return (await r.json()).map(q => { if (q.error) throw new Error('banco'); return q.result; });
}
const resumo = t => createHash('sha256').update(String(t)).digest('hex').slice(0, 24), chave = () => randomBytes(12).toString('hex');
const boaSdp = t => typeof t === 'string' && t.length < 7000 && t.startsWith('v=0') && /^[\x20-\x7e\r\n]+$/.test(t);

export default async function sala(req, res) {
  const o = req.headers.origin, diz = (n, c) => res.status(n).json(c); res.setHeader('cache-control', 'no-store'); res.setHeader('vary', 'origin'); if (SITES.has(o)) res.setHeader('access-control-allow-origin', o);
  if (req.method === 'OPTIONS') { res.setHeader('access-control-allow-methods', 'GET, POST'); res.setHeader('access-control-allow-headers', 'content-type'); res.setHeader('access-control-max-age', '86400'); return res.status(204).end(); }
  const pronto = !!(URL_() && TOKEN()); if (req.method === 'GET') return diz(200, { ok: pronto ? 1 : 0 }); if (req.method !== 'POST') return diz(405, { erro: 'metodo' }); if (!pronto) return diz(503, { erro: 'fora' });
  if (!/^application\/json/.test(req.headers['content-type'] || '') || (o && !SITES.has(o) && o !== 'https://' + req.headers.host)) return diz(403, { erro: 'pedido' });
  try {
    let b = req.body; if (typeof b === 'string') b = JSON.parse(b); if (!b || typeof b !== 'object') return diz(400, { erro: 'pedido' }); const { a } = b, raro = a === 'cria' || a === 'entra' || a === 've';
    const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim(), lim = `lim:${raro ? 'r' : 'c'}:${resumo(ip + TOKEN())}:${Date.now() / 60000 | 0}`, [n] = await banco(['INCR', lim], ['EXPIRE', lim, 120]); if (n > (raro ? 16 : 120)) return diz(429, { erro: 'calma' });
    if (a === 'cria') {
      for (let i = 0; i < 5; i++) { const s = Array.from({ length: 5 }, () => LETRAS[randomInt(32)]).join(''), k = chave(), [novo] = await banco(['HSETNX', 'sala:' + s, 'h', resumo(k)], ['EXPIRE', 'sala:' + s, VIDA, 'NX'], ['HSETNX', 'sala:' + s, 'm', b.m === 2 ? '2' : '1']); if (novo) return diz(200, { sala: s, chave: k }); } return diz(503, { erro: 'fora' });
    }
    if (typeof b.sala !== 'string' || !/^[0-9A-HJKMNP-TV-Z]{5}$/.test(b.sala)) return diz(400, { erro: 'codigo' }); const S = 'sala:' + b.sala;
    if (a === 've') { const [[ha, m, g]] = await banco(['HMGET', S, 'h', 'm', 'g']); return ha ? g ? diz(409, { erro: 'cheia' }) : diz(200, { m: m === '2' || m === 2 ? 2 : 1 }) : diz(404, { erro: 'codigo' }); }
    if (a === 'entra') {
      if (!boaSdp(b.sdp)) return diz(400, { erro: 'pedido' }); const [ha] = await banco(['EXISTS', S]); if (!ha) return diz(404, { erro: 'codigo' });
      const k = chave(), [vaga] = await banco(['HSETNX', S, 'g', resumo(k)]); if (!vaga) return diz(409, { erro: 'cheia' }); await banco(['HSET', S, 'o', b.sdp], ['EXPIRE', S, VIDA]); return diz(200, { chave: k });
    }
    if (typeof b.chave !== 'string' || b.chave.length !== 24) return diz(403, { erro: 'chave' }); const [[h, g, of, re]] = await banco(['HMGET', S, 'h', 'g', 'o', 'r']), k = resumo(b.chave), dono = k === h; if (!h) return diz(404, { erro: 'codigo' }); if (!dono && k !== g) return diz(403, { erro: 'chave' });
    if (a === 'pega') return diz(200, { sdp: (dono ? of : re) || null });
    if (a === 'responde' && dono) { if (!of || !boaSdp(b.sdp)) return diz(400, { erro: 'pedido' }); const [ok] = await banco(['HSETNX', S, 'r', b.sdp], ['EXPIRE', S, 60]); return diz(ok ? 200 : 409, ok ? { ok: 1 } : { erro: 'cheia' }); }
    return diz(400, { erro: 'pedido' });
  } catch (e) { console.error('sala', e.name); return diz(e instanceof SyntaxError ? 400 : 502, { erro: 'fora' }); }
}
