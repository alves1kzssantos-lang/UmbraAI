/**
 * UMBRA · Motor 3 — ARTE (desenhos em alta qualidade, avatar, banner e capa)
 *
 *  - versões em alta qualidade dos objetos que mais aparecem (dinheiro, moedas, celular, diamante,
 *    troféu, coroa, cofre e gráfico): gradientes, sombra, reflexo, brilho e animação própria;
 *  - avatar do canal (800×800), banner do YouTube (2560×1440, área segura respeitada) e capa (1280×720),
 *    desenhados pelo próprio motor com o cenário, o personagem e a paleta do nicho.
 *
 * Os desenhos antigos continuam disponíveis: Motor Arte → "Cartoon clássico".
 */
(function (U) {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  const { rrect } = U.util;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const back = t => { t = clamp(t); const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const eo = t => 1 - Math.pow(1 - clamp(t), 3);
  const cfg = () => (U.motores && U.motores.cfg && U.motores.cfg.arte) || {};

  // ---------- pincéis ----------
  function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.linear(x0, y0, x1, y1); stops.forEach(([o, c, a]) => a == null ? g.add_color_stop_rgb(o, ...c) : g.add_color_stop_rgba(o, ...c, a)); return g; }
  function rad(ctx, x, y, r, stops, r0 = 0) { const g = ctx.radial(x, y, r0, x, y, r); stops.forEach(([o, c, a]) => a == null ? g.add_color_stop_rgb(o, ...c) : g.add_color_stop_rgba(o, ...c, a)); return g; }
  /** sombra suave no chão */
  function sombra(ctx, x, y, w, h, a = 0.35) { ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w); ctx.set_source(rad(ctx, 0, 0, w, [[0, [0, 0, 0], a], [1, [0, 0, 0], 0]])); ctx.arc(0, 0, w, 0, 2 * PI); ctx.fill(); ctx.restore(); }
  /** brilho em estrela de 4 pontas */
  function estrela(ctx, x, y, r, a = 1, cor = [1, 1, 0.92]) {
    if (r <= 0 || a <= 0) return; ctx.save(); ctx.translate(x, y);
    ctx.set_source(rad(ctx, 0, 0, r * 1.2, [[0, cor, 0.55 * a], [1, cor, 0]])); ctx.arc(0, 0, r * 1.2, 0, 2 * PI); ctx.fill();
    ctx.move_to(0, -r); ctx.curve_to(r * 0.1, -r * 0.1, r * 0.1, -r * 0.1, r, 0); ctx.curve_to(r * 0.1, r * 0.1, r * 0.1, r * 0.1, 0, r);
    ctx.curve_to(-r * 0.1, r * 0.1, -r * 0.1, r * 0.1, -r, 0); ctx.curve_to(-r * 0.1, -r * 0.1, -r * 0.1, -r * 0.1, 0, -r); ctx.close_path();
    ctx.set_source_rgba(...cor, a); ctx.fill(); ctx.restore();
  }
  function cintilar(ctx, pts, tempo, r = 16) { pts.forEach(([x, y], i) => { const k = Math.max(0, sin(tempo * 3.2 + i * 1.9)); estrela(ctx, x, y, r * (0.4 + 0.6 * k), k); }); }
  const OURO = [[0, [1, 0.95, 0.62]], [0.35, [1, 0.8, 0.22]], [0.7, [0.86, 0.56, 0.06]], [1, [0.62, 0.36, 0.02]]];

  // ======================= OBJETOS EM ALTA QUALIDADE =======================
  /** Nota de dinheiro detalhada (200×96 ao redor da origem). */
  function nota(ctx, tempo, cor = 'verde') {
    const P = cor === 'verde' ? [[0.55, 0.85, 0.6], [0.26, 0.6, 0.36], [0.12, 0.38, 0.2]] : [[0.62, 0.8, 0.98], [0.26, 0.5, 0.82], [0.1, 0.25, 0.55]];
    rrect(ctx, -100, -48, 200, 96, 9); ctx.set_source(lin(ctx, -100, -48, 100, 48, [[0, P[0]], [0.55, P[1]], [1, P[2]]])); ctx.fill_preserve();
    ctx.set_source_rgba(...P[2], 1); ctx.set_line_width(2.5); ctx.stroke();
    ctx.save(); rrect(ctx, -100, -48, 200, 96, 9); ctx.clip();
    ctx.set_line_width(1.1); for (let i = 0; i < 9; i++) { ctx.save(); ctx.rotate(i * PI / 9); ctx.scale(1, 0.42); ctx.arc(0, 0, 70, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.16); ctx.stroke(); } // guilhoché
    for (let x = -100; x < 100; x += 7) { ctx.move_to(x, -48); ctx.line_to(x + 30, 48); } ctx.set_source_rgba(1, 1, 1, 0.05); ctx.stroke();
    const sx = ((tempo * 0.45) % 1.6 - 0.3) * 260 - 130; // brilho que passa
    ctx.move_to(sx, -60); ctx.line_to(sx + 34, -60); ctx.line_to(sx - 6, 60); ctx.line_to(sx - 40, 60); ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.22); ctx.fill();
    ctx.restore();
    rrect(ctx, -88, -38, 176, 76, 6); ctx.set_source_rgba(...P[2], 0.75); ctx.set_line_width(2); ctx.stroke();
    ctx.set_source(rad(ctx, -4, -6, 30, [[0, [1, 1, 1], 0.7], [1, P[1], 1]])); ctx.arc(0, 0, 27, 0, 2 * PI); ctx.fill_preserve(); ctx.set_source_rgb(...P[2]); ctx.set_line_width(2); ctx.stroke();
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(32); ctx.set_source_rgb(...P[2]); const w = ctx.text_extents('$').x_advance; ctx.move_to(-w / 2, 12); ctx.show_text('$');
    ctx.set_font_size(18); ctx.set_source_rgba(1, 1, 1, 0.92); ctx.move_to(-84, -18); ctx.show_text('100'); ctx.move_to(52, 32); ctx.show_text('100');
    ctx.set_font_size(9); ctx.set_source_rgba(1, 1, 1, 0.7); ctx.move_to(40, -26); ctx.show_text('UB 2026'); ctx.move_to(-84, 32); ctx.show_text('UMBRA BANK');
  }
  function dinheiro(ctx, tema, t, tempo) {
    sombra(ctx, 0, 132, 150, 26);
    // maço com espessura
    for (let i = 0; i < 9; i++) { const k = back(t * 1.8 - i * 0.06); if (k <= 0) continue;
      ctx.save(); ctx.translate((i % 2) * 4 - 2, 104 - i * 9); ctx.scale(k, k);
      rrect(ctx, -100, -48, 200, 96, 9); ctx.set_source_rgb(0.15 + i * 0.012, 0.42 + i * 0.015, 0.24); ctx.fill();
      ctx.restore(); }
    const kt = back(t * 1.8 - 0.55); if (kt > 0) { ctx.save(); ctx.translate(0, 28); ctx.scale(kt, kt); nota(ctx, tempo);
      // faixa de papel
      ctx.rectangle(-26, -50, 52, 100); ctx.set_source(lin(ctx, -26, 0, 26, 0, [[0, [0.86, 0.68, 0.2]], [0.5, [1, 0.9, 0.45]], [1, [0.8, 0.6, 0.15]]])); ctx.fill();
      ctx.set_source_rgba(0.45, 0.3, 0.02, 0.9); ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(13); ctx.save(); ctx.rotate(-PI / 2); ctx.move_to(-30, 5); ctx.show_text('$10.000'); ctx.restore();
      ctx.restore(); }
    // notas voando em 3D
    for (let i = 0; i < 6; i++) { const c = (tempo * 0.5 + i / 6) % 1, x = -190 + i * 76 + sin(c * 6 + i) * 34, y = 40 - c * 300;
      ctx.save(); ctx.alpha(Math.min(1, (1 - c) * 2.5) * clamp(t * 2 - 0.4)); ctx.translate(x, y); ctx.rotate(sin(tempo * 2 + i) * 0.7); ctx.scale(0.36 * (0.35 + 0.65 * abs(cos(tempo * 2.4 + i))), 0.36); nota(ctx, tempo + i); ctx.restore(); }
    ctx.alpha(1);
    cintilar(ctx, [[110, -40], [-120, -70], [60, -150]], tempo, 18);
  }
  /** Moeda de ouro (raio r), girando conforme "giro" (0..1 = largura). */
  function moeda(ctx, r, giro = 1, tempo = 0) {
    const w = Math.max(0.08, giro);
    ctx.save(); ctx.scale(w, 1);
    ctx.arc(0, 0, r, 0, 2 * PI); ctx.set_source(lin(ctx, -r, -r, r, r, OURO)); ctx.fill();
    ctx.arc(0, 0, r * 0.82, 0, 2 * PI); ctx.set_source(lin(ctx, r, r, -r, -r, OURO)); ctx.fill();
    ctx.arc(0, 0, r * 0.82, 0, 2 * PI); ctx.set_source_rgba(0.55, 0.32, 0, 0.6); ctx.set_line_width(r * 0.04); ctx.stroke();
    for (let i = 0; i < 36; i++) { const a = i * PI / 18; ctx.move_to(cos(a) * r * 0.9, sin(a) * r * 0.9); ctx.line_to(cos(a) * r * 0.97, sin(a) * r * 0.97); } ctx.set_source_rgba(0.6, 0.38, 0, 0.5); ctx.set_line_width(r * 0.025); ctx.stroke();
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(r * 1.05); const tw = ctx.text_extents('$').x_advance;
    ctx.set_source_rgba(0.5, 0.28, 0, 0.55); ctx.move_to(-tw / 2 + r * 0.04, r * 0.4 + r * 0.04); ctx.show_text('$');
    ctx.set_source(lin(ctx, 0, -r * 0.5, 0, r * 0.5, [[0, [1, 0.97, 0.75]], [1, [0.95, 0.7, 0.15]]])); ctx.move_to(-tw / 2, r * 0.4); ctx.show_text('$');
    ctx.move_to(-r * 0.7, -r * 0.2); ctx.curve_to(-r * 0.5, -r * 0.75, r * 0.1, -r * 0.85, r * 0.35, -r * 0.7); ctx.set_source_rgba(1, 1, 1, 0.45); ctx.set_line_width(r * 0.07); ctx.set_line_cap(1); ctx.stroke();
    ctx.restore();
    if (w < 0.4) { ctx.rectangle(-r * 0.06, -r, r * 0.12, r * 2); ctx.set_source_rgb(0.78, 0.5, 0.05); ctx.fill(); }
  }
  function moedas(ctx, tema, t, tempo) {
    sombra(ctx, 0, 140, 170, 26);
    const pilhas = [[-95, 6], [0, 9], [95, 5]];
    pilhas.forEach(([x, n], p) => { for (let i = 0; i < n; i++) { const k = back(t * 2 - p * 0.15 - i * 0.04); if (k <= 0) continue;
      ctx.save(); ctx.translate(x, 128 - i * 15); ctx.scale(k, k);
      ctx.save(); ctx.scale(1, 0.3); ctx.rectangle(-48, 0, 96, 46); ctx.restore();
      ctx.set_source(lin(ctx, -48, 0, 48, 0, [[0, [0.72, 0.45, 0.04]], [0.4, [1, 0.85, 0.35]], [1, [0.6, 0.36, 0.02]]])); ctx.fill();
      ctx.save(); ctx.scale(1, 0.3); ctx.arc(0, 0, 48, 0, 2 * PI); ctx.restore(); ctx.set_source(lin(ctx, -48, -14, 48, 14, OURO)); ctx.fill();
      ctx.restore(); } });
    const kt = clamp(t * 2 - 0.6); if (kt > 0) { ctx.save(); ctx.translate(0, -70 - sin(tempo * 2.2) * 12); ctx.scale(back(kt), back(kt)); moeda(ctx, 70, abs(cos(tempo * 2.6)), tempo); ctx.restore(); }
    cintilar(ctx, [[-120, -40], [130, -10], [40, -170]], tempo, 16);
  }
  function celular(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.rotate(-0.08 + sin(tempo * 1.3) * 0.025); ctx.scale(k, k);
    sombra(ctx, 14, 196, 120, 18, 0.3);
    rrect(ctx, -98, -190, 196, 380, 40); ctx.set_source(lin(ctx, -98, -190, 98, 190, [[0, [0.78, 0.78, 0.82]], [0.5, [0.42, 0.42, 0.47]], [1, [0.72, 0.72, 0.76]]])); ctx.fill(); // moldura de titânio
    rrect(ctx, 98, -110, 5, 54, 2); ctx.set_source_rgb(0.5, 0.5, 0.55); ctx.fill(); rrect(ctx, -103, -120, 5, 34, 2); ctx.fill(); rrect(ctx, -103, -76, 5, 34, 2); ctx.fill();
    rrect(ctx, -92, -184, 184, 368, 35); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.fill();
    ctx.save(); rrect(ctx, -84, -176, 168, 352, 29); ctx.clip();
    ctx.set_source(lin(ctx, -84, -176, 84, 176, [[0, [0.2, 0.12, 0.55]], [0.55, [0.5, 0.2, 0.72]], [1, [0.95, 0.4, 0.5]]])); ctx.rectangle(-84, -176, 168, 352); ctx.fill();
    [[-50, -80, 90, [0.4, 0.75, 1]], [60, 60, 110, [1, 0.6, 0.3]]].forEach(([x, y, r, c], i) => { ctx.set_source(rad(ctx, x + sin(tempo * 0.8 + i) * 20, y, r, [[0, c, 0.55], [1, c, 0]])); ctx.rectangle(-84, -176, 168, 352); ctx.fill(); });
    ctx.select_font_face('Inter', 0, 1); ctx.set_source_rgb(1, 1, 1); ctx.set_font_size(13); ctx.move_to(-62, -152); ctx.show_text('9:41');
    rrect(ctx, 50, -162, 20, 10, 3); ctx.set_source_rgba(1, 1, 1, 0.9); ctx.set_line_width(1.5); ctx.stroke(); rrect(ctx, 52, -160, 14, 6, 2); ctx.fill();
    ctx.set_font_size(15); ctx.set_source_rgba(1, 1, 1, 0.85); let w = ctx.text_extents('terça-feira, 8').x_advance; ctx.move_to(-w / 2, -108); ctx.show_text('terça-feira, 8');
    ctx.set_font_size(64); w = ctx.text_extents('9:41').x_advance; ctx.set_source_rgb(1, 1, 1); ctx.move_to(-w / 2, -48); ctx.show_text('9:41');
    const msgs = [['UMBRA', 'Vídeo publicado ✓'], ['YouTube', '+1.248 views hoje'], ['Mensagens', 'Você viu isso??']];
    msgs.forEach(([a, b], i) => { const kk = back(clamp((tempo - 0.5 - i * 0.45) * 3)); if (kk <= 0) return;
      ctx.save(); ctx.translate(0, 0 + i * 58); ctx.scale(kk, kk);
      rrect(ctx, -76, -24, 152, 50, 13); ctx.set_source_rgba(1, 1, 1, 0.78); ctx.fill();
      rrect(ctx, -68, -14, 28, 28, 7); ctx.set_source_rgb(...[[0.45, 0.35, 0.95], [1, 0.15, 0.15], [0.2, 0.8, 0.35]][i]); ctx.fill();
      ctx.set_source_rgb(0.08, 0.08, 0.1); ctx.set_font_size(11); ctx.move_to(-32, -3); ctx.show_text(a);
      ctx.set_source_rgb(0.3, 0.3, 0.34); ctx.set_font_size(9.5); ctx.move_to(-32, 12); ctx.show_text(b); ctx.restore(); });
    rrect(ctx, -40, 160, 80, 5, 2.5); ctx.set_source_rgba(1, 1, 1, 0.8); ctx.fill();
    ctx.move_to(-84, -40); ctx.line_to(-10, -176); ctx.line_to(30, -176); ctx.line_to(-84, 30); ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.08); ctx.fill(); // reflexo no vidro
    ctx.restore();
    rrect(ctx, -30, -172, 60, 18, 9); ctx.set_source_rgb(0, 0, 0); ctx.fill(); // ilha
    ctx.arc(16, -163, 4, 0, 2 * PI); ctx.set_source_rgb(0.1, 0.12, 0.2); ctx.fill();
    ctx.restore();
  }
  function diamante(ctx, tema, t, tempo) {
    const k = back(t * 1.5); ctx.save(); ctx.translate(0, sin(tempo * 1.8) * 10); ctx.scale(k, k);
    ctx.set_source(rad(ctx, 0, 0, 230, [[0, [0.5, 0.85, 1], 0.45], [1, [0.3, 0.6, 1], 0]])); ctx.arc(0, 0, 230, 0, 2 * PI); ctx.fill();
    const topo = -70, meio = -20, base = 150, L = 150, l = 90;
    const faces = [
      [[-L, meio], [-l, topo], [-40, meio], [0.55, 0.85, 1]], [[-l, topo], [0, topo], [-40, meio], [0.82, 0.96, 1]], [[0, topo], [40, meio], [-40, meio], [0.65, 0.9, 1]],
      [[0, topo], [l, topo], [40, meio], [0.85, 0.97, 1]], [[l, topo], [L, meio], [40, meio], [0.45, 0.75, 0.98]],
      [[-L, meio], [-40, meio], [0, base], [0.3, 0.6, 0.95]], [[-40, meio], [40, meio], [0, base], [0.55, 0.85, 1]], [[40, meio], [L, meio], [0, base], [0.22, 0.48, 0.88]]];
    faces.forEach(([a, b, c, cor], i) => { ctx.move_to(...a); ctx.line_to(...b); ctx.line_to(...c); ctx.close_path();
      const s = 0.85 + 0.15 * sin(tempo * 2 + i); ctx.set_source(lin(ctx, a[0], a[1], c[0], c[1], [[0, cor.map(v => Math.min(1, v * s + 0.08))], [1, cor.map(v => v * s * 0.8)]])); ctx.fill_preserve();
      ctx.set_source_rgba(1, 1, 1, 0.55); ctx.set_line_width(2); ctx.set_line_join(1); ctx.stroke(); });
    ctx.restore();
    cintilar(ctx, [[-70, -70], [80, -40], [10, 60], [-110, 20]], tempo, 22);
  }
  function trofeu(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.scale(k, k); sombra(ctx, 0, 168, 120, 20);
    ctx.set_source(rad(ctx, 0, -40, 240, [[0, [1, 0.85, 0.4], 0.35], [1, [1, 0.8, 0.3], 0]])); ctx.arc(0, -40, 240, 0, 2 * PI); ctx.fill();
    for (const l of [-1, 1]) { ctx.save(); ctx.scale(l, 1); ctx.move_to(70, -120); ctx.curve_to(150, -120, 150, -10, 60, 10); ctx.set_line_width(18); ctx.set_source(lin(ctx, 60, -120, 150, 10, OURO)); ctx.stroke(); ctx.restore(); }
    ctx.move_to(-90, -140); ctx.line_to(90, -140); ctx.curve_to(90, -10, 40, 40, 0, 46); ctx.curve_to(-40, 40, -90, -10, -90, -140); ctx.close_path();
    ctx.set_source(lin(ctx, -90, 0, 90, 0, [[0, [0.7, 0.45, 0.04]], [0.3, [1, 0.9, 0.5]], [0.55, [1, 0.78, 0.2]], [1, [0.62, 0.38, 0.02]]])); ctx.fill();
    ctx.save(); ctx.scale(1, 0.18); ctx.arc(0, -140 / 0.18, 90, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.55, 0.32, 0.02); ctx.fill();
    rrect(ctx, -16, 44, 32, 50, 4); ctx.set_source(lin(ctx, -16, 0, 16, 0, OURO)); ctx.fill();
    rrect(ctx, -70, 94, 140, 26, 6); ctx.set_source(lin(ctx, -70, 0, 70, 0, OURO)); ctx.fill();
    rrect(ctx, -90, 120, 180, 44, 8); ctx.set_source(lin(ctx, 0, 120, 0, 164, [[0, [0.22, 0.16, 0.14]], [1, [0.08, 0.06, 0.05]]])); ctx.fill();
    rrect(ctx, -46, 131, 92, 22, 4); ctx.set_source(lin(ctx, -46, 0, 46, 0, OURO)); ctx.fill();
    estrela(ctx, 0, -60, 34, 1, [1, 1, 0.95]);
    ctx.save(); ctx.move_to(-90, -140); ctx.line_to(90, -140); ctx.curve_to(90, -10, 40, 40, 0, 46); ctx.curve_to(-40, 40, -90, -10, -90, -140); ctx.clip();
    const sx = ((tempo * 0.5) % 1.5 - 0.25) * 300 - 150; ctx.move_to(sx, -160); ctx.line_to(sx + 40, -160); ctx.line_to(sx - 20, 60); ctx.line_to(sx - 60, 60); ctx.close_path(); ctx.set_source_rgba(1, 1, 1, 0.35); ctx.fill(); ctx.restore();
    ctx.restore(); cintilar(ctx, [[-120, -150], [130, -100], [110, 60]], tempo, 18);
  }
  function coroa(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.translate(0, sin(tempo * 1.6) * 8); ctx.rotate(-0.05); ctx.scale(k, k); sombra(ctx, 0, 120, 140, 20);
    ctx.move_to(-130, 70); ctx.line_to(-145, -70); ctx.line_to(-70, -10); ctx.line_to(0, -110); ctx.line_to(70, -10); ctx.line_to(145, -70); ctx.line_to(130, 70); ctx.close_path();
    ctx.set_source(lin(ctx, -140, -100, 140, 70, OURO)); ctx.fill_preserve(); ctx.set_source_rgba(0.5, 0.3, 0, 0.8); ctx.set_line_width(3); ctx.set_line_join(1); ctx.stroke();
    rrect(ctx, -136, 40, 272, 50, 12); ctx.set_source(lin(ctx, 0, 40, 0, 90, [[0, [1, 0.9, 0.5]], [0.5, [0.95, 0.68, 0.12]], [1, [0.65, 0.4, 0.02]]])); ctx.fill();
    [[-145, -70], [0, -110], [145, -70]].forEach(([x, y]) => { ctx.arc(x, y, 14, 0, 2 * PI); ctx.set_source(rad(ctx, x - 4, y - 4, 16, [[0, [1, 1, 1]], [1, [1, 0.8, 0.3]]])); ctx.fill(); });
    [[-80, 65, [0.9, 0.1, 0.2]], [0, 65, [0.15, 0.4, 0.95]], [80, 65, [0.1, 0.75, 0.4]]].forEach(([x, y, c]) => { ctx.arc(x, y, 16, 0, 2 * PI); ctx.set_source(rad(ctx, x - 5, y - 6, 18, [[0, [1, 1, 1]], [0.35, c], [1, c.map(v => v * 0.45)]])); ctx.fill(); });
    ctx.arc(0, -20, 20, 0, 2 * PI); ctx.set_source(rad(ctx, -6, -26, 22, [[0, [1, 1, 1]], [0.35, [0.9, 0.1, 0.2]], [1, [0.4, 0, 0.05]]])); ctx.fill();
    ctx.restore(); cintilar(ctx, [[-150, -90], [10, -140], [150, -40]], tempo, 18);
  }
  function cofre(ctx, tema, t, tempo) {
    const k = back(t * 1.4); ctx.save(); ctx.scale(k, k); sombra(ctx, 0, 170, 150, 20);
    const abre = eo(clamp((tempo - 1.4) / 0.8));
    rrect(ctx, -140, -150, 280, 300, 22); ctx.set_source(lin(ctx, -140, -150, 140, 150, [[0, [0.5, 0.53, 0.6]], [0.5, [0.3, 0.32, 0.38]], [1, [0.18, 0.19, 0.24]]])); ctx.fill();
    rrect(ctx, -118, -128, 236, 256, 14); ctx.set_source(rad(ctx, 0, 0, 200, [[0, [1, 0.85, 0.35]], [1, [0.6, 0.35, 0.02]]])); ctx.fill(); // interior dourado
    if (abre > 0) for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-60 + i * 30, 80 - (i % 2) * 20); ctx.scale(0.5, 0.5); nota(ctx, tempo); ctx.restore(); }
    ctx.save(); ctx.translate(-118, 0); ctx.scale(1 - abre * 0.85, 1); ctx.translate(118, 0); // porta
    rrect(ctx, -118, -128, 236, 256, 14); ctx.set_source(lin(ctx, -118, -128, 118, 128, [[0, [0.62, 0.65, 0.72]], [0.5, [0.42, 0.45, 0.52]], [1, [0.28, 0.3, 0.36]]])); ctx.fill_preserve();
    ctx.set_source_rgba(0, 0, 0, 0.4); ctx.set_line_width(3); ctx.stroke();
    [[-100, -110], [100, -110], [-100, 110], [100, 110]].forEach(([x, y]) => { ctx.arc(x, y, 7, 0, 2 * PI); ctx.set_source(rad(ctx, x - 2, y - 2, 8, [[0, [0.9, 0.9, 0.95]], [1, [0.35, 0.37, 0.42]]])); ctx.fill(); });
    ctx.save(); ctx.translate(0, -10); ctx.rotate(tempo * 2.2 * (1 - abre) + abre * 3);
    ctx.arc(0, 0, 62, 0, 2 * PI); ctx.set_source(lin(ctx, -62, -62, 62, 62, [[0, [0.9, 0.92, 0.96]], [1, [0.35, 0.37, 0.42]]])); ctx.fill();
    for (let i = 0; i < 40; i++) { const a = i * PI / 20, r1 = i % 5 ? 52 : 44; ctx.move_to(cos(a) * r1, sin(a) * r1); ctx.line_to(cos(a) * 58, sin(a) * 58); } ctx.set_source_rgba(0.1, 0.1, 0.14, 0.8); ctx.set_line_width(2); ctx.stroke();
    ctx.arc(0, 0, 24, 0, 2 * PI); ctx.set_source_rgb(0.2, 0.21, 0.26); ctx.fill(); rrect(ctx, -6, -40, 12, 22, 4); ctx.set_source_rgb(0.95, 0.3, 0.3); ctx.fill();
    ctx.restore();
    rrect(ctx, 70, -40, 16, 80, 8); ctx.set_source(lin(ctx, 70, 0, 86, 0, [[0, [0.85, 0.87, 0.92]], [1, [0.35, 0.37, 0.42]]])); ctx.fill();
    ctx.restore(); ctx.restore();
    if (abre > 0.5) cintilar(ctx, [[-60, -60], [40, 40], [70, -90]], tempo, 20);
  }
  function grafico(ctx, tema, t, tempo) {
    const k = back(t * 1.3); ctx.save(); ctx.scale(k, k);
    rrect(ctx, -190, -150, 380, 300, 26); ctx.set_source_rgba(0.06, 0.07, 0.12, 0.88); ctx.fill_preserve(); ctx.set_source_rgba(1, 1, 1, 0.14); ctx.set_line_width(2); ctx.stroke();
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(18); ctx.set_source_rgba(1, 1, 1, 0.6); ctx.move_to(-160, -112); ctx.show_text('Crescimento');
    const p = eo(clamp((tempo - 0.3) / 1.6)), pct = Math.round(248 * p);
    ctx.set_font_size(40); ctx.set_source_rgb(0.3, 1, 0.55); ctx.move_to(-160, -66); ctx.show_text('+' + pct + '%');
    for (let i = 0; i < 4; i++) { ctx.move_to(-160, -20 + i * 40); ctx.line_to(160, -20 + i * 40); } ctx.set_source_rgba(1, 1, 1, 0.07); ctx.set_line_width(1.5); ctx.stroke();
    const pts = [[-160, 110], [-110, 90], [-60, 98], [-10, 50], [40, 62], [90, 10], [160, -40]], n = 1 + p * (pts.length - 1), m = Math.floor(n), f = n - m;
    const vis = pts.slice(0, m + 1); if (m < pts.length - 1) vis.push([pts[m][0] + (pts[m + 1][0] - pts[m][0]) * f, pts[m][1] + (pts[m + 1][1] - pts[m][1]) * f]);
    ctx.move_to(vis[0][0], 130); vis.forEach(q => ctx.line_to(...q)); ctx.line_to(vis[vis.length - 1][0], 130); ctx.close_path();
    ctx.set_source(lin(ctx, 0, -40, 0, 130, [[0, [0.3, 1, 0.55], 0.45], [1, [0.3, 1, 0.55], 0]])); ctx.fill();
    ctx.move_to(...vis[0]); vis.forEach(q => ctx.line_to(...q)); ctx.set_source_rgb(0.4, 1, 0.6); ctx.set_line_width(5); ctx.set_line_join(1); ctx.set_line_cap(1); ctx.stroke();
    const u = vis[vis.length - 1], pul = 1 + 0.4 * abs(sin(tempo * 4));
    ctx.arc(u[0], u[1], 16 * pul, 0, 2 * PI); ctx.set_source_rgba(0.4, 1, 0.6, 0.25); ctx.fill(); ctx.arc(u[0], u[1], 8, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill();
    ctx.restore();
  }

  const HQ = { dinheiro, moedas, celular, diamante, trofeu, coroa, cofre, grafico };
  const NOMES_HQ = { dinheiro: 'Dinheiro', moedas: 'Moedas', celular: 'Celular', diamante: 'Diamante', trofeu: 'Troféu', coroa: 'Coroa', cofre: 'Cofre', grafico: 'Gráfico' };
  const CLASSICO = {};
  /** Liga os desenhos HQ no catálogo de objetos, com volta ao clássico pela configuração. */
  function instalar() {
    const CAT = U.objetos.CATALOGO;
    Object.keys(HQ).forEach(nome => { if (CAT[nome] && !CLASSICO[nome]) CLASSICO[nome] = CAT[nome];
      CAT[nome] = function (ctx, tema, t, tempo) { return (cfg().hq === false && CLASSICO[nome] ? CLASSICO[nome] : HQ[nome])(ctx, tema, t, tempo); }; });
  }

  // ======================= AVATAR, BANNER E CAPA =======================
  const NICHOS = {
    misterio: { nome: 'Mistério', cen: 'noite', obj: 'cadeado', pose: 'pensando', cor: [0.55, 0.42, 1], cor2: [0.95, 0.25, 0.35], fundo: [0.03, 0.03, 0.08], slogan: 'Casos que ninguém explica', traje: 'vilao' },
    dinheiro: { nome: 'Dinheiro', cen: 'cidade', obj: 'dinheiro', pose: 'comemorando', cor: [0.3, 0.9, 0.5], cor2: [1, 0.8, 0.2], fundo: [0.02, 0.07, 0.04], slogan: 'Histórias de quem ficou rico', traje: 'heroi' },
    sobrevivencia: { nome: 'Sobrevivência', cen: 'montanha', obj: 'fogueira', pose: 'apontando', cor: [1, 0.6, 0.2], cor2: [0.4, 0.85, 0.5], fundo: [0.06, 0.05, 0.03], slogan: '100 dias tentando sobreviver', traje: 'aventureira' },
    historia: { nome: 'História', cen: 'castelo', obj: 'coroa', pose: 'falando', cor: [0.95, 0.75, 0.35], cor2: [0.75, 0.25, 0.2], fundo: [0.07, 0.05, 0.03], slogan: 'O passado como você nunca viu', traje: 'sabio' },
    ciencia: { nome: 'Ciência', cen: 'espaco', obj: 'foguete', pose: 'surpreso', cor: [0.35, 0.85, 1], cor2: [0.75, 0.45, 1], fundo: [0.02, 0.04, 0.09], slogan: 'Ciência explicada em minutos', traje: 'cientista' },
    curiosidades: { nome: 'Curiosidades', cen: 'praia', obj: 'lampada', pose: 'surpreso', cor: [1, 0.82, 0.2], cor2: [0.6, 0.4, 1], fundo: [0.06, 0.05, 0.02], slogan: 'Coisas que você não sabia', traje: 'amigo' },
    terror: { nome: 'Terror', cen: 'tempestade', obj: 'exclamacao', pose: 'surpreso', cor: [0.95, 0.15, 0.2], cor2: [0.6, 0.6, 0.7], fundo: [0.05, 0.01, 0.02], slogan: 'Não assista sozinho', traje: 'vilao' },
    ese: { nome: 'E se?', cen: 'cidade', obj: 'interrogacao', pose: 'pensando', cor: [0.3, 0.6, 1], cor2: [1, 0.85, 0.2], fundo: [0.02, 0.04, 0.1], slogan: 'E se fosse com você?', traje: 'heroi' },
  };

  function telaDe(canvas, W, H, esc = 1) { canvas.width = Math.round(W * esc); canvas.height = Math.round(H * esc); const ctx = new U.Tela(canvas, esc); ctx.reiniciar(); return ctx; }
  const TEMA = () => U.cena.TEMAS.papel;
  /** Desenha o cenário do nicho cobrindo W×H (cenários são pensados em 1920×1080 ou 1080×1920). */
  function cenario(ctx, nome, W, H, tempo = 2.2, semente = 3) {
    const f = U.cenarios.CATALOGO[nome] || U.cenarios.CATALOGO.cidade;
    return f(ctx, W, H, tempo, U.util.aleatorio(semente));
  }
  function personagem(ctx, x, chao, s, pose, traje, emocao, tempo = 1.3, comSombra = true) {
    const P = U.boneco.pose_animada(pose, tempo), T = U.personagem.ELENCO[traje] || U.personagem.ELENCO.heroi;
    const y = chao - (U.personagem.COXA + U.personagem.CANELA) * s * 0.97;
    if (comSombra) sombra(ctx, x, chao + 6 * s, 70 * s, 12 * s, 0.3);
    U.personagem.desenhar(ctx, x, y, s, P, T, emocao || U.boneco.EMOCAO_POR_POSE[pose] || 'feliz', 1, 0);
  }
  function textoContorno(ctx, txt, x, y, tam, cor, contorno = [0, 0, 0], larg = 0.16, centro = true) {
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance, x0 = centro ? x - w / 2 : x;
    ctx.move_to(x0 + tam * 0.05, y + tam * 0.07); ctx.text_path(txt); ctx.set_source_rgba(0, 0, 0, 0.45); ctx.fill();
    ctx.move_to(x0, y); ctx.text_path(txt); ctx.set_source_rgb(...contorno); ctx.set_line_width(tam * larg); ctx.set_line_join(1); ctx.stroke_preserve();
    if (Array.isArray(cor[0])) ctx.set_source(lin(ctx, 0, y - tam * 0.8, 0, y, [[0, cor[0]], [1, cor[1]]])); else ctx.set_source_rgb(...cor); ctx.fill();
    return w;
  }
  function caberTexto(ctx, txt, tam, max) { ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance; return w > max ? tam * max / w : tam; }
  function escurecer(ctx, W, H, cor, a0, a1, vertical = true) { ctx.set_source(vertical ? lin(ctx, 0, 0, 0, H, [[0, cor, a0], [1, cor, a1]]) : lin(ctx, 0, 0, W, 0, [[0, cor, a0], [1, cor, a1]])); ctx.paint(); }
  function vinheta(ctx, W, H, a = 0.6) { ctx.set_source(rad(ctx, W / 2, H / 2, Math.hypot(W, H) * 0.6, [[0.45, [0, 0, 0], 0], [1, [0, 0, 0], a]])); ctx.paint(); }

  // ---------- peças comuns ----------
  const cor255 = c => c.map(v => Math.min(1, v));
  function raios(ctx, cx, cy, n, r, cor, a = 0.12, giro = 0) { for (let i = 0; i < n; i++) { const a0 = giro + i * 2 * PI / n, a1 = a0 + PI / n * 0.55; ctx.move_to(cx, cy); ctx.line_to(cx + cos(a0) * r, cy + sin(a0) * r); ctx.line_to(cx + cos(a1) * r, cy + sin(a1) * r); ctx.close_path(); } ctx.set_source(rad(ctx, cx, cy, r, [[0, cor, a], [1, cor, 0]])); ctx.fill(); }
  function poeira(ctx, W, H, cor, n = 60, semente = 1) { const r = U.util.aleatorio(semente); for (let i = 0; i < n; i++) { const x = r.random() * W, y = r.random() * H, t = 1 + r.random() * 3; ctx.arc(x, y, t, 0, 2 * PI); ctx.set_source_rgba(...cor, 0.15 + r.random() * 0.45); ctx.fill(); } }
  /** contorno de luz atrás do personagem (destaca do fundo, estilo thumbnail profissional) */
  function auraPersonagem(ctx, x, chao, s, pose, traje, emocao, cor) {
    // silhueta do personagem numa camada transparente, pintada na cor da luz e desfocada em 3 passadas
    // feito numa camada 4× menor: o desfoque fica leve até no celular
    const R = 0.25, CW = ctx.c.canvas.width, CH = ctx.c.canvas.height, off = document.createElement('canvas');
    off.width = Math.max(8, Math.round(CW * R)); off.height = Math.max(8, Math.round(CH * R)); off.getContext('2d', { alpha: true });
    const o = new U.Tela(off, 1); o.reiniciar(); const m = ctx.c.getTransform(); o.c.setTransform(m.a * R, m.b * R, m.c * R, m.d * R, m.e * R, m.f * R);
    personagem(o, x, chao, s, pose, traje, emocao, 1.3, false); o.c.setTransform(1, 0, 0, 1, 0, 0); o.c.globalCompositeOperation = 'source-in'; o.c.fillStyle = U.util.css(...cor); o.c.fillRect(0, 0, off.width, off.height);
    const k = Math.hypot(m.a, m.b) * R;
    for (const [d, a] of [[18, 0.4], [8, 0.6], [2.5, 1]]) { ctx.c.save(); ctx.c.setTransform(1, 0, 0, 1, 0, 0); ctx.c.filter = `blur(${Math.max(0.5, d * k)}px)`; ctx.c.globalAlpha = a; ctx.c.drawImage(off, 0, 0, CW, CH); ctx.c.restore(); }
    ctx.c.filter = 'none';
    personagem(ctx, x, chao, s, pose, traje, emocao);
  }
  function objetoEm(ctx, nome, x, y, k, tempo = 2.4) { const f = U.objetos.CATALOGO[nome]; if (!f) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.set_line_width(6); ctx.set_line_join(1); ctx.set_line_cap(1); f(ctx, TEMA(), 1, tempo); ctx.restore(); }
  function seta(ctx, x0, y0, x1, y1, cor = [1, 0.15, 0.15], larg = 22) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(a);
    ctx.move_to(0, -larg / 2); ctx.curve_to(L * 0.4, -larg * 0.8, L * 0.6, -larg / 2, L - larg * 2, -larg / 2); ctx.line_to(L - larg * 2, -larg * 1.6); ctx.line_to(L, 0); ctx.line_to(L - larg * 2, larg * 1.6); ctx.line_to(L - larg * 2, larg / 2); ctx.curve_to(L * 0.6, larg / 2, L * 0.4, larg * 0.8, 0, larg / 2); ctx.close_path();
    ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(larg * 0.45); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore();
  }
  function circulo(ctx, x, y, r, cor = [1, 0.12, 0.12]) { ctx.arc(x, y, r, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(r * 0.16); ctx.stroke(); ctx.arc(x, y, r, 0, 2 * PI); ctx.set_source_rgb(...cor); ctx.set_line_width(r * 0.1); ctx.stroke(); }
  function textoNeon(ctx, txt, x, y, tam, cor, centro = true) {
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance, x0 = centro ? x - w / 2 : x;
    for (const [lw, a] of [[tam * 0.28, 0.12], [tam * 0.16, 0.25], [tam * 0.08, 0.6]]) { ctx.move_to(x0, y); ctx.text_path(txt); ctx.set_source_rgba(...cor, a); ctx.set_line_width(lw); ctx.set_line_join(1); ctx.stroke(); }
    ctx.move_to(x0, y); ctx.text_path(txt); ctx.set_source_rgb(...cor.map(v => Math.min(1, v * 0.4 + 0.65))); ctx.fill(); return w;
  }
  function caixaTexto(ctx, txt, x, y, tam, fundo, tinta = [0.05, 0.05, 0.06], rot = -0.03, centro = false) {
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance, x0 = centro ? x - w / 2 : x;
    ctx.save(); ctx.translate(x0 + w / 2, y - tam * 0.35); ctx.rotate(rot); rrect(ctx, -w / 2 - tam * 0.25, -tam * 0.62, w + tam * 0.5, tam * 1.18, tam * 0.16);
    ctx.set_source_rgba(0, 0, 0, 0.5); ctx.save(); ctx.translate(tam * 0.06, tam * 0.08); ctx.fill(); ctx.restore();
    rrect(ctx, -w / 2 - tam * 0.25, -tam * 0.62, w + tam * 0.5, tam * 1.18, tam * 0.16); ctx.set_source_rgb(...fundo); ctx.fill();
    ctx.set_source_rgb(...tinta); ctx.move_to(-w / 2, tam * 0.35); ctx.show_text(txt); ctx.restore(); return w;
  }
  function fundoCenario(ctx, nome, W, H, base, sem, borrar = 0) {
    if (borrar) ctx.c.filter = `blur(${borrar * Math.hypot(ctx.c.getTransform().a, ctx.c.getTransform().b)}px)`;
    ctx.save(); const k = Math.max(W / base[0], H / base[1]); ctx.translate((W - base[0] * k) / 2, (H - base[1] * k) / 2); ctx.scale(k, k); cenario(ctx, nome, base[0], base[1], 2.2 + sem * 0.7, 5 + sem); ctx.restore();
    ctx.c.filter = 'none';
  }

  const ESTILOS_AVATAR = ['Personagem', 'Objeto', 'Monograma', 'Emblema', 'Neon', 'Dupla'];
  /** Avatar 800×800 (o YouTube corta em círculo). 6 estilos. */
  function avatar(canvas, { nome = 'Canal', nicho = 'misterio', variacao = 0, escala = 1 } = {}) {
    const N = NICHOS[nicho] || NICHOS.misterio, W = 800, H = 800, ctx = telaDe(canvas, W, H, escala), v = ((variacao % 6) + 6) % 6;
    const ini = (nome.trim()[0] || 'U').toUpperCase();
    if (v === 4) { ctx.set_source_rgb(...N.fundo.map(x => x * 0.6)); ctx.paint();
      for (let i = -8; i <= 8; i++) { ctx.move_to(W / 2 + i * 60, H * 0.62); ctx.line_to(W / 2 + i * 220, H); } for (let j = 0; j < 6; j++) { const y = H * 0.62 + (j * j) * 12; ctx.move_to(0, y); ctx.line_to(W, y); }
      ctx.set_source_rgba(...N.cor, 0.35); ctx.set_line_width(2); ctx.stroke(); }
    else { fundoCenario(ctx, N.cen, W, H, [1080, 1920], variacao, v === 0 || v === 5 ? 6 : 0); escurecer(ctx, W, H, N.fundo, 0.3, 0.9); }
    ctx.set_source(rad(ctx, W / 2, H * 0.46, 400, [[0, N.cor, 0.6], [1, N.cor, 0]])); ctx.paint();
    raios(ctx, W / 2, H * 0.45, 18, 560, cor255(N.cor.map(x => x + 0.2)), v === 4 ? 0.05 : 0.14, variacao * 0.3);
    if (v === 0) { ctx.save(); ctx.translate(W / 2, 0); ctx.scale(2.15, 2.15); ctx.translate(-W / 2, 0); auraPersonagem(ctx, W / 2, 505, 1.25, N.pose, N.traje, null, cor255(N.cor.map(x => x + 0.25))); ctx.restore(); }
    else if (v === 1) objetoEm(ctx, N.obj, W / 2, H / 2 + 10, 1.4);
    else if (v === 2) { ctx.arc(W / 2, H / 2, 250, 0, 2 * PI); ctx.set_source_rgba(...N.fundo, 0.65); ctx.fill_preserve(); ctx.set_source(lin(ctx, 200, 200, 600, 600, [[0, N.cor], [1, N.cor2]])); ctx.set_line_width(16); ctx.stroke();
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(330); const w = ctx.text_extents(ini).x_advance; ctx.move_to(W / 2 - w / 2, H / 2 + 118); ctx.text_path(ini); ctx.set_source(lin(ctx, 0, 250, 0, 520, [[0, [1, 1, 1]], [1, N.cor]])); ctx.fill(); }
    else if (v === 3) { // escudo
      const esc = () => { ctx.move_to(W / 2, 140); ctx.curve_to(W / 2 + 120, 190, W / 2 + 220, 180, W / 2 + 250, 170); ctx.curve_to(W / 2 + 260, 420, W / 2 + 180, 580, W / 2, 680); ctx.curve_to(W / 2 - 180, 580, W / 2 - 260, 420, W / 2 - 250, 170); ctx.curve_to(W / 2 - 220, 180, W / 2 - 120, 190, W / 2, 140); ctx.close_path(); };
      esc(); ctx.set_source(lin(ctx, 0, 140, 0, 680, [[0, N.cor.map(x => x * 0.55)], [1, N.fundo]])); ctx.fill(); esc(); ctx.set_source(lin(ctx, 150, 140, 650, 680, OURO)); ctx.set_line_width(22); ctx.stroke();
      objetoEm(ctx, N.obj, W / 2, 370, 0.85);
      rrect(ctx, W / 2 - 150, 520, 300, 74, 37); ctx.set_source(lin(ctx, 0, 520, 0, 594, OURO)); ctx.fill(); ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(42); const t = nome.toUpperCase().slice(0, 20), tw = ctx.text_extents(t).x_advance, k = Math.min(1, 260 / tw);
      ctx.save(); ctx.translate(W / 2, 572); ctx.scale(k, k); ctx.set_source_rgb(0.25, 0.14, 0); ctx.move_to(-tw / 2, 0); ctx.show_text(t); ctx.restore(); }
    else if (v === 4) { ctx.arc(W / 2, H / 2 - 20, 270, 0, 2 * PI); for (const [lw, a] of [[40, 0.1], [22, 0.25], [8, 0.9]]) { ctx.arc(W / 2, H / 2 - 20, 270, 0, 2 * PI); ctx.set_source_rgba(...N.cor, a); ctx.set_line_width(lw); ctx.stroke(); }
      textoNeon(ctx, ini, W / 2, H / 2 + 100, 330, cor255(N.cor.map(x => x + 0.15))); }
    else { ctx.save(); ctx.translate(W * 0.38, 0); ctx.scale(1.7, 1.7); ctx.translate(-W * 0.38, 0); auraPersonagem(ctx, W * 0.38, 560, 1.25, N.pose, N.traje, null, cor255(N.cor.map(x => x + 0.25))); ctx.restore(); objetoEm(ctx, N.obj, W * 0.7, H * 0.38, 0.8); }
    poeira(ctx, W, H, [1, 1, 1], 40, variacao + 2);
    vinheta(ctx, W, H, 0.5);
    ctx.arc(W / 2, H / 2, 392, 0, 2 * PI); ctx.set_source(lin(ctx, 0, 0, W, H, [[0, N.cor], [1, N.cor2]])); ctx.set_line_width(14); ctx.stroke();
    return canvas;
  }

  const ESTILOS_BANNER = ['Central', 'Lateral', 'Cinema', 'Neon', 'Coleção', 'Minimal'];
  /** Banner 2560×1440 com a área segura (1546×423 no centro). 6 estilos. */
  function banner(canvas, { nome = 'Meu Canal', nicho = 'misterio', slogan = null, frequencia = 'NOVOS VÍDEOS TODA SEMANA', variacao = 0, escala = 1 } = {}) {
    const N = NICHOS[nicho] || NICHOS.misterio, W = 2560, H = 1440, ctx = telaDe(canvas, W, H, escala), v = ((variacao % 6) + 6) % 6;
    const sx = (W - 1546) / 2, sy = (H - 423) / 2, sw = 1546, sh = 423, cy = sy + sh / 2, NOME = nome.toUpperCase(), sl = slogan || N.slogan;
    const claro = cor255(N.cor.map(x => x + 0.2));
    // fundo
    if (v === 3) { ctx.set_source(lin(ctx, 0, 0, 0, H, [[0, [0.02, 0.01, 0.05]], [0.55, N.fundo.map(x => x * 2)], [1, [0.01, 0.01, 0.02]]])); ctx.paint();
      ctx.set_source(rad(ctx, W / 2, cy - 60, 420, [[0, N.cor2, 0.9], [0.6, N.cor2, 0.25], [1, N.cor2, 0]])); ctx.paint();
      for (let i = -24; i <= 24; i++) { ctx.move_to(W / 2 + i * 40, cy + 120); ctx.line_to(W / 2 + i * 260, H); } for (let j = 0; j < 9; j++) { const y = cy + 120 + j * j * 6; ctx.move_to(0, y); ctx.line_to(W, y); }
      ctx.set_source_rgba(...N.cor, 0.5); ctx.set_line_width(2.5); ctx.stroke(); }
    else if (v === 5) { ctx.set_source(lin(ctx, 0, 0, W, H, [[0, N.fundo], [1, N.fundo.map(x => x * 2.2)]])); ctx.paint(); poeira(ctx, W, H, N.cor, 160, 4); }
    else { fundoCenario(ctx, N.cen, W, H, [1920, 1080], variacao, v === 2 ? 3 : 0);
      if (v === 1) escurecer(ctx, W, H, N.fundo, 0.95, 0.2, false); else escurecer(ctx, W, H, N.fundo, 0.5, 0.8); }
    if (v !== 3 && v !== 5) { ctx.set_source(rad(ctx, W / 2, cy, 950, [[0, N.cor, 0.38], [1, N.cor, 0]])); ctx.paint(); raios(ctx, W / 2, cy, 28, 1500, claro, 0.09, variacao); }
    if (v === 2) { ctx.rectangle(0, 0, W, sy - 20); ctx.rectangle(0, sy + sh + 20, W, H); ctx.set_source_rgba(0, 0, 0, 0.82); ctx.fill(); }
    vinheta(ctx, W, H, 0.65);
    // conteúdo
    let cx = W / 2, centro = true, larg = sw - 680;
    if (v === 0) { auraPersonagem(ctx, sx + 140, sy + sh + 30, 1.75, N.pose, N.traje, null, claro); objetoEm(ctx, N.obj, sx + sw - 120, cy, 0.62); }
    if (v === 1) { auraPersonagem(ctx, sx + sw - 150, sy + sh + 30, 1.8, N.pose, N.traje, null, claro); objetoEm(ctx, N.obj, sx + sw - 430, cy, 0.6); cx = sx + 30; centro = false; larg = sw - 760; }
    if (v === 2) { personagem(ctx, sx - 60, sy + sh + 30, 1.6, N.pose, N.traje, null); personagem(ctx, sx + sw + 60, sy + sh + 30, 1.6, 'apontando', 'amigo', null); larg = sw - 200; }
    if (v === 4) { const objs = Object.keys(HQ); [[-0.47, -0.1, 0.42], [-0.38, 0.32, 0.36], [0.47, -0.15, 0.45], [0.38, 0.3, 0.38], [-0.62, 0.12, 0.3], [0.62, 0.1, 0.32]].forEach(([dx, dy, k], i) => objetoEm(ctx, i === 0 ? N.obj : objs[(i * 3 + variacao) % objs.length], W / 2 + dx * sw, cy + dy * sh * 1.6, k)); larg = sw - 520; }
    if (v === 5) larg = sw - 300;
    const nomeTam = caberTexto(ctx, NOME, v === 5 ? 150 : 175, larg), yN = cy + nomeTam * 0.2;
    if (v === 3) textoNeon(ctx, NOME, cx, yN, nomeTam, claro);
    else if (v === 5) { ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(nomeTam); const w = ctx.text_extents(NOME).x_advance; ctx.set_source_rgb(1, 1, 1); ctx.move_to(cx - w / 2, yN); ctx.show_text(NOME);
      rrect(ctx, cx - 60, yN + 34, 120, 8, 4); ctx.set_source(lin(ctx, cx - 60, 0, cx + 60, 0, [[0, N.cor], [1, N.cor2]])); ctx.fill(); }
    else textoContorno(ctx, NOME, cx, yN, nomeTam, [[1, 1, 1], claro], [0.02, 0.02, 0.03], 0.12, centro);
    const slTam = caberTexto(ctx, sl, 60, larg); ctx.select_font_face('Inter', 0, v === 5 ? 0 : 1); ctx.set_font_size(slTam); const ws = ctx.text_extents(sl).x_advance;
    ctx.set_source_rgba(1, 1, 1, 0.9); ctx.move_to(centro ? cx - ws / 2 : cx, yN + slTam * (v === 5 ? 2.1 : 1.5)); ctx.show_text(sl);
    if (v !== 5) { ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(28); const fw = ctx.text_extents(frequencia).x_advance, fx0 = centro ? cx - fw / 2 - 30 : cx, fy = yN + slTam * 1.5 + 40;
      rrect(ctx, fx0, fy, fw + 60, 54, 27); ctx.set_source(lin(ctx, fx0, 0, fx0 + fw + 60, 0, [[0, N.cor], [1, N.cor2]])); ctx.fill();
      ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.move_to(fx0 + 30, fy + 37); ctx.show_text(frequencia); }
    return canvas;
  }

  // ---------- texto de thumb profissional ----------
  const PARADAS_T = /^(A|O|AS|OS|DE|DA|DO|DAS|DOS|E|EM|NO|NA|NOS|NAS|UM|UMA|QUE|COM|PARA|POR|SE|É|SEU|SUA|COMO|ESSE|ESSA|ISSO|ELE|ELA|FOI|TEM|SER|NÃO|AO|À|JÁ|SÓ|MAIS|QUANDO|CADA|NÍVEL|VIDA|BRASIL)$/;
  const GANCHOS = {
    terror: ['NÃO ENTRE', 'ELE VOLTOU', 'NUNCA FAÇA ISSO', 'FOI REAL'], misterio: ['NINGUÉM EXPLICA', 'SUMIU', 'A VERDADE', 'CASO REAL'],
    dinheiro: ['PERDEU TUDO', 'FICOU RICO', 'R$ 0 → R$ 1 MI', 'O SEGREDO'], sobrevivencia: ['DIA 100', 'SOBREVIVI?', 'SEM VOLTA'],
    historia: ['A QUEDA', 'O FIM', 'NINGUÉM CONTA'], ciencia: ['IMPOSSÍVEL?', 'ISSO EXISTE', 'MUDOU TUDO'], curiosidades: ['VOCÊ SABIA?', 'NÃO É O QUE PARECE'], ese: ['E SE...?', 'O QUE ACONTECE?'] };
  /** Transforma o título em texto de thumb com gancho: 2 a 4 palavras fortes + palavra de impacto destacada. */
  function gancho(titulo, nicho = 'ese', semente = 0) {
    let T = String(titulo || '').toUpperCase().replace(/[“”"#|]/g, ' ').replace(/\s+/g, ' ').trim();
    const pergunta = /\?\s*$/.test(T) || /^E SE /.test(T);
    T = T.replace(/[!.?]+$/g, '').trim();
    if (T.includes(':')) { const [a2, b2] = T.split(':'); T = (a2.split(' ').length >= 2 ? a2 : b2).trim(); }
    const fim = l => { const w = l.split(' '); while (w.length > 1 && PARADAS_T.test(w[w.length - 1])) w.pop(); return w.join(' '); };
    const ini = l => { const w = l.split(' '); while (w.length > 2 && /^(O|A|OS|AS|UM|UMA)$/.test(w[0]) && w.length > 4) w.shift(); return w.join(' '); };
    const num = T.match(/R\$\s?[\d.,]+(\s?(MILHÕES|MILHÃO|MIL|MI|BI|BILHÕES|BILHÃO))?|\b\d{1,3}(\.\d{3})*\s?(DIAS|ANOS|HORAS|MILHÕES|MIL|VEZES|NÍVEIS|SEGUNDOS|MINUTOS)\b/);
    if (/^E SE /.test(T)) { const r = fim(T.slice(5).split(' ').slice(0, 4).join(' ')); return { l1: 'E SE', l2: r + '?' }; }
    if (num) { const resto = fim(ini(T.replace(num[0], ' ').replace(/\s+/g, ' ').trim()).split(' ').slice(0, 4).join(' ')); return { l1: resto || (GANCHOS[nicho] || GANCHOS.ese)[0], l2: num[0].replace(/\s+/g, ' '), num: num[0].replace(/\s+/g, ' ') }; }
    const w = ini(T).split(' ').slice(0, 7); const txt = fim(w.join(' ')).split(' ');
    if (txt.length <= 2) { const g = GANCHOS[nicho] || GANCHOS.ese; return txt.join(' ') ? { l1: txt.join(' '), l2: '' } : { l1: g[semente % g.length], l2: g[(semente + 1) % g.length] }; }
    let k = 1, melhor = 1e9; for (let i = 1; i < txt.length; i++) { const a = txt.slice(0, i).join(' ').length, b = txt.slice(i).join(' ').length, d = Math.abs(a - b) + (a > b ? 2 : 0); if (d < melhor) { melhor = d; k = i; } }
    return { l1: txt.slice(0, k).join(' '), l2: txt.slice(k).join(' ') + (pergunta ? '?' : '') };
  }
  /** Letreiro 3D: extrusão, contorno grosso, gradiente e brilho. */
  function letreiro(ctx, txt, x, y, tam, { fam = 'Anton', cor = [[1, 1, 1], [0.86, 0.88, 0.92]], extrusao = 0.06, contorno = [0.02, 0.02, 0.03], centro = false, maxW = 9999, inclina = 0 } = {}) {
    ctx.select_font_face(fam, 0, 1); ctx.set_font_size(tam); let w = ctx.text_extents(txt).x_advance;
    if (w > maxW) { tam *= maxW / w; ctx.set_font_size(tam); w = maxW; }
    const x0 = centro ? x - w / 2 : x, raw = ctx.c, sc = Math.hypot(raw.getTransform().a, raw.getTransform().b);
    ctx.save(); ctx.translate(x0, y); ctx.rotate(inclina);
    raw.save(); raw.shadowColor = 'rgba(0,0,0,0.6)'; raw.shadowBlur = tam * 0.35 * sc; raw.shadowOffsetY = tam * 0.1 * sc;
    const n = Math.max(3, Math.round(tam * extrusao / 2));
    for (let i = n; i >= 1; i--) { ctx.move_to(i * 2 * 0.55, i * 2); ctx.text_path(txt); ctx.set_source_rgb(...contorno); ctx.set_line_width(tam * 0.13); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.fill(); if (i === n) raw.shadowColor = 'transparent'; }
    raw.restore();
    ctx.move_to(0, 0); ctx.text_path(txt); ctx.set_source_rgb(...contorno); ctx.set_line_width(tam * 0.13); ctx.set_line_join(1); ctx.stroke_preserve();
    const g = ctx.linear(0, -tam * 0.85, 0, 0); g.add_color_stop_rgb(0, ...cor[0]); g.add_color_stop_rgb(1, ...cor[1]); ctx.set_source(g); ctx.fill();
    ctx.move_to(0, 0); ctx.text_path(txt); ctx.save(); ctx.clip(); ctx.rectangle(0, -tam * 0.86, w, tam * 0.22); ctx.set_source_rgba(1, 1, 1, 0.22); ctx.fill(); ctx.restore();
    ctx.restore(); return { w, tam };
  }
  /** Palavra de impacto dentro de uma faixa inclinada (amarela, vermelha ou da cor do nicho). */
  function faixa(ctx, txt, x, y, tam, fundo, tinta, { centro = false, maxW = 9999, inclina = -0.04 } = {}) {
    ctx.select_font_face('Anton', 0, 1); ctx.set_font_size(tam); let w = ctx.text_extents(txt).x_advance; if (w > maxW) { tam *= maxW / w; ctx.set_font_size(tam); w = maxW; }
    const x0 = centro ? x - w / 2 : x, pad = tam * 0.22;
    ctx.save(); ctx.translate(x0 + w / 2, y - tam * 0.38); ctx.rotate(inclina);
    U.util.rrect(ctx, -w / 2 - pad + tam * 0.06, -tam * 0.66 + tam * 0.08, w + pad * 2, tam * 1.2, tam * 0.1); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.fill();
    U.util.rrect(ctx, -w / 2 - pad, -tam * 0.66, w + pad * 2, tam * 1.2, tam * 0.1); const g = ctx.linear(0, -tam * 0.66, 0, tam * 0.54); g.add_color_stop_rgb(0, ...fundo.map(v => Math.min(1, v + 0.12))); g.add_color_stop_rgb(1, ...fundo.map(v => v * 0.82)); ctx.set_source(g); ctx.fill();
    ctx.set_source_rgb(...tinta); ctx.move_to(-w / 2, tam * 0.38); ctx.show_text(txt); ctx.restore(); return { w, tam };
  }
  /** Gradação de cor de thumb: mais contraste e saturação, luz no assunto. */
  function gradacao(ctx, W, H, cor, fx = 0.7, fy = 0.45) {
    ctx.c.save(); ctx.c.globalCompositeOperation = 'overlay'; ctx.set_source(lin(ctx, 0, 0, W, H, [[0, cor, 0.35], [1, [0, 0, 0], 0.5]])); ctx.paint(); ctx.c.restore();
    ctx.c.save(); ctx.c.globalCompositeOperation = 'screen'; ctx.set_source(rad(ctx, W * fx, H * fy, W * 0.45, [[0, cor, 0.45], [1, cor, 0]])); ctx.paint(); ctx.c.restore();
  }

  const ESTILOS_CAPA = ['Impacto', 'Espelhada', 'Seta e círculo', 'Versus', 'Faixa', 'Número gigante', 'Antes × Depois', 'Energia'];
  /** Capa (thumbnail) 1280×720 no padrão dos canais grandes. 6 estilos. */
  function capa(canvas, { titulo = 'E se você…', nicho = 'misterio', variacao = 0, cenario: cen = null, objeto = null, escala = 1, personagem: pers = null, texto = null } = {}) {
    const N = NICHOS[nicho] || NICHOS.misterio, W = 1280, H = 720, ctx = telaDe(canvas, W, H, escala), v = ((variacao % 8) + 8) % 8;
    const claro = cor255(N.cor.map(x => x + 0.25)), ob = objeto || N.obj, AMAR = [1, 0.84, 0.05], VERM = [0.93, 0.12, 0.15];
    const G = texto ? (() => { const p = String(texto).toUpperCase().split(/\s+/); const k = Math.max(1, Math.ceil(p.length / 2)); return { l1: p.slice(0, k).join(' '), l2: p.slice(k).join(' ') }; })() : gancho(titulo, nicho, variacao);
    const P = pers || N.traje;
    const P0 = pers || N.traje;
    const linhasVel = (cx, cy, n, cor, a) => { for (let i = 0; i < n; i++) { const ang = i * 2 * PI / n + (i % 3) * 0.05, r0 = 230 + (i % 5) * 30; ctx.move_to(cx + cos(ang) * r0, cy + sin(ang) * r0); ctx.line_to(cx + cos(ang - 0.012) * 1600, cy + sin(ang - 0.012) * 1600); ctx.line_to(cx + cos(ang + 0.012) * 1600, cy + sin(ang + 0.012) * 1600); ctx.close_path(); } ctx.set_source_rgba(...cor, a); ctx.fill(); };
    const energia = (cx, cy, cor) => { for (const [r0, a] of [[260, 0.25], [200, 0.4], [150, 0.55]]) { ctx.arc(cx, cy, r0, 0, 2 * PI); ctx.set_source(rad(ctx, cx, cy, r0, [[0, cor, a], [1, cor, 0]])); ctx.fill(); }
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.32); ctx.arc(0, 0, 150 + i * 40, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.55 - i * 0.15); ctx.set_line_width(6 - i * 1.5); ctx.stroke(); } };
    if (v === 6) { // ANTES × DEPOIS (dividida)
      for (const lado of [0, 1]) { ctx.save(); ctx.rectangle(lado * W / 2, 0, W / 2, H); ctx.clip();
        fundoCenario(ctx, lado ? (cen || N.cen) : 'casa', W, H, [1920, 1080], variacao + lado, 2);
        if (!lado) { ctx.c.save(); ctx.c.globalCompositeOperation = 'saturation'; ctx.set_source_rgba(0.5, 0.5, 0.5, 0.75); ctx.paint(); ctx.c.restore(); escurecer(ctx, W, H, [0, 0, 0], 0.3, 0.55); }
        else { gradacao(ctx, W, H, claro, 0.75, 0.5); linhasVel(W * 0.75, H * 0.55, 50, [1, 1, 1], 0.26); energia(W * 0.75, H * 0.62, claro); }
        ctx.restore(); }
      auraPersonagem(ctx, W * 0.25, H * 1.16, 1.5, 'triste', P0, 'triste', [1, 1, 1]);
      auraPersonagem(ctx, W * 0.75, H * 1.16, 1.5, 'bracos_cruzados', P0, 'feliz', claro);
      ctx.rectangle(W / 2 - 6, 0, 12, H); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.fill();
      letreiro(ctx, G.l1 || 'ANTES', W * 0.25, 150, 128, { centro: true, maxW: W * 0.46, cor: [[1, 1, 1], [0.86, 0.88, 0.92]] });
      letreiro(ctx, G.l2 || 'DEPOIS', W * 0.75, 150, 128, { centro: true, maxW: W * 0.46, cor: [[1, 0.97, 0.55], AMAR] });
      vinheta(ctx, W, H, 0.3); return canvas;
    }
    if (v === 7) { // ENERGIA: linhas de velocidade + aura + texto gigante no topo
      fundoCenario(ctx, cen || N.cen, W, H, [1920, 1080], variacao, 3);
      gradacao(ctx, W, H, claro, 0.5, 0.62); linhasVel(W / 2, H * 0.62, 70, [1, 1, 1], 0.3);
      energia(W / 2, H * 0.68, claro); objetoEm(ctx, ob, W * 0.78, H * 0.55, 0.55);
      auraPersonagem(ctx, W / 2, H * 1.18, 1.75, 'apontando', P0, 'feliz', claro);
      letreiro(ctx, (G.l1 + ' ' + G.l2).trim(), W / 2, 150, 150, { centro: true, maxW: W * 0.92, cor: [[1, 1, 1], [0.88, 0.9, 0.95]] });
      vinheta(ctx, W, H, 0.32); return canvas;
    }
    if (v === 3) { // VERSUS
      ctx.save(); ctx.move_to(0, 0); ctx.line_to(W * 0.56, 0); ctx.line_to(W * 0.44, H); ctx.line_to(0, H); ctx.close_path(); ctx.clip();
      fundoCenario(ctx, cen || N.cen, W, H, [1920, 1080], variacao, 3); ctx.set_source_rgba(0.1, 0.3, 0.9, 0.45); ctx.paint(); ctx.restore();
      ctx.save(); ctx.move_to(W * 0.56, 0); ctx.line_to(W, 0); ctx.line_to(W, H); ctx.line_to(W * 0.44, H); ctx.close_path(); ctx.clip();
      fundoCenario(ctx, 'noite', W, H, [1920, 1080], variacao + 1, 3); ctx.set_source_rgba(0.9, 0.1, 0.12, 0.45); ctx.paint(); ctx.restore();
      ctx.move_to(W * 0.56, 0); ctx.line_to(W * 0.44, H); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(16); ctx.stroke();
      auraPersonagem(ctx, W * 0.2, H * 1.1, 1.65, 'apontando', P, 'feliz', [1, 1, 1]);
      auraPersonagem(ctx, W * 0.81, H * 1.1, 1.65, 'surpreso', 'vilao', 'surpreso', [1, 1, 1]);
      ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.rotate(-0.08); ctx.arc(0, 0, 100, 0, 2 * PI); ctx.set_source(rad(ctx, -20, -30, 110, [[0, [1, 0.95, 0.4]], [1, [0.95, 0.35, 0.05]]])); ctx.fill_preserve(); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.set_line_width(12); ctx.stroke(); ctx.restore();
      letreiro(ctx, 'VS', W / 2, H * 0.55 + 42, 120, { centro: true, cor: [[1, 1, 1], [1, 0.9, 0.7]] });
      letreiro(ctx, (G.l1 + ' ' + G.l2).trim(), W / 2, 128, 112, { centro: true, maxW: W * 0.9, cor: [[1, 1, 0.75], AMAR] });
      vinheta(ctx, W, H, 0.4); return canvas;
    }
    fundoCenario(ctx, cen || N.cen, W, H, [1920, 1080], variacao, 2.5);
    const esq = v !== 1, px = esq ? W * 0.75 : W * 0.25;
    escurecer(ctx, W, H, N.fundo, esq ? 0.92 : 0.15, esq ? 0.15 : 0.92, false);
    gradacao(ctx, W, H, N.cor, px / W, 0.5);
    raios(ctx, px, H * 0.42, 18, 1000, claro, 0.16, variacao);
    // assunto
    if (v === 2) { objetoEm(ctx, ob, W * 0.52, H * 0.5, 0.9); auraPersonagem(ctx, W * 0.86, H * 1.12, 1.6, 'surpreso', P, 'surpreso', [1, 1, 1]); circulo(ctx, W * 0.52, H * 0.5, 150, VERM); seta(ctx, W * 0.24, H * 0.86, W * 0.4, H * 0.62, VERM, 26); }
    else { auraPersonagem(ctx, px, H * 1.1, 1.75, v === 5 ? 'comemorando' : 'surpreso', P, v === 5 ? 'feliz' : 'surpreso', claro); objetoEm(ctx, ob, px + (esq ? -1 : 1) * 250, H * 0.27, 0.58); }
    // texto
    const tx = v === 2 ? 46 : esq ? 52 : W * 0.5, maxW = v === 2 ? W * 0.38 : W * 0.48;
    if (v === 5) { const n = G.num || ('#' + (1 + variacao));
      letreiro(ctx, n, tx, 320, 250, { maxW, cor: [[1, 1, 0.7], AMAR], inclina: -0.05 });
      letreiro(ctx, G.num ? G.l1 : (G.l1 + ' ' + G.l2), tx + 6, 470, 110, { maxW, cor: [[1, 1, 1], [0.85, 0.87, 0.92]] });
    } else if (v === 4) { letreiro(ctx, G.l1, tx, 300, 150, { maxW, cor: [[1, 1, 1], [0.86, 0.88, 0.92]] }); if (G.l2) faixa(ctx, G.l2, tx, 480, 132, AMAR, [0.03, 0.03, 0.04], { maxW }); }
    else { letreiro(ctx, G.l1, tx, v === 2 ? 220 : 290, v === 2 ? 140 : 150, { maxW, cor: [[1, 1, 1], [0.86, 0.88, 0.92]] });
      if (G.l2) letreiro(ctx, G.l2, tx, v === 2 ? 380 : 460, v === 2 ? 150 : 164, { maxW, cor: [[1, 0.97, 0.55], AMAR], inclina: -0.03 }); }
    vinheta(ctx, W, H, 0.38);
    return canvas;
  }

  /** Converte um canvas em PNG (Blob). */
  const png = canvas => new Promise(r => canvas.toBlob(r, 'image/png'));

  instalar();
  try { document.fonts.load('700 100px Anton'); document.fonts.load('700 100px "Archivo Black"'); } catch (e) {}
  U.arte = { gancho, letreiro, faixa, HQ, NOMES_HQ, NICHOS, ESTILOS_AVATAR, ESTILOS_BANNER, ESTILOS_CAPA, instalar, avatar, banner, capa, png, nota, moeda, estrela };
})(window.UMBRA = window.UMBRA || {});
