/** UMBRA Motor — som: efeitos sintetizados na hora (whoosh, pop, ding, impacto, riser, tique),
 *  sem arquivos e sem direitos autorais, e a mixagem final com narração e trilha (porte de sfx.py). */
(function (U) {
  'use strict';
  function ruido(n, semente) { const r = U.util.aleatorio(semente + 1), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = r.random() * 2 - 1; return a; }
  function env(n, sr, ataque, queda) { const a = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; a[i] = Math.min(1, t / Math.max(ataque, 1e-4)) * Math.exp(-t / Math.max(queda, 1e-4)); } return a; }
  function passaBaixa(x, alfa) { const y = new Float32Array(x.length); let acc = 0; for (let i = 0; i < x.length; i++) { acc += alfa * (x[i] - acc); y[i] = acc; } return y; }
  function varredura(n, sr, freq) { const y = new Float32Array(n); let fase = 0; for (let i = 0; i < n; i++) { fase += 2 * Math.PI * freq(i / sr, i / n) / sr; y[i] = Math.sin(fase); } return y; }

  const SONS = {
    whoosh(sr) { const n = Math.floor(sr * 0.45), r = ruido(n, 1), y = new Float32Array(n); let acc = 0; for (let i = 0; i < n; i++) { const t = i / n, alfa = 0.02 + 0.35 * Math.sin(Math.PI * t) ** 2; acc += alfa * (r[i] - acc); y[i] = acc * Math.sin(Math.PI * t) ** 1.5 * 0.9; } return y; },
    pop(sr) { const n = Math.floor(sr * 0.12), y = varredura(n, sr, t => 900 * Math.exp(-t * 18) + 180), e = env(n, sr, 0.002, 0.035); for (let i = 0; i < n; i++) y[i] *= e[i] * 0.8; return y; },
    ding(sr) { const n = Math.floor(sr * 0.9), e = env(n, sr, 0.003, 0.28), y = new Float32Array(n), f = 1320; for (let i = 0; i < n; i++) { const t = i / sr; y[i] = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.01 * t) + 0.2 * Math.sin(2 * Math.PI * f * 3.02 * t)) * e[i] * 0.35; } return y; },
    impacto(sr) { const n = Math.floor(sr * 1.1), corpo = varredura(n, sr, t => 120 * Math.exp(-t * 6) + 38), e1 = env(n, sr, 0.002, 0.42), est = passaBaixa(ruido(n, 2), 0.25), e2 = env(n, sr, 0.001, 0.05), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = (corpo[i] * e1[i] + est[i] * e2[i] * 0.6) * 0.9; return y; },
    riser(sr) { const n = Math.floor(sr * 1.2), tom = varredura(n, sr, (t, k) => 200 + 1400 * k * k), ar = passaBaixa(ruido(n, 3), 0.15), y = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i / n; y[i] = (tom[i] * 0.25 + ar[i] * 0.5) * k * k * 0.7; } return y; },
    tique(sr) { const n = Math.floor(sr * 0.03), r = ruido(n, 4), e = env(n, sr, 0.0005, 0.006); for (let i = 0; i < n; i++) r[i] *= e[i] * 0.35; return r; },
    /** caixa registradora: sino duplo + chocalho de moedas */
    caixa(sr) { const n = Math.floor(sr * 1.0), y = new Float32Array(n), r = ruido(n, 7);
      for (let i = 0; i < n; i++) { const t = i / sr, s1 = Math.sin(2 * Math.PI * 2093 * t) * Math.exp(-t * 6), t2 = t - 0.11, s2 = t2 > 0 ? Math.sin(2 * Math.PI * 2637 * t2) * Math.exp(-t2 * 5) : 0, ch = t < 0.08 ? r[i] * Math.exp(-t * 40) * 0.5 : 0; y[i] = (s1 * 0.35 + s2 * 0.4 + ch) * 0.8; } return y; },
    /** notificação de celular: dois toques suaves */
    notificacao(sr) { const n = Math.floor(sr * 0.5), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr, a = Math.sin(2 * Math.PI * 1318 * t) * Math.exp(-t * 14), t2 = t - 0.13, b = t2 > 0 ? Math.sin(2 * Math.PI * 1760 * t2) * Math.exp(-t2 * 10) : 0; y[i] = (a + b) * 0.35; } return y; },
    /** "braam" de suspense: grave sujo e longo */
    braam(sr) { const n = Math.floor(sr * 2.2), y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const t = i / sr, f = 55, s = Math.sin(2 * Math.PI * f * t) + 0.6 * Math.sin(2 * Math.PI * f * 1.5 * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.01 * t); y[i] = Math.tanh(s * 2) * Math.min(1, t * 20) * Math.exp(-t * 1.4) * 0.55; } return y; },
    /** aplausos: muitas palmas curtas */
    aplausos(sr) { const n = Math.floor(sr * 2.2), y = new Float32Array(n), r = U.util.aleatorio(5);
      for (let k = 0; k < 220; k++) { const i0 = Math.floor(r.random() * (n - sr * 0.05)), m = Math.floor(sr * 0.03), rr = ruido(m, k + 10); for (let j = 0; j < m; j++) y[i0 + j] += rr[j] * Math.exp(-j / sr * 120) * 0.25; }
      for (let i = 0; i < n; i++) y[i] *= Math.min(1, i / (sr * 0.2)) * Math.min(1, (n - i) / (sr * 0.8)); return passaBaixa(y, 0.6); },
    /** coração batendo (tensão) */
    coracao(sr) { const n = Math.floor(sr * 1.6), y = new Float32Array(n);
      for (const t0 of [0, 0.28, 0.8, 1.08]) { const i0 = Math.floor(t0 * sr), m = Math.floor(sr * 0.18); for (let j = 0; j < m && i0 + j < n; j++) { const t = j / sr; y[i0 + j] += Math.sin(2 * Math.PI * (60 - t * 80) * t) * Math.exp(-t * 22) * 0.9; } } return y; },
    /** rufar de tambor para ranking */
    rufar(sr) { const n = Math.floor(sr * 1.3), y = new Float32Array(n), r = ruido(n, 9);
      for (let k = 0; k < 40; k++) { const i0 = Math.floor(k * sr * 0.028), m = Math.floor(sr * 0.05); for (let j = 0; j < m && i0 + j < n; j++) { const t = j / sr; y[i0 + j] += (r[i0 + j] * 0.6 + Math.sin(2 * Math.PI * 180 * t) * 0.4) * Math.exp(-t * 60) * (0.3 + 0.7 * k / 40); } }
      return y; },
    /** glitch digital */
    glitch(sr) { const n = Math.floor(sr * 0.35), y = new Float32Array(n), r = U.util.aleatorio(3);
      let v = 0; for (let i = 0; i < n; i++) { if (i % Math.floor(sr * 0.012) === 0) v = r.random() * 2 - 1; y[i] = (Math.sign(Math.sin(2 * Math.PI * (300 + v * 900) * i / sr)) * 0.25 + v * 0.15) * (1 - i / n); } return y; },
    /** clique de botão */
    clique(sr) { const n = Math.floor(sr * 0.06), y = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; y[i] = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 120) * 0.5; } return y; },
  };

  /** Planeja os efeitos a partir das cenas: [segundo, som, ganho]. */
  function eventosDeCenas(cenas) {
    const ev = []; let t = 0;
    cenas.forEach((c, i) => {
      ev.push(i === 0 ? [0, 'impacto', 0.9] : [t - 0.05, 'whoosh', 0.55]);
      if (c.objeto) ev.push([t + 0.3, 'pop', 0.6]);
      if (c.objeto === 'dinheiro' || c.objeto === 'moedas' || c.objeto === 'cofre') ev.push([t + 0.55, 'caixa', 0.55]);
      if (c.objeto === 'celular') ev.push([t + 0.65, 'notificacao', 0.6]);
      if (c.objeto === 'exclamacao' || c.objeto === 'cadeado') ev.push([t + 0.2, 'braam', 0.6]);
      if (c.objeto === 'interrogacao' && c.noite) ev.push([t + 0.1, 'coracao', 0.5]);
      if (c.pose === 'comemorando') ev.push([t + 0.4, 'aplausos', 0.35]);
      if (c.layout === 'lista') ev.push([t, 'rufar', 0.5], [t + 1.3, 'impacto', 0.6]);
      if (c.layout === 'vs') ev.push([t + 0.3, 'impacto', 0.8], [t + 0.05, 'glitch', 0.4]);
      if (c.layout === 'cta') ev.push([t + 1.2, 'clique', 0.9], [t + 1.5, 'ding', 0.5]);
      if (c.destaque) ev.push([t + 0.6, 'ding', 0.35]);
      if (c.numero) ev.push([t + 0.2, 'riser', 0.4], [t + 1.45, 'impacto', 0.7]);
      if (c.layout === 'titulo') for (let k = 0; k < 10; k++) ev.push([t + 0.25 + k * 0.06, 'tique', 0.5]);
      t += c.duracao;
    });
    return ev;
  }

  async function carregar(url, ctx) {
    const r = await fetch(url); if (!r.ok) throw new Error('trilha ' + r.status);
    return ctx.decodeAudioData(await r.arrayBuffer());
  }

  /**
   * Mistura narração + efeitos + trilha e devolve um AudioBuffer estéreo.
   * @param {{duracao:number, sr:number, cenas:Array, voz?:AudioBuffer, trilha?:string, efeitos?:boolean}} o
   */
  async function mixar(o) {
    const sr = o.sr, n = Math.ceil(sr * (o.duracao + 0.3));
    const off = new OfflineAudioContext(2, n, sr);
    const comp = off.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    comp.connect(off.destination);
    const ligar = (buf, ganho, inicio = 0, loop = false) => {
      const s = off.createBufferSource(); s.buffer = buf; s.loop = loop;
      const g = off.createGain(); g.gain.value = ganho; s.connect(g).connect(comp); s.start(inicio); return g;
    };
    if (o.efeitos !== false) {
      const mix = new Float32Array(n), cache = {};
      const evs = U.impacto ? U.impacto.eventos(o.cenas, eventosDeCenas) : eventosDeCenas(o.cenas);
      for (const [t0, nome, ganho, dur, loop] of evs) {
        if (!SONS[nome]) continue;
        const s = cache[nome] || (cache[nome] = SONS[nome](sr)), i = Math.floor(Math.max(0, t0) * sr);
        if (loop) { // som ambiente: repete durante a cena com entrada e saída suaves
          const m = Math.min(n - i, Math.floor(dur * sr)), f = Math.floor(sr * 0.25), off0 = Math.floor((t0 * 7919) % 1 * s.length);
          for (let j = 0; j < m; j++) { const a = Math.min(1, j / f, (m - j) / f); mix[i + j] += s[(j + off0) % s.length] * ganho * a; }
          continue;
        }
        for (let j = 0; j < s.length && i + j < n; j++) mix[i + j] += s[j] * ganho;
      }
      const b = off.createBuffer(1, n, sr); b.copyToChannel(mix, 0);
      ligar(b, o.voz ? 0.5 : 0.85);
    }
    if (o.voz) ligar(o.voz, 1);
    if (o.trilha) {
      try {
        const duck = o.voz && U.impacto && !(U.motores && U.motores.cfg && U.motores.cfg.impacto && U.motores.cfg.impacto.ducking === false);
        const m = await carregar(o.trilha, off), g = ligar(m, duck ? 0.36 : o.voz ? 0.16 : 0.42, 0, true);
        if (duck) { const c = U.impacto.curvaDucking(o.voz, Math.max(0.2, o.duracao - 1.7), 0.36, 0.13); g.gain.setValueCurveAtTime(c, 0, Math.max(0.2, o.duracao - 1.7)); }
        g.gain.setValueAtTime(duck ? 0.2 : g.gain.value, Math.max(0, o.duracao - 1.6));
        g.gain.linearRampToValueAtTime(0.0001, o.duracao + 0.2);
      } catch (e) { console.warn('trilha indisponível', e); }
    }
    return off.startRendering();
  }
  U.som = { mixar, eventosDeCenas, SONS };
})(window.UMBRA = window.UMBRA || {});
