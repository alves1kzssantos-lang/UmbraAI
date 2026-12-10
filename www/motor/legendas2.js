/**
 * UMBRA · Estilos de legenda (2ª leva). Todos leem cena._palavras = [[palavra, início, fim], ...] em segundos da cena.
 * impacto · tiktok · dourada · maquina · glitch · bolha · cinema · duas_cores
 */
(function (U) {
  'use strict';
  const E = U.extras; if (!E || !E.legendas) return;
  const cl = v => Math.max(0, Math.min(1, v)), eo = v => 1 - Math.pow(1 - cl(v), 3);
  const pop = v => { v = cl(v); return 1 + 2.70158 * Math.pow(v - 1, 3) + 1.70158 * Math.pow(v - 1, 2); };
  function jan(cena, tempo, por) {
    const tp = cena._palavras; if (!tp || !tp.length) return null;
    const atual = Math.max(0, tp.filter(([, a]) => a <= tempo).length - 1), ini = Math.floor(atual / por) * por;
    return { tp, atual, ini, janela: tp.slice(ini, ini + por) };
  }
  const yLeg = (H, shorts, s, l) => H * (U._legY || (shorts ? s : l));
  function caber(ctx, txt, tam, lim) { ctx.set_font_size(tam); const w = ctx.text_extents(txt).x_advance; if (w > lim) { tam *= lim / w; ctx.set_font_size(tam); } return tam; }
  function linha(ctx, pals, tam, lim) {
    ctx.set_font_size(tam); let esp = tam * 0.3, larg = pals.reduce((a, p) => a + ctx.text_extents(p).x_advance, 0) + esp * (pals.length - 1);
    if (larg > lim) { tam *= lim / larg; ctx.set_font_size(tam); esp = tam * 0.3; larg = lim; } return { tam, esp, larg };
  }
  const sombra = (ctx, cor, blur, dy = 0) => { const c = ctx.c, s = Math.hypot(c.getTransform().a, c.getTransform().b); c.shadowColor = cor; c.shadowBlur = blur * s; c.shadowOffsetY = dy * s; };

  Object.assign(E.legendas, {
    /** Impacto: UMA palavra por vez, enorme, entra com pulo; números e palavras fortes em amarelo/verde. */
    impacto(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, 1); if (!j) return;
      const [p, a] = j.tp[j.atual], txt = p.toUpperCase().replace(/[.,!?;:]+$/, ''), forte = /\d|!|\?/.test(p) || txt.length >= 8;
      const cor = /\d/.test(p) ? [0.2, 1, 0.45] : forte ? [1, 0.86, 0.1] : [1, 1, 1];
      ctx.select_font_face('Inter', 0, 1); const tam = caber(ctx, txt, shorts ? 150 : 110, W * 0.86), w = ctx.text_extents(txt).x_advance, k = pop((tempo - a) / 0.18);
      ctx.save(); ctx.translate(W / 2, yLeg(H, shorts, 0.7, 0.86)); ctx.scale(k, k); ctx.rotate((j.atual % 2 ? 1 : -1) * 0.03);
      ctx.move_to(-w / 2, tam * 0.35); ctx.text_path(txt); ctx.set_source_rgb(0, 0, 0); ctx.set_line_width(tam * 0.22); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgb(...cor); ctx.fill(); ctx.restore();
    },
    /** TikTok: texto branco em fundo preto arredondado por linha, como a legenda nativa do app. */
    tiktok(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 6 : 9); if (!j) return;
      ctx.select_font_face('Inter', 0, 1); const pals = j.janela.map(([p]) => p), meio = Math.ceil(pals.length / 2), ls = pals.length > 3 ? [pals.slice(0, meio), pals.slice(meio)] : [pals];
      const tam0 = shorts ? 58 : 46, y0 = yLeg(H, shorts, 0.72, 0.86) - (ls.length - 1) * tam0 * 0.75; let idx = 0;
      ls.forEach((l, li) => { const m = linha(ctx, l, tam0, W * 0.84), y = y0 + li * m.tam * 1.5, x0 = (W - m.larg) / 2;
        U.util.rrect(ctx, x0 - m.tam * 0.4, y - m.tam * 0.95, m.larg + m.tam * 0.8, m.tam * 1.35, m.tam * 0.25); ctx.set_source_rgba(0, 0, 0, 0.82); ctx.fill();
        let x = x0; l.forEach(p => { const dita = j.ini + idx <= j.atual; ctx.set_source_rgba(1, 1, 1, dita ? 1 : 0.55); ctx.move_to(x, y); ctx.show_text(p); x += ctx.text_extents(p).x_advance + m.esp; idx++; }); });
    },
    /** Dourada: letras em degradê dourado com contorno fino e brilho suave (fé, luxo, história). */
    dourada(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 4 : 7); if (!j) return;
      ctx.select_font_face('Inter', 0, 1); const pals = j.janela.map(([p]) => p.toUpperCase()), m = linha(ctx, pals, shorts ? 80 : 60, W * 0.86), y = yLeg(H, shorts, 0.72, 0.87);
      let x = (W - m.larg) / 2; const c = ctx.c;
      pals.forEach((p, i) => { const [, a] = j.janela[i], dita = j.ini + i <= j.atual, ap = eo((tempo - a + 0.06) / 0.2), w = ctx.text_extents(p).x_advance;
        const g = ctx.linear(0, y - m.tam * 0.8, 0, y + m.tam * 0.1); g.add_color_stop_rgba(0, 1, 0.95, 0.7, dito(dita)); g.add_color_stop_rgba(0.5, 0.98, 0.78, 0.3, dito(dita)); g.add_color_stop_rgba(1, 0.75, 0.5, 0.15, dito(dita));
        c.save(); sombra(ctx, 'rgba(255,190,80,0.45)', m.tam * 0.35); ctx.move_to(x, y - (dita ? (1 - ap) * m.tam * 0.15 : 0)); ctx.text_path(p); ctx.set_source_rgba(0.25, 0.15, 0.03, dito(dita)); ctx.set_line_width(m.tam * 0.08); ctx.stroke_preserve(); ctx.set_source(g); ctx.fill(); c.restore();
        x += w + m.esp; });
      function dito(d) { return d ? 1 : 0.35; }
    },
    /** Máquina de escrever: a frase é datilografada letra a letra, com cursor piscando. */
    maquina(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 5 : 8); if (!j) return;
      const tp = j.janela, ini = tp[0][1], fim = tp[tp.length - 1][2] || tp[tp.length - 1][1] + 0.4, frase = tp.map(([p]) => p).join(' ');
      ctx.select_font_face('Courier New', 0, 1); const tam = caber(ctx, frase, shorts ? 56 : 44, W * 0.84), n = Math.floor(frase.length * cl((tempo - ini) / Math.max(0.2, (fim - ini) * 0.85)));
      const vis = frase.slice(0, n), larg = ctx.text_extents(frase).x_advance, x = (W - larg) / 2, y = yLeg(H, shorts, 0.75, 0.88);
      U.util.rrect(ctx, x - tam * 0.5, y - tam * 1.05, larg + tam, tam * 1.5, 10); ctx.set_source_rgba(0.96, 0.94, 0.88, 0.94); ctx.fill();
      ctx.set_source_rgb(0.1, 0.1, 0.1); ctx.move_to(x, y); ctx.show_text(vis);
      if (Math.floor(tempo * 2.5) % 2 === 0) { const cx = x + ctx.text_extents(vis).x_advance + 4; ctx.rectangle(cx, y - tam * 0.8, tam * 0.08, tam * 0.95); ctx.fill(); }
    },
    /** Glitch: separação RGB e tremida a cada palavra nova (terror, Backrooms, mistério). */
    glitch(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 3 : 6); if (!j) return;
      ctx.select_font_face('Inter', 0, 1); const pals = j.janela.map(([p]) => p.toUpperCase()), m = linha(ctx, pals, shorts ? 80 : 62, W * 0.86), y = yLeg(H, shorts, 0.72, 0.87);
      const a = j.tp[j.atual][1], forca = Math.max(0, 1 - (tempo - a) / 0.25), d = (6 + 10 * forca) * (shorts ? 1 : 0.8), jit = forca * 8 * Math.sin(tempo * 90);
      let x = (W - m.larg) / 2;
      pals.forEach((p, i) => { const dita = j.ini + i <= j.atual, w = ctx.text_extents(p).x_advance, al = dita ? 1 : 0.35;
        ctx.set_source_rgba(1, 0.1, 0.25, 0.75 * al); ctx.move_to(x - d + jit, y); ctx.show_text(p);
        ctx.set_source_rgba(0.1, 0.9, 1, 0.75 * al); ctx.move_to(x + d - jit, y + 2); ctx.show_text(p);
        ctx.move_to(x, y); ctx.text_path(p); ctx.set_source_rgba(0, 0, 0, 0.85 * al); ctx.set_line_width(m.tam * 0.12); ctx.set_line_join(1); ctx.stroke_preserve(); ctx.set_source_rgba(1, 1, 1, al); ctx.fill(); x += w + m.esp; });
      if (forca > 0.4) { ctx.rectangle(0, y - m.tam * (0.3 + 0.4 * Math.random()), W, 4 + 8 * forca); ctx.set_source_rgba(1, 1, 1, 0.25 * forca); ctx.fill(); }
    },
    /** Bolha: cada palavra numa pílula branca; a palavra falada vira pílula colorida e cresce. */
    bolha(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 3 : 5); if (!j) return;
      ctx.select_font_face('Inter', 0, 1); const pals = j.janela.map(([p]) => p), m = linha(ctx, pals, shorts ? 64 : 50, W * 0.74), y = yLeg(H, shorts, 0.72, 0.87), cor = tema.destaque || [0.49, 0.42, 0.94];
      let x = (W - m.larg - m.esp * pals.length) / 2;
      pals.forEach((p, i) => { const at = j.ini + i === j.atual, w = ctx.text_extents(p).x_advance, k = at ? pop((tempo - j.janela[i][1]) / 0.16) : 1, pad = m.tam * 0.35;
        ctx.save(); ctx.translate(x + w / 2 + pad, y - m.tam * 0.32); ctx.scale(at ? 1.08 * k : 1, at ? 1.08 * k : 1);
        U.util.rrect(ctx, -w / 2 - pad, -m.tam * 0.72, w + pad * 2, m.tam * 1.3, m.tam * 0.65); ctx.set_source_rgb(...(at ? cor : [1, 1, 1])); ctx.fill();
        ctx.set_source_rgb(...(at ? [1, 1, 1] : [0.08, 0.08, 0.1])); ctx.move_to(-w / 2, m.tam * 0.32); ctx.show_text(p); ctx.restore();
        x += w + pad * 2 + m.esp * 0.6; });
    },
    /** Cinema: faixa preta embaixo, frase inteira em fonte fina com espaçamento largo (documentário). */
    cinema(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 7 : 12); if (!j) return;
      const frase = j.janela.map(([p]) => p).join(' '), a = eo((tempo - j.janela[0][1] + 0.05) / 0.35);
      ctx.select_font_face('Inter', 0, 0); const tam = caber(ctx, frase, shorts ? 46 : 38, W * 0.86), larg = ctx.text_extents(frase).x_advance, y = yLeg(H, shorts, 0.8, 0.9);
      const g = ctx.linear(0, y - tam * 2.4, 0, y + tam * 1.4); g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(0.45, 0, 0, 0, 0.7); g.add_color_stop_rgba(1, 0, 0, 0, 0.8); ctx.rectangle(0, y - tam * 2.4, W, tam * 3.8); ctx.set_source(g); ctx.fill();
      ctx.set_source_rgba(1, 1, 1, 0.95 * a); ctx.move_to((W - larg) / 2, y); ctx.show_text(frase);
      ctx.rectangle(W / 2 - 40, y + tam * 0.6, 80, 3); ctx.set_source_rgba(...(tema.destaque || [0.95, 0.8, 0.45]), a); ctx.fill();
    },
    /** Duas cores: metade da frase branca e a palavra-chave numa cor forte com contorno (estilo podcast cortes). */
    duas_cores(ctx, tema, cena, tempo, W, H, shorts) {
      const j = jan(cena, tempo, shorts ? 4 : 6); if (!j) return;
      ctx.select_font_face('Inter', 0, 1); const pals = j.janela.map(([p]) => p.toUpperCase()), m = linha(ctx, pals, shorts ? 74 : 58, W * 0.86), y = yLeg(H, shorts, 0.72, 0.87);
      const maior = pals.reduce((b, p, i) => p.length > pals[b].length ? i : b, 0); let x = (W - m.larg) / 2;
      pals.forEach((p, i) => { const dita = j.ini + i <= j.atual, w = ctx.text_extents(p).x_advance, chave = i === maior;
        ctx.move_to(x, y); ctx.text_path(p); ctx.set_source_rgba(0, 0, 0, dita ? 1 : 0.4); ctx.set_line_width(m.tam * 0.16); ctx.set_line_join(1); ctx.stroke_preserve();
        ctx.set_source_rgba(...(chave ? [0.2, 0.95, 0.4] : [1, 1, 1]), dita ? 1 : 0.4); ctx.fill(); x += w + m.esp; });
    },
  });
  E.NOMES_LEGENDA = Object.assign(E.NOMES_LEGENDA || {}, { pro: 'Profissional', contorno: 'Contorno', caixa: 'Caixa colorida', karaoke: 'Karaokê', neon: 'Neon', minimal: 'Minimal',
    impacto: 'Impacto (1 palavra)', tiktok: 'TikTok', dourada: 'Dourada', maquina: 'Máquina de escrever', glitch: 'Glitch (terror)', bolha: 'Bolhas', cinema: 'Cinema', duas_cores: 'Duas cores' });
})(window.UMBRA = window.UMBRA || {});
