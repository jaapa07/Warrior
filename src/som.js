// som.js: áudio do RPG com WebAudio. Música sintetizada; efeitos com gravações em camadas (gravado.js)
// e, enquanto o banco de gravações não chega, versões sintetizadas.
import reais, { Banco, AMB_REAL } from './gravado.js';

const MAX_VOZES_EFEITO = 22;   // um toca() = uma voz
const MAX_VOZES_FUNDO = 26;    // notas de música + eventos de ambiente
const FADE = 1.5;              // crossfade de ambiente/música (s)
const ADIANTE = 0.6;           // agendamento antecipado (s)
const ZERO = 0.0001;

const sorte = (a, b) => a + Math.random() * (b - a);
const num = (v, d, min, max) => Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// ---------------------------------------------------------------- buffers gerados

function criaRuido(ctx, cor, seg) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seg);
  const buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, m = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (cor === 'rosa') {
      b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
    } else if (cor === 'marrom') {
      m = (m + 0.02 * w) / 1.02; d[i] = m * 3.5;
    } else d[i] = w;
  }
  // tira a rampa (emenda do laço) e a média (DC)
  const salto = d[n - 1] - d[0];
  let media = 0;
  for (let i = 0; i < n; i++) { d[i] -= salto * i / n; media += d[i]; }
  media /= n;
  for (let i = 0; i < n; i++) d[i] -= media;
  return buf;
}

// impulso de reverberação: reflexões iniciais + cauda que escurece
function criaImpulso(ctx, seg, queda, brilho, preAtraso) {
  const sr = ctx.sampleRate, n = Math.floor(sr * seg), pre = Math.floor(sr * preAtraso);
  const buf = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const x = (i - pre) / (n - pre);
      const a = brilho * (1 - x) + 0.04;
      lp += a * ((Math.random() * 2 - 1) - lp);
      d[i] = lp * Math.pow(1 - x, queda);
    }
    for (let k = 0; k < 7; k++) d[pre + Math.floor(sorte(0, 0.05) * sr)] += sorte(-0.6, 0.6);
  }
  return buf;
}

// corda dedilhada (Karplus-Strong): alaúde e harpa
function criaCorda(ctx, midi) {
  const sr = ctx.sampleRate, f = hz(midi), N = Math.max(2, Math.floor(sr / f));
  const dur = 2.4, n = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  let lp = 0, media = 0;
  for (let i = 0; i < N; i++) { lp += 0.5 * ((Math.random() * 2 - 1) - lp); d[i] = lp; media += lp; }
  for (let i = 0; i < N; i++) d[i] -= media / N;
  const g = Math.pow(10, -3 / (f * 2.6));
  for (let i = N; i < n; i++) d[i] = g * 0.5 * (d[i - N] + d[i - N + 1]);
  let pico = 0;
  for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(d[i]));
  const fim = sr * 0.3;
  for (let i = 0; i < n; i++) d[i] *= (0.8 / (pico || 1)) * Math.min(1, (n - i) / fim);
  return { buf, taxa: f / (sr / (N - 0.5)) };
}

// percussão pré-renderizada: pele (modos com queda de tom) + ruído de ataque
function criaTambor(ctx, p) {
  const sr = ctx.sampleRate, n = Math.floor(sr * p.dur);
  const buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const fases = (p.modos || []).map(() => 0);
  let lp = 0, ant = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let s = 0;
    (p.modos || []).forEach(([f, g, q], k) => {
      fases[k] += 2 * Math.PI * f * (1 + p.queda * Math.exp(-t * 30)) / sr;
      s += Math.sin(fases[k]) * g * Math.exp(-t * q);
    });
    const w = Math.random() * 2 - 1;
    lp += p.filtro * (w - lp);
    const r = p.agudo ? w - ant : lp;
    ant = w;
    s += r * p.ruido * Math.exp(-t * p.qr);
    d[i] = Math.tanh(s * 1.3) * 0.75 * Math.min(1, t * 1500) * Math.min(1, (p.dur - t) * 20);
  }
  return buf;
}

const TAMBORES = {
  taiko:   { dur: 1.1, queda: 0.7, modos: [[58, 1, 4.5], [97, 0.45, 8], [141, 0.2, 12]], ruido: 1.3, filtro: 0.12, qr: 30 },
  tom:     { dur: 0.55, queda: 0.5, modos: [[105, 0.9, 8], [168, 0.35, 14]], ruido: 0.9, filtro: 0.2, qr: 40 },
  bumbo:   { dur: 0.6, queda: 1.6, modos: [[48, 1.1, 8]], ruido: 0.5, filtro: 0.08, qr: 60 },
  aro:     { dur: 0.3, queda: 0.25, modos: [[190, 0.6, 18], [330, 0.25, 30]], ruido: 0.6, filtro: 0.5, qr: 35 },
  chocalho:{ dur: 0.12, queda: 0, ruido: 0.35, filtro: 1, qr: 45, agudo: true },
  prato:   { dur: 2.2, queda: 0, modos: [[3150, 0.05, 2], [4370, 0.04, 2.5], [5880, 0.04, 3]], ruido: 0.4, filtro: 1, qr: 2.4, agudo: true },
  bigorna: { dur: 0.9, queda: 0, modos: [[523, 0.3, 7], [1187, 0.3, 6], [1903, 0.2, 9], [2741, 0.15, 12]], ruido: 0.5, filtro: 0.8, qr: 120 },
};

// ---------------------------------------------------------------- voz (conjunto de nós)

class Voz {
  constructor(som, t, destino, envio, pan = 0, ganho = 1) {
    const c = som.ctx;
    this.som = som; this.c = c; this.t = t; this.fim = t + 0.05;
    this.nos = []; this.fontes = []; this.vivas = 0;
    this.saida = this.no(c.createGain());
    this.saida.gain.value = ganho;
    this.cauda = this.saida;
    if (pan && c.createStereoPanner) {
      const p = this.no(c.createStereoPanner());
      p.pan.value = pan;
      this.saida.connect(p);
      this.cauda = p;
    }
    this.cauda.connect(destino);
    this.envio = envio;
  }
  no(n) { this.nos.push(n); return n; }
  // manda a voz para a reverberação ('sala' ou 'caverna')
  rev(qtd, qual = 'sala') {
    if (!this.envio) return;
    const g = this.no(this.c.createGain());
    g.gain.value = qtd;
    this.cauda.connect(g);
    g.connect(this.envio[qual]);
  }
  fonte(s, ini, fim, deslocamento) {
    this.fontes.push({ s, fim });
    this.vivas++;
    this.fim = Math.max(this.fim, fim);
    s.onended = () => { if (--this.vivas === 0) this.solta(); };
    if (deslocamento === undefined) s.start(ini); else s.start(ini, deslocamento);
    s.stop(fim);
  }
  solta() { for (const n of this.nos) { try { n.disconnect(); } catch (e) { /* já solto */ } } this.nos.length = 0; }
  corta(t) {
    this.saida.gain.setTargetAtTime(0, t, 0.012);
    for (const f of this.fontes) if (f.fim > t + 0.08) { try { f.s.stop(t + 0.08); } catch (e) { /* encerrada */ } }
    this.fim = t;
  }
  // envelope percussivo: ataque, sustentação opcional e queda exponencial
  env(t, dur, g, a = 0.004, seg = 0) {
    const n = this.no(this.c.createGain()), p = n.gain;
    p.value = 0;
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(g, t + a);
    if (seg) p.setValueAtTime(g, t + a + seg);
    p.exponentialRampToValueAtTime(ZERO, t + Math.max(dur, a + seg + 0.01));
    p.setValueAtTime(0, t + Math.max(dur, a + seg + 0.01) + 0.001);
    return n;
  }
  filtro(tipo, f, q = 0.8, destino = this.saida) {
    const n = this.no(this.c.createBiquadFilter());
    n.type = tipo; n.frequency.value = f; n.Q.value = q;
    n.connect(destino);
    return n;
  }
  // saturação suave; devolve a entrada
  sat(quanto = 2, destino = this.saida) {
    const w = this.no(this.c.createWaveShaper());
    w.curve = this.som._curva(quanto);
    w.connect(destino);
    return w;
  }
  // oscilador com envelope, deslize, FM e vibrato
  osc(tipo, f, o = {}) {
    const c = this.c, t = this.t + (o.em || 0), dur = o.dur || 0.2;
    const s = this.no(c.createOscillator());
    if (typeof tipo === 'string') s.type = tipo; else s.setPeriodicWave(tipo);
    s.frequency.setValueAtTime(f, t);
    if (o.ate) s.frequency.exponentialRampToValueAtTime(o.ate, t + (o.desliza || dur));
    if (o.curva) for (const [dt, fr] of o.curva) s.frequency.linearRampToValueAtTime(fr, t + dt);
    if (o.det) s.detune.value = o.det;
    const fim = t + dur + 0.02;
    if (o.fm) {
      const [razao, indice, indiceFim = 0.01] = o.fm;
      const m = this.no(c.createOscillator()), mg = this.no(c.createGain());
      m.frequency.value = f * razao;
      mg.gain.setValueAtTime(f * indice, t);
      mg.gain.exponentialRampToValueAtTime(Math.max(ZERO, f * indiceFim), t + dur);
      m.connect(mg); mg.connect(s.frequency);
      this.fonte(m, t, fim);
    }
    if (o.vib) this.lfo(o.vib[0], o.vib[1], s.frequency, t, fim);
    const e = this.env(t, dur, o.g ?? 0.3, o.a, o.seg);
    s.connect(e); e.connect(o.para || this.saida);
    this.fonte(s, t, fim);
    return s;
  }
  lfo(freq, prof, parametro, ini, fim, tipo = 'sine') {
    const l = this.no(this.c.createOscillator()), g = this.no(this.c.createGain());
    l.type = tipo; l.frequency.value = freq; g.gain.value = prof;
    l.connect(g); g.connect(parametro);
    this.fonte(l, ini, fim);
  }
  // ruído filtrado com envelope
  ruido(o = {}) {
    const t = this.t + (o.em || 0), dur = o.dur || 0.2;
    const s = this.no(this.c.createBufferSource());
    s.buffer = this.som._ruidos[o.cor || 'branco'];
    s.loop = true;
    if (o.taxa) s.playbackRate.value = o.taxa;
    const f = this.filtro(o.tipo || 'lowpass', o.f || 2000, o.q ?? 0.8, o.para || this.saida);
    if (o.ate) {
      f.frequency.setValueAtTime(o.f, t);
      f.frequency.exponentialRampToValueAtTime(o.ate, t + (o.desliza || dur));
    }
    const e = this.env(t, dur, o.g ?? 0.3, o.a, o.seg);
    s.connect(e); e.connect(f);
    this.fonte(s, t, t + dur + 0.02, Math.random() * 1.5);
    return f;
  }
  // modos ressonantes (metal, sino, cristal): [razão, ganho, duração]
  modos(base, lista, o = {}) {
    for (const [r, g, d] of lista) {
      if (base * r < 16000) this.osc('sine', base * r * sorte(0.996, 1.004), { em: o.em, dur: d, g: g * (o.g ?? 1), a: o.a || 0.002, para: o.para });
    }
  }
  // gravação do banco: em, g, taxa, a (entrada), dur (corta com saída suave), f/tipo (filtro), cai (tom desce até)
  am(nome, o = {}) {
    const q = this.som.banco.pega(nome); if (!q) return;
    const t = this.t + (o.em || 0), taxa = Math.min(4, Math.max(.2, (o.taxa || 1) * sorte(.96, 1.04))), s = this.no(this.c.createBufferSource()), g = this.no(this.c.createGain());
    let dur = (q.f - q.i) / taxa; s.buffer = q.b; s.playbackRate.setValueAtTime(taxa, t); if (o.cai) { s.playbackRate.exponentialRampToValueAtTime(taxa * o.cai, t + dur); dur *= 1.18; }
    const n = (o.g ?? 1) * sorte(.92, 1.06), corta = o.dur && o.dur < dur; if (corta) dur = o.dur;
    g.gain.setValueAtTime(o.a ? ZERO : n, t); if (o.a) g.gain.linearRampToValueAtTime(n, t + Math.min(o.a, dur * .5)); if (corta) { g.gain.setValueAtTime(n, t + dur * .6); g.gain.exponentialRampToValueAtTime(ZERO, t + dur); }
    s.connect(g); g.connect(o.f ? this.filtro(o.tipo || 'lowpass', o.f, .7, o.para || this.saida) : o.para || this.saida); this.fonte(s, t, t + dur, q.i);
  }
  // camada da receita sintetizada por baixo da gravada
  velho(nome, r, g) { const s = this.saida, n = this.no(this.c.createGain()); n.gain.value = g; n.connect(s); this.saida = n; RECEITAS[nome](this, r, {}); this.saida = s; }
  // laço de ambiente: devolve o controle de volume
  laco(nome, g) {
    const q = this.som.banco.l[nome]; if (!q) return null; const s = this.no(this.c.createBufferSource()), n = this.no(this.c.createGain());
    s.buffer = q.b; s.loop = true; s.loopStart = q.i; s.loopEnd = q.i + q.d; n.gain.value = g; s.connect(n); n.connect(this.saida); this.fonte(s, this.t, this.t + 1e7, q.i + Math.random() * q.d); return n.gain;
  }
  buffer(buf, o = {}) {
    const t = this.t + (o.em || 0);
    const s = this.no(this.c.createBufferSource());
    s.buffer = buf;
    s.playbackRate.value = o.taxa || 1;
    const g = this.no(this.c.createGain());
    g.gain.value = o.g ?? 1;
    s.connect(g); g.connect(o.para || this.saida);
    this.fonte(s, t, t + buf.duration / (o.taxa || 1));
  }
}

// ---------------------------------------------------------------- efeitos

const SINO = [[1, 1, 1], [2.76, 0.5, 0.7], [5.4, 0.25, 0.45], [8.9, 0.12, 0.25]];
const METAL = [[1, 1, 0.5], [1.47, 0.7, 0.42], [2.09, 0.6, 0.35], [2.56, 0.45, 0.28], [3.9, 0.3, 0.2]];
const VIDRO = [[1, 1, 1.1], [1.006, 0.6, 0.9], [2.32, 0.5, 0.7], [4.25, 0.3, 0.4], [6.63, 0.15, 0.25]];

const sino = (v, f, em, g, dur = 1) => v.modos(f, SINO.map(([r, a, d]) => [r, a, d * dur]), { em, g });
const zunido = (v, em, dur, de, ate, g, q = 1.6) =>
  v.ruido({ em, dur, tipo: 'bandpass', f: de, ate, q, g, a: dur * 0.55 });
