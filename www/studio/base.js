/* UMBRA Studio — base comum: formatos, easing, sons sintetizados, mixagem, voz (ElevenLabs do cliente
 * ou voz grátis Piper no próprio aparelho), legendas palavra por palavra, exportação MP4 e galeria local.
 * Tudo roda no celular. Nenhuma chave fica dentro do app: a do ElevenLabs é a do próprio cliente. */
(function (G) {
  'use strict';
  const US = G.US = G.US || {};

  /* ---------- formatos e matemática ---------- */
  US.FORMATOS = { vertical: [1080, 1920], horizontal: [1920, 1080], quadrado: [1080, 1080] };
  US.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  US.lerp = (a, b, k) => a + (b - a) * k;
  US.prog = (t, a, b) => US.clamp((t - a) / (b - a));
  US.ease = {
    lin: k => k,
    in: k => k * k * k,
    out: k => 1 - (1 - k) ** 3,
    inOut: k => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
    suave: k => k * k * (3 - 2 * k),
    back: k => { const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; },
    elastico: k => (k === 0 || k === 1 ? k : 2 ** (-10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  };
  US.rng = function (seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; };
  US.pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
  US.embaralhar = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  US.semente = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;

  US.fontes = async function () {
    if (!document.fonts) return;
    await Promise.all(['400 40px Inter', '700 40px Inter', '800 40px Inter', '400 40px Anton', '400 40px "Archivo Black"'].map(f => document.fonts.load(f).catch(() => null)));
  };

  /* ---------- desenho ---------- */
  US.rr = function (ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  US.quebrar = function (ctx, texto, larg) {
    const ps = String(texto).split(/\s+/), linhas = []; let l = '';
    for (const p of ps) { const t = l ? l + ' ' + p : p; if (ctx.measureText(t).width > larg && l) { linhas.push(l); l = p; } else l = t; }
    if (l) linhas.push(l); return linhas;
  };
  /** texto centralizado com quebra automática; devolve a altura usada */
  US.textoBloco = function (ctx, texto, x, y, larg, tam, o = {}) {
    ctx.save(); ctx.font = `${o.peso || 800} ${tam}px ${o.fonte || 'Inter, system-ui, sans-serif'}`; ctx.textAlign = o.alinhar || 'center'; ctx.textBaseline = 'middle';
    const linhas = US.quebrar(ctx, o.caixa ? String(texto).toUpperCase() : texto, larg), lh = tam * (o.entrelinha || 1.12), h = linhas.length * lh;
    let yy = y - h / 2 + lh / 2;
    for (const l of linhas) {
      if (o.contorno) { ctx.lineJoin = 'round'; ctx.lineWidth = o.contorno; ctx.strokeStyle = o.corContorno || '#000'; ctx.strokeText(l, x, yy); }
      if (o.sombra) { ctx.shadowColor = o.sombra; ctx.shadowBlur = tam * 0.4; }
      ctx.fillStyle = o.cor || '#fff'; ctx.fillText(l, x, yy); ctx.shadowBlur = 0; yy += lh;
    }
    ctx.restore(); return h;
  };
  /** vinheta + granulado leve: dá cara de cinema a qualquer quadro */
  US.acabamento = function (ctx, W, H, o = {}) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${o.vinheta ?? 0.55})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (o.grao !== false) {
      if (!US._grao) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 18; } x.putImageData(d, 0, 0); US._grao = c; }
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; const p = ctx.createPattern(US._grao, 'repeat'); const ox = Math.floor(Math.random() * 256), oy = Math.floor(Math.random() * 256); ctx.translate(-ox, -oy); ctx.fillStyle = p; ctx.fillRect(ox, oy, W, H); ctx.restore();
    }
  };

  /* ---------- áudio ---------- */
  US.SR = 48000;
  async function render(dur, fn, sr = US.SR) {
    const ac = new OfflineAudioContext(2, Math.max(1, Math.ceil(dur * sr)), sr);
    fn(ac); return ac.startRendering();
  }
  function ruido(ac, dur) { const b = ac.createBuffer(1, Math.ceil(dur * ac.sampleRate), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; return s; }
  function env(ac, g, pts) { g.gain.setValueAtTime(pts[0][1], 0); for (const [t, v] of pts.slice(1)) g.gain.linearRampToValueAtTime(v, t); }
  /** efeitos sonoros feitos na hora, sem arquivos e sem direitos autorais */
  US.SFX = {
    whoosh: (d = 0.7) => render(d, ac => { const n = ruido(ac, d), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, 0); f.frequency.exponentialRampToValueAtTime(4000, d * 0.6); f.frequency.exponentialRampToValueAtTime(800, d); env(ac, g, [[0, 0], [d * 0.55, 0.9], [d, 0]]); n.connect(f).connect(g).connect(ac.destination); n.start(); }),
    tick: () => render(0.06, ac => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 2200; env(ac, g, [[0, 0.35], [0.05, 0]]); o.connect(g).connect(ac.destination); o.start(); }),
    boom: (d = 1.6) => render(d, ac => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, 0); o.frequency.exponentialRampToValueAtTime(32, d * 0.8); env(ac, g, [[0, 1], [d, 0]]); o.connect(g).connect(ac.destination); o.start(); const n = ruido(ac, 0.4), f = ac.createBiquadFilter(), g2 = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 900; env(ac, g2, [[0, 0.8], [0.35, 0]]); n.connect(f).connect(g2).connect(ac.destination); n.start(); }),
    riser: (d = 2) => render(d, ac => { const n = ruido(ac, d), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(200, 0); f.frequency.exponentialRampToValueAtTime(6000, d); env(ac, g, [[0, 0], [d * 0.95, 0.7], [d, 0]]); n.connect(f).connect(g).connect(ac.destination); n.start(); const o = ac.createOscillator(), g2 = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(80, 0); o.frequency.exponentialRampToValueAtTime(640, d); env(ac, g2, [[0, 0], [d * 0.95, 0.12], [d, 0]]); o.connect(g2).connect(ac.destination); o.start(); }),
    ding: () => render(1.2, ac => { [880, 1320, 1760].forEach((fq, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = fq; env(ac, g, [[0, 0.3 / (i + 1)], [1.2, 0]]); o.connect(g).connect(ac.destination); o.start(); }); }),
    erro: () => render(0.5, ac => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = 140; env(ac, g, [[0, 0.3], [0.45, 0]]); o.connect(g).connect(ac.destination); o.start(); }),
    coracao: () => render(0.9, ac => { [0, 0.22].forEach(t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(t ? 0.6 : 0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g).connect(ac.destination); o.start(); }); }),
    drone: (d = 6) => render(d, ac => { [55, 82.4, 110.3].forEach((fq, i) => { const o = ac.createOscillator(), g = ac.createGain(), lf = ac.createOscillator(), lg = ac.createGain(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = fq; lf.frequency.value = 0.15 + i * 0.07; lg.gain.value = 0.04; lf.connect(lg).connect(g.gain); env(ac, g, [[0, 0], [1.2, 0.09], [d - 1, 0.09], [d, 0]]); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; o.connect(f).connect(g).connect(ac.destination); o.start(); lf.start(); }); }),
    glitch: () => render(0.35, ac => { const n = ruido(ac, 0.35), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'highpass'; f.frequency.value = 2500; for (let i = 0; i < 7; i++) { g.gain.setValueAtTime(i % 2 ? 0 : 0.5, i * 0.05); } g.gain.setValueAtTime(0, 0.34); n.connect(f).connect(g).connect(ac.destination); n.start(); }),
    pop: () => render(0.15, ac => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(600, 0); o.frequency.exponentialRampToValueAtTime(1400, 0.08); env(ac, g, [[0, 0.5], [0.12, 0]]); o.connect(g).connect(ac.destination); o.start(); }),
    grito: () => render(1.4, ac => { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(900, 0); o.frequency.exponentialRampToValueAtTime(300, 1.3); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 2; env(ac, g, [[0, 0], [0.05, 0.4], [1.3, 0]]); o.connect(f).connect(g).connect(ac.destination); o.start(); const n = ruido(ac, 1.4), g2 = ac.createGain(); env(ac, g2, [[0, 0.3], [1.3, 0]]); n.connect(g2).connect(ac.destination); n.start(); }),
    passos: (d = 3) => render(d, ac => { for (let t = 0.1; t < d; t += 0.55) { const n = ruido(ac, 0.12), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 400; g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(0.9 * (t / d + 0.3), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12); n.connect(f).connect(g).connect(ac.destination); n.start(); } }),
    camera: () => render(0.3, ac => { const n = ruido(ac, 0.3), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; g.gain.setValueAtTime(0.6, 0); g.gain.exponentialRampToValueAtTime(0.001, 0.05); g.gain.setValueAtTime(0.4, 0.1); g.gain.exponentialRampToValueAtTime(0.001, 0.16); n.connect(f).connect(g).connect(ac.destination); n.start(); }),
  };
  const cacheSfx = {};
  US.sfx = async (nome, ...a) => { const k = nome + a.join(','); return (cacheSfx[k] = cacheSfx[k] || US.SFX[nome](...a)); };

  US.decodificar = async function (dados, sr = US.SR) {
    const buf = dados instanceof Blob ? await dados.arrayBuffer() : dados;
    const ac = new OfflineAudioContext(2, 1, sr); return ac.decodeAudioData(buf.slice ? buf.slice(0) : buf);
  };
  /**
   * Mistura faixas num AudioBuffer estéreo.
   * faixas: [{buffer, em (s), vol, de (s no buffer), dur (s), fadeIn, fadeOut, loop}]
   */
  US.mixar = async function (dur, faixas, sr = US.SR) {
    const ac = new OfflineAudioContext(2, Math.max(1, Math.ceil(dur * sr)), sr);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4; comp.connect(ac.destination);
    for (const f of faixas) {
      if (!f || !f.buffer) continue;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = f.buffer; s.loop = !!f.loop;
      const em = Math.max(0, f.em || 0), de = f.de || 0, vol = f.vol ?? 1, rate = f.rate || 1, d = Math.min(f.dur ?? (f.loop ? dur - em : (f.buffer.duration - de) / rate), dur - em);
      s.playbackRate.value = rate;
      if (d <= 0) continue;
      g.gain.setValueAtTime(f.fadeIn ? 0 : vol, em);
      if (f.fadeIn) g.gain.linearRampToValueAtTime(vol, em + f.fadeIn);
      if (f.fadeOut) { g.gain.setValueAtTime(vol, Math.max(em, em + d - f.fadeOut)); g.gain.linearRampToValueAtTime(0, em + d); }
      s.connect(g).connect(comp); s.start(em, de, f.loop ? undefined : d * rate); if (f.loop) s.stop(em + d);
    }
    return ac.startRendering();
  };

  /* ---------- voz ---------- */
  const cfg = () => { try { return JSON.parse(localStorage.getItem('umbra-cx')) || {}; } catch (e) { return {}; } };
  const scfg = () => { try { return JSON.parse(localStorage.getItem('umbra-studio')) || {}; } catch (e) { return {}; } };
  US.config = { ler: scfg, salvar: v => { try { localStorage.setItem('umbra-studio', JSON.stringify({ ...scfg(), ...v })); } catch (e) { /* sem espaço */ } } };
  const separarPalavras = t => String(t).split(/\s+/).filter(Boolean);
  /** distribui o tempo de uma frase pelas palavras, pelo tamanho de cada uma */
  function tempos(texto, ini, fim) {
    const ps = separarPalavras(texto), peso = ps.map(p => p.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5 + (/[.,!?;:]$/.test(p) ? 2 : 0)), tot = peso.reduce((a, b) => a + b, 0) || 1;
    let t = ini; return ps.map((w, i) => { const d = (fim - ini) * peso[i] / tot, r = { w, ini: t, fim: t + d }; t += d; return r; });
  }
  US.frases = t => String(t).replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*["”]?/g)?.map(s => s.trim()).filter(Boolean) || [];
  /** sem voz: tempo de leitura natural (cerca de 2,6 palavras por segundo) */
  US.estimar = function (texto, vel = 2.6, inicio = 0) {
    let t = inicio; const out = [];
    for (const f of US.frases(texto)) { const n = separarPalavras(f).length, d = Math.max(1.1, n / vel); out.push(...tempos(f, t, t + d)); t += d + 0.25; }
    return out;
  };
  async function eleven(texto, chave, vozId) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vozId)}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': chave, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ text: texto, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true } }),
    });
    if (!r.ok) { const j = await r.json().catch(() => ({})); const m = (j.detail && (j.detail.message || j.detail.status)) || ''; throw new Error(r.status === 401 ? 'Chave da ElevenLabs inválida.' : /quota|credit/i.test(m) ? 'Os créditos da sua ElevenLabs acabaram.' : 'ElevenLabs respondeu ' + r.status); }
    const j = await r.json(), bin = atob(j.audio_base64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    const buffer = await US.decodificar(a.buffer), al = j.alignment || j.normalized_alignment || {}, ch = al.characters || [], st = al.character_start_times_seconds || [], en = al.character_end_times_seconds || [];
    const palavras = []; let w = '', ini = null, fim = 0;
    for (let i = 0; i < ch.length; i++) { if (/\s/.test(ch[i])) { if (w) palavras.push({ w, ini, fim }); w = ''; ini = null; } else { if (ini === null) ini = st[i]; w += ch[i]; fim = en[i]; } }
    if (w) palavras.push({ w, ini, fim });
    return { buffer, palavras, fonte: 'ElevenLabs' };
  }
  let piper = null;
  async function vozGratis(texto, progresso) {
    piper = piper || import('https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.5/+esm');
    const tts = await piper, voz = 'pt_BR-faber-medium', partes = [], palavras = []; let t = 0;
    const fs = US.frases(texto);
    for (let i = 0; i < fs.length; i++) {
      const wav = await tts.predict({ text: fs[i], voiceId: voz }, p => progresso && p && p.total && progresso('Baixando a voz grátis (só na 1ª vez)', p.loaded / p.total));
      const b = await US.decodificar(wav); partes.push({ buffer: b, em: t }); palavras.push(...tempos(fs[i], t + 0.05, t + b.duration - 0.05)); t += b.duration + 0.18;
      progresso && progresso('Gravando a voz grátis', (i + 1) / fs.length);
    }
    return { buffer: await US.mixar(t, partes.map(p => ({ buffer: p.buffer, em: p.em }))), palavras, fonte: 'Voz grátis' };
  }
  /** narra o texto. modo: 'auto' | 'eleven' | 'gratis' | 'nenhuma'. Sempre devolve palavras com tempo. */
  US.narrar = async function (texto, o = {}) {
    const modo = o.modo || scfg().voz || 'auto', chave = (cfg().el || '').trim(), vozId = o.vozId || scfg().vozId || 'pNInz6obpgDQGcFmaJgB';
    if (modo === 'nenhuma') return { buffer: null, palavras: US.estimar(texto), fonte: 'Sem voz' };
    if ((modo === 'auto' || modo === 'eleven') && chave) {
      try { o.progresso && o.progresso('Gravando a narração (ElevenLabs)', 0.3); return await eleven(texto, chave, vozId); }
      catch (e) { if (modo === 'eleven') throw e; o.aviso && o.aviso(e.message + ' Usando a voz grátis.'); }
    }
    try { return await vozGratis(texto, o.progresso); }
    catch (e) { o.aviso && o.aviso('A voz grátis precisa de internet na primeira vez. O vídeo saiu com legendas e sem voz.'); return { buffer: null, palavras: US.estimar(texto), fonte: 'Sem voz' }; }
  };

  /* ---------- legendas ---------- */
  const EST = [
    { id: 'karaoke', nome: 'Karaokê' }, { id: 'caixa', nome: 'Caixa preta' }, { id: 'neon', nome: 'Neon' }, { id: 'pop', nome: 'Pop' },
    { id: 'contorno', nome: 'Contorno' }, { id: 'gradiente', nome: 'Degradê' }, { id: 'maquina', nome: 'Máquina' }, { id: 'cinema', nome: 'Cinema' },
    { id: 'destaque', nome: 'Marca-texto' }, { id: 'tremor', nome: 'Terror' },
  ];
  /** agrupa palavras em blocos curtos (até 3 palavras ou 18 letras), como nos Shorts virais */
  function blocos(palavras, max = 3) {
    const out = []; let b = [];
    for (const p of palavras) { b.push(p); const letras = b.reduce((a, x) => a + x.w.length, 0); if (b.length >= max || letras > 18 || /[.!?…,]$/.test(p.w)) { out.push(b); b = []; } }
    if (b.length) out.push(b); return out;
  }
  US.legendas = {
    ESTILOS: EST,
    /**
     * desenha a legenda do instante t.
     * o: {estilo, y (0..1), tam (px), cor (destaque), maxPalavras, caixaAlta}
     */
    desenhar(ctx, W, H, palavras, t, o = {}) {
      if (!palavras || !palavras.length) return;
      const est = o.estilo || 'karaoke', bl = o._bl && o._src === palavras ? o._bl : (o._bl = blocos(palavras, est === 'cinema' ? 7 : est === 'maquina' ? 6 : o.maxPalavras || 3), o._src = palavras, o._bl);
      const b = bl.find(x => t >= x[0].ini - 0.05 && t <= x[x.length - 1].fim + 0.12); if (!b) return;
      const tam = o.tam || Math.round(Math.min(W, H) * (est === 'cinema' ? 0.045 : 0.085)), y = H * (o.y ?? (W < H ? 0.68 : 0.82)), cor = o.cor || '#FFD60A';
      const caixa = o.caixaAlta ?? !['cinema', 'maquina'].includes(est);
      ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const fonte = est === 'cinema' || est === 'maquina' ? `600 ${tam}px Inter, system-ui` : `400 ${tam}px Anton, Impact, sans-serif`;
      ctx.font = fonte;
      const txt = p => (caixa ? p.w.toUpperCase() : p.w), esp = tam * 0.28;
      const larg = b.map(p => ctx.measureText(txt(p)).width), total = larg.reduce((a, c) => a + c, 0) + esp * (b.length - 1);
      const linhas = total > W * 0.86 ? [b.slice(0, Math.ceil(b.length / 2)), b.slice(Math.ceil(b.length / 2))] : [b];
      const k0 = US.prog(t, b[0].ini - 0.05, b[0].ini + 0.12);
      linhas.forEach((ln, li) => {
        const lw = ln.map(p => ctx.measureText(txt(p)).width), tl = lw.reduce((a, c) => a + c, 0) + esp * (ln.length - 1);
        let x = W / 2 - tl / 2; const yy = y + (li - (linhas.length - 1) / 2) * tam * 1.15;
        if (est === 'caixa' || est === 'cinema') { ctx.fillStyle = est === 'cinema' ? 'rgba(0,0,0,.6)' : '#000'; US.rr(ctx, x - tam * 0.35, yy - tam * 0.62, tl + tam * 0.7, tam * 1.24, tam * 0.22); ctx.fill(); }
        ln.forEach((p, i) => {
          const ativa = t >= p.ini && t < p.fim + 0.02, dita = t >= p.ini, w = lw[i];
          ctx.save(); ctx.translate(x + w / 2, yy);
          let esc = 1;
          if (est === 'pop') esc = ativa ? 1 + 0.18 * (1 - US.prog(t, p.ini, p.ini + 0.18)) : 1;
          if (est === 'karaoke' || est === 'contorno' || est === 'gradiente' || est === 'destaque') esc = 0.85 + 0.15 * US.ease.back(k0);
          if (est === 'tremor') ctx.translate((Math.random() - 0.5) * tam * 0.06, (Math.random() - 0.5) * tam * 0.06);
          ctx.scale(esc, esc);
          if (est === 'maquina' && !dita) { ctx.restore(); x += w + esp; return; }
          if (est === 'destaque' && ativa) { ctx.fillStyle = cor; US.rr(ctx, -w / 2 - tam * 0.12, -tam * 0.55, w + tam * 0.24, tam * 1.1, tam * 0.12); ctx.fill(); }
          const s = txt(p);
          if (!['caixa', 'cinema', 'neon'].includes(est)) { ctx.lineJoin = 'round'; ctx.lineWidth = tam * (est === 'contorno' ? 0.2 : 0.14); ctx.strokeStyle = '#000'; ctx.strokeText(s, -w / 2, 0); }
          let fill = '#fff';
          if (est === 'karaoke' || est === 'contorno' || est === 'caixa' || est === 'pop') fill = ativa ? cor : '#fff';
          if (est === 'gradiente') { const g = ctx.createLinearGradient(0, -tam / 2, 0, tam / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, ativa ? cor : '#c4b5fd'); fill = g; }
          if (est === 'neon') { ctx.shadowColor = ativa ? cor : '#a78bfa'; ctx.shadowBlur = tam * 0.5; fill = ativa ? '#fff' : '#ede9fe'; }
          if (est === 'destaque') fill = ativa ? '#000' : '#fff';
          if (est === 'tremor') fill = ativa ? '#ff3b30' : '#f2f2f2';
          if (est === 'maquina' || est === 'cinema') fill = '#fff';
          ctx.fillStyle = fill; ctx.fillText(s, -w / 2, 0);
          if (est === 'neon') ctx.fillText(s, -w / 2, 0);
          ctx.restore(); x += w + esp;
        });
      });
      ctx.restore();
    },
  };

  /* ---------- exportação ---------- */
  /**
   * o: {W,H,fps,dur, desenhar:(ctx,t,i)=>void, audio?:AudioBuffer, progresso?, cancelado?}
   * devolve Blob MP4 (H.264 + AAC) feito no próprio celular.
   */
  US.exportarVideo = async function (o) {
    if (!G.UMBRA || !G.UMBRA.exportar || !G.UMBRA.exportar.suportado()) throw new Error('Este aparelho não consegue gerar MP4. Atualize o "Android System WebView" na Play Store.');
    const cv = document.createElement('canvas'); cv.width = o.W; cv.height = o.H; const ctx = cv.getContext('2d', { alpha: false });
    const audioCfg = o.audio ? await G.UMBRA.exportar.escolherAudio() : null;
    let audio = o.audio;
    if (audio && audioCfg && audio.sampleRate !== audioCfg.sr) audio = await US.mixar(audio.duration, [{ buffer: audio }], audioCfg.sr);
    const quadros = Math.ceil(o.dur * o.fps);
    return G.UMBRA.exportar.exportar({
      canvas: cv, quadros, fps: o.fps, audio: audioCfg ? audio : null, audioCfg,
      desenhar: i => o.desenhar(ctx, i / o.fps, i), progresso: o.progresso, cancelado: o.cancelado,
    });
  };
  /** prévia ao vivo num canvas visível; devolve {parar()} */
  US.tocar = function (canvas, o) {
    const ctx = canvas.getContext('2d'); let ini = performance.now(), vivo = true, src = null, ac = null;
    if (o.audio) { try { ac = new AudioContext(); src = ac.createBufferSource(); src.buffer = o.audio; src.connect(ac.destination); src.start(); } catch (e) { /* sem som */ } }
    (function loop() { if (!vivo) return; let t = (performance.now() - ini) / 1000; if (t > o.dur) { if (!o.repetir) { vivo = false; o.fim && o.fim(); return; } ini = performance.now(); t = 0; } o.desenhar(ctx, t); o.tempo && o.tempo(t); requestAnimationFrame(loop); })();
    return { parar() { vivo = false; try { src && src.stop(); ac && ac.close(); } catch (e) { /* já parou */ } } };
  };

  /* ---------- galeria local (IndexedDB) ---------- */
  let db = null;
  const abrirDb = () => db || (db = new Promise((ok, erro) => { const r = indexedDB.open('umbra-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); }));
  const tx = async (modo, fn) => { const d = await abrirDb(); return new Promise((ok, erro) => { const t = d.transaction('videos', modo), s = t.objectStore('videos'), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => erro(t.error); }); };
  US.galeria = {
    salvar: async v => { const it = { id: 'v' + Date.now().toString(36), criado: Date.now(), ...v }; await tx('readwrite', s => s.put(it)); return it; },
    listar: async () => ((await tx('readonly', s => s.getAll())) || []).sort((a, b) => b.criado - a.criado),
    obter: id => tx('readonly', s => s.get(id)),
    apagar: id => tx('readwrite', s => s.delete(id)),
  };
  US.miniatura = function (canvas, larg = 240) { const c = document.createElement('canvas'), k = larg / canvas.width; c.width = larg; c.height = Math.round(canvas.height * k); c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.7); };

  /** salva no celular (pasta Documentos/UMBRA) e abre o compartilhar; no navegador, baixa o arquivo */
  US.baixar = async function (blob, nome) {
    const P = G.Capacitor && G.Capacitor.Plugins, nativo = G.Capacitor && G.Capacitor.isNativePlatform && G.Capacitor.isNativePlatform();
    if (nativo && P && P.Filesystem) {
      const b64 = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
      const w = await P.Filesystem.writeFile({ path: 'UMBRA/' + nome, data: b64, directory: 'DOCUMENTS', recursive: true });
      if (P.Share) { try { await P.Share.share({ title: nome, url: w.uri }); } catch (e) { /* fechou */ } }
      return 'Salvo em Documentos/UMBRA/' + nome;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return 'Baixando ' + nome;
  };
})(window);
