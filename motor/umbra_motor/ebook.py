"""E-book do canal com a marca UMBRA: capa ilustrada, aberturas de capítulo, ficha do personagem,
linha do tempo do episódio, agenda, metas de monetização e checklist. HTML -> PDF (Chromium/Playwright).

Uso:
  python -m umbra_motor.ebook --nome "Dias Contados" --tema "100 dias numa ilha deserta" --saida ebook.pdf
  (também gera o mockup 3D do e-book para a página de vendas: ebook-mockup.png)
"""
import argparse
import base64
import html
import os
import tempfile

from . import kit, series

LOGO = ('<svg viewBox="0 0 100 100" width="{t}" height="{t}"><defs><linearGradient id="lg{t}" x1="0" y1="0" x2="1" y2=".6">'
        '<stop offset="0" stop-color="#9179f7"/><stop offset="1" stop-color="#4f3fd2"/></linearGradient></defs>'
        '<path fill="url(#lg{t})" d="M57 3A47 47 0 1 0 97 56 34 34 0 1 1 57 3Z"/><circle fill="url(#lg{t})" cx="68" cy="37" r="10"/></svg>')

CSS = """
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Inter,-apple-system,sans-serif;color:#1d1d1f;font-size:10.8pt;line-height:1.62;letter-spacing:-.005em}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#f7f5f1;padding:24mm 22mm 26mm}
.esc{background:#0b0b0d;color:#f5f5f7}
.marca{display:flex;align-items:center;gap:8px;font-weight:800;font-size:12pt;letter-spacing:-.03em}
.marca small{font-size:6.5pt;font-weight:700;color:#a79bff;border:1px solid #6d5fe8;border-radius:3px;padding:0 4px;letter-spacing:.04em}
.rod{position:absolute;left:22mm;right:22mm;bottom:12mm;display:flex;justify-content:space-between;font-size:7.5pt;color:#8e8e93}
.esc .rod{color:#6e6e73}
/* capa */
.capa{padding:0;background:#000}
.capa .arte{position:absolute;inset:0;background-size:cover;background-position:center}
.capa .veu{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 28%,rgba(0,0,0,.15) 50%,rgba(0,0,0,.92) 78%,#000 100%)}
.capa .topo{position:absolute;top:16mm;left:20mm;right:20mm;display:flex;justify-content:space-between;align-items:center;color:#fff}
.capa .ed{font-size:7.5pt;letter-spacing:.14em;color:#d1d1d6}
.capa .txt{position:absolute;left:20mm;right:20mm;bottom:22mm;color:#fff}
.capa h1{font-size:52pt;line-height:.95;letter-spacing:-.05em;margin:0 0 6mm;font-weight:900}
.capa h1 span{display:block;font-size:19pt;letter-spacing:-.02em;font-weight:600;color:#b9b0ff;margin-top:4mm}
.capa p{font-size:11.5pt;color:#d1d1d6;max-width:130mm;margin:0 0 9mm}
.capa .autor{display:flex;align-items:center;gap:10px;font-size:9pt;color:#e5e5ea}
.capa .autor img{width:12mm;height:12mm;border-radius:50%;border:2px solid #7c6cf0}
/* tipografia */
h2{font-size:27pt;line-height:1.04;letter-spacing:-.04em;margin:0 0 5mm;font-weight:850}
h3{font-size:12.5pt;letter-spacing:-.02em;margin:7mm 0 2mm}
.lead{font-size:13pt;line-height:1.5;color:#3a3a3c;margin:0 0 7mm}
.esc .lead{color:#c7c7cc}
.cap{font-size:8pt;font-weight:700;letter-spacing:.16em;color:#7c6cf0;margin-bottom:3mm}
/* abertura de capítulo */
.abre .num{font-size:150pt;font-weight:900;line-height:.8;letter-spacing:-.07em;background:linear-gradient(160deg,#a79bff,#4f3fd2);-webkit-background-clip:text;color:transparent;margin:4mm 0 8mm}
.abre h2{font-size:36pt}
.abre .ilu{position:absolute;left:22mm;right:22mm;bottom:28mm;height:92mm;border-radius:6mm;background-size:cover;background-position:center}
/* blocos */
.ilu-top{height:70mm;border-radius:5mm;background-size:cover;background-position:center;margin:0 0 8mm}
.grade3{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin:5mm 0}
.grade2{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:5mm 0}
.bloco{background:#fff;border-radius:4mm;padding:5mm;box-shadow:0 1px 0 rgba(0,0,0,.04),0 6px 18px rgba(0,0,0,.05)}
.bloco b{display:block;font-size:11pt;letter-spacing:-.02em;margin-bottom:1mm}
.bloco p{margin:0;font-size:9.5pt;color:#48484a;line-height:1.5}
.bloco .n{font-size:20pt;font-weight:900;color:#7c6cf0;letter-spacing:-.04em;line-height:1;margin-bottom:2mm}
.esc .bloco{background:#161618;box-shadow:none}.esc .bloco p{color:#aeaeb2}
.citacao{border-left:3px solid #7c6cf0;padding:1mm 0 1mm 6mm;margin:7mm 0;font-size:15pt;line-height:1.35;letter-spacing:-.02em;font-weight:600}
.ficha{display:grid;grid-template-columns:58mm 1fr;gap:8mm;align-items:center;margin:4mm 0}
.ficha img{width:58mm;height:58mm;border-radius:50%;box-shadow:0 10px 30px rgba(79,63,210,.3)}
table{width:100%;border-collapse:collapse;font-size:9.3pt;margin:3mm 0}
td,th{padding:2.6mm 2mm;text-align:left;vertical-align:top;border-bottom:1px solid #e5e2dc}
th{font-size:7.5pt;letter-spacing:.1em;color:#8e8e93;font-weight:700}
td:first-child{font-weight:800;color:#7c6cf0;width:12mm}
.linha{position:relative;margin:6mm 0 0 3mm;padding-left:9mm;border-left:2px solid #d6d1ff}
.linha div{position:relative;margin-bottom:6mm}
.linha div:before{content:"";position:absolute;left:-12.4mm;top:1.2mm;width:4.4mm;height:4.4mm;border-radius:50%;background:#7c6cf0;box-shadow:0 0 0 2mm #f7f5f1}
.linha b{display:block;font-size:11pt}.linha span{color:#48484a;font-size:9.6pt}
.linha em{font-style:normal;font-size:7.8pt;font-weight:700;color:#7c6cf0;letter-spacing:.08em}
.hora{display:flex;align-items:center;gap:6mm;padding:4mm 0;border-bottom:1px solid #e5e2dc}
.hora strong{font-size:22pt;letter-spacing:-.04em;width:28mm;font-variant-numeric:tabular-nums}
.barra{height:3mm;background:#e5e2dc;border-radius:2mm;overflow:hidden;margin:2mm 0 5mm}.barra i{display:block;height:100%;background:linear-gradient(90deg,#a79bff,#4f3fd2)}
.chk{display:flex;gap:4mm;align-items:flex-start;padding:3mm 0;border-bottom:1px solid #e5e2dc;font-size:10.5pt}
.chk i{flex:none;width:5mm;height:5mm;border:1.6px solid #7c6cf0;border-radius:1.4mm;margin-top:.8mm}
.final{display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.final h2{font-size:40pt}
.btn{display:inline-block;background:#f5f5f7;color:#000;font-weight:800;border-radius:99px;padding:3.5mm 8mm;font-size:11pt;margin-top:6mm}
"""


