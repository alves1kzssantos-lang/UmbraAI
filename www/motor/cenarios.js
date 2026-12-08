/** UMBRA Motor — 12 cenários animados em camadas + HUD de série (porte de cenarios.py).
 *  Cada cenário desenha o fundo inteiro e devolve a altura do chão. */
(function (U) {
  'use strict';
  const { aleatorio, rrect } = U.util;
  const PI = Math.PI, sin = Math.sin, abs = Math.abs;

  function grad_v(ctx, x, y, w, h, c1, c2) {
    const g = ctx.linear(0, y, 0, y + h); g.add_color_stop_rgb(0, ...c1); g.add_color_stop_rgb(1, ...c2);
    ctx.rectangle(x, y, w, h); ctx.set_source(g); ctx.fill();
  }
  function nuvem(ctx, x, y, k) {
    for (const [dx, dy, r] of [[0, 0, 38], [42, -18, 46], [90, 0, 40], [45, 12, 40], [-30, 10, 28], [122, 12, 28]]) {
      ctx.new_sub_path(); ctx.arc(x + dx * k, y + dy * k, r * k, 0, 2 * PI); ctx.close_path();
    }
    ctx.set_source_rgb(0.98, 0.98, 1); ctx.fill();
  }
  function sol(ctx, x, y, r, cor = [1, 0.82, 0.18], tempo = 0) {
    for (let i = 0; i < 3; i++) { ctx.arc(x, y, r * (1.5 + i * 0.35 + 0.05 * sin(tempo * 2)), 0, 2 * PI); ctx.set_source_rgba(...cor, 0.12); ctx.fill(); }
    const g = ctx.radial(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.add_color_stop_rgb(0, 1, 0.95, 0.6); g.add_color_stop_rgb(1, ...cor);
    ctx.arc(x, y, r, 0, 2 * PI); ctx.set_source(g); ctx.fill();
  }
  function palmeira(ctx, x, chao, k, tempo, lado = 1) {
    ctx.set_line_cap(1);
    const topo = [x + 40 * k * lado, chao - 330 * k];
    ctx.move_to(x, chao); ctx.curve_to(x + 10 * k * lado, chao - 120 * k, x + 30 * k * lado, chao - 250 * k, ...topo);
    ctx.set_source_rgb(0.42, 0.27, 0.14); ctx.set_line_width(24 * k); ctx.stroke();
    const bal = sin(tempo * 1.6 + x) * 0.06;
    [-2.6, -1.9, -1.2, -0.5, 0.2, 0.8].forEach((a, i) => {
      ctx.save(); ctx.translate(...topo); ctx.rotate(a + bal);
      ctx.move_to(0, 0); ctx.curve_to(60 * k, -40 * k, 120 * k, -10 * k, 160 * k, 40 * k); ctx.curve_to(110 * k, 10 * k, 60 * k, 10 * k, 0, 0);
      i % 2 ? ctx.set_source_rgb(0.16, 0.6, 0.24) : ctx.set_source_rgb(0.2, 0.7, 0.3);
      ctx.fill_preserve(); ctx.set_source_rgb(0.08, 0.35, 0.14); ctx.set_line_width(3 * k); ctx.stroke(); ctx.restore();
    });
    for (const dx of [-12, 10]) { ctx.arc(topo[0] + dx * k, topo[1] + 14 * k, 13 * k, 0, 2 * PI); ctx.set_source_rgb(0.35, 0.24, 0.12); ctx.fill(); }
  }
  function pinheiro(ctx, x, chao, k, cor = [0.13, 0.42, 0.26], neve = false) {
    ctx.rectangle(x - 10 * k, chao - 40 * k, 20 * k, 40 * k); ctx.set_source_rgb(0.35, 0.22, 0.12); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const y = chao - 40 * k - i * 70 * k, w = (110 - i * 26) * k;
      ctx.move_to(x - w, y); ctx.line_to(x, y - 120 * k); ctx.line_to(x + w, y); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
      if (neve) { ctx.move_to(x - w * 0.45, y - 66 * k); ctx.line_to(x, y - 120 * k); ctx.line_to(x + w * 0.45, y - 66 * k); ctx.close_path(); ctx.set_source_rgb(0.97, 0.98, 1); ctx.fill(); }
    }
  }
  function predio(ctx, x, base, w, h, cor, janela, aceso, quebrado = false, rnd = null) {
    ctx.rectangle(x, base - h, w, h); ctx.set_source_rgb(...cor); ctx.fill();
    if (quebrado) {
      ctx.move_to(x, base - h);
      for (let i = 0; i < 5; i++) ctx.line_to(x + w * (i + 0.5) / 5, base - h - (rnd.random() * 30 - 10));
      ctx.line_to(x + w, base - h); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
    }
    const cols = Math.max(1, Math.floor(w / 34)), rows = Math.max(1, Math.floor(h / 48));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = aceso && ((r * 7 + c * 13 + Math.floor(x)) % 5 === 0);
      ctx.rectangle(x + 10 + c * (w - 14) / cols, base - h + 14 + r * 48, (w - 14) / cols - 12, 26);
      ctx.set_source_rgb(...(on ? janela : cor.map(v => v * 0.75))); ctx.fill();
    }
  }

  function praia(ctx, W, H, tempo, rnd) {
    const hor = H * 0.55;
    grad_v(ctx, 0, 0, W, hor, [0.36, 0.66, 0.97], [0.7, 0.86, 1]);
    sol(ctx, W * 0.72, H * 0.17, H * 0.055, undefined, tempo);
    [[0.15, 0.14, 1], [0.42, 0.22, 1.3], [0.86, 0.1, 0.8]].forEach(([x, y, k], i) => nuvem(ctx, ((W * x + tempo * 12 * (i + 1)) % (W * 1.2)) - W * 0.1, H * y, k * W / 1920));
    grad_v(ctx, 0, hor, W, H * 0.16, [0.12, 0.55, 0.82], [0.25, 0.75, 0.88]);
    ctx.set_source_rgba(1, 1, 1, 0.7); ctx.set_line_width(3);
    for (let i = 0; i < 14; i++) { const x = (i * 157 + tempo * 30) % W, y = hor + 20 + (i * 37) % Math.floor(H * 0.12); ctx.new_sub_path(); ctx.arc(x, y, 14, PI * 1.15, PI * 1.85); ctx.stroke(); }
    const chao = H * 0.79;
    ctx.move_to(0, H * 0.7);
    for (let x = 0; x < W + 40; x += 40) ctx.line_to(x, H * 0.7 + sin(x / 90 + tempo * 1.4) * 6);
    ctx.line_to(W, H); ctx.line_to(0, H); ctx.close_path(); ctx.set_source_rgb(0.95, 0.83, 0.55); ctx.fill();
    ctx.set_source_rgba(0.55, 0.42, 0.22, 0.5);
    for (let i = 0; i < 160; i++) { ctx.new_sub_path(); ctx.arc(rnd.random() * W, H * 0.72 + rnd.random() * H * 0.28, 1.6, 0, 2 * PI); ctx.fill(); }
    palmeira(ctx, W * 0.07, chao + 20, W / 1920, tempo, 1);
    palmeira(ctx, W * 0.93, chao + 30, W / 1920 * 0.9, tempo, -1);
    return chao;
  }

  function cidade(ctx, W, H, tempo, rnd, zumbi = false, noite = false) {
    if (zumbi) { grad_v(ctx, 0, 0, W, H * 0.7, [0.32, 0.08, 0.06], [0.95, 0.45, 0.16]); sol(ctx, W * 0.7, H * 0.32, H * 0.08, [0.98, 0.5, 0.2], tempo); }
    else if (noite) {
      grad_v(ctx, 0, 0, W, H * 0.7, [0.03, 0.04, 0.12], [0.12, 0.14, 0.32]);
      for (let i = 0; i < 70; i++) { const a = 0.4 + 0.6 * abs(sin(tempo * 1.5 + i)); ctx.arc(rnd.random() * W, rnd.random() * H * 0.45, 1.6, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, a); ctx.fill(); }
      ctx.arc(W * 0.8, H * 0.16, H * 0.06, 0, 2 * PI); ctx.set_source_rgb(0.97, 0.96, 0.88); ctx.fill();
    } else {
      grad_v(ctx, 0, 0, W, H * 0.7, [0.45, 0.7, 0.96], [0.8, 0.9, 1]); sol(ctx, W * 0.18, H * 0.15, H * 0.05, undefined, tempo);
      nuvem(ctx, ((W * 0.6 + tempo * 15) % (W * 1.2)) - W * 0.1, H * 0.12, W / 1920);
    }
    const base = H * 0.74;
    const longe = zumbi ? [0.42, 0.14, 0.1] : noite ? [0.12, 0.15, 0.3] : [0.62, 0.7, 0.82];
    const perto = zumbi ? [0.2, 0.08, 0.07] : noite ? [0.07, 0.08, 0.16] : [0.4, 0.46, 0.58];
    const janela = noite || zumbi ? [1, 0.75, 0.3] : [0.85, 0.94, 1];
    const r2 = aleatorio(7);
    let x = -20;
    while (x < W) { const w = r2.uniform(90, 170) * W / 1920; predio(ctx, x, base - 40, w, r2.uniform(200, 420) * H / 1080, longe, janela, noite, zumbi, r2); x += w + 8; }
    x = -40;
    while (x < W) { const w = r2.uniform(130, 220) * W / 1920; predio(ctx, x, base, w, r2.uniform(150, 330) * H / 1080, perto, janela, noite || zumbi, zumbi, r2); x += w + r2.uniform(20, 90); }
    ctx.rectangle(0, base, W, H - base); ctx.set_source_rgb(...(zumbi ? [0.18, 0.12, 0.1] : noite ? [0.14, 0.15, 0.2] : [0.36, 0.38, 0.42])); ctx.fill();
    ctx.set_source_rgb(...(zumbi ? [0.5, 0.35, 0.15] : [0.9, 0.75, 0.3]));
    for (let i = 0; i < W; i += 160) { ctx.rectangle(i, base + (H - base) * 0.55, 80, 8); ctx.fill(); }
    if (zumbi) for (let i = 0; i < 5; i++) { const fx = W * (0.1 + i * 0.2); for (let j = 0; j < 3; j++) { ctx.arc(fx + sin(tempo * 3 + j) * 8, base - 30 - j * 40 - ((tempo * 50 + j * 30) % 60), 26 - j * 6, 0, 2 * PI); ctx.set_source_rgba(0.25, 0.22, 0.22, 0.35); ctx.fill(); } }
    return base + (H - base) * 0.35;
  }

  function floresta(ctx, W, H, tempo, rnd, neve = false) {
    grad_v(ctx, 0, 0, W, H * 0.7, neve ? [0.7, 0.8, 0.9] : [0.55, 0.75, 0.95], [0.85, 0.93, 0.98]);
    if (!neve) sol(ctx, W * 0.82, H * 0.14, H * 0.05, undefined, tempo);
    grad_v(ctx, 0, H * 0.6, W, H * 0.2, neve ? [0.8, 0.88, 0.92] : [0.5, 0.7, 0.45], neve ? [0.95, 0.97, 1] : [0.36, 0.6, 0.26]);
    [[0.6, [0.42, 0.62, 0.5], 0.66], [0.85, [0.2, 0.48, 0.3], 0.72], [1.1, [0.1, 0.36, 0.2], 0.78]].forEach(([k, cor, y], camada) => {
      const r2 = aleatorio(camada + 3); if (neve) cor = cor.map(c => Math.min(1, c + 0.15));
      for (let i = 0; i < Math.floor(14 / k); i++) pinheiro(ctx, r2.uniform(-50, W + 50), H * y, k * W / 1920, cor, neve);
    });
    const chao = H * 0.8;
    ctx.rectangle(0, H * 0.76, W, H * 0.24); ctx.set_source_rgb(...(neve ? [0.95, 0.97, 1] : [0.36, 0.6, 0.26])); ctx.fill();
    if (neve) {
      const r3 = aleatorio(11);
      for (let i = 0; i < 140; i++) { const x = (((r3.random() * W + sin(tempo + i) * 20) % W) + W) % W, y = (r3.random() * H + tempo * (40 + (i % 5) * 20)) % H; ctx.arc(x, y, 2 + (i % 3), 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.9); ctx.fill(); }
    }
    return chao;
  }

  function deserto(ctx, W, H, tempo) {
    grad_v(ctx, 0, 0, W, H * 0.62, [0.98, 0.62, 0.3], [1, 0.88, 0.6]);
    sol(ctx, W * 0.5, H * 0.25, H * 0.09, [1, 0.7, 0.25], tempo);
    for (const [k, cor, y] of [[0.7, [0.92, 0.66, 0.38], 0.6], [1, [0.96, 0.74, 0.42], 0.7]]) {
      ctx.move_to(0, H); for (let x = 0; x < W + 60; x += 60) ctx.line_to(x, H * y + sin(x / (260 * k)) * 40 * k);
      ctx.line_to(W, H); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
    }
    for (const [x, h] of [[0.12, 180], [0.88, 140]]) {
      const cx = W * x, base = H * 0.8;
      ctx.set_source_rgb(0.25, 0.55, 0.3); ctx.set_line_cap(1); ctx.set_line_width(34);
      ctx.move_to(cx, base); ctx.line_to(cx, base - h); ctx.stroke();
      ctx.set_line_width(22); ctx.move_to(cx, base - h * 0.5); ctx.line_to(cx - 40, base - h * 0.5); ctx.line_to(cx - 40, base - h * 0.8); ctx.stroke();
    }
    return H * 0.8;
  }

  function casa(ctx, W, H, tempo) {
    ctx.rectangle(0, 0, W, H); ctx.set_source_rgb(0.93, 0.87, 0.78); ctx.fill();
    for (let i = 0; i < W; i += 60) { ctx.rectangle(i, 0, 30, H * 0.74); ctx.set_source_rgba(1, 1, 1, 0.18); ctx.fill(); }
    const wx = W * 0.62, wy = H * 0.14, ww = W * 0.24, wh = H * 0.34;
    grad_v(ctx, wx, wy, ww, wh, [0.45, 0.72, 0.98], [0.78, 0.9, 1]);
    ctx.save(); ctx.rectangle(wx, wy, ww, wh); ctx.clip(); nuvem(ctx, wx + ((tempo * 10) % ww) - 40, wy + wh * 0.35, 0.6 * W / 1920); ctx.restore();
    ctx.set_source_rgb(0.98, 0.98, 0.98); ctx.set_line_width(14); ctx.rectangle(wx, wy, ww, wh); ctx.stroke();
    ctx.move_to(wx + ww / 2, wy); ctx.line_to(wx + ww / 2, wy + wh); ctx.stroke();
    ctx.rectangle(0, H * 0.74, W, H * 0.26); ctx.set_source_rgb(0.62, 0.42, 0.26); ctx.fill();
    for (let i = 0; i < W; i += 140) { ctx.move_to(i, H * 0.74); ctx.line_to(i, H); ctx.set_source_rgba(0, 0, 0, 0.15); ctx.set_line_width(3); ctx.stroke(); }
    ctx.rectangle(W * 0.12, H * 0.2, W * 0.14, H * 0.2); ctx.set_source_rgb(0.3, 0.22, 0.16); ctx.fill();
    ctx.rectangle(W * 0.125, H * 0.21, W * 0.13, H * 0.18); ctx.set_source_rgb(0.95, 0.7, 0.35); ctx.fill();
    return H * 0.82;
  }

  function escritorio(ctx, W, H) {
    ctx.rectangle(0, 0, W, H); ctx.set_source_rgb(0.86, 0.89, 0.93); ctx.fill();
    for (let i = 0; i < 4; i++) grad_v(ctx, W * (0.08 + i * 0.24), H * 0.1, W * 0.18, H * 0.42, [0.5, 0.72, 0.95], [0.75, 0.86, 0.98]);
    const r2 = aleatorio(5);
    for (let i = 0; i < 10; i++) predio(ctx, W * 0.08 + i * W * 0.09, H * 0.52, W * 0.06, r2.uniform(80, 220), [0.62, 0.7, 0.82], [0.9, 0.95, 1], false);
    ctx.rectangle(0, H * 0.52, W, 14); ctx.set_source_rgb(0.7, 0.74, 0.8); ctx.fill();
    ctx.rectangle(0, H * 0.74, W, H * 0.26); ctx.set_source_rgb(0.42, 0.45, 0.52); ctx.fill();
    return H * 0.82;
  }

  function espaco(ctx, W, H, tempo) {
    grad_v(ctx, 0, 0, W, H, [0.02, 0.02, 0.08], [0.1, 0.05, 0.2]);
    const r2 = aleatorio(2);
    for (let i = 0; i < 160; i++) { ctx.arc(r2.random() * W, r2.random() * H, r2.random() * 2 + 0.5, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.5 + 0.5 * abs(sin(tempo + i))); ctx.fill(); }
    ctx.arc(W * 0.8, H * 0.25, H * 0.12, 0, 2 * PI);
    const g = ctx.radial(W * 0.77, H * 0.22, 5, W * 0.8, H * 0.25, H * 0.12); g.add_color_stop_rgb(0, 0.95, 0.6, 0.4); g.add_color_stop_rgb(1, 0.6, 0.25, 0.3);
    ctx.set_source(g); ctx.fill();
    ctx.rectangle(0, H * 0.78, W, H); ctx.set_source_rgb(0.55, 0.55, 0.6); ctx.fill();
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(r2.random() * W, H * 0.82 + r2.random() * H * 0.15); ctx.scale(1, 0.35); ctx.arc(0, 0, r2.uniform(20, 60), 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.45, 0.45, 0.5); ctx.fill(); }
    return H * 0.84;
  }

  function estadio(ctx, W, H, tempo) {
    grad_v(ctx, 0, 0, W, H * 0.4, [0.08, 0.1, 0.22], [0.2, 0.26, 0.48]);
    grad_v(ctx, 0, H * 0.22, W, H * 0.34, [0.16, 0.16, 0.2], [0.24, 0.24, 0.3]);
    const r2 = aleatorio(21), cores = [[0.95, 0.95, 0.95], [0.9, 0.2, 0.2], [0.2, 0.4, 0.9], [0.98, 0.8, 0.2], [0.2, 0.7, 0.35]];
    for (let i = 0; i < 520; i++) {
      const x = r2.random() * W, y = H * 0.24 + r2.random() * H * 0.3, pula = i % 3 === 0 ? abs(sin(tempo * 6 + i)) * 4 : 0;
      ctx.arc(x, y - pula, 4 + r2.random() * 3, 0, 2 * PI); ctx.set_source_rgba(...r2.choice(cores), 0.85); ctx.fill();
    }
    for (const x of [0.12, 0.88]) {
      ctx.rectangle(W * x - 6, H * 0.02, 12, H * 0.2); ctx.set_source_rgb(0.3, 0.3, 0.35); ctx.fill();
      rrect(ctx, W * x - 60, H * 0.02, 120, 44, 8); ctx.set_source_rgb(1, 0.98, 0.85); ctx.fill();
      const g = ctx.radial(W * x, H * 0.05, 10, W * x, H * 0.05, W * 0.35); g.add_color_stop_rgba(0, 1, 1, 0.9, 0.35); g.add_color_stop_rgba(1, 1, 1, 0.9, 0);
      ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill();
    }
    ctx.rectangle(0, H * 0.56, W, H * 0.04); ctx.set_source_rgb(0.1, 0.1, 0.12); ctx.fill();
    for (let i = 0; i < 12; i++) { ctx.rectangle(i * W / 12, H * 0.6, W / 12, H * 0.4); ctx.set_source_rgb(...(i % 2 ? [0.22, 0.6, 0.28] : [0.26, 0.66, 0.32])); ctx.fill(); }
    ctx.set_source_rgba(1, 1, 1, 0.85); ctx.set_line_width(5);
    ctx.move_to(0, H * 0.7); ctx.line_to(W, H * 0.7); ctx.stroke();
    ctx.save(); ctx.translate(W / 2, H * 0.7); ctx.scale(1, 0.25); ctx.arc(0, 0, W * 0.12, 0, 2 * PI); ctx.restore(); ctx.stroke();
    return H * 0.82;
  }

  const CATALOGO = {
    estadio, praia, ilha: praia, cidade,
    cidade_zumbi: (c, W, H, t, r) => cidade(c, W, H, t, r, true),
    noite: (c, W, H, t, r) => cidade(c, W, H, t, r, false, true),
    floresta, neve: (c, W, H, t, r) => floresta(c, W, H, t, r, true),
    deserto, casa, escritorio, espaco,
  };
  const NOMES = { cidade: 'Cidade', praia: 'Praia', ilha: 'Ilha', floresta: 'Floresta', neve: 'Neve', deserto: 'Deserto', casa: 'Casa', escritorio: 'Escritório', espaco: 'Espaço', estadio: 'Estádio', noite: 'Cidade à noite', cidade_zumbi: 'Apocalipse' };

  // ---------- HUD: dia da temporada e barras de status ----------
  function vidro(ctx, x, y, w, h, r) {
    rrect(ctx, x, y, w, h, r); ctx.set_source_rgba(0.04, 0.04, 0.06, 0.62); ctx.fill_preserve();
    ctx.set_source_rgba(1, 1, 1, 0.14); ctx.set_line_width(1.5); ctx.stroke();
  }
  function icone(ctx, tipo, x, y, r, cor) {
    ctx.save(); ctx.translate(x, y);
    ctx.arc(0, 0, r, 0, 2 * PI); ctx.set_source_rgba(...cor, 0.22); ctx.fill(); ctx.set_source_rgb(...cor);
    const k = r / 14;
    if (tipo === 'sede') { ctx.move_to(0, -8 * k); ctx.curve_to(6 * k, 0, 7 * k, 3 * k, 0, 8 * k); ctx.curve_to(-7 * k, 3 * k, -6 * k, 0, 0, -8 * k); ctx.fill(); }
    else if (tipo === 'energia') { [[2, -9], [-5, 1], [0, 1], [-2, 9], [5, -1], [0, -1]].forEach(([px, py], i) => (i ? ctx.line_to(px * k, py * k) : ctx.move_to(px * k, py * k))); ctx.close_path(); ctx.fill(); }
    else if (tipo === 'saude') { ctx.rectangle(-2.5 * k, -7 * k, 5 * k, 14 * k); ctx.rectangle(-7 * k, -2.5 * k, 14 * k, 5 * k); ctx.fill(); }
    else { ctx.arc(0, 1.5 * k, 6.5 * k, 0, 2 * PI); ctx.fill(); ctx.rectangle(-0.8 * k, -8 * k, 1.6 * k, 4 * k); ctx.fill(); }
    ctx.restore();
  }
  const CORES_BARRA = { fome: [1, 0.62, 0.26], sede: [0.35, 0.72, 1], energia: [1, 0.84, 0.3], saude: [0.36, 0.88, 0.5], medo: [0.78, 0.45, 1], dinheiro: [0.4, 0.9, 0.55] };
  const ROTULO_BARRA = { saude: 'Saúde', medo: 'Medo', dinheiro: 'Dinheiro', fome: 'Fome', sede: 'Sede', energia: 'Energia' };

  function hud(ctx, W, H, dia, total = 100, barras = null, escala = 1, tempo = 1) {
    const s = escala * W / 1920;
    let k = Math.min(1, Math.max(0, tempo / 0.6)); k = 1 - (1 - k) ** 3;
    const m = 34 * s;
    if (dia != null) {
      const w = 190 * s, h = 118 * s;
      ctx.save(); ctx.translate(0, -(1 - k) * 40 * s);
      vidro(ctx, m, m, w, h, 20 * s);
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(17 * s); ctx.set_source_rgba(1, 1, 1, 0.66); ctx.move_to(m + 22 * s, m + 32 * s); ctx.show_text('DIA');
      ctx.set_font_size(56 * s); ctx.set_source_rgb(1, 1, 1);
      const num = String(dia).padStart(2, '0'); ctx.move_to(m + 20 * s, m + 86 * s); ctx.show_text(num);
      const nw = ctx.text_extents(num).x_advance;
      ctx.set_font_size(22 * s); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.move_to(m + 26 * s + nw, m + 86 * s); ctx.show_text('/' + total);
      rrect(ctx, m + 22 * s, m + h - 20 * s, w - 44 * s, 6 * s, 3 * s); ctx.set_source_rgba(1, 1, 1, 0.16); ctx.fill();
      rrect(ctx, m + 22 * s, m + h - 20 * s, Math.max(6 * s, (w - 44 * s) * dia / total * k), 6 * s, 3 * s); ctx.set_source_rgb(1, 0.36, 0.3); ctx.fill();
      ctx.restore();
    }
    if (barras) {
      const itens = Object.entries(barras), w = 330 * s, lh = 44 * s, h = 22 * s + itens.length * lh, x0 = W - m - w;
      ctx.save(); ctx.translate((1 - k) * 60 * s, 0);
      vidro(ctx, x0, m, w, h, 20 * s);
      itens.forEach(([nome, v], i) => {
        const cor = CORES_BARRA[nome] || [0.6, 0.6, 1], cy = m + 11 * s + lh * i + lh / 2;
        icone(ctx, nome, x0 + 32 * s, cy, 14 * s, cor);
        ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(16 * s); ctx.set_source_rgba(1, 1, 1, 0.85);
        ctx.move_to(x0 + 56 * s, cy - 6 * s); ctx.show_text(ROTULO_BARRA[nome] || nome);
        const pct = Math.round(v * 100) + '%'; ctx.set_source_rgba(1, 1, 1, 0.6);
        ctx.move_to(x0 + w - 20 * s - ctx.text_extents(pct).x_advance, cy - 6 * s); ctx.show_text(pct);
        const bx = x0 + 56 * s, bw = w - 76 * s;
        rrect(ctx, bx, cy + 4 * s, bw, 8 * s, 4 * s); ctx.set_source_rgba(1, 1, 1, 0.14); ctx.fill();
        const g = ctx.linear(bx, 0, bx + bw, 0); g.add_color_stop_rgb(0, ...cor.map(c => c * 0.75)); g.add_color_stop_rgb(1, ...cor);
        rrect(ctx, bx, cy + 4 * s, Math.max(8 * s, bw * Math.max(0, Math.min(1, v)) * k), 8 * s, 4 * s); ctx.set_source(g); ctx.fill();
        if (v < 0.25 && Math.floor(tempo * 3) % 2 === 0) { rrect(ctx, bx - 2 * s, cy + 2 * s, bw + 4 * s, 12 * s, 6 * s); ctx.set_source_rgba(1, 0.3, 0.3, 0.5); ctx.set_line_width(2 * s); ctx.stroke(); }
      });
      ctx.restore();
    }
  }
  U.cenarios = { CATALOGO, NOMES, hud, rrect };
})(window.UMBRA = window.UMBRA || {});