const baque = (v, em, de, ate, dur, g, para) =>
  v.osc('sine', de, { em, ate, desliza: dur * 0.6, dur, g, a: 0.003, para });
const estalo = (v, em, g, f = 3000, dur = 0.025, para) =>
  v.ruido({ em, dur, tipo: 'highpass', f, g, a: 0.001, para });
function metais(v, f, em, dur, g) {       // trompa: serras com filtro que abre
  const lp = v.filtro('lowpass', f * 1.5, 1.2);
  lp.frequency.setValueAtTime(f * 1.2, v.t + em);
  lp.frequency.linearRampToValueAtTime(f * 5.5, v.t + em + Math.min(0.14, dur * 0.4));
  lp.frequency.linearRampToValueAtTime(f * 2.2, v.t + em + dur);
  for (const det of [-9, 8]) v.osc('sawtooth', f, { em, dur, g: g * 0.5, a: 0.04, seg: dur * 0.6, det, para: lp, vib: [5.2, f * 0.006] });
  v.osc('triangle', f / 2, { em, dur, g: g * 0.4, a: 0.05, seg: dur * 0.6, para: lp });
}

// cada receita recebe a voz e o fator de tom; reverberação é definida nela
const RECEITAS = {
  ui_toque(v, r) {
    v.modos(540 * r, [[1, 0.6, 0.07], [2.63, 0.3, 0.035]]);
    estalo(v, 0, 0.12, 4500, 0.012);
  },
  ui_confirma(v, r) {
    sino(v, 587 * r, 0, 0.35, 0.3); sino(v, 880 * r, 0.075, 0.4, 0.4);
    estalo(v, 0, 0.1, 5000, 0.012); v.rev(0.15);
  },
  ui_volta(v, r) {
    v.modos(660 * r, [[1, 0.5, 0.11], [2.7, 0.15, 0.05]]);
    v.modos(440 * r, [[1, 0.6, 0.17], [2.7, 0.15, 0.06]], { em: 0.07 });
    v.rev(0.1);
  },
  ui_erro(v, r) {
    const lp = v.filtro('lowpass', 900);
    for (const em of [0, 0.11]) {
      v.osc('square', 155 * r, { em, dur: 0.09, g: 0.3, seg: 0.05, para: lp });
      v.osc('sawtooth', 147 * r, { em, dur: 0.09, g: 0.3, seg: 0.05, para: lp });
    }
  },
  turno(v, r) {
    baque(v, 0, 130 * r, 62 * r, 0.4, 0.6);
    v.ruido({ dur: 0.08, f: 800, g: 0.4 });
    v.osc('sine', 196 * r, { dur: 1.1, g: 0.3, fm: [1.41, 1.6] });
    sino(v, 392 * r, 0.01, 0.18, 0.9); v.rev(0.35);
  },
  passo(v, r) {
    v.ruido({ dur: 0.09, f: 750 * r, g: 0.6, cor: 'rosa' });
    baque(v, 0, 110 * r, 55, 0.08, 0.4);
    v.ruido({ em: 0.035, dur: 0.06, tipo: 'bandpass', f: 2400 * r, g: 0.12 });
    v.rev(0.12);
  },
  golpe_espada(v, r) {
    zunido(v, 0, 0.17, 700 * r, 3800 * r, 0.8);
    estalo(v, 0.11, 0.4);
    v.osc('sine', 1750 * r, { em: 0.11, dur: 0.45, g: 0.16, fm: [1.414, 2.2] });
    v.modos(1180 * r, METAL, { em: 0.11, g: 0.09 });
    baque(v, 0.11, 190 * r, 70, 0.13, 0.4); v.rev(0.22);
  },
  golpe_adaga(v, r) {
    for (const [em, m] of [[0, 1], [0.1, 1.2]]) {
      zunido(v, em, 0.09, 1800 * r * m, 6000 * r * m, 0.7, 2.2);
      estalo(v, em + 0.06, 0.25, 4000);
      v.osc('sine', 3100 * r * m, { em: em + 0.06, dur: 0.14, g: 0.09, fm: [1.73, 1.4] });
      v.ruido({ em: em + 0.06, dur: 0.05, tipo: 'bandpass', f: 1100, g: 0.5 });
    }
    v.rev(0.15);
  },
  golpe_machado(v, r) {
    const s = v.sat(2.5);
    zunido(v, 0, 0.24, 300 * r, 1600 * r, 0.9, 1.2);
    baque(v, 0.17, 170 * r, 48, 0.25, 0.65, s);
    v.ruido({ em: 0.17, dur: 0.13, tipo: 'bandpass', f: 650 * r, q: 2.5, g: 1.1, para: s });
    estalo(v, 0.17, 0.35, 2200);
    v.modos(520 * r, METAL, { em: 0.17, g: 0.09 }); v.rev(0.2);
  },
  golpe_martelo(v, r) {
    const s = v.sat(3);
    zunido(v, 0, 0.3, 180 * r, 900 * r, 0.9, 1);
    baque(v, 0.23, 130 * r, 34, 0.45, 0.7, s);
    v.ruido({ em: 0.23, dur: 0.22, f: 1400, ate: 200, g: 0.7, para: s });
    estalo(v, 0.23, 0.3, 1800);
    v.modos(233 * r, [[1, 0.2, 0.7], [2.31, 0.14, 0.5], [3.87, 0.1, 0.35], [5.2, 0.06, 0.25]], { em: 0.23 });
    v.rev(0.3);
  },
  impacto(v, r) {
    const s = v.sat(2);
    baque(v, 0, 175 * r, 52, 0.18, 0.7, s);
    v.ruido({ dur: 0.11, f: 2200 * r, ate: 300, g: 0.7, para: s });
    estalo(v, 0, 0.3, 2500); v.rev(0.14);
  },
  impacto_pesado(v, r) {
    const s = v.sat(3.5);
    baque(v, 0, 140 * r, 30, 0.6, 0.75, s);
    v.ruido({ dur: 0.35, f: 1800, ate: 120, g: 0.8, cor: 'rosa', para: s });
    estalo(v, 0, 0.45, 1600, 0.04);
    v.ruido({ em: 0.05, dur: 0.6, f: 260, g: 0.6, cor: 'marrom', a: 0.03 });
    v.rev(0.3);
  },
  bloqueio(v, r) {
    estalo(v, 0, 0.55, 2000, 0.03);
    v.modos(305 * r, [[1, 0.3, 0.5], [2.34, 0.26, 0.38], [3.81, 0.2, 0.3], [5.62, 0.14, 0.2], [8.5, 0.08, 0.12]]);
    v.osc('sine', 610 * r, { dur: 0.2, g: 0.2, fm: [1.93, 3] });
    baque(v, 0, 160 * r, 80, 0.14, 0.5);
    v.ruido({ dur: 0.07, tipo: 'bandpass', f: 900, g: 0.5 }); v.rev(0.25);
  },
  critico(v, r) {
    const s = v.sat(3.5);
    zunido(v, 0, 0.14, 500, 6000 * r, 0.8);
    baque(v, 0.12, 190 * r, 28, 0.75, 0.75, s);
    v.ruido({ em: 0.12, dur: 0.4, f: 5000, ate: 200, g: 0.8, para: s });
    estalo(v, 0.12, 0.55, 3000, 0.05);
    v.modos(987 * r, METAL.map(([a, g, d]) => [a, g, d * 2]), { em: 0.12, g: 0.14 });
    sino(v, 1975 * r, 0.14, 0.09, 0.9); v.rev(0.4);
  },
  erro_golpe(v, r) {
    zunido(v, 0, 0.26, 2600 * r, 500 * r, 0.8, 2);
    zunido(v, 0.02, 0.22, 900 * r, 300, 0.35, 1);
    v.rev(0.1);
  },
  fogo(v, r) {
    v.ruido({ dur: 1.1, tipo: 'bandpass', f: 320 * r, ate: 1500 * r, desliza: 0.3, q: 0.7, g: 0.9, a: 0.12, cor: 'rosa' });
    v.ruido({ dur: 1.3, f: 280, g: 0.8, a: 0.08, cor: 'marrom', para: v.sat(2) });
    v.ruido({ dur: 0.5, tipo: 'highpass', f: 3500, g: 0.12, a: 0.1 });
    for (let i = 0; i < 16; i++) estalo(v, sorte(0.05, 0.95), sorte(0.08, 0.3), sorte(1500, 4500), sorte(0.008, 0.025));
    baque(v, 0, 90 * r, 45, 0.4, 0.3); v.rev(0.2);
  },
  gelo(v, r) {
    estalo(v, 0, 0.5, 4000, 0.05);
    v.ruido({ dur: 0.7, tipo: 'highpass', f: 6500, g: 0.22, a: 0.05 });
    [1568, 2093, 2637, 3136, 2349].forEach((f, i) =>
      v.modos(f * r * sorte(0.97, 1.03), VIDRO.slice(0, 3), { em: 0.02 + i * 0.055, g: 0.09 }));
    v.ruido({ dur: 0.18, tipo: 'bandpass', f: 1300, q: 4, g: 0.8 });
    baque(v, 0, 220 * r, 90, 0.15, 0.3); v.rev(0.35, 'caverna');
  },
  raio(v, r) {
    const s = v.sat(5);
    v.ruido({ dur: 0.09, tipo: 'highpass', f: 900, g: 0.9, a: 0.001, para: s });
    for (let i = 0; i < 6; i++) v.ruido({ em: 0.03 + i * sorte(0.03, 0.05), dur: 0.035, tipo: 'bandpass', f: sorte(1200, 5000), q: 1.5, g: 0.7, para: s });
    v.osc('sawtooth', 110 * r, { dur: 0.4, g: 0.22, fm: [7.13, 6, 2], para: s });
    v.ruido({ em: 0.08, dur: 1.2, f: 900, ate: 80, g: 0.9, cor: 'marrom', a: 0.03 });
    baque(v, 0, 120 * r, 35, 0.5, 0.45); v.rev(0.35, 'caverna');
  },
  sombra(v, r) {
    const lp = v.filtro('lowpass', 200, 5);
    lp.frequency.setValueAtTime(150, v.t);
    lp.frequency.exponentialRampToValueAtTime(1500, v.t + 0.5);
    lp.frequency.exponentialRampToValueAtTime(120, v.t + 1.3);
    for (const [f, det] of [[55, -14], [55, 13], [77.8, 0], [110, 6]])
      v.osc('sawtooth', f * r, { dur: 1.3, g: 0.2, a: 0.35, det, ate: f * r * 0.8, para: lp });
    v.ruido({ dur: 0.55, tipo: 'bandpass', f: 500, ate: 2400, q: 3, g: 0.6, a: 0.45 });
    v.osc('sine', 233 * r, { em: 0.4, dur: 0.8, g: 0.14, fm: [2.41, 3], vib: [7, 9] });
    baque(v, 0.45, 80, 32, 0.6, 0.45); v.rev(0.45, 'caverna');
  },
  fumaca(v, r) {
    v.ruido({ dur: 0.8, f: 2600 * r, ate: 350, g: 0.7, a: 0.09, cor: 'rosa' });
    v.ruido({ dur: 0.5, tipo: 'bandpass', f: 4200, ate: 1800, g: 0.14, a: 0.06 });
    baque(v, 0, 120 * r, 60, 0.18, 0.3); v.rev(0.2);
  },
  explosao(v, r) {
    const s = v.sat(4);
    estalo(v, 0, 0.7, 1200, 0.06, s);
    baque(v, 0, 110 * r, 26, 1.1, 0.75, s);
    v.ruido({ dur: 1.4, f: 4000 * r, ate: 90, g: 0.9, cor: 'rosa', para: s });
    v.ruido({ em: 0.06, dur: 1.7, f: 220, g: 0.9, cor: 'marrom', a: 0.05 });
    for (let i = 0; i < 12; i++) v.ruido({ em: sorte(0.15, 1), dur: 0.04, tipo: 'bandpass', f: sorte(700, 3500), g: sorte(0.08, 0.25) });
    v.rev(0.45, 'caverna');
  },
  flecha(v, r) {
    const lp = v.filtro('lowpass', 1800);
    v.osc('sawtooth', 196 * r, { dur: 0.16, g: 0.3, ate: 150 * r, vib: [38, 14], para: lp });
    estalo(v, 0, 0.25);
    v.ruido({ em: 0.03, dur: 0.24, tipo: 'bandpass', f: 4800 * r, ate: 1800, q: 3, g: 0.6, a: 0.06 });
    baque(v, 0.27, 210 * r, 80, 0.11, 0.55);
    v.ruido({ em: 0.27, dur: 0.07, tipo: 'bandpass', f: 800, q: 2, g: 0.8 }); v.rev(0.15);
  },
  espirito(v, r) {
    const bp = v.filtro('bandpass', 900 * r, 1.4);
    for (const [f, det] of [[440, -8], [440, 9], [659, 0]]) {
      v.osc('sawtooth', f * r * 0.8, { dur: 1.5, g: 0.2, a: 0.4, det, curva: [[0.8, f * r], [1.5, f * r * 1.12]], vib: [5.5, 7], para: bp });
      v.osc('sine', f * r, { dur: 1.5, g: 0.07, a: 0.5, det, vib: [4.3, 6] });
    }
    v.ruido({ dur: 1.4, tipo: 'bandpass', f: 1800, ate: 3600, q: 8, g: 0.5, a: 0.6 });
    v.rev(0.65, 'caverna');
  },
  uivo(v, r) {
    const mix = v.no(v.c.createGain());
    const lp = v.filtro('lowpass', 2200);
    for (const [f, q, g] of [[520, 4, 1.6], [1050, 6, 0.9]]) {
      const b = v.filtro('bandpass', f * r, q, v.saida);
      const gg = v.no(v.c.createGain()); gg.gain.value = g;
      mix.connect(gg); gg.connect(b);
    }
    mix.connect(lp);
    const curva = [[0.35, 520 * r], [0.7, 560 * r], [1.25, 530 * r], [1.8, 330 * r]];
    v.osc('sawtooth', 300 * r, { dur: 1.85, g: 0.28, a: 0.18, seg: 1.1, curva, vib: [5.3, 8], para: mix });
    v.osc('triangle', 300 * r, { dur: 1.85, g: 0.22, a: 0.2, seg: 1.1, curva, det: 7 });
    v.ruido({ dur: 1.7, tipo: 'bandpass', f: 1100, q: 2, g: 0.12, a: 0.3, para: mix });
    v.rev(0.6, 'caverna');
  },
  cura(v, r) {
    [523, 659, 784, 988, 1319].forEach((f, i) => sino(v, f * r, i * 0.09, 0.14, 0.9));
    for (const f of [262, 392, 523]) v.osc('triangle', f * r, { dur: 1.3, g: 0.13, a: 0.35, det: sorte(-6, 6), vib: [5, 2] });
    v.ruido({ dur: 1, tipo: 'highpass', f: 7000, g: 0.07, a: 0.4 }); v.rev(0.4);
  },
  buff(v, r) {
    const lp = v.filtro('lowpass', 400, 2);
    lp.frequency.setValueAtTime(300, v.t);
    lp.frequency.exponentialRampToValueAtTime(4000, v.t + 0.55);
    for (const f of [147, 220, 294, 440])
      v.osc('sawtooth', f * r, { dur: 0.9, g: 0.13, a: 0.3, ate: f * r * 1.335, desliza: 0.5, det: sorte(-9, 9), para: lp });
    sino(v, 1175 * r, 0.45, 0.14, 0.7); sino(v, 1760 * r, 0.55, 0.1, 0.6);
    baque(v, 0, 90, 55, 0.3, 0.3); v.rev(0.3);
  },
  debuff(v, r) {
    const lp = v.filtro('lowpass', 1500, 4);
    lp.frequency.setValueAtTime(2000, v.t);
    lp.frequency.exponentialRampToValueAtTime(250, v.t + 0.8);
    for (const f of [311, 330, 440])
      v.osc('sawtooth', f * r, { dur: 0.85, g: 0.15, a: 0.02, ate: f * r * 0.45, vib: [11, 14], para: lp });
    v.osc('sine', 98 * r, { dur: 0.8, g: 0.35, ate: 55 });
    v.ruido({ dur: 0.6, tipo: 'bandpass', f: 1400, ate: 250, q: 3, g: 0.4, a: 0.2 }); v.rev(0.3, 'caverna');
  },
  veneno(v, r) {
    for (let i = 0; i < 13; i++) {
      const f = sorte(180, 520) * r;
      v.osc('sine', f, { em: i * 0.055 + sorte(0, 0.03), dur: sorte(0.05, 0.1), ate: f * 2.4, g: sorte(0.15, 0.35), a: 0.008 });
    }
    v.ruido({ dur: 0.9, tipo: 'bandpass', f: 3800, ate: 2400, q: 1.5, g: 0.22, a: 0.15 });
    v.ruido({ dur: 0.7, f: 500, g: 0.4, a: 0.05, cor: 'marrom' }); v.rev(0.2);
  },
  trompa(v, r) {
    metais(v, 147 * r, 0, 0.5, 0.42); metais(v, 220 * r, 0.42, 1.2, 0.45);
    metais(v, 110 * r, 0.42, 1.2, 0.22); v.rev(0.5, 'caverna');
  },
  vapor(v, r) {
    v.modos(410 * r, METAL, { g: 0.1 });
    estalo(v, 0, 0.3, 1500);
    v.ruido({ em: 0.03, dur: 1.1, tipo: 'highpass', f: 2800 * r, ate: 5500, g: 0.45, a: 0.06, seg: 0.35 });
    v.ruido({ em: 0.03, dur: 0.9, tipo: 'bandpass', f: 1500, ate: 700, q: 1, g: 0.4, a: 0.05, cor: 'rosa' });
    v.rev(0.2);
  },
  assobio(v, r) {                       // três notas iguais, sopradas de longe
    [0, .46, .92].forEach((em, i) => { v.osc('sine', 1180 * r, { em, dur: .34, g: .34, a: .05, seg: .12, curva: [[.07, 1318 * r], [.34, 1296 * r]], vib: [5.4, 11] }); v.osc('sine', 2640 * r, { em: em + .03, dur: .26, g: .035, a: .05 }); v.ruido({ em, dur: .32, tipo: 'bandpass', f: 1500 * r, q: 5, g: .3, a: .04, seg: .1 }); });
    v.rev(0.7, 'caverna');
  },
  sino(v, r) { for (const [k, g, d] of [[1, .3, 3], [2.01, .16, 2.2], [2.99, .09, 1.4]]) sino(v, 196 * k * r, .005, g, d); v.rev(.5, 'caverna'); },
  cristal(v, r) {
    estalo(v, 0, 0.18, 6000, 0.015);
    v.modos(1397 * r, VIDRO, { g: 0.22 });
    v.modos(2093 * r, VIDRO.slice(0, 3), { em: 0.09, g: 0.12 });
    v.modos(2794 * r, VIDRO.slice(0, 2), { em: 0.17, g: 0.07 });
    v.rev(0.5, 'caverna');
  },
  terremoto(v, r) {
    const trem = v.no(v.c.createGain()); trem.gain.value = 0.75; trem.connect(v.sat(2.5));
    v.lfo(9, 0.25, trem.gain, v.t, v.t + 2.2);
    v.ruido({ dur: 2.2, f: 160 * r, g: 1, a: 0.25, seg: 1, cor: 'marrom', para: trem });
    v.ruido({ dur: 2, tipo: 'bandpass', f: 320, q: 1, g: 0.7, a: 0.3, seg: 0.8, cor: 'rosa', para: trem });
    v.osc('sine', 42 * r, { dur: 2.1, g: 0.4, a: 0.3, seg: 1, vib: [6, 7], para: trem });
    for (let i = 0; i < 18; i++) v.ruido({ em: sorte(0.1, 1.7), dur: sorte(0.03, 0.1), tipo: 'bandpass', f: sorte(300, 1800), q: 2, g: sorte(0.2, 0.55) });
    v.rev(0.3, 'caverna');
  },
  turbilhao(v, r) {
    for (const [f, q, vel, g] of [[600, 3, 4.2, 1], [1500, 5, 5.7, 0.6]]) {
      const bp = v.ruido({ dur: 1.6, tipo: 'bandpass', f: f * r, q, g, a: 0.4, seg: 0.5, cor: 'rosa' });
      v.lfo(vel, f * 0.55, bp.frequency, v.t, v.t + 1.6);
    }
    v.ruido({ dur: 1.5, f: 200, g: 0.7, a: 0.5, cor: 'marrom' });
    v.osc('sine', 260 * r, { dur: 1.5, g: 0.08, a: 0.6, ate: 520 * r, vib: [6, 25] });
    v.rev(0.3);
  },
  rugido(v, r) {
    const s = v.sat(4);
    const lp = v.filtro('lowpass', 2600, 0.7, s);
    const boca = v.no(v.c.createGain());
    for (const [f, q, g] of [[420, 3, 1.4], [950, 4, 0.9], [2100, 5, 0.3]]) {
      const b = v.filtro('bandpass', f * r, q, lp);
      const gg = v.no(v.c.createGain()); gg.gain.value = g;
      boca.connect(gg); gg.connect(b);
    }
    for (const [f, det] of [[78, 0], [82, 8], [117, -5]])
      v.osc('sawtooth', f * r * 0.8, { dur: 1.5, g: 0.3, a: 0.12, seg: 0.6, det, curva: [[0.3, f * r * 1.3], [1.5, f * r * 0.6]], fm: [0.31, 0.8, 0.4], para: boca });
    v.ruido({ dur: 1.4, tipo: 'bandpass', f: 700, q: 0.6, g: 0.7, a: 0.15, seg: 0.5, cor: 'rosa', para: boca });
    baque(v, 0, 70 * r, 38, 1.2, 0.35); v.rev(0.4, 'caverna');
  },
  item(v, r) {
    [784, 988, 1175].forEach((f, i) => sino(v, f * r, i * 0.07, 0.2, 0.55));
    estalo(v, 0, 0.12, 5000);
    v.osc('triangle', 392 * r, { dur: 0.45, g: 0.2, a: 0.03 }); v.rev(0.3);
  },
  moeda(v, r) {
    for (const [em, f, g] of [[0, 2217, 0.25], [0.065, 2960, 0.3], [0.13, 2489, 0.12]]) {
      v.modos(f * r, [[1, 1, 0.22], [1.51, 0.5, 0.15], [2.63, 0.3, 0.08]], { em, g });
      estalo(v, em, 0.12, 6000, 0.01);
    }
    v.rev(0.15);
  },
  bau(v, r) {
    // rangido da madeira: serra grave irregular em ressonâncias
    const bp = v.filtro('bandpass', 750, 5);
    v.osc('sawtooth', 38 * r, { dur: 0.55, g: 0.9, a: 0.08, seg: 0.3, curva: [[0.2, 62 * r], [0.35, 45 * r], [0.55, 75 * r]], para: bp });
    bp.frequency.setValueAtTime(600, v.t); bp.frequency.linearRampToValueAtTime(1200, v.t + 0.55);
    baque(v, 0, 190 * r, 80, 0.12, 0.45);
    v.modos(640, METAL, { g: 0.07 });
    baque(v, 0.55, 150 * r, 65, 0.18, 0.5);
    v.ruido({ em: 0.55, dur: 0.1, tipo: 'bandpass', f: 500, q: 2, g: 0.7 });
    [1319, 1760, 2093, 2637].forEach((f, i) => sino(v, f * r, 0.62 + i * 0.07, 0.07, 0.6));
    v.rev(0.3);
  },
  nivel(v, r) {
    [262, 330, 392].forEach((f, i) => metais(v, f * r, i * 0.13, 0.2, 0.3));
    for (const [f, g] of [[523, 0.3], [392, 0.2], [330, 0.2], [131, 0.25]]) metais(v, f * r, 0.4, 1.3, g);
    [1047, 1319, 1568, 2093].forEach((f, i) => sino(v, f * r, 0.42 + i * 0.09, 0.09, 1));
    baque(v, 0.4, 100, 45, 0.6, 0.5);
    v.ruido({ em: 0.4, dur: 1.4, tipo: 'highpass', f: 6000, g: 0.1 }); v.rev(0.4);
  },
  morte(v, r) {
    const lp = v.filtro('lowpass', 900, 3);
    lp.frequency.setValueAtTime(1400, v.t);
    lp.frequency.exponentialRampToValueAtTime(120, v.t + 1.4);
    for (const [f, det] of [[147, -11], [147, 10], [208, 0]])
      v.osc('sawtooth', f * r, { dur: 1.5, g: 0.2, a: 0.03, det, ate: f * r * 0.35, para: lp, vib: [4.5, 4] });
    baque(v, 0, 120, 35, 0.4, 0.55);
    v.ruido({ dur: 0.2, f: 1000, g: 0.5 });
    baque(v, 0.7, 90, 30, 0.7, 0.5);
    v.ruido({ em: 0.7, dur: 0.5, f: 350, g: 0.6, cor: 'marrom' }); v.rev(0.45, 'caverna');
  },
  vitoria(v, r) {
    const nota = (f, em, d, g) => metais(v, f * r, em, d, g);
    nota(392, 0, 0.18, 0.32); nota(392, 0.2, 0.18, 0.32); nota(392, 0.4, 0.18, 0.32); nota(523, 0.6, 0.55, 0.34);
    nota(466, 1.15, 0.28, 0.3); nota(587, 1.45, 0.28, 0.32);
    for (const [f, g] of [[659, 0.28], [523, 0.22], [392, 0.2], [262, 0.2], [131, 0.22]]) nota(f, 1.75, 1.7, g);
    for (const em of [0, 0.6, 1.15, 1.75]) { baque(v, em, 110, 48, 0.5, 0.45); v.ruido({ em, dur: 0.12, f: 900, g: 0.4 }); }
    v.ruido({ em: 1.75, dur: 1.8, tipo: 'highpass', f: 5500, g: 0.14 });
    [1319, 1568, 2093].forEach((f, i) => sino(v, f * r, 1.8 + i * 0.12, 0.08, 1.2));
    v.rev(0.4);
  },
  derrota(v, r) {
    const nota = (f, em, d, g) => metais(v, f * r, em, d, g);
    nota(294, 0, 0.65, 0.3); nota(277, 0.6, 0.65, 0.3); nota(233, 1.2, 0.7, 0.3);
    for (const [f, g] of [[220, 0.3], [175, 0.2], [147, 0.2], [73, 0.25]]) nota(f, 1.85, 1.8, g);
    for (const em of [0, 1.2, 1.85]) baque(v, em, 85, 36, 0.8, 0.45);
    v.rev(0.55, 'caverna');
  },
  ui_abre(v, r) {                       // couro do livro abrindo
    v.ruido({ dur: 0.16, tipo: 'bandpass', f: 500, ate: 1500 * r, q: 1.1, g: 0.6, a: 0.05, cor: 'rosa' });
    baque(v, 0.02, 150 * r, 80, 0.09, 0.3); v.modos(720 * r, [[1, 0.25, 0.1], [2.6, 0.1, 0.05]], { em: 0.06 }); v.rev(0.1);
  },
  pagina(v, r) {                        // folha de pergaminho
    v.ruido({ dur: 0.2, tipo: 'bandpass', f: 1500 * r, ate: 4600, q: 0.9, g: 0.5, a: 0.07 });
    v.ruido({ em: 0.13, dur: 0.1, tipo: 'highpass', f: 3800, g: 0.22, a: 0.01 }); v.rev(0.08);
  },
  fala(v, r) {
    v.osc('triangle', 430 * r * sorte(0.94, 1.06), { dur: 0.05, g: 0.3, a: 0.006 }); v.osc('sine', 860 * r, { dur: 0.03, g: 0.07 });
  },
  equipar(v, r) {                       // correia e fivela
    v.ruido({ dur: 0.12, tipo: 'bandpass', f: 900 * r, ate: 420, q: 1.4, g: 0.6, cor: 'rosa' });
    for (const [em, f, g] of [[0.09, 1650, 0.16], [0.15, 2300, 0.1]]) { v.modos(f * r, METAL, { em, g }); estalo(v, em, 0.18, 4200, 0.014); }
    baque(v, 0.1, 170, 80, 0.12, 0.35); v.rev(0.16);
  },
  forjar(v, r) {                        // três marteladas na bigorna e a têmpera
    for (const [em, g, f] of [[0, 0.7, 830], [0.27, 0.8, 850], [0.56, 1, 815]]) { v.modos(f * r, METAL.map(([a, b, d]) => [a, b, d * 1.7]), { em, g: g * 0.34 }); estalo(v, em, 0.45 * g, 2600, 0.03); baque(v, em, 210, 70, 0.14, 0.55 * g); }
    v.ruido({ em: 0.8, dur: 0.9, tipo: 'highpass', f: 2600, ate: 6500, g: 0.16, a: 0.12 }); v.rev(0.32, 'caverna');
  },
  descanso(v, r) {
    [392, 494, 587, 784, 988].forEach((f, i) => sino(v, f * r, i * 0.16, 0.16, 1.5)); v.osc('sine', 196 * r, { dur: 2.2, g: 0.2, a: 0.4 }); v.osc('sine', 294 * r, { dur: 2.2, g: 0.12, a: 0.6 }); v.rev(0.5);
  },
  memoria(v, r) {                       // lembrança: coro distante e sinos ao contrário
    for (const [f, g] of [[220, 0.16], [277.2, 0.13], [329.6, 0.13], [440, 0.09]]) v.osc('triangle', f * r, { dur: 3.4, g, a: 1.3, vib: [4.6, 2.2] });
    v.ruido({ dur: 1.4, tipo: 'bandpass', f: 700, ate: 3600, q: 3, g: 0.22, a: 1.1, cor: 'rosa' }); [1318, 1109, 880].forEach((f, i) => sino(v, f * r, 1.15 + i * 0.34, 0.13, 2)); v.rev(0.6, 'caverna');
  },
  dialogo(v, r) {
    v.osc('triangle', 520 * r * sorte(0.94, 1.06), { dur: 0.032, g: 0.35, a: 0.004 });
    v.osc('sine', 1040 * r, { dur: 0.022, g: 0.08 });
  },
  portal(v, r) {
    const bp = v.ruido({ dur: 2.1, tipo: 'bandpass', f: 400, ate: 3200, desliza: 1.4, q: 7, g: 1, a: 0.9, cor: 'rosa' });
    v.lfo(7, 250, bp.frequency, v.t, v.t + 2.1);
    for (const f of [110, 165, 220.7])
      v.osc('sine', f * r, { dur: 2, g: 0.2, a: 0.8, ate: f * r * 2, desliza: 1.4, fm: [1.5, 2.5, 0.5], vib: [6, 5] });
    baque(v, 1.35, 130, 34, 0.8, 0.55);
    sino(v, 880 * r, 1.35, 0.14, 1.1); sino(v, 1318 * r, 1.4, 0.09, 1);
    v.rev(0.5, 'caverna');
  },
};

