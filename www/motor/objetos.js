/** UMBRA Motor — 20 objetos de cena em vetor, animados (porte de objetos.py).
 *  Cada objeto é desenhado em volta da origem (~300 px) e recebe t (entrada 0→1) e o tempo da cena. */
(function (U) {
  'use strict';
  const { rrect, rad } = U.util;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const back_out = t => { t = Math.max(0, Math.min(1, t)); const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  const contorno = (ctx, tema, fill) => { ctx.set_source_rgb(...fill); ctx.fill_preserve(); ctx.set_source_rgb(...tema.tinta); ctx.stroke(); };

  function dinheiro(ctx, tema, t, tempo) {
    for (let i = 0; i < 5; i++) {
      const k = back_out(t * 1.6 - i * 0.12); if (k <= 0) continue;
      ctx.save(); ctx.translate(-10 + (i % 2) * 18, 60 - i * 34); ctx.scale(k, k);
      rrect(ctx, -95, -24, 190, 48, 8); contorno(ctx, tema, [0.36, 0.72, 0.42]);
      ctx.arc(0, 0, 14, 0, 2 * PI); ctx.stroke(); ctx.restore();
    }
    if (t > 0.6) { ctx.set_source_rgb(...tema.tinta); ctx.select_font_face(tema.fonte, 0, 1); ctx.set_font_size(64); ctx.move_to(70, -120 + sin(tempo * 3) * 6); ctx.show_text('$'); }
  }
  function moedas(ctx, tema, t) {
    for (let i = 0; i < 6; i++) {
      const k = back_out(t * 1.8 - i * 0.1); if (k <= 0) continue;
      ctx.save(); ctx.translate((i % 3) * 70 - 70, 70 - Math.floor(i / 3) * 26 - (i % 3) * 8); ctx.scale(k, k * 0.45);
      ctx.arc(0, 0, 44, 0, 2 * PI); contorno(ctx, tema, [0.98, 0.78, 0.25]); ctx.restore();
    }
  }
  function grafico(ctx, tema, t, tempo, subindo = true) {
    ctx.set_source_rgb(...tema.tinta); ctx.move_to(-150, -130); ctx.line_to(-150, 110); ctx.line_to(170, 110); ctx.stroke();
    let pts = [[-140, 80], [-80, 40], [-30, 60], [30, -10], [80, 10], [150, -110]];
    if (!subindo) pts = pts.map(([x, y]) => [x, -30 - y]);
    const n = Math.max(2, Math.floor(pts.length * Math.min(1, t * 1.3)) + 1);
    ctx.set_source_rgb(...(subindo ? [0.25, 0.8, 0.45] : [0.92, 0.3, 0.25])); ctx.set_line_width(12);
    ctx.move_to(...pts[0]); for (const p of pts.slice(1, n)) ctx.line_to(...p); ctx.stroke();
    const [x, y] = pts[Math.min(n, pts.length) - 1], ant = pts[Math.min(n, pts.length) - 2];
    const a = Math.atan2(y - ant[1], x - ant[0]);
    ctx.move_to(x + cos(a) * 26, y + sin(a) * 26); ctx.line_to(x + cos(a + 2.5) * 24, y + sin(a + 2.5) * 24); ctx.line_to(x + cos(a - 2.5) * 24, y + sin(a - 2.5) * 24); ctx.close_path(); ctx.fill();
    ctx.set_line_width(tema.linha);
  }
  const queda = (ctx, tema, t, tempo) => grafico(ctx, tema, t, tempo, false);
  function predio(ctx, tema, t, tempo) {
    const k = back_out(t * 1.4);
    ctx.save(); ctx.translate(0, 120); ctx.scale(1, Math.max(0.001, k));
    rrect(ctx, -90, -300, 180, 300, 6); contorno(ctx, tema, tema.papel2);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { ctx.rectangle(-62 + c * 46, -270 + r * 52, 26, 30); contorno(ctx, tema, (r + c + Math.floor(tempo * 2)) % 4 === 0 ? tema.destaque : tema.papel); }
    ctx.restore();
  }
  function lampada(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5); ctx.save(); ctx.scale(k, k);
    const brilho = 0.5 + 0.5 * sin(tempo * 6);
    ctx.set_source_rgba(1, 0.85, 0.3, 0.25 + brilho * 0.2); ctx.arc(0, -40, 110, 0, 2 * PI); ctx.fill();
    ctx.arc(0, -40, 70, 0, 2 * PI); contorno(ctx, tema, [1, 0.86, 0.32]);
    ctx.rectangle(-30, 28, 60, 40); contorno(ctx, tema, tema.papel2);
    for (let a = 0; a < 8; a++) { const r = rad(a * 45 + tempo * 20); ctx.move_to(cos(r) * 92, -40 + sin(r) * 92); ctx.line_to(cos(r) * 122, -40 + sin(r) * 122); }
    ctx.set_source_rgb(...tema.tinta); ctx.stroke(); ctx.restore();
  }
  function simbolo(ctx, tema, t, tempo, ch, cor, dx, gira) {
    const k = back_out(t * 1.5); ctx.save(); if (gira) ctx.rotate(sin(tempo * 2.5) * 0.12); ctx.scale(k, k);
    ctx.select_font_face(tema.fonte, 0, 1); ctx.set_font_size(260); ctx.move_to(dx, 90 + (gira ? 0 : sin(tempo * 8) * 4)); ctx.text_path(ch);
    ctx.set_line_width(tema.linha); contorno(ctx, tema, cor); ctx.restore();
  }
  const interrogacao = (ctx, tema, t, tempo) => simbolo(ctx, tema, t, tempo, '?', tema.destaque, -70, true);
  const exclamacao = (ctx, tema, t, tempo) => simbolo(ctx, tema, t, tempo, '!', [0.95, 0.32, 0.26], -35, false);
  function relogio(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5); ctx.save(); ctx.scale(k, k);
    ctx.arc(0, 0, 110, 0, 2 * PI); contorno(ctx, tema, tema.papel2);
    for (let i = 0; i < 12; i++) { const a = rad(i * 30); ctx.move_to(cos(a) * 88, sin(a) * 88); ctx.line_to(cos(a) * 100, sin(a) * 100); }
    ctx.stroke();
    for (const [comp, vel] of [[70, 1.5], [50, 0.12]]) { const a = tempo * vel * 2 * PI - PI / 2; ctx.move_to(0, 0); ctx.line_to(cos(a) * comp, sin(a) * comp); ctx.stroke(); }
    ctx.restore();
  }
  function celular(ctx, tema, t) {
    const k = back_out(t * 1.5); ctx.save(); ctx.rotate(-0.08); ctx.scale(k, k);
    rrect(ctx, -80, -150, 160, 300, 24); contorno(ctx, tema, tema.papel2);
    rrect(ctx, -62, -124, 124, 236, 10); contorno(ctx, tema, tema.destaque);
    for (let i = 0; i < 3; i++) { rrect(ctx, -46, -100 + i * 62, 92, 44, 8); contorno(ctx, tema, tema.papel); }
    ctx.restore();
  }
  function caixa(ctx, tema, t) {
    const k = back_out(t * 1.4); ctx.save(); ctx.translate(0, 40); ctx.scale(k, k);
    const face = (pts, cor) => { ctx.move_to(...pts[0]); for (const p of pts.slice(1)) ctx.line_to(...p); ctx.close_path(); contorno(ctx, tema, cor); };
    face([[-110, -60], [0, -110], [110, -60], [0, -10]], tema.destaque);
    face([[-110, -60], [-110, 60], [0, 110], [0, -10]], tema.papel2);
    face([[110, -60], [110, 60], [0, 110], [0, -10]], tema.papel);
    ctx.restore();
  }
  function coracao(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5) * (1 + 0.06 * sin(tempo * 7)); ctx.save(); ctx.scale(k * 1.6, k * 1.6);
    ctx.move_to(0, 40); ctx.curve_to(-90, -20, -50, -90, 0, -45); ctx.curve_to(50, -90, 90, -20, 0, 40); ctx.close_path();
    ctx.set_line_width(tema.linha / 1.6); contorno(ctx, tema, [0.93, 0.3, 0.38]); ctx.restore();
  }
  function globo(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5); ctx.save(); ctx.scale(k, k);
    ctx.arc(0, 0, 115, 0, 2 * PI); contorno(ctx, tema, [0.35, 0.6, 0.95]);
    for (const dx of [-0.55, 0, 0.55]) { ctx.save(); ctx.scale(Math.max(0.05, Math.abs(cos(tempo + dx * 2))), 1); ctx.arc(0, 0, 115, 0, 2 * PI); ctx.restore(); ctx.stroke(); }
    ctx.move_to(-115, 0); ctx.line_to(115, 0); ctx.stroke(); ctx.restore();
  }
  function naipe(ctx, i) {
    if (i === 1) { ctx.move_to(0, -34); ctx.curve_to(-40, 0, -34, 34, 0, 16); ctx.curve_to(34, 34, 40, 0, 0, -34); ctx.close_path(); ctx.move_to(-10, 34); ctx.line_to(10, 34); ctx.line_to(0, 14); ctx.close_path(); }
    else if (i === 0) { ctx.move_to(0, 30); ctx.curve_to(-46, 0, -26, -40, 0, -16); ctx.curve_to(26, -40, 46, 0, 0, 30); ctx.close_path(); }
    else { ctx.move_to(0, -36); ctx.line_to(26, 0); ctx.line_to(0, 36); ctx.line_to(-26, 0); ctx.close_path(); }
  }
  function cartas(ctx, tema, t) {
    for (let i = 0; i < 3; i++) {
      const k = back_out(t * 1.7 - i * 0.15); if (k <= 0) continue;
      ctx.save(); ctx.rotate(rad(-18 + i * 18)); ctx.translate(0, -30); ctx.scale(k, k);
      rrect(ctx, -62, -90, 124, 180, 12); contorno(ctx, tema, tema.papel2);
      naipe(ctx, i); i !== 1 ? ctx.set_source_rgb(0.9, 0.25, 0.25) : ctx.set_source_rgb(...tema.tinta); ctx.fill();
      ctx.restore();
    }
  }
  function garrafa(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5); ctx.save(); ctx.rotate(0.2 + sin(tempo * 2) * 0.05); ctx.scale(k, k);
    rrect(ctx, -40, -60, 80, 170, 26); contorno(ctx, tema, [0.6, 0.85, 0.95]);
    ctx.rectangle(-36, 20, 72, 86); ctx.set_source_rgba(0.2, 0.55, 0.95, 0.6); ctx.fill();
    ctx.rectangle(-18, -110, 36, 52); contorno(ctx, tema, [0.6, 0.85, 0.95]);
    ctx.rectangle(-22, -128, 44, 22); contorno(ctx, tema, [0.2, 0.45, 0.85]);
    ctx.restore();
  }
  function fogueira(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5); ctx.save(); ctx.translate(0, 80); ctx.scale(k, k);
    for (const a of [-0.35, 0.35]) { ctx.save(); ctx.rotate(a); rrect(ctx, -90, -14, 180, 28, 12); contorno(ctx, tema, [0.55, 0.35, 0.18]); ctx.restore(); }
    [[[0.95, 0.3, 0.12], 1], [[1, 0.62, 0.15], 0.7], [[1, 0.9, 0.4], 0.4]].forEach(([cor, esc], i) => {
      const h = (150 + 18 * sin(tempo * 9 + i)) * esc, w = 70 * esc;
      ctx.move_to(-w, -10); ctx.curve_to(-w, -h * 0.5, -w * 0.2, -h * 0.7, 0, -h); ctx.curve_to(w * 0.3, -h * 0.6, w, -h * 0.5, w, -10); ctx.close_path();
      ctx.set_source_rgb(...cor); ctx.fill();
    });
    for (let j = 0; j < 4; j++) { const y = -170 - ((tempo * 60 + j * 45) % 180); ctx.arc(sin(tempo + j) * 20, y, 22 + j * 4, 0, 2 * PI); ctx.set_source_rgba(0.45, 0.45, 0.48, 0.35); ctx.fill(); }
    ctx.restore();
  }
  function cabana(ctx, tema, t) {
    const k = back_out(t * 1.4); ctx.save(); ctx.translate(0, 120); ctx.scale(1, Math.max(0.001, k));
    ctx.move_to(-170, 0); ctx.line_to(0, -250); ctx.line_to(170, 0); ctx.close_path(); contorno(ctx, tema, [0.62, 0.45, 0.24]);
    for (let i = 0; i < 6; i++) { ctx.move_to(-150 + i * 10, -30 - i * 36); ctx.line_to(150 - i * 10, -30 - i * 36); }
    ctx.set_source_rgb(0.42, 0.28, 0.14); ctx.stroke();
    ctx.move_to(-45, 0); ctx.line_to(0, -80); ctx.line_to(45, 0); ctx.close_path(); ctx.set_source_rgb(0.12, 0.08, 0.05); ctx.fill();
    ctx.restore();
  }
  function madeira(ctx, tema, t) {
    for (let i = 0; i < 4; i++) {
      const k = back_out(t * 1.7 - i * 0.12); if (k <= 0) continue;
      ctx.save(); ctx.translate(-20 + (i % 2) * 40, 80 - i * 40); ctx.scale(k, k);
      rrect(ctx, -110, -18, 220, 36, 16); contorno(ctx, tema, [0.62, 0.42, 0.22]);
      ctx.arc(108, 0, 16, 0, 2 * PI); contorno(ctx, tema, [0.85, 0.7, 0.45]); ctx.restore();
    }
  }
  function bola(ctx, tema, t, tempo) {
    const k = back_out(t * 1.5); ctx.save(); ctx.translate(0, 40 - Math.abs(sin(tempo * 4)) * 60); ctx.rotate(tempo * 2); ctx.scale(k, k);
    ctx.arc(0, 0, 90, 0, 2 * PI); contorno(ctx, tema, [1, 1, 1]);
    for (let i = 0; i < 5; i++) {
      const a = i * 2 * PI / 5; ctx.save(); ctx.translate(cos(a) * 58, sin(a) * 58); ctx.rotate(a);
      for (let j = 0; j < 5; j++) { const b = j * 2 * PI / 5; j ? ctx.line_to(cos(b) * 18, sin(b) * 18) : ctx.move_to(cos(b) * 18, sin(b) * 18); }
      ctx.close_path(); ctx.set_source_rgb(...tema.tinta); ctx.fill(); ctx.restore();
    }
    for (let j = 0; j < 5; j++) { const b = j * 2 * PI / 5 - PI / 2; j ? ctx.line_to(cos(b) * 26, sin(b) * 26) : ctx.move_to(cos(b) * 26, sin(b) * 26); }
    ctx.close_path(); ctx.set_source_rgb(...tema.tinta); ctx.fill(); ctx.restore();
  }
  function trofeu(ctx, tema, t, tempo) {
    const k = back_out(t * 1.4), ouro = [0.98, 0.78, 0.22];
    ctx.save(); ctx.translate(0, 30); ctx.scale(k, k);
    for (const lado of [-1, 1]) { ctx.new_sub_path(); ctx.arc(lado * 92, -90, 34, 0, 2 * PI); ctx.set_line_width(14); ctx.set_source_rgb(...ouro.map(c => c * 0.8)); ctx.stroke(); }
    ctx.set_line_width(tema.linha);
    ctx.move_to(-80, -150); ctx.line_to(80, -150); ctx.curve_to(80, -40, 40, 0, 0, 0); ctx.curve_to(-40, 0, -80, -40, -80, -150); ctx.close_path(); contorno(ctx, tema, ouro);
    ctx.rectangle(-16, 0, 32, 50); contorno(ctx, tema, ouro);
    ctx.rectangle(-60, 50, 120, 34); contorno(ctx, tema, [0.35, 0.25, 0.18]);
    for (let i = 0; i < 6; i++) { const a = tempo * 2 + i; ctx.arc(cos(a) * 120, -110 + sin(a * 1.3) * 60, 5, 0, 2 * PI); ctx.set_source_rgba(1, 1, 0.8, 0.6 + 0.4 * sin(tempo * 6 + i)); ctx.fill(); }
    ctx.restore();
  }
  U.objetos = { CATALOGO: { bola, trofeu, garrafa, fogueira, cabana, madeira, dinheiro, moedas, grafico, queda, predio, lampada, interrogacao, exclamacao, relogio, celular, caixa, coracao, globo, cartas } };
})(window.UMBRA = window.UMBRA || {});
