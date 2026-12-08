"""Narração offline com Piper (voz neural grátis, roda sem internet depois de baixada)."""
import os
import shutil
import subprocess
import sys
import wave

VOZ_PADRAO = "pt_BR-faber-medium"
URL_VOZ = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/"


def piper_disponivel():
    try:
        import piper  # noqa: F401
        return True
    except Exception:
        return shutil.which("piper") is not None


def achar_modelo(caminho=None):
    candidatos = [caminho, os.environ.get("UMBRA_VOZ"),
                  os.path.join(os.path.dirname(__file__), "..", "vozes", VOZ_PADRAO + ".onnx")]
    for c in candidatos:
        if c and os.path.exists(c):
            return os.path.abspath(c)
    return None


def narrar(texto, saida_wav, modelo, velocidade=1.0):
    """Gera o áudio de uma cena e devolve a duração em segundos."""
    cmd = [sys.executable, "-m", "piper", "-m", modelo, "-f", saida_wav,
           "--length-scale", str(round(1 / velocidade, 3))]
    r = subprocess.run(cmd, input=texto.encode("utf-8"), capture_output=True)
    if r.returncode != 0 or not os.path.exists(saida_wav):
        raise RuntimeError("Piper falhou: " + r.stderr.decode("utf-8", "ignore")[-300:])
    with wave.open(saida_wav) as w:
        return w.getnframes() / w.getframerate()


# ---------- ElevenLabs: narração natural, numa tomada só, com tempo de cada letra ----------
ELEVEN = "https://api.elevenlabs.io/v1"
AJUSTES_VOZ = {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True}


def eleven_ativo():
    return bool(os.environ.get("ELEVENLABS_API_KEY")) and os.environ.get("UMBRA_VOZ_PROVEDOR", "elevenlabs") != "piper"


def _eleven(caminho, corpo):
    import json
    import urllib.request
    req = urllib.request.Request(ELEVEN + caminho, data=json.dumps(corpo).encode(), method="POST", headers={
        "xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json", "Accept": "application/json"})
    for tentativa in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and tentativa < 3:
                import time
                time.sleep(2 ** tentativa * 2)
                continue
            raise RuntimeError(f"ElevenLabs {e.code}: {e.read().decode(errors='ignore')[:200]}")


def narrar_cenas(textos, pasta, voz_id=None, modelo="eleven_multilingual_v2", idioma=None):
    """Narra todas as cenas como UMA leitura contínua (sem cortes entre frases) e devolve
    (wav_completo, duracoes_por_cena) a partir do tempo exato em que cada cena começa a ser falada.
    Textos longos vão em blocos de até ~2.500 letras, com o texto vizinho como contexto para a voz não mudar."""
    import base64
    import urllib.error  # noqa: F401
    voz_id = voz_id or os.environ.get("ELEVENLABS_VOZ") or "pNInz6obpgDQGcFmaJgB"
    blocos, atual = [], []
    for i, t in enumerate(textos):
        if atual and sum(len(textos[k]) for k in atual) + len(t) > 2500:
            blocos.append(atual)
            atual = []
        atual.append(i)
    if atual:
        blocos.append(atual)
    inicios = [0.0] * len(textos)
    partes, desloc = [], 0.0
    for b, idx in enumerate(blocos):
        texto = " ".join(textos[k] for k in idx)
        corpo = {"text": texto, "model_id": modelo, "voice_settings": AJUSTES_VOZ}
        if idioma and ("turbo" in modelo or "flash" in modelo):
            corpo["language_code"] = idioma
        if b > 0:
            corpo["previous_text"] = " ".join(textos[k] for k in blocos[b - 1])[-800:]
        if b < len(blocos) - 1:
            corpo["next_text"] = " ".join(textos[k] for k in blocos[b + 1])[:800]
        r = _eleven(f"/text-to-speech/{voz_id}/with-timestamps?output_format=mp3_44100_128", corpo)
        mp3 = os.path.join(pasta, f"el{b:03d}.mp3")
        with open(mp3, "wb") as f:
            f.write(base64.b64decode(r["audio_base64"]))
        al = r.get("alignment") or r.get("normalized_alignment") or {}
        ini = al.get("character_start_times_seconds", [])
        pos = 0
        for k in idx:
            inicios[k] = desloc + (ini[pos] if pos < len(ini) else 0.0)
            pos += len(textos[k]) + 1
        wav = os.path.join(pasta, f"el{b:03d}.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-ar", "44100", "-ac", "1", wav], check=True)
        with wave.open(wav) as w:
            dur = w.getnframes() / w.getframerate()
        partes.append(wav)
        desloc += dur + 0.25
    completo = os.path.join(pasta, "voz.wav")
    if len(partes) == 1:
        os.replace(partes[0], completo)
    else:
        lista = os.path.join(pasta, "el.txt")
        with open(lista, "w") as f:
            for p in partes:
                f.write(f"file '{p}'\n")
        silencio = os.path.join(pasta, "sil.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.25", silencio], check=True)
        with open(lista, "w") as f:
            for i, p in enumerate(partes):
                f.write(f"file '{p}'\n" + (f"file '{silencio}'\n" if i < len(partes) - 1 else ""))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, completo], check=True)
    # duração de cada cena = intervalo real entre o começo da fala dela e o da próxima (sem arredondar para cima,
    # para o vídeo nunca sair de sincronia com a voz); a primeira começa no segundo 0, junto com o áudio
    inicios[0] = 0.0
    duracoes = [round((inicios[i + 1] if i + 1 < len(textos) else desloc - 0.25) - inicios[i], 3) for i in range(len(textos))]
    duracoes[-1] = round(duracoes[-1] + 0.6, 3)
    return completo, duracoes