const REAIS = reais({ sino, estalo, baque, metais, zunido });
Object.assign(RECEITAS, { esquiva: RECEITAS.erro_golpe, folhas(v, r) { v.ruido({ dur: .5, tipo: 'bandpass', f: 3200 * r, q: .8, g: .4, a: .12 }); }, porta: RECEITAS.bau, gole: RECEITAS.cura, voz() { /* só existe gravada */ } });
// ganho de equilíbrio das receitas com gravação
const NIVEL_R = {
  bau: 0.84, bloqueio: 3, buff: 1.14, cristal: 2.41, sino: 1.4, critico: 2.4, cura: 1.2, debuff: 1.01, equipar: 1.8, erro_golpe: 1.4, espirito: 0.96,
  esquiva: 1.2, explosao: 1.75, flecha: 1.25, fogo: 0.79, folhas: 0.41, forjar: 1.16, fumaca: 0.87, gelo: 1.5, gole: 1.63, golpe_adaga: 1.8,
  golpe_espada: 1.35, golpe_machado: 0.95, golpe_martelo: 0.95, impacto: 2, impacto_pesado: 2.3, item: 1.37, moeda: 1.02, morte: 1, nivel: 0.91, pagina: 0.78,
  passo: 0.9, porta: 0.85, portal: 0.75, raio: 1.36, rugido: 2.31, sombra: 1.16, terremoto: 0.71, turbilhao: 0.94, ui_abre: 0.87, ui_confirma: 0.99,
  ui_erro: 1.3, ui_toque: 2.93, ui_volta: 2.3, uivo: 1.45, vapor: 1.2, veneno: 0.81, voz: 1,
};

