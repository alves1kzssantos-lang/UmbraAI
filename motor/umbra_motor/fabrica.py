"""Fábrica do canal: produz o episódio do dia, os Shorts e as capas, e agenda tudo no YouTube.

Estratégia: fase "shorts" (3 Shorts por dia às 12h, 15h e 19h, em partes que pedem inscrição e terminam
com uma frase para completar nos comentários) até chegar a 1.000 inscritos; depois fase "longos"
(3 vídeos de até 20 minutos por dia nos mesmos horários) para somar as 4.000 horas assistidas.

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
    if cfg.get("fonte") in ("biblia", "palavra", "backrooms"):
        return produzir_motor_js(cfg, saida, publicar)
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

    horarios = cfg.get("horarios", ["12:00", "15:00", "19:00"])
    fase = cfg.get("fase", "shorts")  # "shorts" até 1.000 inscritos, depois "longos"
    base = f"dia-{dia:03d}"
    with open(os.path.join(saida, base + "-roteiro.txt"), "w", encoding="utf-8") as f:
        f.write(texto)

    if fase == "shorts":
        # Fase 1: 3 Shorts por dia (meio-dia, 15h, 19h), em partes que puxam para a próxima e pedem inscrição
        for i, trecho in enumerate(series.shorts_engajamento(texto, horarios, idi, dia), 1):
            sv = video(trecho, f"{base}-short-{i}.mp4", "shorts")
            arquivos.append(("short", sv, None, f"{ep['titulo']} (parte {i}) #shorts", horarios[i - 1], ep, trecho))
    else:
        # Fase 2: 3 vídeos longos por dia, um episódio em cada horário
        minutos = cfg.get("minutos_longo", 20)
        for i, hora in enumerate(horarios):
            d = dia + i
            if d > len(plano["episodios"]):
                break
            epi = plano["episodios"][d - 1]
            txt = texto if i == 0 else series.roteiro(cfg["tema"], d, cfg.get("total", 100), idi, plano)
            if minutos > 1:
                try:
                    from . import ideias
                    txt = ideias.roteiro(f"{cfg['tema']}: {epi['titulo']}", minutos, idi) or txt
                except SystemExit:
                    pass  # sem IA configurada: usa o roteiro padrão
            nome = f"dia-{d:03d}"
            lv = video(txt, nome + ".mp4", "longo")
            try:  # capa feita das cenas do próprio vídeo (3 opções; a 1ª vai para o YouTube)
                from . import thumb
                cenas_capa = cerebro.planejar(txt)
                render.aplicar_estilo(cenas_capa, estilo, plano["cenario"], elenco, d, plano["total"], epi.get("barras"))
                capa = thumb.gerar_de_cenas(cenas_capa, f"DIA {d}: " + epi["titulo"].split(":")[-1].strip()[:22],
                                            os.path.join(saida, nome + "-capa"), titulo=epi["titulo"],
                                            nicho="sobrevivencia")[0]
            except Exception as e:
                print("Capa pelo motor falhou, usando a capa simples:", e)
                capa = kit.capa(os.path.join(saida, nome + "-capa.png"), f"DIA {d}", cfg["nome"], plano["cenario"],
                                elenco[0], objeto="exclamacao" if d % 2 else "garrafa")
            arquivos.append(("longo", lv, capa, epi["titulo"], hora, epi, txt))

    if publicar if publicar is not None else cfg.get("publicar"):
        for tipo, arq, cp, titulo, hora, epi, txt in arquivos:
            desc = f"{epi['titulo']}\n\n{cfg['nome']}: {cfg['tema']}.\n\n" + CHAMADA.get(idi, CHAMADA["pt"]).format(p=epi["numero"] + 1)
            if cfg.get("link_produto"):
                desc += f"\n\n📘 {cfg.get('nome_produto', 'Material completo')}: {cfg['link_produto']}"
            upload.enviar(arq, titulo, desc, TAGS.get(idi, TAGS["pt"]).split(","), cp,
                          upload.proximo_horario(hora, plano["fuso"]), idi)
    print(json.dumps({"dia": dia, "arquivos": [a[1] for a in arquivos]}, ensure_ascii=False))
    return arquivos


def produzir_motor_js(cfg, saida, publicar=None):
    """Canais que usam o motor do app (Histórias bíblicas, Palavra do dia, Backrooms 3D): 1 Short por horário."""
    from . import motor_js
    dia = cfg.get("proximo_dia", 1)
    horarios = cfg.get("horarios", ["19:00"])
    fontes = cfg.get("fontes") or [cfg["fonte"]] * len(horarios)
    arquivos = []
    for i, hora in enumerate(horarios):
        fonte = fontes[i % len(fontes)]
        n = (dia - 1) * len(horarios) + i
        arq = os.path.join(saida, f"{fonte}-{dia:03d}-{i + 1}.mp4")
        try:
            meta = motor_js.renderizar(fonte, n, arq, d3=cfg.get("d3", fonte == "backrooms"), legenda=cfg.get("legenda", ""))
        except Exception as e:  # noqa: BLE001 — um vídeo falhar não derruba os outros
            print(f"Falhou {fonte} #{n}:", e)
            continue
        arquivos.append((arq, meta, hora))
    pub = publicar if publicar is not None else cfg.get("publicar")
    if pub and not os.environ.get("YT_REFRESH_TOKEN"):
        print("Sem YT_REFRESH_TOKEN nos Secrets: os vídeos ficam só no Releases (não publicados).")
        pub = False
    if pub:
        for arq, meta, hora in arquivos:
            desc = meta["descricao"]
            if cfg.get("link_produto"):
                desc += f"\n\n📘 {cfg.get('nome_produto', 'Material completo')}: {cfg['link_produto']}"
            upload.enviar(arq, meta["titulo"][:100], desc, meta["tags"], None,
                          upload.proximo_horario(hora, cfg.get("fuso", "America/Sao_Paulo")), cfg.get("idioma", "pt"))
    print(json.dumps({"dia": dia, "arquivos": [a[0] for a in arquivos]}, ensure_ascii=False))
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
        passo = len(cfg.get("horarios", [0, 0, 0])) if cfg.get("fase") == "longos" else 1
        cfg["proximo_dia"] = cfg.get("proximo_dia", 1) + passo
        with open(a.config, "w", encoding="utf-8") as f:
            json.dump(cfg, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
