"""Kit do canal: nomes, avatar, banner e capas (thumbnails) no estilo cartoon.

Uso:
  python -m umbra_motor.kit --nome "Dias Contados" --slogan "1 personagem · 100 dias · sobrevivência" \\
      --cenario praia --saida kit/
"""
import argparse
import math
import os
import random

import cairo

from . import boneco, cenarios, personagem, objetos

NOMES = {
    "pt": (["Dias Contados", "Sobreviver Até o Fim", "100 Dias Em", "Contagem Final", "Último Dia",
            "Diário de Sobrevivência", "Dia Após Dia", "Sozinho Em"],
           ["Ilha", "Cidade Zumbi", "Neve", "Deserto", "Floresta", "Espaço"]),
    "en": (["Days Counted", "Survive Until The End", "100 Days In", "Final Countdown", "Last Day",
            "Survival Diary", "Day After Day", "Alone In"],
           ["Island", "Zombie City", "Snow", "Desert", "Forest", "Space"]),
    "es": (["Días Contados", "Sobrevivir Hasta El Final", "100 Días En", "Cuenta Final", "Último Día",
            "Diario De Supervivencia", "Día Tras Día", "Solo En"],
           ["La Isla", "Ciudad Zombi", "La Nieve", "El Desierto", "La Selva", "El Espacio"]),
}


def sugerir_nomes(idioma="pt", cenario=None, n=8, semente=None):
    base, lugares = NOMES.get(idioma, NOMES["pt"])
    rnd = random.Random(semente)
    mapa = {"praia": 0, "ilha": 0, "cidade_zumbi": 1, "neve": 2, "deserto": 3, "floresta": 4, "espaco": 5}
    lugar = lugares[mapa.get(cenario, 0)]
    out = []
    for b in base:
        out.append(f"{b} {lugar}" if b.endswith(("Em", "In", "En")) else b)
    rnd.shuffle(out)
    return out[:n]


def _texto_contorno(ctx, txt, x, y, tam, cor=(1, 1, 1), contorno=(0.03, 0.03, 0.04), centro=False, borda=0.14):
    ctx.select_font_face("Inter", 0, 1)
    ctx.set_font_size(tam)
    e = ctx.text_extents(txt)
    if centro:
        x -= e.x_advance / 2
    ctx.move_to(x, y)
    ctx.text_path(txt)
    ctx.set_line_join(1)
    ctx.set_source_rgb(*contorno)
    ctx.set_line_width(tam * borda)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*cor)
    ctx.fill()
    return e.x_advance


def _caber(ctx, txt, tam, larg):
    ctx.select_font_face("Inter", 0, 1)
    while tam > 20:
        ctx.set_font_size(tam)
        if ctx.text_extents(txt).x_advance <= larg:
            return tam
        tam -= 4
    return tam


def _raios(ctx, W, H, cx, cy, c1, c2, n=20):
    ctx.rectangle(0, 0, W, H)
    ctx.set_source_rgb(*c1)
    ctx.fill()
    for i in range(n):
        a = i * 2 * math.pi / n
        ctx.move_to(cx, cy)
        ctx.arc(cx, cy, max(W, H) * 1.5, a, a + math.pi / n)
        ctx.close_path()
        ctx.set_source_rgb(*c2)
        ctx.fill()


def _personagem(ctx, x, chao, s, pose="em_pe", traje="heroi", emocao="feliz", olhar=-1, t=0.5):
    tr = personagem.ELENCO.get(traje, traje) if isinstance(traje, str) else traje
    p = boneco.pose_animada(pose, t)
    y = chao - (personagem.COXA + personagem.CANELA) * s * 0.97
    personagem.desenhar(ctx, x, y, s, p, tr, emocao, olhar, 0)


def avatar(caminho, traje="heroi", cor=(0.25, 0.55, 0.95), tam=800):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, tam, tam)
    ctx = cairo.Context(s)
    _raios(ctx, tam, tam, tam / 2, tam * 0.45, cor, tuple(min(1, c + 0.12) for c in cor))
    _personagem(ctx, tam * 0.5, tam * 1.55, tam / 300, "em_pe", traje, "feliz", 0)
    s.write_to_png(caminho)
    return caminho


