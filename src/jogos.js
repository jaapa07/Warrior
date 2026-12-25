// Minijogos por cima da cena: fechadura de anéis, páginas fora de ordem, forja no ponto, canos de vapor, ritmo e pesca.
// minijogo(tipo, opções) devolve o resultado (verdadeiro ou { nota }) ou falso quando o jogador desiste.
import { J, toca } from './ctx.js';
import { sorte, lim } from './tempo.js';
import { imagem } from './carga.js';

const TAU = Math.PI * 2, mistura = L => { const R = L.slice(); for (let i = R.length; i > 1;) { const k = Math.random() * i-- | 0; [R[i], R[k]] = [R[k], R[i]]; } return R; };
const volta = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, $ = (q, r) => r.querySelector(q);
const TEC = ['Space', 'Enter', 'KeyF', 'KeyJ', 'KeyE'];

export function minijogo(tipo, o = {}) {
  return new Promise(ok => {
    const el = document.createElement('div'); el.id = 'jogo'; el.className = 'j-' + tipo; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.titulo || PADRAO[tipo].titulo);
    el.innerHTML = `<div class="cx"><div class="quadro"></div><div class="lado"><h3>${o.titulo || PADRAO[tipo].titulo}</h3><p class="como">${o.dica || PADRAO[tipo].dica}</p><div class="prog" aria-hidden="true"></div><p class="diz" aria-live="polite"></p><button type="button" class="sair">${o.sair || 'Desistir'}</button></div></div>`;
    document.body.append(el); document.body.classList.add('jogando'); let vivo = 1, ult = performance.now(), pad = 0; const q = $('.quadro', el);
    const j = {
      el, q, o, s: 300, t: 0, quadro: null, toque: null, solta: null, diz: v => { $('.diz', el).textContent = v || ''; }, prog: (n, tot) => { $('.prog', el).innerHTML = Array.from({ length: tot }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join(''); },
      tela(prop = 1) { const c = document.createElement('canvas'); q.append(c); const x = c.getContext('2d'), mede = () => { const r = q.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); j.s = Math.max(180, Math.min(r.width, r.height / prop)); j.h = j.s * prop; c.width = Math.round(j.s * d); c.height = Math.round(j.h * d); c.style.width = j.s + 'px'; c.style.height = j.h + 'px'; x.setTransform(d, 0, 0, d, 0, 0); x.lineCap = x.lineJoin = 'round'; }; j.mede = mede; mede(); addEventListener('resize', mede); return x; },
      fim(v, espera = 0) { if (!vivo || j.acabou) return; j.acabou = 1; setTimeout(() => { vivo = 0; removeEventListener('resize', j.mede); removeEventListener('keydown', tecla, true); removeEventListener('keyup', larga, true); el.classList.add('sai'); document.body.classList.remove('jogando'); setTimeout(() => el.remove(), 260); if (J.minijogo === j) J.minijogo = null; ok(v); }, espera); },
    };
    const tecla = e => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); toca('ui_toque'); return j.fim(false); } if (e.target?.closest?.('button') && (e.code === 'Enter' || e.code === 'Space')) return; if (TEC.includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat && !j.acabou) j.toque?.(); } }, larga = e => { if (TEC.includes(e.code)) { e.stopPropagation(); j.solta?.(); } };
    addEventListener('keydown', tecla, true); addEventListener('keyup', larga, true); $('.sair', el).addEventListener('click', () => { toca('ui_toque'); j.fim(false); });
    q.addEventListener('pointerdown', e => { if (j.acabou || e.target.closest('button')) return; e.preventDefault(); const r = q.firstElementChild.getBoundingClientRect(); j.toque?.(e.clientX - r.left, e.clientY - r.top); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) q.addEventListener(n, () => j.solta?.());
    J.minijogo = j; Promise.resolve(JOGOS[tipo](j, o)).then(() => { const f = () => { if (!vivo) return; const a = performance.now(), dt = Math.min(.05, (a - ult) / 1000); ult = a; j.t += dt; const b = navigator.getGamepads?.()?.[0]?.buttons?.[0]?.pressed; if (b && !pad && !j.acabou) j.toque?.(); if (!b && pad) j.solta?.(); pad = b; try { j.quadro?.(dt); } catch (e) { console.error('jogo', tipo, e); return j.fim(true); } requestAnimationFrame(f); }; f(); }).catch(e => { console.error('jogo', tipo, e); j.fim(true); });
  });
}

