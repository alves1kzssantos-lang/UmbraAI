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

  function telaDe(canvas, W, H) { canvas.width = W; canvas.height = H; const ctx = new U.Tela(canvas, 1); ctx.reiniciar(); return ctx; }
  const TEMA = () => U.cena.TEMAS.papel;
  /** Desenha o cenário do nicho cobrindo W×H (cenários são pensados em 1920×1080 ou 1080×1920). */
  function cenario(ctx, nome, W, H, tempo = 2.2, semente = 3) {
    const f = U.cenarios.CATALOGO[nome] || U.cenarios.CATALOGO.cidade;
    return f(ctx, W, H, tempo, U.util.aleatorio(semente));
  }
  function personagem(ctx, x, chao, s, pose, traje, emocao, tempo = 1.3) {
    const P = U.boneco.pose_animada(pose, tempo), T = U.personagem.ELENCO[traje] || U.personagem.ELENCO.heroi;
    const y = chao - (U.personagem.COXA + U.personagem.CANELA) * s * 0.97;
    sombra(ctx, x, chao + 6 * s, 70 * s, 12 * s, 0.3);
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

  /** Avatar 800×800 (o YouTube corta em círculo). variacao: 0 personagem, 1 objeto, 2 monograma. */
  function avatar(canvas, { nome = 'Canal', nicho = 'misterio', variacao = 0 } = {}) {
    const N = NICHOS[nicho] || NICHOS.misterio, W = 800, H = 800, ctx = telaDe(canvas, W, H), v = ((variacao % 3) + 3) % 3;
    ctx.save(); ctx.scale(800 / 1080, 800 / 1080); ctx.translate(0, -560); cenario(ctx, N.cen, 1080, 1920, 2.2, 5 + variacao); ctx.restore();
    escurecer(ctx, W, H, N.fundo, 0.35, 0.85);
    ctx.set_source(rad(ctx, W / 2, H * 0.46, 380, [[0, N.cor, 0.55], [1, N.cor, 0]])); ctx.paint();
    if (v === 0) {
      ctx.save(); ctx.translate(W / 2, 0); ctx.scale(2.2, 2.2); ctx.translate(-W / 2, 0); personagem(ctx, W / 2, 500, 1.25, N.pose, N.traje, null); ctx.restore();
      escurecer(ctx, W, H, N.fundo, 0, 0.0);
    } else if (v === 1) {
      ctx.save(); ctx.translate(W / 2, H / 2 + 10); ctx.scale(1.35, 1.35); U.objetos.CATALOGO[N.obj] ? U.objetos.CATALOGO[N.obj](ctx, TEMA(), 1, 2.4) : null; ctx.restore();
    } else {
      const ini = (nome.trim()[0] || 'U').toUpperCase();
      ctx.arc(W / 2, H / 2, 250, 0, 2 * PI); ctx.set_source_rgba(...N.fundo, 0.55); ctx.fill_preserve(); ctx.set_source(lin(ctx, 200, 200, 600, 600, [[0, N.cor], [1, N.cor2]])); ctx.set_line_width(16); ctx.stroke();
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(330); const w = ctx.text_extents(ini).x_advance;
      ctx.move_to(W / 2 - w / 2, H / 2 + 118); ctx.text_path(ini); ctx.set_source(lin(ctx, 0, 250, 0, 520, [[0, [1, 1, 1]], [1, N.cor]])); ctx.fill();
    }
    vinheta(ctx, W, H, 0.55);
    ctx.arc(W / 2, H / 2, 392, 0, 2 * PI); ctx.set_source(lin(ctx, 0, 0, W, H, [[0, N.cor], [1, N.cor2]])); ctx.set_line_width(14); ctx.stroke(); // anel
    return canvas;
  }

  /** Banner 2560×1440 com a área segura (1546×423 no centro) para nome e slogan. */
  function banner(canvas, { nome = 'Meu Canal', nicho = 'misterio', slogan = null, frequencia = 'NOVOS VÍDEOS TODA SEMANA', variacao = 0 } = {}) {
    const N = NICHOS[nicho] || NICHOS.misterio, W = 2560, H = 1440, ctx = telaDe(canvas, W, H), v = ((variacao % 3) + 3) % 3;
    ctx.save(); ctx.scale(W / 1920, W / 1920); ctx.translate(0, -(1080 * W / 1920 - H) / (W / 1920) * 0.5); cenario(ctx, N.cen, 1920, 1080, 2.2 + variacao, 7 + variacao); ctx.restore();
    if (v === 1) escurecer(ctx, W, H, N.fundo, 0.92, 0.25, false); else escurecer(ctx, W, H, N.fundo, 0.55, 0.75);
    ctx.set_source(rad(ctx, W / 2, H / 2, 900, [[0, N.cor, 0.35], [1, N.cor, 0]])); ctx.paint();
    vinheta(ctx, W, H, 0.7);
    const sx = (W - 1546) / 2, sy = (H - 423) / 2, sw = 1546, sh = 423;
    // personagem e objeto nas laterais da área segura
    if (v !== 2) personagem(ctx, v === 1 ? sx + sw - 140 : sx + 150, sy + sh + 30, 1.75, N.pose, N.traje, null);
    if (U.objetos.CATALOGO[N.obj]) { ctx.save(); ctx.translate(v === 1 ? sx + sw - 430 : sx + sw - 120, sy + sh / 2); ctx.scale(0.62, 0.62); U.objetos.CATALOGO[N.obj](ctx, TEMA(), 1, 2.4); ctx.restore(); }
    const cx = v === 1 ? sx + 40 : W / 2, centro = v !== 1, larg = v === 2 ? sw - 340 : v === 1 ? sw - 720 : sw - 640;
    const nomeTam = caberTexto(ctx, nome.toUpperCase(), 170, larg);
    textoContorno(ctx, nome.toUpperCase(), cx, sy + sh * 0.56, nomeTam, [[1, 1, 1], N.cor], [0.02, 0.02, 0.03], 0.12, centro);
    const sl = (slogan || N.slogan), slTam = caberTexto(ctx, sl, 64, larg);
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(slTam); const ws = ctx.text_extents(sl).x_advance;
    ctx.set_source_rgba(1, 1, 1, 0.92); ctx.move_to(centro ? cx - ws / 2 : cx, sy + sh * 0.56 + slTam * 1.45); ctx.show_text(sl);
    ctx.set_font_size(30); const fw = ctx.text_extents(frequencia).x_advance, fx0 = centro ? cx - fw / 2 - 30 : cx, fy = sy + sh * 0.56 + slTam * 1.45 + 46;
    rrect(ctx, fx0, fy, fw + 60, 56, 28); ctx.set_source(lin(ctx, fx0, 0, fx0 + fw + 60, 0, [[0, N.cor], [1, N.cor2]])); ctx.fill();
    ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.move_to(fx0 + 30, fy + 39); ctx.show_text(frequencia);
    return canvas;
  }

  /** Capa (thumbnail) 1280×720 no estilo dos canais grandes: texto curto gigante + personagem + objeto. */
  function capa(canvas, { titulo = 'E SE VOCÊ…', nicho = 'misterio', variacao = 0, cenario: cen = null, objeto = null } = {}) {
    const N = NICHOS[nicho] || NICHOS.misterio, W = 1280, H = 720, ctx = telaDe(canvas, W, H), v = ((variacao % 3) + 3) % 3;
    ctx.save(); ctx.scale(W / 1920, H / 1080); cenario(ctx, cen || N.cen, 1920, 1080, 2.4 + variacao, 11 + variacao); ctx.restore();
    escurecer(ctx, W, H, N.fundo, v === 1 ? 0.15 : 0.75, v === 1 ? 0.75 : 0.1, v === 1);
    const lado = v === 2 ? -1 : 1; // personagem à direita (ou esquerda)
    const px = lado > 0 ? W * 0.74 : W * 0.26;
    ctx.set_source(rad(ctx, px, H * 0.5, 420, [[0, N.cor, 0.5], [1, N.cor, 0]])); ctx.paint();
    personagem(ctx, px, H * 1.08, 1.62, N.pose === 'pensando' ? 'surpreso' : N.pose, N.traje, 'surpreso');
    const ob = U.objetos.CATALOGO[objeto || N.obj]; if (ob) { ctx.save(); ctx.translate(px + lado * 215, H * 0.24); ctx.scale(0.5, 0.5); ob(ctx, TEMA(), 1, 2.4); ctx.restore(); }
    const palavras = titulo.toUpperCase().split(/\s+/).filter(Boolean), linhas = [];
    palavras.forEach(p => { const l = linhas[linhas.length - 1]; if (l && (l + ' ' + p).length <= 11) linhas[linhas.length - 1] = l + ' ' + p; else linhas.push(p); });
    const usar = linhas.slice(0, 3), tx = lado > 0 ? 60 : W * 0.46, maxW = W * 0.5;
    usar.forEach((l, i) => { const tam = caberTexto(ctx, l, 128, maxW), cor = i === usar.length - 1 ? [[1, 0.95, 0.4], [1, 0.75, 0.1]] : [1, 1, 1];
      textoContorno(ctx, l, tx, H * 0.3 + i * 132, tam, cor, [0, 0, 0], 0.14, false); });
    vinheta(ctx, W, H, 0.45);
    return canvas;
  }

  /** Converte um canvas em PNG (Blob). */
  const png = canvas => new Promise(r => canvas.toBlob(r, 'image/png'));

  instalar();
  U.arte = { HQ, NOMES_HQ, NICHOS, instalar, avatar, banner, capa, png, nota, moeda, estrela };
})(window.UMBRA = window.UMBRA || {});
