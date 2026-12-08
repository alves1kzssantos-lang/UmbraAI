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
  const TRILHAS = ['suspense', 'misterio', 'aventura', 'epico', 'curioso'];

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
    const formato = o.formato === 'longo' ? 'longo' : 'shorts', shorts = formato === 'shorts';
    const [W, H] = U.cena.FORMATOS[formato];
    const escala = o.qualidade === '720' ? 720 / Math.min(W, H) : 1;
    const fps = 30, tema = U.cena.TEMAS[o.tema || 'papel'];
    await garantirFontes();

    progresso('Lendo o roteiro', 0);
    const cenas = U.cerebro.planejar(o.roteiro || '');
    if (!cenas.length) throw new Error('Escreva o roteiro primeiro.');
    if (cenas.length > 400) throw new Error('Roteiro grande demais para o celular (máx. ~400 frases). Divida em partes.');

    const audioCfg = await U.exportar.escolherAudio();
    const sr = audioCfg ? audioCfg.sr : 44100;
    let voz = null;
    if (o.eleven && o.eleven.chave) {
      progresso('Gravando a narração', 0);
      const r = await U.voz.narrar(cenas.map(c => c.texto), { chave: o.eleven.chave, vozId: o.eleven.vozId || U.voz.VOZ_PADRAO, sr, progresso: k => progresso('Gravando a narração', k) });
      r.duracoes.forEach((d, i) => { cenas[i].duracao = Math.max(1.2, d); });
      voz = r.buffer;
    }
    U.cena.aplicarEstilo(cenas, { estilo: o.estilo || 'cartoon', cenario: o.cenario || null, elenco: o.elenco || ['heroi', 'amigo'], dia: o.serie && o.serie.dia, totalDias: o.serie && o.serie.total, barras: o.serie && o.serie.barras });
    const duracao = cenas.reduce((a, c) => a + c.duracao, 0);

    let audio = null;
    if (audioCfg) {
      progresso('Mixando som e trilha', 0);
      const trilha = o.trilha && TRILHAS.includes(o.trilha) ? `trilhas/${o.trilha}.m4a` : null;
      audio = await U.som.mixar({ duracao, sr, cenas, voz, trilha, efeitos: o.efeitos !== false });
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * escala / 2) * 2; canvas.height = Math.round(H * escala / 2) * 2;
    const ctx = new U.Tela(canvas, escala);
    const pv = o.previa && o.previa.getContext('2d');
    // índice de quadros: cada quadro sabe sua cena e o tempo dentro dela
    const mapa = []; cenas.forEach((c, i) => { const n = Math.round(c.duracao * fps); for (let f = 0; f < n; f++) mapa.push([i, f / fps]); });
    const t0 = performance.now();
    const blob = await U.exportar.exportar({
      canvas, fps, quadros: mapa.length, audio, audioCfg, cancelado: o.cancelado,
      desenhar: i => {
        const [ci, t] = mapa[i];
        U.cena.quadro(ctx, tema, cenas[ci], t, W, H, shorts, { marca: o.marca || '' });
        if (pv && i % 3 === 0) { pv.setTransform(1, 0, 0, 1, 0, 0); pv.globalAlpha = 1; pv.drawImage(canvas, 0, 0, o.previa.width, o.previa.height); }
      },
      progresso: k => {
        const gasto = (performance.now() - t0) / 1000, resta = k > 0.03 ? gasto / k - gasto : null;
        progresso('Montando o vídeo', k, resta);
      },
    });
    progresso('Pronto', 1);
    return { blob, duracao, cenas: cenas.length, largura: canvas.width, altura: canvas.height, comVoz: !!voz };
  }

  /** Desenha um quadro de prévia (sem gerar vídeo), para mostrar o estilo escolhido na hora. */
  async function previa(canvas, o, tempo = 1.2) {
    await garantirFontes();
    const formato = o.formato === 'longo' ? 'longo' : 'shorts', [W, H] = U.cena.FORMATOS[formato];
    const cenas = U.cerebro.planejar(o.roteiro || 'E se você ganhasse 1 milhão de reais hoje?');
    U.cena.aplicarEstilo(cenas, { estilo: o.estilo || 'cartoon', cenario: o.cenario || null });
    const c = cenas[Math.min(cenas.length - 1, o.cena || 0)];
    const ctx = new U.Tela(canvas, canvas.width / W);
    U.cena.quadro(ctx, U.cena.TEMAS[o.tema || 'papel'], c, Math.min(tempo, c.duracao - 0.1), W, H, formato === 'shorts', { marca: o.marca || '' });
  }
  U.gerarVideo = gerarVideo;
  U.previa = previa;
  U.TRILHAS = TRILHAS;
})(window.UMBRA = window.UMBRA || {});
