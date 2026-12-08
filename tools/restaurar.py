"""Restaura os arquivos binários (fontes e prévias) guardados em texto na pasta assets_bin/."""
import base64
import glob
import io
import os
import tarfile

raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
partes = sorted(glob.glob(os.path.join(raiz, "assets_bin", "parte-*.b64")))
dados = base64.b64decode("".join(open(p).read().strip() for p in partes))
with tarfile.open(fileobj=io.BytesIO(dados), mode="r:gz") as t:
    t.extractall(raiz, filter="data")
print("Restaurados:", len(dados), "bytes de", len(partes), "partes")
