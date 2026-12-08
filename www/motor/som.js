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
  };

  /** Planeja os efeitos a partir das cenas: [segundo, som, ganho]. */
  function eventosDeCenas(cenas) {
    const ev = []; let t = 0;
    cenas.forEach((c, i) => {
      ev.push(i === 0 ? [0, 'impacto', 0.9] : [t - 0.05, 'whoosh', 0.55]);
      if (c.objeto) ev.push([t + 0.3, 'pop', 0.6]);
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
      for (const [t0, nome, ganho] of eventosDeCenas(o.cenas)) {
        const s = cache[nome] || (cache[nome] = SONS[nome](sr)), i = Math.floor(Math.max(0, t0) * sr);
        for (let j = 0; j < s.length && i + j < n; j++) mix[i + j] += s[j] * ganho;
      }
      const b = off.createBuffer(1, n, sr); b.copyToChannel(mix, 0);
      ligar(b, o.voz ? 0.5 : 0.85);
    }
    if (o.voz) ligar(o.voz, 1);
    if (o.trilha) {
      try {
        const m = await carregar(o.trilha, off), g = ligar(m, o.voz ? 0.16 : 0.42, 0, true);
        g.gain.setValueAtTime(g.gain.value, Math.max(0, o.duracao - 1.6));
        g.gain.linearRampToValueAtTime(0.0001, o.duracao + 0.2);
      } catch (e) { console.warn('trilha indisponível', e); }
    }
    return off.startRendering();
  }
  U.som = { mixar, eventosDeCenas };
})(window.UMBRA = window.UMBRA || {});
