"""E-book do canal com a marca UMBRA (HTML -> PDF com Chromium/Playwright).

Uso:
  python -m umbra_motor.ebook --nome "Dias Contados" --tema "100 dias numa ilha deserta" --saida ebook.pdf
"""
import argparse
import base64
import html
import os
import tempfile

from . import kit, series

LOGO = ('<svg viewBox="0 0 100 100" width="{t}" height="{t}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2=".6">'
        '<stop offset="0" stop-color="#9179f7"/><stop offset="1" stop-color="#4f3fd2"/></linearGradient></defs>'
        '<path fill="url(#g)" d="M57 3A47 47 0 1 0 97 56 34 34 0 1 1 57 3Z"/><circle fill="url(#g)" cx="68" cy="37" r="10"/></svg>')

CSS = """
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:Inter,-apple-system,sans-serif;color:#1c1c1e;font-size:11.5pt;line-height:1.6}
.pg{width:210mm;min-height:297mm;padding:22mm 20mm;page-break-after:always;position:relative}
.dark{background:#000;color:#f5f5f7}
.marca{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:-.02em;font-size:15pt}
.marca small{font-size:8pt;color:#7c6cf0;border:1px solid #7c6cf0;border-radius:4px;padding:1px 5px;font-weight:600}
h1{font-size:40pt;line-height:1.02;letter-spacing:-.035em;margin:18mm 0 4mm;font-weight:800}
h1 em{font-style:normal;color:#8d7ef5}
h2{font-size:24pt;letter-spacing:-.03em;margin:0 0 6mm;font-weight:800}
h3{font-size:13pt;margin:7mm 0 2mm}
.sub{color:#a1a1a6;font-size:13pt;max-width:140mm}
.capa img{width:100%;border-radius:6mm;margin-top:12mm}
.rod{position:absolute;bottom:12mm;left:20mm;right:20mm;display:flex;justify-content:space-between;font-size:8.5pt;color:#8e8e93}
.num{font-size:60pt;font-weight:800;color:#7c6cf0;letter-spacing:-.04em;line-height:1}
.caixa{background:#0e0e10;color:#e5e5ea;border-radius:4mm;padding:5mm 6mm;font-size:10pt;margin:4mm 0;border-left:3px solid #7c6cf0}
.caixa b{color:#9a8bff;display:block;font-size:8pt;margin-bottom:1mm}
table{width:100%;border-collapse:collapse;font-size:10pt;margin:3mm 0}
td,th{border-bottom:1px solid #e5e5ea;padding:2.4mm 2mm;text-align:left;vertical-align:top}
th{font-size:8.5pt;color:#6e6e73}
.grade{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.grade img{width:100%;border-radius:4mm}
ul{padding-left:5mm}li{margin:1.2mm 0}
.toc div{display:flex;justify-content:space-between;border-bottom:1px solid #e5e5ea;padding:3mm 0}
"""


