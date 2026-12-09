/**
 * UMBRA · Motor 1 — ANIMA (animação e qualidade)
 *
 * Cuida de tudo que é movimento e nitidez:
 *  - câmera de cinema por cena (aproximação lenta, panorâmica, afastamento, "punch" no gancho, flutuação de mão);
 *  - 8 transições entre cenas (cortina, íris, flash, zoom, deslizar, chicote, glitch, desfoque de luz);
 *  - qualidade de saída (720p, 1080p, 1080p 60 quadros).
 *
 * O motor de cena (cena.js) chama camera() antes de desenhar e transicao() depois.
 */
(function (U) {
  'use strict';
  const fx = U.fx, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const eio = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const eo = t => 1 - Math.pow(1 - clamp(t), 3);

  const QUALIDADES = {
    '720': { nome: '720p · leve', fps: 30, escala: 720 },
    '1080': { nome: 'Full HD 1080p', fps: 30, escala: null },
    '1080-60': { nome: 'Full HD 60 fps · ultra fluido', fps: 60, escala: null },
    '1440': { nome: '2K QHD · máxima nitidez', fps: 30, escala: 1440 },
  };
  const CAMERAS = { cinema: 'Cinematográfica', dinamica: 'Dinâmica', estavel: 'Estável' };
  const TRANSICOES = ['dissolver', 'cortina', 'iris', 'flash', 'zoom', 'deslizar', 'chicote', 'glitch', 'luz'];
  /** transições que misturam a cena anterior com a nova (fluidez de verdade) */
  const MISTURA = { dissolver: 0.5, zoom: 0.42, deslizar: 0.42, luz: 0.45, chicote: 0.3 };
  const NOMES_TRANSICAO = { auto: 'Automática (fluida)', dissolver: 'Dissolver', cortina: 'Cortina', iris: 'Íris', flash: 'Flash', zoom: 'Zoom', deslizar: 'Deslizar', chicote: 'Chicote', glitch: 'Glitch', luz: 'Luz' };
  const DUR = 0.32; // duração da transição, em segundos

  const cfg = () => (U.motores && U.motores.cfg && U.motores.cfg.anima) || {};

  /** Escolhe a transição da cena: fixa pelo usuário ou variada pelo conteúdo. */
  function transicaoDe(cena) {
    const c = cfg().transicao || 'auto';
    if (c !== 'auto') return c;
    if (cena._transicao) return cena._transicao;
    let t;
    if (cena.layout === 'vs') t = 'glitch';
    else if (cena.gancho || cena.numero) t = 'flash';
    else if (cena.layout === 'cta') t = 'iris';
    else if (cena.layout === 'lista') t = 'chicote';
    else t = ['dissolver', 'zoom', 'dissolver', 'deslizar', 'luz', 'dissolver', 'chicote', 'iris'][(cena._indice || 0) % 8];
    return (cena._transicao = t);
  }

  /** Movimento de câmera de cada cena. Devolve {z, dx, dy, rot}. */
  function movimento(cena, tempo, W, H) {
    const modo = cfg().camera || 'cinema', d = Math.max(1, cena.duracao || 3), k = eio(tempo / d), i = cena._indice || 0;
    let z = 1, dx = 0, dy = 0, rot = 0;
    if (modo === 'estavel') z = 1 + 0.02 * k;
    else if (cfg().fluidez !== false) {
      // câmera contínua: um único caminho suave no tempo GLOBAL do vídeo, sem recomeçar a cada corte
      const T = (cena._inicio || 0) + tempo, f = modo === 'dinamica' ? 1.7 : 1;
      z = 1.045 + 0.028 * f * sin(T * 0.19) + 0.012 * f * sin(T * 0.43 + 1.3);
      dx = W * 0.014 * f * sin(T * 0.16 + 0.4) + W * 0.004 * sin(T * 0.61);
      dy = H * 0.009 * f * sin(T * 0.21 + 2.1);
      rot = 0.0045 * f * sin(T * 0.12 + 0.7);
      // acento da cena, suave e pequeno (começa e termina parado, não briga com o caminho global)
      const ac = sin(PI * k); // zero no início e no fim de cada cena: o corte não dá tranco
      switch (i % 4) { case 0: z *= 1 + 0.03 * f * ac; break; case 1: dx += W * 0.008 * f * ac; break; case 2: z *= 1 + 0.02 * f * ac; dy -= H * 0.004 * f * ac; break; default: dx -= W * 0.008 * f * ac; }
    }
    else {
      const forca = modo === 'dinamica' ? 1.8 : 1;
      switch (i % 5) {
        case 0: z = 1 + 0.06 * forca * k; break;                                  // aproximação lenta
        case 1: z = 1.06 + 0.02 * forca * k; dx = (k - 0.5) * W * 0.035 * forca; break; // panorâmica
        case 2: z = 1 + 0.07 * forca * (1 - k); break;                              // afastamento
        case 3: z = 1.03 + 0.04 * forca * k; dy = (0.5 - k) * H * 0.02 * forca; break; // sobe
        default: z = 1.02 + 0.05 * forca * k; rot = (k - 0.5) * 0.012 * forca;        // giro sutil
      }
      // mão de câmera: flutuação orgânica pequena
      dx += sin(tempo * 0.9 + i) * W * 0.002 * forca; dy += cos(tempo * 0.7 + i * 2) * H * 0.0015 * forca;
    }
    if (cena.gancho || cena.efeito === 'punch zoom') z *= fx.punch_zoom(tempo - 0.05, 0.08);
    // entrada da transição (afeta a cena nova)
    if ((cena._indice || 0) > 0 && tempo < DUR) {
      const p = eo(tempo / DUR), tr = transicaoDe(cena);
      if (tr === 'zoom') z *= 1 + 0.35 * (1 - p);
      if (tr === 'deslizar') dx += W * 0.22 * (1 - p);
      if (tr === 'chicote') dx -= W * 0.5 * (1 - p) * (1 - p);
      if (tr === 'luz') z *= 1 + 0.08 * (1 - p);
    }
    if (cena._zoomExtra) z *= cena._zoomExtra;
    // nunca deixar borda vazia: compensa deslocamento e giro com um pouco de zoom
    z *= 1 + 2 * Math.abs(dx) / W + 2 * Math.abs(dy) / H + Math.abs(rot) * 1.2;
    return { z, dx, dy, rot };
  }

  /** Aplica a câmera no contexto (antes de desenhar a cena). */
  function camera(ctx, cena, tempo, W, H) {
    const m = movimento(cena, tempo, W, H), cx = W / 2, cy = H * 0.45;
    ctx.translate(cx + m.dx, cy + m.dy); ctx.rotate(m.rot); ctx.scale(m.z, m.z); ctx.translate(-cx, -cy);
  }

  /** Desenha a transição por cima da cena (depois de tudo). */
  function transicao(ctx, tema, cena, tempo, W, H) {
    if ((cena._indice || 0) === 0 || tempo >= DUR) return;
    const p = clamp(tempo / DUR), tr = transicaoDe(cena), cor = tema.destaque || [0.5, 0.4, 0.95];
    switch (tr) {
      case 'cortina': { const k = eio(p); ctx.set_source_rgb(...cor); ctx.rectangle(W * k, 0, W * (1 - k), H); ctx.fill(); break; }
      case 'iris': { // círculo abrindo a partir do centro
        const r = Math.hypot(W, H) * 0.6 * eo(p);
        ctx.save(); ctx.set_source_rgb(0.02, 0.02, 0.03); ctx.rectangle(0, 0, W, H); ctx.new_sub_path(); ctx.arc(W / 2, H * 0.45, Math.max(1, r), 0, 2 * PI); ctx.c.fill('evenodd'); ctx.c.beginPath(); ctx.restore();
        break; }
      case 'flash': { ctx.set_source_rgba(1, 1, 1, (1 - p) * 0.9); ctx.paint(); break; }
      case 'zoom': case 'deslizar': break; // a mistura com a cena anterior já faz a passagem
      case 'chicote': { // rastros de movimento
        const a = (1 - p) * 0.55; for (let i = 0; i < 14; i++) { const y = (i * 137) % H, h = 6 + (i * 31) % 26; ctx.rectangle(0, y, W, h); ctx.set_source_rgba(1, 1, 1, a * (0.3 + (i % 3) * 0.2)); ctx.fill(); }
        break; }
      case 'glitch': {
        const r = U.util.aleatorio(Math.floor(tempo * 40) + 7), a = 1 - p;
        for (let i = 0; i < 9; i++) { const y = r.random() * H, h = 8 + r.random() * 60; ctx.rectangle(0, y, W, h); ctx.set_source_rgba(...(i % 3 === 0 ? [1, 0.1, 0.4] : i % 3 === 1 ? [0.1, 0.9, 1] : [1, 1, 1]), a * 0.5); ctx.fill(); }
        break; }
      case 'luz': { // vazamento de luz quente
        const g = ctx.radial(W * 0.2, H * 0.2, 0, W * 0.2, H * 0.2, Math.max(W, H)); const a = (1 - p) * 0.85;
        g.add_color_stop_rgba(0, 1, 0.85, 0.55, a); g.add_color_stop_rgba(0.45, 1, 0.45, 0.25, a * 0.5); g.add_color_stop_rgba(1, 1, 0.3, 0.1, 0);
        ctx.set_source(g); ctx.paint(); break; }
    }
  }

  /** Configuração de exportação a partir da qualidade escolhida. */
  function saida(qualidade, W, H) {
    const q = QUALIDADES[qualidade] || QUALIDADES['1080'];
    return { fps: q.fps, escala: q.escala ? q.escala / Math.min(W, H) : 1 };
  }

  /** quanto tempo a cena anterior continua visível se misturando na nova (0 = sem mistura) */
  function mistura(cena) { if (!(cena._indice > 0) || cfg().fluidez === false) return 0; return MISTURA[transicaoDe(cena)] || 0; }

  U.anima = { mistura, MISTURA, QUALIDADES, CAMERAS, TRANSICOES, NOMES_TRANSICAO, camera, transicao, transicaoDe, movimento, saida, DUR };
})(window.UMBRA = window.UMBRA || {});
