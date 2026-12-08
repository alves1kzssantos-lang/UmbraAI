/** UMBRA Motor — bonecos palito: esqueleto, poses, animação e desenho (porte de boneco.py). */
(function (U) {
  'use strict';
  const { rad } = U.util;
  const TORSO = 118, PESCOCO = 14, CABECA = 40, BRACO = 66, ANTEBRACO = 60, COXA = 78, CANELA = 74;

  // Ângulos em graus a partir de "para baixo"; positivo vai para a direita. Antebraço e canela são relativos.
  const POSES = {
    em_pe: { tronco: 0, cabeca: 0, ba: -14, aa: -6, bb: 14, ab: 6, pa: -9, ja: 0, pb: 9, jb: 0 },
    falando: { tronco: -2, cabeca: -4, ba: -22, aa: -55, bb: 28, ab: 70, pa: -9, ja: 0, pb: 9, jb: 0 },
    apontando: { tronco: 3, cabeca: 6, ba: -14, aa: -8, bb: 92, ab: 4, pa: -11, ja: 0, pb: 9, jb: 0 },
    comemorando: { tronco: 0, cabeca: -6, ba: -126, aa: -34, bb: 126, ab: 34, pa: -16, ja: 0, pb: 16, jb: 0 },
    pensando: { tronco: -3, cabeca: 12, ba: -28, aa: 118, bb: 52, ab: 158, pa: -8, ja: 0, pb: 10, jb: 0 },
    triste: { tronco: 5, cabeca: 22, ba: -5, aa: -4, bb: 8, ab: 4, pa: -6, ja: 0, pb: 6, jb: 0 },
    surpreso: { tronco: -4, cabeca: -8, ba: -118, aa: -38, bb: 118, ab: 38, pa: -14, ja: 0, pb: 14, jb: 0 },
    andando: { tronco: 4, cabeca: 2, ba: -20, aa: -20, bb: 20, ab: 20, pa: -22, ja: 10, pb: 22, jb: 10 },
    correndo: { tronco: 14, cabeca: 4, ba: -45, aa: -80, bb: 45, ab: 80, pa: -38, ja: 40, pb: 38, jb: 30 },
    bracos_cruzados: { tronco: 0, cabeca: -2, ba: -24, aa: 128, bb: 24, ab: -128, pa: -10, ja: 0, pb: 10, jb: 0 },
  };
  const EMOCAO_POR_POSE = { comemorando: 'feliz', triste: 'triste', surpreso: 'surpreso', pensando: 'neutro', falando: 'feliz', correndo: 'assustado' };

  /** Pose com movimento vivo: respiração, gestos e ciclo de passos. */
  function pose_animada(nome, tempo, energia = 1) {
    const p = { ...(POSES[nome] || POSES.em_pe) };
    p.tronco += Math.sin(tempo * 2.2) * 1.2;
    if (nome === 'falando') {
      const g = Math.sin(tempo * 5.3) * energia;
      p.bb += g * 14; p.ab += g * 22;
      p.aa += Math.sin(tempo * 3.7) * 12 * energia;
      p.cabeca += Math.sin(tempo * 2.9) * 4;
    } else if (nome === 'andando' || nome === 'correndo') {
      const vel = nome === 'andando' ? 7.5 : 13, amp = nome === 'andando' ? 1 : 1.25, c = Math.sin(tempo * vel);
      p.pa = -c * 26 * amp; p.pb = c * 26 * amp;
      p.ja = 12 + Math.max(0, c) * 34 * amp; p.jb = 12 + Math.max(0, -c) * 34 * amp;
      p.ba = c * 26 * amp - 6; p.bb = -c * 26 * amp + 6;
    } else if (nome === 'comemorando') {
      p.ba += Math.sin(tempo * 9) * 10; p.bb -= Math.sin(tempo * 9) * 10;
    } else if (nome === 'pensando') {
      p.cabeca += Math.sin(tempo * 1.3) * 3;
    }
    return p;
  }
  function pulo(nome, tempo) {
    if (nome === 'comemorando') return -Math.abs(Math.sin(tempo * 4.5)) * 34;
    if (nome === 'correndo') return -Math.abs(Math.sin(tempo * 13)) * 12;
    if (nome === 'andando') return -Math.abs(Math.sin(tempo * 7.5)) * 5;
    return Math.sin(tempo * 2.2) * 1.5;
  }
  const ponto = (x, y, a, l) => [x + Math.sin(rad(a)) * l, y + Math.cos(rad(a)) * l];

  /** Desenha o boneco com o quadril em (x, y). */
  function desenhar(ctx, x, y, s, pose, tinta, emocao = 'neutro', olhar = 1, fala = 0, espessura = 9, cor_pele = null) {
    ctx.save();
    ctx.set_line_cap(1); ctx.set_line_join(1);
    ctx.set_line_width(espessura * s);
    ctx.set_source_rgb(...tinta);
    const t = rad(pose.tronco);
    const ombro = [x + Math.sin(t) * TORSO * s, y - Math.cos(t) * TORSO * s];
    const pesc = [ombro[0] + Math.sin(t) * PESCOCO * s, ombro[1] - Math.cos(t) * PESCOCO * s];
    const ch = rad(pose.tronco + pose.cabeca);
    const centro = [pesc[0] + Math.sin(ch) * CABECA * s, pesc[1] - Math.cos(ch) * CABECA * s];
    const membro = (b, a1, a2, l1, l2) => {
      const m = ponto(b[0], b[1], a1, l1 * s), f = ponto(m[0], m[1], a1 + a2, l2 * s);
      ctx.move_to(...b); ctx.line_to(...m); ctx.line_to(...f); ctx.stroke();
      return f;
    };
    membro([x, y], pose.pa, pose.ja, COXA, CANELA);
    membro([x, y], pose.pb, pose.jb, COXA, CANELA);
    ctx.move_to(x, y); ctx.line_to(...pesc); ctx.stroke();
    membro(ombro, pose.ba, pose.aa, BRACO, ANTEBRACO);
    const mao = membro(ombro, pose.bb, pose.ab, BRACO, ANTEBRACO);
    ctx.arc(centro[0], centro[1], CABECA * s, 0, 2 * Math.PI);
    if (cor_pele) { ctx.set_source_rgb(...cor_pele); ctx.fill_preserve(); ctx.set_source_rgb(...tinta); }
    ctx.stroke();
    rosto(ctx, centro, s, emocao, olhar, fala, pose.cabeca);
    ctx.restore();
    return mao;
  }
  function rosto(ctx, c, s, emocao, olhar, fala, incl) {
    const cx = c[0] + olhar * 8 * s, cy = c[1] + Math.max(-6, Math.min(10, incl * 0.25)) * s;
    ctx.set_line_width(5 * s);
    for (const dx of [-13, 13]) {
      if (emocao === 'feliz') { ctx.arc(cx + dx * s, cy - 4 * s, 6 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else { const r = emocao === 'surpreso' || emocao === 'assustado' ? 6.5 : 4.5; ctx.arc(cx + dx * s, cy - 6 * s, r * s, 0, 2 * Math.PI); ctx.fill(); }
    }
    const my = cy + 14 * s;
    if (emocao === 'surpreso' || emocao === 'assustado') { ctx.arc(cx, my + 2 * s, 7 * s, 0, 2 * Math.PI); ctx.stroke(); }
    else if (emocao === 'triste') { ctx.arc(cx, my + 10 * s, 10 * s, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
    else if (fala > 0.05) { ctx.save(); ctx.translate(cx, my); ctx.scale(1, 0.35 + fala * 0.9); ctx.arc(0, 0, 9 * s, 0, 2 * Math.PI); ctx.restore(); ctx.fill(); }
    else { ctx.arc(cx, my - 4 * s, 11 * s, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  }
  U.boneco = { POSES, EMOCAO_POR_POSE, pose_animada, pulo, desenhar, COXA, CANELA };
})(window.UMBRA = window.UMBRA || {});
