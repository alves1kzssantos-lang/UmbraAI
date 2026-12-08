/**
 * UMBRA · Motor 2 — IMPACTO (efeitos e sons)
 *
 *  - 16 efeitos sonoros novos sintetizados na hora (trovão, vento, chuva, bolhas, decolagem, moeda, digitação…),
 *    somados aos 14 do som.js: tudo sem arquivo e sem direitos autorais;
 *  - som ambiente por cenário (chuva na tempestade, bolhas no fundo do mar, vento na montanha…);
 *  - som de cada objeto e de cada transição do Motor Anima;
 *  - "ducking": a trilha abaixa sozinha quando a narração fala;
 *  - efeitos visuais sincronizados com o som (clarão no impacto, trovão junto do relâmpago, tremor no "braam").
 */
(function (U) {
  'use strict';
  const PI = Math.PI, sin = Math.sin;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const cfg = () => (U.motores && U.motores.cfg && U.motores.cfg.impacto) || {};

  // ---------- síntese ----------
  function ruido(n, s) { const r = U.util.aleatorio(s + 11), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = r.random() * 2 - 1; return a; }
  function pb(x, a) { const y = new Float32Array(x.length); let v = 0; for (let i = 0; i < x.length; i++) { v += a * (x[i] - v); y[i] = v; } return y; }   // passa-baixa
  function pa(x, a) { const l = pb(x, a), y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] - l[i]; return y; } // passa-alta
  function tom(n, sr, f, dec, harm = [1]) { const y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; let s = 0; harm.forEach((h, k) => s += Math.sin(2 * PI * f * (k + 1) * t) * h); y[i] = s * Math.exp(-t * dec); } return y; }

  const NOVOS = {
    trovao(sr) { const n = Math.floor(sr * 3), r = pb(ruido(n, 1), 0.04), y = new Float32Array(n), cr = pa(ruido(n, 2), 0.3);
      for (let i = 0; i < n; i++) { const t = i / sr; y[i] = r[i] * 3.2 * Math.exp(-t * 1.1) * (0.6 + 0.4 * Math.sin(t * 9) ** 2) + cr[i] * Math.exp(-t * 18) * 0.5; } return y; },
    vento(sr) { const n = Math.floor(sr * 4), r = ruido(n, 3), y = new Float32Array(n); let v = 0;
      for (let i = 0; i < n; i++) { const t = i / sr, a = 0.01 + 0.03 * (0.5 + 0.5 * Math.sin(t * 1.3) * Math.sin(t * 0.7)); v += a * (r[i] - v); y[i] = v * 2.2; } return y; },
    chuva(sr) { const n = Math.floor(sr * 4), r = pa(ruido(n, 4), 0.2), y = new Float32Array(n), g = U.util.aleatorio(5);
      for (let i = 0; i < n; i++) y[i] = r[i] * 0.16;
      for (let k = 0; k < 260; k++) { const i0 = Math.floor(g.random() * (n - 400)); for (let j = 0; j < 300; j++) y[i0 + j] += r[i0 + j] * Math.exp(-j / 40) * 0.5; } return y; },
    bolhas(sr) { const n = Math.floor(sr * 3), y = new Float32Array(n), g = U.util.aleatorio(6);
      for (let k = 0; k < 22; k++) { const i0 = Math.floor(g.random() * (n - sr * 0.1)), f0 = 300 + g.random() * 500, m = Math.floor(sr * 0.08);
        let fase = 0; for (let j = 0; j < m; j++) { const t = j / sr; fase += 2 * PI * (f0 + 2500 * t) / sr; y[i0 + j] += Math.sin(fase) * Math.exp(-t * 45) * 0.35; } } return y; },
    drone(sr) { const n = Math.floor(sr * 4), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr; y[i] = (Math.sin(2 * PI * 55 * t) + 0.6 * Math.sin(2 * PI * 82.4 * t + Math.sin(t * 0.5)) + 0.3 * Math.sin(2 * PI * 110.3 * t)) * 0.18; } return y; },
    bipes(sr) { const n = Math.floor(sr * 3), y = new Float32Array(n), hum = tom(n, sr, 60, 0, [1, 0.4]);
      for (let i = 0; i < n; i++) y[i] = hum[i] * 0.05;
      [0.2, 0.5, 1.4, 1.55, 2.4].forEach((t0, k) => { const i0 = Math.floor(t0 * sr), m = Math.floor(sr * 0.07); for (let j = 0; j < m; j++) y[i0 + j] += Math.sin(2 * PI * (k % 2 ? 1760 : 1320) * j / sr) * 0.22; }); return y; },
    ondas(sr) { const n = Math.floor(sr * 5), r = pb(ruido(n, 7), 0.08), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr; y[i] = r[i] * 1.6 * (0.25 + 0.75 * Math.max(0, Math.sin(t * 1.25)) ** 2); } return y; },
    passaros(sr) { const n = Math.floor(sr * 4), y = new Float32Array(n), g = U.util.aleatorio(8);
      for (let k = 0; k < 9; k++) { const i0 = Math.floor(g.random() * (n - sr * 0.3)), f0 = 2600 + g.random() * 1500;
        for (let c = 0; c < 3; c++) { let fase = 0; const a = i0 + Math.floor(c * sr * 0.09), m = Math.floor(sr * 0.06); for (let j = 0; j < m && a + j < n; j++) { const t = j / sr; fase += 2 * PI * (f0 + Math.sin(t * 90) * 600) / sr; y[a + j] += Math.sin(fase) * Math.sin(PI * j / m) * 0.12; } } } return y; },
    cidade(sr) { const n = Math.floor(sr * 4), y = pb(ruido(n, 9), 0.025); for (let i = 0; i < n; i++) y[i] *= 1.4 * (0.8 + 0.2 * Math.sin(i / sr * 0.8)); return y; },
    tictac(sr) { const n = Math.floor(sr * 2), y = new Float32Array(n);
      for (let k = 0; k < 4; k++) { const i0 = Math.floor(k * sr * 0.5), f = k % 2 ? 1900 : 2400, m = Math.floor(sr * 0.03); for (let j = 0; j < m; j++) y[i0 + j] += Math.sin(2 * PI * f * j / sr) * Math.exp(-j / sr * 160) * 0.5; } return y; },
    decolagem(sr) { const n = Math.floor(sr * 2.6), r = pb(ruido(n, 10), 0.08), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr; y[i] = r[i] * 3 * Math.min(1, t * 2) * Math.exp(-Math.max(0, t - 1.6) * 2) + Math.sin(2 * PI * (40 + t * 30) * t) * 0.25 * Math.min(1, t); } return y; },
    motor(sr) { const n = Math.floor(sr * 1.6), y = new Float32Array(n), r = ruido(n, 12); let fase = 0;
      for (let i = 0; i < n; i++) { const t = i / sr, f = 45 + 70 * clamp(t / 0.8); fase += 2 * PI * f / sr; y[i] = (Math.sign(Math.sin(fase)) * 0.25 + r[i] * 0.08) * Math.min(1, t * 8) * Math.min(1, (1.6 - t) * 3); } return pb(y, 0.3); },
    brilho(sr) { const n = Math.floor(sr * 1.3), y = new Float32Array(n);
      [2637, 3136, 3951, 4699, 5274].forEach((f, k) => { const i0 = Math.floor(k * sr * 0.07); for (let j = 0; i0 + j < n; j++) { const t = j / sr; y[i0 + j] += Math.sin(2 * PI * f * t) * Math.exp(-t * 5) * 0.12; } }); return y; },
    fanfarra(sr) { const n = Math.floor(sr * 1.6), y = new Float32Array(n);
      [[0, 523], [0.14, 659], [0.28, 784], [0.42, 1046]].forEach(([t0, f], k) => { const i0 = Math.floor(t0 * sr), m = k === 3 ? n - i0 : Math.floor(sr * 0.16);
        for (let j = 0; j < m && i0 + j < n; j++) { const t = j / sr; let s = 0; for (let h = 1; h <= 5; h++) s += Math.sin(2 * PI * f * h * t) / h; y[i0 + j] += s * 0.16 * Math.min(1, t * 60) * Math.exp(-t * (k === 3 ? 1.6 : 6)); } }); return y; },
    moeda(sr) { const n = Math.floor(sr * 0.7), a = tom(n, sr, 1975, 7, [1, 0.5, 0.25]), b = tom(n, sr, 2637, 6, [1, 0.4]), y = new Float32Array(n), d = Math.floor(sr * 0.07);
      for (let i = 0; i < n; i++) y[i] = a[i] * 0.22 + (i >= d ? b[i - d] * 0.25 : 0); return y; },
    digitar(sr) { const n = Math.floor(sr * 1.2), y = new Float32Array(n), g = U.util.aleatorio(13), r = ruido(n, 13);
      for (let k = 0; k < 12; k++) { const i0 = Math.floor((k * 0.09 + g.random() * 0.03) * sr), m = Math.floor(sr * 0.02); for (let j = 0; j < m && i0 + j < n; j++) y[i0 + j] += r[i0 + j] * Math.exp(-j / sr * 300) * 0.5; } return pa(y, 0.4); },
    swell(sr) { const n = Math.floor(sr * 1.4), r = pa(ruido(n, 14), 0.25), y = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i / n; y[i] = r[i] * k ** 3 * 0.55; } return y; },
    sub(sr) { const n = Math.floor(sr * 1.8), y = new Float32Array(n); let fase = 0; for (let i = 0; i < n; i++) { const t = i / sr; fase += 2 * PI * (70 * Math.exp(-t * 2) + 32) / sr; y[i] = Math.sin(fase) * Math.exp(-t * 1.8) * 0.95; } return y; },
    camera(sr) { const n = Math.floor(sr * 0.25), r = ruido(n, 15), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr; y[i] = r[i] * (Math.exp(-t * 90) + (t > 0.09 ? Math.exp(-(t - 0.09) * 70) * 0.7 : 0)) * 0.5; } return y; },
  };
  if (U.som && U.som.SONS) Object.assign(U.som.SONS, NOVOS);

  const NOMES_SONS = { trovao: 'Trovão', vento: 'Vento', chuva: 'Chuva', bolhas: 'Bolhas', drone: 'Drone espacial', bipes: 'Laboratório', ondas: 'Ondas', passaros: 'Pássaros', cidade: 'Cidade', tictac: 'Tique-taque', decolagem: 'Decolagem', motor: 'Motor', brilho: 'Brilho', fanfarra: 'Fanfarra', moeda: 'Moeda', digitar: 'Digitação', swell: 'Subida', sub: 'Grave', camera: 'Câmera', whoosh: 'Whoosh', pop: 'Pop', ding: 'Ding', impacto: 'Impacto', riser: 'Tensão', caixa: 'Caixa registradora', notificacao: 'Notificação', braam: 'Braam', aplausos: 'Aplausos', coracao: 'Coração', rufar: 'Rufar', glitch: 'Glitch', clique: 'Clique' };

  /** Ambiente de cada cenário: [som, ganho]. */
  const AMBIENTE = { tempestade: [['chuva', 0.45], ['vento', 0.25]], fundo_mar: [['bolhas', 0.4], ['drone', 0.2]], espaco: [['drone', 0.35]], montanha: [['vento', 0.45]], neve: [['vento', 0.4]],
    deserto: [['vento', 0.3]], laboratorio: [['bipes', 0.35]], praia: [['ondas', 0.45], ['passaros', 0.25]], ilha: [['ondas', 0.45]], floresta: [['passaros', 0.4], ['vento', 0.15]],
    cidade: [['cidade', 0.3]], noite: [['cidade', 0.22]], cidade_zumbi: [['vento', 0.3], ['drone', 0.15]], castelo: [['vento', 0.3], ['drone', 0.18]], escritorio: [['digitar', 0.15]] };

  /** Som de cada objeto. */
  const OBJETO = { relogio: [[0.3, 'tictac', 0.55]], foguete: [[1.1, 'decolagem', 0.7]], carro: [[0.4, 'motor', 0.6]], aviao: [[0.3, 'decolagem', 0.45]], diamante: [[0.45, 'brilho', 0.6]],
    coroa: [[0.4, 'fanfarra', 0.5]], trofeu: [[0.4, 'fanfarra', 0.5]], moedas: [[0.35, 'moeda', 0.6], [0.6, 'moeda', 0.45]], livro: [[0.3, 'whoosh', 0.3]], microfone: [[0.3, 'clique', 0.5]], lampada: [[0.4, 'ding', 0.45]], celular: [[0.3, 'digitar', 0.35]] };
  const TRANS = { dissolver: 'whoosh', cortina: 'whoosh', iris: 'swell', flash: 'camera', zoom: 'whoosh', deslizar: 'whoosh', chicote: 'whoosh', glitch: 'glitch', luz: 'swell' };

  /** Planeja os eventos sonoros: os do som.js + ambiente, objetos, transições e gancho. */
  function eventos(cenas, base) {
    const ev = base(cenas).filter(e => e[1] !== 'whoosh' || !U.anima); // a transição do Anima escolhe o som de passagem
    const amb = cfg().ambiente !== false; let t = 0;
    cenas.forEach((c, i) => {
      if (i > 0 && U.anima) { const tr = U.anima.transicaoDe(c), s = TRANS[tr] || 'whoosh'; ev.push([t - (s === 'swell' ? 0.9 : 0.06), s, s === 'swell' ? 0.45 : 0.5]); }
      (OBJETO[c.objeto] || []).forEach(([d, s, g]) => ev.push([t + d, s, g]));
      if (i === 0) ev.push([0, 'sub', 0.7]);
      if (c.layout === 'decisao') { ev.push([t + 0.25, 'tictac', 0.7], [t + 2.25, 'tictac', 0.7], [t + Math.max(0.6, c.duracao - 0.35), 'ding', 0.55]); }
      if (c._cenario === 'tempestade') for (let k = Math.ceil(t / 4.3) * 4.3; k < t + c.duracao; k += 4.3) ev.push([k, 'trovao', 0.7]); // junto com o relâmpago do cenário
      if (amb && AMBIENTE[c._cenario]) AMBIENTE[c._cenario].forEach(([s, g]) => ev.push([t, s, g * 0.55, c.duracao, true]));
      t += c.duracao;
    });
    const k = clamp((cfg().intensidade == null ? 80 : cfg().intensidade) / 80, 0, 1.4);
    return ev.map(e => [e[0], e[1], e[2] * k, e[3], e[4]]);
  }

  /** Volume da trilha seguindo a narração (ducking): curva de ganho a cada 50 ms. */
  function curvaDucking(voz, duracao, alto, baixo) {
    const passo = 0.05, n = Math.max(2, Math.ceil(duracao / passo)), d = voz.getChannelData(0), sr = voz.sampleRate, curva = new Float32Array(n);
    let g = alto;
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i * passo * sr), b = Math.min(d.length, Math.floor((i + 1) * passo * sr)); let s = 0;
      for (let j = a; j < b; j += 8) s += d[j] * d[j];
      const fala = Math.sqrt(s / Math.max(1, (b - a) / 8)) > 0.02, alvo = fala ? baixo : alto;
      g += (alvo - g) * (fala ? 0.55 : 0.12); curva[i] = g;
    }
    return curva;
  }

  /** Efeitos visuais sincronizados com os sons da cena (clarão, raio, tremor). */
  function visual(ctx, cena, tempo, W, H) {
    if (cfg().visual === false) return;
    let flash = 0;
    if (cena.numero) flash = Math.max(flash, 1 - clamp((tempo - 1.45) / 0.25) - (tempo < 1.45 ? 1 : 0));
    if (cena.layout === 'vs') flash = Math.max(flash, tempo > 0.3 ? 1 - clamp((tempo - 0.3) / 0.25) : 0);
    if ((cena._indice || 0) === 0) flash = Math.max(flash, 1 - clamp(tempo / 0.3));
    if (flash > 0) { ctx.set_source_rgba(1, 1, 1, flash * 0.55); ctx.paint(); }
  }
  /** Tremor de câmera quando há impacto grave na cena. */
  function tremor(cena, tempo) {
    if (cfg().visual === false) return [0, 0];
    let k = 0;
    if ((cena._indice || 0) === 0) k = Math.max(k, 1 - clamp(tempo / 0.5));
    if (cena.objeto === 'exclamacao' || cena.objeto === 'cadeado') k = Math.max(k, tempo > 0.2 ? 1 - clamp((tempo - 0.2) / 0.6) : 0);
    if (cena.layout === 'vs') k = Math.max(k, tempo > 0.3 ? 1 - clamp((tempo - 0.3) / 0.4) : 0);
    return k > 0 ? [Math.sin(tempo * 90) * 14 * k, Math.cos(tempo * 77) * 10 * k] : [0, 0];
  }

  /** Toca um som do catálogo no aparelho (para a vitrine do app). */
  let ac = null;
  function tocar(nome, ganho = 0.9) {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const f = U.som.SONS[nome]; if (!f) return; const y = f(ac.sampleRate), b = ac.createBuffer(1, y.length, ac.sampleRate); b.copyToChannel(y, 0);
      const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = ganho; s.buffer = b; s.connect(g).connect(ac.destination); s.start(); return y.length / ac.sampleRate; } catch (e) { return 0; }
  }

  U.impacto = { NOVOS, NOMES_SONS, AMBIENTE, OBJETO, eventos, curvaDucking, visual, tremor, tocar };
})(window.UMBRA = window.UMBRA || {});
