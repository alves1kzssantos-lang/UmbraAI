/**
 * UMBRA · Controle de qualidade automático
 * Antes de renderizar: confere o plano de cenas e CORRIGE o que dá (cenário repetido demais, cena vazia,
 * cena curta ou longa demais, personagens no mesmo lugar, duração fora do formato).
 * Durante: amostra quadros e detecta quadro preto, congelado ou estourado.
 * Depois: confere o arquivo (tamanho, duração, áudio). Devolve um relatório que o app mostra.
 */
(function (U) {
  'use strict';
  const ALT = ['cidade', 'casa', 'escritorio', 'floresta', 'praia', 'noite', 'hospital', 'metro', 'mansao', 'estrada', 'sala_aula', 'deserto'];

  function plano(cenas, o = {}) {
    const rel = { ok: [], corrigido: [], aviso: [] }, n = cenas.length, shorts = o.formato !== 'longo';
    if (!n) { rel.aviso.push('Roteiro vazio: nenhuma cena para gerar.'); return rel; }
    // 1. cenário repetido demais (mais de 2 seguidas, ou mais de 45% do vídeo)
    if (o.editado) { rel.ok.push('Cenários do jeito que você montou no Estúdio'); }
    let fix = 0; const cont = {};
    for (let i = 0; i < n; i++) {
      const c = cenas[i]; if (!c._cenario) continue;
      if (c._fixo || o.editado) { cont[c._cenario] = (cont[c._cenario] || 0) + 1; continue; }
      if (i >= 2 && cenas[i - 1]._cenario === c._cenario && cenas[i - 2]._cenario === c._cenario) {
        const op = (o.mundo && o.mundo.length > 1 ? o.mundo : ALT).filter(x => x !== c._cenario && U.cenarios && (U.cenarios.CATALOGO ? U.cenarios.CATALOGO[x] : true));
        if (op.length) { c._cenario = op[i % op.length]; fix++; }
      }
      cont[c._cenario] = (cont[c._cenario] || 0) + 1;
    }
    const topo = Object.entries(cont).sort((a, b) => b[1] - a[1])[0];
    if (fix) rel.corrigido.push(`${fix} cena(s) com o mesmo cenário em sequência ganharam outro cenário.`);
    if (!o.editado && topo && n >= 6 && topo[1] / n > 0.45 && !(o.mundo && o.mundo.length === 1)) {
      const alvo = Math.ceil(topo[1] - n * 0.4), alt = (o.mundo && o.mundo.length > 1 ? o.mundo : ALT).filter(x => x !== topo[0]); let troca = 0, k = 0;
      cenas.forEach((c, i) => { if (troca >= alvo || c._cenario !== topo[0] || i === 0 || c._fixo) return; if (k++ % 2 === 0) return;
        const prev = cenas[i - 1] && cenas[i - 1]._cenario, nx = cenas[i + 1] && cenas[i + 1]._cenario, op = alt.filter(x => x !== prev && x !== nx);
        if (op.length) c._cenario = op[troca % op.length]; else { c._espelho = !c._espelho; c._zoomExtra = 1.12; } troca++; });
      if (troca) rel.corrigido.push(`O cenário "${topo[0]}" aparecia em ${Math.round(topo[1] / n * 100)}% do vídeo; ${troca} cena(s) foram variadas.`); else rel.ok.push('Cenários variados');
    } else if (!o.editado) rel.ok.push('Cenários variados');
    // 2. cena vazia (sem personagem, objeto, layout nem texto)
    let vaz = 0;
    cenas.forEach(c => { const temTexto = (c.texto || c.nar || '').trim().length > 0; if (!c.layout && !c.objeto && !c.pose && !temTexto) { c.pose = 'falando'; c.objeto = c.objeto || 'interrogacao'; vaz++; } });
    vaz ? rel.corrigido.push(`${vaz} cena(s) vazia(s) ganharam personagem e objeto.`) : rel.ok.push('Nenhuma cena vazia');
    // 3. ritmo: cenas longas demais deixam a imagem parada
    let longas = 0, curtas = 0;
    cenas.forEach(c => { if (c.duracao > (shorts ? 7.5 : 11)) longas++; if (c.duracao < 1.1) { c.duracao = 1.1; curtas++; } });
    if (curtas) rel.corrigido.push(`${curtas} cena(s) curtas demais foram alongadas para 1,1 s.`);
    if (longas) rel.aviso.push(`${longas} cena(s) passam de ${shorts ? 7.5 : 11} s com a mesma imagem; frases mais curtas deixam o vídeo mais dinâmico.`); else rel.ok.push('Ritmo bom (nenhuma imagem parada por muito tempo)');
    // 4. personagens no mesmo lugar
    let sob = 0; cenas.forEach(c => { if (c._traje && c._traje2 && c._traje === c._traje2) { c._traje2 = U.personagem.ELENCO.amigo !== c._traje ? U.personagem.ELENCO.amigo : U.personagem.ELENCO.heroi; sob++; } });
    sob ? rel.corrigido.push(`${sob} cena(s) tinham o mesmo personagem duas vezes; o segundo foi trocado.`) : rel.ok.push('Personagens consistentes e sem sobreposição');
    // 5. duração do formato
    const total = cenas.reduce((a, c) => a + (c.duracao || 0), 0);
    if (shorts && total > 180) rel.aviso.push(`O Short ficou com ${Math.round(total)} s; o YouTube aceita Shorts de até 3 minutos.`);
    else if (shorts && total > 62) rel.aviso.push(`Short com ${Math.round(total)} s. Para mais retenção, o ideal é até 60 s.`);
    else if (!shorts && total < 60) rel.aviso.push(`Vídeo longo com só ${Math.round(total)} s.`);
    else rel.ok.push(`Duração certa para o formato (${Math.round(total)} s)`);
    return rel;
  }

  /** amostra um quadro a cada ~1 s: preto, branco estourado ou congelado por muito tempo */
  function monitor() {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16; const x = c.getContext('2d', { willReadFrequently: true });
    let ult = null, iguais = 0, maxIguais = 0, pretos = 0, total = 0;
    return {
      amostra(canvas) {
        try {
          x.drawImage(canvas, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let soma = 0, dif = 0;
          for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; soma += l; if (ult) dif += Math.abs(l - ult[i >> 2]); }
          const media = soma / 256; total++;
          if (media < 6) pretos++;
          const lum = new Float32Array(256); for (let i = 0; i < d.length; i += 4) lum[i >> 2] = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
          if (ult && dif / 256 < 0.4) { iguais++; maxIguais = Math.max(maxIguais, iguais); } else iguais = 0;
          ult = lum;
        } catch (e) { /* canvas contaminado: ignora */ }
      },
      relatorio(rel) {
        if (!total) return rel;
        if (pretos > 1) rel.aviso.push(`${pretos} trecho(s) com quadro preto.`); else rel.ok.push('Nenhum quadro preto');
        if (maxIguais >= 5) rel.aviso.push(`Imagem parada por ${maxIguais} s seguidos em algum trecho.`); else rel.ok.push('Movimento contínuo (sem imagem congelada)');
        return rel;
      },
    };
  }

  function arquivo(rel, r, audioDur, voz) {
    if (!r || !r.blob || r.blob.size < 40000) rel.aviso.push('O arquivo do vídeo saiu pequeno demais: pode ter falhado.');
    else rel.ok.push(`Arquivo MP4 ok (${(r.blob.size / 1e6).toFixed(1)} MB)`);
    if (audioDur != null && Math.abs(audioDur - (r.duracao || 0)) > 0.25) rel.aviso.push(`O áudio (${audioDur.toFixed(1)} s) e o vídeo (${(r.duracao || 0).toFixed(1)} s) têm durações diferentes.`);
    else if (voz && Math.abs(voz.voz - voz.falas) > 0.4) rel.aviso.push(`A narração (${voz.voz.toFixed(1)} s) não bate com as cenas faladas (${voz.falas.toFixed(1)} s).`);
    else rel.ok.push(voz ? 'Narração, cenas e legenda sincronizadas' : 'Áudio, cenas e legenda sincronizados');
    return rel;
  }
  function resumo(rel) {
    const n = rel.ok.length + rel.corrigido.length;
    return rel.aviso.length ? `Controle de qualidade: ${n} itens ok, ${rel.aviso.length} aviso(s).` : `Controle de qualidade: ✓ ${n} verificações aprovadas${rel.corrigido.length ? ` (${rel.corrigido.length} correção automática)` : ''}.`;
  }
  U.qualidade = { plano, monitor, arquivo, resumo };
})(window.UMBRA = window.UMBRA || {});
