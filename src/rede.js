// Liga dois celulares direto um no outro. O servidor (api/sala.js) só troca o primeiro aperto de mão.
const SERVE = /^(localhost|127\.|.*\.vercel\.app$)/.test(location.hostname) ? '/api/sala' : 'https://warrior-delta-seven.vercel.app/api/sala';
const dorme = s => new Promise(ok => setTimeout(ok, s * 1000));
const pede = async c => { const r = await fetch(SERVE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(c) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.erro || 'fora'), { cod: j.erro || 'fora' }); return j; };
let ok_; export const temSala = () => ok_ ??= fetch(SERVE).then(r => r.ok ? r.json() : {}).then(j => !!j.ok).catch(() => { ok_ = null; return false; });

export const veSala = sala => pede({ a: 've', sala });

export class Ligacao {
  constructor() { this.fila = []; this.vivo = 0; this.fim = 0; this.ult = 0; }
  cria_() {
    const pc = this.pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] }); this.aberta = new Promise((ok, no) => { this._ok = ok; this._no = no; }); this.aberta.catch(() => {});
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') this.caiu('ligar'); };
    // dois canais: um garantido e em ordem para golpes e rounds; outro ligeiro para posição, em que perder um pacote não atrasa os seguintes
    const pega = c => { c.onmessage = e => { if (typeof e.data !== 'string' || e.data.length > 1500) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (!m || typeof m !== 'object') return; this.ult = performance.now(); if (m.t === 'tchau') return this.caiu('saiu'); if (m.t === 'eco') { if (m.v) this.manda({ t: 'eco', q: m.q }); else if (Number.isFinite(m.q)) this.atraso = Math.min(.5, (performance.now() - m.q) / 2000); return; } this.ao ? this.ao(m) : this.fila.push(m); }; c.onopen = () => { if (this.certo.readyState === 'open' && this.leve.readyState === 'open' && !this.vivo) { this.vivo = 1; this.ult = performance.now(); this.bate = setInterval(() => this.pulso(), 1000); this._ok(); } }; c.onclose = () => this.caiu('saiu'); };
    this.certo = pc.createDataChannel('certo', { negotiated: true, id: 1 }); this.leve = pc.createDataChannel('leve', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 }); pega(this.certo); pega(this.leve); return pc;
  }
  async junta() { const pc = this.pc; if (pc.iceGatheringState !== 'complete') await Promise.race([new Promise(ok => { pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') ok(); }; }), dorme(2.5)]); return pc.localDescription.sdp; }
  async espera(sala, chave, seg) { const T = performance.now(); while (!this.fim && performance.now() - T < seg * 1000) { if (!document.hidden) { try { const { sdp } = await pede({ a: 'pega', sala, chave }); if (sdp) return sdp; } catch (e) { if (e.cod === 'codigo' || e.cod === 'chave') throw e; } } await dorme(1.5); } throw Object.assign(new Error('demorou'), { cod: this.fim ? 'saiu' : 'demorou' }); }
  // quem cria a sala espera o outro chegar e só então abre a ligação: dá tempo de sair do jogo para mandar o código
  async cria(ao, m = 1) { this.dono = 1; const { sala, chave } = await pede({ a: 'cria', m }); ao?.(sala); const sdp = await this.espera(sala, chave, 840), pc = this.cria_(); await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); await pede({ a: 'responde', sala, chave, sdp: await this.junta() }); return this.abre(); }
  async entra(sala, ao) { this.dono = 0; const pc = this.cria_(); await pc.setLocalDescription(await pc.createOffer()); const { chave } = await pede({ a: 'entra', sala, sdp: await this.junta() }); ao?.(); const sdp = await this.espera(sala, chave, 600); await pc.setRemoteDescription({ type: 'answer', sdp }); return this.abre(); }
  abre() { return Promise.race([this.aberta, dorme(20).then(() => { if (!this.vivo) { this.caiu('ligar'); throw Object.assign(new Error('ligar'), { cod: 'ligar' }); } })]); }
  ouve(f) { this.ao = f; for (const m of this.fila.splice(0)) f(m); }
  manda(m) { if (this.certo?.readyState === 'open') this.certo.send(JSON.stringify(m)); }
  ligeiro(m) { const c = this.leve; if (c?.readyState === 'open' && c.bufferedAmount < 4000) c.send(JSON.stringify(m)); }
  pulso() { if (document.hidden) return; this.manda({ t: 'eco', v: 1, q: Math.round(performance.now()) }); const s = (performance.now() - this.ult) / 1000; this.lento?.(s > 2.5); if (s > 12) this.caiu('saiu'); }
  caiu(cod) { if (this.fim) return; this.fim = 1; clearInterval(this.bate); this._no?.(Object.assign(new Error(cod), { cod })); try { this.pc?.close(); } catch { /* já fechou */ } if (this.vivo) this.aoCair?.(cod); }
  fecha() { this.manda({ t: 'tchau' }); setTimeout(() => this.caiu('saiu'), 80); }
}
