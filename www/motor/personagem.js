/** UMBRA Motor — personagem cartoon com roupa, acessórios e expressões (porte de personagem.py). */
(function (U) {
  'use strict';
  const { rad, clareia, escurece } = U.util;
  const TORSO = 112, CABECA = 64, BRACO = 58, ANTEBRACO = 54, COXA = 70, CANELA = 66;
  const ROUPAS = { azul: [0.2, 0.42, 0.86], vermelho: [0.82, 0.2, 0.2], verde: [0.2, 0.62, 0.36], laranja: [0.95, 0.5, 0.14], bege: [0.83, 0.71, 0.5], roxo: [0.49, 0.36, 0.9], cinza: [0.45, 0.47, 0.52], amarelo: [0.97, 0.78, 0.2], branco: [0.93, 0.93, 0.95], preto: [0.16, 0.16, 0.19], rosa: [0.95, 0.42, 0.62], dourado: [0.9, 0.68, 0.18], marinho: [0.13, 0.2, 0.42], turquesa: [0.12, 0.68, 0.68], vinho: [0.5, 0.1, 0.18] };
  const CALCAS = { jeans: [0.22, 0.3, 0.48], marrom: [0.45, 0.32, 0.22], preta: [0.15, 0.15, 0.17], bege: [0.75, 0.66, 0.5], verde: [0.3, 0.38, 0.24], branca: [0.86, 0.86, 0.9], cinza: [0.35, 0.36, 0.4] };
  const ELENCO = {
    heroi: { nome: 'Herói', roupa: 'azul', calca: 'bege', acessorio: 'bandana', cor_acessorio: [0.86, 0.15, 0.15] },
    amigo: { nome: 'Amigo', roupa: 'laranja', calca: 'jeans', acessorio: 'bone', cor_acessorio: [0.86, 0.15, 0.15] },
    sabio: { nome: 'Professor', roupa: 'bege', calca: 'marrom', acessorio: 'chapeu', cor_acessorio: [0.85, 0.7, 0.42] },
    cientista: { nome: 'Cientista', roupa: 'branco', calca: 'preta', acessorio: 'oculos', cor_acessorio: [0.2, 0.75, 0.85] },
    aventureira: { nome: 'Aventureira', roupa: 'verde', calca: 'marrom', acessorio: 'gorro', cor_acessorio: [0.97, 0.78, 0.2] },
    vilao: { nome: 'Vilão', roupa: 'vermelho', calca: 'preta', acessorio: 'nenhum', cor_acessorio: [0, 0, 0] },
    detetive: { roupa: 'marinho', calca: 'cinza', acessorio: 'chapeu', cor_acessorio: [0.32, 0.3, 0.28], nome: 'Detetive' },
    hacker: { roupa: 'preto', calca: 'jeans', acessorio: 'capuz', cor_acessorio: [0.22, 0.22, 0.26], nome: 'Hacker' },
    rei: { roupa: 'vinho', calca: 'preta', acessorio: 'coroa', cor_acessorio: [1, 0.78, 0.2], nome: 'Rei' },
    astronauta: { roupa: 'branco', calca: 'branca', acessorio: 'capacete', cor_acessorio: [0.55, 0.8, 1], nome: 'Astronauta' },
    streamer: { roupa: 'rosa', calca: 'jeans', acessorio: 'fones', cor_acessorio: [0.15, 0.85, 0.85], nome: 'Streamer' },
    demonio: { roupa: 'preto', calca: 'preta', acessorio: 'chifres', cor_acessorio: [0.9, 0.12, 0.15], nome: 'Sombra' },
    ninja: { roupa: 'preto', calca: 'preta', acessorio: 'ninja', cor_acessorio: [0.88, 0.14, 0.18], nome: 'Ninja' },
    milionario: { roupa: 'preto', calca: 'preta', acessorio: 'cartola', cor_acessorio: [0.12, 0.12, 0.14], nome: 'Milionário' },
    anime: { roupa: 'laranja', calca: 'jeans', acessorio: 'cabelo', cor_acessorio: [1, 0.8, 0.15], nome: 'Kai' },
    empresaria: { roupa: 'turquesa', calca: 'preta', acessorio: 'coque', cor_acessorio: [0.3, 0.18, 0.1], nome: 'Empresária' },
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
    if (['bandana', 'gorro', 'bone', 'chapeu', 'capuz', 'cartola', 'coroa', 'fones', 'chifres', 'ninja', 'cabelo', 'coque'].includes(ac)) topo(ctx, cx, cy, r, s, ac, cor, olhar);
    const ox = olhar * 6 * s;
    const k = { surpreso: 1.18, assustado: 1.22, feliz: 1, triste: 0.92 }[emocao] || 1;
    for (const dx of [-23, 23]) {
      const ex = cx + dx * s + ox, ey = cy - 4 * s;
      const pis = 1 - 0.9 * (U._piscar || 0);
      ctx.save(); ctx.translate(ex, ey); ctx.scale(1, 1.18 * k * pis); ctx.arc(0, 0, 17 * s * k, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(0.97, 0.97, 0.97); ctx.fill();
      if (pis > 0.45) { ctx.save(); ctx.translate(ex + olhar * 5 * s, ey + 3 * s); ctx.scale(1, pis); ctx.arc(0, 0, 8 * s, 0, 2 * Math.PI); ctx.restore(); ctx.set_source_rgb(0.04, 0.04, 0.05); ctx.fill();
      ctx.arc(ex + olhar * 5 * s - 3 * s, ey, 2.6 * s, 0, 2 * Math.PI); ctx.set_source_rgb(1, 1, 1); ctx.fill(); }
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
    if (ac === 'capacete') { // capacete de astronauta: vidro por cima do rosto
      ctx.arc(cx, cy, r * 1.32, 0, 2 * Math.PI); ctx.set_source_rgba(...cor, 0.16); ctx.fill();
      ctx.arc(cx, cy, r * 1.32, 0, 2 * Math.PI); ctx.set_source_rgb(0.92, 0.93, 0.96); ctx.set_line_width(9 * s); ctx.stroke();
      ctx.arc(cx, cy, r * 1.32, Math.PI * 1.15, Math.PI * 1.45); ctx.set_source_rgba(1, 1, 1, 0.85); ctx.set_line_width(6 * s); ctx.stroke();
      ctx.rectangle(cx - r * 0.7, cy + r * 1.18, r * 1.4, r * 0.3); ctx.set_source_rgb(0.75, 0.77, 0.82); ctx.fill();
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
    } else if (tipo === 'capuz') {
            ctx.move_to(cx - r * 1.2, cy + r * 0.5); ctx.curve_to(cx - r * 1.35, cy - r * 1.1, cx - r * 0.5, cy - r * 1.45, cx, cy - r * 1.42);
      ctx.curve_to(cx + r * 0.5, cy - r * 1.45, cx + r * 1.35, cy - r * 1.1, cx + r * 1.2, cy + r * 0.5);
      ctx.line_to(cx + r * 0.95, cy + r * 0.45); ctx.curve_to(cx + r * 1.0, cy - r * 0.75, cx + r * 0.5, cy - r * 1.02, cx, cy - r * 1.02);
      ctx.curve_to(cx - r * 0.5, cy - r * 1.02, cx - r * 1.0, cy - r * 0.75, cx - r * 0.95, cy + r * 0.45); ctx.close_path();
      ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(cor, 0.5)); ctx.set_line_width(3 * s); ctx.stroke();
    } else if (tipo === 'cartola') {
      ctx.save(); ctx.translate(cx, cy - r * 0.62); ctx.scale(1, 0.2); ctx.arc(0, 0, r * 1.25, 0, 2 * Math.PI); ctx.restore(); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(cx - r * 0.7, cy - r * 1.85, r * 1.4, r * 1.25); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(cx - r * 0.7, cy - r * 0.86, r * 1.4, r * 0.2); ctx.set_source_rgb(0.8, 0.12, 0.15); ctx.fill();
      ctx.rectangle(cx - r * 0.62, cy - r * 1.8, r * 0.18, r * 0.9); ctx.set_source_rgba(1, 1, 1, 0.12); ctx.fill();
    } else if (tipo === 'coroa') {
      const b = cy - r * 0.72, t = cy - r * 1.42;
      ctx.move_to(cx - r * 0.72, b); ctx.line_to(cx - r * 0.82, t); ctx.line_to(cx - r * 0.4, b - r * 0.3); ctx.line_to(cx, t - r * 0.12); ctx.line_to(cx + r * 0.4, b - r * 0.3); ctx.line_to(cx + r * 0.82, t); ctx.line_to(cx + r * 0.72, b); ctx.close_path();
      const g = ctx.linear(cx - r, t, cx + r, b); g.add_color_stop_rgb(0, 1, 0.95, 0.6); g.add_color_stop_rgb(0.5, ...cor); g.add_color_stop_rgb(1, 0.7, 0.45, 0.05);
      ctx.set_source(g); ctx.fill_preserve(); ctx.set_source_rgb(0.55, 0.35, 0.02); ctx.set_line_width(2.5 * s); ctx.set_line_join(1); ctx.stroke();
      for (const [dx, c] of [[-0.45, [0.9, 0.1, 0.2]], [0, [0.15, 0.4, 0.95]], [0.45, [0.1, 0.75, 0.4]]]) { ctx.arc(cx + dx * r, b - r * 0.14, r * 0.09, 0, 2 * Math.PI); ctx.set_source_rgb(...c); ctx.fill(); }
    } else if (tipo === 'fones') {
      ctx.arc(cx, cy - r * 0.1, r * 1.08, Math.PI * 1.05, Math.PI * 1.95); ctx.set_source_rgb(0.15, 0.15, 0.18); ctx.set_line_width(9 * s); ctx.stroke();
      for (const l of [-1, 1]) { ctx.save(); ctx.translate(cx + l * r * 1.02, cy - r * 0.05); ctx.scale(0.62, 1); ctx.arc(0, 0, r * 0.38, 0, 2 * Math.PI); ctx.restore(); ctx.set_source_rgb(...cor); ctx.fill();
        ctx.save(); ctx.translate(cx + l * r * 1.02, cy - r * 0.05); ctx.scale(0.62, 1); ctx.arc(0, 0, r * 0.38, 0, 2 * Math.PI); ctx.restore(); ctx.set_source_rgb(0.1, 0.1, 0.12); ctx.set_line_width(3 * s); ctx.stroke(); }
    } else if (tipo === 'chifres') {
      for (const l of [-1, 1]) { ctx.move_to(cx + l * r * 0.35, cy - r * 0.88); ctx.curve_to(cx + l * r * 0.55, cy - r * 1.35, cx + l * r * 0.85, cy - r * 1.45, cx + l * r * 0.95, cy - r * 1.6);
        ctx.curve_to(cx + l * r * 0.8, cy - r * 1.2, cx + l * r * 0.75, cy - r * 0.95, cx + l * r * 0.72, cy - r * 0.68); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(cor, 0.5)); ctx.set_line_width(2.5 * s); ctx.stroke(); }
    } else if (tipo === 'ninja') {
      ctx.save(); ctx.arc(cx, cy, r + 1, 0, 2 * Math.PI); ctx.clip();
      ctx.rectangle(cx - r - 2, cy - r * 0.42, 2 * r + 4, r * 0.48); ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore();
      const kx = cx - olhar * r * 0.98, ky = cy - r * 0.2;
      for (const ang of [-0.35, 0.2]) { ctx.save(); ctx.translate(kx, ky); ctx.rotate(ang * -olhar + (olhar > 0 ? 0 : Math.PI)); ctx.move_to(0, -5 * s); ctx.line_to(-50 * s, -12 * s); ctx.line_to(-48 * s, 6 * s); ctx.line_to(0, 6 * s); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore(); }
    } else if (tipo === 'cabelo') {
      ctx.move_to(cx - r * 1.02, cy - r * 0.1);
      const pts = [[-1.15, -0.9], [-0.7, -0.75], [-0.75, -1.45], [-0.25, -0.95], [0.05, -1.6], [0.3, -0.98], [0.8, -1.4], [0.72, -0.72], [1.2, -0.85], [1.02, -0.1]];
      pts.forEach(([a, b]) => ctx.line_to(cx + a * r, cy + b * r)); ctx.curve_to(cx + r * 0.7, cy - r * 0.55, cx - r * 0.7, cy - r * 0.55, cx - r * 1.02, cy - r * 0.1); ctx.close_path();
      ctx.set_source_rgb(...cor); ctx.fill_preserve(); ctx.set_source_rgb(...escurece(cor, 0.45)); ctx.set_line_width(3 * s); ctx.set_line_join(1); ctx.stroke();
    } else if (tipo === 'coque') {
      ctx.arc(cx, cy - r * 0.1, r * 1.02, Math.PI * 1.02, Math.PI * 1.98); ctx.close_path(); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.arc(cx, cy - r * 1.15, r * 0.36, 0, 2 * Math.PI); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(cx - r * 0.3, cy - r * 0.9, r * 0.6, r * 0.1); ctx.set_source_rgb(0.95, 0.42, 0.62); ctx.fill();
    } else if (tipo === 'chapeu') {
      ctx.save(); ctx.translate(cx, cy - r * 0.55); ctx.scale(1, 0.22); ctx.arc(0, 0, r * 1.6, 0, 2 * Math.PI); ctx.restore();
      ctx.set_source_rgb(...escuro); ctx.fill();
      ctx.rectangle(cx - r * 0.78, cy - r * 1.35, r * 1.56, r * 0.8); ctx.set_source_rgb(...cor); ctx.fill();
      ctx.rectangle(cx - r * 0.78, cy - r * 0.78, r * 1.56, r * 0.16); ctx.set_source_rgb(0.42, 0.26, 0.16); ctx.fill();
    }
  }
  U.personagem = { ELENCO, ROUPAS, CALCAS, desenhar, topo, COXA, CANELA, CABECA };
})(window.UMBRA = window.UMBRA || {});
