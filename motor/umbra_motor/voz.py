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
