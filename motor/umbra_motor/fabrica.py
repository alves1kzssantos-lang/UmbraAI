"""Fábrica do canal: produz o episódio do dia, os Shorts e as capas, e agenda tudo no YouTube.

Configuração em canais/<canal>.json, por exemplo:
  {"nome": "Dias Contados", "tema": "100 dias numa ilha deserta", "idioma": "pt", "total": 100,
   "estilo": "cartoon", "elenco": ["heroi", "amigo"], "proximo_dia": 1, "shorts_por_dia": 3, "publicar": false}

Uso:
  python -m umbra_motor.fabrica canais/dias-contados.json --saida saida/
"""
import argparse
import json
import os

from . import cerebro, kit, render, series, upload, voz

VOZES = {"pt": "pt_BR-faber-medium", "en": "en_US-lessac-medium", "es": "es_MX-claude-high"}
TAGS = {"pt": "sobrevivência,série,animação,dia 1,100 dias", "en": "survival,series,animation,day 1,100 days",
        "es": "supervivencia,serie,animación,día 1,100 días"}
CHAMADA = {"pt": "Episódio completo no canal. Inscreva-se para não perder o Dia {p}.",
           "en": "Full episode on the channel. Subscribe so you don't miss Day {p}.",
           "es": "Episodio completo en el canal. Suscríbete para no perderte el Día {p}."}


def produzir(cfg, saida, publicar=None):
    os.makedirs(saida, exist_ok=True)
    idi = cfg.get("idioma", "pt")
    dia = cfg.get("proximo_dia", 1)
    plano = series.planejar_serie(cfg["tema"], cfg.get("total", 100), idi)
    ep = plano["episodios"][dia - 1]
    texto = series.roteiro(cfg["tema"], dia, cfg.get("total", 100), idi, plano)
    modelo = voz.achar_modelo(os.path.join(os.path.dirname(voz.__file__), "..", "vozes", VOZES.get(idi, VOZES["pt"]) + ".onnx"))
    if modelo and not voz.piper_disponivel():
        modelo = None
    estilo = cfg.get("estilo", "cartoon")
    elenco = cfg.get("elenco", ["heroi", "amigo"])
    arquivos = []

    def video(txt, nome, formato):
        cenas = cerebro.planejar(txt)
        render.aplicar_estilo(cenas, estilo, plano["cenario"], elenco, dia, plano["total"], ep["barras"])
        caminho = os.path.join(saida, nome)
        render.renderizar(cenas, caminho, formato, "papel", 30, modelo)
        return caminho

    base = f"dia-{dia:03d}"
    with open(os.path.join(saida, base + "-roteiro.txt"), "w", encoding="utf-8") as f:
        f.write(texto)
    longo = video(texto, base + ".mp4", "longo")
    capa = kit.capa(os.path.join(saida, base + "-capa.png"), f"DIA {dia}", cfg["nome"], plano["cenario"],
                    elenco[0], objeto="exclamacao" if dia % 2 else "garrafa")
    arquivos.append(("longo", longo, capa, ep["titulo"]))
    for i, trecho in enumerate(series.shorts_do_episodio(texto, cfg.get("shorts_por_dia", 3)), 1):
        sv = video(trecho.replace("O episódio completo está no canal.", CHAMADA.get(idi, CHAMADA["pt"]).format(p=dia + 1)),
                   f"{base}-short-{i}.mp4", "shorts")
        arquivos.append(("short", sv, None, f"{ep['titulo']} #{i} #shorts"))

    if publicar if publicar is not None else cfg.get("publicar"):
        horas_curtas = ["12:00", "20:30", "10:30"]
        for tipo, arq, cp, titulo in arquivos:
            hora = "17:30" if tipo == "longo" else horas_curtas.pop(0) if horas_curtas else "21:30"
            desc = f"{ep['titulo']}\n\n{cfg['nome']}: {cfg['tema']}.\n\n" + CHAMADA.get(idi, CHAMADA["pt"]).format(p=dia + 1)
            upload.enviar(arq, titulo, desc, TAGS.get(idi, TAGS["pt"]).split(","), cp,
                          upload.proximo_horario(hora, plano["fuso"]), idi)
    print(json.dumps({"dia": dia, "arquivos": [a[1] for a in arquivos]}, ensure_ascii=False))
    return arquivos


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.fabrica")
    ap.add_argument("config")
    ap.add_argument("--saida", default="saida")
    ap.add_argument("--publicar", action="store_true")
    ap.add_argument("--avancar", action="store_true", help="soma 1 ao proximo_dia no arquivo de configuração")
    a = ap.parse_args(argv)
    with open(a.config, encoding="utf-8") as f:
        cfg = json.load(f)
    produzir(cfg, a.saida, a.publicar or None)
    if a.avancar:
        cfg["proximo_dia"] = cfg.get("proximo_dia", 1) + 1
        with open(a.config, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
