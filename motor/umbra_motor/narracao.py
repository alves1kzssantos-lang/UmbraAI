"""Narração feita por você (ElevenLabs, CapCut, gravador do celular...) entrando na ferramenta.

1) prompt_narracao(roteiro) gera o texto pronto para colar no gerador de voz: uma fala por linha, com
   a pausa marcada entre elas e o jeito de falar (ritmo, emoção, ênfase).
2) preparar(audio, textos) recebe o MP4/MP3/WAV/M4A dessa narração, tira o silêncio do começo e do fim,
   encurta pausas longas entre as falas e descobre onde cada fala começa, usando as pausas do áudio.
   Devolve (wav_limpo, duracoes_por_cena): o vídeo é montado com cada cena do tamanho exato da fala dela.

  python -m umbra_motor.narracao prompt roteiro.txt
  python -m umbra_motor.narracao montar narracao.mp4 roteiro.txt -o video.mp4 [--template 05] [--formato vertical]
"""
import argparse
import os
import re
import subprocess
import tempfile

ESTILOS = {
    "pt": ("Narrador de canal de animação no YouTube: voz masculina grave, firme e envolvente, ritmo médio-rápido, "
           "tom de quem conta um segredo. Suba a energia nos números e nas viradas, faça suspense antes das revelações. "
           "Sem sotaque carregado, sem música, sem efeitos. Leia cada linha numerada como uma frase separada e faça uma "
           "PAUSA DE 1 SEGUNDO entre as linhas (não leia os números nem a palavra pausa)."),
    "en": ("YouTube animation channel narrator: deep, confident, engaging male voice, medium-fast pace, like telling a secret. "
           "Lift the energy on numbers and twists, build suspense before reveals. No music, no effects. Read each numbered "
           "line as its own sentence and leave a 1-SECOND PAUSE between lines (do not read the numbers or the word pause)."),
    "es": ("Narrador de canal de animación en YouTube: voz masculina grave, firme y atrapante, ritmo medio-rápido, como quien "
           "cuenta un secreto. Sube la energía en los números y giros, crea suspenso antes de las revelaciones. Sin música ni "
           "efectos. Lee cada línea numerada como una frase aparte y deja una PAUSA DE 1 SEGUNDO entre líneas."),
}
VOZES_SUGERIDAS = {"pt": "ElevenLabs: Adam ou Antoni, modelo Multilingual v2 (estabilidade 45%, similaridade 80%, estilo 25%)",
                   "en": "ElevenLabs: Adam or Brian, Multilingual v2 (stability 45%, similarity 80%, style 25%)",
                   "es": "ElevenLabs: Adam o Antoni, modelo Multilingual v2 (estabilidad 45%, similitud 80%, estilo 25%)"}


def falas(roteiro):
    """As mesmas falas (cenas) que o motor vai animar, na mesma ordem."""
    from . import cerebro
    return [c["texto"] for c in cerebro.planejar(roteiro)]


def prompt_narracao(roteiro, idioma="pt"):
    linhas = falas(roteiro) if isinstance(roteiro, str) else list(roteiro)
    corpo = "\n".join(f"{i + 1}. {t}" for i, t in enumerate(linhas))
    so_texto = "\n\n".join(linhas)  # versão para colar direto (a linha em branco vira pausa no ElevenLabs)
    return {"instrucoes": ESTILOS.get(idioma, ESTILOS["pt"]), "voz": VOZES_SUGERIDAS.get(idioma, VOZES_SUGERIDAS["pt"]),
            "falas": linhas, "texto_numerado": corpo, "texto_para_colar": so_texto,
            "completo": f"{ESTILOS.get(idioma, ESTILOS['pt'])}\n\nVoz sugerida: {VOZES_SUGERIDAS.get(idioma)}\n\n{corpo}"}


def _ff(*a):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)


def _silencios(wav, limiar_db=-35, minimo=0.28):
    r = subprocess.run(["ffmpeg", "-i", wav, "-af", f"silencedetect=n={limiar_db}dB:d={minimo}", "-f", "null", "-"],
                       capture_output=True, text=True)
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    return list(zip(ini, fim + [None] * (len(ini) - len(fim))))


