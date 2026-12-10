"""Prova real da voz: o Kokoro narra em pt-BR, o faster-whisper transcreve e o script mede o quanto bate.
Também testa o corte da narração importada pelo tempo das palavras."""
import difflib
import os
import sys
import time

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from umbra_motor import narracao, voz  # noqa: E402

FRASES = ["E se a internet acabasse amanhã?", "Nos primeiros minutos, quase ninguém percebe.",
          "No primeiro dia, os bancos travam e o pix para.", "Depois de um ano, o mundo aprende a viver de outro jeito."]
os.makedirs("amostras", exist_ok=True)
print("kokoro disponível:", voz.kokoro_disponivel(), "| modelo:", voz.achar_modelo())
from faster_whisper import WhisperModel  # noqa: E402
w = WhisperModel("small", device="cpu", compute_type="int8")
for v in ["pm_alex", "pf_dora", "pm_santa"]:
    t0 = time.time()
    wav = f"amostras/{v}.wav"
    dur = sum(voz.narrar_kokoro(f, wav.replace(".wav", f"_{i}.wav"), v) for i, f in enumerate(FRASES))
    import soundfile as sf, numpy as np  # noqa: E401
    audio = np.concatenate([sf.read(wav.replace(".wav", f"_{i}.wav"))[0] for i in range(len(FRASES))])
    sf.write(wav, audio, 24000)
    gasto = time.time() - t0
    segs, _ = w.transcribe(narracao.audio_16k(wav), language="pt")
    txt = " ".join(s.text for s in segs).strip()
    sim = difflib.SequenceMatcher(None, narracao._norm(" ".join(FRASES)), narracao._norm(txt)).ratio()
    print(f"[{v}] {dur:.1f}s de áudio em {gasto:.1f}s (x{dur / gasto:.1f} tempo real) | Whisper ouviu: «{txt}» | acerto {sim:.0%}")
# corte por palavras na narração importada
os.makedirs("amostras/cortes", exist_ok=True)
limpo, dur = narracao.preparar("amostras/pm_alex.wav", FRASES, pasta="amostras/cortes")
print("narração importada cortada em", len(dur), "falas:", dur)
assert len(dur) == len(FRASES)
