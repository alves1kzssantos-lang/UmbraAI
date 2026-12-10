/**
 * UMBRA · Estilos de personagem (skins)
 *
 * Todos usam o mesmo esqueleto e as mesmas poses do motor, então andam, apontam, falam e reagem igual,
 * mas cada estilo tem um desenho completamente diferente — os formatos que mais aparecem nos canais dark:
 *  bolinha (o clássico do UMBRA) · ese (cabeça branca e moletom) · palito · sombra (silhueta com olhos que brilham)
 *  · cabecudo (rosto com pele e cabelo) · pixel (8 bits) · blob (gelatina) · robo · alien
 */
(function (U) {
  'use strict';
  const { rad, clareia, escurece } = U.util;
  const TORSO = 112, CABECA = 64, BRACO = 58, ANTEBRACO = 54, COXA = 70, CANELA = 66, PI = Math.PI;
  const ponto = (x, y, a, l) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l];
  const ROUPA = t => typeof t.roupa === 'string' ? (U.personagem.ROUPAS[t.roupa] || [0.3, 0.5, 0.9]) : (t.roupa || [0.3, 0.5, 0.9]);

  function esqueleto(x, y, s, pose) {
    const t = rad(pose.tronco), ch = rad(pose.tronco + pose.cabeca * 0.6);
    const ombro = [x + Math.sin(t) * TORSO * s * 0.86, y - Math.cos(t) * TORSO * s * 0.86];
    const pesc = [x + Math.sin(t) * TORSO * s, y - Math.cos(t) * TORSO * s];
    const centro = [pesc[0] + Math.sin(ch) * CABECA * s * 0.92, pesc[1] - Math.cos(ch) * CABECA * s * 0.92];
    const perna = (a1, a2) => { const j = ponto(x, y, a1, COXA * s); return [[x, y], j, ponto(j[0], j[1], a1 + a2, CANELA * s)]; };
    const braco = (a1, a2) => { const c = ponto(ombro[0], ombro[1], a1, BRACO * s); return [ombro, c, ponto(c[0], c[1], a1 + a2, ANTEBRACO * s)]; };
    return { t, ch, ombro, pesc, centro, pA: perna(pose.pa, pose.ja), pB: perna(pose.pb, pose.jb), bA: braco(pose.ba, pose.aa), bB: braco(pose.bb, pose.ab) };
  }
  function linha(ctx, pts, w, cor, contorno = null) {
    ctx.set_line_cap(1); ctx.set_line_join(1);
    if (contorno) { ctx.set_line_width(w + contorno[1]); ctx.set_source_rgb(...contorno[0]); ctx.move_to(...pts[0]); pts.slice(1).forEach(p => ctx.line_to(...p)); ctx.stroke(); }
    ctx.set_line_width(w); ctx.set_source_rgb(...cor); ctx.move_to(...pts[0]); pts.slice(1).forEach(p => ctx.line_to(...p)); ctx.stroke();
  }
  function bola(ctx, x, y, r, cor) { ctx.arc(x, y, r, 0, 2 * PI); ctx.set_source_rgb(...cor); ctx.fill(); }
  /** boca e olhos simples, usados por vários estilos */
  function rostoSimples(ctx, cx, cy, r, s, emocao, olhar, fala, tinta, opt = {}) {
    const ox = olhar * r * 0.12, k = { surpreso: 1.25, assustado: 1.3, triste: 0.9 }[emocao] || 1, ey = cy - r * (opt.altura || 0.08), pis = 1 - 0.9 * (U._piscar || 0);
    for (const dx of [-1, 1]) {
      const ex = cx + dx * r * (opt.sep || 0.32) + ox;
      if (opt.olhos === 'oval') { ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.35 * k * pis); ctx.arc(0, 0, r * 0.13, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...tinta); ctx.fill(); }
      else if (opt.tam !== 0) { ctx.save(); ctx.translate(ex, ey); ctx.scale(1, pis); ctx.arc(0, 0, r * (opt.tam || 0.09) * k, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...tinta); ctx.fill(); }
      if (opt.brilho) bola(ctx, ex - r * 0.03, ey - r * 0.05, r * 0.035, [1, 1, 1]);
      if (emocao === 'triste' || emocao === 'assustado' || emocao === 'bravo') {
        const inc = (emocao === 'bravo' ? 0.4 : -0.35) * dx; ctx.save(); ctx.translate(ex, ey - r * 0.26); ctx.rotate(inc); ctx.rectangle(-r * 0.14, -r * 0.03, r * 0.28, r * 0.06); ctx.restore(); ctx.set_source_rgb(...tinta); ctx.fill();
      }
    }
    const my = cy + r * (opt.boca || 0.38);
    if (fala > 0.3 || emocao === 'surpreso' || emocao === 'assustado') { ctx.save(); ctx.translate(cx + ox, my); ctx.scale(1, 0.55 + Math.max(fala, 0.5) * 0.7); ctx.arc(0, 0, r * 0.12, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...(opt.bocaCor || tinta)); ctx.fill(); }
    else if (emocao === 'triste') { ctx.arc(cx + ox, my + r * 0.16, r * 0.2, PI * 1.2, PI * 1.8); ctx.set_source_rgb(...tinta); ctx.set_line_width(r * 0.06); ctx.stroke(); }
    else { ctx.arc(cx + ox, my - r * 0.12, r * 0.22, PI * 0.2, PI * 0.8); ctx.set_source_rgb(...tinta); ctx.set_line_width(r * 0.065); ctx.set_line_cap(1); ctx.stroke(); }
  }

  const SKINS = {
    /** Cartoon com contorno grosso: cabeça clara com topete, sobrancelhas fortes, moletom com capuz (estilo dos canais "E se?" grandes). */
    tinta(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), cor = ROUPA(tr), K = [0.07, 0.06, 0.07], lw = 5 * s, pele = tr.pele || [0.99, 0.91, 0.78];
      const calca = (U.personagem.CALCAS || {})[tr.calca] || [0.2, 0.21, 0.26];
      const perna = p => { linha(ctx, p, 17 * s, calca, [K, lw * 2]); const [fx, fy] = p[2];
        ctx.save(); ctx.translate(fx + 9 * s * ol, fy + 4 * s); U.util.rrect(ctx, -22 * s, -11 * s, 44 * s, 22 * s, 10 * s); ctx.set_source_rgb(0.97, 0.97, 0.98); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke();
        ctx.rectangle(-22 * s, 5 * s, 44 * s, 5 * s); ctx.set_source_rgb(...(tr.sola || cor)); ctx.fill(); ctx.restore(); };
      perna(E.pA); perna(E.pB);
      const braco = b => { linha(ctx, [b[0], b[1], b[2]], 19 * s, cor, [K, lw * 2]); ctx.arc(b[2][0], b[2][1], 12 * s, 0, 2 * PI); ctx.set_source_rgb(...pele); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke(); };
      braco(E.bA);
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = TORSO * s;
      ctx.move_to(-38 * s, -h + 6 * s); ctx.curve_to(-54 * s, -h * 0.45, -52 * s, -4 * s, -46 * s, 12 * s); ctx.line_to(46 * s, 12 * s); ctx.curve_to(52 * s, -4 * s, 54 * s, -h * 0.45, 38 * s, -h + 6 * s); ctx.close_path();
      const g = ctx.linear(-50 * s, 0, 50 * s, 0); g.add_color_stop_rgb(0, ...clareia(cor, 0.18)); g.add_color_stop_rgb(1, ...escurece(cor, 0.12)); ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke();
      U.util.rrect(ctx, -26 * s, -h * 0.4, 52 * s, 30 * s, 8 * s); ctx.set_source_rgb(...escurece(cor, 0.12)); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke();
      ctx.move_to(-34 * s, -h + 10 * s); ctx.curve_to(-20 * s, -h + 34 * s, 20 * s, -h + 34 * s, 34 * s, -h + 10 * s); ctx.set_source_rgb(...escurece(cor, 0.2)); ctx.set_line_width(9 * s); ctx.stroke(); // gola do capuz
      for (const l of [-1, 1]) { ctx.move_to(l * 11 * s, -h + 24 * s); ctx.line_to(l * 13 * s, -h * 0.52); ctx.set_source_rgb(...K); ctx.set_line_width(6 * s); ctx.set_line_cap(1); ctx.stroke(); ctx.move_to(l * 11 * s, -h + 24 * s); ctx.line_to(l * 13 * s, -h * 0.52); ctx.set_source_rgb(0.97, 0.97, 0.97); ctx.set_line_width(3 * s); ctx.stroke(); }
      ctx.restore();
      const [cx, cy] = E.centro, r = CABECA * s * 1.12, ac = tr.acessorio || 'nenhum';
      // cabeça
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 1.02); ctx.arc(0, 0, r, 0, 2 * PI); ctx.restore();
      const gp = ctx.radial(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1); gp.add_color_stop_rgb(0, ...clareia(pele, 0.5)); gp.add_color_stop_rgb(1, ...escurece(pele, 0.08));
      ctx.set_source(gp); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw); ctx.stroke();
      if (ac === 'nenhum' || ac === 'oculos' || ac === 'capacete' || ac === 'fones') { // topete (fones vão por cima)
        const t = tr.cabelo || [0.12, 0.1, 0.1];
        ctx.move_to(cx - r * 0.18, cy - r * 0.92); ctx.curve_to(cx - r * 0.3, cy - r * 1.45, cx - r * 0.05, cy - r * 1.5, cx + r * 0.02, cy - r * 1.25);
        ctx.curve_to(cx + r * 0.12, cy - r * 1.62, cx + r * 0.42, cy - r * 1.4, cx + r * 0.26, cy - r * 0.94); ctx.close_path(); ctx.set_source_rgb(...t); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.8); ctx.stroke(); }
      if (!(ac === 'nenhum' || ac === 'oculos' || ac === 'capacete')) U.personagem.topo(ctx, cx, cy, r, s, ac, tr.cor_acessorio || [0.86, 0.15, 0.15], ol);
      // rosto expressivo
      const ox = ol * r * 0.1, pis = 1 - 0.92 * (U._piscar || 0), conf = em === 'feliz' || em === 'neutro' || em === 'pensando';
      const abre = em === 'surpreso' || em === 'assustado' ? 1.3 : conf ? 0.72 : 1;
      for (const dx of [-1, 1]) { const ex = cx + dx * r * 0.32 + ox, ey = cy - r * 0.02;
        ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.1 * abre * pis); ctx.arc(0, 0, r * 0.19, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(1, 1, 1); ctx.fill();
        ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.1 * abre * pis); ctx.arc(0, 0, r * 0.19, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke();
        if (pis > 0.35) { bola(ctx, ex + ol * r * 0.07, ey + r * 0.03, r * 0.085, K); bola(ctx, ex + ol * r * 0.04, ey - r * 0.01, r * 0.03, [1, 1, 1]); }
        if (conf && pis > 0.35) { ctx.save(); ctx.translate(ex, ey); ctx.rectangle(-r * 0.22, -r * 0.24, r * 0.44, r * 0.2); ctx.restore(); ctx.set_source_rgb(...pele); ctx.fill(); ctx.move_to(ex - r * 0.2, ey - r * 0.05); ctx.line_to(ex + r * 0.2, ey - r * 0.05); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.8); ctx.stroke(); }
        const inc = ({ feliz: -0.25, neutro: -0.22, pensando: 0.2, triste: 0.35, assustado: 0.3, surpreso: 0.1, bravo: -0.45 }[em] || -0.2) * dx;
        ctx.save(); ctx.translate(ex, ey - r * (conf ? 0.26 : 0.34)); ctx.rotate(inc); U.util.rrect(ctx, -r * 0.2, -r * 0.05, r * 0.4, r * 0.1, r * 0.05); ctx.restore(); ctx.set_source_rgb(...K); ctx.fill(); }
      const my = cy + r * 0.46;
      if (fa > 0.3 || em === 'surpreso' || em === 'assustado') { ctx.save(); ctx.translate(cx + ox, my); ctx.scale(1.1, 0.5 + Math.max(fa, 0.55) * 0.7); ctx.arc(0, 0, r * 0.14, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.45, 0.06, 0.1); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.7); ctx.stroke(); }
      else if (em === 'triste') { ctx.arc(cx + ox, my + r * 0.14, r * 0.17, PI * 1.2, PI * 1.8); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.9); ctx.stroke(); }
      else { ctx.move_to(cx + ox - r * 0.18, my - r * 0.04); ctx.curve_to(cx + ox - r * 0.05, my + r * 0.06, cx + ox + r * 0.12, my + r * 0.04, cx + ox + r * 0.22, my - r * 0.1); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.9); ctx.set_line_cap(1); ctx.stroke(); }
      if (ac === 'oculos') { for (const dx of [-1, 1]) { ctx.arc(cx + dx * r * 0.32 + ox, cy, r * 0.25, 0, 2 * PI); ctx.set_source_rgba(...(tr.cor_acessorio || [0.2, 0.2, 0.25]), 0.35); ctx.fill_preserve(); ctx.set_source_rgb(...K); ctx.set_line_width(lw * 0.8); ctx.stroke(); } }
      if (ac === 'capacete') { ctx.arc(cx, cy, r * 1.32, 0, 2 * PI); ctx.set_source_rgba(0.55, 0.8, 1, 0.16); ctx.fill(); ctx.arc(cx, cy, r * 1.32, 0, 2 * PI); ctx.set_source_rgb(0.92, 0.93, 0.96); ctx.set_line_width(10 * s); ctx.stroke(); }
      braco(E.bB);
    },
    /** “E se?”: cabeça branca grande, moletom com capuz, pernas finas */
    ese(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), cor = ROUPA(tr), tinta = [0.08, 0.08, 0.1], r = CABECA * s * 1.1;
      [E.pA, E.pB].forEach(p => { linha(ctx, p, 12 * s, [0.16, 0.17, 0.22]); ctx.save(); ctx.translate(p[2][0] + 7 * s * ol, p[2][1] + 3 * s); ctx.scale(1, 0.5); ctx.arc(0, 0, 15 * s, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.95, 0.95, 0.97); ctx.fill(); });
      linha(ctx, E.bA, 16 * s, escurece(cor, 0.15)); bola(ctx, E.bA[2][0], E.bA[2][1], 10 * s, [0.98, 0.95, 0.9]);
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = TORSO * s;
      ctx.move_to(-40 * s, -h + 10 * s); ctx.curve_to(-52 * s, -h * 0.4, -50 * s, 0, -44 * s, 8 * s); ctx.line_to(44 * s, 8 * s); ctx.curve_to(50 * s, 0, 52 * s, -h * 0.4, 40 * s, -h + 10 * s); ctx.close_path();
      ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(cor, 0.4)); ctx.set_line_width(3 * s); ctx.stroke();
      ctx.rectangle(-22 * s, -h * 0.42, 44 * s, 26 * s); ctx.set_source_rgb(...escurece(cor, 0.15)); ctx.fill(); // bolso
      for (const l of [-1, 1]) { ctx.move_to(l * 10 * s, -h + 12 * s); ctx.line_to(l * 12 * s, -h * 0.55); } ctx.set_source_rgb(0.95, 0.95, 0.97); ctx.set_line_width(3 * s); ctx.stroke(); // cordões
      ctx.restore();
      const [cx, cy] = E.centro;
      ctx.save(); ctx.translate(cx, cy + r * 0.2); ctx.scale(1, 0.75); ctx.arc(0, 0, r * 1.08, PI * 0.9, PI * 2.1); ctx.restore(); ctx.set_source_rgb(...escurece(cor, 0.2)); ctx.fill(); // capuz atrás
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 1.06); ctx.arc(0, 0, r, 0, 2 * PI); ctx.restore();
      const g = ctx.radial(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r * 1.05); g.add_color_stop_rgb(0, 1, 1, 1); g.add_color_stop_rgb(1, 0.86, 0.87, 0.9);
      ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(0.7, 0.7, 0.75); ctx.set_line_width(2.5 * s); ctx.stroke();
      rostoSimples(ctx, cx, cy, r, s, em, ol, fa, tinta, { olhos: 'oval', sep: 0.3, brilho: true, bocaCor: [0.6, 0.15, 0.2] });
      linha(ctx, E.bB, 16 * s, cor); bola(ctx, E.bB[2][0], E.bB[2][1], 10 * s, [0.98, 0.95, 0.9]);
    },
    /** palito clássico */
    palito(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), tinta = tr.tinta || [0.08, 0.08, 0.1], cor = ROUPA(tr), w = 9 * s;
      [E.pA, E.pB, E.bA].forEach(p => linha(ctx, p, w, tinta));
      linha(ctx, [[x, y], E.pesc], w, tinta);
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); ctx.move_to(-18 * s, -TORSO * s * 0.55); ctx.line_to(18 * s, -TORSO * s * 0.55); ctx.restore(); // gravata/faixa da cor
      ctx.set_source_rgb(...cor); ctx.set_line_width(7 * s); ctx.stroke();
      linha(ctx, E.bB, w, tinta);
      const [cx, cy] = E.centro, r = CABECA * s * 0.92; ctx.arc(cx, cy, r, 0, 2 * PI); ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(...tinta); ctx.set_line_width(w); ctx.stroke();
      rostoSimples(ctx, cx, cy, r, s, em, ol, fa, tinta, { sep: 0.3, tam: 0.1 });
    },
    /** silhueta sombria com olhos que brilham */
    sombra(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), preto = [0.02, 0.02, 0.03], luz = tr.cor_acessorio || [1, 0.2, 0.25];
      const contorno = [luz.map(v => v * 0.75), 6 * s];
      [E.pA, E.pB, E.bA].forEach(p => linha(ctx, p, 20 * s, preto, contorno));
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = TORSO * s;
      ctx.move_to(-44 * s, -h + 8 * s); ctx.curve_to(-58 * s, -h * 0.3, -60 * s, 10 * s, -52 * s, 24 * s); ctx.line_to(52 * s, 24 * s); ctx.curve_to(60 * s, 10 * s, 58 * s, -h * 0.3, 44 * s, -h + 8 * s); ctx.close_path();
      ctx.set_source_rgb(...preto); ctx.fill_preserve(); ctx.set_source_rgb(...contorno[0]); ctx.set_line_width(4 * s); ctx.stroke(); ctx.restore();
      linha(ctx, E.bB, 20 * s, preto, contorno);
      const [cx, cy] = E.centro, r = CABECA * s;
      ctx.move_to(cx - r * 1.05, cy + r * 0.7); ctx.curve_to(cx - r * 1.2, cy - r * 1.3, cx + r * 1.2, cy - r * 1.3, cx + r * 1.05, cy + r * 0.7); ctx.close_path(); // capuz pontudo
      ctx.set_source_rgb(...preto); ctx.fill_preserve(); ctx.set_source_rgb(...contorno[0]); ctx.set_line_width(4 * s); ctx.stroke();
      const ox = ol * r * 0.1, aberto = em === 'surpreso' || em === 'assustado' ? 1.3 : 1;
      for (const dx of [-1, 1]) { const ex = cx + dx * r * 0.3 + ox, ey = cy - r * 0.05;
        const g = ctx.radial(ex, ey, 0, ex, ey, r * 0.45); g.add_color_stop_rgba(0, ...luz, 0.8); g.add_color_stop_rgba(1, ...luz, 0); ctx.set_source(g); ctx.arc(ex, ey, r * 0.45, 0, 2 * PI); ctx.fill();
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(dx * (em === 'bravo' ? 0.35 : 0.15)); ctx.scale(1.5, 0.55 * aberto); ctx.arc(0, 0, r * 0.11, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(...clareia(luz, 0.6)); ctx.fill(); }
      if (fa > 0.3) { ctx.save(); ctx.translate(cx + ox, cy + r * 0.42); ctx.scale(1.6, fa); ctx.arc(0, 0, r * 0.08, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(...luz, 0.7); ctx.fill(); }
    },
    /** rosto com pele, cabelo e camiseta (estilo animação de curiosidades) */
    cabecudo(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), cor = ROUPA(tr), pele = tr.pele || [0.98, 0.8, 0.66], cab = tr.cor_acessorio || [0.25, 0.16, 0.1], calca = (U.personagem.CALCAS || {})[tr.calca] || [0.22, 0.3, 0.48];
      [E.pA, E.pB].forEach(p => { linha(ctx, p, 22 * s, calca, [escurece(calca, 0.5), 5 * s]); ctx.save(); ctx.translate(p[2][0] + 9 * s * ol, p[2][1] + 4 * s); ctx.scale(1, 0.55); ctx.arc(0, 0, 17 * s, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.95, 0.95, 0.97); ctx.fill(); });
      const braco = b => { linha(ctx, [b[0], b[1]], 20 * s, cor, [escurece(cor, 0.45), 5 * s]); linha(ctx, [b[1], b[2]], 13 * s, pele, [escurece(pele, 0.35), 4 * s]); bola(ctx, b[2][0], b[2][1], 12 * s, pele); };
      braco(E.bA);
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = TORSO * s;
      U.util.rrect(ctx, -46 * s, -h, 92 * s, h + 10 * s, 26 * s); ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(cor, 0.45)); ctx.set_line_width(4 * s); ctx.stroke();
      ctx.restore();
      braco(E.bB);
      const [cx, cy] = E.centro, r = CABECA * s * 1.18;
      for (const l of [-1, 1]) bola(ctx, cx + l * r * 0.97, cy + r * 0.05, r * 0.2, escurece(pele, 0.08));
      ctx.arc(cx, cy, r, 0, 2 * PI); ctx.set_source_rgb(...pele); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(pele, 0.35)); ctx.set_line_width(3.5 * s); ctx.stroke();
      ctx.move_to(cx - r * 1.02, cy - r * 0.05); ctx.curve_to(cx - r * 1.1, cy - r * 1.35, cx + r * 1.1, cy - r * 1.35, cx + r * 1.02, cy - r * 0.05);
      ctx.curve_to(cx + r * 0.7, cy - r * 0.6, cx - r * 0.2, cy - r * 0.75, cx - r * 1.02, cy - r * 0.05); ctx.set_source_rgb(...cab); ctx.fill();
      const ox = ol * r * 0.1, k = { surpreso: 1.25, assustado: 1.3 }[em] || 1;
      for (const dx of [-1, 1]) { const ex = cx + dx * r * 0.33 + ox, ey = cy + r * 0.02;
        const pis = 1 - 0.92 * (U._piscar || 0);
        if (pis > 0.3) { ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.15 * k * pis); ctx.arc(0, 0, r * 0.2, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(1, 1, 1); ctx.fill();
        bola(ctx, ex + ol * r * 0.05, ey + r * 0.02, r * 0.11, tr.olhos || [0.3, 0.2, 0.12]); bola(ctx, ex + ol * r * 0.05, ey + r * 0.02, r * 0.055, [0.05, 0.05, 0.06]); bola(ctx, ex + ol * r * 0.02, ey - r * 0.03, r * 0.03, [1, 1, 1]); }
        else { ctx.move_to(ex - r * 0.18, ey); ctx.curve_to(ex - r * 0.06, ey + r * 0.07, ex + r * 0.06, ey + r * 0.07, ex + r * 0.18, ey); ctx.set_source_rgb(...escurece(pele, 0.5)); ctx.set_line_width(r * 0.045); ctx.set_line_cap(1); ctx.stroke(); }
        const inc = ({ triste: -0.3, assustado: -0.3, bravo: 0.35 }[em] || 0) * -dx; ctx.save(); ctx.translate(ex, ey - r * 0.34 * k); ctx.rotate(inc); U.util.rrect(ctx, -r * 0.17, -r * 0.04, r * 0.34, r * 0.08, r * 0.04); ctx.restore(); ctx.set_source_rgb(...escurece(cab, 0.2)); ctx.fill(); }
      const my = cy + r * 0.48;
      if (fa > 0.3 || em === 'surpreso' || em === 'assustado') { ctx.save(); ctx.translate(cx + ox, my); ctx.scale(1, 0.5 + Math.max(fa, 0.5) * 0.7); ctx.arc(0, 0, r * 0.14, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.5, 0.1, 0.14); ctx.fill(); }
      else { ctx.arc(cx + ox, my - r * 0.14, r * 0.2, PI * 0.2, PI * 0.8); ctx.set_source_rgb(0.45, 0.15, 0.15); ctx.set_line_width(r * 0.06); ctx.set_line_cap(1); ctx.stroke(); }
    },
    /** 8 bits */
    pixel(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), cor = ROUPA(tr), px = 9 * s, calca = (U.personagem.CALCAS || {})[tr.calca] || [0.22, 0.3, 0.48], pele = tr.pele || [0.98, 0.78, 0.6];
      const q = v => Math.round(v / px) * px;
      const bloco = (pts, cor, larg) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / px));
        for (let k = 0; k <= n; k++) { const xx = q(a[0] + (b[0] - a[0]) * k / n), yy = q(a[1] + (b[1] - a[1]) * k / n); ctx.rectangle(xx - larg / 2, yy - larg / 2, larg, larg); } } ctx.set_source_rgb(...cor); ctx.fill(); };
      bloco(E.pA, calca, px * 2); bloco(E.pB, calca, px * 2); bloco([E.bA[0], E.bA[1]], cor, px * 2); bloco([E.bA[1], E.bA[2]], pele, px * 2);
      const tx = q(x), ty = q(y); ctx.rectangle(tx - px * 4, ty - q(TORSO * s), px * 8, q(TORSO * s) + px); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(tx - px * 4, ty - q(TORSO * s), px, q(TORSO * s) + px); ctx.set_source_rgb(...escurece(cor, 0.3)); ctx.fill();
      bloco([E.bB[0], E.bB[1]], cor, px * 2); bloco([E.bB[1], E.bB[2]], pele, px * 2);
      const cx = q(E.centro[0]), cy = q(E.centro[1]), r = px * 6;
      ctx.rectangle(cx - r, cy - r, 2 * r, 2 * r); ctx.set_source_rgb(...pele); ctx.fill();
      ctx.rectangle(cx - r, cy - r, 2 * r, px * 3); ctx.rectangle(cx - r, cy - r, px, px * 6); ctx.set_source_rgb(...(tr.cor_acessorio || [0.3, 0.18, 0.1])); ctx.fill();
      const ox = ol > 0 ? px : 0, alto = em === 'surpreso' || em === 'assustado' ? 2 : 1;
      for (const dx of [-2, 2]) { ctx.rectangle(cx + dx * px - px / 2 + ox - px / 2, cy - px, px, px * alto); } ctx.set_source_rgb(0.05, 0.05, 0.06); ctx.fill();
      ctx.rectangle(cx - px + ox - px / 2, cy + px * 2.5, px * 2, fa > 0.3 ? px * 1.5 : px * 0.6); ctx.set_source_rgb(0.4, 0.1, 0.1); ctx.fill();
    },
    /** gelatina: corpo e cabeça num formato só */
    blob(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), cor = ROUPA(tr), esc = escurece(cor, 0.4);
      [E.pA, E.pB, E.bA].forEach(p => linha(ctx, p, 12 * s, esc));
      const [cx, cy] = E.centro, topo = cy - CABECA * s * 0.9, base = y + 6 * s, w = 70 * s, bal = Math.sin((pose.tronco || 0) * 0.05) * 6 * s;
      ctx.move_to(cx - w * 0.75, topo + 40 * s); ctx.curve_to(cx - w * 0.9, topo - 20 * s, cx + w * 0.9, topo - 20 * s, cx + w * 0.75, topo + 40 * s);
      ctx.curve_to(x + w * 1.05 + bal, base - 60 * s, x + w + bal, base, x, base); ctx.curve_to(x - w + bal, base, x - w * 1.05 + bal, base - 60 * s, cx - w * 0.75, topo + 40 * s); ctx.close_path();
      const g = ctx.radial(cx - w * 0.3, topo + 30 * s, 5 * s, x, (topo + base) / 2, w * 1.6); g.add_color_stop_rgb(0, ...clareia(cor, 0.45)); g.add_color_stop_rgb(0.5, ...cor); g.add_color_stop_rgb(1, ...escurece(cor, 0.3));
      ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(...esc); ctx.set_line_width(4 * s); ctx.stroke();
      ctx.save(); ctx.translate(cx - w * 0.38, topo + 26 * s); ctx.rotate(-0.5); ctx.scale(1, 0.45); ctx.arc(0, 0, 16 * s, 0, 2 * PI); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.55); ctx.fill();
      const r = CABECA * s * 1.2;
      for (const dx of [-1, 1]) { const ex = cx + dx * r * 0.3 + ol * r * 0.08, ey = topo + 52 * s; bola(ctx, ex, ey, r * 0.2, [1, 1, 1]); bola(ctx, ex + ol * r * 0.05, ey + r * 0.03, r * 0.1, [0.05, 0.05, 0.06]); bola(ctx, ex, ey - r * 0.04, r * 0.035, [1, 1, 1]); }
      rostoSimples(ctx, cx, topo + 52 * s, r, s, em, ol, fa, [0.1, 0.05, 0.06], { tam: 0, sep: 0, boca: 0.5, bocaCor: [0.45, 0.08, 0.12] });
      linha(ctx, E.bB, 12 * s, esc);
    },
    /** robô */
    robo(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), metal = [0.66, 0.7, 0.76], luz = tr.cor_acessorio || [0.2, 0.9, 1];
      [E.pA, E.pB, E.bA].forEach(p => { linha(ctx, p, 16 * s, [0.4, 0.43, 0.48], [[0.2, 0.22, 0.26], 4 * s]); p.slice(1, 2).forEach(j => bola(ctx, j[0], j[1], 9 * s, [0.3, 0.32, 0.36])); });
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = TORSO * s;
      U.util.rrect(ctx, -48 * s, -h, 96 * s, h + 8 * s, 14 * s); const g = ctx.linear(-48 * s, 0, 48 * s, 0); g.add_color_stop_rgb(0, ...clareia(metal, 0.3)); g.add_color_stop_rgb(1, ...escurece(metal, 0.35));
      ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(0.25, 0.27, 0.32); ctx.set_line_width(4 * s); ctx.stroke();
      ctx.arc(0, -h * 0.55, 14 * s, 0, 2 * PI); ctx.set_source_rgba(...luz, 0.9); ctx.fill(); ctx.arc(0, -h * 0.55, 22 * s, 0, 2 * PI); ctx.set_source_rgba(...luz, 0.25); ctx.fill();
      ctx.restore();
      linha(ctx, E.bB, 16 * s, [0.4, 0.43, 0.48], [[0.2, 0.22, 0.26], 4 * s]);
      const [cx, cy] = E.centro, r = CABECA * s;
      ctx.move_to(cx, cy - r * 0.95); ctx.line_to(cx, cy - r * 1.4); ctx.set_source_rgb(0.3, 0.32, 0.36); ctx.set_line_width(5 * s); ctx.stroke(); bola(ctx, cx, cy - r * 1.45, 9 * s, luz);
      U.util.rrect(ctx, cx - r * 1.05, cy - r * 0.95, r * 2.1, r * 1.8, r * 0.3); const g2 = ctx.linear(cx - r, cy - r, cx + r, cy + r); g2.add_color_stop_rgb(0, ...clareia(metal, 0.35)); g2.add_color_stop_rgb(1, ...escurece(metal, 0.3));
      ctx.set_source(g2); ctx.fill_preserve(); ctx.set_source_rgb(0.25, 0.27, 0.32); ctx.set_line_width(4 * s); ctx.stroke();
      U.util.rrect(ctx, cx - r * 0.82, cy - r * 0.6, r * 1.64, r * 1.0, r * 0.2); ctx.set_source_rgb(0.05, 0.07, 0.1); ctx.fill();
      const ox = ol * r * 0.08, k = em === 'surpreso' || em === 'assustado' ? 1.4 : 1;
      for (const dx of [-1, 1]) { U.util.rrect(ctx, cx + dx * r * 0.35 - r * 0.15 + ox, cy - r * 0.32 - r * 0.07 * k, r * 0.3, r * 0.14 * k * (em === 'feliz' ? 0.7 : 1), r * 0.06); ctx.set_source_rgb(...luz); ctx.fill(); }
      const bw = r * 0.5; for (let i = 0; i < 6; i++) { const hgt = fa > 0.2 ? r * 0.05 + Math.abs(Math.sin(i * 1.7 + fa * 9)) * r * 0.14 * fa : r * 0.03; ctx.rectangle(cx - bw / 2 + i * bw / 6 + ox, cy + r * 0.12 - hgt / 2, bw / 9, hgt); } ctx.set_source_rgb(...luz); ctx.fill();
    },
    /** alien clássico de mistério */
    alien(ctx, x, y, s, pose, tr, em, ol, fa) {
      const E = esqueleto(x, y, s, pose), pele = tr.pele || [0.55, 0.85, 0.5], esc = escurece(pele, 0.45), roupa = ROUPA(tr);
      [E.pA, E.pB, E.bA].forEach(p => linha(ctx, p, 11 * s, pele, [esc, 3 * s]));
      ctx.save(); ctx.translate(x, y); ctx.rotate(E.t); const h = TORSO * s;
      ctx.move_to(-28 * s, -h); ctx.curve_to(-40 * s, -h * 0.4, -36 * s, 0, -30 * s, 8 * s); ctx.line_to(30 * s, 8 * s); ctx.curve_to(36 * s, 0, 40 * s, -h * 0.4, 28 * s, -h); ctx.close_path();
      ctx.set_source_rgb(...roupa); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(roupa, 0.45)); ctx.set_line_width(3 * s); ctx.stroke(); ctx.restore();
      linha(ctx, E.bB, 11 * s, pele, [esc, 3 * s]);
      const [cx, cy] = E.centro, r = CABECA * s * 1.15;
      ctx.move_to(cx, cy + r * 0.95); ctx.curve_to(cx - r * 0.55, cy + r * 0.8, cx - r * 1.25, cy - r * 0.1, cx - r * 1.05, cy - r * 0.7);
      ctx.curve_to(cx - r * 0.8, cy - r * 1.35, cx + r * 0.8, cy - r * 1.35, cx + r * 1.05, cy - r * 0.7); ctx.curve_to(cx + r * 1.25, cy - r * 0.1, cx + r * 0.55, cy + r * 0.8, cx, cy + r * 0.95); ctx.close_path();
      const g = ctx.radial(cx - r * 0.3, cy - r * 0.5, r * 0.1, cx, cy, r * 1.2); g.add_color_stop_rgb(0, ...clareia(pele, 0.35)); g.add_color_stop_rgb(1, ...escurece(pele, 0.2));
      ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(...esc); ctx.set_line_width(3.5 * s); ctx.stroke();
      const ox = ol * r * 0.08, k = em === 'surpreso' || em === 'assustado' ? 1.2 : 1;
      for (const dx of [-1, 1]) { ctx.save(); ctx.translate(cx + dx * r * 0.42 + ox, cy - r * 0.05); ctx.rotate(dx * 0.5); ctx.scale(1, 0.55 * k); ctx.arc(0, 0, r * 0.34, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.03, 0.03, 0.05); ctx.fill();
        bola(ctx, cx + dx * r * 0.36 + ox, cy - r * 0.14, r * 0.06, [1, 1, 1]); }
      if (fa > 0.3) { ctx.save(); ctx.translate(cx + ox, cy + r * 0.55); ctx.scale(1, fa); ctx.arc(0, 0, r * 0.09, 0, 2 * PI); ctx.restore(); ctx.set_source_rgb(0.1, 0.2, 0.08); ctx.fill(); }
      else { ctx.move_to(cx - r * 0.12 + ox, cy + r * 0.55); ctx.line_to(cx + r * 0.12 + ox, cy + r * 0.55); ctx.set_source_rgb(...esc); ctx.set_line_width(3 * s); ctx.stroke(); }
    },
  };
  const NOMES = { tinta: 'Cartoon contorno', bolinha: 'Bolinha', ese: 'E se? (moletom)', palito: 'Palito', sombra: 'Sombra', cabecudo: 'Cartoon com rosto', pixel: 'Pixel 8 bits', blob: 'Gelatina', robo: 'Robô', alien: 'Alien' };

  // liga os estilos no desenho do personagem
  const original = U.personagem.desenhar;
  /** vida: respiração, balanço leve e piscar (cada personagem no seu ritmo) */
  function vida(x) {
    const t = U._t == null ? performance.now() / 1000 : U._t, sem = (Math.abs(x) * 0.013) % 7;
    const ciclo = (t + sem) % 3.6, pis = ciclo < 0.16 ? Math.sin(Math.PI * ciclo / 0.16) : (ciclo > 1.9 && ciclo < 2.02 && sem > 3.5 ? Math.sin(Math.PI * (ciclo - 1.9) / 0.12) : 0);
    return { resp: Math.sin((t + sem) * 2.1) * 0.5 + 0.5, bal: Math.sin((t + sem) * 0.9), pis };
  }
  U.personagem.desenhar = function (ctx, x, y, s, pose, traje, emocao = 'neutro', olhar = 1, fala = 0) {
    const f = traje && traje.estilo && SKINS[traje.estilo], v = vida(x), pe = y + (COXA + CANELA) * s * 0.97;
    const antes = U._piscar; U._piscar = v.pis;
    ctx.save();
    ctx.translate(x, pe); if (traje && traje.escala) ctx.scale(traje.escala, traje.escala); ctx.rotate(v.bal * 0.012 + (fala > 0.3 ? Math.sin((U._t || 0) * 9) * 0.006 : 0)); ctx.scale(1 + v.resp * 0.006, 1 + v.resp * 0.016); ctx.translate(-x, -pe);
    try { if (f) f(ctx, x, y, s, pose, traje, emocao, olhar, fala); else original(ctx, x, y, s, pose, traje, emocao, olhar, fala); }
    finally { ctx.restore(); U._piscar = antes; }
  };

  // ---------- o boneco de cabeça preta sai: todo o elenco antigo ganha rosto ----------
  const PELES = [[0.99, 0.91, 0.78], [0.96, 0.8, 0.64], [0.84, 0.62, 0.45], [0.62, 0.42, 0.29], [0.45, 0.3, 0.21]];
  const CAB = { heroi: [[0.98, 0.72, 0.1], PELES[0], [0.1, 0.08, 0.08]], amigo: [[0.2, 0.5, 0.95], PELES[2], [0.15, 0.1, 0.06]], sabio: [[0.8, 0.68, 0.48], PELES[1], [0.85, 0.85, 0.88]],
    cientista: [[0.95, 0.95, 0.97], PELES[3], [0.1, 0.08, 0.06]], aventureira: [[0.25, 0.65, 0.35], PELES[1], [0.55, 0.3, 0.1]], vilao: [[0.12, 0.12, 0.14], PELES[0], [0.08, 0.06, 0.06]],
    detetive: [[0.55, 0.45, 0.32], PELES[2], [0.1, 0.08, 0.06]], hacker: [[0.18, 0.18, 0.22], PELES[0], [0.1, 0.08, 0.06]], rei: [[0.55, 0.12, 0.2], PELES[1], [0.35, 0.22, 0.12]],
    astronauta: [[0.92, 0.93, 0.96], PELES[2], [0.1, 0.08, 0.06]], streamer: [[0.95, 0.42, 0.62], PELES[0], [0.6, 0.3, 0.9]], demonio: [[0.15, 0.08, 0.1], PELES[4], [0.1, 0.05, 0.05]],
    ninja: [[0.12, 0.12, 0.14], PELES[1], [0.08, 0.06, 0.06]], milionario: [[0.14, 0.14, 0.16], PELES[0], [0.1, 0.08, 0.06]], anime: [[1, 0.45, 0.15], PELES[1], [1, 0.8, 0.15]], empresaria: [[0.12, 0.68, 0.68], PELES[3], [0.2, 0.12, 0.08]] };
  Object.entries(CAB).forEach(([k, [roupa, pele, cabelo]]) => { const t = U.personagem.ELENCO[k]; if (!t) return; Object.assign(t, { estilo: 'tinta', roupa, pele, cabelo }); });

  // ---------- elenco novo: personagens em alta, cada um num estilo ----------
  Object.assign(U.personagem.ELENCO, {
    ese_azul: { estilo: 'ese', roupa: [0.22, 0.45, 0.9], nome: 'Léo' },
    ese_vermelho: { estilo: 'ese', roupa: [0.85, 0.22, 0.25], nome: 'Bia' },
    ese_cinza: { estilo: 'ese', roupa: [0.4, 0.42, 0.48], nome: 'Teo' },
    palito: { estilo: 'palito', roupa: 'vermelho', nome: 'Palito' },
    palito_azul: { estilo: 'palito', roupa: 'azul', nome: 'Zé' },
    sombra: { estilo: 'sombra', cor_acessorio: [1, 0.15, 0.2], nome: 'Sombra' },
    sombra_azul: { estilo: 'sombra', cor_acessorio: [0.3, 0.75, 1], nome: 'Vulto' },
    lucas: { estilo: 'cabecudo', roupa: 'azul', calca: 'jeans', cor_acessorio: [0.22, 0.14, 0.08], pele: [0.98, 0.8, 0.66], nome: 'Lucas' },
    ana: { estilo: 'cabecudo', roupa: 'rosa', calca: 'jeans', cor_acessorio: [0.55, 0.3, 0.12], pele: [0.86, 0.64, 0.48], nome: 'Ana' },
    davi: { estilo: 'cabecudo', roupa: 'amarelo', calca: 'preta', cor_acessorio: [0.08, 0.06, 0.05], pele: [0.55, 0.36, 0.24], nome: 'Davi' },
    vovo: { estilo: 'cabecudo', roupa: 'bege', calca: 'marrom', cor_acessorio: [0.85, 0.85, 0.88], pele: [0.96, 0.78, 0.66], nome: 'Vovô' },
    pixel: { estilo: 'pixel', roupa: 'verde', calca: 'jeans', cor_acessorio: [0.35, 0.2, 0.1], nome: 'Pix' },
    pixel_rosa: { estilo: 'pixel', roupa: 'rosa', calca: 'preta', cor_acessorio: [0.95, 0.85, 0.3], nome: 'Bit' },
    blob: { estilo: 'blob', roupa: [0.35, 0.85, 0.55], nome: 'Gelo' },
    blob_roxo: { estilo: 'blob', roupa: [0.6, 0.45, 1], nome: 'Bubu' },
    robo: { estilo: 'robo', cor_acessorio: [0.2, 0.9, 1], nome: 'RX-1' },
    robo_ia: { estilo: 'robo', cor_acessorio: [1, 0.55, 0.15], nome: 'Nexus' },
    alien: { estilo: 'alien', roupa: 'preto', pele: [0.55, 0.85, 0.5], nome: 'Zork' },
  });

  U.skins = { SKINS, NOMES, esqueleto };
})(window.UMBRA = window.UMBRA || {});
