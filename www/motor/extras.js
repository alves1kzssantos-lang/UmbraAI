/**
 * UMBRA Motor 3 — tudo o que foi acrescentado ao motor original:
 *  - 8 cenários novos (montanha, fundo do mar, caverna, céu, castelo, laboratório, escola, tempestade);
 *  - 9 objetos novos (foguete, coroa, diamante, cofre, carro, avião, cadeado, livro, microfone)
 *    e versões novas, mais detalhadas, do celular e do dinheiro;
 *  - partículas (confete, chuva com relâmpago, faíscas, poeira de luz), vinheta, grão de filme e tremor de câmera;
 *  - 5 estilos de legenda (caixa, contorno, karaokê, minimal, neon);
 *  - layouts novos: "X vs Y" (tela dividida) e ranking (#1, #2…), e o cartão final "Inscreva-se";
 *  - 10 estilos prontos que combinam tudo isso.
 */
(function (U) {
  'use strict';
  const { aleatorio, rrect, clareia, escurece } = U.util;
  const fx = U.fx, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const back = t => fx.overshoot(t);

  function gradV(ctx, x, y, w, h, c1, c2) { const g = ctx.linear(0, y, 0, y + h); g.add_color_stop_rgb(0, ...c1); g.add_color_stop_rgb(1, ...c2); ctx.rectangle(x, y, w, h); ctx.set_source(g); ctx.fill(); }

  // ======================= CENÁRIOS NOVOS =======================
  function montanha(ctx, W, H, tempo) {
    gradV(ctx, 0, 0, W, H * 0.7, [0.42, 0.62, 0.92], [0.86, 0.92, 0.98]);
    ctx.arc(W * 0.78, H * 0.14, H * 0.05, 0, 2 * PI); ctx.set_source_rgb(1, 0.95, 0.75); ctx.fill();
    const picos = (base, alt, cor, neve, semente) => {
      const r = aleatorio(semente); ctx.move_to(-50, base); let x = -50;
      const pontos = [];
      while (x < W + 100) { const w = r.uniform(220, 420) * W / 1920; pontos.push([x + w / 2, base - alt * r.uniform(0.6, 1)]); x += w; }
      ctx.move_to(-50, base); pontos.forEach(([px, py], i) => { ctx.line_to(px, py); ctx.line_to(px + (i % 2 ? 90 : 130) * W / 1920, base - alt * 0.35); });
      ctx.line_to(W + 100, base); ctx.line_to(W + 100, H); ctx.line_to(-50, H); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
      if (neve) pontos.forEach(([px, py]) => { const k = (base - py) * 0.22; ctx.move_to(px - k * 0.7, py + k); ctx.line_to(px, py); ctx.line_to(px + k * 0.7, py + k); ctx.close_path(); ctx.set_source_rgb(0.97, 0.98, 1); ctx.fill(); });
    };
    picos(H * 0.62, H * 0.42, [0.52, 0.58, 0.72], true, 3);
    picos(H * 0.72, H * 0.3, [0.32, 0.42, 0.5], true, 8);
    for (let i = 0; i < 3; i++) { const x = ((W * (0.2 + i * 0.3) + tempo * 18 * (i + 1)) % (W * 1.3)) - W * 0.15; ctx.save(); ctx.translate(x, H * (0.18 + i * 0.07)); ctx.scale(1, 0.35); ctx.arc(0, 0, 140 * W / 1920, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.55); ctx.fill(); }
    gradV(ctx, 0, H * 0.74, W, H * 0.26, [0.36, 0.55, 0.3], [0.26, 0.42, 0.22]);
    return H * 0.82;
  }
  function fundo_mar(ctx, W, H, tempo) {
    gradV(ctx, 0, 0, W, H, [0.05, 0.42, 0.62], [0.01, 0.1, 0.22]);
    for (let i = 0; i < 6; i++) { // raios de luz vindo de cima
      const x = W * (0.1 + i * 0.17) + sin(tempo * 0.4 + i) * 40; ctx.move_to(x - 30, 0); ctx.line_to(x + 30, 0); ctx.line_to(x + 160, H * 0.8); ctx.line_to(x + 20, H * 0.8); ctx.close_path(); ctx.set_source_rgba(0.7, 0.95, 1, 0.06); ctx.fill();
    }
    const r = aleatorio(4);
    for (let i = 0; i < 5; i++) { // peixes
      const y = H * r.uniform(0.15, 0.6), v = r.uniform(40, 120), x = ((r.random() * W + tempo * v) % (W + 200)) - 100, k = r.uniform(0.6, 1.2) * W / 1920, cor = r.choice([[1, 0.6, 0.2], [1, 0.85, 0.25], [0.4, 0.8, 1]]);
      ctx.save(); ctx.translate(x, y + sin(tempo * 2 + i) * 10); ctx.scale(k, k);
      ctx.save(); ctx.scale(1, 0.55); ctx.arc(0, 0, 40, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.move_to(-34, 0); ctx.line_to(-62, -18); ctx.line_to(-62, 18); ctx.close_path(); ctx.fill();
      ctx.arc(18, -5, 5, 0, 2 * PI); ctx.set_source_rgb(0.05, 0.05, 0.08); ctx.fill(); ctx.restore();
    }
    for (let i = 0; i < 26; i++) { const x = (r.random() * W + sin(tempo + i) * 12), y = H - ((tempo * (40 + (i % 5) * 18) + r.random() * H) % H); ctx.arc(x, y, 3 + (i % 4) * 2, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.28); ctx.set_line_width(2); ctx.stroke(); }
    ctx.move_to(0, H * 0.8); for (let x = 0; x <= W; x += 60) ctx.line_to(x, H * 0.8 + sin(x / 140) * 18); ctx.line_to(W, H); ctx.line_to(0, H); ctx.close_path(); ctx.set_source_rgb(0.85, 0.75, 0.5); ctx.fill();
    for (let i = 0; i < 7; i++) { const x = W * (0.05 + i * 0.15), h = 120 + (i % 3) * 50; ctx.set_line_width(14); ctx.set_line_cap(1); ctx.set_source_rgb(0.15, 0.6, 0.35); ctx.move_to(x, H * 0.82); ctx.curve_to(x + sin(tempo * 1.5 + i) * 30, H * 0.82 - h * 0.5, x - sin(tempo * 1.3 + i) * 30, H * 0.82 - h * 0.8, x + sin(tempo + i) * 20, H * 0.82 - h); ctx.stroke(); }
    return H * 0.86;
  }
  function castelo(ctx, W, H, tempo) {
    gradV(ctx, 0, 0, W, H * 0.72, [0.98, 0.62, 0.42], [1, 0.85, 0.65]);
    ctx.arc(W * 0.2, H * 0.3, H * 0.1, 0, 2 * PI); ctx.set_source_rgba(1, 0.95, 0.75, 0.9); ctx.fill();
    const cx = W * 0.62, base = H * 0.72, pedra = [0.55, 0.5, 0.56], sombra = [0.42, 0.38, 0.45];
    const torre = (x, w, h) => {
      ctx.rectangle(x - w / 2, base - h, w, h); ctx.set_source_rgb(...pedra); ctx.fill();
      for (let i = 0; i < 4; i++) { ctx.rectangle(x - w / 2 + i * w / 3.5, base - h - 26, w / 7, 26); ctx.fill(); }
      ctx.move_to(x - w / 2 - 10, base - h - 26); ctx.line_to(x, base - h - 26 - w * 0.9); ctx.line_to(x + w / 2 + 10, base - h - 26); ctx.close_path(); ctx.set_source_rgb(0.62, 0.18, 0.2); ctx.fill();
      ctx.set_source_rgb(0.4, 0.2, 0.15); ctx.set_line_width(4); ctx.move_to(x, base - h - 26 - w * 0.9); ctx.line_to(x, base - h - 26 - w * 0.9 - 60); ctx.stroke();
      ctx.move_to(x, base - h - 26 - w * 0.9 - 60); ctx.line_to(x + 50 + sin(tempo * 4) * 6, base - h - w * 0.9 - 70); ctx.line_to(x, base - h - 26 - w * 0.9 - 30); ctx.close_path(); ctx.set_source_rgb(0.95, 0.8, 0.2); ctx.fill();
      ctx.rectangle(x - 10, base - h * 0.7, 20, 34); ctx.set_source_rgb(0.15, 0.1, 0.12); ctx.fill();
    };
    ctx.rectangle(cx - W * 0.2, base - H * 0.25, W * 0.4, H * 0.25); ctx.set_source_rgb(...sombra); ctx.fill();
    torre(cx - W * 0.2, W * 0.08, H * 0.38); torre(cx + W * 0.2, W * 0.08, H * 0.38); torre(cx, W * 0.11, H * 0.5);
    ctx.arc(cx, base - H * 0.06, W * 0.04, PI, 2 * PI); ctx.line_to(cx + W * 0.04, base); ctx.line_to(cx - W * 0.04, base); ctx.close_path(); ctx.set_source_rgb(0.2, 0.12, 0.08); ctx.fill();
    gradV(ctx, 0, base, W, H - base, [0.45, 0.62, 0.3], [0.32, 0.48, 0.22]);
    return H * 0.82;
  }
  function laboratorio(ctx, W, H, tempo) {
    gradV(ctx, 0, 0, W, H * 0.75, [0.86, 0.93, 0.96], [0.74, 0.84, 0.9]);
    for (let i = 0; i < W; i += 120) { ctx.rectangle(i, 0, 2, H * 0.75); ctx.set_source_rgba(0, 0, 0, 0.05); ctx.fill(); }
    // monitor com moldura; no vertical fica menor e no canto para não brigar com o texto
    const ret = H > W, mx = ret ? W * 0.06 : W * 0.05, my = ret ? H * 0.06 : H * 0.12, mw = ret ? W * 0.3 : W * 0.28, mh = ret ? H * 0.13 : H * 0.3;
    U.util.rrect(ctx, mx - 10, my - 10, mw + 20, mh + 20, 14); ctx.set_source_rgb(0.32, 0.36, 0.42); ctx.fill();
    U.util.rrect(ctx, mx, my, mw, mh, 6); ctx.set_source_rgb(0.06, 0.09, 0.13); ctx.fill();
    ctx.save(); U.util.rrect(ctx, mx, my, mw, mh, 6); ctx.clip();
    for (let gy = my + 20; gy < my + mh; gy += 24) { ctx.rectangle(mx, gy, mw, 1); ctx.set_source_rgba(0.3, 1, 0.6, 0.12); ctx.fill(); }
    ctx.set_source_rgb(0.3, 1, 0.6); ctx.set_line_width(4); ctx.move_to(mx + 6, my + mh / 2);
    for (let x = 0; x < mw - 12; x += 6) ctx.line_to(mx + 6 + x, my + mh / 2 + sin(x / 14 - tempo * 6) * mh * 0.12 * (x % 120 < 30 ? 2.2 : 0.5)); ctx.stroke();
    ctx.restore();
    ctx.rectangle(mx + mw / 2 - 8, my + mh + 10, 16, 18); ctx.set_source_rgb(0.32, 0.36, 0.42); ctx.fill();
    ctx.rectangle(0, H * 0.6, W, H * 0.04); ctx.set_source_rgb(0.95, 0.95, 0.97); ctx.fill();
    ctx.rectangle(0, H * 0.64, W, H * 0.1); ctx.set_source_rgb(0.72, 0.76, 0.82); ctx.fill();
    [[0.45, [0.3, 0.85, 0.45]], [0.55, [0.95, 0.35, 0.55]], [0.67, [0.35, 0.6, 1]], [0.78, [1, 0.8, 0.25]]].forEach(([x, cor], i) => {
      const bx = W * x, by = H * 0.6, h = 70 + (i % 2) * 40;
      ctx.move_to(bx - 14, by - h); ctx.line_to(bx - 14, by - h * 0.45); ctx.line_to(bx - 44, by); ctx.line_to(bx + 44, by); ctx.line_to(bx + 14, by - h * 0.45); ctx.line_to(bx + 14, by - h); ctx.close_path();
      ctx.set_source_rgba(1, 1, 1, 0.6); ctx.fill_preserve(); ctx.set_source_rgb(0.4, 0.45, 0.5); ctx.set_line_width(3); ctx.stroke();
      ctx.move_to(bx - 30, by - h * 0.2); ctx.line_to(bx - 44, by); ctx.line_to(bx + 44, by); ctx.line_to(bx + 30, by - h * 0.2); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
      for (let b = 0; b < 3; b++) { const y = by - h * 0.25 - ((tempo * 50 + b * 30 + i * 13) % (h * 0.9)); ctx.arc(bx + sin(tempo * 3 + b) * 6, y, 4 + b, 0, 2 * PI); ctx.set_source_rgba(...cor, 0.8); ctx.fill(); }
    });
    ctx.rectangle(0, H * 0.74, W, H * 0.26); ctx.set_source_rgb(0.62, 0.66, 0.72); ctx.fill();
    return H * 0.84;
  }
  function escola(ctx, W, H) {
    gradV(ctx, 0, 0, W, H * 0.74, [0.96, 0.9, 0.78], [0.92, 0.85, 0.72]);
    ctx.rectangle(W * 0.18, H * 0.1, W * 0.64, H * 0.36); ctx.set_source_rgb(0.45, 0.3, 0.18); ctx.fill();
    ctx.rectangle(W * 0.19, H * 0.115, W * 0.62, H * 0.33); ctx.set_source_rgb(0.12, 0.3, 0.22); ctx.fill();
    ctx.set_source_rgba(1, 1, 1, 0.8); ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(54 * W / 1920);
    ctx.move_to(W * 0.23, H * 0.2); ctx.show_text('E = mc²'); ctx.move_to(W * 0.23, H * 0.3); ctx.show_text('a² + b² = c²');
    ctx.set_line_width(4); ctx.move_to(W * 0.55, H * 0.36); ctx.curve_to(W * 0.6, H * 0.18, W * 0.68, H * 0.18, W * 0.74, H * 0.36); ctx.stroke();
    ctx.arc(W * 0.9, H * 0.16, H * 0.05, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(0.2, 0.2, 0.2); ctx.set_line_width(5); ctx.stroke();
    ctx.rectangle(0, H * 0.74, W, H * 0.26); ctx.set_source_rgb(0.7, 0.55, 0.38); ctx.fill();
    for (let i = 0; i < W; i += 110) { ctx.rectangle(i, H * 0.74, 2, H * 0.26); ctx.set_source_rgba(0, 0, 0, 0.12); ctx.fill(); }
    return H * 0.84;
  }
  function caverna(ctx, W, H, tempo) {
    const k = Math.max(W, H) / 1920, chao = H * 0.8;
    gradV(ctx, 0, 0, W, H, [0.1, 0.09, 0.15], [0.23, 0.16, 0.23]);
    for (let i = 0, x = -30 * k; x < W; i++) {
      const w = (65 + (i * 47) % 70) * k, h = (110 + (i * 73) % 155) * k;
      ctx.move_to(x, 0); ctx.line_to(x + w, 0); ctx.line_to(x + w / 2, h); ctx.close_path();
      ctx.set_source_rgb(0.22, 0.18, 0.27); ctx.fill(); x += w * 0.85;
    }
    ctx.rectangle(0, chao, W, H - chao); ctx.set_source_rgb(0.17, 0.14, 0.21); ctx.fill();
    for (let i = 0, x = 0; x < W; i++) {
      const w = (60 + (i * 37) % 60) * k, h = (55 + (i * 53) % 95) * k;
      ctx.move_to(x, chao); ctx.line_to(x + w, chao); ctx.line_to(x + w / 2, chao - h); ctx.close_path();
      ctx.set_source_rgb(0.25, 0.2, 0.3); ctx.fill(); x += w + 60 * k;
    }
    for (const [xr, yr] of [[0.18, 0.68], [0.76, 0.72], [0.9, 0.61]]) {
      const x = W * xr, y = H * yr, glow = ctx.radial(x, y, 0, x, y, 110 * k);
      glow.add_color_stop_rgba(0, 0.35, 0.8, 1, 0.38); glow.add_color_stop_rgba(1, 0.35, 0.8, 1, 0);
      ctx.arc(x, y, 110 * k, 0, 2 * PI); ctx.set_source(glow); ctx.fill();
      ctx.move_to(x - 20 * k, chao); ctx.line_to(x, y - 75 * k); ctx.line_to(x + 20 * k, chao); ctx.close_path();
      ctx.set_source_rgb(0.4, 0.78, 0.94); ctx.fill();
    }
    return chao + 15 * k;
  }
  function ceu(ctx, W, H, tempo) {
    const k = Math.max(W, H) / 1920, chao = H * 0.88;
    gradV(ctx, 0, 0, W, H, [0.24, 0.56, 0.95], [0.78, 0.9, 1]);
    const sx = W * 0.78, sy = H * 0.16, sr = H * 0.06;
    ctx.arc(sx, sy, sr, 0, 2 * PI); ctx.set_source_rgb(1, 0.92, 0.65); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = (W * (0.12 + i * 0.24) + tempo * (12 + i * 5) * k) % (W + 300 * k) - 150 * k;
      const y = H * (0.18 + (i % 2) * 0.16) + Math.sin(tempo * 0.5 + i) * 8 * k;
      for (const [dx, dy, r] of [[0, 0, 42], [42, -18, 48], [88, 0, 40], [45, 12, 38]]) {
        ctx.arc(x + dx * k, y + dy * k, r * k, 0, 2 * PI);
      }
      ctx.set_source_rgba(0.98, 0.99, 1, 0.92); ctx.fill();
    }
    for (const [y, color] of [[0.83, [0.88, 0.94, 1]], [0.87, [0.97, 0.99, 1]]]) {
      for (let i = -1; i < W / (110 * k) + 2; i++) {
        ctx.arc(i * 110 * k + y * 90, H * y, 78 * k, 0, 2 * PI);
      }
      ctx.set_source_rgb(...color); ctx.fill();
    }
    ctx.rectangle(0, chao, W, H - chao); ctx.set_source_rgb(0.95, 0.98, 1); ctx.fill();
    return chao;
  }
  function tempestade(ctx, W, H, tempo, rnd) {
    const f = U.cenarios.CATALOGO.noite(ctx, W, H, tempo, rnd);
    ctx.set_source_rgba(0.05, 0.07, 0.12, 0.45); ctx.paint();
    for (let i = 0; i < 5; i++) { const x = ((W * i * 0.25 + tempo * 25) % (W * 1.4)) - W * 0.2; ctx.save(); ctx.translate(x, H * 0.12); ctx.scale(1, 0.4); ctx.arc(0, 0, 260 * W / 1920, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(0.2, 0.22, 0.28, 0.85); ctx.fill(); }
    const ciclo = tempo % 4.3;
    if (ciclo < 0.18) { // relâmpago
      ctx.set_source_rgba(1, 1, 1, 0.55 * (1 - ciclo / 0.18)); ctx.paint();
      const r = aleatorio(Math.floor(tempo / 4.3) + 3); let x = W * r.uniform(0.2, 0.8), y = 0;
      ctx.move_to(x, y); while (y < H * 0.6) { x += r.uniform(-60, 60); y += r.uniform(40, 90); ctx.line_to(x, y); }
      ctx.set_source_rgb(1, 1, 0.85); ctx.set_line_width(6); ctx.stroke();
    }
    return f;
  }
  Object.assign(U.cenarios.CATALOGO, { montanha, fundo_mar, caverna, ceu, castelo, laboratorio, escola, tempestade });
  Object.assign(U.cenarios.NOMES, { montanha: 'Montanha', fundo_mar: 'Fundo do mar', caverna: 'Caverna', ceu: 'Céu', castelo: 'Castelo medieval', laboratorio: 'Laboratório', escola: 'Escola', tempestade: 'Tempestade' });

  // ======================= OBJETOS NOVOS E MELHORADOS =======================
  const contorno = (ctx, tema, cor) => { ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...tema.tinta); ctx.stroke(); };
  const brilho = (ctx, x, y, r, tempo, cor = [1, 1, 0.85]) => { const k = 0.6 + 0.4 * sin(tempo * 5 + x); ctx.save(); ctx.translate(x, y); ctx.rotate(tempo); ctx.scale(k, k); for (let i = 0; i < 4; i++) { ctx.rotate(PI / 2); ctx.move_to(0, -r); ctx.line_to(r * 0.18, -r * 0.18); ctx.line_to(0, 0); ctx.close_path(); } ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore(); };

  /** Celular novo: aparelho com notch, tela com app, notificação que pula e brilho no vidro. */
  function celular(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.rotate(-0.1 + sin(tempo * 1.5) * 0.03); ctx.scale(k, k);
    rrect(ctx, -92, -175, 184, 350, 34); ctx.set_source_rgb(0.08, 0.08, 0.1); ctx.fill_preserve(); ctx.set_source_rgb(...tema.tinta); ctx.stroke();
    rrect(ctx, -80, -162, 160, 324, 26);
    const g = ctx.linear(0, -162, 0, 162); g.add_color_stop_rgb(0, 0.42, 0.36, 0.95); g.add_color_stop_rgb(1, 0.95, 0.35, 0.6); ctx.set_source(g); ctx.fill();
    rrect(ctx, -26, -154, 52, 14, 7); ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.fill();
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(30); ctx.set_source_rgb(1, 1, 1); ctx.move_to(-38, -100); ctx.show_text('9:41');
    for (let i = 0; i < 6; i++) { rrect(ctx, -62 + (i % 3) * 44, -70 + Math.floor(i / 3) * 46, 34, 34, 9); ctx.set_source_rgba(1, 1, 1, 0.85 - i * 0.08); ctx.fill(); }
    const n = fx.clamp((tempo - 0.6) * 3), pulo = n < 1 ? back(n) : 1 + sin(tempo * 6) * 0.03; // notificação
    ctx.save(); ctx.translate(0, 70); ctx.scale(pulo, pulo); rrect(ctx, -72, -26, 144, 52, 14); ctx.set_source_rgb(1, 1, 1); ctx.fill();
    ctx.arc(-48, 0, 13, 0, 2 * PI); ctx.set_source_rgb(...tema.destaque); ctx.fill();
    rrect(ctx, -28, -10, 84, 8, 4); ctx.set_source_rgb(0.2, 0.2, 0.24); ctx.fill(); rrect(ctx, -28, 4, 60, 7, 3.5); ctx.set_source_rgb(0.6, 0.6, 0.65); ctx.fill(); ctx.restore();
    ctx.move_to(-80, -60); ctx.line_to(-20, -162); ctx.line_to(10, -162); ctx.line_to(-80, -10); ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.12); ctx.fill();
    if (n >= 1) { ctx.arc(70, -150, 22, 0, 2 * PI); ctx.set_source_rgb(0.95, 0.25, 0.25); ctx.fill(); ctx.set_source_rgb(1, 1, 1); ctx.set_font_size(24); ctx.move_to(63, -141); ctx.show_text('3'); }
    ctx.restore();
  }
  /** Dinheiro novo: maço de notas com faixa, notas voando e moedas girando. */
  function dinheiro(ctx, tema, t, tempo) {
    const verde = [0.32, 0.7, 0.42], escuro = [0.18, 0.48, 0.28];
    const nota = (x, y, r, k) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k);
      rrect(ctx, -100, -48, 200, 96, 10); contorno(ctx, tema, verde);
      rrect(ctx, -86, -36, 172, 72, 6); ctx.set_source_rgb(...escuro); ctx.set_line_width(3); ctx.stroke();
      ctx.arc(0, 0, 26, 0, 2 * PI); ctx.set_source_rgb(...clareia(verde, 0.3)); ctx.fill_preserve(); ctx.set_source_rgb(...escuro); ctx.stroke();
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(30); ctx.set_source_rgb(...escuro); ctx.move_to(-9, 11); ctx.show_text('$');
      ctx.set_font_size(20); ctx.move_to(-82, -14); ctx.show_text('100'); ctx.move_to(50, 30); ctx.show_text('100');
      ctx.restore();
    };
    for (let i = 0; i < 6; i++) { const k = back(t * 1.6 - i * 0.08); if (k <= 0) continue; nota(-8 + (i % 2) * 10, 70 - i * 16, (i % 2 ? 0.05 : -0.04), k); }
    if (t > 0.35) { ctx.rectangle(-30, -14, 60, 100); ctx.set_source_rgb(0.98, 0.85, 0.3); ctx.fill_preserve(); ctx.set_source_rgb(...tema.tinta); ctx.set_line_width(4); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { // notas voando em loop
      const ciclo = (tempo * 0.6 + i / 5) % 1, x = -160 + i * 80 + sin(ciclo * 6 + i) * 30, y = -60 - ciclo * 220;
      ctx.alpha(Math.min(1, (1 - ciclo) * 2) * fx.clamp(t * 2)); nota(x, y, sin(tempo * 3 + i) * 0.6, 0.38); ctx.alpha(1);
    }
    for (let i = 0; i < 3; i++) { const a = tempo * 3 + i * 2; ctx.save(); ctx.translate(120 + i * 14, 110 - i * 40); ctx.scale(Math.max(0.15, abs(cos(a))), 1); ctx.arc(0, 0, 26, 0, 2 * PI); contorno(ctx, tema, [0.98, 0.78, 0.25]); ctx.restore(); }
    brilho(ctx, 90, -40, 26, tempo);
  }
  function foguete(ctx, tema, t, tempo) {
    const k = back(t * 1.4), sobe = fx.ease_in_out(fx.clamp((tempo - 1.2) / 2.5)) * 160;
    ctx.save(); ctx.translate(sin(tempo * 30) * 2 * (sobe > 1 ? 1 : 0), -sobe); ctx.scale(k, k);
    for (let i = 0; i < 3; i++) { const h = 90 + sin(tempo * 20 + i) * 20 - i * 25; ctx.move_to(-26 + i * 8, 120); ctx.curve_to(-20, 120 + h * 0.6, 0, 120 + h, 0, 120 + h); ctx.curve_to(0, 120 + h, 20, 120 + h * 0.6, 26 - i * 8, 120); ctx.close_path(); ctx.set_source_rgb(...[[1, 0.45, 0.15], [1, 0.75, 0.2], [1, 0.95, 0.6]][i]); ctx.fill(); }
    ctx.move_to(0, -170); ctx.curve_to(70, -100, 60, 60, 48, 120); ctx.line_to(-48, 120); ctx.curve_to(-60, 60, -70, -100, 0, -170); ctx.close_path(); contorno(ctx, tema, [0.95, 0.95, 0.97]);
    ctx.move_to(0, -170); ctx.curve_to(40, -140, 52, -110, 56, -95); ctx.line_to(-56, -95); ctx.curve_to(-52, -110, -40, -140, 0, -170); ctx.close_path(); contorno(ctx, tema, [0.92, 0.28, 0.28]);
    ctx.arc(0, -20, 30, 0, 2 * PI); contorno(ctx, tema, [0.45, 0.75, 1]);
    for (const l of [-1, 1]) { ctx.move_to(l * 48, 50); ctx.line_to(l * 92, 130); ctx.line_to(l * 46, 120); ctx.close_path(); contorno(ctx, tema, [0.92, 0.28, 0.28]); }
    ctx.restore();
  }
  function coroa(ctx, tema, t, tempo) {
    const k = back(t * 1.5); ctx.save(); ctx.rotate(sin(tempo * 2) * 0.06); ctx.scale(k * 1.2, k * 1.2);
    ctx.move_to(-110, 60); ctx.line_to(-120, -50); ctx.line_to(-60, 0); ctx.line_to(0, -80); ctx.line_to(60, 0); ctx.line_to(120, -50); ctx.line_to(110, 60); ctx.close_path(); contorno(ctx, tema, [0.98, 0.78, 0.22]);
    rrect(ctx, -112, 40, 224, 34, 8); contorno(ctx, tema, [0.9, 0.65, 0.15]);
    [[-120, -50, [0.9, 0.2, 0.3]], [0, -80, [0.3, 0.6, 1]], [120, -50, [0.2, 0.8, 0.5]]].forEach(([x, y, c]) => { ctx.arc(x, y, 14, 0, 2 * PI); contorno(ctx, tema, c); });
    ctx.arc(0, 57, 12, 0, 2 * PI); contorno(ctx, tema, [0.9, 0.2, 0.3]);
    ctx.restore(); brilho(ctx, 100, -90, 24, tempo); brilho(ctx, -100, 20, 16, tempo + 1);
  }
  function diamante(ctx, tema, t, tempo) {
    const k = back(t * 1.5); ctx.save(); ctx.translate(0, sin(tempo * 2) * 8); ctx.scale(k * 1.3, k * 1.3);
    ctx.move_to(-90, -30); ctx.line_to(-50, -80); ctx.line_to(50, -80); ctx.line_to(90, -30); ctx.line_to(0, 90); ctx.close_path(); contorno(ctx, tema, [0.55, 0.85, 1]);
    ctx.move_to(-90, -30); ctx.line_to(90, -30); ctx.move_to(-50, -80); ctx.line_to(-25, -30); ctx.line_to(0, 90); ctx.line_to(25, -30); ctx.line_to(50, -80); ctx.move_to(0, -80); ctx.line_to(-25, -30); ctx.move_to(0, -80); ctx.line_to(25, -30); ctx.set_source_rgb(...tema.tinta); ctx.stroke();
    ctx.move_to(-50, -80); ctx.line_to(0, -80); ctx.line_to(-25, -30); ctx.line_to(-90, -30); ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.45); ctx.fill();
    ctx.restore(); brilho(ctx, 70, -90, 28, tempo); brilho(ctx, -80, 60, 18, tempo + 2);
  }
  function cofre(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.scale(k, k);
    rrect(ctx, -130, -130, 260, 250, 20); contorno(ctx, tema, [0.45, 0.48, 0.55]);
    rrect(ctx, -110, -110, 220, 210, 14); contorno(ctx, tema, [0.55, 0.58, 0.65]);
    ctx.save(); ctx.translate(0, -5); ctx.rotate(tempo * 1.2); ctx.arc(0, 0, 56, 0, 2 * PI); contorno(ctx, tema, [0.85, 0.86, 0.9]);
    for (let i = 0; i < 12; i++) { ctx.rotate(PI / 6); ctx.move_to(0, -44); ctx.line_to(0, -54); } ctx.set_source_rgb(...tema.tinta); ctx.stroke();
    ctx.arc(0, 0, 12, 0, 2 * PI); ctx.fill(); ctx.restore();
    for (const y of [-80, 70]) { rrect(ctx, 96, y, 22, 40, 6); contorno(ctx, tema, [0.3, 0.32, 0.38]); }
    ctx.restore();
  }
  function carro(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.translate(sin(tempo * 25) * 1.5, abs(sin(tempo * 12)) * -3); ctx.scale(k * 1.15, k * 1.15);
    ctx.move_to(-170, 40); ctx.line_to(-160, -10); ctx.line_to(-90, -20); ctx.line_to(-50, -70); ctx.line_to(60, -70); ctx.line_to(110, -20); ctx.line_to(165, -10); ctx.line_to(170, 40); ctx.close_path(); contorno(ctx, tema, [0.9, 0.2, 0.22]);
    ctx.move_to(-40, -60); ctx.line_to(-75, -22); ctx.line_to(0, -22); ctx.line_to(0, -60); ctx.close_path(); contorno(ctx, tema, [0.6, 0.85, 1]);
    ctx.move_to(12, -60); ctx.line_to(12, -22); ctx.line_to(95, -22); ctx.line_to(55, -60); ctx.close_path(); contorno(ctx, tema, [0.6, 0.85, 1]);
    rrect(ctx, 150, -4, 20, 14, 4); ctx.set_source_rgb(1, 0.95, 0.6); ctx.fill();
    for (const x of [-100, 100]) { ctx.save(); ctx.translate(x, 42); ctx.rotate(tempo * 8); ctx.arc(0, 0, 34, 0, 2 * PI); contorno(ctx, tema, [0.12, 0.12, 0.14]); ctx.arc(0, 0, 14, 0, 2 * PI); contorno(ctx, tema, [0.8, 0.8, 0.85]); ctx.move_to(-14, 0); ctx.line_to(14, 0); ctx.set_source_rgb(...tema.tinta); ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < 3; i++) { ctx.move_to(-200 - i * 20, -20 + i * 24); ctx.line_to(-260 - i * 30, -20 + i * 24); } ctx.set_source_rgba(...tema.tinta, 0.5); ctx.set_line_width(6); ctx.stroke();
    ctx.restore();
  }
  function aviao(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.translate(sin(tempo * 1.4) * 20, sin(tempo * 2) * 10); ctx.rotate(-0.12); ctx.scale(k * 1.1, k * 1.1);
    rrect(ctx, -170, -26, 330, 52, 26); contorno(ctx, tema, [0.95, 0.96, 0.98]);
    ctx.move_to(-20, 0); ctx.line_to(40, 0); ctx.line_to(-50, 110); ctx.line_to(-90, 110); ctx.close_path(); contorno(ctx, tema, [0.4, 0.55, 0.9]);
    ctx.move_to(-20, -10); ctx.line_to(40, -10); ctx.line_to(-50, -100); ctx.line_to(-80, -100); ctx.close_path(); contorno(ctx, tema, [0.4, 0.55, 0.9]);
    ctx.move_to(-150, -20); ctx.line_to(-180, -80); ctx.line_to(-140, -80); ctx.line_to(-110, -20); ctx.close_path(); contorno(ctx, tema, [0.4, 0.55, 0.9]);
    for (let i = 0; i < 6; i++) { ctx.arc(-80 + i * 34, -6, 7, 0, 2 * PI); ctx.set_source_rgb(0.4, 0.7, 1); ctx.fill(); }
    ctx.restore();
  }
  function cadeado(ctx, tema, t, tempo) {
    const k = back(t * 1.5), abre = fx.clamp((tempo - 1.6) / 0.4) * 50; ctx.save(); ctx.scale(k, k);
    ctx.new_sub_path(); ctx.arc(0, -60 - abre, 62, PI, 2 * PI); ctx.line_to(62, -10 - abre); ctx.move_to(-62, -60 - abre); ctx.line_to(-62, -10 - abre * 0);
    ctx.set_line_width(28); ctx.set_source_rgb(...tema.tinta); ctx.stroke(); ctx.set_line_width(18); ctx.set_source_rgb(0.78, 0.8, 0.85);
    ctx.new_sub_path(); ctx.arc(0, -60 - abre, 62, PI, 2 * PI); ctx.line_to(62, -10 - abre); ctx.move_to(-62, -60 - abre); ctx.line_to(-62, -10); ctx.stroke();
    ctx.set_line_width(tema.linha); rrect(ctx, -100, -20, 200, 160, 24); contorno(ctx, tema, [0.98, 0.78, 0.22]);
    ctx.arc(0, 40, 18, 0, 2 * PI); ctx.set_source_rgb(...tema.tinta); ctx.fill(); ctx.rectangle(-7, 40, 14, 50); ctx.fill();
    ctx.restore();
  }
  function livro(ctx, tema, t, tempo) {
    const k = back(t * 1.5); ctx.save(); ctx.scale(k * 1.15, k * 1.15);
    ctx.move_to(0, -80); ctx.curve_to(-60, -100, -120, -90, -150, -80); ctx.line_to(-150, 90); ctx.curve_to(-120, 80, -60, 70, 0, 100); ctx.close_path(); contorno(ctx, tema, [0.98, 0.97, 0.94]);
    ctx.move_to(0, -80); ctx.curve_to(60, -100, 120, -90, 150, -80); ctx.line_to(150, 90); ctx.curve_to(120, 80, 60, 70, 0, 100); ctx.close_path(); contorno(ctx, tema, [0.98, 0.97, 0.94]);
    for (let i = 0; i < 5; i++) for (const l of [-1, 1]) { ctx.move_to(l * 25, -50 + i * 28); ctx.line_to(l * 125, -55 + i * 28); }
    ctx.set_source_rgba(...tema.tinta, 0.35); ctx.set_line_width(4); ctx.stroke();
    const pag = (tempo * 0.8) % 1; ctx.save(); ctx.scale(cos(pag * PI), 1);
    ctx.move_to(0, -80); ctx.curve_to(60, -100, 120, -90, 150, -80); ctx.line_to(150, 90); ctx.curve_to(120, 80, 60, 70, 0, 100); ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.9); ctx.fill_preserve(); ctx.set_source_rgb(...tema.tinta); ctx.set_line_width(3); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  function microfone(ctx, tema, t, tempo) {
    const k = back(t * 1.5); ctx.save(); ctx.rotate(0.15); ctx.scale(k * 1.15, k * 1.15);
    rrect(ctx, -50, -150, 100, 150, 50); contorno(ctx, tema, [0.25, 0.26, 0.3]);
    for (let i = 0; i < 5; i++) { ctx.move_to(-44, -128 + i * 24); ctx.line_to(44, -128 + i * 24); } ctx.set_source_rgba(1, 1, 1, 0.25); ctx.set_line_width(4); ctx.stroke();
    ctx.set_line_width(tema.linha); ctx.new_sub_path(); ctx.arc(0, -40, 76, 0, PI); ctx.set_source_rgb(...tema.tinta); ctx.stroke();
    ctx.rectangle(-10, 36, 20, 70); contorno(ctx, tema, [0.6, 0.62, 0.68]); rrect(ctx, -60, 100, 120, 20, 10); contorno(ctx, tema, [0.25, 0.26, 0.3]);
    for (let i = 1; i <= 3; i++) { const a = (tempo * 2 + i * 0.3) % 1; ctx.new_sub_path(); ctx.arc(0, -80, 80 + i * 30 + a * 20, -0.6, 0.6); ctx.set_source_rgba(...tema.destaque, 1 - a); ctx.set_line_width(6); ctx.stroke(); }
    ctx.restore();
  }
  Object.assign(U.objetos.CATALOGO, { celular, dinheiro, foguete, coroa, diamante, cofre, carro, aviao, cadeado, livro, microfone });

  // regras novas do cérebro (vêm antes das antigas)
  U.cerebro.REGRAS.unshift(
    [/foguete|nasa|lancament|rocket|spacex|decol/, 'apontando', 'foguete', 'pop in'],
    [/\brei\b|rainha|imperador|imperio|coroa|king|queen|principe|princesa|realeza/, 'comemorando', 'coroa', 'pop in'],
    [/diamante|joia|luxo|ouro puro|lamborghini|mansao|milionario/, 'surpreso', 'diamante', 'elastic'],
    [/cofre|assalto|roubo|roubou|ladrao|banco central/, 'surpreso', 'cofre', 'scale up'],
    [/carro|ferrari|dirigi|acidente|corrida|motorista|uber/, 'apontando', 'carro', 'slide in'],
    [/aviao|voo|voou|piloto|aeroporto|viagem internacional|decolagem/, 'apontando', 'aviao', 'slide in'],
    [/pres[oa]\b|prisao|cadeia|algema|trancad|policia|crime|condenad/, 'triste', 'cadeado', 'pop in'],
    [/livro|escola|estud|aprend|universidade|faculdade|professor|prova\b/, 'pensando', 'livro', 'pop in'],
    [/entrevista|cantor|musica|show\b|podcast|discurso|palco|microfone/, 'falando', 'microfone', 'pop in'],
  );
  U.cerebro.CENARIOS.unshift(
    [/tempestade|furacao|trovao|relampago|tornado/, 'tempestade'],
    [/fundo do mar|submarin|mergulh|tubarao|abismo|titanic/, 'fundo_mar'],
    [/caverna|gruta|tunel subterraneo/, 'caverna'],
    [/ceu|nuvens|voando|acima das nuvens/, 'ceu'],
    [/montanha|everest|escalad|alpinis|cordilheira/, 'montanha'],
    [/castelo|medieval|cavaleiro|reino|\brei\b|rainha|imperio/, 'castelo'],
    [/laborat|cientista|experimento|quimic|virus|vacina/, 'laboratorio'],
    [/escola|professor|aluno|sala de aula|prova\b|faculdade/, 'escola'],
  );

  // ======================= LAYOUTS NOVOS =======================
  const layouts = {
    /** Short interativo: o espectador escolhe A ou B, com contagem regressiva e chamada para comentar. */
    decisao(ctx, tema, cena, tempo, W, H, shorts, chao, s, boneco) {
      const d = Math.max(2.5, cena.duracao || 4), k = fx.clamp(tempo / 0.45), e = back(k), A = [0.16, 0.45, 0.98], B = [0.95, 0.2, 0.25];
      ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.paint();
      const painel = (i, cor, letra, txt) => {
        ctx.save(); const [x, y, w, h] = shorts ? [0, i ? H / 2 : 0, W, H / 2] : [i ? W / 2 : 0, 0, W / 2, H];
        const off = (1 - e) * (shorts ? (i ? H * 0.5 : -H * 0.5) : (i ? W * 0.5 : -W * 0.5));
        ctx.translate(shorts ? 0 : off, shorts ? off : 0); ctx.rectangle(x, y, w, h);
        const g = ctx.linear(x, y, x + w, y + h); g.add_color_stop_rgb(0, ...cor.map(v => Math.min(1, v * 1.15))); g.add_color_stop_rgb(1, ...cor.map(v => v * 0.55)); ctx.set_source(g); ctx.fill();
        for (let j = 0; j < 9; j++) { ctx.arc(x + w * ((j * 0.37 + i * 0.2) % 1), y + h * ((j * 0.61) % 1), 40 + j * 12, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.04); ctx.fill(); }
        const cx = x + w / 2, cy = y + h * (shorts ? (i ? 0.58 : 0.42) : 0.42), pulso = 1 + 0.04 * Math.sin(tempo * 6 + i * 3);
        ctx.save(); ctx.translate(cx, cy - (shorts ? 150 : 170)); ctx.scale(pulso, pulso); ctx.arc(0, 0, 70, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill();
        ctx.select_font_face('Anton', 0, 1); ctx.set_font_size(96); const lw = ctx.text_extents(letra).x_advance; ctx.set_source_rgb(...cor.map(v => v * 0.7)); ctx.move_to(-lw / 2, 34); ctx.show_text(letra); ctx.restore();
        const t2 = txt.toUpperCase(), tm = U.cena.caber(ctx, t2, shorts ? 124 : 96, w * 0.86); ctx.select_font_face('Anton', 0, 1); ctx.set_font_size(tm); const tw = ctx.text_extents(t2).x_advance;
        ctx.move_to(cx - tw / 2, cy + tm * 0.35); ctx.text_path(t2); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.set_line_width(tm * 0.14); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgb(1, 1, 1); ctx.fill();
        ctx.restore();
      };
      painel(0, A, 'A', cena.opA || 'Opção A'); painel(1, B, 'B', cena.opB || 'Opção B');
      // contagem regressiva no meio
      const cx = W / 2, cy = shorts ? H / 2 : H * 0.5, resta = Math.max(0, d - tempo), n = Math.max(1, Math.ceil(resta / (d / 3))), kk = back(fx.clamp((tempo - 0.3) / 0.4));
      ctx.save(); ctx.translate(cx, cy); ctx.scale(kk, kk);
      ctx.arc(0, 0, 92, 0, 2 * PI); ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.fill(); ctx.arc(0, 0, 92, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(8); ctx.stroke();
      ctx.arc(0, 0, 92, -PI / 2, -PI / 2 + 2 * PI * (resta / d)); ctx.set_source_rgb(1, 0.84, 0.1); ctx.set_line_width(12); ctx.set_line_cap(1); ctx.stroke();
      ctx.select_font_face('Anton', 0, 1); ctx.set_font_size(110); const nw = ctx.text_extents(String(n)).x_advance; ctx.set_source_rgb(1, 1, 1); ctx.move_to(-nw / 2, 40); ctx.show_text(String(n)); ctx.restore();
      const a2 = fx.clamp((tempo - 0.8) / 0.4); if (a2 > 0) { const t3 = 'COMENTA A OU B 👇'; ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(shorts ? 46 : 40); const w3 = ctx.text_extents(t3).x_advance, y3 = shorts ? H * 0.955 : H * 0.92;
        ctx.save(); ctx.alpha(a2); U.cenarios.rrect(ctx, cx - w3 / 2 - 28, y3 - 50, w3 + 56, 72, 36); ctx.set_source_rgb(1, 1, 1); ctx.fill(); ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.move_to(cx - w3 / 2, y3); ctx.show_text(t3); ctx.restore(); ctx.alpha(1); }
    },
    /** Formato "níveis": cartão gigante do nível com a faixa de salário e moedas subindo. */
    nivel(ctx, tema, cena, tempo, W, H, shorts, chao, s, boneco) {
      const n = cena.nivel || 1, k = back(fx.clamp(tempo / 0.55)), cx = W / 2, cy = shorts ? H * 0.36 : H * 0.42;
      const cor = [[0.55, 0.6, 0.7], [0.45, 0.75, 0.5], [0.3, 0.8, 0.55], [0.25, 0.7, 0.95], [0.6, 0.45, 1], [1, 0.7, 0.2], [1, 0.82, 0.3]][Math.min(6, n - 1)] || [1, 0.82, 0.3];
      const g = ctx.radial(cx, cy, 0, cx, cy, Math.max(W, H) * 0.7); g.add_color_stop_rgb(0, ...cor.map(v => v * 0.45)); g.add_color_stop_rgb(1, 0.02, 0.02, 0.04); ctx.set_source(g); ctx.paint();
      for (let i = 0; i < 26; i++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * PI / 13 + tempo * 0.15); ctx.move_to(0, 0); ctx.line_to(-40, -Math.max(W, H)); ctx.line_to(40, -Math.max(W, H)); ctx.close_path(); ctx.restore(); }
      ctx.set_source_rgba(...cor, 0.07); ctx.fill();
      for (let i = 0; i < 14; i++) { const c = (tempo * 0.35 + i / 14) % 1, x = (i * 137) % W, y = H - c * H * 1.1; ctx.arc(x, y, 10 + (i % 3) * 5, 0, 2 * PI); ctx.set_source_rgba(1, 0.82, 0.25, (1 - c) * 0.5); ctx.fill(); }
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(shorts ? 70 : 64); let w = ctx.text_extents('NÍVEL').x_advance;
      ctx.set_source_rgba(1, 1, 1, 0.85); ctx.move_to(-w / 2, -150); ctx.show_text('NÍVEL');
      const num = String(n), tam = shorts ? 330 : 300; ctx.set_font_size(tam); w = ctx.text_extents(num).x_advance;
      ctx.move_to(-w / 2, 110); ctx.text_path(num); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.set_line_width(26); ctx.set_line_join(1); ctx.stroke_preserve();
      const gn = ctx.linear(0, -120, 0, 110); gn.add_color_stop_rgb(0, 1, 1, 1); gn.add_color_stop_rgb(1, ...cor); ctx.set_source(gn); ctx.fill();
      ctx.restore();
      if (cena.nivelTxt) { const t = cena.nivelTxt.toUpperCase(), a = fx.clamp((tempo - 0.35) / 0.35), tm = U.cena.caber(ctx, t, shorts ? 70 : 60, W * 0.84);
        ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tm); const tw = ctx.text_extents(t).x_advance, y = cy + (shorts ? 240 : 200);
        ctx.save(); ctx.alpha(a); U.cenarios.rrect(ctx, cx - tw / 2 - 30, y - tm * 0.95, tw + 60, tm * 1.45, tm * 0.3); ctx.set_source_rgb(...cor); ctx.fill();
        ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.move_to(cx - tw / 2, y); ctx.show_text(t); ctx.restore(); ctx.alpha(1); }
      const tt = cena.hudTotal || 7, dw = Math.min(70, W * 0.7 / tt), y0 = shorts ? H * 0.12 : H * 0.1;
      for (let i = 1; i <= tt; i++) { const x = cx + (i - (tt + 1) / 2) * dw; ctx.arc(x, y0, i === n ? 14 : 9, 0, 2 * PI); ctx.set_source_rgba(...(i <= n ? cor : [1, 1, 1]), i <= n ? 1 : 0.25); ctx.fill(); }
    },
    /** Tela dividida "X vs Y": duas cores, dois personagens, selo VS no meio. */
    vs(ctx, tema, cena, tempo, W, H, shorts, chao, s, boneco) {
      const [a, b] = cena.vs || ['A', 'B'], k = fx.ease_out(tempo / 0.5);
      const horiz = !shorts;
      const metade = (i, cor) => { ctx.save(); if (horiz) ctx.rectangle(i ? W / 2 + (1 - k) * W / 2 : 0, 0, W / 2, H); else ctx.rectangle(0, i ? H / 2 + (1 - k) * H / 2 : 0, W, H / 2); ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore(); };
      metade(0, [0.2, 0.42, 0.9]); metade(1, [0.9, 0.24, 0.26]);
      const pos = horiz ? [[W * 0.25, H * 0.8], [W * 0.75, H * 0.8]] : [[W * 0.5, H * 0.46], [W * 0.5, H * 0.96]];
      const esc = horiz ? s : s * 0.75;
      [a, b].forEach((txt, i) => {
        const [x, ch] = pos[i];
        boneco(ctx, tema, x, ch, esc, i ? 'bracos_cruzados' : 'comemorando', tempo + i, null, 1, false, i === 1, i ? cena._traje2 : cena._traje);
        const tam = U.cena.caber(ctx, txt.toUpperCase(), shorts ? 100 : 110, (horiz ? W / 2 : W) * 0.8), ty = horiz ? H * 0.2 : (i ? H * 0.58 : H * 0.1);
        ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(txt.toUpperCase()).x_advance;
        ctx.move_to(x - w / 2, ty); ctx.text_path(txt.toUpperCase()); ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.set_line_width(tam * 0.14); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgb(1, 1, 1); ctx.fill();
      });
      const kk = back(fx.clamp((tempo - 0.3) / 0.4)), cx = W / 2, cy = horiz ? H * 0.45 : H / 2;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(kk, kk); ctx.rotate(-0.1);
      ctx.arc(0, 0, 90, 0, 2 * PI); ctx.set_source_rgb(1, 0.85, 0.2); ctx.fill_preserve(); ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.set_line_width(10); ctx.stroke();
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(82); const w = ctx.text_extents('VS').x_advance; ctx.move_to(-w / 2, 29); ctx.show_text('VS'); ctx.restore();
    },
    /** Ranking: medalha grande com a posição e o assunto ao lado. */
    lista(ctx, tema, cena, tempo, W, H, shorts, chao, s, boneco) {
      const n = cena.rank || 1, cor = n === 1 ? [0.98, 0.78, 0.22] : n === 2 ? [0.8, 0.82, 0.86] : n === 3 ? [0.85, 0.55, 0.3] : tema.destaque;
      const [cx, cy] = shorts ? [W / 2, H * 0.27] : [W * 0.3, H * 0.42], k = back(fx.clamp(tempo / 0.5));
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(sin(tempo * 1.6) * 0.05);
      for (let i = 0; i < 16; i++) { ctx.rotate(PI / 8); ctx.move_to(0, -150); ctx.line_to(26, -118); ctx.line_to(-26, -118); ctx.close_path(); } ctx.set_source_rgb(...escurece(cor, 0.15)); ctx.fill();
      ctx.arc(0, 0, 128, 0, 2 * PI); ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.set_line_width(8); ctx.stroke();
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(130); const t = '#' + n, w = ctx.text_extents(t).x_advance; ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.move_to(-w / 2, 46); ctx.show_text(t);
      ctx.restore();
      boneco(ctx, tema, shorts ? W * 0.5 : W * 0.72, chao, s, 'apontando', tempo, null, 1, true, !shorts, cena._traje);
      if (!shorts) {
        const frase = cena.texto.replace(/^(?:n[uú]mero|top|#)\s*\d{1,2}[:.)º°\s-]*|^\d{1,2}[º°.)]\s*/i, '');
        const tam = U.cena.caber(ctx, frase.toUpperCase().slice(0, 28), 70, W * 0.5);
        const txt = fx.typewriter(frase.toUpperCase().slice(0, 28), (tempo - 0.4) / 0.8);
        U.cena.texto(ctx, txt, W * 0.62, H * 0.2, tam, cena._cenario ? [1, 1, 1] : tema.tinta);
      }
    },
    /** Cartão final: botão "Inscreva-se" que é clicado, sininho e o @ do canal. */
    cta(ctx, tema, cena, tempo, W, H, shorts) {
      const g = ctx.radial(W / 2, H * 0.45, 10, W / 2, H * 0.45, Math.max(W, H) * 0.7); g.add_color_stop_rgb(0, 0.2, 0.17, 0.42); g.add_color_stop_rgb(1, 0.02, 0.02, 0.04);
      ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill();
      for (let i = 0; i < 40; i++) { const r = aleatorio(i + 9), x = r.random() * W, y = (r.random() * H - tempo * 40 * (0.5 + r.random())) % H; ctx.arc(x, (y + H) % H, 2 + r.random() * 3, 0, 2 * PI); ctx.set_source_rgba(0.7, 0.65, 1, 0.5); ctx.fill(); }
      const cx = W / 2, cy = H * (shorts ? 0.42 : 0.5), k = back(fx.clamp(tempo / 0.5));
      ctx.select_font_face('Inter', 0, 1);
      const titulo = cena.texto || 'Gostou? Se inscreva!', tam = U.cena.caber(ctx, titulo, shorts ? 76 : 80, W * 0.86);
      ctx.alpha(fx.clamp(tempo * 3)); U.cena.texto(ctx, titulo, cx, cy - (shorts ? 260 : 200), tam, [1, 1, 1]); ctx.alpha(1);
      const clique = tempo > 1.3, bw = shorts ? 560 : 520, bh = shorts ? 140 : 120, press = tempo > 1.15 && tempo < 1.35 ? 0.92 : 1;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(k * press, k * press);
      rrect(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2); ctx.set_source_rgb(...(clique ? [0.25, 0.25, 0.28] : [0.95, 0.12, 0.18])); ctx.fill();
      ctx.set_font_size(shorts ? 56 : 50); const t = clique ? 'INSCRITO ✓' : 'INSCREVA-SE', w = ctx.text_extents(t).x_advance;
      ctx.set_source_rgb(1, 1, 1); ctx.move_to(-w / 2, 18); ctx.show_text(t); ctx.restore();
      const sx = cx + bw / 2 + 90, sy = cy, sk = back(fx.clamp((tempo - 1.5) / 0.4));
      if (sk > 0) { ctx.save(); ctx.translate(sx, sy); ctx.scale(sk, sk); ctx.rotate(sin(tempo * 14) * 0.25 * Math.max(0, 1 - (tempo - 1.5)));
        ctx.move_to(-40, 30); ctx.curve_to(-40, -50, 40, -50, 40, 30); ctx.line_to(50, 40); ctx.line_to(-50, 40); ctx.close_path(); ctx.set_source_rgb(1, 1, 1); ctx.fill();
        ctx.arc(0, 48, 12, 0, 2 * PI); ctx.fill(); ctx.restore(); }
      const mx = clique ? cx + 40 : cx + 260 - fx.ease_in_out(fx.clamp((tempo - 0.5) / 0.6)) * 220, my = cy + 40; // cursor
      ctx.save(); ctx.translate(mx, my); ctx.scale(1.6, 1.6); ctx.move_to(0, 0); ctx.line_to(0, 46); ctx.line_to(12, 34); ctx.line_to(22, 54); ctx.line_to(30, 50); ctx.line_to(20, 30); ctx.line_to(36, 30); ctx.close_path();
      ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(2.5); ctx.stroke(); ctx.restore();
      if (cena.marca) { ctx.set_font_size(shorts ? 44 : 40); U.cena.texto(ctx, cena.marca, cx, cy + (shorts ? 190 : 160), shorts ? 44 : 40, [0.75, 0.72, 1]); }
    },
  };

  // ======================= CÂMERA, PARTÍCULAS E PÓS =======================
  function tremor(ctx, cena, tempo, o) {
    if (o.tremor === false) return;
    const forte = cena.gancho || cena.efeito === 'punch zoom' || cena.layout === 'vs';
    const k = forte ? Math.max(0, 1 - tempo / 0.45) : cena.numero ? Math.max(0, 1 - abs(tempo - 1.5) / 0.25) : 0;
    if (k > 0) ctx.translate(sin(tempo * 90) * 14 * k, cos(tempo * 77) * 10 * k);
  }
  function particulas(ctx, cena, tempo, W, H, o) {
    const tipo = o.particulas === false ? null : cena._particula || (cena.pose === 'comemorando' ? 'confete' : cena._cenario === 'tempestade' ? 'chuva' : cena.numero ? 'faisca' : o.particulas === 'poeira' ? 'poeira' : null);
    if (!tipo) return;
    const r = aleatorio((cena._indice || 0) + 77);
    if (tipo === 'confete') {
      const cores = [[1, 0.8, 0.2], [0.4, 0.7, 1], [1, 0.35, 0.45], [0.4, 0.9, 0.5], [0.7, 0.5, 1]];
      for (let i = 0; i < 70; i++) {
        const x = r.random() * W, v = 180 + r.random() * 260, y = -40 + ((tempo * v + r.random() * H) % (H + 80)), a = tempo * (2 + r.random() * 4) + i;
        ctx.save(); ctx.translate(x + sin(tempo * 2 + i) * 30, y); ctx.rotate(a); ctx.scale(1, abs(cos(a * 1.3)) + 0.2);
        ctx.rectangle(-9, -5, 18, 10); ctx.set_source_rgb(...cores[i % cores.length]); ctx.fill(); ctx.restore();
      }
    } else if (tipo === 'chuva') {
      ctx.set_source_rgba(0.75, 0.85, 1, 0.45); ctx.set_line_width(3);
      for (let i = 0; i < 160; i++) { const x = (r.random() * W * 1.2 - tempo * 300) % (W * 1.2), y = (r.random() * H + tempo * 1600) % H; const xx = x < 0 ? x + W * 1.2 : x; ctx.move_to(xx, y); ctx.line_to(xx - 12, y + 44); }
      ctx.stroke();
    } else if (tipo === 'faisca') {
      const t = tempo - 1.45; if (t < 0 || t > 0.9) return;
      const [cx, cy] = W > H ? [W * (cena.lado === 1 ? 0.68 : 0.32), H * 0.42] : [W / 2, H * 0.27];
      for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * PI + r.random(), d = fx.ease_out(t / 0.9) * (220 + r.random() * 260); ctx.arc(cx + cos(a) * d, cy + sin(a) * d * 0.7, 9 * (1 - t / 0.9) + 1, 0, 2 * PI); ctx.set_source_rgba(1, 0.85, 0.3, 1 - t / 0.9); ctx.fill(); }
    } else if (tipo === 'poeira') {
      for (let i = 0; i < 30; i++) { const x = (r.random() * W + sin(tempo * 0.5 + i) * 60), y = (r.random() * H - tempo * 25 * (0.5 + r.random())) % H; ctx.arc(x, (y + H) % H, 2 + r.random() * 5, 0, 2 * PI); ctx.set_source_rgba(1, 1, 0.9, 0.18 + 0.18 * sin(tempo * 2 + i)); ctx.fill(); }
    }
  }
  let ruidoCanvas = null;
  function pos(ctx, cena, tempo, W, H, o) {
    if (cena.hudNivel && cena.layout !== 'nivel') { // selo do nível atual no canto
      const n = cena.hudNivel, tt = cena.hudTotal || 7, x = W * 0.05, y = H * (H > W ? 0.06 : 0.07), t = 'NÍVEL ' + n;
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(38); const w = ctx.text_extents(t).x_advance;
      U.cenarios.rrect(ctx, x, y, w + 48 + tt * 18, 64, 32); ctx.set_source_rgba(0, 0, 0, 0.62); ctx.fill();
      ctx.set_source_rgb(1, 0.85, 0.3); ctx.move_to(x + 24, y + 45); ctx.show_text(t);
      for (let i = 1; i <= tt; i++) { ctx.arc(x + w + 40 + (i - 1) * 18, y + 32, 5.5, 0, 2 * Math.PI); ctx.set_source_rgba(1, 0.85, 0.3, i <= n ? 1 : 0.25); ctx.fill(); }
    }
    if (o.vinheta !== false) {
      const g = ctx.radial(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, o.vinheta === 'forte' ? 0.55 : 0.28);
      ctx.set_source(g); ctx.paint();
    }
    if (o.grao) {
      if (!ruidoCanvas) { ruidoCanvas = document.createElement('canvas'); ruidoCanvas.width = ruidoCanvas.height = 256; const c = ruidoCanvas.getContext('2d'), d = c.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; } c.putImageData(d, 0, 0); }
      const c = ctx.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const p = c.createPattern(ruidoCanvas, 'repeat'); const ox = Math.floor(tempo * 977) % 256, oy = Math.floor(tempo * 613) % 256;
      c.translate(-ox, -oy); c.fillStyle = p; c.fillRect(0, 0, ctx.canvas.width + 256, ctx.canvas.height + 256); c.restore();
    }
  }

  // ======================= ESTILOS DE LEGENDA =======================
  function janelaPalavras(cena, tempo, porLinha) {
    const tp = cena._palavras, atual = Math.max(0, tp.filter(([, a]) => a <= tempo).length - 1), ini = Math.floor(atual / porLinha) * porLinha;
    return { tp, atual, ini, janela: tp.slice(ini, ini + porLinha) };
  }
  function medirLinha(ctx, janela, tam, lim) {
    ctx.set_font_size(tam); let esp = ctx.text_extents(' ').x_advance, larg = janela.reduce((a, [p]) => a + ctx.text_extents(p).x_advance, 0) + esp * (janela.length - 1);
    if (larg > lim) { tam *= lim / larg; ctx.set_font_size(tam); esp = ctx.text_extents(' ').x_advance; larg = lim; }
    return { tam, esp, larg };
  }
  const legendas = {
    /** Profissional: palavras surgem suaves enquanto são faladas e um destaque desliza de uma para a outra. */
    pro(ctx, tema, cena, tempo, W, H, shorts) {
      const tp = cena._palavras; if (!tp || !tp.length) return;
      const por = shorts ? 4 : 7, atual = Math.max(0, tp.filter(([, a]) => a <= tempo).length - 1), ini = Math.floor(atual / por) * por, jan = tp.slice(ini, ini + por);
      const tam0 = shorts ? 88 : 62, maxW = W * (shorts ? 0.86 : 0.72), cor = tema.destaque || [0.49, 0.42, 0.94];
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam0);
      const pal = jan.map(([p]) => p.toUpperCase()), larg = pal.map(p => ctx.text_extents(p).x_advance), esp = tam0 * 0.32;
      // quebra em até 2 linhas equilibradas
      let linhas = [pal.map((_, i) => i)], total = larg.reduce((a, b) => a + b, 0) + esp * (pal.length - 1);
      if (total > maxW && pal.length > 1) { let acc = 0, corte = 1; for (let i = 0; i < pal.length; i++) { acc += larg[i] + esp; if (acc > total / 2) { corte = Math.max(1, i + (acc - total / 2 < larg[i] / 2 ? 1 : 0)); break; } } linhas = [pal.map((_, i) => i).slice(0, corte), pal.map((_, i) => i).slice(corte)].filter(l => l.length); }
      const lw = linhas.map(l => l.reduce((a, i) => a + larg[i], 0) + esp * (l.length - 1)), k = Math.min(1, maxW / Math.max(...lw)), tam = tam0 * k, lh = tam * 1.28;
      const yBase = H * (U._legY || (shorts ? 0.70 : 0.86)) - (linhas.length - 1) * lh / 2;
      const caixas = []; linhas.forEach((l, li) => { let x = (W - lw[li] * k) / 2; l.forEach(i => { caixas[i] = [x, yBase + li * lh, larg[i] * k]; x += (larg[i] + esp) * k; }); });
      const ai = atual - ini, ta = tp[atual][1], prev = Math.max(0, ai - 1), m = Math.min(1, Math.max(0, (tempo - ta) / 0.14)), e = 1 - Math.pow(1 - m, 3);
      const de = caixas[ai === 0 ? 0 : prev], para = caixas[ai];
      if (para) { // destaque que desliza
        const x = de[0] + (para[0] - de[0]) * e, y = de[1] + (para[1] - de[1]) * e, w = de[2] + (para[2] - de[2]) * e, pad = tam * 0.2;
        U.util.rrect(ctx, x - pad, y - tam * 0.86, w + pad * 2, tam * 1.12, tam * 0.24); ctx.set_source_rgba(...cor, 0.95); ctx.fill();
      }
      const raw = ctx.c, sc = Math.hypot(raw.getTransform().a, raw.getTransform().b);
      raw.save(); raw.shadowColor = 'rgba(0,0,0,0.55)'; raw.shadowBlur = tam * 0.28 * sc; raw.shadowOffsetY = tam * 0.06 * sc;
      ctx.set_font_size(tam);
      pal.forEach((p, i) => { const [x, y] = caixas[i], ti = tp[ini + i][1], ap = Math.min(1, Math.max(0, (tempo - ti + 0.08) / 0.16)), dito = ini + i <= atual;
        const a = dito ? 1 : 0.42, dy = dito ? (1 - ap) * tam * 0.18 : 0;
        ctx.set_source_rgba(1, 1, 1, a); ctx.move_to(x, y + dy); ctx.show_text(p); });
      raw.restore();
    },
    /** Contorno grosso, palavra atual amarela e maior (estilo dos canais grandes). */
    contorno(ctx, tema, cena, tempo, W, H, shorts) {
      const { atual, ini, janela } = janelaPalavras(cena, tempo, shorts ? 3 : 5);
      ctx.select_font_face('Inter', 0, 1); const m = medirLinha(ctx, janela.map(([p]) => [p.toUpperCase()]), shorts ? 84 : 66, W * 0.74);
      // cada palavra reserva espaço para crescer 10% quando estiver ativa, então nada encosta
      const soma = janela.reduce((a, [p]) => a + ctx.text_extents(p.toUpperCase()).x_advance, 0);
      let x = (W - (soma * 1.1 + m.esp * 1.3 * (janela.length - 1))) / 2; const y = H * (shorts ? 0.72 : 0.88);
      janela.forEach(([p, a], j) => {
        p = p.toUpperCase(); const at = ini + j === atual, k = at ? fx.overshoot(Math.min(1, (tempo - a) / 0.15)) : 1, w = ctx.text_extents(p).x_advance;
        ctx.save(); ctx.translate(x + w * 0.55, y); ctx.scale(at ? 1 + 0.09 * k : 1, at ? 1 + 0.09 * k : 1); ctx.rotate(at ? -0.025 : 0);
        ctx.move_to(-w / 2, 0); ctx.text_path(p); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(m.tam * 0.2); ctx.set_line_join(1); ctx.stroke_preserve();
        ctx.set_source_rgb(...(at ? [1, 0.86, 0.1] : [1, 1, 1])); ctx.fill(); ctx.restore();
        x += w * 1.1 + m.esp * 1.3;
      });
    },
    /** Karaokê: a frase inteira aparece e vai se pintando conforme é falada. */
    karaoke(ctx, tema, cena, tempo, W, H, shorts) {
      const { atual, ini, janela } = janelaPalavras(cena, tempo, shorts ? 5 : 8);
      ctx.select_font_face('Inter', 0, 1); const m = medirLinha(ctx, janela, shorts ? 58 : 48, W * 0.88);
      const y = H * (shorts ? 0.76 : 0.9), x0 = (W - m.larg) / 2;
      rrect(ctx, x0 - 28, y - m.tam * 1.05, m.larg + 56, m.tam * 1.55, m.tam * 0.5); ctx.set_source_rgba(0, 0, 0, 0.55); ctx.fill();
      let x = x0;
      janela.forEach(([p, a, b], j) => {
        const w = ctx.text_extents(p).x_advance, f = ini + j < atual ? 1 : ini + j === atual ? fx.clamp((tempo - a) / Math.max(0.05, b - a)) : 0;
        ctx.set_source_rgba(1, 1, 1, 0.45); ctx.move_to(x, y); ctx.show_text(p);
        if (f > 0) { ctx.save(); ctx.rectangle(x, y - m.tam, w * f, m.tam * 1.4); ctx.clip(); ctx.set_source_rgb(...tema.destaque.map(c => Math.min(1, c * 1.15))); ctx.move_to(x, y); ctx.show_text(p); ctx.restore(); }
        x += w + m.esp;
      });
    },
    /** Minimal: branco limpo com sombra, sem caixa. */
    minimal(ctx, tema, cena, tempo, W, H, shorts) {
      const { atual, ini, janela } = janelaPalavras(cena, tempo, shorts ? 5 : 9);
      ctx.select_font_face('Inter', 0, 0); const m = medirLinha(ctx, janela, shorts ? 52 : 42, W * 0.86);
      let x = (W - m.larg) / 2; const y = H * (shorts ? 0.78 : 0.92);
      janela.forEach(([p], j) => { const w = ctx.text_extents(p).x_advance, op = ini + j <= atual ? 1 : 0.35;
        ctx.set_source_rgba(0, 0, 0, 0.5 * op); ctx.move_to(x + 2, y + 3); ctx.show_text(p); ctx.set_source_rgba(1, 1, 1, op); ctx.move_to(x, y); ctx.show_text(p); x += w + m.esp; });
    },
    /** Neon: brilho colorido em volta das letras. */
    neon(ctx, tema, cena, tempo, W, H, shorts) {
      const { atual, ini, janela } = janelaPalavras(cena, tempo, shorts ? 3 : 6);
      ctx.select_font_face('Inter', 0, 1); const m = medirLinha(ctx, janela.map(([p]) => [p.toUpperCase()]), shorts ? 76 : 60, W * 0.88);
      let x = (W - m.larg) / 2; const y = H * (shorts ? 0.74 : 0.89), c = ctx.c;
      janela.forEach(([p], j) => {
        p = p.toUpperCase(); const at = ini + j === atual, w = ctx.text_extents(p).x_advance, cor = at ? [1, 0.3, 0.75] : [0.4, 0.9, 1];
        c.save(); c.shadowColor = U.util.css(...cor); c.shadowBlur = at ? 30 : 16; ctx.set_source_rgb(...clareia(cor, 0.55)); ctx.move_to(x, y); ctx.show_text(p); c.restore();
        x += w + m.esp;
      });
    },
  };

  // ======================= ESTILOS PRONTOS =======================
  const PRESETS = {
    ese: { nome: 'E se? Clássico', estilo: 'cartoon', tema: 'papel', legenda: 'pro', trilha: 'curioso', particulas: true, vinheta: true },
    dark: { nome: 'Dark Mistério', estilo: 'cartoon', tema: 'umbra', legenda: 'pro', trilha: 'misterio', cenario: 'noite', vinheta: 'forte', grao: true },
    doc: { nome: 'Documentário', estilo: 'cartoon', tema: 'papel', legenda: 'pro', trilha: 'documentario', vinheta: true, grao: true },
    lousa: { nome: 'Lousa Explicativa', estilo: 'palito', tema: 'lousa', legenda: 'caixa', trilha: 'curioso', vinheta: false },
    papel: { nome: 'Papel Minimal', estilo: 'palito', tema: 'papel', legenda: 'caixa', trilha: 'lofi', vinheta: false },
    neon: { nome: 'Neon Noturno', estilo: 'cartoon', tema: 'umbra', legenda: 'neon', trilha: 'espacial', cenario: 'noite', vinheta: 'forte' },
    serie: { nome: 'Sobrevivência 100 Dias', estilo: 'cartoon', tema: 'papel', legenda: 'pro', trilha: 'sobrevivencia', serie: true, vinheta: true },
    grana: { nome: 'Dinheiro & Negócios', estilo: 'cartoon', tema: 'papel', legenda: 'pro', trilha: 'dinheiro', cenario: 'cidade', vinheta: true },
    rapido: { nome: 'Curiosidades Rápidas', estilo: 'cartoon', tema: 'papel', legenda: 'pro', trilha: 'aventura', particulas: true, vinheta: true },
    biblia: { nome: 'Histórias Bíblicas', estilo: 'cartoon', tema: 'papel', legenda: 'pro', trilha: 'documentario', cenario: 'cidade_antiga', vinheta: true, grao: true },
    backrooms: { nome: 'Backrooms', estilo: 'cartoon', tema: 'umbra', legenda: 'pro', trilha: 'sombrio', cenario: 'backrooms', vinheta: 'forte', grao: true },
    terror: { nome: 'Terror Leve', estilo: 'cartoon', tema: 'umbra', legenda: 'pro', trilha: 'sombrio', cenario: 'tempestade', vinheta: 'forte', grao: true },
  };
  U.extras = { layouts, tremor, particulas, pos, legendas, PRESETS };
})(window.UMBRA = window.UMBRA || {});