def _duracao(arq):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def _escolher_cortes(silencios, alvos):
    """Escolhe, em ordem, um silêncio para cada fronteira entre falas: perto da posição esperada pelo
    tamanho do texto e, de preferência, uma pausa longa (programação dinâmica)."""
    n, m = len(alvos), len(silencios)
    if m < n:
        return None
    meio = [(a + b) / 2 for a, b in silencios]
    larg = [b - a for a, b in silencios]
    INF = float("inf")
    custo = [[INF] * m for _ in range(n)]
    de = [[-1] * m for _ in range(n)]
    for j in range(m):
        custo[0][j] = abs(meio[j] - alvos[0]) - 1.2 * larg[j]
    for i in range(1, n):
        melhor, arg = INF, -1
        for j in range(i, m):
            if custo[i - 1][j - 1] < melhor:
                melhor, arg = custo[i - 1][j - 1], j - 1
            custo[i][j] = melhor + abs(meio[j] - alvos[i]) - 1.2 * larg[j]
            de[i][j] = arg
    j = min(range(m), key=lambda k: custo[n - 1][k])
    out = []
    for i in range(n - 1, -1, -1):
        out.append(j)
        j = de[i][j]
    return [silencios[k] for k in reversed(out)]


def _norm(p):
    import unicodedata
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", p.lower()).encode("ascii", "ignore").decode())


def audio_16k(arq):
    """Decodifica qualquer áudio com o ffmpeg para float32 mono 16 kHz (o que o Whisper espera), sem depender do PyAV."""
    import numpy as np
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", arq, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32)


def _cortes_whisper(wav, textos, modelo=None):
    """faster-whisper (MIT, CPU): acha o tempo de cada palavra e corta exatamente entre uma fala e a próxima.
    Devolve [(fim_da_fala, inicio_da_proxima), ...] ou [] se não estiver instalado / não conseguir alinhar."""
    try:
        from faster_whisper import WhisperModel
    except Exception:
        return []
    try:
        m = WhisperModel(modelo or os.environ.get("UMBRA_WHISPER", "small"), device="cpu", compute_type="int8")
        segs, _ = m.transcribe(audio_16k(wav), language="pt", word_timestamps=True, vad_filter=True)
        pal = [(_norm(w.word), w.start, w.end) for s in segs for w in (s.words or []) if _norm(w.word)]
    except Exception as e:
        print("Whisper falhou, usando pausas:", e)
        return []
    if len(pal) < 3:
        return []
    # alinha por contagem de palavras com correção pelo texto (tolerante a palavras trocadas)
    alvo = [[_norm(w) for w in t.split() if _norm(w)] for t in textos]
    total_txt, total_aud = sum(len(a) for a in alvo), len(pal)
    cortes, acum = [], 0
    for a in alvo[:-1]:
        acum += len(a)
        k = min(total_aud - 1, max(1, round(acum * total_aud / max(1, total_txt))))
        ult = a[-1] if a else ""
        janela = range(max(1, k - 4), min(total_aud - 1, k + 5))
        k = min(janela, key=lambda j: (0 if pal[j - 1][0] == ult else 1, abs(j - k))) if janela else k
        cortes.append((pal[k - 1][2], pal[k][1]))
    return cortes


