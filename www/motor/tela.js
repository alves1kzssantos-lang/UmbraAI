/**
 * UMBRA Motor — camada de desenho.
 *
 * O motor original foi escrito em Python com Cairo. Esta classe expõe a mesma API do Cairo
 * (move_to, curve_to, arc, fill_preserve, text_path, …) sobre o Canvas 2D do navegador, para que
 * cenários, personagens e objetos sejam portados linha a linha e desenhem igual nos dois motores.
 *
 * Diferenças tratadas aqui:
 *  - no Cairo, fill() e stroke() consomem o caminho; no Canvas, não (fazemos beginPath depois);
 *  - no Cairo existe uma única "fonte de cor" para preencher e contornar;
 *  - text_path guarda o texto com a transformação do momento e ele é pintado no fill/stroke seguinte;
 *  - paint() pinta a tela inteira, ignorando a transformação atual (respeitando o recorte).
 */
(function (U) {
  'use strict';

  const css = (r, g, b, a) =>
    a === undefined || a >= 1
      ? `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`
      : `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${Math.max(0, a)})`;

  /** Gradiente no formato do Cairo (add_color_stop_rgb/rgba). */
  class Gradiente {
    constructor(g) { this.g = g; }
    add_color_stop_rgb(o, r, g, b) { this.g.addColorStop(Math.min(1, Math.max(0, o)), css(r, g, b)); }
    add_color_stop_rgba(o, r, g, b, a) { this.g.addColorStop(Math.min(1, Math.max(0, o)), css(r, g, b, a)); }
  }

  class Tela {
    /** @param {HTMLCanvasElement} canvas  @param {number} escala fator entre o espaço de desenho e os pixels reais */
    constructor(canvas, escala = 1) {
      this.canvas = canvas;
      this.c = canvas.getContext('2d', { alpha: false, willReadFrequently: false });
      this.escala = escala;
      this._fonte = { fam: 'Inter', peso: 700, tam: 20 };
      this._pilha = [];
      this._px = 0; this._py = 0;
      this._sub = false;
      this._textos = [];
      this.c.setTransform(escala, 0, 0, escala, 0, 0);
      this.c.lineCap = 'butt'; this.c.lineJoin = 'miter';
    }

    // ---- estado ----
    save() { this.c.save(); this._pilha.push({ ...this._fonte }); }
    restore() { this.c.restore(); if (this._pilha.length) this._fonte = this._pilha.pop(); }
    translate(x, y) { this.c.translate(x, y); }
    scale(x, y) { this.c.scale(x, y); }
    rotate(a) { this.c.rotate(a); }
    reiniciar() { this.c.setTransform(this.escala, 0, 0, this.escala, 0, 0); this.c.globalAlpha = 1; this.c.beginPath(); this._textos = []; }

    // ---- caminho ----
    new_path() { this.c.beginPath(); this._textos = []; }
    new_sub_path() { this._sub = true; }
    move_to(x, y) { this.c.moveTo(x, y); this._px = x; this._py = y; this._sub = false; }
    line_to(x, y) { this.c.lineTo(x, y); this._px = x; this._py = y; }
    curve_to(a, b, c, d, e, f) { this.c.bezierCurveTo(a, b, c, d, e, f); this._px = e; this._py = f; }
    close_path() { this.c.closePath(); }
    rectangle(x, y, w, h) { this.c.rect(x, y, w, h); }
    arc(x, y, r, a1, a2) {
      r = Math.max(0, r);
      if (this._sub) { this.c.moveTo(x + r * Math.cos(a1), y + r * Math.sin(a1)); this._sub = false; }
      this.c.arc(x, y, r, a1, a2);
      this._px = x + r * Math.cos(a2); this._py = y + r * Math.sin(a2);
    }

    // ---- cor ----
    set_source_rgb(r, g, b) { this.c.fillStyle = this.c.strokeStyle = css(r, g, b); }
    set_source_rgba(r, g, b, a) { this.c.fillStyle = this.c.strokeStyle = css(r, g, b, a); }
    set_source(grad) { this.c.fillStyle = this.c.strokeStyle = grad.g; }
    linear(x0, y0, x1, y1) { return new Gradiente(this.c.createLinearGradient(x0, y0, x1, y1)); }
    radial(x0, y0, r0, x1, y1, r1) { return new Gradiente(this.c.createRadialGradient(x0, y0, Math.max(0, r0), x1, y1, Math.max(0, r1))); }
    set_line_width(w) { this.c.lineWidth = Math.max(0, w); }
    get_line_width() { return this.c.lineWidth; }
    set_line_cap(v) { this.c.lineCap = v === 1 ? 'round' : v === 2 ? 'square' : 'butt'; }
    set_line_join(v) { this.c.lineJoin = v === 1 ? 'round' : v === 2 ? 'bevel' : 'miter'; }

    // ---- pintura ----
    _pintarTextos(modo) {
      for (const t of this._textos) {
        this.c.save();
        this.c.setTransform(t.m);
        this.c.font = t.font;
        if (modo === 'fill') this.c.fillText(t.s, t.x, t.y);
        else this.c.strokeText(t.s, t.x, t.y);
        this.c.restore();
      }
    }
    fill_preserve() { this.c.fill(); this._pintarTextos('fill'); }
    stroke_preserve() { this.c.stroke(); this._pintarTextos('stroke'); }
    fill() { this.fill_preserve(); this.new_path(); }
    stroke() { this.stroke_preserve(); this.new_path(); }
    clip() { this.c.clip(); this.new_path(); }
    paint() {
      // cobre a tela inteira no espaço de desenho atual (assim gradientes ficam no lugar em qualquer escala)
      const m = this.c.getTransform(), inv = m.inverse(), W = this.canvas.width, H = this.canvas.height;
      if (!isFinite(inv.a)) { this.c.save(); this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.fillRect(0, 0, W, H); this.c.restore(); return; }
      const P = [[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => [inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f]);
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
      this.c.fillRect(x0 - 2, y0 - 2, Math.max(...xs) - x0 + 4, Math.max(...ys) - y0 + 4);
    }
    paint_with_alpha(a) { const g = this.c.globalAlpha; this.c.globalAlpha = g * a; this.paint(); this.c.globalAlpha = g; }
    /** Opacidade para tudo o que for desenhado em seguida (substitui push_group/paint_with_alpha). */
    alpha(a) { this.c.globalAlpha = Math.max(0, Math.min(1, a)); }

    // ---- texto ----
    select_font_face(fam, _inclinacao, peso) { this._fonte.fam = fam || 'Inter'; this._fonte.peso = peso ? 700 : 400; }
    set_font_size(t) { this._fonte.tam = t; }
    _font() { return `${this._fonte.peso} ${this._fonte.tam}px "${this._fonte.fam}", Inter, "SF Pro Display", system-ui, sans-serif`; }
    text_extents(s) {
      this.c.font = this._font();
      const m = this.c.measureText(s);
      const asc = m.actualBoundingBoxAscent || this._fonte.tam * 0.72;
      const desc = m.actualBoundingBoxDescent || 0;
      return { x_advance: m.width, width: m.width, x_bearing: -(m.actualBoundingBoxLeft || 0), height: asc + desc, y_bearing: -asc };
    }
    show_text(s) {
      this.c.font = this._font();
      this.c.fillText(s, this._px, this._py);
      this._px += this.c.measureText(s).width;
    }
    text_path(s) {
      this._textos.push({ s, x: this._px, y: this._py, m: this.c.getTransform(), font: this._font() });
    }
  }

  /** Gerador aleatório com semente (as cenas ficam iguais a cada quadro). */
  function aleatorio(semente) {
    let a = (semente * 2654435761) >>> 0 || 1;
    const r = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { random: r, uniform: (x, y) => x + (y - x) * r(), choice: l => l[Math.floor(r() * l.length) % l.length] };
  }

  const rad = g => (g * Math.PI) / 180;
  const clareia = (c, k) => c.map(x => Math.min(1, x + (1 - x) * k));
  const escurece = (c, k) => c.map(x => x * (1 - k));

  function rrect(ctx, x, y, w, h, r) {
    ctx.new_sub_path();
    ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    ctx.arc(x + r, y + r, r, Math.PI, 1.5 * Math.PI);
    ctx.close_path();
  }

  U.Tela = Tela;
  U.util = { css, aleatorio, rad, clareia, escurece, rrect };
})(window.UMBRA = window.UMBRA || {});