def _img(caminho):
    with open(caminho, "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode()


def montar_html(canal, plano, imgs):
    e = html.escape
    nome = e(canal["nome"])
    pags = []
    rod = lambda n: f'<div class="rod"><span>UMBRA AI · {nome}</span><span>{n}</span></div>'
    pags.append(f'''<section class="pg dark capa"><div class="marca">{LOGO.format(t=34)}umbra<small>AI</small></div>
<h1>{nome}<br><em>o guia da série</em></h1><p class="sub">{e(canal["tema"])}. Personagem, cenários, roteiros com gancho,
Shorts, capas, calendário e o caminho até a monetização.</p><img src="{imgs["banner"]}">{rod("Edição 1")}</section>''')
    itens = ["O canal", "O personagem", "A temporada", "Anatomia do episódio", "Ganchos que prendem",
             "Shorts em quantidade", "Capas e títulos", "Calendário e horários", "Monetização", "Checklist"]
    pags.append('<section class="pg"><h2>Sumário</h2><div class="toc">' +
                "".join(f'<div><span>{i + 1:02d} · {e(t)}</span><span>{i + 3}</span></div>' for i, t in enumerate(itens)) +
                f'</div>{rod(2)}</section>')
    ep = plano["episodios"]
    linhas = "".join(f'<tr><td>{x["numero"]:02d}</td><td>{e(x["titulo"])}</td><td>{e(x["gancho"])}</td></tr>' for x in ep[:12])
    ganchos = "".join(f"<li><b>{e(g['nome'])}:</b> {e(g['modelo'])}</li>" for g in series.GANCHOS[:10])
    horas = "".join(f"<tr><td>{e(d)}</td><td>{e(', '.join(h))}</td></tr>" for d, h in plano["horarios"].items())
    pags.append(f'''<section class="pg"><div class="num">01</div><h2>O canal</h2>
<table><tr><th>Nome</th><td>{nome}</td></tr><tr><th>Tema</th><td>{e(canal["tema"])}</td></tr>
<tr><th>Idioma</th><td>{e(canal["idioma"])}</td></tr><tr><th>Formato</th><td>Série "Dia 1 ao Dia {plano["total"]}", episódios de 5 a 10 min + 3 Shorts por dia</td></tr></table>
<div class="grade"><img src="{imgs["avatar"]}"><img src="{imgs["capa"]}"></div>
<h3>02 · O personagem</h3><p>Um protagonista fixo dá consistência: mesma roupa, mesmo acessório e a mesma forma de falar em todos os episódios.
O público volta para saber o que acontece com <b>ele</b>, não com a história.</p>{rod(3)}</section>''')
    pags.append(f'''<section class="pg"><div class="num">03</div><h2>A temporada</h2>
<p>A série é dividida em arcos de 10 dias. Cada arco tem um problema maior, e cada episódio termina com uma pergunta (cliffhanger).</p>
<table><tr><th>Ep.</th><th>Título</th><th>Gancho dos 3 primeiros segundos</th></tr>{linhas}</table>{rod(4)}</section>''')
    pags.append(f'''<section class="pg"><div class="num">04</div><h2>Anatomia do episódio</h2>
<ul><li><b>0 a 3 s, gancho:</b> a frase mais forte do episódio, antes de qualquer apresentação.</li>
<li><b>3 a 30 s, promessa:</b> o que vai acontecer neste dia e o que está em risco.</li>
<li><b>Meio, tentativa e falha:</b> o personagem tenta, algo dá errado, a barra de status cai.</li>
<li><b>Virada:</b> uma ideia, uma descoberta ou um perigo novo.</li>
<li><b>Final, cliffhanger:</b> termina numa pergunta que só o próximo dia responde.</li></ul>
<h3>05 · Ganchos que prendem</h3><ul>{ganchos}</ul>
<div class="caixa"><b>NO UMBRA</b>O motor coloca o gancho na primeira cena com punch zoom e legenda palavra por palavra, e marca o contador do dia no topo.</div>{rod(5)}</section>''')
    pags.append(f'''<section class="pg"><div class="num">06</div><h2>Shorts em quantidade</h2>
<p>Cada episódio rende pelo menos 3 Shorts de 30 a 50 segundos: o gancho, a virada e o cliffhanger. Todos levam o contador do dia e terminam chamando para o episódio completo.</p>
<h3>07 · Capas e títulos</h3><ul><li>Título curto e grande: <b>DIA 1</b>, <b>DIA 50</b>, <b>100 DIAS</b>.</li><li>Personagem grande com emoção clara.</li>
<li>Um círculo vermelho no detalhe que gera curiosidade.</li><li>Título do vídeo com número e conflito: "Sobrevivi 100 dias numa ilha deserta".</li></ul>
<h3>08 · Calendário e horários</h3><table><tr><th>Dia</th><th>Horários de publicação ({e(plano["fuso"])})</th></tr>{horas}</table>{rod(6)}</section>''')
    pags.append(f'''<section class="pg"><div class="num">09</div><h2>Monetização</h2>
<p>O Programa de Parcerias do YouTube exige, além de seguir as políticas, <b>1.000 inscritos</b> e <b>4.000 horas</b> de exibição pública em 12 meses, ou <b>10 milhões</b> de visualizações válidas em Shorts em 90 dias. Confira sempre a página oficial, porque os números mudam.</p>
<div class="caixa"><b>IMPORTANTE</b>O YouTube não paga por conteúdo repetitivo ou produzido em massa sem variação. Cada episódio precisa de história própria, narração e progresso do personagem. É isso que a série faz.</div>
<h3>10 · Checklist antes de publicar</h3><ul><li>Gancho nos 3 primeiros segundos</li><li>Contador do dia e barras de status corretos</li>
<li>Legenda sincronizada e sem erros</li><li>Capa com título curto, personagem e círculo</li><li>Descrição com capítulos e link do episódio anterior</li>
<li>Agendado no horário do público</li><li>3 Shorts cortados do episódio</li></ul>{rod(7)}</section>''')
    return f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(pags)}</body></html>'


def gerar(canal, saida_pdf):
    plano = series.planejar_serie(canal["tema"], canal.get("total", 100), canal.get("idioma", "pt"), canal.get("fuso"))
    tmp = tempfile.mkdtemp(prefix="umbra_ebook_")
    imgs = {
        "banner": _img(kit.banner(os.path.join(tmp, "b.png"), canal["nome"], canal.get("slogan", ""), canal.get("cenario", "praia"))),
        "avatar": _img(kit.avatar(os.path.join(tmp, "a.png"))),
        "capa": _img(kit.capa(os.path.join(tmp, "c.png"), "DIA 1", canal["nome"], canal.get("cenario", "praia"), objeto="garrafa")),
    }
    doc = montar_html(canal, plano, imgs)
    h = os.path.join(tmp, "ebook.html")
    with open(h, "w", encoding="utf-8") as f:
        f.write(doc)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.goto("file://" + h)
        pg.pdf(path=saida_pdf, format="A4", print_background=True)
        b.close()
    return saida_pdf


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.ebook")
    ap.add_argument("--nome", required=True)
    ap.add_argument("--tema", required=True)
    ap.add_argument("--slogan", default="")
    ap.add_argument("--cenario", default="praia")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--saida", default="ebook.pdf")
    a = ap.parse_args(argv)
    print("E-book:", gerar(vars(a), a.saida))


if __name__ == "__main__":
    main()
