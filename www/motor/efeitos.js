/** UMBRA Motor — curvas de animação e efeitos de texto/número (porte de efeitos.py). */
(function (U) {
  'use strict';
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease_in_out = t => { t = clamp(t); return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; };
  const ease_out = t => 1 - (1 - clamp(t)) ** 3;
  const overshoot = (t, c = 1.70158) => { t = clamp(t); return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  function bounce(t) {
    t = clamp(t); const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) { t -= 1.5 / d; return n * t * t + 0.75; }
    if (t < 2.5 / d) { t -= 2.25 / d; return n * t * t + 0.9375; }
    t -= 2.625 / d; return n * t * t + 0.984375;
  }
  const elastic = t => { t = clamp(t); if (t === 0 || t === 1) return t; return 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1; };
  const spring = (t, rigidez = 12, amortecimento = 4.5) => 1 - Math.exp(-amortecimento * clamp(t)) * Math.cos(rigidez * clamp(t));
  const pulse = (tempo, freq = 2.2, amp = 0.06) => 1 + amp * (0.5 + 0.5 * Math.sin(tempo * freq * 2 * Math.PI));
  const stagger = (i, t_global, atraso = 0.08, dur = 0.45) => clamp((t_global - i * atraso) / dur);

  /** Entradas: devolvem [alpha, dx, dy, escala]. */
  function entrada(nome, t, distancia = 140) {
    switch (nome) {
      case 'fade in': return [ease_out(t), 0, 0, 1];
      case 'slide in': { const k = ease_out(t); return [k, (1 - k) * distancia, 0, 1]; }
      case 'pop in': return [clamp(t * 3), 0, 0, Math.max(0.001, overshoot(t))];
      case 'scale up': return [ease_out(t), 0, 0, 0.8 + 0.2 * ease_out(t)];
      case 'blur in': { const k = ease_out(t); return [k, 0, 0, 1.08 - 0.08 * k]; }
      case 'bounce': return [clamp(t * 4), 0, -(1 - bounce(t)) * distancia * 2, 1];
      case 'elastic': return [clamp(t * 3), 0, 0, Math.max(0.001, elastic(t))];
      default: return [1, 0, 0, 1];
    }
  }
  const typewriter = (s, t) => s.slice(0, Math.floor(s.length * clamp(t)));
  const count_up = (v, t) => v * ease_out(t);
  const text_swap = (words, tempo, intervalo = 1) => words.length ? words[Math.floor(tempo / intervalo) % words.length] : '';

  /** Mantém o formato do número original (1889, 3,5 ou 8.000.000). */
  function formatar_numero(v, modelo) {
    let casas = 0;
    const i = modelo.lastIndexOf(',');
    if (i >= 0) { const d = modelo.slice(i + 1); if (/^\d{1,2}$/.test(d)) casas = d.length; }
    let s = v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    if (modelo.length === 4 && /^\d+$/.test(modelo)) s = s.replace(/\./g, '');
    return s;
  }
  function punch_zoom(dt, forca = 0.1, dur = 0.35) {
    if (dt < 0 || dt > dur) return 1;
    const k = dt / dur;
    return 1 + forca * (1 - ease_out(k)) * Math.min(1, k * 8);
  }
  U.fx = { clamp, ease_in_out, ease_out, overshoot, bounce, elastic, spring, pulse, stagger, entrada, typewriter, count_up, text_swap, formatar_numero, punch_zoom, bar_grow: ease_out };
})(window.UMBRA = window.UMBRA || {});
