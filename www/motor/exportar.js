/** UMBRA Motor — exportação MP4 no próprio aparelho: WebCodecs (codificador de vídeo e áudio do
 *  celular, por hardware quando existe) + mp4-muxer. Sem servidor, sem upload, sem marca d'água. */
(function (U) {
  'use strict';
  const VIDEO = [['avc1.640033', 'avc'], ['avc1.640028', 'avc'], ['avc1.4d0028', 'avc'], ['avc1.42e028', 'avc'], ['avc1.42001f', 'avc'], ['vp09.00.40.08', 'vp9'], ['av01.0.08M.08', 'av1']];
  const AUDIO = [{ codec: 'mp4a.40.2', mux: 'aac', sampleRate: 44100 }, { codec: 'opus', mux: 'opus', sampleRate: 48000 }];

  function suportado() { return typeof VideoEncoder !== 'undefined' && typeof Mp4Muxer !== 'undefined'; }

  async function escolherVideo(w, h, fps, bitrate) {
    for (const [codec, mux] of VIDEO) {
      const cfg = { codec, width: w, height: h, bitrate, framerate: fps, latencyMode: 'quality' };
      if (mux === 'avc') cfg.avc = { format: 'avc' };
      for (const hw of ['prefer-hardware', 'no-preference']) {
        try { const r = await VideoEncoder.isConfigSupported({ ...cfg, hardwareAcceleration: hw }); if (r.supported) return { cfg: r.config, mux }; } catch (e) { /* tenta o próximo */ }
      }
    }
    return null;
  }
  async function escolherAudio() {
    if (typeof AudioEncoder === 'undefined') return null;
    for (const a of AUDIO) {
      const cfg = { codec: a.codec, sampleRate: a.sampleRate, numberOfChannels: 2, bitrate: 160000 };
      try { const r = await AudioEncoder.isConfigSupported(cfg); if (r.supported) return { cfg: r.config, mux: a.mux, sr: a.sampleRate }; } catch (e) { /* próximo */ }
    }
    return null;
  }

  /**
   * @param {{canvas:HTMLCanvasElement, quadros:number, fps:number, desenhar:(i:number)=>void, audio?:AudioBuffer,
   *          audioCfg?:object, progresso?:(k:number)=>void, cancelado?:()=>boolean}} o
   * @returns {Promise<Blob>}
   */
  async function exportar(o) {
    const { canvas, fps } = o, W = canvas.width, H = canvas.height;
    const v = await escolherVideo(W, H, fps, (W * H >= 2560 * 1440 * 0.9 ? 14_000_000 : W * H >= 1920 * 1080 * 0.9 ? 8_000_000 : 5_000_000) * (fps > 30 ? 1.6 : 1));
    if (!v) throw new Error('Este aparelho não consegue codificar vídeo (WebCodecs indisponível). Atualize o "Android System WebView" na Play Store.');
    const a = o.audio ? o.audioCfg : null;
    const alvo = new Mp4Muxer.ArrayBufferTarget();
    const muxer = new Mp4Muxer.Muxer({
      target: alvo, fastStart: 'in-memory', firstTimestampBehavior: 'offset',
      video: { codec: v.mux, width: W, height: H, frameRate: fps },
      ...(a ? { audio: { codec: a.mux, numberOfChannels: 2, sampleRate: a.sr } } : {}),
    });
    let erro = null;
    const ve = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { erro = e; } });
    ve.configure(v.cfg);
    const passo = 1e6 / fps;
    for (let i = 0; i < o.quadros; i++) {
      if (erro) throw erro;
      if (o.cancelado && o.cancelado()) { ve.close(); throw new Error('cancelado'); }
      const pr = o.desenhar(i); if (pr && pr.then) await pr;
      const f = new VideoFrame(canvas, { timestamp: Math.round(i * passo), duration: Math.round(passo) });
      ve.encode(f, { keyFrame: i % (fps * 2) === 0 });
      f.close();
      while (ve.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
      if (i % 6 === 0) { if (o.progresso) o.progresso(i / o.quadros); await new Promise(r => setTimeout(r, 0)); }
    }
    await ve.flush(); ve.close();
    if (erro) throw erro;
    if (a) {
      const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { erro = e; } });
      ae.configure(a.cfg);
      const L = o.audio.getChannelData(0), R = o.audio.numberOfChannels > 1 ? o.audio.getChannelData(1) : L;
      const total = Math.min(L.length, Math.round((o.quadros / fps) * a.sr)), bloco = 4096;
      for (let p = 0; p < total; p += bloco) {
        const n = Math.min(bloco, total - p), dados = new Float32Array(n * 2);
        dados.set(L.subarray(p, p + n), 0); dados.set(R.subarray(p, p + n), n);
        const ad = new AudioData({ format: 'f32-planar', sampleRate: a.sr, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((p / a.sr) * 1e6), data: dados });
        ae.encode(ad); ad.close();
        if (ae.encodeQueueSize > 20) await new Promise(r => setTimeout(r, 2));
      }
      await ae.flush(); ae.close();
      if (erro) throw erro;
    }
    muxer.finalize();
    return new Blob([alvo.buffer], { type: 'video/mp4' });
  }
  U.exportar = { exportar, escolherAudio, escolherVideo, suportado };
})(window.UMBRA = window.UMBRA || {});
