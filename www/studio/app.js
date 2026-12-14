/* UMBRA Studio — casca: abas, configurações, tela de "gerando", toast e "Meus vídeos". */
(function (G) {
  'use strict';
  const US = G.US, $ = id => document.getElementById(id);
  US.modulos = US.modulos || {};
  const montados = {};
  const ABAS = ['virais', 'drone', 'editor', 'meus'];

  let tt = null;
  function toast(msg, erro) { const t = $('toast'); t.textContent = msg; t.classList.toggle('erro', !!erro); t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), erro ? 5200 : 3000); }

  function qualidade() { const q = US.config.ler().q || '1080-30'; const [r, f] = q.split('-').map(Number); return { fps: f, escala: r === 720 ? 720 / 1080 : 1 }; }
  /** tamanho final do vídeo para um formato, já com a qualidade escolhida */
  function tamanho(formato) { const [W, H] = US.FORMATOS[formato] || US.FORMATOS.vertical, e = qualidade().escala; return [Math.round(W * e / 2) * 2, Math.round(H * e / 2) * 2]; }

  let cancelar = false;
  /** mostra a tela de progresso enquanto fn roda. fn(progresso(etapa,pct), cancelado()) */
  async function gerar(titulo, fn) {
    cancelar = false; $('ger-t').textContent = titulo; $('ger-e').textContent = 'Preparando'; $('ger-b').style.width = '0%'; $('ger').hidden = false;
    const keep = G.Capacitor && G.Capacitor.Plugins && G.Capacitor.Plugins.KeepAwake; try { keep && keep.keepAwake(); } catch (e) { /* ok */ }
    try {
      return await fn((etapa, pct) => { if (etapa) $('ger-e').textContent = etapa; if (pct != null) $('ger-b').style.width = Math.round(US.clamp(pct) * 100) + '%'; }, () => cancelar);
    } catch (e) { if (e && e.message === 'cancelado') { toast('Cancelado'); return null; } console.error(e); toast(e && e.message ? e.message : 'Algo deu errado', true); return null; }
    finally { $('ger').hidden = true; try { keep && keep.allowSleep(); } catch (e) { /* ok */ } }
  }
  $('ger-x').onclick = () => { cancelar = true; $('ger-e').textContent = 'Cancelando'; };

  async function salvarVideo(blob, info) {
    const it = await US.galeria.salvar({ blob, ...info });
    toast('✓ Vídeo pronto em Meus vídeos');
    if (montados.meus) listarMeus();
    return it;
  }

  function ir(aba) {
    if (!ABAS.includes(aba)) aba = 'virais';
    ABAS.forEach(a => { $('t-' + a).hidden = a !== aba; });
    document.querySelectorAll('#tabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === aba));
    if (!montados[aba]) {
      montados[aba] = true;
      if (aba === 'meus') montarMeus();
      else if (US.modulos[aba]) { try { US.modulos[aba].montar($('t-' + aba)); } catch (e) { console.error(e); $('t-' + aba).innerHTML = '<div class="vazio">Não foi possível abrir esta parte: ' + String(e.message || e).replace(/[<&]/g, '') + '</div>'; } }
    }
    if (aba === 'meus') listarMeus();
    if (US.modulos[aba] && US.modulos[aba].aoAbrir) US.modulos[aba].aoAbrir();
    if (location.hash.slice(1) !== aba) history.replaceState(null, '', '#' + aba);
    G.scrollTo(0, 0);
  }
  document.querySelectorAll('#tabs [data-t]').forEach(b => { b.onclick = () => ir(b.dataset.t); });
  G.addEventListener('hashchange', () => ir(location.hash.slice(1)));

  function abrirNoEditor(id) { ir('editor'); if (US.modulos.editor && US.modulos.editor.importarDaGaleria) US.modulos.editor.importarDaGaleria(id); }

  /* ---------- Meus vídeos ---------- */
  function montarMeus() {
    $('t-meus').innerHTML = '<h1>Meus vídeos</h1><p class="sub">Tudo que você gerou fica guardado aqui no celular.</p><div class="meus" id="meus"></div>';
    $('meus').onclick = async e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const id = b.closest('[data-id]').dataset.id, a = b.dataset.a;
      if (a === 'ed') return abrirNoEditor(id);
      if (a === 'x') { await US.galeria.apagar(id); listarMeus(); return toast('Apagado'); }
      const it = await US.galeria.obter(id); if (!it) return;
      if (a === 'sv') toast(await US.baixar(it.blob, (it.nome || 'umbra').replace(/[^\w-]+/g, '-').slice(0, 40) + '.mp4'));
      if (a === 'ver') verVideo(it);
    };
  }
  async function listarMeus() {
    const el = $('meus'); if (!el) return;
    let lista = []; try { lista = await US.galeria.listar(); } catch (e) { /* sem IndexedDB */ }
    if (!lista.length) { el.innerHTML = '<div class="vazio" style="grid-column:1/-1">Nenhum vídeo ainda. Crie um em Virais ou Imóvel.</div>'; return; }
    el.innerHTML = lista.map(v => `<div class="meu${v.W > v.H ? ' h' : ''}" data-id="${v.id}"><img alt="" src="${v.thumb || ''}" data-a="ver"><div><b></b><small>${Math.round(v.dur || 0)}s · ${new Date(v.criado).toLocaleDateString('pt-BR')}</small></div><div class="linha"><button class="btn peq" data-a="sv" type="button">Salvar</button><button class="btn peq" data-a="ed" type="button">Editar</button><button class="btn peq" data-a="x" type="button" aria-label="Apagar">✕</button></div></div>`).join('');
    el.querySelectorAll('.meu').forEach((d, i) => { d.querySelector('b').textContent = lista[i].nome || 'Vídeo'; });
  }
  function verVideo(it) {
    const f = document.createElement('div'); f.className = 'folha'; f.innerHTML = '<div class="folha-in"><div class="folha-topo"><b></b><button class="ic" type="button" aria-label="Fechar">✕</button></div><video controls playsinline autoplay style="width:100%;max-height:70vh;border-radius:14px;background:#000"></video></div>';
    f.querySelector('b').textContent = it.nome || 'Vídeo'; const u = URL.createObjectURL(it.blob); f.querySelector('video').src = u;
    const fechar = () => { URL.revokeObjectURL(u); f.remove(); }; f.querySelector('button').onclick = fechar; f.onclick = e => { if (e.target === f) fechar(); };
    document.body.appendChild(f);
  }

  /* ---------- configurações ---------- */
  function pintarCfg() {
    const c = US.config.ler(), temChave = !!((() => { try { return JSON.parse(localStorage.getItem('umbra-cx')) || {}; } catch (e) { return {}; } })().el);
    document.querySelectorAll('#cfg-voz button').forEach(b => b.classList.toggle('on', b.dataset.v === (c.voz || 'auto')));
    document.querySelectorAll('#cfg-q button').forEach(b => b.classList.toggle('on', b.dataset.v === (c.q || '1080-30')));
    $('cfg-voz-nota').textContent = temChave ? 'Sua chave da ElevenLabs está ligada. Na automática, se os créditos acabarem, entra a voz grátis.' : 'Sem chave da ElevenLabs: a automática usa a voz grátis, que roda no próprio celular (baixa uma vez, cerca de 60 MB).';
    if (c.vozId) $('cfg-vozid').value = c.vozId;
  }
  $('bt-cfg').onclick = async () => {
    pintarCfg(); $('cfg').hidden = false;
    const chave = (() => { try { return (JSON.parse(localStorage.getItem('umbra-cx')) || {}).el; } catch (e) { return ''; } })();
    if (chave && $('cfg-vozid').options.length < 3) {
      try { const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': chave } }); const j = await r.json(); const sel = $('cfg-vozid'), atual = US.config.ler().vozId; sel.innerHTML = (j.voices || []).map(v => `<option value="${v.voice_id}">${String(v.name).replace(/[<&"]/g, '')}</option>`).join(''); if (atual) sel.value = atual; } catch (e) { /* fica a padrão */ }
    }
  };
  $('cfg').onclick = e => { if (e.target.id === 'cfg' || e.target.closest('[data-fechar]')) $('cfg').hidden = true; };
  $('cfg-voz').onclick = e => { const b = e.target.closest('button'); if (b) { US.config.salvar({ voz: b.dataset.v }); pintarCfg(); } };
  $('cfg-q').onclick = e => { const b = e.target.closest('button'); if (b) { US.config.salvar({ q: b.dataset.v }); pintarCfg(); } };
  $('cfg-vozid').onchange = e => US.config.salvar({ vozId: e.target.value });

  US.app = { toast, gerar, salvarVideo, qualidade, tamanho, ir, abrirNoEditor };
  US.fontes();
  ir(location.hash.slice(1) || 'virais');
})(window);
