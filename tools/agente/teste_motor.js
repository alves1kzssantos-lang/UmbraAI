/**
 * Teste real do motor offline: sobe um servidor local, abre www/_teste.html no Chromium (Playwright),
 * gera 1 vídeo por estrutura de roteiro e imprime o relatório de qualidade de cada um.
 *   node tools/agente/teste_motor.js            (rápido, 720p)
 *   node tools/agente/teste_motor.js --hd       (1080p 60 fps)
 */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const WWW = path.resolve(__dirname, '../../www'), HD = process.argv.includes('--hd'), D3 = process.argv.includes('--3d');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.json': 'application/json' };
const CASOS = process.argv.includes('--um') ? [['ese_moletom', 'neutro', 'E se a internet acabasse amanhã?']] : [
  ['ese_moletom', 'dinamico', 'E se a internet acabasse amanhã?'],
  ['niveis', 'neutro', 'Sua vida em cada nível de salário no Brasil'],
  ['milionario', 'sticker', 'Como ele saiu do zero e ficou milionário'],
  ['crimes', 'neutro', 'O dia em que o vizinho sumiu'],
  ['sobrevivencia', '3d', 'Sobrevivi 100 dias numa ilha deserta'],
];
(async () => {
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/_teste.html' ? path.join(__dirname, 'pagina_teste.html') : path.join(WWW, u); if ((!f.startsWith(WWW) && !f.endsWith('pagina_teste.html')) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const porta = srv.address().port, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(), erros = [];
  p.on('pageerror', e => erros.push(e.message));
  await p.goto(`http://localhost:${porta}/_teste.html`); await p.waitForTimeout(800);
  const saida = [];
  for (const [mid, molde, titulo] of CASOS) {
    const t0 = Date.now();
    const r = await p.evaluate(async ([mid, molde, titulo, hd, d3]) => {
      const M = UMBRA.modelos, MOD = M.PORID[mid], pre = UMBRA.extras.PRESETS[MOD.preset] || {}, MO = M.opcoes(mid);
      const roteiro = UMBRA.escritor.roteiro(titulo);
      const o = await UMBRA.gerarVideo({ roteiro, formato: 'shorts', estilo: d3 ? '3d' : pre.estilo, tema: pre.tema, cenario: MO.cenario, elenco: MO.elenco, legenda: pre.legenda || 'pro', vinheta: pre.vinheta, cta: true, particulas: true, semMusica: true, molde, qualidade: hd ? '1080-60' : '720' }, () => {});
      return { duracao: o.duracao, mb: +(o.blob.size / 1e6).toFixed(1), fps: o.fps, cenas: o.cenas, qualidade: o.qualidade };
    }, [mid, molde, titulo, HD, D3]);
    saida.push({ titulo, molde, render_s: Math.round((Date.now() - t0) / 1000), ...r });
    console.error(`✓ ${titulo} · ${r.duracao.toFixed(1)} s · ${r.qualidade && r.qualidade.resumo}`);
  }
  console.log(JSON.stringify({ erros, videos: saida }, null, 2));
  await b.close(); srv.close();
  process.exit(erros.length ? 1 : 0);
})();
