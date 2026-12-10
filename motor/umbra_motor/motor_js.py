"""Renderiza um vídeo com o MESMO motor do app (www/motor, ECLIPSE X1) no Chromium sem tela, com a voz Kokoro.

Serve para a fábrica do GitHub postar sozinha os formatos que só o motor JS tem (Histórias bíblicas,
Palavra do dia, Backrooms 3D). A narração é gerada aqui em Python (Kokoro) e entregue à página;
o motor sincroniza cada cena com a duração real da fala.

Uso:
  python -m umbra_motor.motor_js palavra --n 3 -o palavra.mp4
  python -m umbra_motor.motor_js biblia --n 0 -o davi.mp4
"""
import argparse
import base64
import functools
import http.server
import json
import os
import shutil
import subprocess
import tempfile
import threading

from . import voz

WWW = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "www"))
PAGINA = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "tools", "agente", "pagina_teste.html"))
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]


class _Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def translate_path(self, path):
        if path.split("?")[0] == "/_teste.html":
            return PAGINA
        return super().translate_path(path)


def _servir():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Servidor, directory=WWW))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def _narrador(modelo, pasta):
    def narrar(textos):
        saida = []
        for i, t in enumerate(textos):
            arq = os.path.join(pasta, f"fala-{i:03d}.wav")
            voz.narrar(t, arq, modelo)
            with open(arq, "rb") as f:
                saida.append(base64.b64encode(f.read()).decode())
        return saida
    return narrar


JS = r"""async ([fonte, n, tema, d3, hd, leg]) => {
  const B = UMBRA.biblia, M = UMBRA.modelos;
  let roteiro, elenco, cenario, preset, meta, cartao = null;
  if (fonte === 'palavra') { const p = (tema && B.palavraDe(tema)) || B.palavraDoDia(n); roteiro = B.roteiroPalavra(p); elenco = ['sabio_b', 'maria']; cenario = ['cidade_antiga', 'floresta', 'praia']; preset = 'biblia'; cartao = { rotulo: 'Palavra do dia', grande: p.palavra, pequeno: p.ref };
    meta = { titulo: `Palavra do dia: ${p.palavra} 🙏 (${p.ref}) #shorts`, descricao: `${p.texto}\n\n${p.reflexao}\n\n📖 ${p.ref}\n${B.FIM_PALAVRA}`, tags: ['palavra do dia', 'bíblia', 'jesus', 'versículo', 'fé', p.palavra.toLowerCase(), 'shorts'] }; }
  else if (fonte === 'biblia') { const h = (tema && B.achar(tema)) || B.doDia(n); roteiro = B.roteiro(h); elenco = h.elenco; cenario = h.cenarios; preset = 'biblia'; cartao = { rotulo: 'História bíblica', grande: h.thumb, pequeno: h.ref };
    meta = { titulo: `${h.titulo} #shorts`, descricao: `${h.titulo}.\n\n📖 ${h.ref}\nHistória contada com palavras próprias, fiel ao texto bíblico.\n\nSe você ama Jesus, curte e comenta amém.`, tags: ['histórias bíblicas', 'bíblia', 'jesus', 'deus', 'fé', 'animação', 'shorts'] }; }
  else { const t = tema || M.PORID.backrooms.exemplos[n % M.PORID.backrooms.exemplos.length]; roteiro = UMBRA.escritor.roteiro(t, { semente: n }); elenco = ['heroi', 'sombra']; cenario = ['backrooms']; preset = 'backrooms'; d3 = true;
    meta = { titulo: `${t} #shorts #backrooms`, descricao: `${t}. Nível 0 dos Backrooms em 3D.`, tags: ['backrooms', 'terror', 'liminal', 'nível 0', 'shorts'] }; }
  const pre = UMBRA.extras.PRESETS[preset] || {};
  const o = await UMBRA.gerarVideo({ roteiro, formato: 'shorts', estilo: d3 ? '3d' : 'cartoon', tema: pre.tema, cenario, elenco, legenda: leg || (fonte === 'backrooms' ? 'glitch' : 'pro'), vinheta: pre.vinheta, grao: pre.grao, cta: false, cartao,
    qualidade: hd ? '1080-60' : '1080-30', vozExterna: textos => window.__narrar(textos) });
  const buf = new Uint8Array(await o.blob.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { b64: btoa(s), duracao: o.duracao, qualidade: o.qualidade && o.qualidade.resumo, meta };
}"""


def renderizar(fonte, n, saida, tema="", d3=False, hd=False, modelo=None, aviso=print, legenda=""):
    """Gera o MP4 (H.264 + AAC) e devolve o meta {titulo, descricao, tags, duracao}."""
    from playwright.sync_api import sync_playwright
    modelo = modelo or voz.achar_modelo()
    if not modelo:
        raise RuntimeError("Nenhuma voz disponível (instale kokoro ou baixe uma voz Piper).")
    tmp = tempfile.mkdtemp(prefix="umbra_js_")
    srv = _servir()
    try:
        with sync_playwright() as pw:
            nav = pw.chromium.launch(args=ARGS)
            pg = nav.new_page()
            erros = []
            pg.on("pageerror", lambda e: erros.append(str(e)))
            pg.expose_function("__narrar", _narrador(modelo, tmp))
            pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/_teste.html")
            pg.wait_for_function("() => !!(window.UMBRA && UMBRA.biblia && UMBRA.gerarVideo && UMBRA.extras)", timeout=30000)
            aviso(f"Renderizando {fonte} #{n} com o motor do app…")
            r = pg.evaluate(JS, [fonte, n, tema, d3, hd, legenda])
            nav.close()
        bruto = os.path.join(tmp, "bruto.mp4")
        with open(bruto, "wb") as f:
            f.write(base64.b64decode(r["b64"]))
        # o Chromium livre grava o áudio em Opus: converte para AAC (padrão do YouTube/Instagram/TikTok)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", bruto, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-movflags", "+faststart", saida], check=True)
        meta = dict(r["meta"], duracao=r["duracao"], qualidade=r["qualidade"], erros=erros[:5])
        with open(os.path.splitext(saida)[0] + ".json", "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)
        aviso(f"✓ {saida} · {r['duracao']:.1f} s · {r['qualidade']}")
        return meta
    finally:
        srv.shutdown()
        shutil.rmtree(tmp, ignore_errors=True)


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.motor_js")
    ap.add_argument("fonte", choices=["palavra", "biblia", "backrooms"])
    ap.add_argument("--n", type=int, default=0, help="número do dia (escolhe a palavra/história)")
    ap.add_argument("--tema", default="")
    ap.add_argument("--3d", dest="d3", action="store_true")
    ap.add_argument("--legenda", default="", help="pro, impacto, tiktok, dourada, maquina, glitch, bolha, cinema, duas_cores…")
    ap.add_argument("-o", "--saida", default="video.mp4")
    a = ap.parse_args(argv)
    renderizar(a.fonte, a.n, a.saida, a.tema, a.d3, legenda=a.legenda)


if __name__ == "__main__":
    main()