def preparar(audio, textos, pasta=None, pausa=0.35):
    """Importa a narração e devolve (wav, duracoes) com uma duração por fala, somando o áudio inteiro."""
    pasta = os.path.abspath(pasta or tempfile.mkdtemp(prefix="umbra_narr_"))  # absoluto: a lista do concat do ffmpeg resolve caminhos a partir da pasta dela
    bruto = os.path.join(pasta, "narr_bruta.wav")
    _ff("-i", audio, "-vn", "-ac", "1", "-ar", "44100", "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11", bruto)
    total = _duracao(bruto)
    sil = [(a, b if b is not None else total) for a, b in _silencios(bruto)]
    comeco = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    fim = sil[-1][0] if sil and sil[-1][1] >= total - 0.05 else total
    internos = [(a, b) for a, b in sil if a > comeco + 0.05 and b < fim - 0.05]
    fala = fim - comeco
    letras = [max(1, len(t)) for t in textos]
    soma, acum, alvos = sum(letras), 0, []
    for L in letras[:-1]:
        acum += L
        alvos.append(comeco + fala * acum / soma)
    cortes = _cortes_whisper(bruto, textos) if len(textos) > 1 else []  # tempo exato de cada palavra
    if not cortes:
        cortes = _escolher_cortes(internos, alvos) if alvos else []
    if cortes is None:  # narração sem pausas suficientes: divide pelo tamanho do texto
        cortes = [(t, t) for t in alvos]
    # cada fala: do fim da pausa anterior até o começo da próxima, com respiro curto dos dois lados
    trechos, a = [], max(0.0, comeco - 0.08)
    for s0, s1 in cortes:
        trechos.append((a, s0 + min(0.18, (s1 - s0) / 2)))
        a = max(s0, s1 - 0.1)
    trechos.append((a, min(total, fim + 0.25)))
    partes, duracoes = [], []
    for i, (x0, x1) in enumerate(trechos):
        p = os.path.join(pasta, f"fala{i:03d}.wav")
        extra = pausa if i < len(trechos) - 1 else 0.6
        _ff("-i", bruto, "-af", f"atrim={x0:.3f}:{x1:.3f},asetpts=PTS-STARTPTS,apad=pad_dur={extra:.3f}", p)
        partes.append(p)
        duracoes.append(round(_duracao(p), 3))
    lista = os.path.join(pasta, "falas.txt")
    with open(lista, "w") as f:
        f.writelines(f"file '{p}'\n" for p in partes)
    limpo = os.path.join(pasta, "narracao.wav")
    _ff("-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", limpo)
    return limpo, duracoes


def montar(audio, roteiro, saida, template=None, formato=None, aviso=print, capa=None, **kw):
    """Vídeo completo a partir da sua narração: cenas cortadas no tempo de cada fala, legenda, efeitos e trilha.
    Também gera as capas tiradas do mesmo modelo (3 opções + vertical), se `capa` (texto da capa) vier."""
    from . import thumb
    base = os.path.splitext(saida)[0] + "-capa"
    if template:
        from . import html_render
        r = html_render.renderizar(template, roteiro, saida, formato, audio_importado=audio, aviso=aviso, **kw)
        if capa:
            thumb.gerar(template, roteiro, capa, base, aviso=aviso)
        return r
    from . import cerebro, render
    cenas = cerebro.planejar(roteiro)
    r = render.renderizar(cenas, saida, formato or "longo", audio_importado=audio, aviso=aviso, **kw)
    if capa:
        thumb.gerar_de_cenas(cerebro.planejar(roteiro), capa, base, aviso=aviso)
    return r


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.narracao")
    ap.add_argument("acao", choices=["prompt", "montar"])
    ap.add_argument("arquivos", nargs="+", help="prompt: roteiro.txt | montar: narracao.mp4 roteiro.txt")
    ap.add_argument("-o", "--saida", default="video.mp4")
    ap.add_argument("--template", help="template HTML (01 a 20); sem ele usa o motor de personagens")
    ap.add_argument("--formato", help="vertical/horizontal (templates) ou shorts/longo (personagens)")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--capa", help="texto da capa (gera 3 capas do mesmo modelo do vídeo)")
    a = ap.parse_args(argv)
    if a.acao == "prompt":
        print(prompt_narracao(open(a.arquivos[0], encoding="utf-8").read(), a.idioma)["completo"])
        return
    audio, rot = a.arquivos[:2]
    print("Pronto:", montar(audio, open(rot, encoding="utf-8").read(), a.saida, a.template, a.formato, capa=a.capa))


if __name__ == "__main__":
    main()
