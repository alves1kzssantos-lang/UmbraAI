"""Compositor de trilhas do UMBRA: gera músicas originais (livres de direitos) para os vídeos.

Cada trilha tem estrutura de música de verdade (intro, parte A, parte B com melodia, pausa, volta e final),
bateria, baixo com "sidechain", pad, arpejo, melodia com motivo que se repete e reverb estéreo.

  python tools/compor_trilhas.py            # gera todas em www/trilhas/*.m4a
  python tools/compor_trilhas.py epico      # só uma
"""
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter

SR = 44100
SAIDA = os.path.join(os.path.dirname(__file__), "..", "www", "trilhas")

ESCALAS = {"menor": [0, 2, 3, 5, 7, 8, 10], "maior": [0, 2, 4, 5, 7, 9, 11], "dorico": [0, 2, 3, 5, 7, 9, 10],
           "frigio": [0, 1, 3, 5, 7, 8, 10], "harmonica": [0, 2, 3, 5, 7, 8, 11]}

# nome: (bpm, tônica MIDI, escala, progressão em graus, bateria, brilho do pad 0-1, melodia, título, clima)
TRILHAS = {
    "suspense": (84, 45, "menor", [0, 5, 2, 6], "pulso", 0.35, True, "Suspense", "Mistério e crime"),
    "misterio": (72, 43, "harmonica", [0, 0, 5, 4], "leve", 0.25, True, "Mistério", "Mistério e crime"),
    "aventura": (112, 48, "maior", [0, 4, 5, 3], "quatro", 0.6, True, "Aventura", "Sobrevivência"),
    "epico": (96, 41, "menor", [0, 5, 6, 4], "epico", 0.55, True, "Épico", "História"),
    "curioso": (104, 52, "maior", [0, 3, 4, 3], "pulso", 0.6, True, "Curioso", "Curiosidades"),
    "tensao": (90, 44, "frigio", [0, 1, 0, 6], "trap", 0.3, False, "Tensão", "Mistério e crime"),
    "investigacao": (88, 46, "dorico", [0, 3, 0, 4], "pulso", 0.4, True, "Investigação", "Mistério e crime"),
    "noir": (76, 42, "menor", [0, 3, 5, 4], "leve", 0.3, True, "Noir", "Mistério e crime"),
    "sombrio": (68, 40, "frigio", [0, 1, 5, 0], "nenhuma", 0.2, False, "Sombrio", "Terror"),
    "sobrevivencia": (100, 45, "dorico", [0, 6, 3, 4], "quatro", 0.45, True, "Sobrevivência", "Sobrevivência"),
    "conquista": (118, 50, "maior", [0, 5, 3, 4], "epico", 0.7, True, "Conquista", "Dinheiro"),
    "motivacional": (122, 48, "maior", [5, 3, 0, 4], "quatro", 0.75, True, "Motivacional", "Dinheiro"),
    "lofi": (80, 50, "dorico", [0, 3, 1, 4], "lofi", 0.35, True, "Lo-fi", "Curiosidades"),
    "documentario": (92, 47, "maior", [0, 4, 5, 3], "leve", 0.5, True, "Documentário", "História"),
    "espacial": (74, 49, "maior", [0, 5, 3, 5], "nenhuma", 0.65, True, "Espacial", "Ciência"),
    "dinheiro": (98, 43, "menor", [0, 6, 5, 6], "trap", 0.5, True, "Dinheiro", "Dinheiro"),
    "historia": (86, 45, "harmonica", [0, 3, 4, 0], "epico", 0.4, True, "História", "História"),
    "emocao": (70, 52, "maior", [0, 5, 3, 4], "nenhuma", 0.55, True, "Emoção", "Histórias"),
    "acao": (132, 45, "menor", [0, 6, 5, 4], "acao", 0.5, True, "Ação", "Sobrevivência"),
    "vitoria": (110, 48, "maior", [0, 3, 4, 0], "epico", 0.8, True, "Vitória", "Esportes"),
}

# estrutura em compassos: (nome, compassos, camadas)
FORMA = [("intro", 8, {"pad"}), ("a", 16, {"pad", "baixo", "bateria", "arpejo"}),
         ("b", 16, {"pad", "baixo", "bateria", "arpejo", "melodia"}), ("pausa", 8, {"pad", "arpejo"}),
         ("a2", 16, {"pad", "baixo", "bateria", "arpejo", "melodia"}), ("final", 8, {"pad", "baixo"})]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, corte, ordem=2):
    b, a = butter(ordem, min(0.99, corte / (SR / 2)), "low")
    return lfilter(b, a, x)


def hp(x, corte):
    b, a = butter(2, corte / (SR / 2), "high")
    return lfilter(b, a, x)