def _img(caminho):
    with open(caminho, "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode()


def montar_html(canal, plano, imgs):
    e = html.escape
    nome = e(canal["nome"])
    tema = e(canal["tema"])
    total = plano["total"]
    rod = lambda n, esc=False: f'<div class="rod"><span>{nome} · Guia da série</span><span>{n:02d}</span></div>'
    P = []
    P.append(f'''<section class="pg capa"><div class="arte" style="background-image:url({imgs["capa_arte"]})"></div><div class="veu"></div>
<div class="topo"><div class="marca">{LOGO.format(t=22)}umbra<small>AI</small></div><div class="ed">EDIÇÃO 1 · {total} DIAS</div></div>
<div class="txt"><h1>{nome}<span>O guia completo da série</span></h1><p>{tema}. Do primeiro Short ao canal monetizado: personagem, roteiros com gancho, agenda de postagens e o caminho até as 4.000 horas.</p>
<div class="autor"><img src="{imgs["avatar"]}">Por {nome} · produzido com UMBRA AI</div></div></section>''')
    P.append(f'''<section class="pg"><div class="cap">ANTES DE COMEÇAR</div><h2>Um canal que as pessoas voltam para assistir.</h2>
<p class="lead">Este guia mostra o método por trás de {nome}: uma série com um personagem fixo, episódios curtos e longos que se conectam, e uma rotina de postagem que trabalha por você.</p>
<div class="grade3"><div class="bloco"><div class="n">3</div><b>Shorts por dia</b><p>Ao meio-dia, às 15h e às 19h, em partes que pedem inscrição.</p></div>
<div class="bloco"><div class="n">1k</div><b>Inscritos</b><p>A primeira meta. Os Shorts trazem o público para o canal.</p></div>
<div class="bloco"><div class="n">4k</div><b>Horas assistidas</b><p>A segunda meta, somada com vídeos longos de até 20 minutos.</p></div></div>
<div class="citacao">"O público não volta pela história. Volta pelo personagem e pela pergunta que ficou no ar."</div>
<h3>O que tem aqui</h3>
<table>{''.join(f'<tr><td>{i + 1:02d}</td><td>{t}</td></tr>' for i, t in enumerate(["O canal e o personagem", "A temporada de " + str(total) + " dias", "Anatomia de um episódio", "Ganchos que prendem", "A agenda das 12h, 15h e 19h", "Capas e títulos", "O caminho até a monetização", "Checklist de publicação"]))}</table>
{rod(2)}</section>''')

    def abre(n, titulo, sub, arte):
        return f'''<section class="pg esc abre"><div class="cap">CAPÍTULO</div><div class="num">{n:02d}</div><h2>{titulo}</h2><p class="lead">{sub}</p>
<div class="ilu" style="background-image:url({arte})"></div>{rod(n * 2 + 1)}</section>'''

    P.append(abre(1, "O canal e o personagem", "Um rosto fixo dá consistência e faz o público criar vínculo.", imgs["arte1"]))
    P.append(f'''<section class="pg"><div class="cap">CAPÍTULO 01</div><h2>Conheça o protagonista.</h2>
<div class="ficha"><img src="{imgs["avatar"]}"><div><table><tr><th>CANAL</th><td style="color:#1d1d1f;width:auto">{nome}</td></tr><tr><th>TEMA</th><td style="color:#1d1d1f;width:auto">{tema}</td></tr>
<tr><th>IDIOMA</th><td style="color:#1d1d1f;width:auto">{e(canal.get("idioma", "pt"))}</td></tr><tr><th>FORMATO</th><td style="color:#1d1d1f;width:auto">Shorts 9:16 e vídeo longo 16:9</td></tr></table></div></div>
<div class="grade2"><div class="bloco"><b>Sempre o mesmo visual</b><p>Mesma roupa, mesmo acessório e a mesma forma de falar. É assim que o público reconhece o canal em meio segundo.</p></div>
<div class="bloco"><b>Uma vontade clara</b><p>Sobreviver, vencer, descobrir. Toda cena aproxima ou afasta o personagem do que ele quer.</p></div></div>
<div class="ilu-top" style="background-image:url({imgs["banner"]});height:62mm"></div>{rod(4)}</section>''')
    P.append(abre(2, "A temporada", f"Arcos de 10 dias, cada episódio terminando numa pergunta.", imgs["arte2"]))
    linhas = "".join(f'<tr><td>{x["numero"]:02d}</td><td>{e(x["titulo"])}</td><td style="color:#48484a;font-weight:400;width:auto">{e(x["gancho"])}</td></tr>' for x in plano["episodios"][:14])
    P.append(f'''<section class="pg"><div class="cap">CAPÍTULO 02</div><h2>Os primeiros 14 dias.</h2>
<p class="lead">Cada dia tem um acontecimento e um tipo de gancho diferente, para a série nunca ficar repetitiva.</p>
<table><tr><th>DIA</th><th>EPISÓDIO</th><th>GANCHO</th></tr>{linhas}</table>{rod(6)}</section>''')
    P.append(f'''<section class="pg"><div class="cap">CAPÍTULO 03</div><h2>Anatomia de um episódio.</h2>
<p class="lead">Cinco momentos, sempre na mesma ordem. É isso que segura a atenção até o fim.</p>
<div class="linha"><div><em>0 A 3 SEGUNDOS</em><b>Gancho</b><span>A frase mais forte do episódio, antes de qualquer apresentação.</span></div>
<div><em>3 A 30 SEGUNDOS</em><b>Promessa</b><span>O que vai acontecer hoje e o que está em risco.</span></div>
<div><em>MEIO</em><b>Tentativa e falha</b><span>O personagem tenta, algo dá errado e a barra de status cai.</span></div>
<div><em>VIRADA</em><b>Uma ideia ou um perigo novo</b><span>A história muda de direção.</span></div>
<div><em>FINAL</em><b>Cliffhanger</b><span>Termina numa pergunta que só o próximo dia responde.</span></div></div>
<h3>Ganchos que prendem</h3><div class="grade2">{''.join(f'<div class="bloco"><b>{e(g["nome"])}</b><p>{e(g["modelo"])}</p></div>' for g in series.GANCHOS[:6])}</div>{rod(7)}</section>''')
    P.append(f'''<section class="pg"><div class="cap">CAPÍTULO 04</div><h2>A agenda das 12h, 15h e 19h.</h2>
<p class="lead">Na fase 1, três Shorts por dia contam uma história em partes. Cada parte chama a próxima e pede inscrição.</p>
<div class="hora"><strong>12:00</strong><div><b>Parte 1</b><br><span style="color:#48484a">Gancho forte. Termina com "se inscreve pra ver a parte 2 às 15h".</span></div></div>
<div class="hora"><strong>15:00</strong><div><b>Parte 2</b><br><span style="color:#48484a">A história avança e chama a parte 3 às 19h.</span></div></div>
<div class="hora"><strong>19:00</strong><div><b>Parte 3</b><br><span style="color:#48484a">Final com uma frase para completar nos comentários.</span></div></div>
<div class="citacao" style="font-size:13pt">Depois dos mil inscritos, os mesmos horários passam a receber vídeos longos de até 20 minutos.</div>
<h3>Capas que fazem clicar</h3><div class="grade2"><div class="ilu-top" style="background-image:url({imgs["capa"]});height:50mm;margin:0"></div>
<div class="bloco"><b>A regra das três coisas</b><p>Título curto e grande, personagem com emoção clara e um círculo vermelho no detalhe que gera curiosidade. Nada além disso.</p></div></div>{rod(8)}</section>''')
    P.append(f'''<section class="pg"><div class="cap">CAPÍTULO 05</div><h2>O caminho até a monetização.</h2>
<p class="lead">O YouTube pede 1.000 inscritos e, além disso, 4.000 horas assistidas em 12 meses ou 10 milhões de visualizações de Shorts em 90 dias. Confira sempre a página oficial, porque as regras mudam.</p>
<b>Fase 1 · Inscritos com Shorts</b><div class="barra"><i style="width:35%"></i></div>
<b>Fase 2 · Horas com vídeos longos</b><div class="barra"><i style="width:12%"></i></div>
<div class="grade2"><div class="bloco"><b>A conta das horas</b><p>Com visualizações de 5 minutos em média, cerca de 48 mil visualizações de vídeos longos somam as 4.000 horas.</p></div>
<div class="bloco"><b>O que o YouTube não paga</b><p>Conteúdo repetitivo ou feito em massa sem variação. Cada episódio precisa de história própria e progresso do personagem.</p></div></div>
<h3>Checklist antes de publicar</h3>
{''.join(f'<div class="chk"><i></i>{t}</div>' for t in ["Gancho nos 3 primeiros segundos", "Contador do dia e barras de status corretos", "Legenda limpa e sem erros", "Capa com título curto, personagem e círculo", "Descrição com capítulos e link do episódio anterior", "Agendado no horário do público", "Pergunta ou frase para completar no final"])}
{rod(9)}</section>''')
    P.append(f'''<section class="pg esc final"><div class="marca" style="margin-bottom:14mm">{LOGO.format(t=30)}umbra<small>AI</small></div>
<h2>Agora é a sua vez de criar.</h2><p class="lead">Roteiro, animação, legenda, voz, capa e agenda: a UMBRA faz o trabalho pesado para você publicar todos os dias.</p>
<span class="btn">Crie o seu canal com a UMBRA</span>{rod(10)}</section>''')
    return f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(P)}</body></html>'