const PADRAO = {
  fechadura: { titulo: 'Fechadura de anéis', dica: 'Toque quando a trava passar embaixo da seta. Um erro solta o anel de antes.' },
  paginas: { titulo: 'Páginas soltas', dica: 'Toque nas páginas na ordem em que a história aconteceu.' },
  forja: { titulo: 'Na bigorna', dica: 'Bata quando a marca estiver no metal claro.' },
  canos: { titulo: 'Canos de vapor', dica: 'Toque num cano para girar. Leve o vapor até a saída.' },
  ritmo: { titulo: 'No compasso', dica: 'Toque quando cada marca entrar no anel.' },
  pesca: { titulo: 'Puxe com calma', dica: 'Segure para subir, solte para descer. Fique junto do peixe.' },
};

const JOGOS = {
  // três anéis girando, cada um com um pedaço da trava
  async fechadura(j, o) {
    const im = await imagem('fechadura.webp', false), M = im.width / 2, x = j.tela(), vel = o.vel || [1.2, -1.75, 2.35], folga = o.folga || .21, an = vel.map(() => sorte(1.4, 4.9)); let i = 0, er = 0, tr = 0, br = 0, cubo = 0, dentro = 0; j.prog(0, 3); j.im = im;
    const anel = (k, w) => { const s = j.s; x.save(); x.translate(s / 2 + (tr > 0 && k === i ? Math.sin(j.t * 70) * 3 * tr : 0), s / 2); x.rotate(w); x.drawImage(im, (k % 2) * M, (k >> 1) * M, M, M, -s * .47, -s * .47, s * .94, s * .94); x.restore(); };
    j.toque = () => { if (i > 2) return; const a = Math.abs(volta(an[i])); if (a < folga * (1 + Math.min(.6, er * .1))) { an[i] = 0; i++; br = 1; toca(i > 2 ? 'bau' : 'equipar'); j.prog(i, 3); j.diz(['', 'Um.', 'Dois. Falta o de dentro.', 'Abriu.'][i]); if (i > 2) { toca('portal', { forca: .6 }); j.fim({ erros: er }, 1150); } } else { er++; tr = 1; toca('ui_erro'); if (i) { i--; an[i] = sorte(1.6, 4.7); } j.prog(i, 3); j.diz(er > 1 && er % 3 === 0 ? 'Respire. A seta não tem pressa.' : i || er > 1 ? 'Escapou, e o anel de antes soltou.' : 'Escapou.'); } };
    j.vence = () => { for (; i < 3;) { an[i] = 0; j.toque(); } };
    j.quadro = dt => {
      const s = j.s, f = er > 3 ? .8 : 1; for (let k = i; k < 3; k++) an[k] += vel[k] * dt * f * (k === i ? 1 : .35); tr = Math.max(0, tr - dt * 3); br = Math.max(0, br - dt * 1.6); if (i > 2) cubo += dt * 6;
      x.clearRect(0, 0, s, s); x.fillStyle = 'rgba(8,10,9,.55)'; x.beginPath(); x.arc(s / 2, s / 2 + 5, s * .47, 0, TAU); x.fill(); for (let k = 0; k < 3; k++) anel(k, an[k]); anel(3, cubo);
      const g = x.createLinearGradient(s * .1, s * .05, s * .8, s); g.addColorStop(0, 'rgba(255,236,190,.2)'); g.addColorStop(.5, 'rgba(255,236,190,0)'); g.addColorStop(1, 'rgba(6,8,14,.42)'); x.fillStyle = g; x.beginPath(); x.arc(s / 2, s / 2, s * .465, 0, TAU); x.fill();
      const R = [[.8, 1], [.555, .8], [.345, .555]]; for (let k = 0; k < 3; k++) { const m = (R[k][0] + R[k][1]) / 2 * s * .461, lig = k < i ? .55 + br * .45 : k === i ? .5 + .2 * Math.sin(j.t * 5) : 0; if (!lig) continue; x.strokeStyle = k < i ? `rgba(255,214,110,${lig})` : `rgba(255,240,200,${lig * .55})`; x.lineWidth = k < i ? 3 : 2; x.beginPath(); x.arc(s / 2, s / 2, R[k][0] * s * .461 + 2, 0, TAU); x.stroke(); if (k === i) { x.save(); x.translate(s / 2, s / 2); x.rotate(an[k]); const h = x.createRadialGradient(0, -m, 2, 0, -m, s * .11); h.addColorStop(0, 'rgba(255,220,120,.75)'); h.addColorStop(1, 'rgba(255,200,90,0)'); x.fillStyle = h; x.fillRect(-s * .12, -m - s * .12, s * .24, s * .24); x.restore(); } }
      const d = i < 3 && Math.abs(volta(an[i])) < folga; if (d && !dentro) toca('ui_toque', { forca: .35 }); dentro = d; x.fillStyle = d || i > 2 ? '#ffd76a' : '#c8372b'; x.strokeStyle = '#1a120c'; x.lineWidth = 3; x.beginPath(); x.moveTo(s / 2 - 15, 1); x.lineTo(s / 2 + 15, 1); x.lineTo(s / 2, 25 + (d ? 4 : 0)); x.closePath(); x.fill(); x.stroke();
    };
  },

  // folhas embaralhadas: { folhas: [na ordem certa] }
  paginas(j, o) {
    const F = o.folhas, ord = mistura(F.map((_, i) => i)); let L = [], er = 0; if (ord.every((v, i) => v === i)) ord.reverse(); j.q.innerHTML = `<div class="pags">${ord.map((i, k) => `<button type="button" class="pag" data-i="${i}" style="--g:${(k % 2 ? 1 : -1) * (.6 + k % 3 * .5)}deg">${F[i]}<b></b></button>`).join('')}</div>`;
    const B = [...j.q.querySelectorAll('.pag')], pinta = () => { for (const b of B) { const k = L.indexOf(+b.dataset.i); b.classList.toggle('on', k >= 0); $('b', b).textContent = k >= 0 ? k + 1 : ''; b.setAttribute('aria-pressed', k >= 0); } j.prog(L.length, F.length); };
    const escolhe = i => { if (j.acabou || j.ocup) return; const k = L.indexOf(i); if (k >= 0) { L = L.slice(0, k); toca('ui_toque'); return pinta(); } L.push(i); toca('pagina'); pinta(); if (L.length < F.length) return; const n = L.filter((v, i) => v === i).length; if (n === F.length) { j.el.classList.add('certo'); toca('memoria'); j.diz(o.certo || 'Agora faz sentido.'); return j.fim({ erros: er }, 1300); } er++; j.ocup = 1; toca('ui_erro'); j.el.classList.add('errado'); j.diz(n ? `${n} ${n > 1 ? 'páginas estão' : 'página está'} no lugar. O resto, não.` : 'Nenhuma no lugar. Comece de novo.'); setTimeout(() => { j.el.classList.remove('errado'); j.ocup = 0; let c = 0; while (L[c] === c) c++; L = L.slice(0, er > 2 ? Math.max(1, c) : c); if (er > 2 && !L.length) L = [0]; pinta(); }, 1100); };
    for (const b of B) b.addEventListener('click', () => escolhe(+b.dataset.i)); pinta(); j.vence = () => { L = []; for (let i = 0; i < F.length; i++) escolhe(i); };
  },

  // marca que vai e volta sobre o metal: { golpes, icone }
  forja(j, o) {
    const N = o.letras?.length || o.golpes || 5; let n = 0, p = .5, dir = 1, z = sorte(.3, .7), nota = 0, er = 0, cal = 1; j.q.innerHTML = `<div class="forja ${o.letras ? 'letras' : ''}"><div class="peca">${o.letras ? `<b class="ferro">${o.letras[0]}</b>` : J.ui.icone(o.icone || 'i_martelo', 132)}<i class="brasa"></i></div><div class="metal"><i class="quente"></i><i class="ponteiro"></i></div></div>`; const B = $('.metal', j.q), Z = $('.quente', j.q), P = $('.ponteiro', j.q), I = $('.peca', j.q), larg = () => Math.max(.12, .27 - n * .028) * (er > 3 ? 1.3 : 1);
    const arruma = () => { const w = larg(); z = lim(z, w / 2 + .02, .98 - w / 2); Z.style.left = (z - w / 2) * 100 + '%'; Z.style.width = w * 100 + '%'; I.style.setProperty('--k', n / N); j.prog(n, N); };
    j.toque = () => { if (n >= N || j.ocup) return; const w = larg(), d = Math.abs(p - z) / (w / 2); j.el.classList.remove('bate', 'erra'); void B.offsetWidth; if (d <= 1) { n++; nota += 1 - d * .5; cal = 1; j.el.classList.add('bate'); toca('forjar', { tom: .92 + n * .05 }); j.diz(d < .35 ? 'Em cheio.' : 'Boa.'); z = sorte(.16, .84); arruma(); if (o.letras) { const b = $('.ferro', j.q); b.classList.add('pronta'); if (n < N) setTimeout(() => { b.textContent = o.letras[n]; b.classList.remove('pronta'); }, 380); else setTimeout(() => { b.textContent = o.letras; b.classList.add('toda'); }, 380); } if (n >= N) { toca('equipar'); j.diz(nota / N > .85 ? 'Isto vai durar mais que nós.' : 'Pronto. Está de pé.'); j.fim({ nota: nota / N, erros: er }, 1100); } } else { er++; j.el.classList.add('erra'); toca('erro_golpe'); j.diz(['Bateu no frio.', 'Torto. Mais uma.', 'A bigorna reclamou.'][er % 3]); } };
    j.vence = () => { while (n < N) { p = z; j.toque(); } }; arruma(); j.quadro = dt => { p += dir * dt * (.62 + n * .1) * (er > 3 ? .8 : 1); if (p > 1) { p = 1; dir = -1; } if (p < 0) { p = 0; dir = 1; } P.style.left = p * 100 + '%'; cal = Math.max(.45, cal - dt * .12); I.style.setProperty('--c', cal); };
  },

  // encanamento: gire as peças até a saída { cols, lins }
  canos(j, o) {
    const C = o.cols || 5, R = o.lins || 4, x = j.tela(R / (C + .9)), D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; let G, ent, sai, lig = new Set(), gir = 0, venceu = 0; j.prog(0, 0);
    // caminho sorteado da entrada à saída; o resto recebe canos quaisquer
    for (let t = 0; t < 80; t++) { G = Array.from({ length: C * R }, () => null); ent = Math.random() * R | 0; let cx = 0, cy = ent, de = 3, vis = new Set([ent * C]), ok = 0; for (let k = 0; k < 60; k++) { const op = mistura([1, 1, 0, 2, 3]).filter(d => { const nx = cx + D[d][0], ny = cy + D[d][1]; return d !== de && (nx === C && d === 1 || nx >= 0 && nx < C && ny >= 0 && ny < R && !vis.has(ny * C + nx)); }); if (!op.length) break; const d = op[0]; G[cy * C + cx] = [de, d]; if (cx + D[d][0] === C) { sai = cy; ok = 1; break; } cx += D[d][0]; cy += D[d][1]; vis.add(cy * C + cx); de = (d + 2) % 4; } if (ok && vis.size >= C + 2) break; }
    G = G.map((g, i) => { const L = g ? g.slice() : Math.random() < .5 ? [0, 2] : [0, 1]; if (Math.random() < (g ? .22 : .3)) { const e = [0, 1, 2, 3].filter(d => !L.includes(d)); L.push(e[Math.random() * e.length | 0]); } return { L, r: 1 + Math.random() * 3 | 0, a: 0 }; }); for (const g of G) g.a = g.r;
    const bocas = g => g.L.map(d => (d + g.r) % 4), corre = () => { lig = new Set(); const F = []; if (bocas(G[ent * C]).includes(3)) { F.push(ent * C); lig.add(ent * C); } while (F.length) { const i = F.pop(), cx = i % C, cy = i / C | 0; for (const d of bocas(G[i])) { const nx = cx + D[d][0], ny = cy + D[d][1]; if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue; const n = ny * C + nx; if (!lig.has(n) && bocas(G[n]).includes((d + 2) % 4)) { lig.add(n); F.push(n); } } } const f = sai * C + C - 1; if (lig.has(f) && bocas(G[f]).includes(1) && !venceu) { venceu = 1; toca('vapor'); j.diz(o.certo || 'O vapor passou.'); j.fim({ giros: gir }, 1200); } };
    const cel = () => j.s / (C + .9); j.toque = (px, py) => { if (px === undefined || venceu) return; const t = cel(), cx = Math.floor((px - t * .45) / t), cy = Math.floor(py / t); if (cx < 0 || cy < 0 || cx >= C || cy >= R) return; const g = G[cy * C + cx]; g.r++; gir++; toca('equipar', { forca: .35, tom: 1.1 }); corre(); }; j.vence = () => { for (const g of G) g.r = Math.ceil(g.r / 4) * 4; corre(); }; corre();
    j.quadro = dt => {
      const t = cel(), y0 = 0; x.clearRect(0, 0, j.s, j.h); const cano = (ax, ay, bx, by, on) => { for (const [w, c] of [[.36, '#1c120b'], [.28, on ? '#c9682c' : '#7a5236'], [.13, on ? '#ffd08a' : '#b98a62']]) { x.strokeStyle = c; x.lineWidth = t * w; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); } };
      for (let i = 0; i < C * R; i++) { const g = G[i], cx = t * .45 + (i % C + .5) * t, cy = y0 + ((i / C | 0) + .5) * t, on = lig.has(i); g.a += (g.r - g.a) * Math.min(1, dt * 16); x.fillStyle = (i % C + (i / C | 0)) % 2 ? 'rgba(43,33,24,.1)' : 'rgba(43,33,24,.16)'; x.fillRect(cx - t / 2 + 1, cy - t / 2 + 1, t - 2, t - 2); x.save(); x.translate(cx, cy); x.rotate(g.a * Math.PI / 2); x.lineCap = 'butt'; for (const [w, c] of [[.36, '#1c120b'], [.28, on ? '#c9682c' : '#7a5236'], [.13, on ? '#ffd08a' : '#b98a62']]) { x.strokeStyle = c; x.lineWidth = t * w; x.fillStyle = c; x.beginPath(); x.arc(0, 0, t * w / 2, 0, TAU); x.fill(); for (const d of g.L) { x.beginPath(); x.moveTo(0, 0); x.lineTo(D[d][0] * t * .48, D[d][1] * t * .48); x.stroke(); } } for (const d of g.L) { x.save(); x.rotate((d - 0) * Math.PI / 2); x.fillStyle = '#1c120b'; x.fillRect(-t * .23, -t * .5, t * .46, t * .13); x.fillStyle = on ? '#e08a44' : '#94694a'; x.fillRect(-t * .19, -t * .47, t * .38, t * .07); x.restore(); } x.restore(); }
      x.lineCap = 'butt'; cano(-t, (ent + .5) * t, t * .45, (ent + .5) * t, 1); const fx = t * .45 + C * t; cano(fx + t * .05, (sai + .5) * t, j.s + t, (sai + .5) * t, venceu); x.fillStyle = venceu ? '#ffd76a' : '#b3372b'; x.beginPath(); x.moveTo(fx + t * .1, (sai + .5) * t - t * .16); x.lineTo(fx + t * .36, (sai + .5) * t); x.lineTo(fx + t * .1, (sai + .5) * t + t * .16); x.closePath(); x.fill(); x.strokeStyle = '#1c120b'; x.lineWidth = 2; x.stroke();
      for (const i of lig) if (Math.random() < .5) { const cx = t * .45 + (i % C + .5) * t, cy = ((i / C | 0) + .5) * t; x.fillStyle = 'rgba(255,240,210,.35)'; x.beginPath(); x.arc(cx + sorte(-.2, .2) * t, cy + sorte(-.2, .2) * t, t * sorte(.03, .08), 0, TAU); x.fill(); }
    };
  },

  // marcas que chegam ao anel no compasso: { bpm, batidas: 'x.x.xx..', min, som, cor }
  ritmo(j, o) {
    const x = j.tela(.52), B = [], bt = 60 / (o.bpm || 92) / 2, cor = o.cor || '#ffd76a', antes = 1.7; let ac = 0, pas = 0, br = 0, t0 = 1.1, som = 0; [...(o.batidas || 'x...x...x.x.x...x...x...x.x.x.x.')].forEach((c, i) => { if (c !== '.') B.push({ t: t0 + antes + i * bt, f: 0, v: c === 'X' }); }); const N = B.length, min = o.min || .7; j.prog(0, 0);
    const conta = () => { j.diz(`${ac} de ${N}`); }; conta(); j.toque = () => { let m = null; for (const b of B) if (!b.f && Math.abs(b.t - j.t) < .19 && (!m || Math.abs(b.t - j.t) < Math.abs(m.t - j.t))) m = b; if (m) { const d = Math.abs(m.t - j.t); m.f = 1; m.d = d; ac++; br = 1; toca(o.som || 'cristal', { tom: o.notas ? o.notas[ac % o.notas.length] : 1 + (ac % 4) * .12, forca: .8 }); conta(); } else { br = -.6; toca('erro_golpe', { forca: .3 }); } };
    j.vence = () => { ac = N; for (const b of B) b.f = 1; j.t = B[N - 1].t + 1; };
    j.quadro = dt => {
      const s = j.s, h = j.h, cy = h * .52, cx = s * .24, v = (s * .82) / antes; br *= 1 - Math.min(1, dt * 5); x.clearRect(0, 0, s, h); x.strokeStyle = 'rgba(43,33,24,.75)'; x.lineWidth = 34; x.beginPath(); x.moveTo(18, cy); x.lineTo(s - 18, cy); x.stroke(); x.strokeStyle = '#33473f'; x.lineWidth = 28; x.beginPath(); x.moveTo(18, cy); x.lineTo(s - 18, cy); x.stroke();
      for (const b of B) { const px = cx + (b.t - j.t) * v; if (!b.f && j.t - b.t > .2) { b.f = -1; pas++; } if (px < -30 || px > s + 30 || b.f > 0) continue; x.globalAlpha = b.f < 0 ? .3 : 1; x.fillStyle = b.f < 0 ? '#6a5638' : cor; x.strokeStyle = '#1c120b'; x.lineWidth = 3; x.beginPath(); x.arc(px, cy, b.v ? 17 : 13, 0, TAU); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(px - 4, cy - 5, 4, 0, TAU); x.fill(); x.globalAlpha = 1; }
      const R = 25 + Math.max(0, br) * 9; if (br > .05) { x.fillStyle = `rgba(255,224,140,${br * .5})`; x.beginPath(); x.arc(cx, cy, R + 8, 0, TAU); x.fill(); } x.strokeStyle = '#1c120b'; x.lineWidth = 9; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke(); x.strokeStyle = br < -.05 ? '#d8503f' : '#f1d48a'; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.stroke();
      const k = Math.floor((j.t - t0 - antes) / (bt * 2)); if (k > som && k >= 0) { som = k; toca('ui_toque', { forca: .22, tom: .7 }); }
      if (j.t > B[N - 1].t + .5 && !j.acabou) { if (ac / N >= min) { toca('nivel', { forca: .7 }); j.diz(o.certo || `${ac} de ${N}. No compasso.`); j.fim({ nota: ac / N }, 1000); } else if (!j.dn) { j.dn = 1; j.diz(`${ac} de ${N}. Quase. De novo.`); toca('ui_erro'); setTimeout(() => { j.t = 0; ac = 0; som = 0; j.dn = 0; for (const b of B) b.f = 0; conta(); }, 1400); } }
    };
  },

  // o peixe sobe e desce, você acompanha segurando: { forca, nome }
  pesca(j, o) {
    const x = j.tela(1), F = o.forca || 1; let p = .5, v = 0, f = .5, fa = .5, ft = 0, k = .34, seg = 0; j.prog(0, 0); j.toque = () => { seg = 1; }; j.solta = () => { seg = 0; }; let ja = 0; j.vence = () => { ja = 1; };
    j.quadro = dt => {
      if (j.acabou) seg = 0; v += (seg ? 1.9 : -1.7) * dt; v *= 1 - Math.min(1, dt * 1.8); p += v * dt; if (p < .13) { p = .13; v = Math.max(0, v); } if (p > .87) { p = .87; v = Math.min(0, v); } ft -= dt; if (ft < 0) { ft = sorte(.5, 1.5) / F; fa = sorte(.1, .9); } f += (fa - f) * Math.min(1, dt * 1.6 * F); const den = Math.abs(p - f) < .15; if (!j.acabou) k = lim(k + (den ? .17 : -.12 * F) * dt * 1.25, 0, 1);
      const s = j.s, bx = s * .5 - 34, bw = 68, by = 14, bh = s - 28, Y = q => by + bh * (1 - q); x.clearRect(0, 0, s, s); const g = x.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#5fb4c4'); g.addColorStop(1, '#173a55'); x.fillStyle = '#1c120b'; x.beginPath(); x.roundRect(bx - 6, by - 6, bw + 12, bh + 12, 18); x.fill(); x.fillStyle = g; x.beginPath(); x.roundRect(bx, by, bw, bh, 13); x.fill(); x.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 7; i++) { const yy = (i * 47 + j.t * 22) % bh; x.beginPath(); x.arc(bx + 14 + (i * 23 % 42), by + bh - yy, 2 + i % 3, 0, TAU); x.fill(); }
      x.fillStyle = den ? 'rgba(170,240,140,.62)' : 'rgba(241,228,198,.4)'; x.strokeStyle = '#1c120b'; x.lineWidth = 3; x.beginPath(); x.roundRect(bx + 3, Y(p + .13), bw - 6, bh * .26, 9); x.fill(); x.stroke(); x.save(); x.translate(bx + bw / 2, Y(f)); x.scale(Math.sin(j.t * 2) > 0 ? 1 : -1, 1); x.rotate(Math.sin(j.t * 9) * .1); x.fillStyle = o.cor || '#ffb45a'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 17, 9.5, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-14, 0); x.lineTo(-26, -9); x.lineTo(-26, 9); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#1c120b'; x.beginPath(); x.arc(9, -2, 2.4, 0, TAU); x.fill(); x.restore();
      const mx = bx + bw + 24; x.fillStyle = '#1c120b'; x.beginPath(); x.roundRect(mx, by, 22, bh, 9); x.fill(); x.fillStyle = k > .6 ? '#8fd66a' : k > .3 ? '#ffc66a' : '#e0604a'; const hh = (bh - 8) * k; x.beginPath(); x.roundRect(mx + 4, by + 4 + (bh - 8) - hh, 14, hh, 5); x.fill(); if (!j.acabou) { if (k >= 1 || ja) { toca('item'); j.diz('Fisgou.'); j.fim(true, 700); } else if (k <= 0) { toca('ui_erro'); j.diz('Escapou com a isca.'); j.fim(false, 900); } }
    };
  },
};
