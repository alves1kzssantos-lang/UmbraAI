/**
 * ECLIPSE X1 · Motor de realismo
 * Passa todo cenário por um pipeline de cinema antes de desenhar os personagens:
 *  1) profundidade de campo: o fundo é renderizado em meia resolução e suavizado; os personagens ficam nítidos
 *  2) perspectiva atmosférica: névoa no horizonte (o que está longe perde contraste, como na vida real)
 *  3) luz direcional: brilho vindo do lado da fonte de luz e sombra no chão
 *  4) grade de cor por cenário (quente no deserto, fria à noite, verde-azulada no fundo do mar)
 * Bônus de desempenho: o fundo desenha 1/4 dos pixels.
 */
(function (U) {
  'use strict';
  // luz: x,y da fonte (0..1), cor da luz, cor da névoa, tinta ambiente (multiplica) e força
  const LUZ = {
    padrao: { x: 0.85, y: 0.1, luz: [1, 0.93, 0.78], nevoa: [0.86, 0.92, 1], amb: null, f: 1 },
    praia: { x: 0.8, y: 0.1, luz: [1, 0.9, 0.7], nevoa: [0.9, 0.95, 1], f: 1.1 },
    deserto: { x: 0.5, y: 0.2, luz: [1, 0.78, 0.5], nevoa: [1, 0.86, 0.65], amb: [1, 0.9, 0.78], f: 1.25 },
    noite: { x: 0.85, y: 0.08, luz: [0.7, 0.8, 1], nevoa: [0.3, 0.36, 0.6], amb: [0.85, 0.88, 1], f: 0.8 },
    cidade_zumbi: { x: 0.5, y: 0.25, luz: [1, 0.55, 0.3], nevoa: [0.7, 0.35, 0.25], amb: [1, 0.78, 0.7], f: 1.1 },
    tempestade: { x: 0.3, y: 0.1, luz: [0.75, 0.82, 1], nevoa: [0.4, 0.45, 0.6], amb: [0.7, 0.76, 0.92], f: 0.8 },
    estrada: { x: 0.5, y: 0.95, luz: [1, 0.92, 0.7], nevoa: [0.25, 0.25, 0.45], amb: [0.7, 0.74, 0.95], f: 0.9 },
    espaco: { x: 0.8, y: 0.25, luz: [1, 0.75, 0.6], nevoa: [0.3, 0.2, 0.5], amb: [0.85, 0.8, 1], f: 0.9 },
    fundo_mar: { x: 0.5, y: 0, luz: [0.6, 1, 1], nevoa: [0.1, 0.45, 0.6], f: 1 },
    cassino: { x: 0.5, y: 0.1, luz: [1, 0.8, 0.4], nevoa: [0.5, 0.1, 0.15], amb: [1, 0.82, 0.78], f: 1 },
    prisao: { x: 0.65, y: 0.1, luz: [0.85, 0.9, 1], nevoa: [0.3, 0.32, 0.38], amb: [0.82, 0.86, 0.95], f: 0.9 },
    mansao: { x: 0.5, y: 0.1, luz: [1, 0.85, 0.55], nevoa: [0.5, 0.25, 0.2], amb: [1, 0.9, 0.8], f: 1 },
    hospital: { x: 0.75, y: 0.15, luz: [0.92, 1, 1], nevoa: [0.85, 0.95, 0.96], f: 0.9 },
    neve: { x: 0.8, y: 0.12, luz: [0.95, 0.97, 1], nevoa: [0.92, 0.95, 1], amb: [0.92, 0.95, 1], f: 1 },
    floresta: { x: 0.85, y: 0.08, luz: [1, 0.95, 0.75], nevoa: [0.82, 0.92, 0.85], f: 1 },
    castelo: { x: 0.3, y: 0.25, luz: [1, 0.75, 0.5], nevoa: [1, 0.8, 0.7], f: 1.1 },
    metro: { x: 0.5, y: 0.05, luz: [1, 0.97, 0.88], nevoa: [0.75, 0.75, 0.72], f: 0.8 },
  };
  const cfg = () => (U.motores && U.motores.cfg && U.motores.cfg.anima) || {};
  const ativo = () => cfg().realismo !== false;
  let off = null, offT = null;

  /** desenha o cenário pelo pipeline de realismo e devolve o chão */
  function fundo(ctx, desenhar, W, H, T, rnd, cena) {
    const base = ctx.c.canvas.width / W, q = 0.5, w = Math.max(2, Math.round(ctx.c.canvas.width * q)), h = Math.max(2, Math.round(ctx.c.canvas.height * q));
    if (!off || off.width !== w || off.height !== h) { off = document.createElement('canvas'); off.width = w; off.height = h; offT = new U.Tela(off, base * q); }
    offT.c.setTransform(1, 0, 0, 1, 0, 0); offT.c.globalAlpha = 1; offT.c.globalCompositeOperation = 'source-over'; offT.c.filter = 'none'; offT.c.clearRect(0, 0, w, h);
    offT.reiniciar && offT.reiniciar();
    if (cena._espelho) { offT.save(); offT.translate(W, 0); offT.scale(-1, 1); }
    let chao = desenhar(offT, W, H, T, rnd);
    if (cena._espelho) offT.restore();
    const L = Object.assign({}, LUZ.padrao, LUZ[cena._cenario] || {}), c = offT.c, s = base * q;
    c.save(); c.setTransform(s, 0, 0, s, 0, 0);
    // 2) névoa no horizonte
    const hz = chao - H * 0.18, g = c.createLinearGradient(0, hz - H * 0.2, 0, chao);
    g.addColorStop(0, `rgba(${L.nevoa.map(v => v * 255 | 0)},0)`); g.addColorStop(0.75, `rgba(${L.nevoa.map(v => v * 255 | 0)},0.13)`); g.addColorStop(1, `rgba(${L.nevoa.map(v => v * 255 | 0)},0.04)`);
    c.fillStyle = g; c.fillRect(0, hz - H * 0.2, W, chao - hz + H * 0.2);
    // 3) luz direcional (screen) e sombra no chão (multiply)
    c.globalCompositeOperation = 'screen';
    const lx = (cena._espelho ? 1 - L.x : L.x) * W, ly = L.y * H, rl = Math.max(W, H) * 0.75, gl = c.createRadialGradient(lx, ly, 0, lx, ly, rl);
    gl.addColorStop(0, `rgba(${L.luz.map(v => v * 255 | 0)},${0.32 * L.f})`); gl.addColorStop(0.45, `rgba(${L.luz.map(v => v * 255 | 0)},${0.08 * L.f})`); gl.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gl; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'multiply';
    const gs = c.createLinearGradient(0, chao, 0, H); gs.addColorStop(0, 'rgba(255,255,255,1)'); gs.addColorStop(1, 'rgba(175,175,188,1)');
    c.fillStyle = gs; c.fillRect(0, chao, W, H - chao);
    // 4) grade de cor do cenário
    if (L.amb) { c.fillStyle = `rgb(${L.amb.map(v => v * 255 | 0)})`; c.fillRect(0, 0, W, H); }
    c.restore();
    // 1) profundidade de campo: meia resolução ampliada com suavização + leve desfoque
    const m = ctx.c; m.save(); m.imageSmoothingEnabled = true; m.imageSmoothingQuality = 'high'; m.filter = `blur(${(0.9 * base).toFixed(2)}px)`; // ~1 px no Full HD, proporcional na prévia
    m.drawImage(off, 0, 0, W, H); m.restore(); m.filter = 'none'; // coordenadas lógicas: a câmera atual vale para o fundo também
    U._luzCena = L;
    return chao;
  }

  U.real = { ativo, fundo, LUZ };
})(window.UMBRA = window.UMBRA || {});
