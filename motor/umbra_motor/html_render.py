"""Renderiza os 20 templates HTML (pasta templates_html) em MP4, quadro a quadro, com relógio virtual.
Cada quadro sai exato, sem depender da velocidade da máquina, e a narração offline entra sincronizada.

Uso:
  python -m umbra_motor.html_render 05 roteiro.txt -o video.mp4 [--formato vertical|horizontal] [--fps 30]
"""
import argparse
import glob
import json
import os
import re
import subprocess
import tempfile

from . import cerebro, voz as vozmod

PASTA = os.path.join(os.path.dirname(__file__), "..", "templates_html")

RELOGIO = r"""
(() => {
  let T = 0, id = 1; const raf = [], tm = new Map(), born = new WeakMap();
  const D0 = Date.now();
  performance.now = () => T; Date.now = () => D0 + T;
  window.requestAnimationFrame = cb => { const i = id++; raf.push([i, cb]); return i; };
  window.cancelAnimationFrame = i => { const k = raf.findIndex(x => x[0] === i); if (k >= 0) raf.splice(k, 1); };
  window.setTimeout = (fn, d, ...a) => { const i = id++; tm.set(i, { t: T + (+d || 0), fn, a }); return i; };
  window.clearTimeout = i => tm.delete(i);
  window.setInterval = (fn, d, ...a) => { const i = id++; const rep = () => { tm.set(i, { t: T + (+d || 16), fn: () => { rep(); fn(...a); }, a: [] }); }; rep(); return i; };
  window.clearInterval = i => tm.delete(i);
  window.__avancar = ms => {
    const alvo = T + ms;
    for (;;) {
      let p = null;
      for (const [i, v] of tm) if (v.t <= alvo && (!p || v.t < p[1].t)) p = [i, v];
      if (!p) break;
      T = Math.max(T, p[1].t); tm.delete(p[0]);
      try { p[1].fn(...p[1].a); } catch (e) { console.error(e); }
    }
    T = alvo;
    raf.splice(0).forEach(([i, cb]) => { try { cb(T); } catch (e) { console.error(e); } });
    document.getAnimations().forEach(an => {
      if (!born.has(an)) { born.set(an, T); an.pause(); }
      an.currentTime = T - born.get(an);
    });
    return !!window.__fim;
  };
})();
"""


def listar():
    out = []
    for f in sorted(glob.glob(os.path.join(PASTA, "[0-9][0-9]-*.html"))):
        nome = os.path.basename(f)
        out.append({"id": nome[:2], "arquivo": nome, "nome": nome[3:-5].replace("-", " "),
                    "previa": os.path.join(PASTA, "previas", nome[:-5] + ".png")})
    return out


def _arquivo(tid):
    for t in listar():
        if t["id"] == tid or t["arquivo"].startswith(tid):
            return t["arquivo"]
    raise SystemExit(f"Template {tid} não existe. Use: " + ", ".join(t["id"] for t in listar()))


def _linhas(roteiro):
    linhas = []
    for c in cerebro.planejar(roteiro):
        dest = [w.strip(".,!?").lower() for w in [c.get("destaque") or ""] if w]
        if c.get("numero"):
            dest.append(c["numero"]["modelo"].lower())
        linhas.append({"narracao": c["texto"], "destaque": dest})
    return linhas


def montar_html(tid, linhas, marca="", formato=None, legenda="auto"):
    arq = _arquivo(tid)
    with open(os.path.join(PASTA, arq), encoding="utf-8") as f:
        s = f.read()
    bloco = "var TEXTO = " + json.dumps(linhas, ensure_ascii=False).replace("<", "\\u003c") + ";"
    s = re.sub(r"var TEXTO = \[[\s\S]*?\];", lambda m: bloco, s, count=1)
    s = re.sub(r'var MARCA = "[^"]*";', lambda m: "var MARCA = " + json.dumps(marca) + ";", s, count=1)
    if formato:
        s = s.replace("var cfg = CENAS[", f"var __f = {json.dumps(formato)}; var cfg = CENAS[").replace(
            "cfg.marca = MARCA;", "cfg.marca = MARCA; cfg.formato = __f;")
    if legenda == "auto":
        legenda = "youtube" if formato == "horizontal" else None
    if legenda:
        extra = f"cfg.legenda = {json.dumps(legenda)};"
        if legenda == "youtube":
            extra += " cfg.palavrasPorVez = 6; cfg.legendaAltura = 6;"
        s = s.replace("cfg.marca = MARCA;", "cfg.marca = MARCA; " + extra)
    if not marca:
        s = s.replace("cfg.marca = MARCA;", "cfg.marca = MARCA; cfg.semMarca = true;")
    destino = os.path.join(PASTA, f"_render_{os.getpid()}_{arq}")
    with open(destino, "w", encoding="utf-8") as f:
        f.write(s)
    return destino