def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A, D = min(A, n), min(D, max(0, n - A))
    e[:A] = np.linspace(0, 1, A, endpoint=False) if A else e[:A]
    e[A:A + D] = np.linspace(1, s, D, endpoint=False) if D else e[A:A + D]
    if R and n > R:
        e[-R:] *= np.linspace(1, 0, R)
    return e


def saw(f, t):
    return 2 * (t * f - np.floor(0.5 + t * f))


def tocar(buf, ini, som, ganho=1.0):
    i = int(ini * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(som))
    buf[i:j] += som[: j - i] * ganho


def compor(nome, semente=0):
    bpm, raiz, escala, prog, bat, brilho, com_melodia, *_ = TRILHAS[nome]
    rnd = np.random.default_rng(sum(ord(ch) * (i + 1) for i, ch in enumerate(nome)) + semente)
    esc = ESCALAS[escala]
    batida = 60 / bpm
    compasso = batida * 4
    total_c = sum(c for _, c, _ in FORMA)
    dur = total_c * compasso + 3.0
    n = int(dur * SR)
    L = {k: np.zeros(n) for k in ("pad", "baixo", "bateria", "arpejo", "melodia", "fx")}
    kicks = []

    def grau(g, oit=0):
        return raiz + esc[g % 7] + 12 * (g // 7 + oit)

    # motivo da melodia (4 compassos), repetido com variação
    RITMOS = [[0, 1, 1.5, 2, 3], [0, 0.5, 1, 2, 2.5, 3], [0, 1.5, 2, 3, 3.5], [0, 0.75, 1.5, 2, 3]]
    ritmo = [RITMOS[i] for i in rnd.integers(0, len(RITMOS), size=4)]
    passos = rnd.integers(-2, 3, size=24)

    t_bar = 0.0
    for secao, ncomp, camadas in FORMA:
        for c in range(ncomp):
            g = prog[c % len(prog)]
            t0 = t_bar * compasso
            acorde = [grau(g), grau(g + 2), grau(g + 4), grau(g + 7)]
            m = int(compasso * SR)
            tt = np.arange(m) / SR
            if "pad" in camadas:
                pad = sum(saw(hz(a + 12) * d, tt) for a in acorde for d in (0.995, 1.005)) / 8
                pad *= env_adsr(m, 0.6, 0.2, 0.9, 0.5)
                tocar(L["pad"], t0, pad, 0.5)
            if "baixo" in camadas:
                for k in range(4 if bat in ("quatro", "epico", "acao") else 2):
                    dur_n = batida * (1 if bat in ("quatro", "epico", "acao") else 2)
                    mm = int(dur_n * SR)
                    tn = np.arange(mm) / SR
                    f = hz(acorde[0] - 12)
                    som = (np.sin(2 * np.pi * f * tn) + 0.35 * saw(f, tn)) * env_adsr(mm, 0.005, 0.1, 0.7, 0.08)
                    tocar(L["baixo"], t0 + k * dur_n, som, 0.55)
            if "arpejo" in camadas:
                sub = 2 if bat in ("nenhuma", "leve", "lofi") else 4
                for k in range(4 * sub):
                    a = acorde[(k * (1 if k % 4 < 2 else 2)) % 4] + 24
                    dur_n = batida / sub
                    mm = int(min(0.45, dur_n * 2.5) * SR)
                    tn = np.arange(mm) / SR
                    som = (saw(hz(a), tn) * 0.5 + np.sin(2 * np.pi * hz(a) * tn)) * np.exp(-tn * (10 if sub == 4 else 5))
                    tocar(L["arpejo"], t0 + k * dur_n, som, 0.11)
            if "melodia" in camadas and com_melodia:
                rit = ritmo[c % 4]
                base_idx = (c % 4) * 6
                for k, b in enumerate(rit):
                    nota_g = g + 7 + int(np.clip(np.cumsum(passos[base_idx:base_idx + k + 1])[-1], -3, 5))
                    if secao == "a2" and c % 8 >= 4:
                        nota_g += 2  # variação na volta
                    a = grau(nota_g, 1)
                    prox = rit[k + 1] if k + 1 < len(rit) else 4
                    dur_n = max(0.25, prox - b) * batida
                    mm = int(dur_n * SR)
                    tn = np.arange(mm) / SR
                    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * tn) * np.clip(tn * 3, 0, 1)
                    fase = 2 * np.pi * np.cumsum(hz(a) * vib) / SR
                    som = (np.sin(fase) + 0.25 * np.sin(2 * fase) + 0.1 * np.sin(3 * fase)) * env_adsr(mm, 0.02, 0.1, 0.75, min(0.15, dur_n / 3))
                    tocar(L["melodia"], t0 + b * batida, som, 0.2)
            if "bateria" in camadas and bat != "nenhuma":
                for k in range(16):
                    tb = t0 + k * batida / 4
                    chute = (k in (0, 8)) if bat in ("pulso", "leve", "lofi") else (k % 4 == 0) if bat in ("quatro", "epico") \
                        else (k in (0, 3, 6, 10, 11)) if bat in ("trap", "acao") else False
                    caixa = k in (4, 12) and bat != "leve"
                    chimbal = (k % 2 == 0) or bat in ("trap", "acao")
                    if chute:
                        mm = int(0.35 * SR)
                        tn = np.arange(mm) / SR
                        f = 48 + 110 * np.exp(-tn * 35)
                        tocar(L["bateria"], tb, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tn * 9), 0.9)
                        kicks.append(tb)
                    if caixa:
                        mm = int(0.22 * SR)
                        tn = np.arange(mm) / SR
                        ruido = rnd.uniform(-1, 1, mm)
                        som = hp(ruido, 1500) * np.exp(-tn * 18) * 0.6 + np.sin(2 * np.pi * 190 * tn) * np.exp(-tn * 25) * 0.5
                        tocar(L["bateria"], tb, som, 0.55 if bat != "lofi" else 0.35)
                    if chimbal:
                        mm = int(0.05 * SR)
                        tn = np.arange(mm) / SR
                        tocar(L["bateria"], tb, hp(rnd.uniform(-1, 1, mm), 7000) * np.exp(-tn * 70), 0.12 if k % 4 == 2 else 0.07)
            t_bar += 1
        # efeito de virada antes de cada seção nova
        mm = int(compasso * SR)
        tn = np.linspace(0, 1, mm)
        sopro = hp(rnd.uniform(-1, 1, mm), 800) * tn ** 3 * 0.25
        tocar(L["fx"], max(0, (t_bar - 1) * compasso), sopro)

    # timbre e "sidechain" (o pad e o baixo abaixam a cada bumbo)
    L["pad"] = lp(L["pad"], 700 + 3800 * brilho)
    L["baixo"] = lp(L["baixo"], 420)
    L["arpejo"] = lp(L["arpejo"], 2600 + 3000 * brilho)
    duck = np.ones(n)
    for k in kicks:
        i = int(k * SR)
        mm = min(n - i, int(0.3 * SR))
        if mm > 0:
            duck[i:i + mm] = np.minimum(duck[i:i + mm], 0.45 + 0.55 * np.linspace(0, 1, mm) ** 0.6)
    L["pad"] *= duck
    L["baixo"] *= duck

    # mixagem estéreo com reverb (resposta ao impulso sintética, diferente em cada lado)
    pan = {"pad": 0.0, "baixo": 0.0, "bateria": 0.0, "arpejo": -0.35, "melodia": 0.25, "fx": 0.0}
    envio = {"pad": 0.5, "baixo": 0.05, "bateria": 0.12, "arpejo": 0.45, "melodia": 0.4, "fx": 0.6}
    seco_l, seco_r, rev = np.zeros(n), np.zeros(n), np.zeros(n)
    for k, sinal in L.items():
        p = pan[k]
        seco_l += sinal * np.sqrt((1 - p) / 2) * 1.41
        seco_r += sinal * np.sqrt((1 + p) / 2) * 1.41
        rev += sinal * envio[k]
    ir_t = np.arange(int(2.6 * SR)) / SR
    irs = [rnd.normal(0, 1, len(ir_t)) * np.exp(-ir_t * 2.4) for _ in range(2)]
    irs = [lp(i, 5000) for i in irs]
    rl = fftconvolve(rev, irs[0])[:n] * 0.018
    rr = fftconvolve(rev, irs[1])[:n] * 0.018
    est = np.stack([seco_l + rl, seco_r + rr], axis=1)
    fade = np.ones(n)
    fi, fo = int(1.5 * SR), int(4 * SR)
    fade[:fi] = np.linspace(0, 1, fi)
    fade[-fo:] = np.linspace(1, 0, fo)
    est *= fade[:, None]
    est = np.tanh(est / (np.max(np.abs(est)) + 1e-9) * 1.25)
    est = est / np.max(np.abs(est)) * 0.89
    return est, dur


def salvar(nome, est):
    os.makedirs(SAIDA, exist_ok=True)
    tmp = tempfile.mktemp(suffix=".wav")
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((est * 32767).astype("<i2").tobytes())
    dst = os.path.join(SAIDA, nome + ".m4a")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "aac", "-b:a", "160k", dst], check=True)
    os.remove(tmp)
    return dst


def catalogo():
    lista = [{"id": k, "nome": v[7], "clima": v[8], "bpm": v[0]} for k, v in TRILHAS.items()]
    with open(os.path.join(SAIDA, "catalogo.json"), "w", encoding="utf-8") as f:
        json.dump(lista, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    nomes = sys.argv[1:] or list(TRILHAS)
    for nm in nomes:
        est, dur = compor(nm)
        d = salvar(nm, est)
        print(f"{nm}: {dur / 60:.1f} min, {os.path.getsize(d) / 1e6:.1f} MB", flush=True)
    catalogo()
