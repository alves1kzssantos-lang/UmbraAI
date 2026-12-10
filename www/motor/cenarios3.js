/**
 * UMBRA · Cenários 3ª leva (2D animados, realistas). Cada um desenha o fundo em W×H e devolve a altura do chão.
 * igreja · vale · quarto · academia · supermercado · aeroporto · cafeteria · fazenda
 */
(function (U) {
  'use strict';
  const PI = Math.PI, sin = Math.sin;
  const ret = (c, x, y, w, h, cor, a = 1) => { c.rectangle(x, y, w, h); c.set_source_rgba(...cor, a); c.fill(); };
  const grad = (c, x, y, w, h, c1, c2) => { const g = c.linear(0, y, 0, y + h); g.add_color_stop_rgb(0, ...c1); g.add_color_stop_rgb(1, ...c2); c.rectangle(x, y, w, h); c.set_source(g); c.fill(); };
  const bola = (c, x, y, r, cor, a = 1) => { c.arc(x, y, r, 0, 2 * PI); c.set_source_rgba(...cor, a); c.fill(); };
  const rr = (c, x, y, w, h, r, cor, a = 1) => { U.util.rrect(c, x, y, w, h, r); c.set_source_rgba(...cor, a); c.fill(); };
  const brilho = (c, x, y, r, cor, a) => { const g = c.radial(x, y, 1, x, y, r); g.add_color_stop_rgba(0, ...cor, a); g.add_color_stop_rgba(1, ...cor, 0); c.rectangle(x - r, y - r, r * 2, r * 2); c.set_source(g); c.fill(); };
  const k0 = W => W / 1920;

  function igreja(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.32, 0.24, 0.2], [0.5, 0.38, 0.3]);
    // vitral em arco com cores que brilham
    const vx = W / 2, vw = W * 0.2, vy = H * 0.1, vh = H * 0.42;
    c.move_to(vx - vw / 2, vy + vh); c.line_to(vx - vw / 2, vy + vw / 2); c.arc(vx, vy + vw / 2, vw / 2, PI, 2 * PI); c.line_to(vx + vw / 2, vy + vh); c.close_path(); c.set_source_rgb(0.15, 0.1, 0.08); c.fill();
    const cores = [[0.9, 0.25, 0.25], [0.2, 0.45, 0.9], [0.95, 0.78, 0.2], [0.25, 0.7, 0.4]];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { const a = 0.75 + 0.2 * sin(t * 1.5 + i + j); ret(c, vx - vw / 2 + 8 * k + i * (vw - 16 * k) / 4, vy + vw / 2 + j * (vh - vw / 2 - 10 * k) / 6, (vw - 16 * k) / 4 - 4 * k, (vh - vw / 2) / 6 - 6 * k, cores[(i + j) % 4], a); }
    ret(c, vx - 5 * k, vy + vw * 0.1, 10 * k, vh * 0.75, [0.15, 0.1, 0.08]); ret(c, vx - vw * 0.3, vy + vh * 0.35, vw * 0.6, 10 * k, [0.15, 0.1, 0.08]);
    brilho(c, vx, vy + vh * 0.6, H * 0.5, [1, 0.9, 0.6], 0.22);
    // colunas
    for (const x of [0.12, 0.3, 0.7, 0.88]) { grad(c, W * x - 30 * k, 0, 60 * k, chao, [0.62, 0.55, 0.48], [0.48, 0.42, 0.36]); ret(c, W * x - 40 * k, chao - 30 * k, 80 * k, 30 * k, [0.4, 0.34, 0.3]); }
    // velas
    for (const x of [0.4, 0.6]) { ret(c, W * x - 6 * k, chao - 120 * k, 12 * k, 90 * k, [0.96, 0.94, 0.88]); const f = 1 + 0.15 * sin(t * 9 + x * 10); bola(c, W * x, chao - 132 * k, 9 * k * f, [1, 0.75, 0.2]); brilho(c, W * x, chao - 132 * k, 80 * k, [1, 0.8, 0.4], 0.35); }
    grad(c, 0, chao, W, H - chao, [0.42, 0.18, 0.15], [0.3, 0.12, 0.1]);
    ret(c, W * 0.42, chao, W * 0.16, H - chao, [0.62, 0.12, 0.14]);
    return chao + 20 * k;
  }
  function vale(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.45, 0.65, 0.92], [0.92, 0.85, 0.75]);
    bola(c, W * 0.8, H * 0.16, 60 * k, [1, 0.97, 0.85]); brilho(c, W * 0.8, H * 0.16, 260 * k, [1, 0.95, 0.8], 0.4);
    for (let i = 0; i < 4; i++) { const x = ((t * 18 * k + i * W * 0.31) % (W + 300 * k)) - 150 * k, y = H * (0.08 + i * 0.05); for (const [dx, r] of [[0, 40], [45, 55], [95, 38]]) bola(c, x + dx * k, y, r * k, [1, 1, 1], 0.85); }
    const serra = (base, amp, cor, sem) => { c.move_to(0, chao); for (let x = 0; x <= W; x += 20 * k) { const u = x / W; c.line_to(x, base - amp * (0.55 + 0.45 * sin(u * 7 + sem) * sin(u * 3.1 + sem * 2))); } c.line_to(W, chao); c.close_path(); c.set_source_rgb(...cor); c.fill(); };
    serra(chao * 0.55, H * 0.25, [0.55, 0.6, 0.7], 1); serra(chao * 0.75, H * 0.22, [0.42, 0.48, 0.45], 2.4);
    // pico nevado principal
    c.move_to(W * 0.25, chao); c.line_to(W * 0.52, H * 0.2); c.line_to(W * 0.82, chao); c.close_path(); c.set_source_rgb(0.45, 0.4, 0.38); c.fill();
    c.move_to(W * 0.44, H * 0.3); c.line_to(W * 0.52, H * 0.2); c.line_to(W * 0.6, H * 0.31); c.line_to(W * 0.55, H * 0.28); c.line_to(W * 0.5, H * 0.32); c.close_path(); c.set_source_rgb(0.97, 0.97, 1); c.fill();
    grad(c, 0, chao, W, H - chao, [0.55, 0.5, 0.4], [0.42, 0.36, 0.28]);
    for (let i = 0; i < 9; i++) bola(c, W * ((i * 0.29) % 1), chao + (H - chao) * ((i * 0.47) % 1), (12 + i % 3 * 8) * k, [0.38, 0.34, 0.3]);
    return chao + 20 * k;
  }
  function quarto(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.16, 0.18, 0.3], [0.22, 0.22, 0.36]);
    // janela com lua
    const wx = W * 0.1, wy = H * 0.12, ww = W * 0.24, wh = H * 0.3; grad(c, wx, wy, ww, wh, [0.04, 0.06, 0.18], [0.12, 0.12, 0.3]);
    bola(c, wx + ww * 0.7, wy + wh * 0.3, 34 * k, [0.98, 0.96, 0.85]); for (let i = 0; i < 12; i++) bola(c, wx + ww * ((i * 0.37) % 1), wy + wh * ((i * 0.61) % 1), 2.5 * k, [1, 1, 1], 0.4 + 0.5 * ((sin(t * 2 + i) + 1) / 2));
    c.rectangle(wx, wy, ww, wh); c.set_source_rgb(0.85, 0.82, 0.78); c.set_line_width(12 * k); c.stroke(); ret(c, wx + ww / 2 - 4 * k, wy, 8 * k, wh, [0.85, 0.82, 0.78]);
    // abajur e luz quente
    const lx = W * 0.82; ret(c, lx - 70 * k, chao - 150 * k, 140 * k, 150 * k, [0.4, 0.28, 0.2]); ret(c, lx - 5 * k, chao - 260 * k, 10 * k, 110 * k, [0.7, 0.6, 0.4]);
    c.move_to(lx - 60 * k, chao - 250 * k); c.line_to(lx + 60 * k, chao - 250 * k); c.line_to(lx + 40 * k, chao - 320 * k); c.line_to(lx - 40 * k, chao - 320 * k); c.close_path(); c.set_source_rgb(1, 0.85, 0.55); c.fill();
    brilho(c, lx, chao - 250 * k, 420 * k, [1, 0.75, 0.4], 0.35);
    // cama
    rr(c, W * 0.38, chao - 180 * k, W * 0.36, 70 * k, 16 * k, [0.42, 0.3, 0.22]); rr(c, W * 0.38, chao - 120 * k, W * 0.36, 120 * k, 10 * k, [0.85, 0.85, 0.92]);
    rr(c, W * 0.4, chao - 160 * k, 140 * k, 55 * k, 20 * k, [0.98, 0.98, 1]); rr(c, W * 0.5, chao - 110 * k, W * 0.24, 110 * k, 10 * k, [0.35, 0.4, 0.75]);
    grad(c, 0, chao, W, H - chao, [0.38, 0.28, 0.22], [0.28, 0.2, 0.15]);
    return chao + 20 * k;
  }
  function academia(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.2, 0.21, 0.24], [0.28, 0.29, 0.32]);
    for (let i = 0; i < 5; i++) { ret(c, W * (0.05 + i * 0.2), H * 0.04, W * 0.12, 16 * k, [0.95, 0.97, 1]); brilho(c, W * (0.11 + i * 0.2), H * 0.05, 220 * k, [0.9, 0.95, 1], 0.18); }
    // espelho e faixa neon
    grad(c, W * 0.05, H * 0.2, W * 0.9, H * 0.36, [0.45, 0.5, 0.56], [0.32, 0.36, 0.42]); ret(c, W * 0.05, H * 0.2, W * 0.9, 6 * k, [0.7, 0.75, 0.8]);
    ret(c, 0, H * 0.6, W, 10 * k, [0.95, 0.3, 0.2], 0.85 + 0.15 * sin(t * 3));
    // halteres no rack
    ret(c, W * 0.1, chao - 120 * k, W * 0.34, 12 * k, [0.15, 0.15, 0.17]); for (let i = 0; i < 6; i++) { const x = W * 0.12 + i * W * 0.055; ret(c, x, chao - 140 * k, 40 * k, 12 * k, [0.55, 0.56, 0.6]); bola(c, x, chao - 134 * k, 18 * k, [0.12, 0.12, 0.14]); bola(c, x + 40 * k, chao - 134 * k, 18 * k, [0.12, 0.12, 0.14]); }
    // anilhas e banco
    for (const [x, r] of [[0.75, 90], [0.82, 70]]) { bola(c, W * x, chao - r * k, r * k, [0.1, 0.1, 0.12]); bola(c, W * x, chao - r * k, r * 0.25 * k, [0.6, 0.6, 0.62]); }
    rr(c, W * 0.52, chao - 90 * k, W * 0.16, 30 * k, 10 * k, [0.12, 0.12, 0.14]); ret(c, W * 0.55, chao - 60 * k, 12 * k, 60 * k, [0.4, 0.4, 0.42]); ret(c, W * 0.64, chao - 60 * k, 12 * k, 60 * k, [0.4, 0.4, 0.42]);
    grad(c, 0, chao, W, H - chao, [0.14, 0.14, 0.15], [0.08, 0.08, 0.09]);
    for (let x = 0; x < W; x += 120 * k) ret(c, x, chao, 2 * k, H - chao, [0, 0, 0], 0.3);
    return chao + 20 * k;
  }
  function supermercado(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.96, 0.96, 0.94], [0.88, 0.89, 0.87]);
    for (let i = 0; i < 4; i++) ret(c, W * (0.08 + i * 0.24), H * 0.03, W * 0.16, 12 * k, [1, 1, 1]);
    rr(c, W * 0.36, H * 0.08, W * 0.28, 60 * k, 10 * k, [0.85, 0.15, 0.18]);
    // prateleiras com produtos coloridos
    const cores = [[0.9, 0.2, 0.2], [0.2, 0.5, 0.9], [0.98, 0.78, 0.15], [0.25, 0.7, 0.35], [0.95, 0.5, 0.15], [0.6, 0.3, 0.75]];
    for (const [x0, x1] of [[0.02, 0.44], [0.56, 0.98]]) {
      ret(c, W * x0, H * 0.2, W * (x1 - x0), chao - H * 0.2, [0.7, 0.72, 0.74]);
      for (let p = 0; p < 4; p++) { const y = H * 0.22 + p * (chao - H * 0.22) / 4; ret(c, W * x0, y + (chao - H * 0.22) / 4 - 12 * k, W * (x1 - x0), 12 * k, [0.55, 0.57, 0.6]);
        for (let i = 0; i < 9; i++) { const w = W * (x1 - x0) / 9, h = ((chao - H * 0.22) / 4 - 24 * k) * (0.6 + 0.35 * ((i * 7 + p * 3) % 5) / 4); rr(c, W * x0 + i * w + 5 * k, y + (chao - H * 0.22) / 4 - 12 * k - h, w - 10 * k, h, 6 * k, cores[(i + p * 2) % 6]); } }
    }
    grad(c, 0, chao, W, H - chao, [0.85, 0.86, 0.84], [0.75, 0.76, 0.74]);
    for (let x = 0; x < W; x += 140 * k) ret(c, x, chao, 2 * k, H - chao, [0, 0, 0], 0.07);
    return chao + 20 * k;
  }
  function aeroporto(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.55, 0.75, 0.95], [0.85, 0.9, 0.96]);
    // avião decolando lá fora
    const px = ((t * 120 * k) % (W + 600 * k)) - 300 * k, py = H * 0.32 - ((t * 40 * k) % (H * 0.2));
    c.save(); c.translate(px, py); c.rotate(-0.12); rr(c, -150 * k, -18 * k, 300 * k, 36 * k, 18 * k, [0.96, 0.96, 0.98]); c.move_to(-30 * k, 0); c.line_to(40 * k, 0); c.line_to(-10 * k, 90 * k); c.close_path(); c.set_source_rgb(0.85, 0.86, 0.9); c.fill();
    c.move_to(-150 * k, -10 * k); c.line_to(-175 * k, -60 * k); c.line_to(-125 * k, -10 * k); c.close_path(); c.set_source_rgb(0.2, 0.4, 0.85); c.fill(); c.restore();
    // vidraça com caixilhos
    for (let i = 0; i <= 6; i++) ret(c, i * W / 6 - 6 * k, H * 0.1, 12 * k, chao * 0.7, [0.3, 0.32, 0.36]); ret(c, 0, H * 0.1, W, 14 * k, [0.3, 0.32, 0.36]); ret(c, 0, chao * 0.78, W, chao * 0.22, [0.35, 0.37, 0.4]);
    // painel de voos
    rr(c, W * 0.6, H * 0.14, W * 0.32, H * 0.16, 10 * k, [0.06, 0.06, 0.08]);
    for (let i = 0; i < 5; i++) { ret(c, W * 0.62, H * 0.16 + i * H * 0.027, W * 0.18, 10 * k, [1, 0.8, 0.2], 0.9); ret(c, W * 0.82, H * 0.16 + i * H * 0.027, W * 0.08, 10 * k, i === Math.floor(t) % 5 ? [0.3, 1, 0.5] : [0.8, 0.8, 0.85], 0.9); }
    // cadeiras
    for (let i = 0; i < 6; i++) rr(c, W * 0.05 + i * 70 * k, chao - 70 * k, 60 * k, 50 * k, 10 * k, [0.15, 0.35, 0.7]);
    grad(c, 0, chao, W, H - chao, [0.82, 0.82, 0.84], [0.7, 0.7, 0.72]);
    return chao + 20 * k;
  }
  function cafeteria(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.8;
    grad(c, 0, 0, W, chao, [0.36, 0.24, 0.17], [0.46, 0.32, 0.22]);
    for (let y = 0; y < chao * 0.55; y += 40 * k) for (let x = (y / (40 * k)) % 2 ? 0 : -60 * k; x < W; x += 120 * k) rr(c, x + 3 * k, y + 3 * k, 114 * k, 34 * k, 3 * k, [0.55, 0.3, 0.2], 0.55);
    // lousa com cardápio
    rr(c, W * 0.58, H * 0.1, W * 0.34, H * 0.22, 8 * k, [0.12, 0.14, 0.13]); for (let i = 0; i < 5; i++) ret(c, W * 0.61, H * 0.14 + i * H * 0.035, W * (0.14 + (i % 3) * 0.04), 6 * k, [0.92, 0.92, 0.88], 0.8);
    // lâmpadas pendentes
    for (const x of [0.18, 0.36, 0.54]) { ret(c, W * x - 1.5 * k, 0, 3 * k, H * 0.16, [0.1, 0.1, 0.1]); bola(c, W * x, H * 0.17, 16 * k, [1, 0.85, 0.5]); brilho(c, W * x, H * 0.18, 220 * k, [1, 0.8, 0.45], 0.32 + 0.04 * sin(t * 2 + x * 9)); }
    // balcão, máquina e xícaras com vapor
    ret(c, 0, chao * 0.72, W, chao * 0.28, [0.22, 0.14, 0.1]); ret(c, 0, chao * 0.72, W, 14 * k, [0.62, 0.45, 0.3]);
    rr(c, W * 0.1, chao * 0.72 - 140 * k, 150 * k, 140 * k, 10 * k, [0.75, 0.76, 0.78]); rr(c, W * 0.1 + 20 * k, chao * 0.72 - 120 * k, 110 * k, 50 * k, 6 * k, [0.25, 0.25, 0.28]);
    for (const x of [0.3, 0.42]) { rr(c, W * x, chao * 0.72 - 50 * k, 60 * k, 50 * k, 10 * k, [0.98, 0.97, 0.94]); for (let j = 0; j < 2; j++) { c.move_to(W * x + (20 + j * 20) * k, chao * 0.72 - 60 * k); c.curve_to(W * x + (10 + j * 20) * k + sin(t * 2 + j) * 8 * k, chao * 0.72 - 90 * k, W * x + (30 + j * 20) * k, chao * 0.72 - 110 * k, W * x + (20 + j * 20) * k + sin(t * 2 + j) * 10 * k, chao * 0.72 - 140 * k); c.set_source_rgba(1, 1, 1, 0.35); c.set_line_width(4 * k); c.stroke(); } }
    grad(c, 0, chao, W, H - chao, [0.4, 0.27, 0.18], [0.3, 0.2, 0.13]);
    return chao + 20 * k;
  }
  function fazenda(c, W, H, t) {
    const k = k0(Math.max(W, H)), chao = H * 0.78;
    grad(c, 0, 0, W, chao, [0.5, 0.75, 0.98], [0.9, 0.95, 1]);
    bola(c, W * 0.15, H * 0.14, 55 * k, [1, 0.95, 0.7]);
    c.move_to(0, chao); for (let x = 0; x <= W; x += 20 * k) c.line_to(x, chao * 0.8 - sin(x / W * 5) * H * 0.05); c.line_to(W, chao); c.close_path(); c.set_source_rgb(0.42, 0.68, 0.32); c.fill();
    // celeiro vermelho
    const bx = W * 0.62, by = chao * 0.48, bw = W * 0.26, bh = chao * 0.42; ret(c, bx, by, bw, bh, [0.72, 0.15, 0.13]); c.move_to(bx - 20 * k, by); c.line_to(bx + bw / 2, by - bh * 0.4); c.line_to(bx + bw + 20 * k, by); c.close_path(); c.set_source_rgb(0.35, 0.18, 0.12); c.fill();
    ret(c, bx + bw * 0.32, by + bh * 0.4, bw * 0.36, bh * 0.6, [0.95, 0.93, 0.88]); c.move_to(bx + bw * 0.32, by + bh * 0.4); c.line_to(bx + bw * 0.68, by + bh); c.move_to(bx + bw * 0.68, by + bh * 0.4); c.line_to(bx + bw * 0.32, by + bh); c.set_source_rgb(0.72, 0.15, 0.13); c.set_line_width(8 * k); c.stroke();
    // cerca e plantação
    for (let x = 0; x < W * 0.56; x += 70 * k) ret(c, x, chao - 70 * k, 10 * k, 70 * k, [0.85, 0.82, 0.75]); ret(c, 0, chao - 55 * k, W * 0.56, 8 * k, [0.85, 0.82, 0.75]); ret(c, 0, chao - 30 * k, W * 0.56, 8 * k, [0.85, 0.82, 0.75]);
    grad(c, 0, chao, W, H - chao, [0.55, 0.42, 0.25], [0.45, 0.33, 0.2]);
    for (let y = chao + 20 * k; y < H; y += 40 * k) for (let x = 20 * k; x < W; x += 60 * k) { const s = sin(t * 2 + x * 0.01) * 3 * k; c.move_to(x, y); c.line_to(x + s, y - 22 * k); c.set_source_rgb(0.35, 0.62, 0.25); c.set_line_width(5 * k); c.stroke(); }
    return chao + 20 * k;
  }

  const NOVOS = { igreja, vale, quarto, academia, supermercado, aeroporto, cafeteria, fazenda };
  Object.assign(U.cenarios.CATALOGO, NOVOS);
  Object.assign(U.cenarios.NOMES, { igreja: 'Igreja', vale: 'Vale nevado', quarto: 'Quarto à noite', academia: 'Academia', supermercado: 'Supermercado', aeroporto: 'Aeroporto', cafeteria: 'Cafeteria', fazenda: 'Fazenda' });
})(window.UMBRA = window.UMBRA || {});
