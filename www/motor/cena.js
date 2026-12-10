/** UMBRA Motor — composição de cada quadro: cenário, personagens, objetos, números, títulos,
 *  legenda palavra por palavra, HUD, câmera e transições (porte de render.py). */
(function (U) {
  'use strict';
  const fx = U.fx, PI = Math.PI;
  const TEMAS = {
    papel: { papel: [0.965, 0.955, 0.93], papel2: [1, 1, 1], tinta: [0.08, 0.08, 0.09], destaque: [1, 0.79, 0.16], suave: [0.86, 0.84, 0.8], fonte: 'Inter', linha: 7 },
    umbra: { papel: [0, 0, 0], papel2: [0.11, 0.11, 0.13], tinta: [0.96, 0.96, 0.97], destaque: [0.49, 0.42, 0.94], suave: [0.16, 0.16, 0.18], fonte: 'Inter', linha: 7 },
    lousa: { papel: [0.11, 0.2, 0.17], papel2: [0.16, 0.27, 0.23], tinta: [0.95, 0.96, 0.92], destaque: [1, 0.62, 0.3], suave: [0.2, 0.3, 0.26], fonte: 'Inter', linha: 7 },
  };
  const FORMATOS = { longo: [1920, 1080], shorts: [1080, 1920] };
  const soma = c => c[0] + c[1] + c[2];

  function texto(ctx, s, x, y, tam, cor, peso = 1, centro = true) {
    ctx.select_font_face('Inter', 0, peso); ctx.set_font_size(tam);
    const e = ctx.text_extents(s); if (centro) x -= e.x_advance / 2;
    ctx.set_source_rgb(...cor); ctx.move_to(x, y); ctx.show_text(s); return e;
  }
  function caber(ctx, s, tam, largura) {
    ctx.select_font_face('Inter', 0, 1);
    while (tam > 28) { ctx.set_font_size(tam); if (ctx.text_extents(s).x_advance <= largura) break; tam -= 4; }
    return tam;
  }
  function temposPalavras(t, dur) {
    const palavras = t.split(/\s+/).filter(Boolean), pesos = palavras.map(p => p.length + 2), tot = pesos.reduce((a, b) => a + b, 0) || 1;
    let x = 0.12; const util = Math.max(0.5, dur - 0.35);
    return palavras.map((p, i) => { const d = util * pesos[i] / tot, r = [p, x, x + d]; x += d; return r; });
  }

  function legenda(ctx, tema, cena, tempo, W, H, shorts) {
    const tp = cena._palavras;
    const atual = Math.max(0, tp.filter(([, a]) => a <= tempo).length - 1);
    const porLinha = shorts ? 4 : 7, ini = Math.floor(atual / porLinha) * porLinha, janela = tp.slice(ini, ini + porLinha);
    let tam = shorts ? 62 : 50;
    ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam);
    let esp = ctx.text_extents(' ').x_advance;
    let larg = janela.reduce((a, [p]) => a + ctx.text_extents(p).x_advance, 0) + esp * (janela.length - 1);
    const lim = W * 0.9;
    if (larg > lim) { tam = tam * lim / larg; ctx.set_font_size(tam); esp = ctx.text_extents(' ').x_advance; larg = lim; }
    let x = (W - larg) / 2, y = H * (shorts ? 0.75 : 0.915);
    if (cena._cenario) y = H * (shorts ? 0.84 : 0.9);
    janela.forEach(([p, a], j) => {
      const w = ctx.text_extents(p).x_advance;
      let cor;
      if (ini + j === atual && !cena._cenario) {
        const k = fx.overshoot(Math.min(1, (tempo - a) / 0.18));
        ctx.save(); ctx.translate(x + w / 2, y - tam * 0.35); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
        ctx.rectangle(-w / 2 - 12, -tam * 0.62, w + 24, tam * 1.18); ctx.set_source_rgb(...tema.destaque); ctx.fill(); ctx.restore();
        cor = soma(tema.destaque) > 1.6 ? [0.05, 0.05, 0.06] : [1, 1, 1];
      } else cor = ini + j < atual ? tema.tinta : tema.tinta.map((c, i) => c * 0.55 + tema.papel[i] * 0.45);
      if (cena._cenario) {
        cor = ini + j === atual ? [1, 0.84, 0.15] : [1, 1, 1];
        ctx.move_to(x, y); ctx.text_path(p);
        ctx.set_source_rgb(0.03, 0.03, 0.04); ctx.set_line_width(tam * 0.16); ctx.set_line_join(1); ctx.stroke_preserve();
        ctx.set_source_rgb(...cor); ctx.fill();
      } else { ctx.set_source_rgb(...cor); ctx.move_to(x, y); ctx.show_text(p); }
      x += w + esp;
    });
  }

  function boneco(ctx, tema, x, chao, s, poseNome, tempo, emocao, olhar, falando, espelho = false, traje = null) {
    let pose = U.boneco.pose_animada(poseNome, tempo);
    if (U.boneco.mistura) pose = U.boneco.mistura((traje && traje.nome || 'b') + (espelho ? 'e' : 'd'), poseNome, pose);
    const pernas = traje ? U.personagem.COXA + U.personagem.CANELA : U.boneco.COXA + U.boneco.CANELA;
    const y = chao - pernas * s * 0.97 + U.boneco.pulo(poseNome, tempo) * s;
    if (emocao == null) emocao = U.boneco.EMOCAO_POR_POSE[poseNome] || 'neutro';
    const fala = !falando ? 0 : U._falaAgora != null ? U._falaAgora : Math.abs(Math.sin(tempo * 13)) * Math.abs(Math.sin(tempo * 3.1));
    ctx.save();
    ctx.set_source_rgba(...(traje ? [0, 0, 0] : tema.tinta), traje ? 0.18 : 0.12);
    ctx.save(); ctx.translate(x, chao + 6 * s); ctx.scale(1, 0.18); ctx.arc(0, 0, 70 * s, 0, 2 * PI); ctx.restore(); ctx.fill();
    if (espelho) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    U._seguraOn = !!falando;
    if (traje) U.personagem.desenhar(ctx, x, y, s, pose, traje, emocao, espelho ? -olhar : olhar, fala);
    else U.boneco.desenhar(ctx, x, y, s, pose, tema.tinta, emocao, espelho ? -olhar : olhar, fala, 9, tema.papel);
    U._seguraOn = false;
    ctx.restore();
  }

  function objeto(ctx, tema, cena, tempo, ox, oy, esc) {
    const desenho = cena.objeto && U.objetos.CATALOGO[cena.objeto]; if (!desenho) return;
    const t = fx.clamp((tempo - 0.25) / 0.9);
    const [alpha, dx, dy, k] = fx.entrada(cena.efeito || 'pop in', t);
    ctx.save(); ctx.translate(ox + dx, oy + dy); ctx.scale(esc * k, esc * k);
    ctx.set_line_width(tema.linha); ctx.set_line_join(1); ctx.set_line_cap(1); ctx.alpha(alpha);
    desenho(ctx, tema, t, tempo);
    ctx.restore();
  }

  function rotulo(ctx, tema, txt, x, y, tempo, tam = 56, vidro = false) {
    if (!txt) return;
    const t = fx.clamp((tempo - 0.55) / 0.5); if (t <= 0) return;
    txt = txt.toUpperCase();
    ctx.select_font_face('Inter', 0, 1);
    if (vidro) {
      ctx.set_font_size(tam * 0.8); const w = ctx.text_extents(txt).x_advance, k = fx.overshoot(t);
      ctx.save(); ctx.translate(x, y - tam * 0.3); ctx.scale(k, k);
      U.util.rrect(ctx, -w / 2 - 26, -tam * 0.62 + 4, w + 52, tam * 1.15 + 4, tam * 0.6); ctx.set_source_rgba(0, 0, 0, 0.25); ctx.fill();
      U.util.rrect(ctx, -w / 2 - 26, -tam * 0.62, w + 52, tam * 1.15, tam * 0.6); ctx.set_source_rgb(1, 1, 1); ctx.fill();
      ctx.set_source_rgb(0.06, 0.06, 0.08); ctx.move_to(-w / 2, tam * 0.27); ctx.show_text(txt); ctx.restore();
      return;
    }
    ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance;
    ctx.set_source_rgb(...tema.destaque); ctx.rectangle(x - w / 2 - 14, y - tam * 0.82, (w + 28) * fx.ease_out(t), tam * 1.1); ctx.fill();
    texto(ctx, txt, x, y, tam, soma(tema.destaque) > 1.6 ? [0.05, 0.05, 0.06] : [1, 1, 1]);
  }

  const VAZIAS = new Set('para pela pelo como mais quando onde entao depois antes muito tudo isso esse essa este esta dele dela eles elas porque'.split(' '));
  function tituloCurto(t, limite = 22) {
    let out = '';
    for (const w of t.match(/[\p{L}\p{N}]+/gu) || []) {
      if (w.length <= 3 || VAZIAS.has(w.toLowerCase())) continue;
      if (out.length + w.length + 1 > limite) break;
      out = (out + ' ' + w).trim();
    }
    return out;
  }

  function desenharCena(ctx, tema, cena, tempo, W, H, shorts) {
    if (cena._3d && U.tres && [undefined, null, 'boneco_objeto', 'titulo', 'conversa', 'travessia'].includes(cena.layout)) { // ECLIPSE X1 · 3D
      try { const cv = U.tres.quadro(cena, tempo, W, H, shorts, ctx.c.canvas.width, ctx.c.canvas.height); ctx.c.save(); ctx.c.setTransform(1, 0, 0, 1, 0, 0); ctx.c.drawImage(cv, 0, 0); ctx.c.restore(); return; }
      catch (e) { console.warn('3D falhou, seguindo em 2D', e); cena._3d = false; }
    }
    let s = shorts ? 1.25 : 1, chao = H * (shorts ? 0.6 : 0.76);
    const lado = cena.lado || 1;
    const fundo = cena._cenario && U.cenarios.CATALOGO[cena._cenario];
    if (fundo) {
      const rnd = U.util.aleatorio(cena._indice || 0);
      if (U.real && U.real.ativo()) chao = U.real.fundo(ctx, fundo, W, H, tempo + (cena._inicio || 0), rnd, cena); // ECLIPSE X1: pipeline de realismo
      else {
        if (cena._espelho) { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); }
        chao = fundo(ctx, W, H, tempo + (cena._inicio || 0), rnd);
        if (cena._espelho) ctx.restore();
      }
      if (shorts) chao = Math.min(chao, H * 0.76);
      s *= shorts ? 1.45 : 1.2;
      if (cena.noite) {
        ctx.set_source_rgba(0.02, 0.04, 0.16, 0.58); ctx.paint();
        for (let i = 0; i < 50; i++) { ctx.arc(rnd.random() * W, rnd.random() * H * 0.4, 1.8, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 0.5 + 0.5 * Math.abs(Math.sin(tempo * 2 + i))); ctx.fill(); }
      }
    } else {
      ctx.set_source_rgb(...tema.suave); ctx.set_line_width(4); ctx.move_to(W * 0.06, chao + 4); ctx.line_to(W * 0.94, chao + 4); ctx.stroke();
    }
    const entrada = fx.ease_out(tempo / 0.35), lay = cena.layout;
    if (U.extras && U.extras.layouts[lay]) { U.extras.layouts[lay](ctx, tema, cena, tempo, W, H, shorts, chao, s, boneco); return; }
    let bx, ox, oy;
    if (shorts) { bx = W * 0.5; ox = W * 0.5; oy = H * (cena._cenario ? 0.23 : 0.3); }
    else { bx = W * (lado === 1 ? 0.3 : 0.7); ox = W * (lado === 1 ? 0.68 : 0.32); oy = H * 0.42; }

    if (lay === 'conversa') {
      const a = W * (shorts ? 0.25 : 0.3), b = W - a, vez = Math.floor(tempo / 1.6) % 2, esc = s * (shorts ? 0.85 : 1);
      boneco(ctx, tema, a - (1 - entrada) * 200, chao, esc, vez === 0 ? 'falando' : 'em_pe', tempo, cena.emocao, 1, vez === 0, false, cena._traje);
      boneco(ctx, tema, b + (1 - entrada) * 200, chao, esc, vez === 1 ? 'falando' : 'bracos_cruzados', tempo + 1.3, null, 1, vez === 1, true, cena._traje2);
      const bx2 = vez === 0 ? a : b, k = fx.overshoot(fx.clamp((tempo % 1.6) / 0.3));
      ctx.save(); ctx.translate(bx2 + (vez === 0 ? 90 : -90) * s, chao - 520 * s); ctx.scale(k, k);
      ctx.arc(0, 0, 62 * s, 0, 2 * PI); ctx.set_source_rgb(...tema.papel2); ctx.fill_preserve();
      ctx.set_source_rgb(...tema.tinta); ctx.set_line_width(5); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.arc((-24 + i * 24) * s, 0, 7 * s, 0, 2 * PI); ctx.fill(); }
      ctx.restore();
      return;
    }
    if (lay === 'travessia') {
      const prog = fx.clamp(tempo / Math.max(1, cena.duracao));
      const x = lado === 1 ? W * (0.12 + 0.76 * prog) : W * (0.88 - 0.76 * prog);
      for (let i = 0; i < 6; i++) {
        const px = ((((W * 0.1 + i * W * 0.17 - tempo * (cena.pose === 'andando' ? 60 : 160) * lado) % (W * 1.02)) + W * 1.02) % (W * 1.02));
        ctx.set_source_rgb(...tema.suave); ctx.rectangle(px, chao + 20, 40, 6); ctx.fill();
      }
      boneco(ctx, tema, x, chao, s, cena.pose, tempo, cena.emocao, 1, false, lado === -1, cena._traje);
      rotulo(ctx, tema, cena.destaque, W / 2, H * (shorts ? 0.25 : 0.2), tempo);
      return;
    }
    let pose = cena.pose;
    if (lay === 'numero' && (pose === 'falando' || pose === 'em_pe')) pose = 'apontando';
    boneco(ctx, tema, bx - (1 - entrada) * 260 * lado, chao, s, pose, tempo, cena.emocao, 1, true, lado === -1 && !shorts, cena._traje);
    if (lay === 'numero') {
      const n = cena.numero, t = fx.clamp((tempo - 0.2) / 1.3);
      const valor = fx.formatar_numero(fx.count_up(n.valor, t), n.modelo);
      const txt = [n.prefixo, valor, n.sufixo].filter(Boolean).join(' ');
      const [cx, cy] = shorts ? [W / 2, H * 0.27] : [ox, oy + 40];
      const corTexto = cena._cenario ? [1, 1, 1] : tema.tinta;
      const tam = caber(ctx, txt, shorts ? 170 : 190, W * (shorts ? 0.86 : 0.5));
      const pz = fx.punch_zoom(tempo - 1.5);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(pz, pz);
      if (cena._cenario) { // número com contorno para ler sobre o cenário
        ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance;
        ctx.move_to(-w / 2, 0); ctx.text_path(txt); ctx.set_source_rgb(0.03, 0.03, 0.04); ctx.set_line_width(tam * 0.14); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgb(...corTexto); ctx.fill();
      } else texto(ctx, txt, 0, 0, tam, corTexto);
      ctx.restore();
      const bw = W * (shorts ? 0.6 : 0.34) * fx.bar_grow(fx.clamp((tempo - 0.4) / 0.8));
      ctx.set_source_rgb(...tema.destaque); ctx.rectangle(cx - W * (shorts ? 0.3 : 0.17), cy + 40, bw, 16); ctx.fill();
      return;
    }
    if (lay === 'titulo') {
      if (U._legPro) return; // com a legenda profissional, o título de palavras-chave sairia repetido
      let frase = cena.destaque || tituloCurto(cena.texto);
      if (frase) {
        frase = frase.toUpperCase();
        const alvo = W * (shorts ? 0.86 : 0.52), tam = caber(ctx, frase, shorts ? 110 : 120, alvo), vis = fx.typewriter(frase, (tempo - 0.25) / 0.7);
        const [cx, cy] = shorts ? [W / 2, H * 0.27] : [ox, oy + 30];
        if (cena._cenario) {
          ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(tam); const w = ctx.text_extents(frase).x_advance;
          ctx.move_to(cx - w / 2, cy); ctx.text_path(vis); ctx.set_source_rgb(0.03, 0.03, 0.04); ctx.set_line_width(tam * 0.14); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgb(1, 1, 1); ctx.fill();
        } else texto(ctx, vis, cx, cy, tam, tema.tinta);
        ctx.set_source_rgb(...tema.destaque); ctx.rectangle(cx - alvo * 0.25, cy + 34, alvo * 0.5 * fx.bar_grow((tempo - 0.6) / 0.6), 12); ctx.fill();
      }
      return;
    }
    objeto(ctx, tema, cena, tempo, ox, oy, shorts ? (cena._cenario ? 1 : 1.25) : 1.05);
    rotulo(ctx, tema, cena.destaque, ox, oy - (shorts ? 215 : 230), tempo, 56, !!cena._cenario);
  }

  /** Cartão de abertura elegante (ex.: Palavra do dia): rótulo pequeno, palavra grande dourada e a referência. */
  function cartao(ctx, k, tempo, W, H, shorts) {
    const a = Math.min(1, Math.max(0, tempo / 0.45)), e = 1 - Math.pow(1 - a, 3), cx = W / 2, cy = H * (shorts ? 0.2 : 0.22);
    const pw = W * (shorts ? 0.82 : 0.5), ph = shorts ? 330 : 260;
    ctx.save(); ctx.translate(0, (1 - e) * -40);
    U.util.rrect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 36); ctx.set_source_rgba(0.06, 0.05, 0.04, 0.72 * e); ctx.fill_preserve(); ctx.set_source_rgba(0.95, 0.8, 0.45, 0.9 * e); ctx.set_line_width(4); ctx.stroke();
    ctx.select_font_face('Inter', 0, 1);
    const top = (k.rotulo || '').toUpperCase(); ctx.set_font_size(shorts ? 40 : 34); let w = ctx.text_extents(top).x_advance; ctx.move_to(cx - w / 2, cy - ph / 2 + 70); ctx.set_source_rgba(1, 1, 1, 0.85 * e); ctx.show_text(top);
    const pal = (k.grande || '').toUpperCase(); let tam = shorts ? 132 : 110; ctx.set_font_size(tam); w = ctx.text_extents(pal).x_advance; if (w > pw * 0.88) { tam *= pw * 0.88 / w; ctx.set_font_size(tam); w = ctx.text_extents(pal).x_advance; }
    const g = ctx.linear(0, cy - tam * 0.6, 0, cy + tam * 0.3); g.add_color_stop_rgba(0, 1, 0.92, 0.62, e); g.add_color_stop_rgba(1, 0.86, 0.6, 0.2, e);
    ctx.move_to(cx - w / 2, cy + tam * 0.35); ctx.text_path(pal); ctx.set_source(g); ctx.fill();
    const ref = k.pequeno || ''; ctx.set_font_size(shorts ? 42 : 34); w = ctx.text_extents(ref).x_advance; ctx.move_to(cx - w / 2, cy + ph / 2 - 40); ctx.set_source_rgba(0.95, 0.8, 0.45, e); ctx.show_text(ref);
    ctx.restore();
  }

  /** Desenha um quadro completo. */
  function quadro(ctx, tema, cena, tempo, W, H, shorts, opcoes = {}) {
    ctx.reiniciar();
    ctx.set_source_rgb(...tema.papel); ctx.paint();
    ctx.save();
    if (U.anima) U.anima.camera(ctx, cena, tempo, W, H); // Motor 1: câmera de cinema
    else {
      let z = 1 + 0.045 * fx.ease_in_out(tempo / Math.max(1, cena.duracao));
      if (cena.gancho || cena.efeito === 'punch zoom') z *= fx.punch_zoom(tempo - 0.05, 0.08);
      ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45);
    }
    if (U.impacto) { const [tx, ty] = U.impacto.tremor(cena, tempo); if (tx || ty) ctx.translate(tx, ty); } // Motor 2: tremor no impacto
    if (U.extras) U.extras.tremor(ctx, cena, tempo, opcoes);
    U._legPro = !!opcoes && opcoes.legenda !== false && (opcoes.legenda === 'pro' || opcoes._pro); U._t = tempo + (cena._inicio || 0);
    U._segura = cena.segura || null;
    desenharCena(ctx, tema, cena, tempo, W, H, shorts);
    if (cena._cartao) cartao(ctx, cena._cartao, tempo + (cena._inicio || 0), W, H, shorts);
    U._segura = null;
    if (U.extras) U.extras.particulas(ctx, cena, tempo, W, H, opcoes);
    ctx.restore(); ctx.alpha(1);
    if (U.impacto) U.impacto.visual(ctx, cena, tempo, W, H); // Motor 2: clarão e raio junto com o som
    if (U.extras) U.extras.pos(ctx, cena, tempo, W, H, opcoes);
    if (cena._dia != null || cena._barras) U.cenarios.hud(ctx, W, H, cena._dia, cena._total_dias || 100, cena._barras, shorts ? 1.9 : 1, tempo + (cena._indice ? 1 : 0));
    if (opcoes.legenda !== false) {
      const est = U.extras && U.extras.legendas[opcoes.legenda];
      if (est) est(ctx, tema, cena, tempo, W, H, shorts); else legenda(ctx, tema, cena, tempo, W, H, shorts);
    }
    if (opcoes.marca) {
      ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(shorts ? 34 : 26);
      const cor = cena._cenario ? [1, 1, 1] : tema.tinta, w = ctx.text_extents(opcoes.marca).x_advance;
      ctx.set_source_rgba(...cor, 0.55); ctx.move_to(W - w - (shorts ? 48 : 40), shorts ? 90 : 56); ctx.show_text(opcoes.marca);
    }
    if (U.anima) U.anima.transicao(ctx, tema, cena, tempo, W, H); // Motor 1: transições
    else if (tempo < 0.22 && (cena._indice || 0) > 0) {
      const k = fx.ease_in_out(tempo / 0.22);
      ctx.set_source_rgb(...tema.destaque); ctx.rectangle(W * k, 0, W * (1 - k), H); ctx.fill();
    }
  }

  /** Prepara as cenas: estilo cartoon (personagens + cenários) ou palito, cenário fixo e HUD de série. */
  function aplicarEstilo(cenas, { estilo = 'cartoon', cenario = null, cenarioPadrao = null, elenco = ['heroi', 'amigo'], dia = null, totalDias = 100, barras = null } = {}) {
    let t0 = 0;
    cenas.forEach((c, i) => {
      if (estilo === 'cartoon') {
        c._traje = U.personagem.ELENCO[elenco[0]] || U.personagem.ELENCO.heroi;
        c._traje2 = U.personagem.ELENCO[elenco[1]] || U.personagem.ELENCO.amigo;
        const mundo = Array.isArray(cenarioPadrao) ? cenarioPadrao : null; // modelo de personagem: a história fica no mundo do modelo
        c._cenario = cenario || (mundo ? (mundo.includes(c.cenario) ? c.cenario : mundo[Math.floor(i / 2) % mundo.length]) : (c.cenario || cenarioPadrao)) || 'cidade';
      } else if (cenario) c._cenario = cenario;
      if (dia != null) { c._dia = dia; c._total_dias = totalDias; }
      if (barras) c._barras = barras;
      c._indice = i; c._inicio = t0; c._palavras = temposPalavras(c.texto, c.duracao);
      t0 += c.duracao;
    });
    // variedade: nunca 3 cenas seguidas no mesmo cenário; repetições ganham outro enquadramento (espelhado)
    if (!cenario && estilo === 'cartoon') {
      const ALT = { cidade: ['noite', 'escritorio', 'casa'], noite: ['cidade', 'tempestade', 'casa'], casa: ['cidade', 'escritorio', 'noite'], escritorio: ['cidade', 'casa', 'noite'],
        praia: ['ilha', 'cidade', 'fundo_mar'], ilha: ['praia', 'floresta', 'fundo_mar'], floresta: ['montanha', 'ilha', 'deserto'], montanha: ['floresta', 'neve', 'deserto'],
        deserto: ['montanha', 'cidade', 'espaco'], espaco: ['laboratorio', 'noite', 'deserto'], laboratorio: ['espaco', 'escritorio', 'escola'], escola: ['casa', 'laboratorio', 'cidade'],
        castelo: ['tempestade', 'floresta', 'noite'], tempestade: ['castelo', 'noite', 'cidade'], fundo_mar: ['praia', 'ilha', 'espaco'], estadio: ['cidade', 'noite', 'praia'], neve: ['montanha', 'floresta', 'cidade'] };
      const mundo = Array.isArray(cenarioPadrao) ? cenarioPadrao : null; let run = 0, alt = 0;
      cenas.forEach((c, i) => {
        const ant = i > 0 ? cenas[i - 1]._cenario : null;
        run = c._cenario === ant ? run + 1 : 0;
        if (run >= 2) { const op = (mundo ? mundo.filter(x => x !== c._cenario) : []).concat(ALT[c._cenario] || []).filter(x => U.cenarios.CATALOGO[x] && x !== c._cenario);
          if (op.length) { c._cenario = op[alt++ % op.length]; run = 0; } }
        c._espelho = run % 2 === 1 && !['escola', 'laboratorio'].includes(c._cenario);
      });
    }
    return cenas;
  }
  /** ajustes do editor de cenas (por índice): cenário, personagem, pose, emoção, objeto e duração; refaz os tempos */
  function ajustar(cenas, ajustes) {
    (ajustes || []).forEach((a, i) => { const c = cenas[i]; if (!c || !a) return;
      if (a.cenario) { c._cenario = a.cenario; c._fixo = true; }
      if (a.traje && U.personagem.ELENCO[a.traje]) c._traje = U.personagem.ELENCO[a.traje];
      if (a.pose) { c.pose = a.pose; if (c.layout === 'titulo') c.layout = 'boneco_objeto'; }
      if (a.emocao) c.emocao = a.emocao;
      if (a.objeto !== undefined) { c.objeto = a.objeto || null; if (a.objeto && (c.layout === 'titulo' || !c.layout)) c.layout = 'boneco_objeto'; }
      if (a.duracao) c.duracao = Math.max(1.2, Math.min(20, +a.duracao));
      if (a.espelho != null) c._espelho = !!a.espelho; });
    let t0 = 0; cenas.forEach(c => { c._inicio = t0; c._palavras = temposPalavras(c.texto, c.duracao); t0 += c.duracao; });
    return cenas;
  }
  U.cena = { TEMAS, FORMATOS, quadro, aplicarEstilo, ajustar, temposPalavras, texto, caber, rotulo, objeto };
})(window.UMBRA = window.UMBRA || {});