def banner(caminho, nome, slogan="", cenario="praia", traje="heroi", W=2560, H=1440):
    """Banner do YouTube. A área segura (visível em todos os aparelhos) é 1546x423 no centro."""
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(s)
    cenarios.CATALOGO.get(cenario, cenarios.praia)(ctx, W, H, 0.8, random.Random(3))
    sx, sy, sw, sh = (W - 1546) / 2, (H - 423) / 2, 1546, 423
    tam = _caber(ctx, nome.upper(), 150, sw * 0.72)
    _texto_contorno(ctx, nome.upper(), sx + sw * 0.36, sy + sh * 0.52, tam, centro=True)
    if slogan:
        ctx.select_font_face("Inter", 0, 1)
        ctx.set_font_size(40)
        w = ctx.text_extents(slogan.upper()).x_advance
        px, py = sx + sw * 0.36 - w / 2 - 22, sy + sh * 0.64
        ctx.rectangle(px, py, w + 44, 62)
        ctx.set_source_rgb(0.82, 0.16, 0.16)
        ctx.fill()
        ctx.set_source_rgb(1, 1, 1)
        ctx.move_to(px + 22, py + 45)
        ctx.show_text(slogan.upper())
    _personagem(ctx, sx + sw * 0.86, sy + sh + 330, 1.75, "em_pe", traje, "feliz", -1)
    s.write_to_png(caminho)
    return caminho


def capa(caminho, titulo="DIA 1", subtitulo=None, cenario="praia", traje="heroi", emocao="surpreso",
         pose="surpreso", objeto=None, circulo=True, W=1280, H=720, vertical=False):
    """Thumbnail: título grande com contorno, personagem grande e círculo vermelho no detalhe."""
    if vertical:
        W, H = 1080, 1920
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(s)
    cenarios.CATALOGO.get(cenario, cenarios.praia)(ctx, W, H, 0.6, random.Random(9))
    if objeto in objetos.CATALOGO:
        ox, oy = (W * 0.27, H * 0.66) if not vertical else (W * 0.3, H * 0.62)
        tema = dict(tinta=(0.05, 0.05, 0.06), papel=(1, 1, 1), papel2=(0.96, 0.96, 0.96), destaque=(1, 0.8, 0.2),
                    fonte="Inter", linha=7)
        ctx.save()
        ctx.translate(ox, oy)
        ctx.scale(0.75, 0.75)
        ctx.set_line_width(7)
        objetos.CATALOGO[objeto](ctx, tema, 1.0, 0.5)
        ctx.restore()
        if circulo:
            ctx.save()
            ctx.translate(ox, oy)
            ctx.scale(1, 0.85)
            ctx.arc(0, 0, 150, 0, 2 * math.pi)
            ctx.restore()
            ctx.set_source_rgb(0.9, 0.12, 0.12)
            ctx.set_line_width(12)
            ctx.stroke()
    esc = (H / 720) * (1.7 if not vertical else 1.0)
    px = W * 0.74 if not vertical else W * 0.62
    _personagem(ctx, px, H + (150 if not vertical else 120) * esc, esc, pose, traje, emocao, -1)
    tam = _caber(ctx, titulo.upper(), 170 if not vertical else 190, W * (0.6 if not vertical else 0.9))
    _texto_contorno(ctx, titulo.upper(), W * 0.04, H * (0.24 if not vertical else 0.15), tam)
    if subtitulo:
        ctx.select_font_face("Inter", 0, 1)
        ctx.set_font_size(40 if not vertical else 54)
        w = ctx.text_extents(subtitulo.upper()).x_advance
        y = H * (0.3 if not vertical else 0.18)
        ctx.rectangle(W * 0.04, y, w + 40, 60 if not vertical else 78)
        ctx.set_source_rgb(0.82, 0.16, 0.16)
        ctx.fill()
        ctx.set_source_rgb(1, 1, 1)
        ctx.move_to(W * 0.04 + 20, y + (44 if not vertical else 58))
        ctx.show_text(subtitulo.upper())
    s.write_to_png(caminho)
    return caminho


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.kit")
    ap.add_argument("--nome", help="nome do canal (vazio = sugere)")
    ap.add_argument("--slogan", default="")
    ap.add_argument("--cenario", default="praia")
    ap.add_argument("--traje", default="heroi")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--saida", default="kit")
    a = ap.parse_args(argv)
    os.makedirs(a.saida, exist_ok=True)
    nomes = sugerir_nomes(a.idioma, a.cenario)
    nome = a.nome or nomes[0]
    print("Sugestões de nome:", ", ".join(nomes))
    avatar(os.path.join(a.saida, "avatar.png"), a.traje)
    banner(os.path.join(a.saida, "banner.png"), nome, a.slogan, a.cenario, a.traje)
    capa(os.path.join(a.saida, "capa-dia-1.png"), "DIA 1", nome, a.cenario, a.traje, objeto="garrafa")
    capa(os.path.join(a.saida, "capa-short.png"), "100 DIAS", nome, a.cenario, a.traje, objeto="fogueira", vertical=True)
    print("Kit salvo em", a.saida)


if __name__ == "__main__":
    main()
