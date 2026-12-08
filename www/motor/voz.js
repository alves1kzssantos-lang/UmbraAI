/** UMBRA Motor — narração ElevenLabs numa tomada contínua, com o tempo exato de cada cena
 *  (porte de voz.narrar_cenas). Textos longos vão em blocos de ~2.500 letras com contexto vizinho. */
(function (U) {
  'use strict';
  const AJUSTES = { stability: 0.45, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true };
  const VOZ_PADRAO = 'pNInz6obpgDQGcFmaJgB';
  const b64ParaBuffer = b64 => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };

  async function pedir(chave, vozId, corpo, tentativa = 0) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vozId)}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': chave, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(corpo),
    });
    if ((r.status === 429 || r.status >= 500) && tentativa < 3) { await new Promise(ok => setTimeout(ok, 2000 * 2 ** tentativa)); return pedir(chave, vozId, corpo, tentativa + 1); }
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const msg = (j.detail && (j.detail.message || j.detail.status)) || '';
      throw new Error(r.status === 401 ? 'Chave da ElevenLabs inválida.' : /quota|credit/i.test(msg) ? 'Seus créditos da ElevenLabs acabaram.' : 'ElevenLabs respondeu ' + r.status + (msg ? ': ' + msg : ''));
    }
    return r.json();
  }

  /** @returns {Promise<{buffer: AudioBuffer, duracoes: number[]}>} */
  async function narrar(textos, { chave, vozId = VOZ_PADRAO, modelo = 'eleven_multilingual_v2', sr = 44100, progresso } = {}) {
    const blocos = []; let atual = [];
    textos.forEach((t, i) => {
      if (atual.length && atual.reduce((a, k) => a + textos[k].length, 0) + t.length > 2500) { blocos.push(atual); atual = []; }
      atual.push(i);
    });
    if (atual.length) blocos.push(atual);
    const dec = new OfflineAudioContext(1, 1, sr), partes = [], inicios = new Array(textos.length).fill(0);
    let desloc = 0;
    for (let b = 0; b < blocos.length; b++) {
      const idx = blocos[b], corpo = { text: idx.map(k => textos[k]).join(' '), model_id: modelo, voice_settings: AJUSTES };
      if (b > 0) corpo.previous_text = blocos[b - 1].map(k => textos[k]).join(' ').slice(-800);
      if (b < blocos.length - 1) corpo.next_text = blocos[b + 1].map(k => textos[k]).join(' ').slice(0, 800);
      const r = await pedir(chave, vozId, corpo);
      const buf = await dec.decodeAudioData(b64ParaBuffer(r.audio_base64));
      const ini = ((r.alignment || r.normalized_alignment || {}).character_start_times_seconds) || [];
      let pos = 0;
      for (const k of idx) { inicios[k] = desloc + (pos < ini.length ? ini[pos] : 0); pos += textos[k].length + 1; }
      partes.push({ buf, em: desloc });
      desloc += buf.duration + 0.25;
      if (progresso) progresso((b + 1) / blocos.length);
    }
    const total = desloc - 0.25;
    const saida = new AudioBuffer({ numberOfChannels: 1, length: Math.ceil(total * sr) + 1, sampleRate: sr });
    for (const p of partes) {
      const dados = p.buf.getChannelData(0), alvo = saida.getChannelData(0), o = Math.floor(p.em * sr);
      for (let i = 0; i < dados.length && o + i < alvo.length; i++) alvo[o + i] = dados[i];
    }
    inicios[0] = 0;
    const duracoes = textos.map((_, i) => +(((i + 1 < textos.length ? inicios[i + 1] : total) - inicios[i])).toFixed(3));
    duracoes[duracoes.length - 1] = +(duracoes[duracoes.length - 1] + 0.6).toFixed(3);
    return { buffer: saida, duracoes };
  }

  async function vozes(chave) {
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': chave } });
    if (!r.ok) throw new Error('ElevenLabs ' + r.status);
    return ((await r.json()).voices || []).map(v => ({ id: v.voice_id, nome: v.name, idioma: (v.labels || {}).accent || '' }));
  }
  U.voz = { narrar, vozes, VOZ_PADRAO };
})(window.UMBRA = window.UMBRA || {});
