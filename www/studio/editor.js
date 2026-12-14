/* UMBRA Studio — editor profissional no celular.
 * Linha do tempo magnética (vídeos e fotos), cortes, dividir, velocidade, 11 filtros, ajustes, movimento nas fotos,
 * 7 transições, textos animados, legendas automáticas, música, narração e efeitos. Tudo salva sozinho no aparelho. */
(function (G) {
  'use strict';
  const US = G.US, E = US.ease, $ = id => document.getElementById(id), TR = 0.5;
  const FILTROS = {
    original: ['Original', ''], vivido: ['Vívido', 'saturate(1.4) contrast(1.1)'], quente: ['Quente', 'sepia(.22) saturate(1.3) brightness(1.03)'], frio: ['Frio', 'hue-rotate(-14deg) saturate(.9) contrast(1.1)'],
    noite: ['Noite', 'brightness(.72) contrast(1.3) saturate(1.15)'], pb: ['P&B', 'grayscale(1) contrast(1.15)'], sepia: ['Sépia', 'sepia(.85)'], vintage: ['Vintage', 'sepia(.35) contrast(.9) brightness(1.06) saturate(.8)'],
    dark: ['Dark', 'brightness(.6) contrast(1.45) saturate(.7)'], drama: ['Drama', 'contrast(1.55) saturate(1.2)'], neon: ['Neon', 'saturate(2) hue-rotate(18deg) contrast(1.2)'],
  };
  const TRANS = [['corte', 'Corte'], ['fade', 'Esmaecer'], ['zoom', 'Zoom'], ['deslizar', 'Deslizar'], ['girar', 'Girar'], ['flash', 'Flash'], ['desfoque', 'Desfoque']];
  const ANIMS = [['pop', 'Pop'], ['subir', 'Subir'], ['fade', 'Surgir'], ['maquina', 'Máquina'], ['pulsar', 'Pulsar'], ['nenhuma', 'Fixo']];
  const FONTES = [['Anton, Impact, sans-serif', 'Anton'], ['Inter, system-ui', 'Inter'], ['"Archivo Black", Inter', 'Archivo']];
  const CORES = ['#ffffff', '#FFD60A', '#a78bfa', '#ef4444', '#22c55e', '#38bdf8', '#000000'];
  const VELS = [0.5, 1, 1.5, 2, 3];
  const SONS = [['whoosh', 'Whoosh'], ['boom', 'Impacto'], ['riser', 'Subida'], ['ding', 'Ding'], ['pop', 'Pop'], ['tick', 'Tique'], ['glitch', 'Glitch'], ['coracao', 'Coração'], ['grito', 'Grito'], ['camera', 'Câmera']];

  /* ================= armazenamento ================= */
  let dbP = null;
  const db = () => dbP || (dbP = new Promise((ok, erro) => { const r = indexedDB.open('umbra-editor', 1); r.onupgradeneeded = () => { r.result.createObjectStore('midia', { keyPath: 'id' }); r.result.createObjectStore('proj', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); }));
  const tx = async (loja, modo, fn) => { const d = await db(); return new Promise((ok, erro) => { const t = d.transaction(loja, modo), r = fn(t.objectStore(loja)); t.oncomplete = () => ok(r && r.result); t.onerror = () => erro(t.error); }); };
  const novoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const novoProj = () => ({ id: 'atual', formato: 'vertical', clips: [], textos: [], audios: [], leg: { on: false, estilo: 'karaoke', texto: '', palavras: [] } });

  /* ================= mídia ================= */
  const M = new Map(), EL = new Map(), BUF = new Map();
  async function guardar(blob, tipo, nome) { const id = novoId('m'); await tx('midia', 'readwrite', s => s.put({ id, blob, tipo, nome })); return carregar({ id, blob, tipo, nome }); }
  async function carregar(reg) {
    if (M.has(reg.id)) return M.get(reg.id);
    const m = { ...reg, url: URL.createObjectURL(reg.blob), dur: 0, w: 1, h: 1, thumb: '' };
    if (reg.tipo === 'imagem') { const im = new Image(); im.src = m.url; await im.decode().catch(() => {}); m.el = im; m.w = im.naturalWidth || 1; m.h = im.naturalHeight || 1; m.thumb = m.url; }
    else if (reg.tipo === 'video') { const v = video(m.url); await new Promise(r => { v.onloadeddata = r; v.onerror = r; setTimeout(r, 8000); }); m.dur = v.duration || 1; m.w = v.videoWidth || 1; m.h = v.videoHeight || 1; await busca(v, Math.min(0.5, m.dur / 3)); m.thumb = miniDe(v, m.w, m.h); v.removeAttribute('src'); v.load(); }
    else { const a = new Audio(); a.src = m.url; await new Promise(r => { a.onloadedmetadata = r; a.onerror = r; setTimeout(r, 6000); }); m.dur = a.duration || 1; }
    M.set(reg.id, m); return m;
  }
  function video(url) { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.src = url; return v; }
  function miniDe(el, w, h) { const c = document.createElement('canvas'), k = 120 / Math.max(w, h); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); try { c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.6); } catch (e) { return ''; } }
  function busca(v, t) { if (!v.duration && v.readyState < 1) return Promise.resolve(); if (Math.abs(v.currentTime - t) < 0.004 && v.readyState >= 2) return Promise.resolve(); return new Promise(r => { const f = () => { v.removeEventListener('seeked', f); r(); }; v.addEventListener('seeked', f); v.currentTime = t; setTimeout(f, 2500); }); }
  function elDe(c) { let e = EL.get(c.id); const m = M.get(c.midia); if (!m) return null; if (m.tipo === 'imagem') return m.el; if (!e) { e = video(m.url); e.addEventListener('seeked', redesenhar); EL.set(c.id, e); } return e; }
  async function bufferDe(id) { if (BUF.has(id)) return BUF.get(id); const m = M.get(id); let b = null; try { b = await US.decodificar(await m.blob.arrayBuffer()); } catch (e) { b = null; } BUF.set(id, b); return b; }
  function wav(buf) {
    const n = buf.length, ch = Math.min(2, buf.numberOfChannels), sr = buf.sampleRate, ab = new ArrayBuffer(44 + n * ch * 2), v = new DataView(ab), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    s(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const d = [...Array(ch)].map((_, i) => buf.getChannelData(i)); let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, d[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
    return new Blob([ab], { type: 'audio/wav' });
  }

  /* ================= projeto ================= */
  let P = novoProj(), sel = null, tAtual = 0, tocando = false, t0 = 0, pps = 60, desfazer = [], refazer = [], salvarT = 0, pronto = null;
  const durClip = c => c.tipo === 'video' ? (c.ate - c.de) / c.vel : c.dur;
  function layout() { let t = 0; const L = P.clips.map((c, i) => { const ini = i && c.trans !== 'corte' ? Math.max(0, t - TR) : t, d = durClip(c); t = ini + d; return { c, ini, fim: t }; }); const fimT = Math.max(t, ...P.textos.map(x => x.ini + x.dur), ...P.audios.filter(a => a.tipo !== 'musica').map(a => a.ini + a.dur), 0); return { L, total: Math.max(1, fimT) }; }
  function mudou(semHist) {
    if (!semHist) { desfazer.push(ultimo); if (desfazer.length > 60) desfazer.shift(); refazer = []; }
    ultimo = JSON.stringify(P); clearTimeout(salvarT); salvarT = setTimeout(() => tx('proj', 'readwrite', s => s.put(JSON.parse(ultimo))).catch(() => {}), 500);
    linhaDoTempo(); painel(); redesenhar();
  }
  let ultimo = JSON.stringify(P);
  function voltar(pilha, outra) { if (!pilha.length) return; outra.push(JSON.stringify(P)); P = JSON.parse(pilha.pop()); if (sel && !acha(sel.id)) sel = null; mudou(true); }
  const acha = id => P.clips.find(x => x.id === id) || P.textos.find(x => x.id === id) || P.audios.find(x => x.id === id);

  /* ================= desenho ================= */
  function cobrir(ctx, el, w, h, W, H, esc = 1, dx = 0, dy = 0) { const k = Math.max(W / w, H / h) * esc; ctx.drawImage(el, W / 2 - w * k / 2 + dx, H / 2 - h * k / 2 + dy, w * k, h * k); }
  function caber(ctx, el, w, h, W, H) { const k = Math.min(W / w, H / h); ctx.drawImage(el, W / 2 - w * k / 2, H / 2 - h * k / 2, w * k, h * k); }
  function filtroDe(c, extra = '') { const a = c.aj || {}; return [FILTROS[c.filtro || 'original'][1], a.bri != null && a.bri !== 1 ? `brightness(${a.bri})` : '', a.con != null && a.con !== 1 ? `contrast(${a.con})` : '', a.sat != null && a.sat !== 1 ? `saturate(${a.sat})` : '', extra].filter(Boolean).join(' ') || 'none'; }
  function desenharClip(ctx, W, H, c, el, local, kt) {
    const m = M.get(c.midia); if (!m || !el) return; const w = m.w, h = m.h, d = durClip(c);
    ctx.save(); let alpha = 1, esc = 1, dx = 0, rot = 0, blur = '', flash = 0;
    if (kt < 1) { const k = E.inOut(kt); switch (c.trans) { case 'fade': alpha = k; break; case 'zoom': alpha = k; esc = 1.35 - 0.35 * k; break; case 'deslizar': dx = (1 - k) * W; break; case 'girar': alpha = k; rot = (1 - k) * 0.6; esc = 0.6 + 0.4 * k; break; case 'flash': alpha = kt > 0.5 ? 1 : 0; flash = 1 - Math.abs(2 * kt - 1); break; case 'desfoque': alpha = k; blur = `blur(${Math.round((1 - k) * 24 * W / 1080)}px)`; break; } }
    if (m.tipo === 'imagem' && c.kb !== false) { const k = local / Math.max(0.1, d), s = (c._s = c._s || (Math.abs(hash(c.id)) % 4)); esc *= 1.04 + 0.12 * k; dx += [1, -1, 0, 0][s] * (k - 0.5) * W * 0.05; }
    ctx.globalAlpha = alpha; ctx.translate(W / 2 + dx, H / 2); ctx.rotate(rot); ctx.translate(-W / 2, -H / 2); ctx.filter = filtroDe(c, blur);
    if (c.ajuste === 'caber') { ctx.save(); ctx.filter = 'blur(30px) brightness(.5)'; cobrir(ctx, el, w, h, W, H, 1.15); ctx.restore(); ctx.filter = filtroDe(c, blur); caber(ctx, el, w * esc, h * esc, W, H); }
    else cobrir(ctx, el, w, h, W, H, esc);
    ctx.restore(); if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
  }
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7);
  function desenharTexto(ctx, W, H, x, t) {
    const k = Math.min(W, H) / 1080, lt = t - x.ini, ke = US.prog(lt, 0, 0.45), ks = 1 - US.prog(lt, x.dur - 0.3, x.dur), tam = (x.tam || 80) * k;
    let txt = x.txt || '', a = Math.min(1, ks), s = 1, dy = 0;
    switch (x.anim) { case 'pop': s = 0.6 + 0.4 * E.back(ke); a *= US.clamp(ke * 3); break; case 'subir': dy = (1 - E.out(ke)) * 60 * k; a *= ke; break; case 'fade': a *= ke; break; case 'maquina': txt = txt.slice(0, Math.ceil(txt.length * US.prog(lt, 0, Math.min(1.6, x.dur * 0.6)))); break; case 'pulsar': s = 1 + 0.05 * Math.sin(lt * 7); a *= US.clamp(ke * 3); break; }
    if (!txt || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * (x.y ?? 0.5) + dy); ctx.scale(s, s);
    if (x.caixa) { ctx.font = `700 ${tam}px ${x.fonte || FONTES[0][0]}`; const linhas = US.quebrar(ctx, x.caixaAlta ? txt.toUpperCase() : txt, W * 0.84), lw = Math.max(...linhas.map(l => ctx.measureText(l).width)), lh = linhas.length * tam * 1.15; ctx.fillStyle = x.cor === '#000000' ? '#fff' : 'rgba(0,0,0,.75)'; US.rr(ctx, -lw / 2 - tam * 0.4, -lh / 2 - tam * 0.3, lw + tam * 0.8, lh + tam * 0.6, tam * 0.3); ctx.fill(); }
    US.textoBloco(ctx, txt, 0, 0, W * 0.84, tam, { fonte: x.fonte || FONTES[0][0], peso: 400, caixa: !!x.caixaAlta, cor: x.cor || '#fff', contorno: x.caixa ? 0 : tam * 0.1, sombra: x.caixa ? null : 'rgba(0,0,0,.5)' });
    ctx.restore();
  }
  /** desenha o instante t. exato=true espera cada vídeo chegar no quadro certo (exportação) */
  async function quadro(ctx, W, H, t, exato) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const { L } = layout(), ativos = L.filter(x => t >= x.ini && t < x.fim + (x === L[L.length - 1] ? 0.05 : 0));
    for (const x of ativos) {
      const c = x.c, el = elDe(c), local = t - x.ini, i = P.clips.indexOf(c), kt = i && c.trans !== 'corte' ? US.prog(local, 0, TR) : 1;
      if (c.tipo === 'video' && el) { const st = Math.min(c.ate - 0.02, c.de + local * c.vel); if (exato) await busca(el, st); else if (!tocando || el.paused) { if (Math.abs(el.currentTime - st) > 0.05) el.currentTime = st; } }
      if (el && (c.tipo === 'imagem' || el.readyState >= 2)) desenharClip(ctx, W, H, c, el, local, kt);
    }
    if (!P.clips.length) { const k = Math.min(W, H) / 1080; ctx.fillStyle = '#a1a1aa'; ctx.font = `600 ${40 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText('Toque em + Mídia para começar', W / 2, H / 2); }
    P.textos.forEach(x => { if (t >= x.ini && t < x.ini + x.dur) desenharTexto(ctx, W, H, x, t); });
    if (P.leg.on && P.leg.palavras.length) { P._lo = P._lo && P._lo.estilo === P.leg.estilo && P._lo.W === W ? P._lo : { estilo: P.leg.estilo, W, y: H > W ? 0.72 : 0.84 }; US.legendas.desenhar(ctx, W, H, P.leg.palavras, t, P._lo); }
  }

  /* ================= prévia e reprodução ================= */
  let cv = null, ctx = null, pedido = false;
  function redesenhar() { if (pedido || !cv) return; pedido = true; requestAnimationFrame(() => { pedido = false; quadro(ctx, cv.width, cv.height, tAtual, false); relogio(); }); }
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function relogio() { const el = $('ed-tempo'); if (el) el.textContent = `${fmt(tAtual)} / ${fmt(layout().total)}`; }
  const AUD = new Map();
  function sincronizar() {
    const { L } = layout();
    L.forEach(x => { const el = EL.get(x.c.id); if (!el || x.c.tipo !== 'video') return; const ativo = tocando && tAtual >= x.ini && tAtual < x.fim; if (ativo && el.paused) { el.currentTime = x.c.de + (tAtual - x.ini) * x.c.vel; el.playbackRate = x.c.vel; el.muted = !x.c.vol; el.volume = US.clamp(x.c.vol ?? 1); el.play().catch(() => {}); } else if (!ativo && !el.paused) el.pause(); });
    P.audios.forEach(a => { const m = M.get(a.midia); if (!m) return; let el = AUD.get(a.id); if (!el) { el = new Audio(m.url); AUD.set(a.id, el); } const fim = a.tipo === 'musica' ? layout().total : a.ini + a.dur, ativo = tocando && tAtual >= a.ini && tAtual < fim; el.volume = US.clamp(a.vol ?? 1); el.loop = a.tipo === 'musica'; if (ativo && el.paused) { el.currentTime = ((a.de || 0) + tAtual - a.ini) % Math.max(0.1, m.dur); el.play().catch(() => {}); } else if (!ativo && !el.paused) el.pause(); });
  }
  function tocar() {
    if (tocando) return pausar(); const tot = layout().total; if (tAtual >= tot - 0.05) tAtual = 0;
    tocando = true; t0 = performance.now() - tAtual * 1000; $('ed-play').textContent = '❚❚'; sincronizar();
    (function loop() { if (!tocando) return; tAtual = (performance.now() - t0) / 1000; if (tAtual >= tot) { tAtual = tot; pausar(); return; } sincronizar(); quadro(ctx, cv.width, cv.height, tAtual, false); relogio(); rolarPara(tAtual); requestAnimationFrame(loop); })();
  }
  function pausar() { tocando = false; const b = $('ed-play'); if (b) b.textContent = '▶'; sincronizar(); redesenhar(); }

  /* ================= linha do tempo ================= */
  let rolandoPorCodigo = false;
  function rolarPara(t) { const tl = $('ed-tl'); if (!tl) return; rolandoPorCodigo = true; tl.scrollLeft = t * pps; requestAnimationFrame(() => { rolandoPorCodigo = false; }); }
  function linhaDoTempo() {
    const tl = $('ed-tl'); if (!tl) return; const { L, total } = layout(), meio = tl.clientWidth / 2, larg = total * pps;
    const marcas = []; const passo = pps > 90 ? 1 : pps > 40 ? 2 : 5; for (let s = 0; s <= total + passo; s += passo) marcas.push(`<span style="left:${s * pps}px">${fmt(s)}</span>`);
    const bloco = (x, ini, d, cls, txt, bg) => `<div class="ed-b ${cls}${sel && sel.id === x.id ? ' on' : ''}" data-id="${x.id}" style="left:${ini * pps}px;width:${Math.max(18, d * pps - 2)}px${bg ? `;background-image:url('${bg}')` : ''}"><span>${txt}</span></div>`;
    tl.innerHTML = `<div class="ed-in" style="width:${larg}px;margin:0 ${meio}px"><div class="ed-reg">${marcas.join('')}</div>
      <div class="ed-tr">${L.map(x => bloco(x.c, x.ini, x.fim - x.ini, 'v', (x.c.vel !== 1 && x.c.vel ? x.c.vel + 'x ' : '') + (x.c.trans && x.c.trans !== 'corte' ? '◆' : ''), (M.get(x.c.midia) || {}).thumb)).join('')}</div>
      <div class="ed-tr">${P.textos.map(x => bloco(x, x.ini, x.dur, 't', 'T ' + esc(x.txt))).join('')}${P.leg.on ? `<div class="ed-b l${sel && sel.id === 'leg' ? ' on' : ''}" data-id="leg" style="left:0;width:${larg}px"><span>Legendas</span></div>` : ''}</div>
      <div class="ed-tr">${P.audios.map(a => bloco(a, a.ini, a.tipo === 'musica' ? total - a.ini : a.dur, 'a ' + a.tipo, ({ musica: '♪ ', voz: '🎙 ', sfx: '✦ ' }[a.tipo] || '') + esc(a.nome || ''))).join('')}</div></div>`;
    tl.scrollLeft = tAtual * pps;
  }
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).slice(0, 40);

  /* ================= painel de propriedades ================= */
  const chipsH = (lista, ativo, acao) => `<div class="chips">${lista.map(([v, n]) => `<button type="button" data-a="${acao}" data-v="${v}" class="${String(v) === String(ativo) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const faixa = (id, rot, min, max, passo, val, fmtV = v => v) => `<label>${rot}: <b>${fmtV(val)}</b></label><input type="range" data-r="${id}" min="${min}" max="${max}" step="${passo}" value="${val}">`;
  function painel() {
    const el = $('ed-pn'); if (!el) return; const x = sel && (sel.id === 'leg' ? 'leg' : acha(sel.id));
    if (!x) { el.innerHTML = `<p class="muted">Toque num item da linha do tempo para editar. Arraste a linha do tempo para andar no vídeo.</p>`; return; }
    if (x === 'leg') { el.innerHTML = `<h3>Legendas</h3>${chipsH(US.legendas.ESTILOS.map(e => [e.id, e.nome]), P.leg.estilo, 'legE')}<label>Texto das legendas</label><textarea data-c="legT" rows="3">${esc2(P.leg.texto)}</textarea><div class="linha"><button class="btn peq" data-a="legSinc" type="button">Atualizar tempos</button><button class="btn peq" data-a="legOff" type="button">Tirar legendas</button></div>`; return; }
    const ids = `<div class="linha ed-acoes"><button class="btn peq" type="button" data-a="dup">Duplicar</button><button class="btn peq" type="button" data-a="del">Apagar</button></div>`;
    if (P.clips.includes(x)) {
      const m = M.get(x.midia) || {};
      el.innerHTML = `<h3>${x.tipo === 'video' ? 'Vídeo' : 'Foto'}</h3><div class="linha ed-acoes"><button class="btn peq" type="button" data-a="div">Dividir aqui</button><button class="btn peq" type="button" data-a="esq">◀ Mover</button><button class="btn peq" type="button" data-a="dir">Mover ▶</button></div>
        ${x.tipo === 'video' ? faixa('de', 'Começa do segundo', 0, Math.max(0.1, m.dur - 0.2), 0.05, x.de.toFixed(2), v => (+v).toFixed(1) + 's') + faixa('ate', 'Termina no segundo', 0.2, m.dur, 0.05, x.ate.toFixed(2), v => (+v).toFixed(1) + 's') + `<label>Velocidade</label>${chipsH(VELS.map(v => [v, v + 'x']), x.vel, 'vel')}` + faixa('vol', 'Volume do vídeo', 0, 1, 0.05, x.vol ?? 1, v => Math.round(v * 100) + '%')
          : faixa('dur', 'Duração', 0.5, 15, 0.1, x.dur, v => (+v).toFixed(1) + 's') + `<div class="chips"><button type="button" data-a="kb" class="${x.kb !== false ? 'on' : ''}">Movimento suave</button></div>`}
        <label>Filtro</label>${chipsH(Object.entries(FILTROS).map(([k, v]) => [k, v[0]]), x.filtro || 'original', 'filtro')}
        ${faixa('bri', 'Brilho', 0.4, 1.6, 0.02, (x.aj || {}).bri ?? 1, v => Math.round(v * 100) + '%')}${faixa('con', 'Contraste', 0.4, 1.8, 0.02, (x.aj || {}).con ?? 1, v => Math.round(v * 100) + '%')}${faixa('sat', 'Saturação', 0, 2, 0.02, (x.aj || {}).sat ?? 1, v => Math.round(v * 100) + '%')}
        <label>Enquadrar</label>${chipsH([['preencher', 'Preencher'], ['caber', 'Caber com fundo']], x.ajuste || 'preencher', 'ajuste')}
        ${P.clips.indexOf(x) > 0 ? `<label>Transição de entrada</label>${chipsH(TRANS, x.trans || 'corte', 'trans')}` : ''}${ids}`;
    } else if (P.textos.includes(x)) {
      el.innerHTML = `<h3>Texto</h3><textarea data-c="txt" rows="2">${esc2(x.txt)}</textarea><label>Animação</label>${chipsH(ANIMS, x.anim, 'anim')}<label>Fonte</label>${chipsH(FONTES, x.fonte, 'fonte')}
        <label>Cor</label><div class="chips">${CORES.map(c => `<button type="button" data-a="cor" data-v="${c}" class="ed-cor${x.cor === c ? ' on' : ''}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}</div>
        <div class="chips"><button type="button" data-a="caixa" class="${x.caixa ? 'on' : ''}">Fundo</button><button type="button" data-a="caixaAlta" class="${x.caixaAlta ? 'on' : ''}">MAIÚSCULAS</button><button type="button" data-a="aqui" >Começar no cursor</button></div>
        ${faixa('tam', 'Tamanho', 30, 200, 2, x.tam, v => v)}${faixa('y', 'Altura na tela', 0.05, 0.95, 0.01, x.y, v => Math.round(v * 100) + '%')}${faixa('tdur', 'Duração', 0.5, 20, 0.1, x.dur, v => (+v).toFixed(1) + 's')}${ids}`;
    } else {
      el.innerHTML = `<h3>${{ musica: 'Música', voz: 'Narração', sfx: 'Efeito sonoro' }[x.tipo]}</h3>${faixa('avol', 'Volume', 0, 1.5, 0.05, x.vol ?? 1, v => Math.round(v * 100) + '%')}
        ${x.tipo !== 'musica' ? `<div class="chips"><button type="button" data-a="aqui">Começar no cursor</button></div>` : '<p class="muted">A música toca do começo ao fim e some no final.</p>'}${ids}`;
    }
  }
  const esc2 = s => String(s || '').replace(/[&<]/g, c => (c === '&' ? '&amp;' : '&lt;'));
  function acao(a, v, alvo) {
    const x = sel && sel.id !== 'leg' ? acha(sel.id) : null;
    switch (a) {
      case 'vel': x.vel = +v; break; case 'filtro': x.filtro = v; break; case 'ajuste': x.ajuste = v; break; case 'trans': x.trans = v; break; case 'kb': x.kb = x.kb === false; break;
      case 'anim': x.anim = v; break; case 'fonte': x.fonte = v; break; case 'cor': x.cor = v; break; case 'caixa': x.caixa = !x.caixa; break; case 'caixaAlta': x.caixaAlta = !x.caixaAlta; break;
      case 'aqui': x.ini = tAtual; break;
      case 'legE': P.leg.estilo = v; break; case 'legOff': P.leg.on = false; sel = null; break;
      case 'legSinc': sincLegendas(); break;
      case 'del': ['clips', 'textos', 'audios'].forEach(k => { P[k] = P[k].filter(y => y !== x); }); sel = null; break;
      case 'dup': { const c = JSON.parse(JSON.stringify(x)); c.id = novoId('i'); if (P.clips.includes(x)) P.clips.splice(P.clips.indexOf(x) + 1, 0, c); else if (P.textos.includes(x)) { c.ini += x.dur; P.textos.push(c); } else { c.ini += x.dur || 0; P.audios.push(c); } sel = c; break; }
      case 'esq': case 'dir': { const i = P.clips.indexOf(x), j = i + (a === 'esq' ? -1 : 1); if (j < 0 || j >= P.clips.length) return; [P.clips[i], P.clips[j]] = [P.clips[j], P.clips[i]]; break; }
      case 'div': dividir(x); break;
      default: return;
    }
    mudou();
  }
  function dividir(c) {
    const l = layout().L.find(y => y.c === c); if (!l || tAtual <= l.ini + 0.1 || tAtual >= l.fim - 0.1) return US.app.toast('Ponha o cursor no meio do clipe para dividir.');
    const local = tAtual - l.ini, b = JSON.parse(JSON.stringify(c)); b.id = novoId('c'); b.trans = 'corte';
    if (c.tipo === 'video') { const corte = c.de + local * c.vel; b.de = corte; c.ate = corte; } else { b.dur = c.dur - local; c.dur = local; }
    P.clips.splice(P.clips.indexOf(c) + 1, 0, b); sel = b;
  }
  function faixaMudou(id, v) {
    const x = sel && acha(sel.id); if (!x) return; v = +v;
    if (id === 'de') x.de = Math.min(v, x.ate - 0.2); else if (id === 'ate') x.ate = Math.max(v, x.de + 0.2); else if (id === 'vol') x.vol = v; else if (id === 'dur') x.dur = v;
    else if (['bri', 'con', 'sat'].includes(id)) { x.aj = x.aj || {}; x.aj[id] = v; } else if (id === 'tam') x.tam = v; else if (id === 'y') x.y = v; else if (id === 'tdur') x.dur = v; else if (id === 'avol') x.vol = v;
  }
  function sincLegendas() { const voz = P.audios.find(a => a.tipo === 'voz' && a.palavras); P.leg.palavras = voz && voz.texto === P.leg.texto ? voz.palavras.map(w => ({ ...w, ini: w.ini + voz.ini, fim: w.fim + voz.ini })) : US.estimar(P.leg.texto, 2.6, voz ? voz.ini : 0.3); P.leg.on = !!P.leg.palavras.length; }

  /* ================= adicionar ================= */
  async function addArquivos(files) {
    for (const f of files) {
      const tipo = f.type.startsWith('image') ? 'imagem' : f.type.startsWith('video') ? 'video' : null; if (!tipo) continue;
      try { const m = await guardar(f, tipo, f.name); P.clips.push(tipo === 'video' ? { id: novoId('c'), tipo, midia: m.id, de: 0, ate: m.dur, vel: 1, vol: 1, filtro: 'original', trans: P.clips.length ? 'fade' : 'corte' } : { id: novoId('c'), tipo, midia: m.id, dur: 3, kb: true, filtro: 'original', trans: P.clips.length ? 'fade' : 'corte' }); }
      catch (e) { US.app.toast('Não consegui abrir ' + f.name, true); }
    }
    mudou();
  }
  async function addAudio(f, tipo) { const m = await guardar(f, 'audio', f.name); P.audios.push({ id: novoId('a'), tipo, midia: m.id, nome: f.name.replace(/\.[^.]+$/, ''), ini: tipo === 'musica' ? 0 : tAtual, de: 0, dur: m.dur, vol: tipo === 'musica' ? 0.35 : 1 }); mudou(); }
  function addTexto() { const t = { id: novoId('t'), txt: 'Seu texto aqui', ini: tAtual, dur: 3, y: 0.3, tam: 96, cor: '#ffffff', anim: 'pop', fonte: FONTES[0][0], caixaAlta: true }; P.textos.push(t); sel = t; mudou(); }
  async function addSom(nome) { const b = await US.sfx(nome), m = await guardar(wav(b), 'audio', nome); P.audios.push({ id: novoId('a'), tipo: 'sfx', midia: m.id, nome: (SONS.find(s => s[0] === nome) || [0, nome])[1], ini: tAtual, de: 0, dur: b.duration, vol: 0.8 }); mudou(); }
  async function narrar(texto) {
    if (!texto.trim()) return;
    await US.app.gerar('Gravando narração', async prog => {
      const n = await US.narrar(texto, { progresso: (e, k) => prog(e, k), aviso: m => US.app.toast(m) });
      if (!n.buffer) { P.leg.texto = texto; P.leg.palavras = n.palavras.map(w => ({ ...w, ini: w.ini + tAtual, fim: w.fim + tAtual })); P.leg.on = true; mudou(); return; }
      const m = await guardar(wav(n.buffer), 'audio', 'Narração'); const a = { id: novoId('a'), tipo: 'voz', midia: m.id, nome: 'Narração (' + n.fonte + ')', ini: tAtual, de: 0, dur: n.buffer.duration, vol: 1, texto, palavras: n.palavras };
      P.audios.push(a); P.leg.texto = texto; P.leg.palavras = n.palavras.map(w => ({ ...w, ini: w.ini + a.ini, fim: w.fim + a.ini })); P.leg.on = true; sel = a; mudou();
    });
  }
  async function importarDaGaleria(id) {
    await pronto; const v = await US.galeria.obter(id); if (!v || !v.blob) return;
    const m = await guardar(v.blob, 'video', v.nome || 'Vídeo'); P.clips.push({ id: novoId('c'), tipo: 'video', midia: m.id, de: 0, ate: m.dur, vel: 1, vol: 1, filtro: 'original', trans: P.clips.length ? 'fade' : 'corte' });
    if (v.W && v.H) P.formato = v.W > v.H ? 'horizontal' : v.W === v.H ? 'quadrado' : 'vertical';
    mudou(); formatoUI(); US.app.toast('Vídeo aberto no editor');
  }

  /* ================= exportar ================= */
  async function exportar() {
    if (!P.clips.length) return US.app.toast('Adicione um vídeo ou foto primeiro.');
    pausar(); const [W, H] = US.app.tamanho(P.formato), fps = US.app.qualidade().fps;
    await US.app.gerar('Exportando vídeo', async (prog, cancelado) => {
      await US.fontes(); prog('Juntando os sons', 0.02);
      const { L, total } = layout(), faixas = [];
      for (const x of L) if (x.c.tipo === 'video' && (x.c.vol ?? 1) > 0) { const b = await bufferDe(x.c.midia); if (b) faixas.push({ buffer: b, em: x.ini, de: x.c.de, dur: x.fim - x.ini, rate: x.c.vel, vol: x.c.vol ?? 1, fadeIn: x.c.trans !== 'corte' && x.ini > 0 ? TR : 0 }); }
      for (const a of P.audios) { const b = await bufferDe(a.midia); if (b) faixas.push(a.tipo === 'musica' ? { buffer: b, em: a.ini, de: a.de || 0, vol: a.vol ?? 0.35, loop: true, dur: total - a.ini, fadeIn: 0.5, fadeOut: 1.5 } : { buffer: b, em: a.ini, de: a.de || 0, vol: a.vol ?? 1 }); }
      const audio = faixas.length ? await US.mixar(total, faixas) : null; let thumb = null;
      const blob = await US.exportarVideo({ W, H, fps, dur: total, audio, cancelado, progresso: k => prog('Montando quadro a quadro', 0.05 + 0.93 * k), desenhar: async (c, t) => { await quadro(c, W, H, t, true); if (!thumb && t > Math.min(1, total / 2)) thumb = US.miniatura(c.canvas); } });
      await US.app.salvarVideo(blob, { nome: 'Edição ' + new Date().toLocaleDateString('pt-BR'), tipo: 'editor', thumb, dur: total, W, H });
    });
    redesenhar();
  }

  /* ================= tela ================= */
  function formatoUI() { if (!cv) return; const [w, h] = { vertical: [540, 960], horizontal: [960, 540], quadrado: [720, 720] }[P.formato]; cv.width = w; cv.height = h; $('ed-palco').className = 'palco ' + (P.formato === 'vertical' ? 'vert' : P.formato === 'quadrado' ? 'quad' : 'hor'); document.querySelectorAll('#ed-fmt button').forEach(b => b.classList.toggle('on', b.dataset.f === P.formato)); redesenhar(); }
  function montar(raiz) {
    raiz.innerHTML = `<h1>Editor</h1>
      <div class="palco vert" id="ed-palco"><canvas id="ed-cv" width="540" height="960"></canvas></div>
      <div class="linha ed-ctl"><button class="btn peq" type="button" id="ed-undo" aria-label="Desfazer">↶</button><button class="btn peq" type="button" id="ed-redo" aria-label="Refazer">↷</button><button class="btn pri" type="button" id="ed-play" aria-label="Tocar">▶</button><span id="ed-tempo" class="ed-tempo">0:00 / 0:00</span><button class="btn peq" type="button" id="ed-zm" aria-label="Diminuir zoom">−</button><button class="btn peq" type="button" id="ed-zp" aria-label="Aumentar zoom">+</button></div>
      <div class="ed-tlw"><div class="ed-tl" id="ed-tl"></div><div class="ed-cab"></div></div>
      <div class="ed-bar"><button type="button" data-b="midia">＋ Mídia</button><button type="button" data-b="texto">Texto</button><button type="button" data-b="voz">Narração</button><button type="button" data-b="leg">Legendas</button><button type="button" data-b="musica">Música</button><button type="button" data-b="som">Efeitos</button><button type="button" data-b="fmt">Formato</button><button type="button" data-b="novo">Novo</button></div>
      <div class="card" id="ed-extra" hidden></div>
      <div class="card ed-pn" id="ed-pn"></div>
      <button class="btn pri cheio" type="button" id="ed-exp">Exportar vídeo</button>
      <input type="file" id="ed-arq" accept="video/*,image/*" multiple hidden><input type="file" id="ed-mus" accept="audio/*" hidden>`;
    const st = document.createElement('style'); st.textContent = `.ed-ctl{justify-content:center;align-items:center;margin:10px 0}.ed-tempo{font-variant-numeric:tabular-nums;color:var(--mute);font-size:13px;min-width:92px;text-align:center}
      .ed-tlw{position:relative;margin:6px -4px}.ed-tl{overflow-x:auto;overflow-y:hidden;border-radius:14px;background:var(--p1);border:1px solid var(--line);scrollbar-width:none;touch-action:pan-x}.ed-tl::-webkit-scrollbar{display:none}
      .ed-cab{position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 8px var(--v);pointer-events:none}
      .ed-in{position:relative;padding:4px 0 8px}.ed-reg{position:relative;height:18px;font-size:10px;color:var(--mute)}.ed-reg span{position:absolute;top:2px;transform:translateX(-50%)}
      .ed-tr{position:relative;height:46px;margin-top:6px}.ed-tr:first-of-type{height:56px}.ed-b{position:absolute;top:0;bottom:0;border-radius:9px;overflow:hidden;background:var(--p3) center/auto 100% repeat-x;border:1px solid rgba(255,255,255,.08);font-size:11px;color:#fff;cursor:pointer}
      .ed-b span{position:absolute;left:6px;top:4px;right:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #000}.ed-b.v{background-color:#1f1b2e}.ed-b.t{background:#4c1d95}.ed-b.l{background:#3f3f46;height:18px;top:auto}.ed-b.a{background:#064e3b}.ed-b.a.musica{background:#1e3a8a}.ed-b.a.sfx{background:#7c2d12}
      .ed-b.on{outline:2px solid var(--v);outline-offset:-1px;box-shadow:0 0 14px rgba(167,139,250,.6)}
      .ed-bar{display:flex;gap:8px;overflow-x:auto;padding:10px 2px;scrollbar-width:none}.ed-bar::-webkit-scrollbar{display:none}.ed-bar button{flex:none;border:1px solid var(--line);background:var(--p2);color:var(--ink);border-radius:999px;padding:9px 14px;font:600 13px Inter,system-ui}
      .ed-pn h3{margin:0 0 8px;font-size:15px}.ed-cor{width:30px;height:30px;border-radius:50%!important;padding:0!important;border:2px solid rgba(255,255,255,.25)!important}.ed-cor.on{border-color:var(--v)!important}.ed-acoes{margin:6px 0}input[type=range]{width:100%;accent-color:var(--v)}`;
    raiz.appendChild(st);
    cv = $('ed-cv'); ctx = cv.getContext('2d');
    const tl = $('ed-tl');
    tl.addEventListener('scroll', () => { if (rolandoPorCodigo || tocando) return; tAtual = US.clamp(tl.scrollLeft / pps, 0, layout().total); redesenhar(); }, { passive: true });
    tl.addEventListener('click', e => { const b = e.target.closest('[data-id]'); sel = b ? { id: b.dataset.id } : null; linhaDoTempo(); painel(); });
    $('ed-play').onclick = tocar; $('ed-undo').onclick = () => voltar(desfazer, refazer); $('ed-redo').onclick = () => voltar(refazer, desfazer);
    $('ed-zm').onclick = () => { pps = Math.max(15, pps / 1.5); linhaDoTempo(); }; $('ed-zp').onclick = () => { pps = Math.min(300, pps * 1.5); linhaDoTempo(); };
    $('ed-arq').onchange = e => { const f = [...e.target.files]; e.target.value = ''; addArquivos(f); };
    $('ed-mus').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) addAudio(f, 'musica'); };
    $('ed-exp').onclick = exportar;
    const extra = $('ed-extra');
    raiz.querySelector('.ed-bar').onclick = e => {
      const b = e.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b; extra.hidden = true;
      if (k === 'midia') $('ed-arq').click(); else if (k === 'texto') addTexto(); else if (k === 'musica') $('ed-mus').click();
      else if (k === 'voz') { extra.hidden = false; extra.innerHTML = `<label for="ed-vt">Texto da narração (começa no cursor)</label><textarea id="ed-vt" rows="4" placeholder="Escreva o que a voz vai falar"></textarea><button class="btn pri" type="button" id="ed-vg" style="margin-top:8px">Gravar narração</button>`; $('ed-vg').onclick = () => { const t = $('ed-vt').value; extra.hidden = true; narrar(t); }; }
      else if (k === 'leg') { if (!P.leg.texto) P.leg.texto = (P.audios.find(a => a.tipo === 'voz') || {}).texto || ''; P.leg.on = true; if (!P.leg.palavras.length && P.leg.texto) sincLegendas(); sel = { id: 'leg' }; mudou(); }
      else if (k === 'som') { extra.hidden = false; extra.innerHTML = `<label>Efeito no cursor</label><div class="chips">${SONS.map(([v, n]) => `<button type="button" data-s="${v}">${n}</button>`).join('')}</div>`; extra.onclick = ev => { const s = ev.target.closest('[data-s]'); if (s) { extra.hidden = true; addSom(s.dataset.s); } }; }
      else if (k === 'fmt') { extra.hidden = false; extra.innerHTML = `<label>Formato</label><div class="seg" id="ed-fmt"><button type="button" data-f="vertical">9:16</button><button type="button" data-f="horizontal">16:9</button><button type="button" data-f="quadrado">1:1</button></div>`; $('ed-fmt').onclick = ev => { const f = ev.target.closest('[data-f]'); if (!f) return; P.formato = f.dataset.f; formatoUI(); mudou(); }; formatoUI(); }
      else if (k === 'novo') { if (!confirm('Começar um projeto novo? O atual será apagado.')) return; pausar(); EL.forEach(v => { v.removeAttribute('src'); v.load(); }); EL.clear(); AUD.forEach(a => a.pause()); AUD.clear(); M.forEach(m => URL.revokeObjectURL(m.url)); M.clear(); BUF.clear(); tx('midia', 'readwrite', s => s.clear()); P = novoProj(); sel = null; tAtual = 0; desfazer = []; refazer = []; formatoUI(); mudou(true); }
    };
    const pn = $('ed-pn');
    pn.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) acao(b.dataset.a, b.dataset.v, b); });
    pn.addEventListener('input', e => { const r = e.target.dataset.r; if (r) { faixaMudou(r, e.target.value); const lb = e.target.previousElementSibling && e.target.previousElementSibling.querySelector('b'); if (lb) lb.textContent = r === 'de' || r === 'ate' || r === 'dur' || r === 'tdur' ? (+e.target.value).toFixed(1) + 's' : ['tam'].includes(r) ? e.target.value : Math.round(e.target.value * 100) + '%'; redesenhar(); return; } const c = e.target.dataset.c; if (c === 'txt') { const x = acha(sel.id); x.txt = e.target.value; redesenhar(); } if (c === 'legT') P.leg.texto = e.target.value; });
    pn.addEventListener('change', e => { if (e.target.dataset.r || e.target.dataset.c) { if (e.target.dataset.c === 'legT') sincLegendas(); mudou(); } });
    pronto = (async () => {
      try { const salvo = await tx('proj', 'readonly', s => s.get('atual')); if (salvo) { P = { ...novoProj(), ...salvo }; for (const id of new Set([...P.clips, ...P.audios].map(x => x.midia))) { const reg = await tx('midia', 'readonly', s => s.get(id)); if (reg) await carregar(reg); } } } catch (e) { P = novoProj(); }
      ultimo = JSON.stringify(P); formatoUI(); linhaDoTempo(); painel(); redesenhar();
    })();
  }
  US.editor = { quadro, layout, FILTROS, TRANS };
  US.modulos = US.modulos || {}; US.modulos.editor = { montar, importarDaGaleria, aoAbrir() { linhaDoTempo(); redesenhar(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && tocando) pausar(); });
})(window);
