/**
 * UMBRA · Cenários novos (camadas animadas). Cada um desenha o fundo inteiro em W×H e devolve a altura do chão.
 * hospital · prisao · cassino · fundo_mar · mansao · estrada · metro · sala_aula
 */
(function (U) {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const ret = (c, x, y, w, h, cor, a = 1) => { c.rectangle(x, y, w, h); c.set_source_rgba(...cor, a); c.fill(); };
  const grad = (c, x, y, w, h, c1, c2) => { const g = c.linear(0, y, 0, y + h); g.add_color_stop_rgb(0, ...c1); g.add_color_stop_rgb(1, ...c2); c.rectangle(x, y, w, h); c.set_source(g); c.fill(); };
  const bola = (c, x, y, r, cor, a = 1) => { c.arc(x, y, r, 0, 2 * PI); c.set_source_rgba(...cor, a); c.fill(); };
  const rr = (c, x, y, w, h, r, cor, a = 1) => { U.util.rrect(c, x, y, w, h, r); c.set_source_rgba(...cor, a); c.fill(); };
  const k0 = W => W / 1920;

  function hospital(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.86, 0.94, 0.95], [0.78, 0.88, 0.9]);
    ret(c, 0, chao * 0.62, W, chao * 0.38, [0.62, 0.82, 0.84]); ret(c, 0, chao * 0.62, W, 10 * k, [0.5, 0.72, 0.75]);
    // janela com persiana
    const wx = W * 0.62, wy = H * 0.12, ww = W * 0.26, wh = H * 0.28; grad(c, wx, wy, ww, wh, [0.55, 0.78, 0.98], [0.82, 0.92, 1]);
    for (let i = 0; i < 9; i++) ret(c, wx, wy + i * wh / 9, ww, wh / 22, [0.95, 0.96, 0.97], 0.9);
    c.rectangle(wx, wy, ww, wh); c.set_source_rgb(0.92, 0.94, 0.95); c.set_line_width(12 * k); c.stroke();
    // monitor cardíaco
    const mx = W * 0.1, my = H * 0.2, mw = W * 0.24, mh = H * 0.15; rr(c, mx - 10 * k, my - 10 * k, mw + 20 * k, mh + 20 * k, 14 * k, [0.3, 0.33, 0.36]); ret(c, mx, my, mw, mh, [0.03, 0.08, 0.06]);
    c.move_to(mx, my + mh / 2); const fase = (t * 0.6) % 1;
    for (let i = 0; i <= 60; i++) { const u = i / 60, p = (u - fase + 1) % 1, pico = p > 0.45 && p < 0.55 ? sin((p - 0.45) / 0.1 * PI * 2) * mh * 0.38 : 0; c.line_to(mx + u * mw, my + mh / 2 - pico); }
    c.set_source_rgb(0.2, 1, 0.45); c.set_line_width(4 * k); c.stroke();
    // cruz e chão
    rr(c, W * 0.44, H * 0.12, 90 * k, 90 * k, 12 * k, [1, 1, 1]); ret(c, W * 0.44 + 35 * k, H * 0.12 + 15 * k, 20 * k, 60 * k, [0.9, 0.2, 0.22]); ret(c, W * 0.44 + 15 * k, H * 0.12 + 35 * k, 60 * k, 20 * k, [0.9, 0.2, 0.22]);
    grad(c, 0, chao, W, H - chao, [0.82, 0.86, 0.88], [0.68, 0.72, 0.75]);
    for (let i = 0; i < W; i += 160 * k) { c.move_to(i, chao); c.line_to(i - 60 * k, H); c.set_source_rgba(0, 0, 0, 0.06); c.set_line_width(3 * k); c.stroke(); }
    return chao + 30 * k;
  }

  function prisao(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.2, 0.21, 0.24], [0.13, 0.14, 0.16]);
    for (let y = 0; y < chao; y += 70 * k) for (let x = (y / (70 * k)) % 2 ? 0 : 70 * k; x < W; x += 140 * k) { c.rectangle(x, y, 136 * k, 66 * k); c.set_source_rgba(1, 1, 1, 0.03); c.fill(); }
    // janelinha com luz
    const jx = W * 0.6, jy = H * 0.1, jw = W * 0.16, jh = H * 0.1; grad(c, jx, jy, jw, jh, [0.6, 0.72, 0.9], [0.85, 0.9, 1]);
    for (let i = 1; i < 5; i++) ret(c, jx + i * jw / 5 - 5 * k, jy, 10 * k, jh, [0.15, 0.15, 0.17]);
    c.move_to(jx, jy + jh); c.line_to(jx + jw, jy + jh); c.line_to(jx + jw - W * 0.05, chao); c.line_to(jx - W * 0.2, chao); c.close_path(); c.set_source_rgba(0.85, 0.9, 1, 0.08 + 0.03 * sin(t)); c.fill();
    grad(c, 0, chao, W, H - chao, [0.3, 0.3, 0.32], [0.18, 0.18, 0.2]);
    // grades na frente
    for (let x = 30 * k; x < W; x += 120 * k) { grad(c, x, 0, 22 * k, H, [0.35, 0.36, 0.4], [0.2, 0.21, 0.24]); ret(c, x + 4 * k, 0, 5 * k, H, [0.55, 0.57, 0.62], 0.6); }
    ret(c, 0, H * 0.06, W, 22 * k, [0.25, 0.26, 0.3]);
    return chao + 20 * k;
  }

  function cassino(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.22, 0.03, 0.08], [0.08, 0.01, 0.04]);
    for (let i = 0; i < 7; i++) { const x = W * (0.07 + i * 0.145), on = Math.floor(t * 4 + i) % 3 === 0;
      rr(c, x, H * 0.22, W * 0.1, H * 0.34, 16 * k, [0.12, 0.1, 0.12]); rr(c, x + 8 * k, H * 0.25, W * 0.1 - 16 * k, H * 0.1, 8 * k, on ? [1, 0.85, 0.2] : [0.95, 0.95, 0.9]);
      for (let j = 0; j < 3; j++) bola(c, x + W * 0.1 * (0.25 + j * 0.25), H * 0.3, 14 * k, [[0.95, 0.2, 0.25], [0.2, 0.6, 0.95], [0.3, 0.8, 0.3]][(j + Math.floor(t * 3 + i)) % 3]); }
    for (let i = 0; i < 40; i++) { const x = (i / 40) * W, on = (i + Math.floor(t * 6)) % 4 === 0; bola(c, x + 12 * k, H * 0.08, 7 * k, on ? [1, 0.9, 0.4] : [0.5, 0.35, 0.15]); }
    grad(c, 0, chao, W, H - chao, [0.45, 0.06, 0.12], [0.25, 0.03, 0.07]);
    for (let x = 0; x < W; x += 90 * k) for (let y = chao; y < H; y += 90 * k) { c.arc(x + 45 * k, y + 45 * k, 18 * k, 0, 2 * PI); c.set_source_rgba(1, 0.8, 0.3, 0.08); c.fill(); }
    return chao + 20 * k;
  }

  function fundo_mar(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.82;
    grad(c, 0, 0, W, H, [0.05, 0.45, 0.62], [0.01, 0.12, 0.25]);
    for (let i = 0; i < 6; i++) { const x = W * (0.1 + i * 0.17) + sin(t * 0.4 + i) * 30 * k; c.move_to(x, 0); c.line_to(x + 80 * k, 0); c.line_to(x + 260 * k, chao); c.line_to(x + 120 * k, chao); c.close_path(); c.set_source_rgba(0.7, 0.95, 1, 0.06); c.fill(); }
    for (let i = 0; i < 5; i++) { const y = H * (0.25 + i * 0.1), x = ((t * (40 + i * 12) * k + i * 400 * k) % (W + 200 * k)) - 100 * k, s = (1.8 + i * 0.25) * k;
      c.save(); c.translate(x, y + sin(t * 2 + i) * 10 * k); c.scale(s, s); c.move_to(-40, 0); c.curve_to(-20, -24, 30, -20, 40, 0); c.curve_to(30, 20, -20, 24, -40, 0); c.close_path(); c.set_source_rgb(...[[1, 0.55, 0.15], [1, 0.85, 0.2], [0.4, 0.85, 1]][i % 3]); c.fill();
      c.move_to(-40, 0); c.line_to(-62, -16); c.line_to(-62, 16); c.close_path(); c.fill(); c.arc(24, -5, 4, 0, 2 * PI); c.set_source_rgb(0.05, 0.05, 0.1); c.fill(); c.restore(); }
    for (let i = 0; i < 18; i++) { const y = H - ((t * 60 * k + i * 137 * k) % H), x = W * ((i * 0.137) % 1) + sin(t * 2 + i) * 8 * k; c.arc(x, y, (4 + i % 4 * 3) * k, 0, 2 * PI); c.set_source_rgba(1, 1, 1, 0.25); c.set_line_width(2 * k); c.stroke(); }
    c.move_to(0, chao); for (let x = 0; x <= W; x += 40 * k) c.line_to(x, chao + sin(x * 0.01) * 14 * k); c.line_to(W, H); c.line_to(0, H); c.close_path(); c.set_source_rgb(0.85, 0.75, 0.52); c.fill();
    for (let i = 0; i < 8; i++) { const x = W * (0.05 + i * 0.13), h = (120 + i % 3 * 60) * k; c.move_to(x, chao); c.curve_to(x + sin(t + i) * 30 * k, chao - h * 0.5, x - sin(t + i) * 30 * k, chao - h * 0.8, x + sin(t * 1.3 + i) * 20 * k, chao - h); c.set_source_rgb(0.15, 0.55, 0.3); c.set_line_width(12 * k); c.set_line_cap(1); c.stroke(); }
    return chao + 10 * k;
  }

  function mansao(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.32, 0.12, 0.14], [0.2, 0.07, 0.09]);
    for (let x = 0; x < W; x += 80 * k) ret(c, x, 0, 4 * k, chao, [0.85, 0.65, 0.3], 0.18);
    ret(c, 0, chao * 0.68, W, 16 * k, [0.85, 0.65, 0.3], 0.6); ret(c, 0, chao * 0.7, W, chao * 0.3, [0.25, 0.12, 0.08]);
    for (const [x, cor] of [[0.12, [0.25, 0.45, 0.6]], [0.66, [0.55, 0.35, 0.2]]]) { rr(c, W * x - 14 * k, H * 0.12 - 14 * k, W * 0.2 + 28 * k, H * 0.24 + 28 * k, 6 * k, [0.85, 0.65, 0.3]); grad(c, W * x, H * 0.12, W * 0.2, H * 0.24, cor, cor.map(v => v * 0.6)); }
    // lustre
    const lx = W * 0.5, ly = H * 0.12; c.move_to(lx, 0); c.line_to(lx, ly); c.set_source_rgb(0.85, 0.65, 0.3); c.set_line_width(4 * k); c.stroke();
    for (let i = -3; i <= 3; i++) { bola(c, lx + i * 40 * k, ly + 30 * k + abs(i) * -6 * k, 10 * k, [1, 0.92, 0.6]); bola(c, lx + i * 40 * k, ly + 30 * k, 28 * k, [1, 0.85, 0.4], 0.12 + 0.05 * sin(t * 3 + i)); }
    grad(c, 0, chao, W, H - chao, [0.45, 0.25, 0.14], [0.3, 0.15, 0.08]);
    c.save(); c.translate(W / 2, chao + (H - chao) * 0.55); c.scale(1, 0.25); c.arc(0, 0, W * 0.38, 0, 2 * PI); c.restore(); c.set_source_rgba(0.6, 0.08, 0.1, 0.7); c.fill();
    return chao + 30 * k;
  }

  function estrada(c, W, H, t) {
    const k = k0(Math.max(W, H)), hz = H * 0.52, chao = H * 0.82;
    grad(c, 0, 0, W, hz, [0.02, 0.03, 0.1], [0.12, 0.1, 0.25]);
    const r = U.util.aleatorio(9); for (let i = 0; i < 90; i++) bola(c, r.random() * W, r.random() * hz * 0.9, r.random() * 2 * k + 0.6, [1, 1, 1], 0.4 + 0.5 * abs(sin(t + i)));
    bola(c, W * 0.8, H * 0.14, 50 * k, [0.95, 0.95, 0.85]);
    c.move_to(0, hz); for (let x = 0; x <= W; x += 60 * k) c.line_to(x, hz - 40 * k - abs(sin(x * 0.004)) * 90 * k); c.line_to(W, hz); c.close_path(); c.set_source_rgb(0.05, 0.05, 0.1); c.fill();
    ret(c, 0, hz, W, H - hz, [0.06, 0.07, 0.1]);
    c.move_to(W * 0.47, hz); c.line_to(W * 0.53, hz); c.line_to(W * 1.1, H); c.line_to(-W * 0.1, H); c.close_path(); c.set_source_rgb(0.14, 0.14, 0.17); c.fill();
    for (let i = 0; i < 8; i++) { const p = ((i / 8 + t * 0.5) % 1), y0 = hz + (H - hz) * p * p, y1 = hz + (H - hz) * Math.min(1, (p + 0.05) * (p + 0.05)), w0 = 3 * k + p * 14 * k;
      c.move_to(W / 2 - w0, y0); c.line_to(W / 2 + w0, y0); c.line_to(W / 2 + w0 * 1.2, y1); c.line_to(W / 2 - w0 * 1.2, y1); c.close_path(); c.set_source_rgb(1, 0.85, 0.2); c.fill(); }
    const g = c.radial(W / 2, H, 10, W / 2, H, H * 0.5); g.add_color_stop_rgba(0, 1, 0.95, 0.7, 0.25); g.add_color_stop_rgba(1, 1, 0.95, 0.7, 0); c.rectangle(0, hz, W, H - hz); c.set_source(g); c.fill();
    return chao;
  }

  function metro(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, H * 0.3, [0.85, 0.85, 0.82], [0.75, 0.75, 0.72]);
    for (let x = 0; x < W; x += 60 * k) for (let y = H * 0.3; y < chao * 0.55; y += 30 * k) { c.rectangle(x + 2 * k, y + 2 * k, 56 * k, 26 * k); c.set_source_rgb(0.9, 0.92, 0.9); c.fill(); }
    ret(c, 0, H * 0.3, W, 18 * k, [0.15, 0.5, 0.35]);
    // trem passando
    const tx = ((t * 900 * k) % (W * 3)) - W * 1.5;
    ret(c, 0, chao * 0.55, W, chao * 0.45, [0.08, 0.08, 0.1]);
    if (tx > -W * 1.4 && tx < W) { rr(c, tx, chao * 0.57, W * 1.4, chao * 0.36, 30 * k, [0.85, 0.87, 0.9]); for (let i = 0; i < 9; i++) rr(c, tx + 60 * k + i * 230 * k, chao * 0.62, 170 * k, chao * 0.14, 12 * k, [0.25, 0.35, 0.45]); ret(c, tx, chao * 0.8, W * 1.4, 14 * k, [0.85, 0.2, 0.25]); }
    ret(c, 0, chao - 18 * k, W, 18 * k, [1, 0.8, 0.1]);
    for (let x = 0; x < W; x += 40 * k) ret(c, x, chao - 18 * k, 20 * k, 18 * k, [0.1, 0.1, 0.1], 0.6);
    grad(c, 0, chao, W, H - chao, [0.55, 0.55, 0.58], [0.4, 0.4, 0.43]);
    { const fs = Math.min(W, H) * 0.045, tx = 'PRÓXIMO TREM 1 min'; c.select_font_face('Inter', 0, 1); c.set_font_size(fs); const tw = c.text_extents(tx).x_advance; rr(c, (W - tw) / 2 - fs * 0.6, H * 0.06, tw + fs * 1.2, fs * 1.8, 10 * k, [0.1, 0.12, 0.14]); c.set_source_rgb(1, 0.75, 0.15); c.move_to((W - tw) / 2, H * 0.06 + fs * 1.25); c.show_text(tx); }
    return chao + 30 * k;
  }

  function sala_aula(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.96, 0.92, 0.82], [0.9, 0.85, 0.74]);
    ret(c, 0, chao * 0.7, W, chao * 0.3, [0.75, 0.62, 0.45]);
    const bx = W * 0.18, by = H * 0.1, bw = W * 0.64, bh = H * 0.3; rr(c, bx - 18 * k, by - 18 * k, bw + 36 * k, bh + 36 * k, 10 * k, [0.55, 0.38, 0.22]); ret(c, bx, by, bw, bh, [0.12, 0.3, 0.22]);
    c.select_font_face('Inter', 0, 1); c.set_font_size(60 * k); c.set_source_rgba(1, 1, 1, 0.85); c.move_to(bx + 50 * k, by + 100 * k); c.show_text('2 + 2 = ?');
    c.move_to(bx + 50 * k, by + bh * 0.7); c.curve_to(bx + bw * 0.3, by + bh * 0.5, bx + bw * 0.5, by + bh * 0.9, bx + bw * 0.8, by + bh * 0.6); c.set_line_width(5 * k); c.stroke();
    bola(c, W * 0.9, H * 0.14, 46 * k, [1, 1, 1]); c.arc(W * 0.9, H * 0.14, 46 * k, 0, 2 * PI); c.set_source_rgb(0.2, 0.2, 0.2); c.set_line_width(6 * k); c.stroke();
    const a = t * 0.5; c.move_to(W * 0.9, H * 0.14); c.line_to(W * 0.9 + sin(a) * 30 * k, H * 0.14 - cos(a) * 30 * k); c.set_line_width(5 * k); c.stroke();
    grad(c, 0, chao, W, H - chao, [0.68, 0.52, 0.34], [0.55, 0.4, 0.25]);
    for (let i = 0; i < 4; i++) { const x = W * (0.05 + i * 0.26); rr(c, x, chao - 40 * k, W * 0.16, 30 * k, 6 * k, [0.85, 0.7, 0.45]); ret(c, x + 14 * k, chao - 10 * k, 12 * k, 60 * k, [0.4, 0.4, 0.45]); ret(c, x + W * 0.16 - 26 * k, chao - 10 * k, 12 * k, 60 * k, [0.4, 0.4, 0.45]); }
    return chao + 30 * k;
  }


  function cidade_antiga(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.98, 0.72, 0.42], [1, 0.9, 0.7]); bola(c, W * 0.78, H * 0.16, 70 * k, [1, 0.95, 0.75], 0.95);
    for (let i = 0; i < 9; i++) { const x = W * (i * 0.12 - 0.04), w = W * 0.13, h = H * (0.12 + (i * 37 % 5) * 0.03), y = chao - h;
      ret(c, x, y, w, h, [0.86 - (i % 3) * 0.05, 0.74 - (i % 3) * 0.04, 0.56]); ret(c, x - 6 * k, y - 10 * k, w + 12 * k, 12 * k, [0.72, 0.6, 0.44]);
      ret(c, x + w * 0.4, chao - h * 0.45, w * 0.2, h * 0.45, [0.42, 0.3, 0.2]); ret(c, x + w * 0.12, y + h * 0.2, w * 0.14, h * 0.15, [0.3, 0.22, 0.15]); }
    for (const x of [0.08, 0.9]) { c.move_to(W * x, chao); c.curve_to(W * x + 10 * k, chao - 200 * k, W * x + 30 * k, chao - 300 * k, W * x + 40 * k, chao - 360 * k); c.set_source_rgb(0.45, 0.3, 0.16); c.set_line_width(22 * k); c.stroke();
      for (let i = 0; i < 6; i++) { c.save(); c.translate(W * x + 40 * k, chao - 360 * k); c.rotate(-2.6 + i * 0.75 + sin(t + i) * 0.04); c.move_to(0, 0); c.curve_to(60 * k, -40 * k, 120 * k, -10 * k, 160 * k, 40 * k); c.curve_to(110 * k, 10 * k, 60 * k, 10 * k, 0, 0); c.set_source_rgb(0.2, 0.55, 0.25); c.fill(); c.restore(); } }
    grad(c, 0, chao, W, H - chao, [0.88, 0.75, 0.55], [0.75, 0.6, 0.42]);
    return chao + 20 * k;
  }
  function egito(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.95, 0.6, 0.3], [1, 0.88, 0.6]); bola(c, W * 0.25, H * 0.2, 80 * k, [1, 0.92, 0.6]);
    for (const [x, b, a] of [[0.62, 0.34, 0.3], [0.88, 0.24, 0.22], [0.36, 0.2, 0.17]]) { c.move_to(W * x - W * b / 2, chao * 0.92); c.line_to(W * x, chao * 0.92 - H * a); c.line_to(W * x + W * b / 2, chao * 0.92); c.close_path(); c.set_source_rgb(0.86, 0.68, 0.42); c.fill();
      c.move_to(W * x, chao * 0.92 - H * a); c.line_to(W * x + W * b / 2, chao * 0.92); c.line_to(W * x + W * b * 0.1, chao * 0.92); c.close_path(); c.set_source_rgba(0, 0, 0, 0.18); c.fill(); }
    grad(c, 0, chao * 0.9, W, H - chao * 0.9, [0.92, 0.76, 0.5], [0.82, 0.64, 0.4]);
    return chao + 20 * k;
  }
  function arca(c, W, H, t) {
    const k = k0(Math.max(W, H)), mar = H * 0.66;
    grad(c, 0, 0, W, mar, [0.22, 0.26, 0.34], [0.45, 0.5, 0.58]);
    for (let i = 0; i < 90; i++) { const x = (i * 137 % W), y = ((t * 900 * k + i * 211) % mar); c.move_to(x, y); c.line_to(x - 8 * k, y + 40 * k); c.set_source_rgba(0.85, 0.9, 1, 0.35); c.set_line_width(2 * k); c.stroke(); }
    const by = mar - 40 * k + sin(t * 1.2) * 12 * k; c.save(); c.translate(W / 2, by); c.rotate(sin(t * 0.9) * 0.025);
    c.move_to(-W * 0.38, 0); c.line_to(W * 0.38, 0); c.line_to(W * 0.3, 120 * k); c.line_to(-W * 0.3, 120 * k); c.close_path(); c.set_source_rgb(0.45, 0.28, 0.14); c.fill();
    for (let i = 1; i < 4; i++) ret(c, -W * 0.36, i * 28 * k, W * 0.72, 4 * k, [0.32, 0.2, 0.1]);
    ret(c, -W * 0.22, -110 * k, W * 0.44, 110 * k, [0.55, 0.36, 0.18]); c.move_to(-W * 0.26, -110 * k); c.line_to(0, -190 * k); c.line_to(W * 0.26, -110 * k); c.close_path(); c.set_source_rgb(0.4, 0.25, 0.12); c.fill(); c.restore();
    c.move_to(0, mar); for (let x = 0; x <= W; x += 30 * k) c.line_to(x, mar + sin(x * 0.012 + t * 2) * 14 * k); c.line_to(W, H); c.line_to(0, H); c.close_path(); grad(c, 0, mar, W, H - mar, [0.15, 0.35, 0.5], [0.05, 0.15, 0.25]);
    return H * 0.9;
  }
  function mar_vermelho(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.35, 0.45, 0.7], [0.85, 0.75, 0.6]);
    for (const lado of [-1, 1]) { const x0 = lado < 0 ? 0 : W * 0.68, x1 = lado < 0 ? W * 0.32 : W; c.move_to(x0, chao); c.line_to(x0, H * 0.22); for (let x = x0; x <= x1; x += 20 * k) c.line_to(x, H * 0.22 + sin(x * 0.02 + t * 2) * 16 * k); c.line_to(x1, chao); c.close_path();
      const g = c.linear(0, H * 0.2, 0, chao); g.add_color_stop_rgb(0, 0.2, 0.55, 0.75); g.add_color_stop_rgb(1, 0.05, 0.2, 0.4); c.set_source(g); c.fill();
      for (let i = 0; i < 6; i++) { const yy = H * 0.3 + i * H * 0.08, xx = lado < 0 ? x1 - 8 * k : x0 + 8 * k; c.move_to(xx, yy); c.line_to(xx - lado * 30 * k, yy + 40 * k + sin(t * 3 + i) * 8 * k); c.set_source_rgba(1, 1, 1, 0.35); c.set_line_width(4 * k); c.stroke(); } }
    grad(c, W * 0.32, chao, W * 0.36, H - chao, [0.82, 0.7, 0.5], [0.7, 0.58, 0.4]); ret(c, 0, chao, W * 0.32, H - chao, [0.05, 0.2, 0.35]); ret(c, W * 0.68, chao, W * 0.32, H - chao, [0.05, 0.2, 0.35]);
    return chao + 20 * k;
  }
  function backrooms(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.78, pisca = (Math.floor(t * 7) % 23 === 0) ? 0.55 : 1;
    ret(c, 0, 0, W, chao, [0.84 * pisca, 0.78 * pisca, 0.45 * pisca]);
    for (let x = 0; x < W; x += 50 * k) for (let y = 0; y < chao; y += 50 * k) { c.move_to(x, y + 25 * k); c.line_to(x + 25 * k, y); c.line_to(x + 50 * k, y + 25 * k); c.set_source_rgba(0.6, 0.55, 0.25, 0.25); c.set_line_width(3 * k); c.stroke(); }
    for (const x of [0.18, 0.5, 0.82]) { ret(c, W * x - 120 * k, H * 0.03, 240 * k, 50 * k, [1, 1, 0.92], pisca); const g = c.radial(W * x, H * 0.05, 10, W * x, H * 0.05, H * 0.35); g.add_color_stop_rgba(0, 1, 1, 0.85, 0.35 * pisca); g.add_color_stop_rgba(1, 1, 1, 0.85, 0); c.rectangle(0, 0, W, H); c.set_source(g); c.fill(); }
    ret(c, W * 0.38, chao * 0.35, W * 0.24, chao * 0.65, [0.25, 0.22, 0.1]); const gp = c.linear(0, chao * 0.35, 0, chao); gp.add_color_stop_rgba(0, 0.9, 0.85, 0.5, 0.3); gp.add_color_stop_rgba(1, 0.5, 0.45, 0.2, 0.9); c.rectangle(W * 0.38, chao * 0.35, W * 0.24, chao * 0.65); c.set_source(gp); c.fill();
    grad(c, 0, chao, W, H - chao, [0.62, 0.56, 0.36], [0.48, 0.42, 0.26]);
    for (let i = 0; i < 6; i++) { c.save(); c.translate(W * ((i * 0.37) % 1), chao + (H - chao) * ((i * 0.53) % 1)); c.scale(1, 0.4); c.arc(0, 0, 60 * k, 0, 2 * PI); c.restore(); c.set_source_rgba(0.35, 0.3, 0.15, 0.25); c.fill(); }
    return chao + 30 * k;
  }
  const NOVOS = { cidade_antiga, egito, arca, mar_vermelho, backrooms, hospital, prisao, cassino, fundo_mar, mansao, estrada, metro, sala_aula };
  Object.assign(U.cenarios.CATALOGO, NOVOS);
  Object.assign(U.cenarios.NOMES, { cidade_antiga: 'Cidade antiga', egito: 'Egito', arca: 'Arca de Noé', mar_vermelho: 'Mar Vermelho', backrooms: 'Backrooms', hospital: 'Hospital', prisao: 'Prisão', cassino: 'Cassino', fundo_mar: 'Fundo do mar', mansao: 'Mansão', estrada: 'Estrada à noite', metro: 'Metrô', sala_aula: 'Sala de aula' });
})(window.UMBRA = window.UMBRA || {});