// ganho de equilíbrio (medido com sons/teste.cjs)
const NIVEL = {
  ui_toque: 2.51, ui_confirma: 0.74, ui_volta: 0.79, ui_erro: 0.5, turno: 1.3, passo: 2.89, golpe_espada: 2.91,
  golpe_adaga: 4.2, golpe_machado: 1.02, golpe_martelo: 0.67, impacto: 3.51, impacto_pesado: 1.27, bloqueio: 3.28, critico: 0.73,
  erro_golpe: 1.7, fogo: 1.3, gelo: 1.9, raio: 2.52, sombra: 1.04, fumaca: 1.3, explosao: 0.99,
  flecha: 2.95, espirito: 1.19, uivo: 0.46, cura: 1.08, buff: 1.61, debuff: 1.48, veneno: 1.42,
  trompa: 0.83, assobio: 1.05, vapor: 0.84, cristal: 1.33, sino: 1.2, terremoto: 0.52, turbilhao: 1.3, rugido: 0.69, item: 1.2,
  moeda: 1.43, bau: 1.32, nivel: 0.93, morte: 0.92, vitoria: 0.97, derrota: 0.78, dialogo: 2.68,
  esquiva: 1.1, folhas: 1, porta: 1, gole: 1, voz: 1,
  portal: 0.82, ui_abre: 1.6, pagina: 1.7, fala: 2.3, equipar: 1.8, forjar: 0.9, descanso: 1, memoria: 1.1,
};

// quanto a música abaixa em cada impacto forte (ganho mínimo, duração)
const DUCK = {
  impacto_pesado: [0.55, 0.3], critico: [0.45, 0.45], explosao: [0.45, 0.7], raio: [0.55, 0.4],
  terremoto: [0.5, 1.4], rugido: [0.55, 1], golpe_martelo: [0.65, 0.3], morte: [0.55, 1],
  nivel: [0.35, 1.6], vitoria: [0.25, 3], derrota: [0.25, 3],
};

// ---------------------------------------------------------------- ambientes

// fonte contínua de ruído com filtro e oscilação lenta de volume/frequência
function leito(v, o) {
  const s = v.no(v.c.createBufferSource());
  s.buffer = v.som._ruidos[o.cor || 'rosa'];
  s.loop = true;
  const f = v.filtro(o.tipo || 'lowpass', o.f, o.q ?? 0.7);
  const g = v.no(v.c.createGain());
  g.gain.value = o.g;
  s.connect(g); g.connect(f);
  v.fonte(s, v.t, v.t + 1e7, Math.random() * 3);
  if (o.lg) v.lfo(o.lg[0], o.g * o.lg[1], g.gain, v.t, v.t + 1e7);
  if (o.lf) v.lfo(o.lf[0], o.lf[1], f.frequency, v.t, v.t + 1e7);
}

// base: nós contínuos; eventos: [intervaloMin, intervaloMax, desenho]
const CENARIOS = {
  mar: {
    base(v) {
      leito(v, { cor: 'marrom', f: 320, g: 0.42, lg: [0.115, 0.7], lf: [0.115, 110] });
      leito(v, { tipo: 'bandpass', f: 900, q: 0.7, g: 0.12, lg: [0.115, 0.92], lf: [0.09, 380] });
      leito(v, { cor: 'branco', tipo: 'highpass', f: 3800, g: 0.016, lg: [0.145, 0.95] });
    },
    eventos: [
      [6, 13, v => {   // onda quebrando
        v.ruido({ dur: sorte(1.8, 2.8), tipo: 'lowpass', f: sorte(900, 1700), q: 0.5, g: sorte(0.16, 0.28), a: sorte(0.7, 1.1) });
        v.ruido({ em: 0.8, dur: 1.6, tipo: 'highpass', f: 3000, q: 0.5, g: 0.05, a: 0.5 }); v.rev(0.3);
      }],
      [7, 18, v => {   // gaivotas
        const f = sorte(1250, 1750), n = 2 + Math.floor(Math.random() * 4);
        for (let i = 0; i < n; i++) v.osc('triangle', f * sorte(0.95, 1.08), { em: i * 0.24, dur: 0.2, ate: f * 0.68, g: 0.05 * (1 - i * 0.12), a: 0.03, vib: [24, 50] });
        v.rev(0.7);
      }],
      [8, 20, v => {   // madeira do píer rangendo
        const f = sorte(85, 130); v.osc('sawtooth', f, { dur: sorte(0.35, 0.7), ate: f * sorte(0.75, 1.2), g: 0.025, a: 0.12, vib: [11, 6] }); v.rev(0.2);
      }],
    ],
  },
  castelo: {
    base(v) {
      leito(v, { tipo: 'bandpass', f: 420, q: 1.1, g: 0.3, lg: [0.09, 0.6], lf: [0.063, 180] });
      leito(v, { tipo: 'bandpass', f: 950, q: 6, g: 0.1, lg: [0.14, 0.9], lf: [0.05, 260] });
      leito(v, { cor: 'marrom', f: 230, g: 0.22, lg: [0.7, 0.3] });
    },
    eventos: [
      [0.04, 0.35, v => estalo(v, 0, sorte(0.02, 0.14), sorte(1200, 4000), sorte(0.006, 0.03))],
      [2, 6, v => { v.ruido({ dur: 0.12, tipo: 'bandpass', f: sorte(500, 900), q: 2, g: 0.3 }); estalo(v, 0.02, 0.12); v.rev(0.2); }],
    ],
  },
  forja: {
    base(v) {
      leito(v, { cor: 'marrom', f: 130, g: 0.65, lg: [0.23, 0.35] });
      leito(v, { cor: 'marrom', tipo: 'bandpass', f: 300, q: 1.5, g: 0.3, lg: [0.41, 0.6], lf: [0.17, 90] });
      leito(v, { tipo: 'highpass', f: 4000, g: 0.025, lg: [0.11, 0.8] });
    },
    eventos: [
      [0.25, 1.1, v => { const f = sorte(60, 150); v.osc('sine', f, { dur: sorte(0.08, 0.2), ate: f * 2.2, g: sorte(0.08, 0.2), a: 0.02 }); }],
      [3, 7.5, v => {  // marteladas distantes
        const lp = v.filtro('lowpass', 1700), f = sorte(480, 560);
        const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          v.modos(f, [[1, 0.09, 0.6], [2.27, 0.07, 0.4], [3.61, 0.04, 0.25]], { em: i * 0.52, para: lp });
          baque(v, i * 0.52, 140, 70, 0.1, 0.12, lp);
        }
        v.rev(0.9, 'caverna');
      }],
    ],
  },
  floresta: {
    base(v) {
      leito(v, { cor: 'branco', tipo: 'bandpass', f: 1100, q: 1.2, g: 0.045, lg: [3.1, 0.35], lf: [5.3, 250] });
      leito(v, { cor: 'branco', tipo: 'bandpass', f: 2600, q: 2, g: 0.02, lg: [4.7, 0.5], lf: [7.9, 500] });
      leito(v, { tipo: 'highpass', f: 3200, g: 0.04, lg: [0.13, 0.9] });
      leito(v, { cor: 'marrom', f: 400, g: 0.14, lg: [0.07, 0.6] });
    },
    eventos: [
      [3, 8, v => {   // canto de pássaro
        const f = sorte(2200, 3800), n = 2 + Math.floor(Math.random() * 4), passo = sorte(0.09, 0.18);
        const sobe = Math.random() < 0.5 ? 1.3 : 0.75;
        for (let i = 0; i < n; i++) v.osc('sine', f * sorte(0.92, 1.08), { em: i * passo, dur: passo * 0.7, ate: f * sobe, g: 0.07, a: 0.015, vib: [28, 90] });
        v.rev(0.5);
      }],
      [1.5, 5, v => v.ruido({ dur: sorte(0.3, 0.8), tipo: 'bandpass', f: sorte(2500, 5000), q: 0.8, g: sorte(0.04, 0.1), a: 0.15 })],
    ],
  },
  salao: {
    base(v) {
      leito(v, { cor: 'marrom', f: 170, g: 0.3, lg: [0.05, 0.4] });
      leito(v, { tipo: 'bandpass', f: 600, q: 3, g: 0.045, lg: [0.08, 0.8], lf: [0.031, 150] });
    },
    eventos: [
      [0.7, 2.6, v => {   // gota
        const f = sorte(700, 1500);
        v.osc('sine', f, { dur: 0.09, ate: f * 1.9, g: sorte(0.07, 0.18), a: 0.002 });
        estalo(v, 0, 0.03, 3000, 0.008); v.rev(0.9, 'caverna');
      }],
      [4, 9, v => {       // cristais tilintando
        const escala = [1760, 2093, 2349, 2794, 3136];
        for (let i = 0; i < 3; i++) v.modos(escala[Math.floor(Math.random() * 5)], VIDRO.slice(0, 3), { em: i * sorte(0.12, 0.3), g: sorte(0.015, 0.04) });
        v.rev(0.8, 'caverna');
      }],
    ],
  },
  neve: {
    base(v) {
      leito(v, { tipo: 'bandpass', f: 500, q: 0.9, g: 0.5, lg: [0.11, 0.55], lf: [0.077, 230] });
      leito(v, { tipo: 'bandpass', f: 780, q: 14, g: 0.45, lg: [0.19, 0.8], lf: [0.093, 250] });
      leito(v, { tipo: 'bandpass', f: 1300, q: 18, g: 0.2, lg: [0.13, 0.9], lf: [0.059, 350] });
      leito(v, { cor: 'branco', tipo: 'highpass', f: 5000, g: 0.02, lg: [0.27, 0.7] });
    },
    eventos: [
      [3, 7, v => {    // rajada
        const f = sorte(400, 700);
        v.ruido({ dur: 2.8, tipo: 'bandpass', f, ate: f * sorte(1.6, 2.2), desliza: 1.4, q: 5, g: 0.45, a: 1.3, cor: 'rosa' });
        v.rev(0.3);
      }],
    ],
  },
  sombrio: {
    base(v) {
      const lp = v.filtro('lowpass', 320, 4);
      v.lfo(0.041, 140, lp.frequency, v.t, v.t + 1e7);
      for (const [f, g] of [[36.71, 0.14], [36.95, 0.14], [55, 0.07], [77.78, 0.045]]) {
        const o = v.no(v.c.createOscillator()), gg = v.no(v.c.createGain());
        o.type = 'sawtooth'; o.frequency.value = f; gg.gain.value = g;
        o.connect(gg); gg.connect(lp);
        v.fonte(o, v.t, v.t + 1e7);
      }
      leito(v, { tipo: 'bandpass', f: 1500, q: 9, g: 0.035, lg: [0.07, 0.9], lf: [0.043, 500] });
    },
    eventos: [
      [6, 12, v => { baque(v, 0, 62, 34, 1.4, 0.3); v.ruido({ dur: 1.2, f: 250, g: 0.25, cor: 'marrom', a: 0.1 }); v.rev(0.7, 'caverna'); }],
      [7, 15, v => {
        const f = sorte(600, 900);
        v.osc('sine', f, { dur: 3, ate: f * 0.94, g: 0.025, a: 1.4, fm: [1.007, 0.5, 0.4] });
        v.rev(0.9, 'caverna');
      }],
    ],
  },
};
// lugares que ganharam ambiente próprio usam como base o parente sintetizado mais próximo
Object.assign(CENARIOS, { campo: CENARIOS.floresta, cidade: CENARIOS.castelo, caverna: CENARIOS.sombrio, biblioteca: CENARIOS.salao });
// quanto da base sintetizada fica por baixo das gravações
const BASE_R = { campo: 0, floresta: 0, cidade: 0, castelo: 0, mar: .7, forja: .6, neve: .4, caverna: .55, salao: .8, biblioteca: .25, sombrio: .9 };
const NIVEL_AMB = { campo: 1.11, cidade: 0.92, caverna: 0.55, biblioteca: 0.84,  castelo: 0.92, forja: 0.56, floresta: 1.11, salao: 0.84, neve: 1, sombrio: 0.55, mar: 0.52 };

