"""Efeitos sonoros sintetizados na hora (sem arquivos e sem direitos autorais):
whoosh nas transições, pop quando um objeto entra, impacto no gancho e nos números, ding nos destaques,
riser antes da revelação e uma trilha ambiente discreta. Tudo mixado num único .wav."""
import math
import wave

import numpy as np

SR = 44100


def _env(n, ataque=0.005, queda=0.2):
    t = np.arange(n) / SR
    a = np.clip(t / max(ataque, 1e-4), 0, 1)
    return a * np.exp(-t / max(queda, 1e-4))


def _ruido(n, semente=0):
    return np.random.default_rng(semente).uniform(-1, 1, n)


def _filtro_passa_baixa(x, alfa):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alfa * (v - acc)
        y[i] = acc
    return y


def whoosh(dur=0.45):
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    r = _ruido(n, 1)
    # varredura: filtro abre e fecha, volume em sino
    y = np.zeros(n)
    acc = 0.0
    for i in range(n):
        alfa = 0.02 + 0.35 * math.sin(math.pi * t[i]) ** 2
        acc += alfa * (r[i] - acc)
        y[i] = acc
    return y * np.sin(np.pi * t) ** 1.5 * 0.9


def pop(freq=900):
    n = int(SR * 0.12)
    t = np.arange(n) / SR
    f = freq * np.exp(-t * 18) + 180
    fase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(fase) * _env(n, 0.002, 0.035) * 0.8


def ding(freq=1320):
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2.01 * t) + 0.2 * np.sin(2 * np.pi * freq * 3.02 * t)
    return y * _env(n, 0.003, 0.28) * 0.35


def impacto():
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    f = 120 * np.exp(-t * 6) + 38
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(n, 0.002, 0.42)
    estalo = _filtro_passa_baixa(_ruido(n, 2), 0.25) * _env(n, 0.001, 0.05)
    return (corpo * 1.0 + estalo * 0.6) * 0.9


def riser(dur=1.2):
    n = int(SR * dur)
    t = np.linspace(0, 1, n)
    f = 200 + 1400 * t ** 2
    tom = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    ar = _filtro_passa_baixa(_ruido(n, 3), 0.15) * 0.5
    return (tom + ar) * t ** 2 * 0.7


def tique():
    n = int(SR * 0.03)
    return _ruido(n, 4) * _env(n, 0.0005, 0.006) * 0.35


def ambiente(dur, tom="sombrio"):
    """Trilha de fundo bem baixa (acordes longos), para o vídeo não ficar mudo entre as falas."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    base = {"sombrio": [55.0, 65.4, 82.4], "aventura": [65.4, 82.4, 98.0], "leve": [87.3, 110.0, 130.8]}.get(tom, [55.0, 65.4, 82.4])
    y = np.zeros(n)
    for i, f in enumerate(base):
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * (0.05 + i * 0.02) * t + i)
        y += np.sin(2 * np.pi * f * t) * lfo + 0.3 * np.sin(2 * np.pi * f * 2 * t) * lfo
    fade = np.minimum(1, np.minimum(t / 2.5, (dur - t) / 2.5))
    return y / len(base) * 0.08 * np.clip(fade, 0, 1)


SONS = {"whoosh": whoosh, "pop": pop, "ding": ding, "impacto": impacto, "riser": riser, "tique": tique}


def mixar(eventos, duracao, saida_wav, trilha="sombrio", volume=1.0):
    """eventos: lista de (segundo, nome_do_som, ganho). Grava um .wav estéreo 44,1 kHz."""
    n = int(SR * (duracao + 1.5))
    mix = np.zeros(n)
    cache = {}
    for t0, nome, ganho in eventos:
        if nome not in SONS:
            continue
        s = cache.setdefault(nome, SONS[nome]())
        i = int(max(0, t0) * SR)
        j = min(n, i + len(s))
        if i < n:
            mix[i:j] += s[: j - i] * ganho
    if trilha:
        amb = ambiente(duracao, trilha)
        mix[: len(amb)] += amb
    pico = np.max(np.abs(mix)) or 1
    mix = np.tanh(mix / max(pico, 1) * 1.2) * 0.85 * volume
    est = np.stack([mix, mix], axis=1)
    dados = (np.clip(est, -1, 1) * 32767).astype("<i2").tobytes()
    with wave.open(saida_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(dados)
    return saida_wav


def eventos_de_cenas(cenas):
    """Planeja os efeitos a partir das cenas do motor Cairo (render.py)."""
    ev, t = [], 0.0
    for i, c in enumerate(cenas):
        if i == 0:
            ev += [(0.0, "impacto", 0.9)]
        else:
            ev += [(t - 0.05, "whoosh", 0.55)]
        if c.get("objeto"):
            ev += [(t + 0.3, "pop", 0.6)]
        if c.get("destaque"):
            ev += [(t + 0.6, "ding", 0.35)]
        if c.get("numero"):
            ev += [(t + 0.2, "riser", 0.4), (t + 1.45, "impacto", 0.7)]
        if c.get("layout") == "titulo":
            ev += [(t + 0.25 + k * 0.06, "tique", 0.5) for k in range(10)]
        t += c["duracao"]
    return ev, t


def eventos_de_linhas(linhas):
    """Planeja os efeitos para os modelos HTML (html_render.py): uma linha por cena."""
    ev, t = [], 0.0
    for i, l in enumerate(linhas):
        if i == 0:
            ev += [(0.0, "impacto", 0.9)]
        else:
            ev += [(t - 0.05, "whoosh", 0.5)]
        ev += [(t + 0.35, "pop", 0.45)]
        if l.get("destaque"):
            ev += [(t + 0.9, "ding", 0.3)]
        t += l["dur"]
    if len(linhas) > 2:
        ev += [(max(0.0, t - linhas[-1]["dur"] - 1.2), "riser", 0.35)]
    return ev, t