def gerar(canal, saida_pdf, mockup=True):
    cen = canal.get("cenario", "praia")
    plano = series.planejar_serie(canal["tema"], canal.get("total", 100), canal.get("idioma", "pt"), canal.get("fuso"))
    tmp = tempfile.mkdtemp(prefix="umbra_ebook_")
    j = lambda n: os.path.join(tmp, n)
    imgs = {
        "capa_arte": _img(kit.ilustracao(j("ca.png"), cen, "surpreso", "heroi", "surpreso", None, 1240, 1754, 0.7)),
        "arte1": _img(kit.ilustracao(j("a1.png"), cen, "falando", "heroi", "feliz", None, 1600, 900)),
        "arte2": _img(kit.ilustracao(j("a2.png"), "floresta" if cen == "praia" else "noite", "andando", "heroi", "neutro", "relogio", 1600, 900)),
        "banner": _img(kit.banner(j("b.png"), canal["nome"], canal.get("slogan", ""), cen)),
        "avatar": _img(kit.avatar(j("av.png"), estilo="raios")),
        "capa": _img(kit.capa(j("c.png"), "DIA 1", canal["nome"], cen, objeto="garrafa")),
    }
    h = j("ebook.html")
    with open(h, "w", encoding="utf-8") as f:
        f.write(montar_html(canal, plano, imgs))
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.goto("file://" + h)
        pg.pdf(path=saida_pdf, format="A4", print_background=True)
        if mockup:
            pg.set_viewport_size({"width": 794, "height": 1123})
            pg.screenshot(path=j("capa_pdf.png"), clip={"x": 0, "y": 0, "width": 794, "height": 1123})
        b.close()
    if mockup:
        kit.mockup_ebook(os.path.splitext(saida_pdf)[0] + "-mockup.png", j("capa_pdf.png"))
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