// ---------------------------------------------------------------- música

// acorde "Dm" -> notas MIDI a partir da oitava 3; "_" sustenta nota na melodia
const BASES = { C: 48, 'C#': 49, Db: 49, D: 50, Eb: 51, E: 52, F: 53, 'F#': 54, G: 43, Ab: 44, A: 45, Bb: 46, B: 47 };
function acorde(nome) {
  const m = /^([A-G][b#]?)(m|sus|dim)?$/.exec(nome);
  const r = BASES[m[1]];
  const terca = m[2] === 'm' || m[2] === 'dim' ? 3 : m[2] === 'sus' ? 5 : 4;
  return [r, r + terca, r + (m[2] === 'dim' ? 6 : 7)];
}
const NOTAS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
// melodia de um compasso: "d5:2 f5 e5 -:1" (nota[#|b]oitava:tempos, "-" = pausa)
function melodia(texto) {
  let t = 0;
  const saida = [];
  for (const p of texto.trim().split(/\s+/)) {
    const [n, d] = p.split(':');
    const dur = d ? Number(d) : 1;
    if (n !== '-') {
      const m = /^([a-g])([#b]?)(\d)$/.exec(n);
      saida.push([t, 12 * (Number(m[3]) + 1) + NOTAS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), dur]);
    }
    t += dur;
  }
  return saida;
}

// instrumentos: cada um cria uma voz na camada de música
const INSTR = {
  cordas(k, t, m, d, g) {
    const v = k.voz(t, 'cordas');
    for (const det of [-11, 10]) v.osc('sawtooth', hz(m), { dur: d * 1.15 + 0.25, g: g * 0.5, a: Math.min(0.5, d * 0.3), seg: d * 0.6, det: det + sorte(-3, 3), para: k.bancos.cordas, vib: [sorte(4.6, 5.6), hz(m) * 0.004] });
  },
  coro(k, t, m, d, g) {
    const v = k.voz(t, 'coro');
    for (const det of [-14, 12]) v.osc('sawtooth', hz(m), { dur: d * 1.15 + 0.35, g: g * 0.5, a: Math.min(0.7, d * 0.35), seg: d * 0.55, det, para: k.bancos.coro, vib: [sorte(4.8, 6), hz(m) * 0.008] });
  },
  metal(k, t, m, d, g) {
    const v = k.voz(t);
    v.rev(0.3);
    metais(v, hz(m), 0, d + 0.12, g);
  },
  stac(k, t, m, d, g) {     // cordas curtas do ostinato
    const v = k.voz(t);
    const lp = v.filtro('lowpass', hz(m) * 7, 1.5);
    lp.frequency.setValueAtTime(hz(m) * 9, t);
    lp.frequency.exponentialRampToValueAtTime(hz(m) * 2, t + d);
    for (const det of [-8, 7]) v.osc('sawtooth', hz(m), { dur: d, g: g * 0.5, a: 0.008, det, para: lp });
    v.rev(0.15);
  },
  baixo(k, t, m, d, g) {
    const v = k.voz(t);
    const lp = v.filtro('lowpass', 380, 1);
    v.osc('sawtooth', hz(m), { dur: d, g: g * 0.7, a: 0.02, seg: d * 0.5, para: lp });
    v.osc('sine', hz(m), { dur: d, g: g * 0.7, a: 0.02, seg: d * 0.5 });
  },
  harpa(k, t, m, d, g) {
    const v = k.voz(t), c = k.som._corda(m);
    v.buffer(c.buf, { g, taxa: c.taxa });
    v.rev(0.3);
  },
  flauta(k, t, m, d, g) {
    const v = k.voz(t), f = hz(m);
    const a = Math.min(0.12, d * 0.3);
    v.osc('triangle', f, { dur: d + 0.2, g: g * 0.7, a, seg: d * 0.65, vib: [5.1, f * 0.008] });
    v.osc('sine', f * 2, { dur: d + 0.1, g: g * 0.16, a, seg: d * 0.5, vib: [5.1, f * 0.016] });
    v.ruido({ dur: d, tipo: 'bandpass', f: f * 2, q: 3, g: g * 0.25, a, seg: d * 0.5 });
    v.rev(0.45);
  },
  sino(k, t, m, d, g) {
    const v = k.voz(t);
    v.modos(hz(m), [[1, g, 2.4], [2.0, g * 0.5, 1.6], [2.76, g * 0.3, 1], [5.4, g * 0.12, 0.5]]);
    v.rev(0.6, 'caverna');
  },
  tambor(k, t, nome, g) {
    const v = k.voz(t);
    v.buffer(k.som._tambor(nome), { g, taxa: sorte(0.97, 1.03) });
    v.rev(nome === 'taiko' ? 0.35 : 0.18);
  },
};

// padrão de percussão em semicolcheias: "x" forte, "o" fraco
function bateria(x, nome, padrao, g) {
  for (let i = 0; i < padrao.length; i++) {
    const c = padrao[i];
    if (c === 'x' || c === 'o') x.tambor(i / 4, nome, c === 'x' ? g : g * 0.5);
  }
}

// Cada peça: andamento, compasso, harmonia (um acorde por compasso, >= 32),
// melodias por seção de 8 compassos e a orquestração.
const PECAS = {
  titulo: {
    bpm: 58, tempos: 4,
    harmonia: 'Dm Bb F C Dm Gm Bb A  Dm F C Gm Bb F Gm A  F C Dm Bb F C Bb A  Dm Bb Gm A Bb C Dsus Dm',
    temas: {
      1: ['a4:3 d5', 'f5:2 e5 d5', 'c5:3 a4', 'g4:4', 'a4:2 d5 f5', 'g5:3 f5', 'f5:2 d5:2', 'e5:4'],
      2: ['a5:2 g5 f5', 'e5:3 c5', 'f5:2 a5:2', 'd5:4', 'c5:2 f5 a5', 'g5:3 e5', 'd5:2 f5:2', 'c#5:4'],
      3: ['d5:3 a4', 'bb4:2 d5:2', 'g5:3 f5', 'e5:4', 'f5:2 g5 a5', 'g5:2 e5:2', 'd5:4', 'd5:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.coro(0, r + 12, 4, 0.13); x.coro(0, t + 12, 4, 0.11); x.coro(0, q + 12, 4, 0.11);
      x.cordas(0, r - 12, 4, 0.16); x.cordas(0, q - 12, 4, 0.1);
      if (x.sec >= 1) { x.cordas(0, t + 24, 4, 0.05); x.baixo(0, r - 12, 3.8, 0.15); }
      if (x.sec === 2) [r, q, r + 12, t + 12, q + 12, t + 12, r + 12, q].forEach((n, i) => x.harpa(i / 2, n + 12, 0.5, 0.2));
      for (const [b, m, d] of x.tema) (x.sec === 1 ? x.metal : x.flauta)(b, m - (x.sec === 1 ? 12 : 0), d, x.sec === 1 ? 0.14 : 0.2);
      if (x.i % 8 === 0) x.tambor(0, 'taiko', 0.45);
      if (x.i % 8 === 7) { x.tambor(3, 'taiko', 0.2); x.tambor(3.5, 'taiko', 0.3); }
    },
  },
  mapa: {
    bpm: 92, tempos: 4,
    harmonia: 'D C G D D C Em A  Bm G D A Bm G Asus A  D F#m G D Em C G A  G A D Bm G A Dsus D',
    temas: {
      0: ['a4:1.5 d5:0.5 f#5:2', 'e5 d5 c5:2', 'b4:1.5 c5:0.5 d5:2', 'a4:4', '-:4', '-:4', 'g4 b4 e5:2', 'c#5:3 -'],
      1: ['d5:2 f#5:2', 'g5:1.5 f#5:0.5 d5:2', 'f#5 e5 d5:2', 'e5:4', 'd5 e5 f#5 b4', 'd5:3 b4', 'a4:2 d5:2', 'c#5:4'],
      3: ['b4 d5 g5:2', 'a5:1.5 g5:0.5 e5:2', 'f#5:2 d5 a4', 'b4:3 -', 'g4 b4 d5 g5', 'e5:2 c#5:2', 'd5:4', 'd5:2 -:2'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      const arp = [r, q, r + 12, t + 12, q + 12, t + 12, r + 12, q];
      arp.forEach((n, i) => x.harpa(i / 2, n + 12, 0.5, i % 4 === 0 ? 0.27 : 0.17));
      x.baixo(0, r - 12, 1.8, 0.14); x.baixo(2, q - 12, 1.8, 0.1);
      if (x.sec > 0) { x.cordas(0, t + 12, 4, 0.08); x.cordas(0, q + 12, 4, 0.07); }
      for (const [b, m, d] of x.tema) x.flauta(b, m, d, 0.17);
      if (x.sec > 0) {
        bateria(x, 'aro', 'x.....o.x...o...', 0.22);
        bateria(x, 'chocalho', '..o...o...o...o.', 0.2);
      }
    },
  },
  batalha: {
    bpm: 118, tempos: 4,
    harmonia: 'Em Em C D Em Em C B  Em G D Am Em C Am B  Am Am Em Em F F B B  Em C G D Am C B B',
    temas: {
      1: ['e4:1.5 g4:0.5 b4:2', 'd5:2 b4:2', 'a4:1.5 f#4:0.5 d4:2', 'e4:3 -', 'g4 a4 b4:2', 'c5:2 g4:2', 'a4 c5 e5:2', 'd#5:4'],
      3: ['b4:2 e5:2', 'e5 d5 c5:2', 'd5:3 b4', 'a4:4', 'c5:2 e5:2', 'g5:2 e5:2', 'f#5:4', 'd#5:2 b4:2'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      [0, 0, 12, 0, 7, 0, 10, 7].forEach((n, i) => x.stac(i / 2, r - 12 + n, 0.45, i % 2 ? 0.14 : 0.2));
      bateria(x, 'taiko', 'x.....x...x.....', 0.5);
      bateria(x, 'tom', x.i % 4 === 3 ? '..o.x..o.ox.xxxx' : '...o..o.....x.o.', 0.35);
      bateria(x, 'chocalho', 'ooxoooxoooxoooxo', 0.2);
      if (x.sec >= 1) { x.metal(0, r, 0.5, 0.12); x.metal(0, q, 0.5, 0.09); x.metal(2.5, t, 0.3, 0.08); bateria(x, 'aro', '....x.......x...', 0.3); }
      if (x.sec === 2) { x.coro(0, r + 12, 4, 0.11); x.coro(0, q + 12, 4, 0.09); }
      else { x.cordas(0, t + 12, 4, 0.06); }
      for (const [b, m, d] of x.tema) { x.metal(b, m, d, 0.17); if (x.sec === 3) x.cordas(b, m + 12, d, 0.08); }
    },
  },
  elite: {
    bpm: 136, tempos: 4,
    harmonia: 'Cm Cm Db Cm Cm Cm Ab Bb  Cm Eb Db Cm Fm Db Bb G  Fm Fm Cm Cm Db Db G G  Cm Ab Fm G Ab Bb Db G',
    temas: {
      1: ['c4:0.75 c4:0.75 db4:2.5', 'eb4:2 g4:2', 'f4:1.5 db4:0.5 ab3:2', 'c4:4', 'f4:2 ab4:2', 'ab4:1.5 f4:0.5 db4:2', 'd4:2 f4:2', 'g4:4'],
      2: ['c5:3 ab4', 'f4:4', 'g4:3 eb4', 'c4:4', 'db5:3 c5', 'ab4:4', 'b4:2 d5:2', 'g5:4'],
      3: ['g4 c5 eb5:2', 'eb5:1.5 c5:0.5 ab4:2', 'f4 ab4 c5:2', 'b4:4', 'c5:2 eb5:2', 'd5:2 f5:2', 'f5:1.5 db5:0.5 ab4:2', 'g4:2 b4:2'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      const osti = [0, 0, 12, 0, 0, 13, 0, 0, 12, 0, 7, 0, 0, 10, 8, 7];
      osti.forEach((n, i) => x.stac(i / 4, r - 12 + n, 0.22, i % 4 ? 0.11 : 0.19));
      bateria(x, 'bumbo', 'x..x..x.x..x..x.', 0.5);
      bateria(x, 'aro', '....x.......x..o', 0.45);
      bateria(x, 'tom', x.i % 4 === 3 ? 'o.o.x.o.xxx.xxxx' : '..o....o..o..o..', 0.33);
      bateria(x, 'chocalho', 'xoooxoooxoooxooo', 0.22);
      bateria(x, 'bigorna', x.sec % 2 ? '....o.......o...' : 'o...............', 0.22);
      if (x.i % 2 === 0) x.tambor(0, 'taiko', 0.5);
      if (x.i % 8 === 0) x.tambor(0, 'prato', 0.3);
      x.metal(0, r, 0.35, 0.13); x.metal(0.75, r, 0.3, 0.1); if (x.i % 2) x.metal(2.5, q, 0.4, 0.1);
      if (x.sec >= 2) { x.coro(0, t + 12, 4, 0.1); x.coro(0, q + 12, 4, 0.1); }
      for (const [b, m, d] of x.tema) { x.metal(b, m, d, 0.18); if (x.sec === 3) x.metal(b, m - 12, d, 0.11); }
    },
  },
  chefe: {
    bpm: 102, tempos: 4,
    harmonia: 'Dm Dm Bb Bb Gm Gm A A  Dm Bb F C Gm Dm Eb A  Gm A Dm Dm Bb C A A  Dm C Bb A Gm Bb Asus A',
    temas: {
      1: ['d4:2 f4 a4', 'bb4:3 a4', 'a4:2 c5:2', 'g4:4', 'bb4:2 d5:2', 'a4:3 f4', 'g4:2 bb4:2', 'a4:4'],
      2: ['d5:3 bb4', 'c#5:3 e5', 'd5:4', 'a4:4', 'f5:3 d5', 'e5:3 g5', 'e5:4', 'c#5:4'],
      3: ['a5:2 f5:2', 'g5:2 e5:2', 'f5:2 d5:2', 'e5:4', 'd5 g5 bb5:2', 'a5:2 f5:2', 'e5:4', 'e5:2 c#5:2'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.coro(0, r + 12, 2, 0.14); x.coro(0, q + 12, 2, 0.11); x.coro(2, t + 12, 2, 0.12); x.coro(2, r + 24, 2, 0.09);
      [0, 0, 0, 7, 0, 0, 12, 7].forEach((n, i) => x.stac(i / 2, r - 12 + n, 0.42, i % 2 ? 0.13 : 0.19));
      x.baixo(0, r - 12, 3.8, 0.13);
      bateria(x, 'taiko', x.i % 4 === 3 ? 'x..x..x.x.x.xxxx' : 'x..x....x..x..o.', 0.55);
      bateria(x, 'tom', '....x..o....x.oo', 0.3);
      if (x.i % 8 === 0) x.tambor(0, 'prato', 0.35);
      if (x.sec >= 2) bateria(x, 'chocalho', 'o.x.o.x.o.x.o.x.', 0.2);
      for (const [b, m, d] of x.tema) {
        x.metal(b, m, d, 0.18); x.metal(b, m - 12, d, 0.1);
        if (x.sec === 3) x.cordas(b, m, d, 0.09);
      }
      if (x.sec === 0) x.metal(0, r, 1.5, 0.11);
    },
  },
  final: {
    bpm: 124, tempos: 4,
    harmonia: 'Cm Cm Ab Ab Fm Fm G G  Cm Ab Eb Bb Fm Cm Db G  Ab Bb Cm Cm Ab Bb G G  Dm Bb F C Gm Dm Eb A  Cm Ab Fm G Ab Bb Gsus G',
    temas: {
      1: ['c5:3 g4', 'ab4:2 c5:2', 'bb4:3 eb5', 'd5:4', 'c5:2 f5:2', 'eb5:3 c5', 'db5:2 f5:2', 'd5:4'],
      2: ['eb5:2 c5 eb5', 'f5:2 d5 f5', 'g5:4', 'eb5:2 g5:2', 'ab5:3 g5', 'f5:2 bb5:2', 'g5:4', 'b5:4'],
      3: ['a5:3 f5', 'd5:2 f5:2', 'a5:3 c6', 'g5:4', 'bb5:2 g5:2', 'f5:3 d5', 'g5:2 bb5:2', 'a5:4'],
      4: ['c6:2 g5:2', 'ab5:2 c6:2', 'c6:1.5 ab5:0.5 f5:2', 'g5:4', 'eb5 ab5 c6:2', 'd6:2 bb5:2', 'c6:4', 'b5:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.coro(0, r + 12, 4, 0.12); x.coro(0, t + 12, 4, 0.1); x.coro(0, q + 12, 4, 0.1);
      const osti = [0, 7, 12, 7, 0, 7, 12, 7, 0, 7, 12, 7, 15, 12, 7, 12];
      osti.forEach((n, i) => x.stac(i / 4, r + (n === 15 ? t - r + 12 : n), 0.2, i % 4 ? 0.075 : 0.13));
      x.baixo(0, r - 12, 1.9, 0.15); x.baixo(2, r - 12, 1.9, 0.13);
      bateria(x, 'taiko', x.i % 4 === 3 ? 'x..x..x.x.xxxxxx' : 'x.....x.x..x....', 0.55);
      bateria(x, 'bumbo', 'x...x...x...x...', 0.35);
      bateria(x, 'aro', '....x.......x.o.', 0.38);
      bateria(x, 'chocalho', 'xoooxoooxoooxooo', 0.2);
      if (x.i % 4 === 0) x.tambor(0, 'prato', x.i % 8 ? 0.2 : 0.38);
      if (x.i % 8 === 0) { x.sino(0, r + 24, 4, 0.07); x.tambor(0, 'bigorna', 0.25); }
      if (x.sec === 0) { x.metal(0, r, 0.6, 0.14); x.metal(1.5, r, 0.3, 0.1); x.metal(2, q, 1.6, 0.12); }
      else { x.metal(0, r, 1.6, 0.09); x.metal(2, t, 1.6, 0.08); }
      for (const [b, m, d] of x.tema) {
        x.metal(b, m - 12, d, 0.2); x.cordas(b, m, d, 0.11);
        if (x.sec >= 3) x.coro(b, m, d, 0.11);
      }
    },
  },
  acampamento: {
    bpm: 84, tempos: 3,
    harmonia: 'Am G F E Am C G Am  C G Am Em F C Dm E  F G Em Am Dm G C E  Am Dm G C F Dm E Am',
    temas: {
      1: ['e5:2 g5', 'd5:3', 'c5:2 e5', 'b4:3', 'a4 c5 f5', 'e5:2 c5', 'd5 f5 a5', 'g#5:3'],
      2: ['a5:2 f5', 'g5:2 d5', 'e5:2 b4', 'c5:3', 'd5 e5 f5', 'd5:2 b4', 'c5:3', 'b4:3'],
      3: ['c5:1.5 b4:0.5 a4', 'f4:2 a4', 'b4:2 d5', 'e5:3', 'c5:2 a4', 'f5:1.5 e5:0.5 d5', 'b4:3', 'a4:3'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      [r, q, r + 12, t + 12, r + 12, q].forEach((n, i) => x.harpa(i / 2 + sorte(0, 0.012), n + 12, 0.5, i === 0 ? 0.3 : 0.18));
      x.harpa(0, r, 3, 0.25);
      if (x.sec >= 1) x.cordas(0, t + 12, 3, 0.05);
      for (const [b, m, d] of x.tema) x.sec === 3 ? x.flauta(b, m, d, 0.14) : x.harpa(b, m, d, 0.33);
    },
  },
  // ---- os oito lugares. Todos abrem com o mesmo desenho de cinco notas (5-1-3-2-1): são as cinco letras do nome.
  vale: {
    bpm: 100, tempos: 4,
    harmonia: 'G D Em C G D C D  G Bm C G Am C D D  Em C G D Em C Am D  C G Am Em C D G G',
    temas: {
      0: ['d5:1.5 g5:0.5 b5:2', 'a5:1.5 g5:0.5 f#5:2', 'g5 e5 b4:2', 'c5:3 -', 'd5:1.5 g5:0.5 b5:2', 'a5 b5 a5 f#5', 'e5:2 g5:2', 'f#5:3 -'],
      1: ['b5:2 d6:2', 'b5 a5 f#5:2', 'e5:1.5 g5:0.5 c6:2', 'b5:3 g5', 'a5:2 c6 b5', 'a5 g5 e5:2', 'd5 f#5 a5 c6', 'b5:0.5 a5:0.5 f#5:2 -'],
      2: ['e5:3 g5', 'c6:2 b5 g5', 'd5:3 b4', 'f#5:2 a5:2', 'g5:3 b5', 'e6:2 d6 c6', 'b5 a5 g5 e5', 'f#5:4'],
      3: ['e5 g5 c6 b5', 'g5:2 d5:2', 'c5 e5 a5 g5', 'e5:3 -', 'c5:1.5 e5:0.5 g5 a5', 'f#5 g5 a5 b5', 'g5:4', 'g5:2 -:2'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      [r + 12, q + 12, t + 24, q + 12, r + 24, q + 12, t + 24, q + 12].forEach((n, i) => x.harpa(i / 2 + sorte(0, 0.01), n, 0.5, i % 4 === 0 ? 0.24 : 0.14));
      x.baixo(0, r - 12, 1.8, 0.12); x.baixo(2, q - 12, 1.7, 0.09);
      if (x.sec > 0) { x.cordas(0, t + 12, 4, 0.07); x.cordas(0, q, 4, 0.07); }
      for (const [b, m, d] of x.tema) (x.sec === 2 ? x.harpa : x.flauta)(b, m, d, x.sec === 2 ? 0.34 : 0.17);
      if (x.sec === 2) for (const [b, m, d] of x.tema) x.cordas(b, m - 12, d, 0.05);
      if (x.sec === 1 || x.sec === 3) { bateria(x, 'aro', 'x.....o...x.....', 0.16); bateria(x, 'chocalho', '..o...o...o...o.', 0.16); }
    },
  },
  cidade: {
    bpm: 112, tempos: 4,
    harmonia: 'F C Dm Bb F C Bb C  F Am Bb F Gm Bb C C  Dm Am Bb F Gm Dm C C  Bb C F Dm Bb C F F',
    temas: {
      0: ['c5:0.5 f5:0.5 a5 g5 f5', 'e5:0.5 g5:0.5 c6 g5:2', 'a5:0.5 g5:0.5 f5 d5:2', 'd5:0.5 f5:0.5 bb5 a5 g5', 'c5:0.5 f5:0.5 a5 g5 f5', 'e5 g5 c6:2', 'd6:0.5 c6:0.5 bb5 a5 g5', 'g5:3 -'],
      1: ['a5 c6 f6:2', 'e6:1.5 d6:0.5 c6:2', 'd6 bb5 f5 bb5', 'a5:3 -', 'g5 bb5 d6 c6', 'bb5:0.5 a5:0.5 g5 f5 d5', 'e5 f5 g5 a5', 'g5:2 c5:2'],
      2: ['f5:2 a5 d6', 'c6:3 e5', 'd5 f5 bb5 d6', 'c6:2 a5:2', 'bb5:1.5 a5:0.5 g5:2', 'f5 a5 d5:2', 'e5:2 g5:2', 'c6:3 -'],
      3: ['d6 bb5 f5:2', 'e5 g5 c6 bb5', 'a5:1.5 f5:0.5 c5:2', 'd5 f5 a5:2', 'bb5 a5 g5 f5', 'e5 d5 e5 g5', 'f5:4', '-:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.baixo(0, r - 12, 0.9, 0.13); x.baixo(2, q - 12, 0.9, 0.11);
      for (const b of [1, 3]) { x.stac(b, t + 12, 0.25, 0.07); x.stac(b, q + 12, 0.25, 0.07); }
      [r + 12, t + 12, q + 12, r + 24].forEach((n, i) => x.harpa(i, n + 12, 0.5, i ? 0.13 : 0.2));
      if (x.sec === 2) { x.cordas(0, r + 12, 4, 0.07); x.cordas(0, t + 12, 4, 0.07); x.metal(0, q, 3.6, 0.05); }
      for (const [b, m, d] of x.tema) x.sec === 2 ? x.cordas(b, m, d, 0.12) : x.flauta(b, m, d, 0.16);
      if (x.sec === 1 || x.sec === 3) for (const [b, m, d] of x.tema) x.harpa(b, m - 12, d, 0.16);
      bateria(x, 'chocalho', 'x.o.x.oox.o.x.oo', 0.15);
      if (x.sec) { bateria(x, 'aro', '....x.......x...', 0.2); bateria(x, 'tom', 'x.......x.o.....', 0.15); }
    },
  },
  floresta: {
    bpm: 76, tempos: 3,
    harmonia: 'Em D C Em Em D Am B  Em G D Am C G Am B  C D Em Em Am Em F B  C Em Am C D B Em Em',
    temas: {
      0: ['b4:3', 'a4:3', 'g4:2 b4', 'e4:3', '-:3', '-:3', 'c5:2 e5', 'd#5:3'],
      1: ['b4 e5 g5', 'f#5:2 d5', 'f#5 a5 d6', 'c6:2 a5', 'g5 e5 c5', 'd5:2 b4', 'c5 e5 a5', 'f#5:3'],
      2: ['g5:2 e5', 'f#5:2 a5', 'b5:3', 'g5:3', 'c6:2 a5', 'b5:2 g5', 'a5 f5 c5', 'd#5:3'],
      3: ['e5 g5 c6', 'b5:3', 'a5 e5 c5', 'g5:3', 'f#5 d5 a4', 'b4 d#5 f#5', 'e5:3', 'e5:3'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      [r + 12, q + 12, t + 24, r + 24, t + 24, q + 12].forEach((n, i) => x.harpa(i / 2 + sorte(0, 0.02), n, 0.7, i ? 0.13 : 0.22));
      x.cordas(0, r, 3, 0.09); x.cordas(0, q, 3, 0.06);
      if (x.sec !== 0) x.coro(0, t + 12, 3, 0.07);
      if (x.i % 2 === 0) x.sino(sorte(0.4, 2.2), q + 36, 2, 0.028);
      for (const [b, m, d] of x.tema) x.sec === 2 ? x.coro(b, m, d, 0.11) : x.flauta(b, m, d, x.sec ? 0.18 : 0.13);
      if (x.sec === 3) for (const [b, m, d] of x.tema) x.sino(b, m + 12, d, 0.018);
      if (x.i % 8 === 7) x.tambor(2, 'tom', 0.12);
    },
  },
  costa: {
    bpm: 138, tempos: 3,
    harmonia: 'D A Bm G D A G A  D C G D Bm G A A  Bm F#m G D Em Bm A A  G D C G Em A D D',
    temas: {
      0: ['a4 d5 f#5', 'e5:2 c#5', 'd5:2 b4', 'g4:3', 'a4 d5 f#5', 'a5:2 e5', 'g5 f#5 e5', 'e5:3'],
      1: ['a5:2 f#5', 'g5 e5 c5', 'd5 g5 b5', 'a5:3', 'f#5 d5 b4', 'b4 d5 g5', 'f#5:1.5 e5:0.5 c#5', 'e5:3'],
      2: ['b5:2 f#5', 'a5:2 c#5', 'd5 g5 b5', 'a5:2 f#5', 'g5 b5 e6', 'd6:2 b5', 'c#6:2 a5', 'e5:3'],
      3: ['b5 g5 d5', 'f#5:2 a5', 'g5 e5 c5', 'd5:2 b4', 'e5 g5 b5', 'a5 g5 e5', 'd5:3', 'd5:3'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.baixo(0, x.i % 2 ? q - 12 : r - 12, 1, 0.13);
      for (const b of [1, 2]) { x.harpa(b, t + 12, 0.5, 0.13); x.harpa(b, q + 12, 0.5, 0.13); }
      x.harpa(0, r + 12, 0.8, 0.2);
      if (x.sec >= 1) x.cordas(0, t + 12, 3, 0.05);
      for (const [b, m, d] of x.tema) (x.sec === 2 ? x.cordas : x.flauta)(b, m, d, x.sec === 2 ? 0.12 : 0.17);
      if (x.sec === 3) for (const [b, m, d] of x.tema) x.coro(b, m - 12, d, 0.06);
      if (x.sec) { x.tambor(0, 'tom', 0.13); x.tambor(1, 'chocalho', 0.12); x.tambor(2, 'chocalho', 0.12); }
    },
  },
  ruinas: {
    bpm: 80, tempos: 4,
    harmonia: 'Am Am F G Am C Dm E  Am G F E Dm Am Bb E  F G Am Am Dm Dm E E  Am F C G Dm Bb E Am',
    temas: {
      0: ['-:4', '-:4', '-:4', '-:4', 'e4:2 a4 c5', 'b4:3 g4', 'a4:2 f4:2', 'g#4:4'],
      1: ['e4 a4 c5:2', 'b4:2 d5:2', 'c5:1.5 a4:0.5 f4:2', 'g#4:4', 'a4:2 d5:2', 'c5:2 e5:2', 'd5:1.5 c5:0.5 bb4:2', 'b4:4'],
      2: ['c5:2 a4 c5', 'd5:2 b4 d5', 'e5:4', 'c5:2 a4:2', 'f5:2 d5 f5', 'a5:3 f5', 'g#5:2 e5:2', 'b4:4'],
      3: ['e5:2 c5:2', 'f5:2 a5:2', 'g5:3 e5', 'd5:4', 'f5:2 d5:2', 'd5:2 bb4:2', 'b4:2 g#4:2', 'a4:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.cordas(0, r, 4, 0.12); x.cordas(0, q, 4, 0.08); x.baixo(0, r - 12, 3.8, 0.12);
      if (x.sec) x.coro(0, t + 12, 4, 0.07);
      [r + 12, q + 12, t + 24, q + 12].forEach((n, i) => x.harpa(i, n, 0.9, i ? 0.1 : 0.17));
      for (const [b, m, d] of x.tema) x.sec === 3 ? x.flauta(b, m, d, 0.17) : x.metal(b, m, d, x.sec === 2 ? 0.14 : 0.12);
      bateria(x, 'taiko', x.sec ? (x.i % 4 === 3 ? 'x.......x...x.x.' : 'x.......o.......') : 'x...............', 0.3);
      if (x.sec === 2) bateria(x, 'aro', '....o.......o...', 0.2);
      if (x.i % 8 === 0) x.sino(0, r + 24, 4, 0.05);
    },
  },
  vulcao: {
    bpm: 104, tempos: 4,
    harmonia: 'Em Em C D Em Em F B  Em G C B Am Em F B  C D Em Em C D B B  Em D C B Am F B Em',
    temas: {
      0: ['-:4', '-:4', '-:4', '-:4', 'b4:2 e5:2', 'g5 f#5 e5:2', 'f5:2 c5:2', 'b4:4'],
      1: ['b4:0.5 e5:0.5 g5 f#5 e5', 'd5:2 b4:2', 'c5:0.5 e5:0.5 g5 e5:2', 'd#5:4', 'c5:1.5 e5:0.5 a5:2', 'g5 e5 b4:2', 'a5:2 f5:2', 'f#5:4'],
      2: ['g5:3 e5', 'a5:2 f#5:2', 'b5:3 g5', 'e5:4', 'c6:2 g5:2', 'a5:2 d5:2', 'f#5:2 b5:2', 'd#5:4'],
      3: ['e5 g5 b5:2', 'a5 f#5 d5:2', 'g5 e5 c5:2', 'b4 d#5 f#5:2', 'a5:2 e5:2', 'f5:2 a5:2', 'b5 a5 f#5 d#5', 'e5:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      [0, 0, 7, 0, 12, 0, 7, 3].forEach((n, i) => x.stac(i / 2, r + (n === 3 ? t - r : n), 0.3, i % 4 ? 0.07 : 0.12));
      x.baixo(0, r - 12, 1.9, 0.14); x.baixo(2, r - 12, 1.9, 0.12);
      if (x.sec) { x.cordas(0, r, 4, 0.08); x.metal(0, q - 12, 3.4, 0.07); }
      for (const [b, m, d] of x.tema) x.metal(b, m - 12, d, 0.16);
      if (x.sec === 2) for (const [b, m, d] of x.tema) x.coro(b, m, d, 0.08);
      bateria(x, 'bumbo', 'x.......x.x.....', 0.28);
      bateria(x, 'bigorna', x.i % 2 ? '....x.......x.o.' : '....x.......x...', 0.13);
      if (x.sec) bateria(x, 'chocalho', 'o.o.o.o.o.o.o.o.', 0.14);
      if (x.i % 8 === 7) bateria(x, 'taiko', '........x.x.xxxx', 0.3);
    },
  },
  gelo: {
    bpm: 62, tempos: 4,
    harmonia: 'Bm G D A Bm G Em F#  Bm D A Em G D Em F#  G A Bm Bm Em Bm C F#  G D Em Bm G A Bm Bm',
    temas: {
      0: ['f#5:2 b5:2', 'd6:2 b5:2', 'a5:3 f#5', 'e5:4', '-:4', '-:4', 'g5:2 b5:2', 'a#5:4'],
      1: ['f#5 b5 d6:2', 'a5:2 f#5:2', 'c#6:1.5 b5:0.5 a5:2', 'g5:4', 'b5:2 d6:2', 'a5:3 f#5', 'g5:2 e5:2', 'f#5:4'],
      2: ['d6:3 b5', 'c#6:2 e6:2', 'd6:4', 'b5:2 f#5:2', 'g5:2 b5:2', 'f#5:2 d5:2', 'e5:2 g5:2', 'f#5:4'],
      3: ['b5:2 g5:2', 'a5:2 f#5:2', 'g5:2 e5:2', 'd5:4', 'd5:2 g5:2', 'c#5:2 e5:2', 'b4:4', '-:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.cordas(0, r, 4, 0.11); x.cordas(0, q, 4, 0.07); x.cordas(0, t + 24, 4, 0.03);
      if (x.sec) x.coro(0, t + 12, 4, 0.08);
      if (x.sec === 2) x.baixo(0, r - 12, 3.8, 0.12);
      [r + 24, q + 24, t + 36, q + 24].forEach((n, i) => x.harpa(i + sorte(0, 0.03), n, 1.2, i ? 0.08 : 0.13));
      for (const [b, m, d] of x.tema) if (x.sec === 0) x.sino(b, m, d, 0.05); else if (x.sec === 2) x.coro(b, m - 12, d, 0.12); else { x.flauta(b, m - 12, d, 0.17); x.sino(b, m, d, 0.016); }
      if (x.i % 8 === 0) x.tambor(0, 'taiko', 0.2);
    },
  },
  cristais: {
    bpm: 66, tempos: 4,
    harmonia: 'Cm Ab Fm G Cm Ab Db G  Cm Bdim Ab Fm Db Cm Ab G  Fm Db Cm Cm Ab Fm Db G  Cm Ab Eb G Fm Db G Cm',
    temas: {
      0: ['-:4', '-:4', '-:4', '-:4', 'g4:2 c5:2', 'eb5:2 d5:2', 'db5:4', 'b4:4'],
      1: ['g5:3 eb5', 'f5:2 d5:2', 'eb5:2 c5:2', 'ab4:4', 'f5:2 db5:2', 'eb5:2 g4:2', 'c5:2 eb5:2', 'd5:4'],
      2: ['ab5:3 f5', 'f5:2 db5:2', 'g5:4', 'eb5:4', 'c6:2 ab5:2', 'ab5:2 f5:2', 'f5:2 ab5:2', 'g5:4'],
      3: ['g4 c5 eb5:2', 'd5 c5 ab4:2', 'g5:2 bb5:2', 'b5:4', 'ab5:2 f5:2', 'db5:2 f5:2', 'd5:2 b4:2', 'c5:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.cordas(0, r - 12, 4, 0.14); x.coro(0, r, 4, 0.09); x.coro(0, t + 12, 4, 0.07);
      if (x.sec) x.coro(0, q + 12, 4, 0.06);
      const L = [r + 24, t + 24, q + 24, r + 36, q + 24, t + 24];
      for (let i = 0; i < (x.sec ? 6 : 3); i++) x.sino(i * (x.sec ? 0.66 : 1.33) + sorte(0, 0.05), L[i], 1.4, 0.02);
      for (const [b, m, d] of x.tema) x.sec === 2 ? x.coro(b, m, d, 0.13) : x.sec === 3 ? x.harpa(b, m, d, 0.32) : x.flauta(b, m, d, 0.15);
      if (x.sec >= 1) x.stac(0, r, 0.4, 0.09);
      if (x.i % 4 === 0) x.tambor(0, 'taiko', 0.26);
      if (x.sec === 2) bateria(x, 'bumbo', 'x.o.........x.o.', 0.18);
    },
  },
  triste: {
    bpm: 54, tempos: 4,
    harmonia: 'Dm Am Bb F Gm Dm Em A  Dm C Bb A Gm Bb Asus A  Bb F Gm Dm Bb F Eb A  Dm Bb Gm A Bb Gm A Dm',
    temas: {
      0: ['a4:3 f4', 'e4:4', 'd4:2 f4:2', 'c4:4', '-:4', '-:4', 'g4:2 b4:2', 'c#5:4'],
      1: ['d5:2 a4:2', 'g4:2 e5:2', 'd5:3 bb4', 'c#5:4', 'bb4:2 d5:2', 'f5:3 d5', 'd5:4', 'c#5:4'],
      2: ['f5:3 d5', 'c5:2 a4:2', 'bb4:2 d5:2', 'a4:4', 'd5:2 f5:2', 'a5:3 f5', 'g5:2 eb5:2', 'e5:4'],
      3: ['d5:2 f5 e5', 'd5:4', 'bb4:2 g4:2', 'a4:4', 'f4:2 bb4:2', 'd5:2 g4:2', 'e4:2 c#4:2', 'd4:4'],
    },
    toca(x) {
      const [r, t, q] = x.ac;
      x.cordas(0, r, 4, 0.11); x.cordas(0, t + 12, 4, 0.08); x.cordas(0, q, 4, 0.08);
      x.cordas(0, r - 12, 4, 0.12);
      [r + 12, q + 12, t + 24].forEach((n, i) => x.harpa(i, n, 1, 0.16));
      if (x.sec === 2) x.coro(0, q + 12, 4, 0.07);
      for (const [b, m, d] of x.tema) x.flauta(b, m, d, 0.2);
    },
  },
};
const NIVEL_MUS = { titulo: 1.46, mapa: 1.48, batalha: 1.24, elite: 1.16, chefe: 1.06, final: 1, acampamento: 3.05, triste: 1.3, vale: 1.55, cidade: 1.65, floresta: 1.88, costa: 1.68, ruinas: 1.2, vulcao: 1.12, gelo: 1.82, cristais: 1.62 };

export const EFEITOS = Object.freeze(Object.keys(RECEITAS));
export const AMBIENTES = Object.freeze(Object.keys(CENARIOS));
export const MUSICAS = Object.freeze(Object.keys(PECAS));

// ganhos gerais de cada categoria
const BASE_EFEITO = 0.8, BASE_MUSICA = 0.45, BASE_AMB = 0.4, REAL_AMB = 1.6;

// ---------------------------------------------------------------- camada (ambiente ou música)

class Camada {
  constructor(som, nome, saida, envio, nivel, t, fadeIn) {
    const c = som.ctx;
    this.som = som; this.nome = nome; this.ate = Infinity; this.morre = Infinity;
    this.nos = [];
    const rampa = (destino, alvo) => {
      const g = c.createGain();
      g.gain.value = 0;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(alvo, t + fadeIn);
      g.connect(destino);
      this.nos.push(g);
      return g;
    };
    this.saida = rampa(saida, nivel);
    this.envio = { sala: rampa(envio.sala, nivel), caverna: rampa(envio.caverna, nivel) };
    this.ganhos = [this.saida, this.envio.sala, this.envio.caverna];
    this.nivel = nivel;
    this.inicio = t; this.fadeIn = fadeIn;
  }
  sai(t) {
    // parte do valor atual da rampa de entrada (se ainda não terminou)
    const v = this.nivel * Math.min(1, Math.max(0, (t - this.inicio) / this.fadeIn));
    for (const g of this.ganhos) {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(v, t);
      g.gain.linearRampToValueAtTime(0, t + FADE);
    }
    this.ate = t + FADE;
    this.morre = t + FADE + 4;   // deixa as notas terminarem
    for (const f of this.fixas || []) for (const s of f.fontes) { try { s.s.stop(t + FADE + 0.1); } catch (e) { /* encerrada */ } }
  }
  solta() { for (const n of this.nos) n.disconnect(); }
}

class Ambiente extends Camada {
  constructor(som, nome, t, fadeIn) {
    super(som, nome, som._busAmb, som._envioFx, BASE_AMB * NIVEL_AMB[nome], t, fadeIn);
    const def = CENARIOS[nome];
    const real = som.banco.cheio ? AMB_REAL[nome] : null, q = real ? BASE_R[nome] ?? 1 : 1;
    this.real = !!real; this.fixas = []; this.lacos = [];
    if (q > 0) { const base = new Voz(som, t, this.saida, this.envio, 0, q); def.base(base); this.fixas.push(base); }
    if (real) {   // gravações: o nível é próprio, por isso desconta o da base
      const v = new Voz(som, t, this.saida, this.envio, 0, REAL_AMB / NIVEL_AMB[nome]); this.fixas.push(v);
      const L = [...real.lacos]; for (const [n, tipo] of [['chuva', 'chuva'], ['vento', 'vento'], ['fogueira', 'fogo']]) L.push([n, .3, tipo]);
      for (const [n, g, quando] of L) { const k = this.quanto(quando); this.lacos.push({ n, g, quando, v: k * g, p: k ? v.laco(n, g * k) : null }); }
      this.dona = v;
    }
    this.eventos = (real ? real.ev : def.eventos).map(([min, max, f, quando]) => ({ min, max, f, quando, prox: t + sorte(min, max) * 0.5 }));
    if (real) this.eventos.push({ min: 7, max: 19, quando: 'raios', prox: t + 4, f: v => { v.am('trovao', { g: sorte(.25, .6), taxa: sorte(.7, .95) }); v.rev(.5, 'caverna'); } });
  }
  // quanto toca agora: 1 = só de dia, -1 = só à noite, ou o nome de um tempo (chuva, vento, fogo)
  quanto(q) { const c = this.som.clima; return !q ? 1 : q === 1 ? c.sol : q === -1 ? 1 - c.sol : q === 'raios' ? (c.chuva > .7 ? 1 : 0) : c[q] || 0; }
  agenda(ate, agora) {
    if (agora < this.ate) for (const l of this.lacos) { const v = this.quanto(l.quando) * l.g; if (Math.abs(v - l.v) < .004) continue; l.v = v; if (!l.p) { this.dona.t = agora + .02; l.p = this.dona.laco(l.n, 0); } l.p?.setTargetAtTime(v, agora + .03, .9); }
    for (const e of this.eventos) {
      while (e.prox < Math.min(ate, this.ate)) {
        if (e.prox >= agora - 0.05 && (!e.quando || Math.random() < this.quanto(e.quando))) {
          const v = new Voz(this.som, e.prox, this.saida, this.envio, sorte(-0.6, 0.6), this.real ? REAL_AMB / NIVEL_AMB[this.nome] : 1);
          this.som._registra(this.som._fundo, v, MAX_VOZES_FUNDO);
          e.f(v);
        }
        e.prox += sorte(e.min, e.max);
      }
    }
  }
}

class Musica extends Camada {
  constructor(som, nome, t, fadeIn) {
    super(som, nome, som._busMus, som._envioMus, BASE_MUSICA * NIVEL_MUS[nome], t, fadeIn);
    this.peca = PECAS[nome];
    this.harmonia = this.peca.harmonia.trim().split(/\s+/).map(acorde);
    this.compasso = 0;
    this.prox = t + 0.05;
    this.fila = [];
    this.bancos = this._criaBancos();
  }
  // filtros persistentes compartilhados: timbre de cordas e vogal "ah" do coro
  _criaBancos() {
    const c = this.som.ctx;
    const filtro = (tipo, f, q, g, destino) => {
      const b = c.createBiquadFilter(), v = c.createGain();
      b.type = tipo; b.frequency.value = f; b.Q.value = q; v.gain.value = g;
      b.connect(v); v.connect(destino);
      this.nos.push(b, v);
      return b;
    };
    const entrada = (destino, rev) => {
      const e = c.createGain(), s = c.createGain();
      s.gain.value = rev;
      destino.connect(this.saida); destino.connect(s); s.connect(this.envio.sala);
      this.nos.push(e, s, destino);
      return e;
    };
    const somaCordas = c.createGain(), somaCoro = c.createGain();
    const cordas = entrada(somaCordas, 0.45), coro = entrada(somaCoro, 0.8);
    cordas.connect(filtro('lowpass', 2100, 0.6, 1, somaCordas));
    for (const [f, q, g] of [[650, 4, 2.2], [1100, 5, 1.4], [2700, 7, 0.6]]) coro.connect(filtro('bandpass', f, q, g, somaCoro));
    coro.connect(filtro('lowpass', 450, 0.5, 0.45, somaCoro));
    return { cordas, coro };
  }
  voz(t) {
    const v = new Voz(this.som, t, this.saida, this.envio, sorte(-0.25, 0.25));
    this.som._registra(this.som._fundo, v, MAX_VOZES_FUNDO);
    return v;
  }
  _compoe() {
    const p = this.peca, i = this.compasso % this.harmonia.length;
    const seg = 60 / p.bpm, t0 = this.prox, sec = Math.floor(i / 8);
    const tema = (p.temas[sec] && p.temas[sec][i % 8]) || '';
    const ev = (b, fn) => this.fila.push([t0 + b * seg, fn]);
    const x = { i, sec, ac: this.harmonia[i], tema: tema ? melodia(tema) : [] };
    for (const nome of ['cordas', 'coro', 'metal', 'stac', 'baixo', 'harpa', 'flauta', 'sino'])
      x[nome] = (b, m, d, g) => ev(b, t => INSTR[nome](this, t, m, d * seg, g));
    x.tambor = (b, nome, g) => ev(b, t => INSTR.tambor(this, t, nome, g));
    p.toca(x);
    this.compasso++;
    this.prox += p.tempos * seg;
  }
  agenda(ate, agora) {
    if (this.prox < agora - 1) this.prox = agora + 0.05;   // recupera de travadas
    const lim = Math.min(ate, this.ate);
    let novos = false;
    while (this.prox < lim) { this._compoe(); novos = true; }
    if (novos) this.fila.sort((a, b) => a[0] - b[0]);
    let n = 0;
    while (n < this.fila.length && this.fila[n][0] < lim) {
      const [t, fn] = this.fila[n++];
      if (t >= agora - 0.05) fn(t);
    }
    if (n) this.fila.splice(0, n);
  }
}

// ---------------------------------------------------------------- classe principal

export class Som {
  constructor() {
    this.ctx = null;
    this._mudo = false;
    this._vol = { geral: 0.9, musica: 0.8, efeitos: 1 };
    this._fx = []; this._fundo = [];
    this._camadas = { amb: null, mus: null };
    this._velhas = [];
    this._pedido = { amb: null, mus: null };
    this._relogio = null;
    this._offline = false;
    this._pausado = false;
    this._curvas = {}; this._cordas = {}; this._tambores = {};
    this.banco = new Banco(); this.clima = { sol: 1, chuva: 0, vento: 0, fogo: 0 }; this._quando = {}; this._falou = 0;
  }

  async iniciar() {
    try {
      if (!this.ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return;
        this._usa(new AC({ latencyHint: 'interactive' }), false);
        // destrava o áudio no iOS
        const s = this.ctx.createBufferSource();
        s.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        s.connect(this.ctx.destination);
        s.start();
      }
      this._pausado = false; this.banco.carrega(this.ctx).then(() => this._refaz());
      if (this.ctx.state !== 'running' && this.ctx.resume) await this.ctx.resume();
      this._liga();
    } catch (e) { /* sem áudio: o jogo segue mudo */ }
  }

  // as gravações chegaram: troca o ambiente que já tocava
  _refaz() { const a = this._camadas.amb; if (!a || a.real || !this.banco.cheio || !AMB_REAL[a.nome]) return; const t = this.ctx.currentTime + .02; a.sai(t); this._velhas.push(a); this._camadas.amb = new Ambiente(this, a.nome, t, FADE); }

  // monta o grafo num contexto (os testes injetam um OfflineAudioContext)
  _usa(ctx, offline = true) {
    this.ctx = ctx;
    this._offline = offline;
    const c = ctx;
    const ganho = (destino, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(destino); return g; };

    // master: volume -> corta DC -> compressor -> limitador suave
    const limite = c.createWaveShaper();
    const curva = new Float32Array(2049);
    for (let i = 0; i < curva.length; i++) {
      const x = i / 1024 - 1, a = Math.abs(x);
      curva[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.26 * Math.tanh((a - 0.7) / 0.26));
    }
    limite.curve = curva;
    limite.connect(c.destination); this._limite = limite;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 10; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.22;
    comp.connect(ganho(limite, 0.8));
    const dc = c.createBiquadFilter();
    dc.type = 'highpass'; dc.frequency.value = 24; dc.Q.value = 0.6;
    dc.connect(comp);
    this._master = ganho(dc);

    const reverb = (buf, v) => {
      const conv = c.createConvolver();
      conv.buffer = buf;
      conv.connect(ganho(this._master, v));
      return conv;
    };
    const sala = reverb(criaImpulso(c, 1.3, 3, 0.7, 0.008), 0.9);
    const caverna = reverb(criaImpulso(c, 3, 2.6, 0.45, 0.025), 0.9);

    // música passa pelo duck; efeitos e ambiente seguem o volume de efeitos
    this._duck = [ganho(this._master), ganho(sala), ganho(caverna)];
    this._busFx = ganho(this._master);
    this._busAmb = ganho(this._master);
    this._busMus = ganho(this._duck[0]);
    this._envioFx = { sala: ganho(sala), caverna: ganho(caverna) };
    this._envioMus = { sala: ganho(this._duck[1]), caverna: ganho(this._duck[2]) };
    this._aplicaVolumes(true);

    this._ruidos = { branco: criaRuido(c, 'branco', 3), rosa: criaRuido(c, 'rosa', 5), marrom: criaRuido(c, 'marrom', 6) };
    this._fx = []; this._fundo = []; this._cordas = {}; this._tambores = {};
    this._camadas = { amb: null, mus: null };
    this._velhas = [];
    for (const tipo of ['amb', 'mus']) if (this._pedido[tipo]) this._troca(tipo, this._pedido[tipo]);
  }

  mudo(b) {
    this._mudo = !!b;
    this._aplicaVolumes();
  }

  volume(v = {}) {
    for (const k of ['geral', 'musica', 'efeitos']) if (v && v[k] !== undefined) this._vol[k] = num(v[k], this._vol[k], 0, 1);
    this._aplicaVolumes();
  }

  _aplicaVolumes(ja = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, { geral, musica, efeitos } = this._vol;
    const poe = (no, v) => {
      if (ja) { no.gain.value = v; return; }
      no.gain.cancelScheduledValues(t);
      no.gain.setTargetAtTime(v, t, 0.03);
    };
    poe(this._master, this._mudo ? 0 : geral);
    poe(this._busMus, musica); poe(this._envioMus.sala, musica); poe(this._envioMus.caverna, musica);
    poe(this._busFx, efeitos); poe(this._busAmb, efeitos);
    poe(this._envioFx.sala, efeitos); poe(this._envioFx.caverna, efeitos);
  }

  toca(nome, opcoes) {
    try {
      const c = this.ctx;
      if (!c || !Object.hasOwn(RECEITAS, nome)) return;
      if (!this._offline && (this._pausado || c.state !== 'running')) return;
      const o = opcoes || {};
      let forca = num(o.forca, 1, 0, 2);
      if (forca <= 0 || this._mudo) return;
      const real = this.banco.pronto && REAIS[nome]; if (nome === 'voz' && !real) return;
      // o mesmo som várias vezes no mesmo instante (um golpe em cinco alvos) espalha em vez de somar
      const ag = c.currentTime, u = this._quando[nome]; let espera = 0; if (u && !o.atraso && ag - u.t < .07) { if (++u.n > 4) return; forca *= .62; espera = u.n * sorte(.012, .03); } else this._quando[nome] = { t: ag, n: 1 };
      const tom = num(o.tom, 1, 0.25, 4) * sorte(0.965, 1.035);
      const t = c.currentTime + num(o.atraso, 0, 0, 30) + espera + 0.005;
      const v = new Voz(this, t, this._busFx, this._envioFx, num(o.pan, 0, -1, 1), BASE_EFEITO * (real ? NIVEL_R[nome] ?? 1 : NIVEL[nome]) * forca);
      this._registra(this._fx, v, MAX_VOZES_EFEITO);
      (real || RECEITAS[nome])(v, tom, o);
      const d = DUCK[nome];
      if (d && forca > 0.4) this._abaixa(t, d[0], d[1]);
    } catch (e) { this.erro = e; /* som nunca derruba o jogo */ }
  }

  // polifonia: se lotou naquele instante, corta a voz que terminaria primeiro
  _registra(lista, voz, max) {
    const agora = this.ctx.currentTime, t = voz.t;
    for (let i = lista.length - 1; i >= 0; i--) if (lista[i].fim < agora) lista.splice(i, 1);
    let ativas = 0, alvo = null;
    for (const v of lista) {
      if (v.t <= t && v.fim > t) { ativas++; if (!alvo || v.fim < alvo.fim) alvo = v; }
    }
    if (ativas >= max && alvo) alvo.corta(t);
    lista.push(voz);
  }

  _abaixa(t, minimo, dur) {
    for (const g of this._duck) {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(minimo, t, 0.03);
      g.gain.setTargetAtTime(1, t + dur, 0.3);
    }
  }

  ambiente(nome) { this._pede('amb', nome, CENARIOS); }
  musica(nome) { this._pede('mus', nome, PECAS); }

  _pede(tipo, nome, tabela) {
    try {
      if (nome != null && !Object.hasOwn(tabela, nome)) return;
      this._pedido[tipo] = nome ?? null;
      if (this.ctx) this._troca(tipo, this._pedido[tipo]);
    } catch (e) { /* idem */ }
  }

  _troca(tipo, nome) {
    const atual = this._camadas[tipo];
    if ((atual ? atual.nome : null) === nome) return;
    const t = this.ctx.currentTime + 0.02;
    if (atual) { atual.sai(t); this._velhas.push(atual); }
    this._camadas[tipo] = nome ? new (tipo === 'amb' ? Ambiente : Musica)(this, nome, t, FADE) : null;
    if (nome) this._agendar(this.ctx.currentTime + ADIANTE);
  }

  // agenda notas e eventos até o instante dado
  _agendar(ate) {
    const agora = this.ctx.currentTime;
    for (const k of ['amb', 'mus']) if (this._camadas[k]) this._camadas[k].agenda(ate, agora);
    for (let i = this._velhas.length - 1; i >= 0; i--) {
      const v = this._velhas[i];
      if (v.morre < agora) { v.solta(); this._velhas.splice(i, 1); } else v.agenda(ate, agora);
    }
  }

  _liga() {
    if (this._relogio || this._offline) return;
    this._relogio = setInterval(() => {
      try { if (this.ctx.state === 'running') this._agendar(this.ctx.currentTime + ADIANTE); } catch (e) { /* idem */ }
    }, 120);
  }

  pausar() {
    this._pausado = true;
    clearInterval(this._relogio);
    this._relogio = null;
    if (this.ctx && !this._offline) this.ctx.suspend().catch(() => {});
  }

  retomar() {
    this._pausado = false;
    if (!this.ctx || this._offline) return;
    this.ctx.resume().catch(() => {});
    this._liga();
  }

  _curva(q) {
    if (!this._curvas[q]) {
      const c = new Float32Array(1025), n = Math.tanh(q);
      for (let i = 0; i < c.length; i++) c[i] = Math.tanh(q * (i / 512 - 1)) / n * 0.85;
      this._curvas[q] = c;
    }
    return this._curvas[q];
  }
  _corda(m) { return this._cordas[m] || (this._cordas[m] = criaCorda(this.ctx, m)); }
  _tambor(n) { return this._tambores[n] || (this._tambores[n] = criaTambor(this.ctx, TAMBORES[n])); }
}
