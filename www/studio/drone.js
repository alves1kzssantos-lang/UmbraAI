/* UMBRA Studio — vídeo de imóvel "estilo drone" a partir de fotos.
 * Cada foto ganha um mapa de profundidade (IA aberta rodando no próprio celular, ou um cálculo rápido de reserva)
 * e uma câmera virtual 2.5D anda pela cena (avançar, recuar, lateral, subir, girar, zoom, vertigem, aéreo). Sem custo. */
(function (G) {
  'use strict';
  const US = G.US, E = US.ease, P = US.prog, $ = id => document.getElementById(id);

  /* ================= opções ================= */
  const TIPOS = [['casa', 'Casa'], ['apto', 'Apartamento'], ['terreno', 'Terreno'], ['comercial', 'Comercial'], ['lancamento', 'Lançamento']];
  const MOVS = [['auto', 'Automático'], ['avancar', 'Avançar'], ['recuar', 'Recuar'], ['lateral', 'Lateral'], ['subir', 'Subir'], ['girar', 'Girar'], ['zoom', 'Zoom'], ['vertigem', 'Vertigem'], ['aereo', 'Aéreo']];
  const AUTO = ['aereo', 'avancar', 'lateral', 'girar', 'subir', 'vertigem', 'recuar', 'zoom'];
  const CORES = {
    natural: { nome: 'Natural', sat: 1.1, con: 1.06, exp: 0.02, warm: 0.01, tint: [1, 1, 1], vin: 0.35 },
    quente: { nome: 'Luxo quente', sat: 1.14, con: 1.1, exp: 0.05, warm: 0.055, tint: [1.03, 1, 0.94], vin: 0.45 },
    frio: { nome: 'Moderno frio', sat: 0.96, con: 1.12, exp: 0.02, warm: -0.045, tint: [0.97, 1, 1.05], vin: 0.4 },
    noite: { nome: 'Noite dourada', sat: 1.12, con: 1.16, exp: -0.22, warm: 0.07, tint: [1.08, 0.98, 0.84], vin: 0.6 },
    cinema: { nome: 'Cinema P&B', sat: 0, con: 1.22, exp: 0, warm: 0, tint: [1, 1, 1], vin: 0.6 },
  };

  /* ================= câmera ================= */
  function camera(mov, k0, I) {
    const k = E.inOut(US.clamp(k0)), L = US.lerp;
    switch (mov) {
      case 'avancar': return { ox: 0, oy: -0.01 * I, zoom: L(1.08, 1.32, k * I), rot: 0, dolly: 0.42 * k * I };
      case 'recuar': return { ox: 0, oy: -0.01 * I, zoom: L(1.32, 1.08, k * I + (1 - I)), rot: 0, dolly: 0.42 * (1 - k) * I };
      case 'lateral': return { ox: L(-0.07, 0.07, k) * I, oy: 0, zoom: 1.14, rot: 0, dolly: 0.04 * I };
      case 'subir': return { ox: 0, oy: L(0.06, -0.06, k) * I, zoom: 1.12 + 0.06 * k * I, rot: 0, dolly: 0.05 * I };
      case 'girar': return { ox: Math.sin((k - 0.5) * Math.PI) * 0.07 * I, oy: -0.012 * I, zoom: 1.17, rot: L(-0.035, 0.035, k) * I, dolly: 0.08 * I };
      case 'zoom': return { ox: 0, oy: 0, zoom: 1.05 + 0.3 * k * I, rot: 0, dolly: 0.06 * k * I };
      case 'vertigem': return { ox: 0, oy: 0, zoom: 1.06 + 0.5 * k * I, rot: 0, dolly: -0.5 * k * I };
      case 'aereo': return { ox: L(-0.02, 0.02, k) * I, oy: L(-0.05, 0.04, k) * I, zoom: L(1.5, 1.1, k), rot: L(0.05, 0, k) * I, dolly: -0.14 * k * I };
      default: return { ox: 0, oy: 0, zoom: 1.08, rot: 0, dolly: 0 };
    }
  }

  /* ================= render WebGL (parallax com ray-march no mapa de profundidade) ================= */
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;
uniform sampler2D uImg,uDep;uniform vec2 uCover,uOff;uniform float uZoom,uRot,uDolly,uFocus,uSat,uCon,uExp,uWarm,uVin;uniform vec3 uTint;
void main(){
  vec2 p=v-.5;float c=cos(uRot),s=sin(uRot);p=mat2(c,-s,s,c)*p/uZoom;vec2 uv=p*uCover+.5;
  vec2 hit=uv,sPrev=uv;float prevDiff=-1.;
  for(int i=0;i<=56;i++){float z=1.-float(i)/56.;vec2 sp=uv-(uOff+(uv-.5)*uDolly)*(z-uFocus);float d=texture2D(uDep,clamp(sp,0.,1.)).r;float diff=d-z;
    if(diff>=0.){float t=i==0?0.:prevDiff/(prevDiff-diff);hit=mix(sPrev,sp,t);break;}prevDiff=diff;sPrev=sp;hit=sp;}
  vec3 col=texture2D(uImg,clamp(hit,.001,.999)).rgb;
  col*=exp2(uExp);col=(col-.5)*uCon+.5;float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,uSat);
  col+=vec3(uWarm,uWarm*.35,-uWarm);col*=uTint;col*=1.-uVin*smoothstep(.32,.9,length((v-.5)*vec2(1.,1.15)));
  gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
  function criarRender(W, H) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!gl) return null;
    const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uImg', 'uDep', 'uCover', 'uOff', 'uZoom', 'uRot', 'uDolly', 'uFocus', 'uSat', 'uCon', 'uExp', 'uWarm', 'uVin', 'uTint'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.uniform1i(U.uImg, 0); gl.uniform1i(U.uDep, 1);
    const texs = new Map();
    const tex = src => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)); return t; };
    return {
      canvas: cv,
      desenhar(foto, cam, cor) {
        let e = texs.get(foto);
        if (!e || e.depV !== foto.depV) { if (e) { gl.deleteTexture(e.img); gl.deleteTexture(e.dep); } e = { img: tex(foto.img), dep: tex(foto.dep), depV: foto.depV }; texs.set(foto, e); }
        gl.viewport(0, 0, W, H);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.img); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.dep);
        const ai = foto.img.width / foto.img.height, ao = W / H; gl.uniform2f(U.uCover, ai > ao ? ao / ai : 1, ai > ao ? 1 : ai / ao);
        gl.uniform2f(U.uOff, cam.ox, cam.oy); gl.uniform1f(U.uZoom, cam.zoom); gl.uniform1f(U.uRot, cam.rot); gl.uniform1f(U.uDolly, cam.dolly); gl.uniform1f(U.uFocus, 0.45);
        gl.uniform1f(U.uSat, cor.sat); gl.uniform1f(U.uCon, cor.con); gl.uniform1f(U.uExp, cor.exp); gl.uniform1f(U.uWarm, cor.warm); gl.uniform1f(U.uVin, cor.vin); gl.uniform3fv(U.uTint, cor.tint);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return cv;
      },
      liberar() { texs.forEach(e => { gl.deleteTexture(e.img); gl.deleteTexture(e.dep); }); texs.clear(); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); },
    };
  }
  /** reserva sem WebGL: Ken Burns 2D */
  function desenhar2D(ctx, W, H, foto, cam, cor) {
    const ai = foto.img.width / foto.img.height, ao = W / H, s = (ai > ao ? H / foto.img.height : W / foto.img.width) * cam.zoom;
    ctx.save(); ctx.filter = `saturate(${cor.sat}) contrast(${cor.con}) brightness(${Math.pow(2, cor.exp)})`; ctx.translate(W / 2 + cam.ox * W * 2, H / 2 + cam.oy * H * 2); ctx.rotate(cam.rot); ctx.drawImage(foto.img, -foto.img.width * s / 2, -foto.img.height * s / 2, foto.img.width * s, foto.img.height * s); ctx.restore();
  }

  /* ================= fotos e profundidade ================= */
  const reduzir = (src, max) => { const k = Math.min(1, max / Math.max(src.width, src.height)), c = document.createElement('canvas'); c.width = Math.round(src.width * k); c.height = Math.round(src.height * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; };
  /** profundidade rápida: chão perto, céu longe, cor viva um pouco mais perto */
  function profundidadeRapida(img) {
    const p = reduzir(img, 160), x = p.getContext('2d'), d = x.getImageData(0, 0, p.width, p.height), a = d.data;
    for (let j = 0; j < p.height; j++) for (let i = 0; i < p.width; i++) {
      const o = (j * p.width + i) * 4, r = a[o] / 255, g = a[o + 1] / 255, b = a[o + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), lu = 0.3 * r + 0.59 * g + 0.11 * b, y = j / p.height;
      let z = 0.12 + 0.72 * Math.pow(y, 1.25) + 0.1 * (mx - mn);
      if (y < 0.55 && b > r && lu > 0.55) z -= 0.12 * (1 - y); // céu
      z = Math.round(US.clamp(z) * 255); a[o] = a[o + 1] = a[o + 2] = z; a[o + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return suavizar(p, 5);
  }
  function suavizar(src, px) { const c = document.createElement('canvas'); c.width = 384; c.height = Math.round(384 * src.height / src.width); const x = c.getContext('2d'); x.filter = `blur(${px}px)`; x.drawImage(src, -px, -px, c.width + px * 2, c.height + px * 2); return c; }
  let tfP = null, estP = null, iaFalhou = false;
  async function profundidadeIA(foto, prog) {
    if (iaFalhou) throw new Error('sem IA');
    tfP = tfP || import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1');
    const tf = await tfP;
    estP = estP || tf.pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'q8', progress_callback: e => e && e.status === 'progress' && prog && prog(e.progress / 100) });
    const est = await estP, pq = reduzir(foto.img, 518);
    const url = URL.createObjectURL(await new Promise(ok => pq.toBlob(ok, 'image/jpeg', 0.9)));
    try { const out = await est(url); return suavizar(out.depth.toCanvas(), 2); } finally { URL.revokeObjectURL(url); }
  }
  /* casa de exemplo (quando ainda não tem foto): cor + profundidade desenhadas juntas */
  function casaExemplo() {
    const W = 1280, H = 1600, img = document.createElement('canvas'), dep = document.createElement('canvas');
    img.width = dep.width = W; img.height = dep.height = H;
    const c = img.getContext('2d'), d = dep.getContext('2d'), z = v => `rgb(${v},${v},${v})`;
    const ceu = c.createLinearGradient(0, 0, 0, H * 0.55); ceu.addColorStop(0, '#1e3a8a'); ceu.addColorStop(0.6, '#f59e0b'); ceu.addColorStop(1, '#fde68a'); c.fillStyle = ceu; c.fillRect(0, 0, W, H);
    const dz = d.createLinearGradient(0, 0, 0, H); dz.addColorStop(0, z(10)); dz.addColorStop(0.5, z(40)); dz.addColorStop(1, z(250)); d.fillStyle = dz; d.fillRect(0, 0, W, H);
    c.fillStyle = '#fff7d6'; c.shadowColor = '#fde68a'; c.shadowBlur = 80; c.beginPath(); c.arc(W * 0.78, H * 0.3, 70, 0, 7); c.fill(); c.shadowBlur = 0;
    const morro = (y, amp, cor, zz) => { [c, d].forEach((x, k) => { x.fillStyle = k ? z(zz) : cor; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 20) x.lineTo(i, y - amp * Math.sin(i / W * 5 + y)); x.lineTo(W, H); x.fill(); }); };
    morro(H * 0.5, 40, '#3f2a4a', 45); morro(H * 0.56, 30, '#28402c', 75);
    const g = c.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, '#2f5d34'); g.addColorStop(1, '#1b3a20'); c.fillStyle = g; c.fillRect(0, H * 0.6, W, H);
    const dg = d.createLinearGradient(0, H * 0.6, 0, H); dg.addColorStop(0, z(110)); dg.addColorStop(1, z(255)); d.fillStyle = dg; d.fillRect(0, H * 0.6, W, H);
    const caixa = (x, y, w, h, cor, zz) => { c.fillStyle = cor; c.fillRect(x, y, w, h); d.fillStyle = z(zz); d.fillRect(x, y, w, h); };
    caixa(W * 0.18, H * 0.43, W * 0.64, H * 0.22, '#e7e2d8', 150); caixa(W * 0.5, H * 0.36, W * 0.36, H * 0.3, '#f5f1ea', 165);
    c.fillStyle = '#26262b'; c.fillRect(W * 0.16, H * 0.42, W * 0.68, 18); c.fillRect(W * 0.48, H * 0.35, W * 0.4, 18);
    for (let i = 0; i < 4; i++) caixa(W * (0.22 + i * 0.065), H * 0.5, W * 0.045, H * 0.08, '#fbbf24', 152);
    caixa(W * 0.55, H * 0.41, W * 0.26, H * 0.1, '#fcd34d', 168); caixa(W * 0.55, H * 0.54, W * 0.12, H * 0.11, '#3b2a1e', 168);
    caixa(W * 0.12, H * 0.72, W * 0.5, H * 0.07, '#22d3ee', 205); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(W * 0.14, H * 0.735, W * 0.3, 6);
    for (let i = 0; i < 5; i++) { const x = W * (0.05 + i * 0.22), y = H * (0.62 + (i % 2) * 0.05); c.fillStyle = '#14532d'; c.beginPath(); c.arc(x, y, 60 + i * 6, 0, 7); c.fill(); d.fillStyle = z(185 + i * 8); d.beginPath(); d.arc(x, y, 60 + i * 6, 0, 7); d.fill(); }
    return { id: 'exemplo', nome: 'exemplo', img, dep: suavizar(dep, 3), depV: 1, ia: true, exemplo: true };
  }

  /* ================= plano do vídeo ================= */
  function montarPlano(o) {
    const fotos = o.fotos.length ? o.fotos : [o.exemplo], n = fotos.length, tr = n > 1 ? 0.8 : 0, FIM = 3.4;
    let d = o.porFoto; const narrDur = o.narr && o.narr.buffer ? o.narr.buffer.duration + 1.4 : 0;
    const total0 = n * d - (n - 1) * tr + FIM; if (narrDur > total0) d = (narrDur - FIM + (n - 1) * tr) / n;
    const movs = o.movs.includes('auto') || !o.movs.length ? AUTO : o.movs;
    const segs = fotos.map((f, i) => ({ foto: f, ini: i * (d - tr), fim: i * (d - tr) + d, mov: movs[i % movs.length] }));
    const dur = segs[n - 1].fim + FIM; segs[n - 1].fim = dur;
    const palavras = o.narr ? o.narr.palavras.map(w => ({ ...w, ini: w.ini + 0.6, fim: w.fim + 0.6 })) : [];
    return { segs, dur, tr, fimCard: dur - FIM, palavras, narr: o.narr, ...o };
  }
  function overlays(ctx, W, H, t, pl) {
    const k = Math.min(W, H) / 1080, vert = H > W, X = pl.textos, tipo = (TIPOS.find(x => x[0] === pl.tipo) || TIPOS[0])[1];
    ctx.save(); ctx.textBaseline = 'alphabetic';
    if (pl.hud) {
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3 * k; const m = 50 * k, L = 60 * k;
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x, y + sy * L); ctx.lineTo(x, y); ctx.lineTo(x + sx * L, y); ctx.stroke(); });
      ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ef4444' : 'rgba(239,68,68,.25)'; ctx.beginPath(); ctx.arc(m + 34 * k, m + 40 * k, 10 * k, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `600 ${26 * k}px Inter`; ctx.textAlign = 'left'; ctx.fillText('REC  ' + new Date(t * 1000).toISOString().substr(14, 5), m + 54 * k, m + 49 * k);
      ctx.textAlign = 'right'; ctx.fillText(`ALT ${Math.round(80 + 40 * Math.sin(t * 0.4))}m   4K`, W - m - 20 * k, m + 49 * k);
    }
    // abertura
    const ka = 1 - P(t, 3, 3.6);
    if (ka > 0 && (X.titulo || tipo)) {
      const ki = E.out(P(t, 0.2, 0.9)), y = H * (vert ? 0.2 : 0.22);
      ctx.globalAlpha = ka * ki; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, y - 150 * k, W, 250 * k);
      ctx.fillStyle = '#fde68a'; ctx.font = `700 ${30 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText((tipo + (X.bairro ? ' · ' + X.bairro : '')).toUpperCase(), W / 2, y - 80 * k);
      ctx.translate(0, (1 - ki) * 30 * k); US.textoBloco(ctx, X.titulo || tipo, W / 2, y, W * 0.86, (vert ? 96 : 84) * k, { fonte: 'Anton, Impact, sans-serif', peso: 400, caixa: true, cor: '#fff', sombra: 'rgba(0,0,0,.6)' });
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    }
    // faixa de preço
    const kl = P(t, 3.4, 4.1) * (1 - P(t, pl.fimCard - 0.4, pl.fimCard));
    if (kl > 0 && (X.preco || X.bairro)) {
      const y = H * (vert ? 0.74 : 0.8), x0 = 60 * k - (1 - E.out(kl)) * 500 * k; ctx.globalAlpha = US.clamp(kl * 1.5);
      ctx.font = `800 ${(vert ? 58 : 50) * k}px Inter`; const wp = X.preco ? ctx.measureText(X.preco).width : 0;
      if (X.preco) { ctx.fillStyle = '#fbbf24'; US.rr(ctx, x0, y - 62 * k, wp + 50 * k, 84 * k, 20 * k); ctx.fill(); ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.fillText(X.preco, x0 + 25 * k, y); }
      if (X.bairro) { ctx.fillStyle = '#fff'; ctx.font = `600 ${32 * k}px Inter`; ctx.textAlign = 'left'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 12 * k; ctx.fillText('📍 ' + X.bairro, x0 + 4 * k, y + (X.preco ? 70 : 0) * k); ctx.shadowBlur = 0; }
      ctx.globalAlpha = 1;
    }
    // cartão final
    const kf = P(t, pl.fimCard - 0.2, pl.fimCard + 0.6);
    if (kf > 0) {
      ctx.fillStyle = `rgba(0,0,0,${0.62 * kf})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = E.out(kf);
      let y = H * (vert ? 0.34 : 0.3);
      if (pl.logo) { const lh = 120 * k, lw = lh * pl.logo.width / pl.logo.height; ctx.drawImage(pl.logo, W / 2 - lw / 2, y - lh - 40 * k, lw, lh); }
      US.textoBloco(ctx, X.titulo || tipo, W / 2, y, W * 0.84, (vert ? 88 : 76) * k, { fonte: 'Anton, Impact, sans-serif', peso: 400, caixa: true, cor: '#fff' }); y += (vert ? 190 : 150) * k;
      if (X.preco) { ctx.fillStyle = '#fbbf24'; ctx.font = `800 ${(vert ? 76 : 64) * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText(X.preco, W / 2, y); y += 90 * k; }
      if (X.contato) { ctx.fillStyle = '#e5e7eb'; ctx.font = `600 ${40 * k}px Inter`; ctx.fillText('WhatsApp ' + X.contato, W / 2, y); y += 100 * k; }
      if (X.chamada) {
        const pul = 1 + 0.04 * Math.sin(t * 6); ctx.font = `800 ${40 * k}px Inter`; const w = ctx.measureText(X.chamada).width + 90 * k;
        ctx.save(); ctx.translate(W / 2, y); ctx.scale(pul, pul); ctx.fillStyle = '#22c55e'; ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 30 * k; US.rr(ctx, -w / 2, -52 * k, w, 96 * k, 48 * k); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(X.chamada, 0, 12 * k); ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    if (pl.legendas && pl.palavras.length) { pl._lo = pl._lo || {}; const lo = pl._lo[W] || (pl._lo[W] = { estilo: 'caixa', y: vert ? 0.62 : 0.68, tam: Math.round(Math.min(W, H) * 0.06) }); US.legendas.desenhar(ctx, W, H, pl.palavras, t, lo); }
    ctx.restore();
  }
  function desenhar(ctx, W, H, t, pl, rd) {
    const cor = CORES[pl.cor] || CORES.natural;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    pl.segs.forEach((s, i) => {
      if (t < s.ini || t > s.fim) return;
      const a = i === 0 ? 1 : E.inOut(P(t, s.ini, s.ini + pl.tr)), cam = camera(s.mov, (t - s.ini) / (s.fim - s.ini), pl.intens);
      ctx.globalAlpha = a; if (rd) ctx.drawImage(rd.desenhar(s.foto, cam, cor), 0, 0, W, H); else desenhar2D(ctx, W, H, s.foto, cam, cor);
    });
    ctx.globalAlpha = 1; ctx.fillStyle = `rgba(0,0,0,${1 - P(t, 0, 0.5)})`; ctx.fillRect(0, 0, W, H);
    overlays(ctx, W, H, t, pl);
    US.acabamento(ctx, W, H, { vinheta: 0, grao: false });
  }

  /* ================= áudio ================= */
  async function audioDe(pl) {
    const faixas = [];
    if (pl.narr && pl.narr.buffer) faixas.push({ buffer: pl.narr.buffer, em: 0.6, vol: 1 });
    if (pl.musica) faixas.push({ buffer: pl.musica, em: 0, vol: pl.narr && pl.narr.buffer ? 0.28 : 0.6, loop: true, dur: pl.dur, fadeIn: 0.8, fadeOut: 2 });
    try { const wh = await US.sfx('whoosh'); pl.segs.slice(1).forEach(s => faixas.push({ buffer: wh, em: Math.max(0, s.ini - 0.25), vol: 0.45 })); faixas.push({ buffer: await US.sfx('riser'), em: Math.max(0, pl.fimCard - 1.6), vol: 0.35 }); faixas.push({ buffer: await US.sfx('ding'), em: pl.fimCard + 0.3, vol: 0.4 }); } catch (e) { /* sem efeitos */ }
    return US.mixar(pl.dur, faixas);
  }

  /* ================= tela ================= */
  const EST = { fotos: [], tipo: 'casa', cor: 'quente', movs: ['auto'], porFoto: 4, intens: 1, formato: 'vertical', hud: false, legendas: true, narrar: true, musica: null, musicaNome: '', logo: null, textos: { titulo: '', preco: '', bairro: '', contato: '', chamada: 'Agende sua visita', destaques: '' }, roteiro: '', exemplo: null, play: null, rd: null, status: '' };
  const chips = (id, lista, attr) => `<div class="chips" id="${id}">${lista.map(([v, n]) => `<button type="button" data-${attr}="${v}">${n}</button>`).join('')}</div>`;
  function montar(raiz) {
    raiz.innerHTML = `<h1>Imóvel estilo drone</h1><p class="sub">Mande de 1 a 10 fotos. A câmera voa pela cena em 3D, com textos, preço e chamada para o WhatsApp.</p>
      <div class="duas">
        <div><div class="palco vert" id="dr-palco"><canvas id="dr-cv" width="540" height="960"></canvas></div>
          <p class="muted" id="dr-st" style="text-align:center;min-height:20px"></p></div>
        <div class="card">
          <label>Fotos do imóvel</label><div class="dr-fotos" id="dr-fotos"></div>
          <input type="file" id="dr-arq" accept="image/*" multiple hidden>
          <label>Tipo</label>${chips('dr-tipo', TIPOS, 'v')}
          <label>Movimentos da câmera</label>${chips('dr-mov', MOVS, 'v')}
          <label>Cor</label>${chips('dr-cor', Object.entries(CORES).map(([k, v]) => [k, v.nome]), 'v')}
          <div class="dr-2"><div><label for="dr-dur">Segundos por foto: <b id="dr-durv">4</b></label><input type="range" id="dr-dur" min="3" max="8" step="0.5" value="4"></div>
            <div><label for="dr-int">Intensidade: <b id="dr-intv">100%</b></label><input type="range" id="dr-int" min="0.4" max="1.6" step="0.1" value="1"></div></div>
          <label for="dr-titulo">Título</label><input id="dr-titulo" data-t="titulo" placeholder="Casa térrea com piscina">
          <div class="dr-2"><div><label for="dr-preco">Preço</label><input id="dr-preco" data-t="preco" placeholder="R$ 890 mil"></div><div><label for="dr-bairro">Bairro / cidade</label><input id="dr-bairro" data-t="bairro" placeholder="Jardim Europa, SP"></div></div>
          <div class="dr-2"><div><label for="dr-contato">WhatsApp</label><input id="dr-contato" data-t="contato" inputmode="tel" placeholder="(11) 99999-0000"></div><div><label for="dr-chamada">Chamada</label><input id="dr-chamada" data-t="chamada"></div></div>
          <label for="dr-dest">Destaques (para a narração)</label><input id="dr-dest" data-t="destaques" placeholder="3 suítes, piscina, área gourmet">
          <label for="dr-rot">Narração</label><textarea id="dr-rot" rows="4" placeholder="Escreva ou toque em Escrever para mim"></textarea>
          <div class="linha"><button class="btn peq" type="button" id="dr-esc">Escrever para mim</button><button class="btn peq" type="button" id="dr-mus">Música</button><button class="btn peq" type="button" id="dr-logo">Logo</button>
            <input type="file" id="dr-mus-a" accept="audio/*" hidden><input type="file" id="dr-logo-a" accept="image/*" hidden></div>
          <div class="chips" id="dr-op"><button type="button" data-o="narrar">Narrar</button><button type="button" data-o="legendas">Legendas</button><button type="button" data-o="hud">HUD de drone</button></div>
          <label>Formato</label><div class="seg" id="dr-fmt"><button type="button" data-f="vertical">Reels 9:16</button><button type="button" data-f="horizontal">YouTube 16:9</button><button type="button" data-f="quadrado">Feed 1:1</button></div>
          <button class="btn pri cheio" type="button" id="dr-go" style="margin-top:10px">Gerar vídeo do imóvel</button>
        </div>
      </div>`;
    const st = document.createElement('style'); st.textContent = '.dr-fotos{display:flex;gap:8px;flex-wrap:wrap}.dr-f{position:relative;width:64px;height:64px;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:var(--p2)}.dr-f img{width:100%;height:100%;object-fit:cover}.dr-f button{position:absolute;top:2px;right:2px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:12px;padding:0}.dr-f i{position:absolute;left:4px;bottom:3px;font-style:normal;font-size:10px;font-weight:700;background:var(--v2);color:#fff;border-radius:6px;padding:1px 5px}.dr-add{width:64px;height:64px;border-radius:12px;border:1px dashed var(--v);background:transparent;color:var(--v);font-size:28px}.dr-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}input[type=range]{width:100%;accent-color:var(--v)}'; raiz.appendChild(st);
    EST.exemplo = casaExemplo();
    const arq = $('dr-arq');
    $('dr-fotos').onclick = e => { const x = e.target.closest('[data-x]'); if (x) { EST.fotos = EST.fotos.filter(f => f.id !== x.dataset.x); fotosUI(); atualizar(); } else if (e.target.closest('.dr-add')) arq.click(); };
    arq.onchange = async () => { const fs = [...arq.files].slice(0, 10 - EST.fotos.length); arq.value = ''; for (const f of fs) await addFoto(f); profundidades(); };
    const sel = (id, campo, multi) => $(id).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v; if (multi) { let l = EST[campo].filter(x => x !== 'auto' && x !== v); if (v === 'auto') l = ['auto']; else if (!EST[campo].includes(v)) l.push(v); EST[campo] = l.length ? l : ['auto']; } else EST[campo] = v; atualizar(); };
    sel('dr-tipo', 'tipo'); sel('dr-cor', 'cor'); sel('dr-mov', 'movs', true);
    $('dr-op').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; EST[b.dataset.o] = !EST[b.dataset.o]; atualizar(); };
    $('dr-fmt').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; EST.formato = b.dataset.f; atualizar(true); };
    $('dr-dur').oninput = e => { EST.porFoto = +e.target.value; $('dr-durv').textContent = e.target.value; atualizar(); };
    $('dr-int').oninput = e => { EST.intens = +e.target.value; $('dr-intv').textContent = Math.round(e.target.value * 100) + '%'; atualizar(); };
    raiz.querySelectorAll('[data-t]').forEach(i => { i.value = EST.textos[i.dataset.t]; i.oninput = () => { EST.textos[i.dataset.t] = i.value.trim(); if (EST.pl) EST.pl.textos = EST.textos; }; });
    $('dr-rot').oninput = e => { EST.roteiro = e.target.value; };
    $('dr-esc').onclick = () => { $('dr-rot').value = EST.roteiro = roteiroAuto(); };
    $('dr-mus').onclick = () => $('dr-mus-a').click(); $('dr-logo').onclick = () => $('dr-logo-a').click();
    $('dr-mus-a').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { EST.musica = await US.decodificar(await f.arrayBuffer()); EST.musicaNome = f.name; US.app.toast('Música pronta: ' + f.name); } catch (x) { US.app.toast('Não consegui ler essa música.', true); } };
    $('dr-logo-a').onchange = async e => { const f = e.target.files[0]; if (!f) return; EST.logo = reduzir(await createImageBitmap(f), 400); atualizar(); };
    $('dr-go').onclick = gerarVideo;
    fotosUI(); atualizar(true);
  }
  function fotosUI() {
    const el = $('dr-fotos'); if (!el) return;
    el.innerHTML = EST.fotos.map(f => `<div class="dr-f"><img alt="" src="${f.mini}"><button type="button" data-x="${f.id}" aria-label="Tirar foto">✕</button>${f.ia ? '<i>3D</i>' : ''}</div>`).join('') + (EST.fotos.length < 10 ? '<button class="dr-add" type="button" aria-label="Adicionar fotos">+</button>' : '');
  }
  async function addFoto(f) {
    try {
      const bm = await createImageBitmap(f, { imageOrientation: 'from-image' }), img = reduzir(bm, 1920); bm.close && bm.close();
      EST.fotos.push({ id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), img, dep: profundidadeRapida(img), depV: 1, ia: false, mini: reduzir(img, 160).toDataURL('image/jpeg', 0.7) });
      fotosUI(); atualizar();
    } catch (e) { US.app.toast('Não consegui abrir uma das fotos.', true); }
  }
  let rodandoIA = false;
  async function profundidades() {
    if (rodandoIA) return; rodandoIA = true;
    for (const f of EST.fotos) {
      if (f.ia || f.iaErro) continue;
      try { status('Lendo a profundidade das fotos (só na 1ª vez baixa ~25 MB)…'); f.dep = await profundidadeIA(f, k => status(`Baixando o leitor 3D grátis… ${Math.round(k * 100)}%`)); f.depV++; f.ia = true; fotosUI(); }
      catch (e) { f.iaErro = true; iaFalhou = true; status('Sem internet para o 3D completo: usando o modo rápido.'); }
    }
    rodandoIA = false; if (EST.fotos.every(f => f.ia)) status(EST.fotos.length ? 'Fotos prontas em 3D.' : '');
  }
  const status = s => { EST.status = s; const el = $('dr-st'); if (el) el.textContent = s; };
  function roteiroAuto() {
    const X = EST.textos, tipo = (TIPOS.find(x => x[0] === EST.tipo) || TIPOS[0])[1].toLowerCase(), r = US.rng(US.semente());
    const abre = US.pick(r, ['Imagina acordar todo dia num lugar assim.', 'Olha só esse imóvel.', 'Esse aqui vai te fazer querer mudar hoje.', 'Se você procura o lugar certo, para tudo e assiste.']);
    return [abre, `${X.titulo || ('Um ' + tipo + ' incrível')}${X.bairro ? ', em ' + X.bairro : ''}.`, X.destaques ? `Tem ${X.destaques}.` : '', X.preco ? `Tudo isso por ${X.preco}.` : '', `${X.chamada || 'Agende sua visita'}${X.contato ? ' pelo WhatsApp que está na tela' : ''}.`].filter(Boolean).join(' ');
  }
  function marcar() {
    const on = (id, f) => document.querySelectorAll(`#${id} button`).forEach(b => b.classList.toggle('on', f(b)));
    on('dr-tipo', b => b.dataset.v === EST.tipo); on('dr-cor', b => b.dataset.v === EST.cor); on('dr-mov', b => EST.movs.includes(b.dataset.v));
    on('dr-op', b => !!EST[b.dataset.o]); on('dr-fmt', b => b.dataset.f === EST.formato);
  }
  function atualizar(redimensionar) {
    if (!$('dr-cv')) return; marcar();
    const cv = $('dr-cv'), [w, h] = { vertical: [540, 960], horizontal: [960, 540], quadrado: [720, 720] }[EST.formato];
    $('dr-palco').className = 'palco ' + (EST.formato === 'vertical' ? 'vert' : EST.formato === 'quadrado' ? 'quad' : 'hor');
    if (redimensionar || cv.width !== w || !EST.rd) { cv.width = w; cv.height = h; if (EST.rd) EST.rd.liberar(); try { EST.rd = criarRender(w, h); } catch (e) { EST.rd = null; } }
    EST.pl = montarPlano({ ...EST, narr: EST.roteiro && EST.legendas ? { buffer: null, palavras: US.estimar(EST.roteiro) } : null });
    if (EST.play) EST.play.parar(); const pl = EST.pl;
    EST.play = US.tocar(cv, { dur: pl.dur, repetir: true, desenhar: (ctx, t) => desenhar(ctx, w, h, t, pl, EST.rd) });
  }
  async function gerarVideo() {
    const [W, H] = US.app.tamanho(EST.formato), fps = US.app.qualidade().fps;
    if (EST.play) { EST.play.parar(); EST.play = null; }
    await US.app.gerar('Gerando vídeo do imóvel', async (prog, cancelado) => {
      await US.fontes();
      if (EST.fotos.some(f => !f.ia && !f.iaErro)) { prog('Lendo a profundidade das fotos', 0.02); await profundidades(); }
      let narr = null; const texto = EST.narrar ? (EST.roteiro || roteiroAuto()) : '';
      if (texto) narr = await US.narrar(texto, { progresso: (e, k) => prog(e, 0.05 + 0.2 * (k || 0)), aviso: m => US.app.toast(m) });
      if (cancelado()) throw new Error('cancelado');
      const pl = montarPlano({ ...EST, narr }); prog('Mixando o som', 0.26);
      const audio = await audioDe(pl); let rd = null; try { rd = criarRender(W, H); } catch (e) { rd = null; }
      let thumb = null;
      try {
        const blob = await US.exportarVideo({ W, H, fps, dur: pl.dur, audio, cancelado, progresso: k => prog('Voando pelo imóvel', 0.28 + 0.7 * k),
          desenhar: (ctx, t) => { desenhar(ctx, W, H, t, pl, rd); if (!thumb && t > 1.6) thumb = US.miniatura(ctx.canvas); } });
        await US.app.salvarVideo(blob, { nome: EST.textos.titulo || 'Imóvel estilo drone', tipo: 'drone', thumb, dur: pl.dur, W, H, voz: narr ? narr.fonte : 'Sem voz' });
      } finally { rd && rd.liberar(); }
      US.app.ir('meus');
    });
    if (!EST.play && $('dr-cv')) atualizar();
  }
  US.drone = { camera, criarRender, montarPlano, desenhar, casaExemplo, profundidadeRapida };
  US.modulos = US.modulos || {}; US.modulos.drone = { montar, aoAbrir() { if (!EST.play && $('dr-cv')) atualizar(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && EST.play) { EST.play.parar(); EST.play = null; } });
})(window);