def formato_do_template(tid):
    arq = _arquivo(tid)
    js = open(os.path.join(PASTA, "motor", "cenas1.js"), encoding="utf-8").read() + \
        open(os.path.join(PASTA, "motor", "cenas2.js"), encoding="utf-8").read()
    m = re.search(r"CENAS\['%s'\] = \{[^}]*?formato: '(\w+)'" % arq[:2], js)
    return m.group(1) if m else "vertical"


def renderizar(tid, roteiro, saida, formato=None, fps=30, modelo_voz=None, marca="", aviso=print, efeitos=True,
               trilha_fundo="sombrio", musica=None, legenda="auto", audio_importado=None):
    linhas = _linhas(roteiro)
    tmp = tempfile.mkdtemp(prefix="umbra_html_")
    audios = []
    voz_unica = None
    if audio_importado:
        from . import narracao
        voz_unica, durs = narracao.preparar(audio_importado, [l["narracao"] for l in linhas], tmp)
        for l, d in zip(linhas, durs):
            l["dur"] = d
        modelo_voz = None
    elif vozmod.eleven_ativo():
        try:
            voz_unica, durs = vozmod.narrar_cenas([l["narracao"] for l in linhas], tmp)
            for l, d in zip(linhas, durs):
                l["dur"] = d
            modelo_voz = None
        except Exception as e:
            aviso(f"ElevenLabs falhou ({e}); usando a voz offline.")
    if modelo_voz:
        for i, l in enumerate(linhas):
            w = os.path.join(tmp, f"v{i:03d}.wav")
            l["dur"] = round(vozmod.narrar(l["narracao"], w, modelo_voz) + 0.35, 3)
            audios.append((w, l["dur"]))
    for l in linhas:
        l.setdefault("dur", round(max(3.2, len(l["narracao"].split()) * 0.36 + 0.6), 3))
    formato = formato or formato_do_template(tid)
    W, H = (1080, 1920) if formato == "vertical" else (1920, 1080)
    total = sum(l["dur"] for l in linhas)
    pagina = montar_html(tid, linhas, marca, formato, legenda)
    mudo = os.path.join(tmp, "v.mp4")
    aviso(f"Template {tid}: {len(linhas)} cenas, {total:.1f}s, {W}x{H}")
    from playwright.sync_api import sync_playwright
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", str(fps), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(fps), mudo],
                          stdin=subprocess.PIPE)
    try:
        with sync_playwright() as p:
            nav = p.chromium.launch(args=["--disable-gpu-vsync"])
            pg = nav.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
            pg.add_init_script(RELOGIO)
            pg.goto("file://" + os.path.abspath(pagina) + "#auto")
            pg.evaluate("document.fonts.ready")
            n = int(round(total * fps))
            for f in range(n):
                pg.evaluate(f"window.__avancar({1000 / fps})")
                ff.stdin.write(pg.screenshot(type="jpeg", quality=93))
                if f % (fps * 10) == 0:
                    aviso(f"  {f / fps:.0f}s de {total:.0f}s")
            nav.close()
    finally:
        ff.stdin.close()
        ff.wait()
        os.remove(pagina)
    voz_wav = voz_unica
    if audios:
        partes = []
        for j2, (w, d) in enumerate(audios):
            pp = os.path.join(tmp, f"p{j2:03d}.wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-af", f"apad=whole_dur={d:.3f}", "-ar", "22050", "-ac", "1", pp], check=True)
            partes.append(pp)
        lista = os.path.join(tmp, "l.txt")
        open(lista, "w").writelines(f"file '{x}'\n" for x in partes)
        voz_wav = os.path.join(tmp, "voz.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, voz_wav], check=True)
    from .render import _juntar_audio
    _juntar_audio(mudo, saida, voz_wav, linhas, total, musica, efeitos, trilha_fundo, html=True)
    return saida


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.html_render")
    ap.add_argument("template", nargs="?", help="número do template (01 a 20)")
    ap.add_argument("roteiro", nargs="?")
    ap.add_argument("-o", "--saida", default="video.mp4")
    ap.add_argument("--formato", choices=["vertical", "horizontal"])
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--marca", default="")
    ap.add_argument("--sem-voz", action="store_true")
    ap.add_argument("--listar", action="store_true")
    a = ap.parse_args(argv)
    if a.listar or not a.template:
        for t in listar():
            print(t["id"], t["nome"], "·", formato_do_template(t["id"]))
        return
    texto = open(a.roteiro, encoding="utf-8").read()
    modelo = None if a.sem_voz else vozmod.achar_modelo()
    if modelo and not vozmod.piper_disponivel():
        modelo = None
    print("Pronto:", renderizar(a.template, texto, a.saida, a.formato, a.fps, modelo, a.marca))


if __name__ == "__main__":
    main()
