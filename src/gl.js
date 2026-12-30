// Camada fina de WebGL2: programas, texturas, alvos e quadrados.
export const G = { gl: null, w: 1, h: 1, dpr: 1 };

const V_PADRAO = `#version 300 es
precision highp float;`;

export function inicia(canvas) {
  const op = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', premultipliedAlpha: true, preserveDrawingBuffer: false };
  const gl = G.gl = canvas.getContext('webgl2', op);
  if (!gl) throw new Error('sem-webgl2');
  G.canvas = canvas;
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); mistura('normal');
  G.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  G.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  // quadrado unitário e grade para deformar personagens
  G.quad = malha(1, 1); G.grade = malha(14, 20);
  G.branca = textura(1, 1, new Uint8Array([255, 255, 255, 255]));
  G.preta = textura(1, 1, new Uint8Array([0, 0, 0, 255]));
  return gl;
}

export function malha(nx, ny) {
  const gl = G.gl, v = [], id = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, j / ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; id.push(a, b, a + 1, a + 1, b, b + 1); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, n: id.length, vb, ib };
}

export function prog(vs, fs, nome = '') {
  const gl = G.gl, faz = (tipo, src) => {
    const s = gl.createShader(tipo); gl.shaderSource(s, V_PADRAO + '\n' + src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error('shader ' + nome + ': ' + gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram(); gl.attachShader(p, faz(gl.VERTEX_SHADER, vs)); gl.attachShader(p, faz(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('programa ' + nome + ': ' + gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; let ut = 0; gl.useProgram(p);
  for (let i = 0; i < n; i++) {
    const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''), l = gl.getUniformLocation(p, a.name);
    if (a.type === gl.SAMPLER_2D) { gl.uniform1i(l, ut); u[nm] = { l, un: ut++, t: 't' }; } else u[nm] = { l, t: a.type, arr: a.size > 1 };
  }
  return { p, u, nome };
}

let _p = null; const _tx = [];
export function usa(P) { if (_p !== P) { G.gl.useProgram(P.p); _p = P; } return P; }
export function zeraEstado() { _p = null; _tx.length = 0; }
export function poe(P, o) {
  const gl = G.gl; usa(P);
  for (const k in o) {
    const u = P.u[k], v = o[k]; if (!u) continue;
    if (u.t === 't') { if (_tx[u.un] !== v) { gl.activeTexture(gl.TEXTURE0 + u.un); gl.bindTexture(gl.TEXTURE_2D, v || G.branca); _tx[u.un] = v; } continue; }
    switch (u.t) {
      case gl.FLOAT: u.arr ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v); break;
      case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break;
      case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break;
      case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break;
      case gl.INT: case gl.BOOL: gl.uniform1i(u.l, v); break;
    }
  }
}
export function desenha(m = G.quad) { const gl = G.gl; gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }

let _mis = '';
export function mistura(m) {
  if (_mis === m) return; _mis = m; const gl = G.gl;
  if (m === 'normal') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);        // cores já multiplicadas pelo alfa
  else if (m === 'soma') gl.blendFunc(gl.ONE, gl.ONE);
  else if (m === 'nada') gl.blendFunc(gl.ONE, gl.ZERO);
}

export function textura(w, h, dados = null, { linear = true, repete = false, fmt } = {}) {
  const gl = G.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); _tx[0] = t;
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  if (fmt === 'r8') gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, dados);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, dados);
  const f = linear ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
  const r = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r);
  return t;
}
export function deImagem(im, { mip = true, linear = true, premult = true, repete = false } = {}) {
  const gl = G.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); _tx[0] = t;
  const bmp = self.ImageBitmap && im instanceof ImageBitmap;
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !bmp && premult); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : linear ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, linear ? gl.LINEAR : gl.NEAREST);
  const r = repete ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r);
  return t;
}
export function solta(t) { if (!t) return; for (let i = 0; i < _tx.length; i++) if (_tx[i] === t) _tx[i] = null; G.gl.deleteTexture(t); }

export function alvo(w, h) {
  const gl = G.gl, t = textura(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { t, f, w, h };
}
export function noAlvo(a) { const gl = G.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, a ? a.f : null); gl.viewport(0, 0, a ? a.w : G.w, a ? a.h : G.h); }

// lote de quadrados instanciados (partículas, letras, barras)
export class Lote {
  constructor(max, attrs, m = G.quad) {          // attrs: [tamanho, tamanho, ...] de floats por instância
    const gl = G.gl; this.max = max; this.n = 0; this.passo = attrs.reduce((a, b) => a + b, 0); this.d = new Float32Array(max * this.passo);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.at = attrs; this.ni = m.n; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, this.d.byteLength, gl.DYNAMIC_DRAW);
    let of = 0; attrs.forEach((s, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, s, gl.FLOAT, false, this.passo * 4, of * 4); gl.vertexAttribDivisor(i + 1, 1); of += s; });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindVertexArray(null);
  }
  zera() { this.n = 0; }
  poe(...v) { if (this.n >= this.max) return; this.d.set(v, this.n++ * this.passo); }
  desenha() {
    if (!this.n) return; const gl = G.gl; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * this.passo);
    gl.drawElementsInstanced(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0, this.n);
  }
  // manda tudo uma vez e desenha aos pedaços, na ordem em que entrou
  sobe() { if (!this.n) return; const gl = G.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d, 0, this.n * this.passo); }
  trecho(de, ate) {
    if (ate <= de) return; const gl = G.gl; gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); let of = de * this.passo; this.at.forEach((s, i) => { gl.vertexAttribPointer(i + 1, s, gl.FLOAT, false, this.passo * 4, of * 4); of += s; });
    gl.drawElementsInstanced(gl.TRIANGLES, this.ni, gl.UNSIGNED_SHORT, 0, ate - de);
  }
}

export const RUIDO = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
export const cor = c => typeof c === 'string' ? [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255] : c;
