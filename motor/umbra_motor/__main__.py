"""Uso:
  python -m umbra_motor roteiro.txt -o video.mp4 [--formato longo|shorts] [--tema papel|umbra|lousa]
  python -m umbra_motor roteiro.txt --plano        (só mostra o que o cérebro decidiu)
"""
import argparse
import json
import sys

from . import cerebro, render, voz


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor", description="Motor de animação UMBRA: roteiro vira vídeo com bonecos palito.")
    ap.add_argument("roteiro", help="arquivo .txt (texto corrido) ou .json (lista de cenas); use - para ler da entrada")
    ap.add_argument("-o", "--saida", default="video.mp4")
    ap.add_argument("--formato", choices=list(render.FORMATOS), default="longo")
    ap.add_argument("--tema", choices=list(render.TEMAS), default="papel")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--voz", help="modelo Piper .onnx (padrão: vozes/pt_BR-faber-medium.onnx se existir)")
    ap.add_argument("--sem-voz", action="store_true")
    ap.add_argument("--musica", help="arquivo de música de fundo (opcional)")
    ap.add_argument("--sem-marca", action="store_true")
    ap.add_argument("--plano", action="store_true", help="só imprime o plano de cenas")
    ap.add_argument("--estilo", choices=["palito", "cartoon"], default="palito")
    ap.add_argument("--cenario", help="cenário fixo (praia, cidade, cidade_zumbi, noite, floresta, neve, deserto, casa, escritorio, espaco)")
    ap.add_argument("--elenco", default="heroi,amigo", help="personagens do estilo cartoon")
    ap.add_argument("--dia", type=int, help="mostra o contador DIA X / total")
    ap.add_argument("--total-dias", type=int, default=100)
    ap.add_argument("--barras", help='status no HUD, ex: "fome=0.6,sede=0.3,energia=0.8"')
    a = ap.parse_args(argv)

    texto = sys.stdin.read() if a.roteiro == "-" else open(a.roteiro, encoding="utf-8").read()
    cenas = cerebro.planejar(texto)
    if a.plano:
        for i, c in enumerate(cenas, 1):
            print(f"{i:02d} [{c['layout']}] cenario={c.get('cenario')} pose={c['pose']} objeto={c['objeto']} efeito={c['efeito']} destaque={c['destaque']}")
            print("   ", c["texto"])
        return
    modelo = None
    if not a.sem_voz:
        modelo = voz.achar_modelo(a.voz)
        if modelo and not voz.piper_disponivel():
            print("Piper não instalado; seguindo sem voz.")
            modelo = None
        elif not modelo:
            print("Nenhuma voz encontrada; o vídeo sai sem narração (rode baixar_voz.sh).")
    barras = dict((k, float(v)) for k, v in (b.split("=") for b in a.barras.split(","))) if a.barras else None
    render.aplicar_estilo(cenas, a.estilo, a.cenario, a.elenco.split(","), a.dia, a.total_dias, barras)
    render.renderizar(cenas, a.saida, a.formato, a.tema, a.fps, modelo, a.musica, not a.sem_marca)
    print("Pronto:", a.saida)


if __name__ == "__main__":
    main()
