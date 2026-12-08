/** UMBRA Motor — personagem cartoon com roupa, acessórios e expressões (porte de personagem.py). */
(function (U) {
  'use strict';
  const { rad, clareia, escurece } = U.util;
  const TORSO = 112, CABECA = 64, BRACO = 58, ANTEBRACO = 54, COXA = 70, CANELA = 66;
  const ROUPAS = { azul: [0.2, 0.42, 0.86], vermelho: [0.82, 0.2, 0.2], verde: [0.2, 0.62, 0.36], laranja: [0.95, 0.5, 0.14], bege: [0.83, 0.71, 0.5], roxo: [0.49, 0.36, 0.9], cinza: [0.45, 0.47, 0.52], amarelo: [0.97, 0.78, 0.2], branco: [0.93, 0.93, 0.95] };
  const CALCAS = { jeans: [0.22, 0.3, 0.48], marrom: [0.45, 0.32, 0.22], preta: [0.15, 0.15, 0.17], bege: [0.75, 0.66, 0.5], verde: [0.3, 0.38, 0.24] };
  const ELENCO = {
    heroi: { roupa: 'azul', calca: 'bege', acessorio: 'bandana', cor_acessorio: [0.86, 0.15, 0.15] },
    amigo: { roupa: 'laranja', calca: 'jeans', acessorio: 'bone', cor_acessorio: [0.86, 0.15, 0.15] },
    sabio: { roupa: 'bege', calca: 'marrom', acessorio: 'chapeu', cor_acessorio: [0.85, 0.7, 0.42] },
    cientista: { roupa: 'branco', calca: 'preta', acessorio: 'oculos', cor_acessorio: [0.2, 0.75, 0.85] },
    aventureira: { roupa: 'verde', calca: 'marrom', acessorio: 'gorro', cor_acessorio: [0.97, 0.78, 0.2] },
    vilao: { roupa: 'vermelho', calca: 'preta', acessorio: 'nenhum', cor_acessorio: [0, 0, 0] },
  };
  const ponto = (x, y, a, l) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l];

  function tubo(ctx, pts, larg, cor) {
    ctx.set_line_cap(1); ctx.set_line_join(1);
    for (const [w, c] of [[larg + 6, escurece(cor, 0.55)], [larg, cor]]) {
      ctx.set_line_width(w); ctx.set_source_rgb(...c);
      ctx.move_to(...pts[0]); for (const p of pts.slice(1)) ctx.line_to(...p); ctx.stroke();
    }
    ctx.set_line_width(larg * 0.28); ctx.set_source_rgba(1, 1, 1, 0.28);
    ctx.move_to(pts[0][0] - larg * 0.18, pts[0][1]); for (const p of pts.slice(1)) ctx.line_to(p[0] - larg * 0.18, p[1]); ctx.stroke();
  }

  function desenhar(ctx, x, y, s, pose, traje, emocao = 'neutro', olhar = 1, fala = 0) {
    traje = traje || ELENCO.heroi;
    const roupa = typeof traje.roupa === 'string' ? ROUPAS[traje.roupa] : traje.roupa;
    const calca = CALCAS[traje.calca] || CALCAS.jeans;
    const pele = [0.06, 0.06, 0.07];
    ctx.save();
    const t = rad(pose.tronco);
    const ombro = [x + Math.sin(t) * TORSO * s * 0.86, y - Math.cos(t) * TORSO * s * 0.86];
    const pesc = [x + Math.sin(t) * TORSO * s, y - Math.cos(t) * TORSO * s];
    const ch = rad(pose.tronco + pose.cabeca * 0.6);
    const centro = [pesc[0] + Math.sin(ch) * CABECA * s * 0.92, pesc[1] - Math.cos(ch) * CABECA * s * 0.92];
    const perna = (a1, a2) => {
      const j = ponto(x, y, a1, COXA * s), p = ponto(j[0], j[1], a1 + a2, CANELA * s);
      tubo(ctx, [[x, y], j, p], 24 * s, calca);
      ctx.save(); ctx.translate(p[0] + 8 * s * olhar, p[1] + 4 * s); ctx.scale(1, 0.55); ctx.arc(0, 0, 17 * s, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(0.08, 0.08, 0.09); ctx.fill();
    };
    const braco = (a1, a2) => {
      const cot = ponto(ombro[0], ombro[1], a1, BRACO * s), mao = ponto(cot[0], cot[1], a1 + a2, ANTEBRACO * s);
      tubo(ctx, [ombro, cot], 22 * s, roupa); tubo(ctx, [cot, mao], 13 * s, pele);
      ctx.arc(mao[0], mao[1], 13 * s, 0, 2 * Math.PI); ctx.set_source_rgb(...pele); ctx.fill_preserve();
      ctx.set_source_rgba(1, 1, 1, 0.18); ctx.set_line_width(2 * s); ctx.stroke();
    };
    perna(pose.pa, pose.ja); perna(pose.pb, pose.jb); braco(pose.ba, pose.aa);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t);
    const w0 = 46 * s, w1 = 54 * s, h = TORSO * s;
    ctx.new_path();
    ctx.move_to(-w0, -h + 14 * s); ctx.curve_to(-w0, -h - 4 * s, w0, -h - 4 * s, w0, -h + 14 * s);
    ctx.line_to(w1, -6 * s); ctx.curve_to(w1, 14 * s, -w1, 14 * s, -w1, -6 * s); ctx.close_path();
    const g = ctx.linear(-w1, 0, w1, 0);
    g.add_color_stop_rgb(0, ...clareia(roupa, 0.25)); g.add_color_stop_rgb(0.55, ...roupa); g.add_color_stop_rgb(1, ...escurece(roupa, 0.25));
    ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(roupa, 0.55)); ctx.set_line_width(3 * s); ctx.stroke();
    ctx.move_to(-16 * s, -h + 2 * s); ctx.line_to(0, -h + 26 * s); ctx.line_to(16 * s, -h + 2 * s); ctx.close_path();
    ctx.set_source_rgb(...pele); ctx.fill();
    ctx.restore();
    braco(pose.bb, pose.ab);
    cabeca(ctx, centro, s, traje, emocao, olhar, fala);
    ctx.restore();
  }

  function cabeca(ctx, c, s, traje, emocao, olhar, fala) {
    const [cx, cy] = c, r = CABECA * s;
    const g = ctx.radial(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.add_color_stop_rgb(0, 0.32, 0.32, 0.36); g.add_color_stop_rgb(0.45, 0.09, 0.09, 0.1); g.add_color_stop_rgb(1, 0.03, 0.03, 0.04);
    ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.set_source(g); ctx.fill();
    const ac = traje.acessorio || 'nenhum', cor = traje.cor_acessorio || [0.86, 0.15, 0.15];
    if (['bandana', 'gorro', 'bone', 'chapeu'].includes(ac)) topo(ctx, cx, cy, r, s, ac, cor, olhar);
    const ox = olhar * 6 * s;
    const k = { surpreso: 1.18, assustado: 1.22, feliz: 1, triste: 0.92 }[emocao] || 1;
    for (const dx of [-23, 23]) {
      const ex = cx + dx * s + ox, ey = cy - 4 * s;
      ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.18 * k); ctx.arc(0, 0, 17 * s * k, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(0.97, 0.97, 0.97); ctx.fill();
      ctx.arc(ex + olhar * 5 * s, ey + 3 * s, 8 * s, 0, 2 * Math.PI); ctx.set_source_rgb(0.04, 0.04, 0.05); ctx.fill();
      ctx.arc(ex + olhar * 5 * s - 3 * s, ey, 2.6 * s, 0, 2 * Math.PI); ctx.set_source_rgb(1, 1, 1); ctx.fill();
      const incl = ({ triste: -0.35, assustado: -0.3, feliz: 0.12 }[emocao] || 0) * (dx < 0 ? 1 : -1);
      ctx.save(); ctx.translate(ex, ey - 30 * s * k); ctx.rotate(incl); ctx.rectangle(-14 * s, -3.5 * s, 28 * s, 7 * s); ctx.restore();
      ctx.set_source_rgb(0.92, 0.92, 0.94); ctx.fill();
    }
    if (ac === 'oculos') {
      for (const dx of [-23, 23]) {
        ctx.arc(cx + dx * s + ox, cy - 4 * s, 20 * s, 0, 2 * Math.PI);
        ctx.set_source_rgba(...cor, 0.55); ctx.fill_preserve(); ctx.set_source_rgb(0.75, 0.75, 0.78); ctx.set_line_width(4 * s); ctx.stroke();
      }
    }
    const my = cy + 30 * s;
    ctx.set_source_rgb(0.97, 0.97, 0.97);
    if (emocao === 'surpreso' || emocao === 'assustado' || fala > 0.35) {
      ctx.save(); ctx.translate(cx + ox, my); ctx.scale(1, 0.6 + (fala > 0.35 ? fala : 0.6)); ctx.arc(0, 0, 9 * s, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(0.55, 0.12, 0.16); ctx.fill();
    } else if (emocao === 'triste') {
      ctx.set_line_width(5 * s); ctx.arc(cx + ox, my + 12 * s, 13 * s, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
    } else {
      ctx.move_to(cx + ox - 16 * s, my - 4 * s); ctx.curve_to(cx + ox - 8 * s, my + 9 * s, cx + ox + 8 * s, my + 9 * s, cx + ox + 16 * s, my - 4 * s);
      ctx.close_path(); ctx.fill();
    }
  }

  function topo(ctx, cx, cy, r, s, tipo, cor, olhar) {
    const escuro = escurece(cor, 0.4);
    if (tipo === 'bandana') {
      ctx.save(); ctx.arc(cx, cy, r + 1, 0, 2 * Math.PI); ctx.clip();
      ctx.rectangle(cx - r - 2, cy - r * 0.96, 2 * r + 4, r * 0.34); ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore();
      const kx = cx - olhar * r * 0.95, ky = cy - r * 0.78;
      for (const ang of [-0.5, 0.25]) {
        ctx.save(); ctx.translate(kx, ky); ctx.rotate(ang * -olhar + (olhar > 0 ? 0 : Math.PI));
        ctx.move_to(0, -6 * s); ctx.line_to(-44 * s, -18 * s); ctx.line_to(-34 * s, 2 * s); ctx.line_to(-46 * s, 16 * s); ctx.line_to(0, 8 * s); ctx.close_path();
        ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...escuro); ctx.set_line_width(2.5 * s); ctx.stroke(); ctx.restore();
      }
    } else if (tipo === 'bone') {
      ctx.arc(cx, cy - r * 0.2, r * 0.98, Math.PI, 2 * Math.PI); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.save(); ctx.translate(cx + olhar * r * 0.75, cy - r * 0.22); ctx.scale(1, 0.3); ctx.arc(0, 0, r * 0.62, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(...escuro); ctx.fill();
      ctx.rectangle(cx - r * 0.5, cy - r * 0.75, r * 0.7, r * 0.16); ctx.set_source_rgb(0.97, 0.97, 0.97); ctx.fill();
    } else if (tipo === 'gorro') {
      ctx.arc(cx, cy - r * 0.25, r, Math.PI, 2 * Math.PI); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(cx - r * 1.04, cy - r * 0.42, r * 2.08, r * 0.26); ctx.set_source_rgb(...escurece(cor, 0.2)); ctx.fill();
      ctx.arc(cx, cy - r * 1.3, r * 0.22, 0, 2 * Math.PI); ctx.set_source_rgb(0.95, 0.92, 0.85); ctx.fill();
    } else if (tipo === 'chapeu') {
      ctx.save(); ctx.translate(cx, cy - r * 0.55); ctx.scale(1, 0.22); ctx.arc(0, 0, r * 1.6, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(...escuro); ctx.fill();
      ctx.rectangle(cx - r * 0.78, cy - r * 1.35, r * 1.56, r * 0.8); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(cx - r * 0.78, cy - r * 0.78, r * 1.56, r * 0.16); ctx.set_source_rgb(0.42, 0.26, 0.16); ctx.fill();
    }
  }
  U.personagem = { ELENCO, ROUPAS, desenhar, COXA, CANELA };
})(window.UMBRA = window.UMBRA || {});
