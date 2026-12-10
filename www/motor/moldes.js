/**
 * UMBRA · Moldes de edição
 * A cena animada é desenhada numa camada e depois "montada" dentro de um estilo de edição:
 *  Neutro · Dinâmico (raios girando + cena no círculo) · Colagem (recortes de papel + letras de jornal)
 *  · Sticker (cartão com borda branca e meio-tom) · Aurora Glass (vidro sobre aurora) · 3D (cartão em perspectiva).
 */
(function (U) {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const LISTA = { neutro: 'Neutro', colagem: 'Colagem', aurora: 'Aurora Glass', '3d': '3D' }; // Dinâmico (roxo) e Sticker (laranja) saíram
  const DESC = { neutro: 'A cena em tela cheia.', dinamico: 'Raios girando e a cena dentro de um círculo dourado.', colagem: 'Recortes de papel, fita adesiva e letras de jornal.',
    sticker: 'Cartão com borda branca, sombra e fundo meio-tom.', aurora: 'Cartão de vidro sobre uma aurora que se mexe.', '3d': 'Cartão em perspectiva girando devagar.' };
  /** legenda fica em cima nos moldes de cartão */
  const LEG_Y = { dinamico: 0.14, colagem: 0.12, sticker: 0.74, aurora: 0.74, '3d': 0.76 }; // zona segura de Shorts/TikTok/Reels

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  /**
   * Monta o quadro final. c = contexto 2D cru do canvas final (pixels), cena = canvas com a cena já desenhada.
   * t = tempo global (s), ti = tempo dentro da cena, idx = índice da cena (varia ângulos e cores).
   */
  function compor(c, cena, molde, t, ti, idx, W, H) {
    const S = Math.min(W, H) / 1080, ret = H > W;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over';
    if (molde === 'dinamico') {
      const cx = W / 2, cy = H * (ret ? 0.52 : 0.5), R = Math.max(W, H);
      c.fillStyle = '#5b2bd1'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(cx, cy); c.rotate(t * 0.35);
      for (let i = 0; i < 24; i++) { c.rotate(PI / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(-R * 0.13, -R); c.lineTo(R * 0.13, -R); c.closePath(); c.fillStyle = i % 2 ? 'rgba(186,160,255,.55)' : 'rgba(120,80,240,.35)'; c.fill(); }
      c.restore();
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(cx, cy, (ret ? W * 0.42 : H * 0.42) + i * 40 * S + (t * 60 * S) % (40 * S), 0, 2 * PI); c.strokeStyle = `rgba(255,255,255,${0.25 - i * 0.045})`; c.lineWidth = 6 * S; c.stroke(); }
      const r = ret ? W * 0.4 : H * 0.4, pulso = 1 + 0.015 * sin(t * 4);
      c.save(); c.translate(cx, cy); c.scale(pulso, pulso);
      c.beginPath(); c.arc(0, 0, r + 18 * S, 0, 2 * PI); c.fillStyle = '#ffcf1f'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 40 * S; c.fill(); c.shadowColor = 'transparent';
      c.beginPath(); c.arc(0, 0, r, 0, 2 * PI); c.clip();
      const k = Math.max((2 * r) / W, (2 * r) / H) * 1.15; c.drawImage(cena, -W * k / 2, -H * k * 0.55, W * k, H * k);
      c.restore();
    } else if (molde === 'colagem') {
      c.fillStyle = '#2a1846'; c.fillRect(0, 0, W, H);
      const r = U.util.aleatorio(7);
      for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(255,255,255,${r.random() * 0.05})`; c.fillRect(r.random() * W, r.random() * H, 2 * S, 2 * S); } // textura de papel
      for (let i = 0; i < 6; i++) { c.save(); c.translate(r.random() * W, r.random() * H); c.rotate((r.random() - 0.5) * 0.8); c.fillStyle = ['#e8dcc4', '#d9c9a8', '#f2ead8'][i % 3]; c.globalAlpha = 0.18; c.fillRect(-160 * S, -60 * S, 320 * S, 120 * S); c.restore(); }
      c.globalAlpha = 1;
      const w = W * (ret ? 0.84 : 0.62), h = w * H / W, x = (W - w) / 2, y = H * (ret ? 0.24 : 0.17), ang = (idx % 2 ? 1 : -1) * 0.035 + sin(t * 0.8) * 0.006;
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(ang);
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30 * S; c.shadowOffsetY = 12 * S; c.fillStyle = '#f4efe4'; c.fillRect(-w / 2 - 22 * S, -h / 2 - 22 * S, w + 44 * S, h + 80 * S); c.shadowColor = 'transparent';
      c.drawImage(cena, -w / 2, -h / 2, w, h);
      for (const [dx, dy, a] of [[-w / 2 + 30 * S, -h / 2 - 20 * S, -0.5], [w / 2 - 30 * S, -h / 2 - 20 * S, 0.5]]) { c.save(); c.translate(dx, dy); c.rotate(a); c.fillStyle = 'rgba(240,225,170,.85)'; c.fillRect(-70 * S, -18 * S, 140 * S, 36 * S); c.restore(); }
      c.restore();
      c.save(); c.font = `700 ${26 * S}px Inter`; c.fillStyle = 'rgba(255,255,255,.55)'; c.translate(W / 2, H * (ret ? 0.93 : 0.95)); c.rotate(-0.04); c.textAlign = 'center'; c.fillText('·  U M B R A   A P R E S E N T A  ·', 0, 0); c.restore();
    } else if (molde === 'sticker') {
      const cores = ['#ff6a1f', '#e8336e', '#2a6fff', '#14a85a', '#7a4dff'], bg = cores[idx % cores.length];
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(0,0,0,.09)'; for (let yy = 0; yy < H; yy += 28 * S) for (let xx = (yy / (28 * S)) % 2 ? 14 * S : 0; xx < W; xx += 28 * S) { c.beginPath(); c.arc(xx, yy, 5 * S, 0, 2 * PI); c.fill(); }
      const w = W * (ret ? 0.86 : 0.7), h = w * H / W * (ret ? 0.78 : 1), x = (W - w) / 2, y = H * (ret ? 0.12 : 0.1), ang = sin(t * 1.3 + idx) * 0.012;
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(ang);
      rr(c, -w / 2 - 16 * S, -h / 2 - 16 * S, w + 32 * S, h + 32 * S, 46 * S); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 0; c.shadowOffsetX = 14 * S; c.shadowOffsetY = 18 * S; c.fill(); c.shadowColor = 'transparent';
      rr(c, -w / 2, -h / 2, w, h, 32 * S); c.save(); c.clip(); const k = Math.max(w / W, h / H); c.drawImage(cena, -W * k / 2, -H * k / 2, W * k, H * k); c.restore();
      c.restore();
    } else if (molde === 'aurora') {
      const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#07061a'); g.addColorStop(1, '#0d1430'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const blobs = [['#7c3cff', 0.3, 0.25], ['#22e1c3', 0.75, 0.35], ['#ff4fb0', 0.5, 0.8], ['#3a7bff', 0.2, 0.7]];
      c.filter = `blur(${90 * S}px)`; blobs.forEach(([col, bx, by], i) => { c.beginPath(); c.arc(W * (bx + 0.08 * sin(t * 0.5 + i)), H * (by + 0.06 * cos(t * 0.4 + i * 2)), Math.min(W, H) * 0.42, 0, 2 * PI); c.fillStyle = col; c.globalAlpha = 0.75; c.fill(); }); c.filter = 'none'; c.globalAlpha = 1;
      const w = W * (ret ? 0.88 : 0.74), h = w * H / W * (ret ? 0.8 : 1), x = (W - w) / 2, y = H * (ret ? 0.1 : 0.08);
      rr(c, x - 14 * S, y - 14 * S, w + 28 * S, h + 28 * S, 44 * S); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2 * S; c.stroke();
      rr(c, x, y, w, h, 34 * S); c.save(); c.clip(); const k = Math.max(w / W, h / H); c.drawImage(cena, x + (w - W * k) / 2, y + (h - H * k) / 2, W * k, H * k);
      const brilho = c.createLinearGradient(x, y, x + w, y + h); brilho.addColorStop(0, 'rgba(255,255,255,.18)'); brilho.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = brilho; c.fillRect(x, y, w, h); c.restore();
    } else if (molde === '3d') {
      c.fillStyle = '#060608'; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(124,108,240,.25)'; c.lineWidth = 2 * S; const hz = H * 0.72;
      for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 40 * S, hz); c.lineTo(W / 2 + i * 260 * S, H); c.stroke(); }
      for (let j = 0; j < 10; j++) { const yy = hz + j * j * 6 * S; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      const w = W * (ret ? 0.8 : 0.66), h = w * H / W * (ret ? 0.8 : 1), ang = sin(t * 0.6) * 0.18;
      c.save(); c.translate(W / 2, H * (ret ? 0.44 : 0.45)); c.transform(cos(ang), sin(ang) * 0.12, -sin(ang) * 0.25, 1, 0, 0); c.scale(1 - Math.abs(ang) * 0.3, 1);
      c.shadowColor = 'rgba(124,108,240,.6)'; c.shadowBlur = 60 * S; rr(c, -w / 2, -h / 2, w, h, 30 * S); c.fillStyle = '#000'; c.fill(); c.shadowColor = 'transparent';
      c.save(); rr(c, -w / 2, -h / 2, w, h, 30 * S); c.clip(); const k = Math.max(w / W, h / H); c.drawImage(cena, -W * k / 2, -H * k / 2, W * k, H * k); c.restore();
      rr(c, -w / 2, -h / 2, w, h, 30 * S); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3 * S; c.stroke();
      c.restore();
    } else c.drawImage(cena, 0, 0);
    c.restore(); c.beginPath();
  }

  /** Legenda "recorte de jornal" (molde Colagem): cada letra num pedaço de papel diferente. */
  function legendaRecorte(ctx, tema, cena, tempo, W, H, shorts) {
    const tp = cena._palavras; if (!tp || !tp.length) return;
    const por = 3, atual = Math.max(0, tp.filter(([, a]) => a <= tempo).length - 1), ini = Math.floor(atual / por) * por, jan = tp.slice(ini, Math.min(atual + 1, ini + por));
    const txt = jan.map(([p]) => p.toUpperCase()).join(' '), tam = shorts ? 96 : 74, raw = ctx.c, r = U.util.aleatorio(ini * 13 + 5);
    const fontes = ['Anton', 'Archivo Black', 'Inter', 'Georgia'], fundos = ['#f4efe4', '#111', '#ffcf1f', '#e94b5a', '#fff', '#8a63ff'], tintas = { '#111': '#fff', '#e94b5a': '#fff', '#8a63ff': '#fff' };
    const letras = [...txt]; let larg = 0; const med = letras.map(ch => { const f = fontes[Math.floor(r.random() * fontes.length)], t = tam * (0.85 + r.random() * 0.3); ctx.c.font = `700 ${t}px "${f}"`; const w = ch === ' ' ? tam * 0.35 : ctx.c.measureText(ch).width + tam * 0.22; larg += w; return { ch, f, t, w, bg: fundos[Math.floor(r.random() * fundos.length)], rot: (r.random() - 0.5) * 0.25 }; });
    let k = Math.min(1, W * 0.9 / larg), x = (W - larg * k) / 2; const y = H * (U._legY || 0.12);
    raw.save(); med.forEach((m, i) => { if (m.ch !== ' ') { raw.save(); const p = raw.getTransform(); raw.translate(x + m.w * k / 2, y); raw.rotate(m.rot); raw.scale(k, k);
      raw.fillStyle = m.bg; raw.shadowColor = 'rgba(0,0,0,.4)'; raw.shadowBlur = 8; raw.fillRect(-m.w / 2, -m.t * 0.62, m.w, m.t * 1.12); raw.shadowColor = 'transparent';
      raw.fillStyle = tintas[m.bg] || '#111'; raw.font = `700 ${m.t}px "${m.f}"`; raw.textAlign = 'center'; raw.fillText(m.ch, 0, m.t * 0.36); raw.restore(); } x += m.w * k; }); raw.restore(); raw.beginPath();
  }
  if (U.extras && U.extras.legendas) U.extras.legendas.recorte = legendaRecorte;

  U.moldes = { LISTA, DESC, LEG_Y, compor };
})(window.UMBRA = window.UMBRA || {});
