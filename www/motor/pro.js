/**
 * UMBRA · Personagem PRO
 * Modelo de personagem de animação profissional (estilo dos canais grandes de "E se?" e histórias):
 *  - proporção chibi, contorno grosso com espessura variável, cel shading (lado da sombra) e luz de borda
 *  - cabeça com orelhas, bochecha, nariz, olho com íris colorida, pálpebra, sobrancelha que atua
 *  - boca com formas de fala (A, E, O, M) com dentes e língua
 *  - 6 cabelos (topete, franja, cacheado, raspado, longo, coque) com balanço
 *  - mãos com polegar, mangas com punho, tênis com sola
 *  - poses novas (acenando, mãos na cintura, encolher ombros, mão no queixo) e transição suave entre poses
 */
(function (U) {
  'use strict';
  const { clareia, escurece } = U.util, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const K = [0.06, 0.05, 0.07];
  const ROUPA = t => typeof t.roupa === 'string' ? (U.personagem.ROUPAS[t.roupa] || [0.3, 0.5, 0.9]) : (t.roupa || [0.3, 0.5, 0.9]);
  const IRIS = [[0.36, 0.22, 0.12], [0.18, 0.42, 0.7], [0.22, 0.5, 0.3], [0.45, 0.3, 0.15], [0.12, 0.1, 0.1]];

  /* ---------- poses novas (valem para todos os estilos) ---------- */
  Object.assign(U.boneco.POSES, {
    acenando: { tronco: -2, cabeca: -4, ba: -14, aa: -6, bb: 118, ab: 22, pa: -9, ja: 0, pb: 9, jb: 0 },
    maos_cintura: { tronco: 0, cabeca: -3, ba: -58, aa: 62, bb: 58, ab: -62, pa: -12, ja: 0, pb: 12, jb: 0 },
    encolher: { tronco: 0, cabeca: 8, ba: -40, aa: -95, bb: 40, ab: 95, pa: -9, ja: 0, pb: 9, jb: 0 },
    mao_queixo: { tronco: -2, cabeca: 10, ba: -12, aa: 70, bb: 22, ab: 150, pa: -8, ja: 0, pb: 10, jb: 0 },
  });
  U.personagem.CALCAS.laranja = [0.95, 0.5, 0.14];
  Object.assign(U.boneco.EMOCAO_POR_POSE, { acenando: 'feliz', maos_cintura: 'feliz', encolher: 'pensando', mao_queixo: 'pensando' });
  const animOriginal = U.boneco.pose_animada;
  U.boneco.pose_animada = function (nome, tempo, energia = 1) {
    const p = animOriginal(nome, tempo, energia);
    if (nome === 'acenando') { p.ab += sin(tempo * 11) * 28; p.bb += sin(tempo * 11 + 0.6) * 6; }
    else if (nome === 'encolher') { const k = Math.max(0, sin(tempo * 3.2)); p.ba -= k * 10; p.bb += k * 10; p.cabeca += k * 4; }
    else if (nome === 'maos_cintura') p.tronco += sin(tempo * 1.6) * 1.5;
    else if (nome === 'mao_queixo') { p.cabeca += sin(tempo * 1.2) * 2.5; p.ab += sin(tempo * 2.4) * 4; }
    return p;
  };
  const puloOriginal = U.boneco.pulo;
  U.boneco.pulo = (nome, t) => nome === 'acenando' ? sin(t * 2.2) * 1.5 - Math.abs(sin(t * 5.5)) * 2 : puloOriginal(nome, t);

  /* ---------- transição suave entre poses (sem "pulo" quando a pose muda) ---------- */
  const MEM = {};
  U.boneco.mistura = function (chave, nome, pose) {
    if (U._aux) return pose; // quadro auxiliar da dissolução: não mexe na memória
    const T = U._t || 0; let m = MEM[chave];
    if (!m || T < m.t - 0.001 || T > m.t + 1) m = MEM[chave] = { nome, t0: T, de: null, ult: pose, t: T }; // voltou no tempo ou pulou: sem mistura
    if (m.nome !== nome) { m.de = m.ult; m.nome = nome; m.t0 = T; }
    let out = pose;
    if (m.de) { const k = Math.max(0, Math.min(1, (T - m.t0) / 0.32)), e = k * k * (3 - 2 * k); if (k >= 1) m.de = null; else { out = {}; for (const a in pose) out[a] = (m.de[a] ?? pose[a]) + (pose[a] - (m.de[a] ?? pose[a])) * e; } }
    m.ult = out; m.t = T; return out;
  };

  /* ---------- peças ---------- */
  function tubo(ctx, pts, w, cor, lw, sombra) { // membro com contorno e uma faixa de sombra
    ctx.set_line_cap(1); ctx.set_line_join(1);
    const caminho = () => { ctx.move_to(...pts[0]); for (let i = 1; i < pts.length; i++) ctx.line_to(...pts[i]); };
    caminho(); ctx.set_line_width(w + lw * 2); ctx.set_source_rgb(...K); ctx.stroke();
    caminho(); ctx.set_line_width(w); ctx.set_source_rgb(...cor); ctx.stroke();
    if (sombra) { ctx.save(); ctx.translate(w * 0.18, 0); caminho(); ctx.restore(); ctx.set_line_width(w * 0.34); ctx.set_source_rgba(...escurece(cor, 0.35), 0.55); ctx.stroke(); }
  }
  function mao(ctx, p, de, r, pele, lw) {
    const a = Math.atan2(p[1] - de[1], p[0] - de[0]);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
    ctx.move_to(r * 1.05, 0); ctx.arc(0, 0, r, 0, 2 * PI); // palma
    ctx.save(); ctx.translate(r * 0.2, -r * 0.85); ctx.rotate(-0.5); ctx.scale(0.55, 0.34); ctx.move_to(r, 0); ctx.arc(0, 0, r, 0, 2 * PI); ctx.restore(); // polegar
    ctx.set_source_rgb(...pele); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke();
    ctx.save(); ctx.translate(r * 0.2, -r * 0.85); ctx.rotate(-0.5); ctx.scale(0.55, 0.34); ctx.arc(0, 0, r * 0.82, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...pele); ctx.fill(); // esconde a costura
    ctx.restore();
  }
  function punho(ctx, b, w, cor, lw) { // punho da manga
    const [p0, p1] = [b[1], b[2]], a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    ctx.save(); ctx.translate(p0[0], p0[1]); ctx.rotate(a); U.util.rrect(ctx, L - w * 0.55, -w * 0.62, w * 0.5, w * 1.24, w * 0.2);
    ctx.set_source_rgb(...escurece(cor, 0.14)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.8); ctx.stroke(); ctx.restore();
  }
  function tenis(ctx, p, s, ol, cor, lw) {
    ctx.save(); ctx.translate(p[0] + 8 * s * ol, p[1] + 5 * s); ctx.scale(ol >= 0 ? 1 : -1, 1);
    ctx.move_to(-20 * s, 8 * s); ctx.curve_to(-22 * s, -6 * s, -14 * s, -13 * s, -2 * s, -12 * s); ctx.curve_to(10 * s, -11 * s, 26 * s, -4 * s, 27 * s, 5 * s);
    ctx.curve_to(27 * s, 10 * s, 24 * s, 12 * s, 18 * s, 12 * s); ctx.line_to(-16 * s, 12 * s); ctx.curve_to(-20 * s, 12 * s, -21 * s, 10 * s, -20 * s, 8 * s); ctx.close_path();
    ctx.set_source_rgb(0.98, 0.98, 0.99); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke();
    U.util.rrect(ctx, -21 * s, 6 * s, 48 * s, 7 * s, 3 * s); ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke();
    ctx.move_to(-4 * s, -9 * s); ctx.line_to(8 * s, -6 * s); ctx.move_to(-2 * s, -4 * s); ctx.line_to(10 * s, -2 * s); ctx.set_line_width(lw * 0.5); ctx.stroke(); // cadarço
    ctx.restore();
  }
  function cabelo(ctx, cx, cy, r, estilo, cor, lw, t, frente) {
    const balanco = sin(t * 5.5) * r * 0.025, esc = escurece(cor, 0.25);
    const pinta = () => { ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.85); ctx.stroke(); };
    if (estilo === 'longo' && !frente) { // atrás da cabeça
      ctx.move_to(cx - r * 1.02, cy - r * 0.2); ctx.curve_to(cx - r * 1.15, cy + r * 0.8, cx - r * 0.9 + balanco, cy + r * 1.35, cx - r * 0.55, cy + r * 1.3);
      ctx.line_to(cx + r * 0.55, cy + r * 1.3); ctx.curve_to(cx + r * 0.9 + balanco, cy + r * 1.35, cx + r * 1.15, cy + r * 0.8, cx + r * 1.02, cy - r * 0.2); ctx.close_path(); pinta(); return;
    }
    if (estilo === 'coque' && !frente) { ctx.arc(cx + r * 0.1, cy - r * 1.12 + balanco * 0.5, r * 0.36, 0, 2 * PI); pinta(); return; }
    if (!frente) return;
    if (estilo === 'raspado') { ctx.save(); ctx.arc(cx, cy, r, PI * 1.08, PI * 1.92); ctx.line_to(cx + r * 0.75, cy - r * 0.5); ctx.curve_to(cx + r * 0.2, cy - r * 0.72, cx - r * 0.2, cy - r * 0.72, cx - r * 0.75, cy - r * 0.5); ctx.close_path(); ctx.set_source_rgba(...cor, 0.85); ctx.fill(); ctx.restore(); return; }
    if (estilo === 'cacheado') {
      for (let i = 0; i < 9; i++) { const a = PI * (1.02 + i * 0.12), rr = r * (0.3 + (i % 2) * 0.05); ctx.arc(cx + cos(a) * r * 0.92, cy + sin(a) * r * 0.92 + (i % 3 === 0 ? balanco : 0), rr, 0, 2 * PI); }
      ctx.set_source_rgb(...cor); ctx.fill(); for (let i = 0; i < 9; i++) { const a = PI * (1.02 + i * 0.12); ctx.arc(cx + cos(a) * r * 0.92, cy + sin(a) * r * 0.92 + (i % 3 === 0 ? balanco : 0), r * (0.3 + (i % 2) * 0.05), PI * 0.9 + a, PI * 2.1 + a); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.6); ctx.stroke(); }
      return;
    }
    // calota base (topete, franja, longo, coque)
    ctx.move_to(cx - r * 0.98, cy - r * 0.05); ctx.curve_to(cx - r * 1.05, cy - r * 1.05, cx + r * 1.05, cy - r * 1.05, cx + r * 0.98, cy - r * 0.05);
    if (estilo === 'franja' || estilo === 'longo' || estilo === 'coque') {
      ctx.curve_to(cx + r * 0.8, cy - r * 0.42, cx + r * 0.3, cy - r * 0.55 + balanco, cx - r * 0.05, cy - r * 0.38);
      ctx.curve_to(cx - r * 0.35, cy - r * 0.6, cx - r * 0.75, cy - r * 0.45, cx - r * 0.98, cy - r * 0.05);
    } else { // topete
      ctx.curve_to(cx + r * 0.85, cy - r * 0.55, cx + r * 0.4, cy - r * 0.62, cx + r * 0.1, cy - r * 0.6);
      ctx.curve_to(cx - r * 0.35, cy - r * 0.62, cx - r * 0.8, cy - r * 0.5, cx - r * 0.98, cy - r * 0.05);
    }
    ctx.close_path(); pinta();
    if (estilo === 'topete') { // mecha que sobe
      ctx.move_to(cx - r * 0.25, cy - r * 0.85); ctx.curve_to(cx - r * 0.35, cy - r * 1.35 + balanco, cx + r * 0.05, cy - r * 1.5 + balanco, cx + r * 0.12, cy - r * 1.2 + balanco);
      ctx.curve_to(cx + r * 0.22, cy - r * 1.55 + balanco, cx + r * 0.6, cy - r * 1.3 + balanco, cx + r * 0.38, cy - r * 0.88); ctx.close_path(); pinta();
    }
    ctx.move_to(cx - r * 0.5, cy - r * 0.78); ctx.curve_to(cx - r * 0.2, cy - r * 0.92, cx + r * 0.2, cy - r * 0.92, cx + r * 0.45, cy - r * 0.8); ctx.set_source_rgba(...clareia(cor, 0.45), 0.7); ctx.set_line_width(lw * 0.9); ctx.stroke(); // brilho
    void esc;
  }
  /** boca com formas de fala: M (fechada), E (larga), A (aberta), O (redonda) */
  function boca(ctx, x, y, r, em, fala, t, lw) {
    const visema = fala < 0.18 ? 'M' : ['A', 'E', 'O', 'A', 'E'][Math.floor(t * 9) % 5];
    if (em === 'surpreso' || em === 'assustado') { ctx.save(); ctx.translate(x, y + r * 0.04); ctx.scale(0.8, 1.05); ctx.arc(0, 0, r * 0.13, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.35, 0.05, 0.08); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.8); ctx.stroke(); return; }
    if (visema === 'M') {
      if (em === 'triste') { ctx.arc(x, y + r * 0.16, r * 0.16, PI * 1.2, PI * 1.8); }
      else if (em === 'feliz') { ctx.move_to(x - r * 0.2, y - r * 0.05); ctx.curve_to(x - r * 0.1, y + r * 0.16, x + r * 0.12, y + r * 0.16, x + r * 0.22, y - r * 0.06); }
      else { ctx.move_to(x - r * 0.15, y); ctx.curve_to(x - r * 0.05, y + r * 0.06, x + r * 0.1, y + r * 0.05, x + r * 0.18, y - r * 0.04); }
      ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.9); ctx.set_line_cap(1); ctx.stroke(); return;
    }
    const a = 0.35 + fala * 0.65, w = { A: 0.2, E: 0.26, O: 0.13 }[visema] * r, h = { A: 0.2, E: 0.1, O: 0.17 }[visema] * r * a;
    ctx.save(); ctx.translate(x, y + h * 0.3);
    ctx.move_to(-w, 0); ctx.curve_to(-w, -h * 0.9, w, -h * 0.9, w, 0); ctx.curve_to(w, h * 1.6, -w, h * 1.6, -w, 0); ctx.close_path();
    ctx.set_source_rgb(0.32, 0.04, 0.08); ctx.fill_preserve(); ctx.save(); ctx.clip();
    U.util.rrect(ctx, -w, -h * 0.9, w * 2, h * 0.55, h * 0.2); ctx.set_source_rgb(1, 1, 1); ctx.fill(); // dentes
    ctx.arc(0, h * 1.15, w * 0.7, 0, 2 * PI); ctx.set_source_rgb(0.92, 0.36, 0.4); ctx.fill(); // língua
    ctx.restore(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.8); ctx.stroke(); ctx.restore();
  }

  /** roupas além do moletom: terno, jaleco, farda, presidiário, vestido */
  function roupaEspecial(ctx, traje, s, h, cor, lw, tr) {
    const linha = (pts, w, c) => { ctx.move_to(...pts[0]); pts.slice(1).forEach(p => ctx.line_to(...p)); ctx.set_source_rgb(...c); ctx.set_line_width(w); ctx.set_line_cap(1); ctx.set_line_join(1); ctx.stroke(); };
    const camisa = tr.camisa || [0.97, 0.97, 0.98];
    if (traje === 'terno' || traje === 'jaleco') {
      ctx.move_to(-20 * s, -h + 2 * s); ctx.line_to(0, -h * 0.45); ctx.line_to(20 * s, -h + 2 * s); ctx.close_path(); ctx.set_source_rgb(...(traje === 'jaleco' ? (tr.camisa || [0.35, 0.55, 0.85]) : camisa)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke();
      if (traje === 'terno') { ctx.move_to(0, -h + 10 * s); ctx.line_to(-7 * s, -h + 18 * s); ctx.line_to(-5 * s, -h * 0.5); ctx.line_to(0, -h * 0.44); ctx.line_to(5 * s, -h * 0.5); ctx.line_to(7 * s, -h + 18 * s); ctx.close_path(); ctx.set_source_rgb(...(tr.gravata || [0.8, 0.12, 0.16])); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.6); ctx.stroke(); }
      linha([[-20 * s, -h + 2 * s], [-30 * s, -h * 0.6], [0, -h * 0.4]], lw * 0.8, K); linha([[20 * s, -h + 2 * s], [30 * s, -h * 0.6], [0, -h * 0.4]], lw * 0.8, K);
      for (const yy of [-h * 0.32, -h * 0.18]) { ctx.arc(4 * s, yy, 3.5 * s, 0, 2 * PI); ctx.set_source_rgb(...K); ctx.fill(); }
      if (traje === 'jaleco') { U.util.rrect(ctx, -38 * s, -h * 0.62, 18 * s, 20 * s, 3 * s); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.6); ctx.stroke(); linha([[-34 * s, -h * 0.66], [-34 * s, -h * 0.56]], 3 * s, [0.2, 0.4, 0.9]); }
    } else if (traje === 'farda') {
      ctx.save(); ctx.translate(-24 * s, -h * 0.62); ctx.move_to(0, -10 * s); for (let i = 1; i <= 10; i++) { const a = -PI / 2 + i * PI / 5, rr2 = i % 2 ? 4.5 * s : 11 * s; ctx.line_to(cos(a) * rr2, sin(a) * rr2); } ctx.close_path(); ctx.set_source_rgb(1, 0.82, 0.15); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.5); ctx.stroke(); ctx.restore();
      U.util.rrect(ctx, -50 * s, -14 * s, 100 * s, 12 * s, 3 * s); ctx.set_source_rgb(0.1, 0.1, 0.12); ctx.fill(); U.util.rrect(ctx, -8 * s, -16 * s, 16 * s, 16 * s, 3 * s); ctx.set_source_rgb(0.85, 0.75, 0.3); ctx.fill();
      ctx.move_to(-30 * s, -h + 6 * s); ctx.curve_to(-16 * s, -h + 26 * s, 16 * s, -h + 26 * s, 30 * s, -h + 6 * s); ctx.set_source_rgb(...escurece(cor, 0.3)); ctx.set_line_width(7 * s); ctx.stroke();
    } else if (traje === 'presidiario') {
      U.util.rrect(ctx, -27 * s, -h * 0.5, 54 * s, 22 * s, 4 * s); ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.5); ctx.stroke();
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(13 * s); ctx.set_source_rgb(...K); ctx.move_to(-21 * s, -h * 0.5 + 15.5 * s); ctx.show_text(tr.numero || '0471');
      ctx.move_to(-28 * s, -h + 6 * s); ctx.curve_to(-14 * s, -h + 22 * s, 14 * s, -h + 22 * s, 28 * s, -h + 6 * s); ctx.set_source_rgb(...escurece(cor, 0.3)); ctx.set_line_width(7 * s); ctx.stroke();
    } else if (traje === 'tunica') {
      U.util.rrect(ctx, -48 * s, -10 * s, 96 * s, 12 * s, 4 * s); ctx.set_source_rgb(...(tr.faixa || [0.55, 0.35, 0.18])); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.6); ctx.stroke();
      ctx.move_to(-24 * s, -h + 4 * s); ctx.curve_to(-10 * s, -h + 22 * s, 10 * s, -h + 22 * s, 24 * s, -h + 4 * s); ctx.set_source_rgb(...escurece(cor, 0.2)); ctx.set_line_width(6 * s); ctx.stroke();
      if (tr.manto) { ctx.move_to(-38 * s, -h + 6 * s); ctx.curve_to(-6 * s, -h * 0.7, 20 * s, -h * 0.3, 44 * s, -4 * s); ctx.line_to(48 * s, -h * 0.3); ctx.curve_to(40 * s, -h * 0.75, 0, -h + 4 * s, -38 * s, -h + 6 * s); ctx.close_path(); ctx.set_source_rgb(...tr.manto); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke(); }
    } else if (traje === 'vestido') {
      ctx.move_to(-28 * s, -h + 6 * s); ctx.curve_to(-14 * s, -h + 24 * s, 14 * s, -h + 24 * s, 28 * s, -h + 6 * s); ctx.set_source_rgb(...clareia(cor, 0.25)); ctx.set_line_width(6 * s); ctx.stroke();
      U.util.rrect(ctx, -46 * s, -h * 0.4, 92 * s, 10 * s, 4 * s); ctx.set_source_rgb(...escurece(cor, 0.25)); ctx.fill();
    }
  }
  /** barba, bigode ou cavanhaque */
  function pelos(ctx, cx, cy, r, tipo, cor, lw) {
    const pinta = () => { ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.6); ctx.stroke(); };
    if (tipo === 'barba') { ctx.move_to(cx - r * 0.82, cy + r * 0.2); ctx.curve_to(cx - r * 0.7, cy + r * 1.1, cx + r * 0.7, cy + r * 1.1, cx + r * 0.82, cy + r * 0.2); ctx.curve_to(cx + r * 0.5, cy + r * 0.62, cx - r * 0.5, cy + r * 0.62, cx - r * 0.82, cy + r * 0.2); ctx.close_path(); pinta(); }
    if (tipo === 'cavanhaque') { ctx.move_to(cx - r * 0.18, cy + r * 0.7); ctx.curve_to(cx - r * 0.15, cy + r * 0.98, cx + r * 0.15, cy + r * 0.98, cx + r * 0.18, cy + r * 0.7); ctx.close_path(); pinta(); }
    if (tipo === 'bigode' || tipo === 'barba' || tipo === 'cavanhaque') { ctx.move_to(cx, cy + r * 0.38); ctx.curve_to(cx - r * 0.12, cy + r * 0.32, cx - r * 0.34, cy + r * 0.38, cx - r * 0.38, cy + r * 0.5); ctx.curve_to(cx - r * 0.2, cy + r * 0.46, cx - r * 0.08, cy + r * 0.47, cx, cy + r * 0.44); ctx.curve_to(cx + r * 0.08, cy + r * 0.47, cx + r * 0.2, cy + r * 0.46, cx + r * 0.38, cy + r * 0.5); ctx.curve_to(cx + r * 0.34, cy + r * 0.38, cx + r * 0.12, cy + r * 0.32, cx, cy + r * 0.38); ctx.close_path(); pinta(); }
  }

  /* ---------- o personagem ---------- */
  function pro(ctx, x, y, s, pose, tr, em, ol, fa) {
    // braço levantado não passa na frente da cabeça grande (proporção chibi)
    pose = { ...pose }; if (pose.bb > 90) pose.ab = Math.min(pose.ab, 138 - pose.bb); if (pose.ba < -90) pose.aa = Math.max(pose.aa, -138 - pose.ba);
    const E = U.skins.esqueleto(x, y, s, pose), cor = ROUPA(tr), lw = 4.6 * s, pele = tr.pele || [0.99, 0.88, 0.74];
    { // ombros de verdade: cada braço sai do seu lado do tronco
      const rd = U.util.rad, pt = (o, a, l) => [o[0] + sin(rd(a)) * l, o[1] + cos(rd(a)) * l];
      const om = d => [E.ombro[0] + cos(E.t) * d * s, E.ombro[1] + sin(E.t) * d * s - 4 * s];
      const br = (o, a1, a2) => { const c = pt(o, a1, 56 * s); return [o, c, pt(c, a1 + a2, 52 * s)]; };
      E.bA = br(om(-27), pose.ba, pose.aa); E.bB = br(om(27), pose.bb, pose.ab);
    }
    const calca = (U.personagem.CALCAS || {})[tr.calca] || [0.18, 0.2, 0.28], t = U._t || 0;
    const sola = tr.sola || (tr.cor_acessorio || [0.9, 0.2, 0.25]), olho = tr.iris || IRIS[(tr.nome || '').length % IRIS.length];
    const estiloCab = tr.cab || 'topete', corCab = tr.cabelo || [0.13, 0.1, 0.09];
    const ac = tr.acessorio || 'nenhum', semCab = !(ac === 'nenhum' || ac === 'oculos' || ac === 'fones' || ac === 'capacete');
    // braço de trás
    const braco = b => { tubo(ctx, [b[0], b[1], b[2]], 20 * s, cor, lw, true); punho(ctx, b, 20 * s, cor, lw); mao(ctx, b[2], b[1], 12.5 * s, pele, lw); };
    braco(E.bA);
    // pernas
    const perna = p => { tubo(ctx, p, 19 * s, calca, lw, true); tenis(ctx, p[2], s, ol || 1, sola, lw); };
    perna(E.pA); perna(E.pB);
    if (tr.traje === 'tunica') { ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); ctx.move_to(-44 * s, -4 * s); ctx.curve_to(-54 * s, 50 * s, -58 * s, 100 * s, -60 * s, 128 * s); ctx.line_to(60 * s, 128 * s); ctx.curve_to(58 * s, 100 * s, 54 * s, 50 * s, 44 * s, -4 * s); ctx.close_path();
      ctx.set_source_rgb(...ROUPA(tr)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke(); for (const xx of [-24, 0, 26]) { ctx.move_to(xx * s, 20 * s); ctx.line_to(xx * 1.15 * s, 120 * s); ctx.set_source_rgba(0, 0, 0, 0.12); ctx.set_line_width(3 * s); ctx.stroke(); } ctx.restore(); }
    if (tr.traje === 'vestido') { ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); ctx.move_to(-46 * s, 0); ctx.curve_to(-60 * s, 40 * s, -66 * s, 70 * s, -70 * s, 92 * s); ctx.line_to(70 * s, 92 * s); ctx.curve_to(66 * s, 70 * s, 60 * s, 40 * s, 46 * s, 0); ctx.close_path(); ctx.set_source_rgb(...ROUPA(tr)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke(); ctx.restore(); }
    // tronco: moletom com sombra lateral, barra e bolso
    ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = 112 * s;
    const corpo = () => { ctx.move_to(-36 * s, -h + 4 * s); ctx.curve_to(-52 * s, -h * 0.55, -50 * s, -10 * s, -44 * s, 10 * s); ctx.line_to(44 * s, 10 * s); ctx.curve_to(50 * s, -10 * s, 52 * s, -h * 0.55, 36 * s, -h + 4 * s); ctx.curve_to(18 * s, -h - 6 * s, -18 * s, -h - 6 * s, -36 * s, -h + 4 * s); ctx.close_path(); };
    corpo(); ctx.set_source_rgb(...cor); ctx.fill();
    ctx.save(); corpo(); ctx.clip();
    ctx.move_to(14 * s, -h - 10 * s); ctx.curve_to(40 * s, -h * 0.5, 34 * s, -h * 0.2, 22 * s, 14 * s); ctx.line_to(60 * s, 14 * s); ctx.line_to(60 * s, -h - 10 * s); ctx.close_path(); ctx.set_source_rgba(...escurece(cor, 0.3), 0.75); ctx.fill(); // sombra
    ctx.move_to(-40 * s, -h * 0.85); ctx.curve_to(-46 * s, -h * 0.5, -44 * s, -h * 0.25, -38 * s, -4 * s); ctx.set_source_rgba(...clareia(cor, 0.4), 0.6); ctx.set_line_width(5 * s); ctx.stroke(); // luz
    U.util.rrect(ctx, -50 * s, -2 * s, 100 * s, 14 * s, 3 * s); ctx.set_source_rgb(...escurece(cor, 0.18)); ctx.fill(); // barra
    ctx.restore();
    corpo(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke();
    const traje = tr.traje || 'moletom';
    if (traje === 'moletom') {
      U.util.rrect(ctx, -24 * s, -h * 0.38, 48 * s, 26 * s, 9 * s); ctx.set_source_rgb(...escurece(cor, 0.1)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke(); // bolso
      ctx.move_to(-30 * s, -h + 6 * s); ctx.curve_to(-16 * s, -h + 28 * s, 16 * s, -h + 28 * s, 30 * s, -h + 6 * s); ctx.set_source_rgb(...escurece(cor, 0.25)); ctx.set_line_width(8 * s); ctx.stroke(); // gola
      const bal = sin(t * 3 + x) * 2 * s;
      for (const l of [-1, 1]) { ctx.move_to(l * 10 * s, -h + 22 * s); ctx.line_to(l * 12 * s + bal, -h * 0.55); ctx.set_source_rgb(...K); ctx.set_line_width(5.5 * s); ctx.stroke(); ctx.move_to(l * 10 * s, -h + 22 * s); ctx.line_to(l * 12 * s + bal, -h * 0.55); ctx.set_source_rgb(0.97, 0.97, 0.97); ctx.set_line_width(2.6 * s); ctx.stroke(); }
    } else roupaEspecial(ctx, traje, s, h, cor, lw, tr);
    ctx.restore();
    // cabeça
    const [cx, cy] = E.centro, r = 64 * s * 1.1, ox = (ol || 0) * r * 0.1;
    if (!semCab) cabelo(ctx, cx, cy, r, estiloCab, corCab, lw, t, false);
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(cx + d * r * 0.97, cy + r * 0.12); ctx.scale(0.55, 0.75); ctx.arc(0, 0, r * 0.22, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...escurece(pele, 0.06)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.85); ctx.stroke(); } // orelhas
    const cabeca = () => { ctx.move_to(cx + r, cy); ctx.curve_to(cx + r, cy - r * 1.08, cx - r, cy - r * 1.08, cx - r, cy); ctx.curve_to(cx - r, cy + r * 0.82, cx - r * 0.5, cy + r * 1.02, cx, cy + r * 1.02); ctx.curve_to(cx + r * 0.5, cy + r * 1.02, cx + r, cy + r * 0.82, cx + r, cy); ctx.close_path(); };
    cabeca(); ctx.set_source_rgb(...pele); ctx.fill();
    ctx.save(); cabeca(); ctx.clip(); ctx.arc(cx - r * 0.35, cy - r * 0.25, r * 1.18, 0, 2 * PI); ctx.rectangle(cx + r * 2, cy - r * 2, -r * 4, r * 4); ctx.c.fill('evenodd'); ctx.c.beginPath(); ctx.restore(); // (reset)
    ctx.save(); cabeca(); ctx.clip(); ctx.arc(cx + r * 1.25, cy + r * 0.2, r * 0.75, 0, 2 * PI); ctx.set_source_rgba(...escurece(pele, 0.22), 0.55); ctx.fill(); ctx.restore(); // sombra (cel)
    cabeca(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 1.1); ctx.stroke();
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(cx + d * r * 0.55 + ox, cy + r * 0.38); ctx.scale(1, 0.55); ctx.arc(0, 0, r * 0.14, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(1, 0.45, 0.45, 0.35); ctx.fill(); } // bochechas
    ctx.move_to(cx + ox - r * 0.03, cy + r * 0.2); ctx.curve_to(cx + ox + r * 0.08, cy + r * 0.26, cx + ox + r * 0.06, cy + r * 0.32, cx + ox - r * 0.02, cy + r * 0.32); ctx.set_source_rgba(...escurece(pele, 0.4), 1); ctx.set_line_width(lw * 0.65); ctx.set_line_cap(1); ctx.stroke(); // nariz
    // olhos
    const pis = 1 - 0.95 * (U._piscar || 0), conf = em === 'feliz';
    const abre = em === 'surpreso' || em === 'assustado' ? 1.25 : 1, olhaY = em === 'pensando' ? -r * 0.04 : 0;
    for (const d of [-1, 1]) {
      const ex = cx + d * r * 0.34 + ox, ey = cy - r * 0.02, rx = r * 0.17, ry = r * 0.21 * abre;
      ctx.save(); ctx.translate(ex, ey); ctx.scale(1, pis); ctx.arc(0, 0, 1, 0, 0); ctx.restore();
      ctx.save(); ctx.translate(ex, ey); ctx.scale(rx, ry * Math.max(0.06, pis)); ctx.arc(0, 0, 1, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve();
      ctx.save(); ctx.clip();
      const ix = ex + (ol || 0) * rx * 0.35, iy = ey + ry * 0.12 + olhaY;
      ctx.arc(ix, iy, rx * 0.72, 0, 2 * PI); ctx.set_source_rgb(...olho); ctx.fill();
      ctx.arc(ix, iy, rx * 0.38, 0, 2 * PI); ctx.set_source_rgb(...K); ctx.fill();
      ctx.arc(ix - rx * 0.22, iy - rx * 0.25, rx * 0.2, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill();
      if (conf && em !== 'pensando') { ctx.rectangle(ex - rx * 1.2, ey - ry * 1.3, rx * 2.4, ry * 0.75); ctx.set_source_rgb(...pele); ctx.fill(); } // pálpebra meio fechada (confiante)
      ctx.restore();
      ctx.save(); ctx.translate(ex, ey); ctx.scale(rx, ry * Math.max(0.06, pis)); ctx.arc(0, 0, 1, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.75); ctx.stroke();
      if (conf && em !== 'pensando' && pis > 0.3) { ctx.move_to(ex - rx * 1.02, ey - ry * 0.55); ctx.line_to(ex + rx * 1.02, ey - ry * 0.55); ctx.set_line_width(lw * 0.85); ctx.stroke(); }
      const inc = ({ feliz: -0.18, neutro: -0.12, pensando: 0.22, triste: 0.38, assustado: 0.32, surpreso: 0.08, bravo: -0.5 }[em] ?? -0.12) * d, sobe = em === 'surpreso' || em === 'assustado' ? 0.42 : em === 'feliz' ? 0.36 : 0.32;
      ctx.save(); ctx.translate(ex, ey - r * sobe + (em === 'pensando' && d > 0 ? -r * 0.05 : 0)); ctx.rotate(inc); U.util.rrect(ctx, -r * 0.19, -r * 0.045, r * 0.38, r * 0.09, r * 0.045); ctx.restore(); ctx.set_source_rgb(...escurece(corCab, 0.2)); ctx.fill();
    }
    boca(ctx, cx + ox, cy + r * 0.52, r, em, fa, t, lw);
    if (tr.barba) pelos(ctx, cx + ox, cy, r, tr.barba, corCab, lw);
    if (!semCab) cabelo(ctx, cx, cy, r, estiloCab, corCab, lw, t, true);
    else if (ac === 'capacete_bronze') { ctx.arc(cx, cy - r * 0.05, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.close_path(); ctx.set_source_rgb(0.78, 0.55, 0.22); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke(); ctx.move_to(cx - r * 1.04, cy - r * 0.05); ctx.line_to(cx + r * 1.04, cy - r * 0.05); ctx.set_line_width(lw * 1.6); ctx.stroke(); ctx.rectangle(cx - r * 0.06, cy - r * 0.9, r * 0.12, r * 0.75); ctx.set_source_rgb(0.65, 0.45, 0.18); ctx.fill(); }
    else U.personagem.topo(ctx, cx, cy, r, s, ac, tr.cor_acessorio || [0.86, 0.15, 0.15], ol);
    if (ac === 'fones') U.personagem.topo(ctx, cx, cy, r, s, ac, tr.cor_acessorio || [0.6, 0.3, 0.9], ol);
    if (ac === 'oculos') for (const d of [-1, 1]) { ctx.arc(cx + d * r * 0.34 + ox, cy, r * 0.25, 0, 2 * PI); ctx.set_source_rgba(...(tr.cor_acessorio || [0.2, 0.2, 0.25]), 0.25); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.9); ctx.stroke(); }
    if (ac === 'capacete') { ctx.arc(cx, cy, r * 1.32, 0, 2 * PI); ctx.set_source_rgba(0.55, 0.8, 1, 0.16); ctx.fill(); ctx.arc(cx, cy, r * 1.32, 0, 2 * PI); ctx.set_source_rgb(0.92, 0.93, 0.96); ctx.set_line_width(10 * s); ctx.stroke(); }
    // braço da frente
    braco(E.bB);
    if (U._segura && U._seguraOn && U.itens) { const m = E.bB[2], img = U.itens.adesivo(U.itens.emoji(U._segura)), l = 92 * s; ctx.save(); ctx.translate(m[0], m[1] - 18 * s); ctx.rotate(-0.15); ctx.c.drawImage(img, -l / 2, -l / 2, l, l); ctx.restore(); }
  }
  U.skins.SKINS.pro = pro; U.skins.NOMES.pro = 'Cartoon PRO';

  /* ---------- todo personagem com rosto passa a usar o modelo PRO ---------- */
  const CABS = { heroi: 'topete', amigo: 'raspado', sabio: 'raspado', cientista: 'cacheado', aventureira: 'longo', vilao: 'franja', detetive: 'raspado', hacker: 'franja', rei: 'raspado', astronauta: 'topete',
    streamer: 'franja', demonio: 'raspado', ninja: 'raspado', milionario: 'topete', anime: 'topete', empresaria: 'coque', lucas: 'topete', ana: 'longo', davi: 'cacheado', vovo: 'raspado' };
  Object.entries(U.personagem.ELENCO).forEach(([k, t]) => {
    if (t.estilo === 'tinta' || t.estilo === 'cabecudo') { t.estilo = 'pro'; t.cab = t.cab || CABS[k] || 'topete'; if (!t.cabelo && t.cor_acessorio && t.estilo === 'pro' && (t.acessorio || 'nenhum') === 'nenhum') t.cabelo = t.cor_acessorio; }
  });
  // elenco novo: profissões e tipos que mais aparecem em histórias de canal dark
  const P = [[0.99, 0.88, 0.74], [0.96, 0.8, 0.64], [0.84, 0.62, 0.45], [0.62, 0.42, 0.29], [0.45, 0.3, 0.21]];
  Object.assign(U.personagem.ELENCO, {
    medico: { estilo: 'pro', traje: 'jaleco', roupa: [0.97, 0.97, 0.98], camisa: [0.35, 0.6, 0.85], calca: 'cinza', pele: P[1], cab: 'raspado', cabelo: [0.3, 0.2, 0.12], acessorio: 'oculos', nome: 'Dr. Paulo' },
    medica: { estilo: 'pro', traje: 'jaleco', roupa: [0.97, 0.97, 0.98], camisa: [0.85, 0.35, 0.5], calca: 'jeans', pele: P[3], cab: 'coque', cabelo: [0.12, 0.08, 0.06], nome: 'Dra. Lúcia' },
    policial: { estilo: 'pro', traje: 'farda', roupa: [0.14, 0.2, 0.36], calca: 'preta', pele: P[2], cab: 'raspado', cabelo: [0.1, 0.08, 0.06], barba: 'bigode', nome: 'Sargento Silva' },
    policial2: { estilo: 'pro', traje: 'farda', roupa: [0.14, 0.2, 0.36], calca: 'preta', pele: P[0], cab: 'coque', cabelo: [0.55, 0.32, 0.12], nome: 'Cabo Rita' },
    presidiario: { estilo: 'pro', traje: 'presidiario', roupa: [1, 0.5, 0.12], calca: 'laranja', pele: P[2], cab: 'raspado', cabelo: [0.1, 0.08, 0.06], barba: 'barba', numero: '0471', nome: 'Detento 0471' },
    presidiario2: { estilo: 'pro', traje: 'presidiario', roupa: [1, 0.5, 0.12], calca: 'laranja', pele: P[0], cab: 'franja', cabelo: [0.2, 0.15, 0.1], numero: '1123', nome: 'Detento 1123' },
    advogado: { estilo: 'pro', traje: 'terno', roupa: [0.16, 0.18, 0.24], gravata: [0.15, 0.3, 0.7], calca: 'preta', pele: P[1], cab: 'topete', cabelo: [0.25, 0.18, 0.1], nome: 'Dr. Mendes' },
    ceo: { estilo: 'pro', traje: 'terno', roupa: [0.1, 0.1, 0.12], gravata: [0.8, 0.12, 0.16], calca: 'preta', pele: P[0], cab: 'topete', cabelo: [0.12, 0.1, 0.1], barba: 'cavanhaque', nome: 'CEO' },
    empresaria2: { estilo: 'pro', traje: 'terno', roupa: [0.6, 0.1, 0.2], gravata: [0.97, 0.97, 0.98], calca: 'preta', pele: P[4], cab: 'longo', cabelo: [0.08, 0.06, 0.05], nome: 'Doutora Vera' },
    noiva: { estilo: 'pro', traje: 'vestido', roupa: [0.98, 0.98, 1], calca: 'branca', pele: P[1], cab: 'longo', cabelo: [0.55, 0.35, 0.15], nome: 'Noiva' },
    festa: { estilo: 'pro', traje: 'vestido', roupa: [0.85, 0.15, 0.35], calca: 'preta', pele: P[3], cab: 'cacheado', cabelo: [0.1, 0.07, 0.05], nome: 'Bia' },
    vovo_barba: { estilo: 'pro', roupa: 'bege', calca: 'marrom', pele: P[1], cab: 'raspado', cabelo: [0.88, 0.88, 0.9], barba: 'barba', nome: 'Seu Antônio' },
    lenhador: { estilo: 'pro', roupa: [0.75, 0.15, 0.15], calca: 'jeans', pele: P[2], cab: 'raspado', cabelo: [0.35, 0.2, 0.08], barba: 'barba', nome: 'Jorge' },
    gamer2: { estilo: 'pro', roupa: [0.15, 0.85, 0.5], calca: 'preta', pele: P[0], cab: 'franja', cabelo: [0.2, 0.5, 1], acessorio: 'fones', cor_acessorio: [0.1, 0.1, 0.12], nome: 'Kaio' },
    bombeiro: { estilo: 'pro', traje: 'farda', roupa: [0.75, 0.12, 0.1], calca: 'preta', pele: P[2], cab: 'raspado', cabelo: [0.1, 0.08, 0.06], barba: 'bigode', nome: 'Bombeiro Léo' },
    professor: { estilo: 'pro', traje: 'terno', roupa: [0.55, 0.42, 0.28], gravata: [0.2, 0.35, 0.2], calca: 'bege', pele: P[1], cab: 'raspado', cabelo: [0.7, 0.7, 0.72], acessorio: 'oculos', barba: 'bigode', nome: 'Professor Hélio' },
  });
  // elenco das histórias bíblicas (túnica, faixa, manto, barba)
  const tun = (nome, roupa, pele, cab, cabelo, extra = {}) => Object.assign({ estilo: 'pro', traje: 'tunica', roupa, pele, cab, cabelo, calca: 'bege', sola: [0.55, 0.38, 0.22], nome }, extra);
  const BR = [0.88, 0.88, 0.9], CAST = [0.3, 0.2, 0.12], PRETO = [0.1, 0.08, 0.07];
  Object.assign(U.personagem.ELENCO, {
    sabio_b: tun('Narrador', [0.92, 0.9, 0.84], P[1], 'raspado', BR, { barba: 'barba', manto: [0.45, 0.3, 0.6] }),
    adao: tun('Adão', [0.62, 0.5, 0.32], P[2], 'cacheado', CAST),
    noe: tun('Noé', [0.6, 0.48, 0.34], P[2], 'raspado', BR, { barba: 'barba', manto: [0.32, 0.42, 0.55] }),
    sem: tun('Sem', [0.75, 0.6, 0.4], P[2], 'cacheado', CAST, { barba: 'cavanhaque' }),
    jose: tun('José', [0.9, 0.3, 0.25], P[2], 'cacheado', CAST, { manto: [0.98, 0.78, 0.15], faixa: [0.2, 0.5, 0.85] }),
    irmao: tun('Irmão de José', [0.55, 0.45, 0.32], P[3], 'raspado', PRETO, { barba: 'barba' }),
    moises: tun('Moisés', [0.85, 0.8, 0.7], P[2], 'longo', BR, { barba: 'barba', manto: [0.5, 0.22, 0.2] }),
    arao: tun('Arão', [0.4, 0.3, 0.6], P[2], 'raspado', [0.6, 0.6, 0.62], { barba: 'barba' }),
    davi: tun('Davi', [0.85, 0.72, 0.5], P[1], 'cacheado', [0.55, 0.32, 0.12], { faixa: [0.75, 0.2, 0.2] }),
    golias: tun('Golias', [0.45, 0.42, 0.38], P[3], 'raspado', PRETO, { barba: 'barba', escala: 1.45, acessorio: 'capacete_bronze', faixa: [0.7, 0.55, 0.2] }),
    daniel: tun('Daniel', [0.3, 0.45, 0.7], P[2], 'cacheado', PRETO, { barba: 'cavanhaque' }),
    rei_dario: tun('Rei', [0.55, 0.12, 0.25], P[1], 'raspado', CAST, { barba: 'barba', acessorio: 'coroa', cor_acessorio: [0.95, 0.75, 0.15], manto: [0.85, 0.65, 0.15] }),
    jonas: tun('Jonas', [0.5, 0.62, 0.7], P[2], 'cacheado', CAST, { barba: 'cavanhaque' }),
    marinheiro: tun('Marinheiro', [0.35, 0.45, 0.55], P[3], 'raspado', PRETO, { barba: 'bigode' }),
    sansao: tun('Sansão', [0.7, 0.55, 0.35], P[3], 'longo', PRETO, { barba: 'barba', escala: 1.12 }),
    dalila: Object.assign(tun('Dalila', [0.6, 0.15, 0.35], P[2], 'longo', PRETO), { traje: 'vestido' }),
    ester: Object.assign(tun('Ester', [0.45, 0.25, 0.65], P[1], 'longo', [0.2, 0.12, 0.08]), { traje: 'vestido', acessorio: 'coroa', cor_acessorio: [0.95, 0.78, 0.2] }),
    elias: tun('Elias', [0.55, 0.42, 0.3], P[2], 'longo', [0.7, 0.7, 0.72], { barba: 'barba', manto: [0.35, 0.25, 0.15] }),
    acabe: tun('Rei Acabe', [0.3, 0.2, 0.4], P[1], 'raspado', CAST, { acessorio: 'coroa', cor_acessorio: [0.9, 0.7, 0.2] }),
    maria: Object.assign(tun('Maria', [0.92, 0.9, 0.86], P[1], 'longo', CAST, { manto: [0.25, 0.42, 0.75] })),
    jose_carp: tun('José', [0.62, 0.48, 0.3], P[2], 'raspado', CAST, { barba: 'barba' }),
    jesus: tun('Jesus', [0.95, 0.94, 0.9], P[2], 'longo', [0.32, 0.2, 0.1], { barba: 'barba', manto: [0.62, 0.15, 0.18] }),
    pedro: tun('Pedro', [0.45, 0.55, 0.62], P[2], 'cacheado', [0.25, 0.2, 0.15], { barba: 'barba' }),
    menino: tun('Menino', [0.8, 0.7, 0.5], P[2], 'cacheado', PRETO, { escala: 0.78 }),
    samaritano: tun('Samaritano', [0.25, 0.5, 0.45], P[3], 'raspado', PRETO, { barba: 'barba', manto: [0.7, 0.5, 0.2] }),
    viajante: tun('Viajante', [0.7, 0.65, 0.55], P[1], 'raspado', CAST),
    filho: tun('Filho', [0.65, 0.55, 0.4], P[1], 'franja', CAST),
    pai: tun('Pai', [0.85, 0.82, 0.75], P[1], 'raspado', BR, { barba: 'barba', manto: [0.5, 0.3, 0.2] }),
    zaqueu: tun('Zaqueu', [0.75, 0.55, 0.15], P[1], 'raspado', CAST, { escala: 0.82, barba: 'cavanhaque' }),
    marta: Object.assign(tun('Marta', [0.55, 0.65, 0.5], P[2], 'coque', PRETO), { traje: 'vestido' }),
    maria_m: Object.assign(tun('Maria Madalena', [0.85, 0.75, 0.65], P[1], 'longo', [0.45, 0.25, 0.1], { manto: [0.4, 0.25, 0.5] })),
    anjo: tun('Anjo', [0.98, 0.98, 1], P[0], 'cacheado', [0.95, 0.82, 0.45], { faixa: [0.95, 0.8, 0.3] }),
    paulo: tun('Paulo', [0.55, 0.42, 0.3], P[1], 'raspado', CAST, { barba: 'barba', manto: [0.3, 0.3, 0.4] }),
    ananias: tun('Ananias', [0.85, 0.82, 0.72], P[2], 'raspado', BR, { barba: 'barba' }),
    rute: Object.assign(tun('Rute', [0.75, 0.55, 0.3], P[2], 'longo', [0.3, 0.18, 0.1]), { traje: 'vestido' }),
    noemi: tun('Noemi', [0.55, 0.5, 0.45], P[1], 'coque', BR, { manto: [0.4, 0.35, 0.3] }),
  });
  // os arquétipos do roteirista (arq_*) também
  Object.entries(U.personagem.ELENCO).forEach(([k, t]) => { if (/^arq_/.test(k) && t.estilo === 'cabecudo') { t.estilo = 'pro'; t.cab = 'topete'; } });
})(window.UMBRA = window.UMBRA || {});
