/**
 * UMBRA Motor — estúdio: a função que o app chama para gerar um vídeo completo no celular.
 *
 *   const r = await UMBRA.gerarVideo({ roteiro, formato: 'shorts', estilo: 'cartoon', trilha: 'suspense',
 *                                      eleven: { chave, vozId } }, (etapa, pct) => …);
 *   r.blob  → MP4 pronto (vídeo H.264 + áudio AAC/Opus)
 *
 * Etapas: roteiro → narração (ElevenLabs) → cenas → som → vídeo.
 */
(function (U) {
  'use strict';
  const TRILHAS = ['suspense', 'misterio', 'aventura', 'epico', 'curioso', 'tensao', 'investigacao', 'noir', 'sombrio', 'sobrevivencia', 'conquista', 'motivacional', 'lofi', 'documentario', 'espacial', 'dinheiro', 'historia', 'emocao', 'acao', 'vitoria'];

  async function garantirFontes() {
    if (!document.fonts) return;
    await Promise.all(['400 40px Inter', '700 40px Inter'].map(f => document.fonts.load(f).catch(() => null)));
  }

  /**
   * @param {object} o
   * @param {string} o.roteiro           texto corrido; cada frase vira uma cena
   * @param {'shorts'|'longo'} [o.formato]
   * @param {'cartoon'|'palito'} [o.estilo]
   * @param {'papel'|'umbra'|'lousa'} [o.tema]
   * @param {string|null} [o.cenario]    fixo, ou automático pelo texto
   * @param {string|null} [o.trilha]     suspense, misterio, aventura, epico, curioso ou null
   * @param {'1080'|'720'} [o.qualidade]
   * @param {{chave:string, vozId?:string}} [o.eleven]  sem chave o vídeo sai sem narração
   * @param {string} [o.marca]           @ do canal no canto
   * @param {{dia:number,total:number,barras?:object}} [o.serie]
   * @param {HTMLCanvasElement} [o.previa]  canvas visível para mostrar os quadros enquanto gera
   * @param {(etapa:string, pct:number)=>void} [progresso]
   */
  async function gerarVideo(o, progresso = () => {}) {
    if (o.preset && U.extras && U.extras.PRESETS[o.preset]) o = { ...U.extras.PRESETS[o.preset], ...Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '')) };
    const formato = o.formato === 'longo' ? 'longo' : 'shorts', shorts = formato === 'shorts';
    const [W, H] = U.cena.FORMATOS[formato];
    const sai = U.anima ? U.anima.saida(o.qualidade || (U.motores && U.motores.cfg.anima && U.motores.cfg.anima.qualidade), W, H) : { fps: 30, escala: o.qualidade === '720' ? 720 / Math.min(W, H) : 1 };
    let escala = sai.escala; const fps = sai.fps, tema = U.cena.TEMAS[o.tema || 'papel'];
    await garantirFontes();

    progresso('Lendo o roteiro', 0);
    const cenas = Array.isArray(o.cenas) && o.cenas.length ? o.cenas.map(c => ({ ...c })) : U.cerebro.planejar(o.roteiro || ''); // o.cenas: plano vindo do editor de cenas
    if (!cenas.length) throw new Error('Escreva o roteiro primeiro.');
    if (o.cartao) cenas.slice(0, o.cartao.cenas || 3).forEach(c => { c._cartao = o.cartao; });
    if (o.cta !== false) { // cartão final "Inscreva-se"
      cenas.push({ texto: o.textoCta || 'Gostou? Se inscreva!', layout: 'cta', pose: 'em_pe', objeto: null, efeito: 'pop in', duracao: 3.2, lado: 1, marca: o.marca || '', _semVoz: true, _semLegenda: true });
    }
    if (cenas.length > 2000) throw new Error('Roteiro grande demais (mais de 2.000 frases). Divida em partes.');

    const audioCfg = await U.exportar.escolherAudio();
    const sr = audioCfg ? audioCfg.sr : 44100;
    let voz = null;
    if (o.eleven && o.eleven.chave) {
      progresso('Gravando a narração', 0);
      const faladas = cenas.filter(c => !c._semVoz);
      const r = await U.voz.narrar(faladas.map(c => c.texto), { chave: o.eleven.chave, vozId: o.eleven.vozId || U.voz.VOZ_PADRAO, sr, progresso: k => progresso('Gravando a narração', k) });
      r.duracoes.forEach((d, i) => { faladas[i].duracao = Math.max(0.3, d); }); // duração exata da fala: a voz toca contínua, sem folga
      voz = r.buffer;
    }
    if (!voz && typeof o.vozExterna === 'function') { // narração feita fora (Kokoro na fábrica do GitHub): recebe 1 WAV em base64 por fala
      progresso('Gravando a narração', 0);
      const faladas = cenas.filter(c => !c._semVoz), wavs = await o.vozExterna(faladas.map(c => c.texto));
      const dec = new OfflineAudioContext(1, 1, sr), bufs = []; for (const w of wavs) bufs.push(await dec.decodeAudioData(Uint8Array.from(atob(w), ch => ch.charCodeAt(0)).buffer));
      const folga = 0.12, total = bufs.reduce((a, b) => a + b.duration + folga, 0), saida = new AudioBuffer({ numberOfChannels: 1, length: Math.ceil(total * sr) + 1, sampleRate: sr }); let em = 0;
      bufs.forEach((b, i) => { saida.getChannelData(0).set(b.getChannelData(0).subarray(0, Math.min(b.length, saida.length - Math.floor(em * sr))), Math.floor(em * sr)); faladas[i].duracao = Math.max(0.3, b.duration + folga); em += b.duration + folga; });
      faladas[faladas.length - 1].duracao += 0.5; voz = saida;
    }
    const serie = o.serie === true ? { dia: 1, total: 100, barras: { fome: 0.62, sede: 0.35, energia: 0.8 } } : o.serie;
    let tres = o.estilo === '3d';
    if (tres) {
      for (let i = 0; i < 8 && !U.tres; i++) await new Promise(r => setTimeout(r, 100));
      const pronto = U.tres && await Promise.race([
        U.tres.carregar(),
        new Promise(resolve => setTimeout(() => resolve(false), 1200)),
      ]);
      if (!pronto) { tres = false; progresso('3D indisponível neste momento; continuando em 2D', 0); }
    }
    U.cena.aplicarEstilo(cenas, { estilo: o.estilo === '3d' ? 'cartoon' : (o.estilo || 'cartoon'), cenario: o.cenarioFixo || null, cenarioPadrao: o.cenario || null, elenco: o.elenco || ['heroi', 'amigo'], dia: serie && serie.dia, totalDias: serie && serie.total, barras: serie && serie.barras });
    if (tres && U.tres) cenas.forEach(c => { c._3d = true; });
    if (Array.isArray(o.ajustes)) U.cena.ajustar(cenas, voz ? o.ajustes.map(a => a && { ...a, duracao: undefined }) : o.ajustes); // com voz, a duração vem da narração
    cenas.forEach(c => { if (c.layout === 'decisao') { c._semLegenda = true; if (!voz) c.duracao = Math.max(c.duracao, 4.2); } });
    const qc = U.qualidade ? U.qualidade.plano(cenas, { formato: shorts ? 'shorts' : 'longo', mundo: Array.isArray(o.cenario) ? o.cenario : null, editado: Array.isArray(o.cenas) }) : null, qm = U.qualidade ? U.qualidade.monitor() : null;
    U.cena.ajustar(cenas, []); // refaz _inicio/_palavras depois de qualquer mudança de duração
    const duracao = cenas.reduce((a, c) => a + c.duracao, 0);

    let audio = null;
    if (audioCfg) {
      progresso('Mixando som e trilha', 0);
      const trilha = o.semMusica !== false ? null : (o.trilha && TRILHAS.includes(o.trilha) ? `trilhas/${o.trilha}.m4a` : null); // padrão: sem música, só efeitos
      audio = await U.som.mixar({ duracao, sr, cenas, voz, trilha, efeitos: o.efeitos !== false });
    }

    // 2K só se o aparelho conseguir codificar; senão cai para Full HD sozinho
    if (escala > 1.01 && !(await U.exportar.escolherVideo(Math.round(W * escala / 2) * 2, Math.round(H * escala / 2) * 2, fps, 14_000_000))) { escala = 1; progresso('Seu aparelho não grava 2K; gerando em Full HD', 0); }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * escala / 2) * 2; canvas.height = Math.round(H * escala / 2) * 2;
    const ctx = new U.Tela(canvas, escala);
    const pv = o.previa && o.previa.getContext('2d');
    // índice de quadros: cada quadro sabe sua cena e o tempo dentro dela
    const mapa = []; cenas.forEach((c, i) => { const n = Math.round(c.duracao * fps); for (let f = 0; f < n; f++) mapa.push([i, f / fps]); });
    // boca sincronizada com a voz: volume da narração em cada quadro
    let boca = null;
    if (voz) {
      const d = voz.getChannelData(0), passo = voz.sampleRate / fps; boca = new Float32Array(mapa.length); let max = 1e-6;
      for (let i = 0; i < mapa.length; i++) { let soma = 0; const a = Math.floor(i * passo), b = Math.min(d.length, Math.floor((i + 1) * passo)); for (let j = a; j < b; j += 4) soma += d[j] * d[j]; boca[i] = Math.sqrt(soma / Math.max(1, (b - a) / 4)); max = Math.max(max, boca[i]); }
      for (let i = 0; i < boca.length; i++) boca[i] = Math.min(1, boca[i] / (max * 0.6));
    }
    const opQuadro = { _pro: (o.legenda || 'pro') === 'pro', marca: o.marca || '', legenda: (shorts || o.legendaLongo) ? (o.legenda || 'caixa') : false, particulas: o.particulas === false ? false : o.particulas === 'poeira' ? 'poeira' : true, vinheta: o.vinheta == null ? true : o.vinheta, grao: !!o.grao, tremor: o.tremor !== false };
    const t0 = performance.now(); let aux = null, auxT = null, gradeC = null, gradeX = null, camada = null, camT = null;
    const molde = U.moldes && o.molde && o.molde !== 'neutro' && U.moldes.LISTA[o.molde] ? o.molde : null;
    const blob = await U.exportar.exportar({
      canvas, fps, quadros: mapa.length, audio, audioCfg, cancelado: o.cancelado,
      desenhar: i => {
        const [ci, t] = mapa[i];
        U._falaAgora = boca ? boca[i] : null;
        // fluidez: no começo da cena, a anterior continua andando e se dissolve na nova
        const mx = U.anima ? U.anima.mistura(cenas[ci]) : 0;
        if (mx && t < mx && ci > 0) {
          if (!aux) { aux = document.createElement('canvas'); aux.width = canvas.width; aux.height = canvas.height; auxT = new U.Tela(aux, escala); }
          const ant = cenas[ci - 1]; U._falaAgora = null;
          U._aux = true; try { U.cena.quadro(auxT, tema, ant, ant.duracao + t, W, H, shorts, { ...opQuadro, legenda: false, marca: '' }); } finally { U._aux = false; }
          U._falaAgora = boca ? boca[i] : null;
        }
        const cn = cenas[ci], semLeg = cn._semLegenda || !opQuadro.legenda;
        if (molde) { // molde de edição: cena numa camada, montada no estilo, legenda por cima em tamanho cheio
          if (!camada) { camada = document.createElement('canvas'); camada.width = canvas.width; camada.height = canvas.height; camT = new U.Tela(camada, escala); }
          U.cena.quadro(camT, tema, cn, t, W, H, shorts, { ...opQuadro, legenda: false, marca: '' });
          if (mx && t < mx && ci > 0) { const k = t / mx, a = 1 - k * k * (3 - 2 * k); camT.c.save(); camT.c.setTransform(1, 0, 0, 1, 0, 0); camT.c.globalAlpha = a; camT.c.drawImage(aux, 0, 0); camT.c.restore(); }
          U.moldes.compor(ctx.c, camada, molde, (cn._inicio || 0) + t, t, ci, canvas.width, canvas.height);
          if (!semLeg) { ctx.save(); U._legY = U.moldes.LEG_Y[molde]; const leg = molde === 'colagem' ? 'recorte' : opQuadro.legenda, f = U.extras.legendas[leg] || U.extras.legendas.pro; f(ctx, tema, cn, t, W, H, shorts); U._legY = 0; ctx.restore(); }
          if (opQuadro.marca) { ctx.select_font_face('Inter', 0, 1); ctx.set_font_size(shorts ? 34 : 26); const w = ctx.text_extents(opQuadro.marca).x_advance; ctx.set_source_rgba(1, 1, 1, 0.6); ctx.move_to(W - w - 48, shorts ? 90 : 56); ctx.show_text(opQuadro.marca); }
        } else {
          U.cena.quadro(ctx, tema, cn, t, W, H, shorts, semLeg && cn._semLegenda ? { ...opQuadro, legenda: false, marca: '' } : opQuadro);
          if (mx && t < mx && ci > 0) { const k = t / mx, a = 1 - k * k * (3 - 2 * k); ctx.c.save(); ctx.c.setTransform(1, 0, 0, 1, 0, 0); ctx.c.globalAlpha = a; ctx.c.drawImage(aux, 0, 0); ctx.c.restore(); }
        }
        if (o.cor !== false) { // tratamento de cor: mais saturação, contraste e brilho (o vídeo não sai apagado)
          if (!gradeC) { gradeC = document.createElement('canvas'); gradeC.width = canvas.width; gradeC.height = canvas.height; gradeX = gradeC.getContext('2d'); }
          gradeX.globalCompositeOperation = 'copy'; gradeX.filter = 'none'; gradeX.drawImage(canvas, 0, 0);
          ctx.c.save(); ctx.c.setTransform(1, 0, 0, 1, 0, 0); ctx.c.globalCompositeOperation = 'copy'; ctx.c.filter = 'saturate(1.32) contrast(1.08) brightness(1.03)'; ctx.c.drawImage(gradeC, 0, 0); ctx.c.restore(); ctx.c.filter = 'none';
        }
        if (qm && i % fps === 0) qm.amostra(canvas);
        if (pv && i % 3 === 0) { pv.setTransform(1, 0, 0, 1, 0, 0); pv.globalAlpha = 1; pv.drawImage(canvas, 0, 0, o.previa.width, o.previa.height); }
      },
      progresso: k => {
        const gasto = (performance.now() - t0) / 1000, resta = k > 0.03 ? gasto / k - gasto : null;
        progresso('Montando o vídeo', k, resta);
      },
    });
    U._falaAgora = null;
    progresso('Pronto', 1);
    let qualidade = null; if (qc) { qm.relatorio(qc); U.qualidade.arquivo(qc, { blob, duracao }, audio && audio.duration ? audio.duration - 0.3 : null, // a mixagem tem 0,3 s de cauda de propósito
      voz && voz.duration ? { voz: voz.duration, falas: cenas.filter(c => !c._semVoz).reduce((x, c) => x + c.duracao, 0) } : null); qualidade = { ...qc, resumo: U.qualidade.resumo(qc) }; }
    return { qualidade, blob, duracao, fps, cenas: cenas.length, plano: cenas.map(c => ({ inicio: c._inicio || 0, cenario: c._cenario, layout: c.layout || null, objeto: c.objeto || null, texto: c.nar || c.texto || '' })), largura: canvas.width, altura: canvas.height, comVoz: !!voz };
  }

  /** Desenha um quadro de prévia (sem gerar vídeo), para mostrar o estilo escolhido na hora. */
  async function previa(canvas, o, tempo = 1.2) {
    await garantirFontes();
    const formato = o.formato === 'longo' ? 'longo' : 'shorts', [W, H] = U.cena.FORMATOS[formato];
    const cenas = U.cerebro.planejar(o.roteiro || 'E se você ganhasse 1 milhão de reais hoje?');
    if (o.preset && U.extras && U.extras.PRESETS[o.preset]) o = { ...U.extras.PRESETS[o.preset], ...Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== '')) };
    U.cena.aplicarEstilo(cenas, { estilo: o.estilo || 'cartoon', cenario: o.cenarioFixo || null, cenarioPadrao: o.cenario || null, elenco: o.elenco || ['heroi', 'amigo'], dia: o.serie ? 1 : null, barras: o.serie ? { fome: 0.62, sede: 0.35, energia: 0.8 } : null });
    const c = cenas[Math.min(cenas.length - 1, o.cena || 0)];
    const ctx = new U.Tela(canvas, canvas.width / W);
    U.cena.quadro(ctx, U.cena.TEMAS[o.tema || 'papel'], c, Math.min(tempo, c.duracao - 0.1), W, H, formato === 'shorts', { marca: o.marca || '', legenda: o.legenda || 'caixa', vinheta: o.vinheta == null ? true : o.vinheta, grao: !!o.grao, particulas: true, tremor: false });
  }
  U.gerarVideo = gerarVideo;
  U.previa = previa;
  U.TRILHAS = TRILHAS;
})(window.UMBRA = window.UMBRA || {});
