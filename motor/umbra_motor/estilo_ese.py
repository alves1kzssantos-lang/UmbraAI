"""Estilo "E se?" para capas e personagens: cabeça redonda clara com topete, olhos expressivos,
moletom colorido, fundo com profundidade (desfocado), raios de velocidade, número gigante com contorno
e capa dividida (antes x depois). Feito para competir com as capas dos canais "E se" mais vistos."""
import io
import math
import os
import random
import re
import shutil
import subprocess

import cairo

from . import boneco, cenarios

PELE = (0.98, 0.93, 0.86)
TINTA = (0.08, 0.07, 0.07)
MOLETONS = {"amarelo": (0.98, 0.74, 0.12), "vermelho": (0.86, 0.17, 0.17), "azul": (0.2, 0.45, 0.9),
            "verde": (0.22, 0.68, 0.4), "roxo": (0.52, 0.36, 0.92), "preto": (0.13, 0.13, 0.15)}
EXPRESSOES = ("confiante", "surpreso", "bravo", "feliz", "triste", "pensando", "bobo")


def garantir_fonte():
    """Anton (condensada e pesada, padrão das capas virais). Instala a partir do woff2 dos modelos se faltar."""
    if b"Anton" in subprocess.run(["fc-list", ":family"], capture_output=True).stdout:
        return "Anton"
    origem = os.path.join(os.path.dirname(__file__), "..", "templates_html", "fonts", "anton.woff2")
    destino = os.path.expanduser("~/.local/share/fonts/Anton-Regular.ttf")
    try:
        from fontTools.ttLib import TTFont
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        f = TTFont(origem)
        f.flavor = None
        f.save(destino)
        if shutil.which("fc-cache"):
            subprocess.run(["fc-cache", "-f"], capture_output=True)
        return "Anton"
    except Exception:
        return "Inter"


def _clareia(c, k):
    return tuple(min(1, x + (1 - x) * k) for x in c)


def _escurece(c, k):
    return tuple(x * (1 - k) for x in c)


def _ponto(x, y, a, l):
    r = math.radians(a)
    return x + math.sin(r) * l, y + math.cos(r) * l


def personagem(ctx, x, chao, s, pose="em_pe", moletom="amarelo", expressao="confiante", olhar=1, t=0.5, cabelo=TINTA):
    """Corpo de moletom, cabeça redonda grande. (x, chao) = pés no chão."""
    p = boneco.pose_animada(pose, t)
    cor = MOLETONS.get(moletom, moletom) if isinstance(moletom, str) else moletom
    calca = (0.16, 0.18, 0.24)
    coxa, canela, torso, rcab = 62 * s, 60 * s, 118 * s, 78 * s
    y = chao - (coxa + canela) * 0.97 + boneco.pulo(pose, t) * s
    ctx.save()
    ctx.set_line_cap(1)
    ctx.set_line_join(1)

    def tubo(pts, w, c):
        for ww, cc in ((w + 6 * s, TINTA), (w, c)):
            ctx.set_line_width(ww)
            ctx.set_source_rgb(*cc)
            ctx.move_to(*pts[0])
            for q in pts[1:]:
                ctx.line_to(*q)
            ctx.stroke()

    for a1, a2 in ((p["pa"], p["ja"]), (p["pb"], p["jb"])):
        j = _ponto(x, y, a1, coxa)
        pe = _ponto(j[0], j[1], a1 + a2, canela)
        tubo([(x, y), j, pe], 30 * s, calca)
        ctx.save()
        ctx.translate(pe[0] + 10 * s * olhar, pe[1] + 6 * s)
        ctx.scale(1, 0.55)
        ctx.arc(0, 0, 22 * s, 0, 2 * math.pi)
        ctx.restore()
        ctx.set_source_rgb(0.95, 0.95, 0.96)
        ctx.fill_preserve()
        ctx.set_source_rgb(*TINTA)
        ctx.set_line_width(4 * s)
        ctx.stroke()
    tr = math.radians(p["tronco"])
    ombro = (x + math.sin(tr) * torso * 0.82, y - math.cos(tr) * torso * 0.82)
    pesc = (x + math.sin(tr) * torso, y - math.cos(tr) * torso)

    def braco(a1, a2):
        c = _ponto(ombro[0], ombro[1], a1, 56 * s)
        m = _ponto(c[0], c[1], a1 + a2, 54 * s)
        tubo([ombro, c, m], 30 * s, cor)
        ctx.arc(m[0], m[1], 15 * s, 0, 2 * math.pi)
        ctx.set_source_rgb(*PELE)
        ctx.fill_preserve()
        ctx.set_source_rgb(*TINTA)
        ctx.set_line_width(4 * s)
        ctx.stroke()

    braco(p["ba"], p["aa"])
    # moletom
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(tr)
    w0, w1, h = 58 * s, 62 * s, torso
    ctx.move_to(-w0, -h + 18 * s)
    ctx.curve_to(-w0, -h - 8 * s, w0, -h - 8 * s, w0, -h + 18 * s)
    ctx.line_to(w1, 6 * s)
    ctx.curve_to(w1, 22 * s, -w1, 22 * s, -w1, 6 * s)
    ctx.close_path()
    g = cairo.LinearGradient(-w1, -h, w1, 0)
    g.add_color_stop_rgb(0, *_clareia(cor, 0.22))
    g.add_color_stop_rgb(1, *_escurece(cor, 0.18))
    ctx.set_source(g)
    ctx.fill_preserve()
    ctx.set_source_rgb(*TINTA)
    ctx.set_line_width(5 * s)
    ctx.stroke()
    # bolso canguru e capuz
    ctx.move_to(-34 * s, -22 * s)
    ctx.curve_to(-30 * s, -50 * s, 30 * s, -50 * s, 34 * s, -22 * s)
    ctx.line_to(30 * s, 4 * s)
    ctx.line_to(-30 * s, 4 * s)
    ctx.close_path()
    ctx.set_source_rgb(*_escurece(cor, 0.1))
    ctx.fill_preserve()
    ctx.set_source_rgb(*TINTA)
    ctx.set_line_width(3.5 * s)
    ctx.stroke()
    ctx.save()
    ctx.translate(0, -h + 6 * s)
    ctx.scale(1, 0.42)
    ctx.arc(0, 0, 50 * s, 0, 2 * math.pi)
    ctx.restore()
    ctx.set_source_rgb(*_escurece(cor, 0.22))
    ctx.fill_preserve()
    ctx.set_source_rgb(*TINTA)
    ctx.set_line_width(4 * s)
    ctx.stroke()
    for dx in (-12, 12):
        ctx.move_to(dx * s, -h + 18 * s)
        ctx.line_to(dx * s * 1.2, -h + 52 * s)
    ctx.set_source_rgb(0.97, 0.97, 0.97)
    ctx.set_line_width(4 * s)
    ctx.stroke()
    ctx.restore()
    braco(p["bb"], p["ab"])
    # cabeça
    ch = math.radians(p["tronco"] + p["cabeca"] * 0.5)
    cx, cy = pesc[0] + math.sin(ch) * rcab * 0.85, pesc[1] - math.cos(ch) * rcab * 0.85
    _cabeca(ctx, cx, cy, rcab, s, expressao, olhar, cabelo)
    ctx.restore()


def _cabeca(ctx, cx, cy, r, s, expr, olhar, cabelo):
    g = cairo.RadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.15, cx, cy, r * 1.05)
    g.add_color_stop_rgb(0, 1, 0.98, 0.95)
    g.add_color_stop_rgb(0.75, *PELE)
    g.add_color_stop_rgb(1, *_escurece(PELE, 0.12))
    ctx.arc(cx, cy, r, 0, 2 * math.pi)
    ctx.set_source(g)
    ctx.fill_preserve()
    ctx.set_source_rgb(*TINTA)
    ctx.set_line_width(5 * s)
    ctx.stroke()
    # topete: três mechas curvas saindo do alto da cabeça
    ctx.set_source_rgb(*cabelo)
    for dx, alt, inc in ((-10, 40, -14), (4, 52, 6), (18, 38, 22)):
        bx, by = cx + dx * s, cy - r + 8 * s
        ctx.move_to(bx - 11 * s, by)
        ctx.curve_to(bx - 8 * s, by - alt * 0.6 * s, bx + inc * 0.5 * s, by - alt * s, bx + inc * s, by - alt * s)
        ctx.curve_to(bx + inc * 0.3 * s, by - alt * 0.55 * s, bx + 10 * s, by - 12 * s, bx + 11 * s, by)
        ctx.close_path()
        ctx.fill()
    ox = olhar * 10 * s
    olhos = {"confiante": (13, 9, 0.55), "surpreso": (15, 18, 1.0), "bravo": (13, 11, 0.8), "feliz": (13, 12, 0.0),
             "triste": (12, 12, 0.85), "pensando": (12, 12, 0.7), "bobo": (16, 17, 1.0)}[expr if expr in EXPRESSOES else "confiante"]
    rx, ry, aberto = olhos
    for lado in (-1, 1):
        ex, ey = cx + lado * 27 * s + ox, cy - 2 * s
        if expr == "feliz":
            ctx.arc(ex, ey + 4 * s, 12 * s, math.pi * 1.1, math.pi * 1.9)
            ctx.set_line_width(6 * s)
            ctx.set_source_rgb(*TINTA)
            ctx.stroke()
        else:
            ctx.save()
            ctx.translate(ex, ey)
            ctx.scale(rx * s, ry * s)
            ctx.arc(0, 0, 1, 0, 2 * math.pi)
            ctx.restore()
            ctx.set_source_rgb(*TINTA)
            ctx.fill()
            ctx.arc(ex - 4 * s + olhar * 3 * s, ey - ry * 0.35 * s, 3.6 * s, 0, 2 * math.pi)
            ctx.set_source_rgb(1, 1, 1)
            ctx.fill()
            if expr == "bobo":  # olho branco com pupila pequena, cada uma para um lado
                ctx.save()
                ctx.translate(ex, ey)
                ctx.scale(rx * s, ry * s)
                ctx.arc(0, 0, 1, 0, 2 * math.pi)
                ctx.restore()
                ctx.set_source_rgb(1, 1, 1)
                ctx.fill()
                ctx.save()
                ctx.translate(ex, ey)
                ctx.scale(rx * s, ry * s)
                ctx.arc(0, 0, 1, 0, 2 * math.pi)
                ctx.restore()
                ctx.set_source_rgb(*TINTA)
                ctx.set_line_width(4 * s)
                ctx.stroke()
                ctx.arc(ex - lado * 5 * s, ey + 3 * s, 5.5 * s, 0, 2 * math.pi)
                ctx.fill()
            elif expr in ("confiante", "bravo", "triste") and aberto < 1:  # pálpebra de cima
                ctx.save()
                ctx.translate(ex, ey)
                ctx.scale(rx * s, ry * s)
                ctx.arc(0, 0, 1.08, 0, 2 * math.pi)
                ctx.restore()
                ctx.clip()
                corte = ey - ry * s * (aberto - 0.25) if expr != "bravo" else None
                if expr == "bravo":  # pálpebra inclinada para dentro
                    ctx.move_to(ex - rx * s * 1.2, ey - ry * s * (0.2 if lado > 0 else 1.2))
                    ctx.line_to(ex + rx * s * 1.2, ey - ry * s * (1.2 if lado > 0 else 0.2))
                else:
                    ctx.move_to(ex - rx * s * 1.2, corte)
                    ctx.line_to(ex + rx * s * 1.2, corte)
                ctx.line_to(ex + rx * s * 1.2, ey - ry * s * 2)
                ctx.line_to(ex - rx * s * 1.2, ey - ry * s * 2)
                ctx.close_path()
                ctx.set_source_rgb(*PELE)
                ctx.fill_preserve()
                ctx.set_source_rgb(*TINTA)
                ctx.set_line_width(4.5 * s)
                ctx.stroke()
                ctx.reset_clip()
        # sobrancelha
        incl = {"confiante": -0.18 * lado, "bravo": 0.42 * lado, "surpreso": -0.1 * lado, "triste": -0.38 * lado,
                "pensando": (0.25 if lado < 0 else -0.2), "feliz": -0.12 * lado, "bobo": (-0.3 if lado < 0 else 0.15)}[expr if expr in EXPRESSOES else "confiante"]
        ctx.save()
        ctx.translate(ex, ey - (30 if expr == "surpreso" else 24) * s)
        ctx.rotate(incl)
        ctx.move_to(-13 * s, 0)
        ctx.line_to(13 * s, 0)
        ctx.set_line_width(6.5 * s)
        ctx.set_source_rgb(*TINTA)
        ctx.stroke()
        ctx.restore()
    my = cy + 34 * s
    ctx.set_source_rgb(*TINTA)
    ctx.set_line_width(5 * s)
    if expr == "bobo":  # boca aberta torta com língua
        ctx.save()
        ctx.translate(cx + ox, my + 2 * s)
        ctx.rotate(-0.15)
        ctx.scale(1.3, 0.8)
        ctx.arc(0, 0, 12 * s, 0, 2 * math.pi)
        ctx.restore()
        ctx.fill()
        ctx.arc(cx + ox + 3 * s, my + 8 * s, 6 * s, 0, 2 * math.pi)
        ctx.set_source_rgb(0.92, 0.42, 0.45)
        ctx.fill()
    elif expr == "surpreso":
        ctx.save()
        ctx.translate(cx + ox, my)
        ctx.scale(1, 1.25)
        ctx.arc(0, 0, 9 * s, 0, 2 * math.pi)
        ctx.restore()
        ctx.fill()
    elif expr == "triste":
        ctx.arc(cx + ox, my + 12 * s, 13 * s, math.pi * 1.2, math.pi * 1.8)
        ctx.stroke()
    elif expr == "bravo":
        ctx.move_to(cx + ox - 14 * s, my + 2 * s)
        ctx.line_to(cx + ox + 14 * s, my - 2 * s)
        ctx.stroke()
    elif expr == "feliz":
        ctx.move_to(cx + ox - 20 * s, my - 6 * s)
        ctx.curve_to(cx + ox - 10 * s, my + 14 * s, cx + ox + 10 * s, my + 14 * s, cx + ox + 20 * s, my - 6 * s)
        ctx.close_path()
        ctx.fill()
    else:  # sorriso de canto (confiante / pensando)
        ctx.move_to(cx + ox - 16 * s, my)
        ctx.curve_to(cx + ox - 4 * s, my + 8 * s, cx + ox + 12 * s, my + 4 * s, cx + ox + 20 * s, my - 8 * s)
        ctx.stroke()


# ---------- fundo com profundidade, raios e textos ----------
def _desfocar(surface, raio):
    from PIL import Image, ImageFilter
    buf = io.BytesIO()
    surface.write_to_png(buf)
    im = Image.open(io.BytesIO(buf.getvalue())).filter(ImageFilter.GaussianBlur(raio))
    im = im.point(lambda v: min(255, int(v * 1.04)))
    out = io.BytesIO()
    im.save(out, "PNG")
    out.seek(0)
    return cairo.ImageSurface.create_from_png(out)


def fundo(W, H, cenario="cidade", desfoque=9, t=0.6):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(s)
    chao = cenarios.CATALOGO.get(cenario, cenarios.cidade)(c, W, H, t, random.Random(4))
    return (_desfocar(s, desfoque) if desfoque else s), chao


def raios_velocidade(ctx, W, H, cx, cy, n=46, semente=3, alfa=0.85):
    rnd = random.Random(semente)
    for i in range(n):
        a = rnd.uniform(0, 2 * math.pi)
        r0 = rnd.uniform(0.32, 0.5) * max(W, H)
        r1 = max(W, H) * 1.1
        larg = rnd.uniform(0.004, 0.012)
        ctx.move_to(cx + math.cos(a) * r0, cy + math.sin(a) * r0)
        ctx.line_to(cx + math.cos(a - larg) * r1, cy + math.sin(a - larg) * r1)
        ctx.line_to(cx + math.cos(a + larg) * r1, cy + math.sin(a + larg) * r1)
        ctx.close_path()
        ctx.set_source_rgba(1, 1, 1, alfa * rnd.uniform(0.5, 1))
        ctx.fill()


def texto_gigante(ctx, txt, cx, y, larg_max, tam=230, fonte=None, cor=(1, 1, 1)):
    fonte = fonte or garantir_fonte()
    ctx.select_font_face(fonte, 0, 0 if fonte == "Anton" else 1)
    while tam > 40:
        ctx.set_font_size(tam)
        e = ctx.text_extents(txt)
        if e.width <= larg_max:
            break
        tam -= 6
    x = cx - e.width / 2 - e.x_bearing
    for dx, dy, a in ((10, 12, 0.45),):  # sombra
        ctx.move_to(x + dx, y + dy)
        ctx.text_path(txt)
        ctx.set_source_rgba(0, 0, 0, a)
        ctx.fill()
    ctx.move_to(x, y)
    ctx.text_path(txt)
    ctx.set_line_join(1)
    ctx.set_source_rgb(0.02, 0.02, 0.03)
    ctx.set_line_width(tam * 0.16)
    ctx.stroke_preserve()
    ctx.set_source_rgb(*cor)
    ctx.fill()
    return tam


def capa(caminho, texto="150 KM/H", cenario="cidade", moletom="amarelo", expressao="confiante", pose="em_pe",
         efeito="raios", W=1280, H=720, aura=None, cor_texto=(1, 1, 1), escuro=False):
    """Capa estilo "E se?": fundo desfocado, raios, personagem grande no centro e texto gigante no topo."""
    bg, _ = fundo(W, H, cenario)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(s)
    ctx.set_source_surface(bg, 0, 0)
    ctx.paint()
    v = cairo.RadialGradient(W / 2, H * 0.55, H * 0.2, W / 2, H * 0.55, W * 0.75)
    v.add_color_stop_rgba(0, 0, 0, 0, 0)
    v.add_color_stop_rgba(1, 0, 0, 0, 0.45)
    ctx.set_source(v)
    ctx.paint()
    if escuro:
        ctx.set_source_rgba(0.02, 0.02, 0.05, 0.5)
        ctx.paint()
    if efeito == "raios":
        raios_velocidade(ctx, W, H, W / 2, H * 0.62, alfa=0.45 if escuro else 0.85)
    if aura:
        for k in range(10, 0, -1):
            ctx.arc(W * 0.33, H * 0.62, 18 * k, 0, 2 * math.pi)
            ctx.set_source_rgba(*aura, 0.05)
            ctx.fill()
    personagem(ctx, W / 2, H * 1.38, H / 400, pose, moletom, expressao, -1)
    texto_gigante(ctx, texto.upper(), W / 2, H * 0.26, W * 0.86, 190, cor=cor_texto)
    s.write_to_png(caminho)
    return caminho


def capa_dividida(caminho, esquerda="QI 50", direita="QI 12.800", cen_e="casa", cen_d="espaco", moletom="amarelo",
                  W=1280, H=720, cor_texto=(1, 1, 1), escuro=False):
    """Capa antes x depois: duas cenas, o mesmo personagem com expressões opostas."""
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(s)
    for lado, (txt, cen, expr, pose) in enumerate(((esquerda, cen_e, "bobo", "surpreso"), (direita, cen_d, "confiante", "bracos_cruzados"))):
        x0 = lado * W / 2
        bg, _ = fundo(W // 2, H, cen, 7)
        ctx.save()
        ctx.rectangle(x0, 0, W / 2, H)
        ctx.clip()
        ctx.set_source_surface(bg, x0, 0)
        ctx.paint()
        if lado == 1:
            g = cairo.RadialGradient(x0 + W * 0.25, H * 0.62, 10, x0 + W * 0.25, H * 0.62, H * 0.45)
            g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.85)
            g.add_color_stop_rgba(0.35, 0.4, 0.75, 1, 0.45)
            g.add_color_stop_rgba(1, 0.2, 0.4, 1, 0)
            ctx.set_source(g)
            ctx.paint()
        personagem(ctx, x0 + W * 0.25, H * 1.36, H / 420, pose, moletom, expr, 1 if lado == 0 else -1)
        if escuro:
            ctx.set_source_rgba(0.02, 0.02, 0.05, 0.45)
            ctx.paint()
        texto_gigante(ctx, txt.upper(), x0 + W * 0.25, H * 0.25, W * 0.44, 170, cor=cor_texto if lado else (1, 1, 1))
        ctx.restore()
    ctx.rectangle(W / 2 - 4, 0, 8, H)
    ctx.set_source_rgb(1, 1, 1)
    ctx.fill()
    s.write_to_png(caminho)
    return caminho


def avatar(caminho, moletom="amarelo", cor_fundo=(0.98, 0.78, 0.15), expressao="confiante", tam=800):
    """Foto de perfil: rosto grande do personagem sobre cor forte com raios (lê bem em 48 px)."""
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, tam, tam)
    ctx = cairo.Context(s)
    g = cairo.RadialGradient(tam / 2, tam / 2, tam * 0.1, tam / 2, tam / 2, tam * 0.75)
    g.add_color_stop_rgb(0, *_clareia(cor_fundo, 0.35))
    g.add_color_stop_rgb(1, *_escurece(cor_fundo, 0.3))
    ctx.set_source(g)
    ctx.paint()
    raios_velocidade(ctx, tam, tam, tam / 2, tam / 2, 36, 7, 0.35)
    personagem(ctx, tam / 2, tam * 1.76, tam / 250, "em_pe", moletom, expressao, -1)
    s.write_to_png(caminho)
    return caminho


def _pilula(ctx, W, y, txt, cor, tinta=TINTA, tam=54):
    ctx.select_font_face("Inter", 0, 1)
    ctx.set_font_size(tam)
    e = ctx.text_extents(txt)
    px, r = W / 2 - e.width / 2 - 34, tam * 0.74
    ctx.new_path()
    ctx.arc(px + r, y + r, r, math.pi / 2, 3 * math.pi / 2)
    ctx.arc(px + e.width + 68 - r, y + r, r, -math.pi / 2, math.pi / 2)
    ctx.close_path()
    ctx.set_source_rgb(*cor)
    ctx.fill()
    ctx.move_to(W / 2 - e.width / 2 - e.x_bearing, y + r + tam * 0.36)
    ctx.set_source_rgb(*tinta)
    ctx.show_text(txt)


ESTILOS_BANNER = ("raios", "faixa", "noite", "dividido")


def banner(caminho, nome, slogan="", moletom="amarelo", cenario="cidade", W=2560, H=1440, estilo="raios",
           cenario2="espaco", cor_texto=(1, 1, 1)):
    """Banner 2560x1440 com tudo importante dentro da área segura do YouTube (1546x423 no centro).
    Estilos: raios (cena desfocada + raios), faixa (cor chapada + elenco colorido), noite (escuro, título
    com brilho, para mistério/terror) e dividido (duas cenas, antes x depois)."""
    cor = MOLETONS.get(moletom, moletom) if isinstance(moletom, str) else moletom
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(s)
    y0, y1 = (H - 423) / 2, (H + 423) / 2
    esq, dir_ = ("surpreso", "bobo"), ("bracos_cruzados", "confiante")
    if estilo == "faixa":
        g = cairo.LinearGradient(0, 0, W, H)
        g.add_color_stop_rgb(0, *_clareia(cor, 0.15))
        g.add_color_stop_rgb(1, *_escurece(cor, 0.25))
        ctx.set_source(g)
        ctx.paint()
        for k in range(0, W + H, 90):  # listras diagonais sutis
            ctx.move_to(k, 0)
            ctx.line_to(k - H, H)
            ctx.line_to(k - H + 34, H)
            ctx.line_to(k + 34, 0)
            ctx.set_source_rgba(1, 1, 1, 0.06)
            ctx.fill()
        elenco = [("vermelho", "bravo", "em_pe"), ("azul", "feliz", "comemorando"), ("verde", "surpreso", "surpreso"),
                  ("roxo", "pensando", "pensando")]
        for k, (c2, ex, po) in enumerate(elenco):
            lado = -1 if k < 2 else 1
            x = W / 2 + lado * (650 + (k % 2) * 190)
            personagem(ctx, x, y1 + 320, 423 / 340, po, c2 if c2 != moletom else "preto", ex, -lado)
        texto_gigante(ctx, nome.upper(), W / 2, y0 + 262, 860, 270)
        if slogan:
            _pilula(ctx, W, y0 + 300, slogan, (0.06, 0.06, 0.07), (1, 1, 1))
    elif estilo == "noite":
        bg, _ = fundo(W, H, cenario, 10)
        ctx.set_source_surface(bg, 0, 0)
        ctx.paint()
        ctx.set_source_rgba(0.02, 0.02, 0.05, 0.62)
        ctx.paint()
        v = cairo.RadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.55)
        v.add_color_stop_rgba(0, *cor, 0.32)
        v.add_color_stop_rgba(1, 0, 0, 0, 0)
        ctx.set_source(v)
        ctx.paint()
        personagem(ctx, W / 2 - 620, y1 + 250, 423 / 300, "pensando", "preto", "pensando", 1)
        personagem(ctx, W / 2 + 620, y1 + 250, 423 / 300, "surpreso", "preto", "surpreso", -1)
        for k in range(6, 0, -1):  # brilho atrás do título
            ctx.save()
            ctx.translate(W / 2, y0 + 190)
            ctx.scale(1, 0.32)
            ctx.arc(0, 0, 90 * k, 0, 2 * math.pi)
            ctx.restore()
            ctx.set_source_rgba(*cor, 0.05)
            ctx.fill()
        texto_gigante(ctx, nome.upper(), W / 2, y0 + 262, 900, 270, cor=cor_texto)
        if slogan:
            _pilula(ctx, W, y0 + 300, slogan, (0.95, 0.95, 0.96))
    elif estilo == "dividido":
        for lado, cen in enumerate((cenario, cenario2)):
            bg, _ = fundo(W // 2, H, cen, 10)
            ctx.set_source_surface(bg, lado * W / 2, 0)
            ctx.paint()
        ctx.set_source_rgba(0, 0, 0, 0.22)
        ctx.paint()
        ctx.move_to(W / 2 - 60, 0)
        ctx.line_to(W / 2 + 60, 0)
        ctx.line_to(W / 2 - 20, H)
        ctx.line_to(W / 2 - 140, H)
        ctx.close_path()
        ctx.set_source_rgb(*cor)
        ctx.fill()
        personagem(ctx, W / 2 - 620, y1 + 250, 423 / 300, *esq[:1], moletom, esq[1], 1)
        personagem(ctx, W / 2 + 620, y1 + 250, 423 / 300, *dir_[:1], moletom, dir_[1], -1)
        texto_gigante(ctx, nome.upper(), W / 2, y0 + 262, 900, 270, cor=cor_texto)
        if slogan:
            _pilula(ctx, W, y0 + 300, slogan, cor)
    else:
        bg, _ = fundo(W, H, cenario, 12)
        ctx.set_source_surface(bg, 0, 0)
        ctx.paint()
        ctx.set_source_rgba(0, 0, 0, 0.28)
        ctx.paint()
        raios_velocidade(ctx, W, H, W / 2, H / 2, 70, 11, 0.5)
        personagem(ctx, W / 2 - 620, y1 + 250, 423 / 300, esq[0], moletom, esq[1], 1)
        personagem(ctx, W / 2 + 620, y1 + 250, 423 / 300, dir_[0], moletom, dir_[1], -1)
        texto_gigante(ctx, nome.upper(), W / 2, y0 + 270, 900, 280, cor=cor_texto)
        if slogan:
            _pilula(ctx, W, y0 + 315, slogan, cor)
    s.write_to_png(caminho)
    return caminho


# ---------- capa sob medida para o tema, sem IA externa ----------
OBJ_NICHO = {"misterio": "interrogacao", "dinheiro": "dinheiro", "ciencia": "globo", "historia": "relogio",
             "sobrevivencia": "fogueira", "e se": "exclamacao"}
CEN_NICHO = {"misterio": "noite", "dinheiro": "cidade", "ciencia": "espaco", "historia": "deserto",
             "sobrevivencia": "floresta", "e se": "cidade"}
EXPR_POSE = {"bracos_cruzados": "confiante", "comemorando": "feliz", "triste": "triste", "surpreso": "surpreso", "pensando": "pensando",
             "apontando": "confiante", "correndo": "confiante", "falando": "surpreso"}


# palavras do TÍTULO -> objeto e pose da capa (vem antes das regras gerais do roteiro)
REGRAS_CAPA = [
    (r"rico|rich|milh|million|bilh|billion|dinheiro|money|dinero|r\$|\$|salario|salary", "dinheiro", "comemorando"),
    (r"km/h|velocid|corress|correr|rapido|speed|\bran\b|\brun", "relogio", "correndo"),
    (r"\bqi\b|\biq\b|\bci\b|mente|inteligen|genio|mind|brain|lesse|ler ", "lampada", "pensando"),
    (r"dorm|sono|sleep", "relogio", "surpreso"),
    (r"ilha|island|isla\b", "fogueira", "pensando"),
    (r"desert|sede|thirst|agua|water", "garrafa", "triste"),
    (r"forca|strength|fuerza|forte", "trofeu", "comemorando"),
    (r"ultimo humano|last human|zumbi|zombie|zombi|abandon", "exclamacao", "triste"),
    (r"amigo|friend", "coracao", "feliz"),
    (r"\blua\b|moon|\bluna\b|\bsol\b|\bsun\b|planeta|marte|mars|terra|earth|tierra|universo|universe|oceano|ocean", "globo", "surpreso"),
    (r"porta|door|batida|knock|3h|3 am|noite|night", "relogio", "surpreso"),
    (r"carta|letter", "caixa", "pensando"),
    (r"sinal|signal|espaco|space", "globo", "surpreso"),
    (r"celular|numero|phone|number|atender|answer", "celular", "surpreso"),
    (r"farao|pharaoh|faraon|roma|rome|soldado|soldier|rei|king|rey", "trofeu", "bracos_cruzados"),
    (r"golpe|scam|estafa|falid|broke|bankrupt|quiebra", "queda", "triste"),
    (r"navio|ship|barco|pirata|pirate", "caixa", "surpreso"),
    (r"floresta|forest|bosque|selva|jungle|amazon", "fogueira", "pensando"),
    (r"formiga|ant\b|hormiga|tamanho|size", "lampada", "surpreso"),
    (r"neve|snow|nieve|frio|cold", "fogueira", "triste"),
    (r"ano \d|year \d|ano \d|seculo|century|idade media|middle ages|edad media|tempo|time", "relogio", "pensando"),
]


def ler_tema(titulo, nicho="e se"):
    """Lê o título como o motor lê o roteiro: cenário, objeto principal, pose e expressão do personagem."""
    from . import cerebro
    base = cerebro._sem_acento(titulo).lower()
    cen = cerebro.detectar_cenario(titulo) or CEN_NICHO.get(nicho, "cidade")
    for radicais, o, p in REGRAS_CAPA:
        if re.search(radicais, base):
            return {"cenario": cen, "objeto": o, "pose": p, "expressao": EXPR_POSE.get(p, "surpreso")}
    obj, pose = None, "surpreso"
    for radicais, p, o, _ in cerebro.REGRAS:
        if o and re.search(radicais, base):
            obj, pose = o, p
            break
    obj = obj or OBJ_NICHO.get(nicho, "exclamacao")
    if pose in ("conversa", "andando"):
        pose = "surpreso"
    return {"cenario": cen, "objeto": obj, "pose": pose, "expressao": EXPR_POSE.get(pose, "surpreso")}


def capa_tema(caminho, titulo, nicho="e se", moletom="amarelo", cor=(0.98, 0.78, 0.15), escuro=False, W=1280, H=720,
              lado=1, cenario=None, hora="dia", perto=False, semente=0):
    """Arte da capa sem texto: cenário do tema com profundidade, luz forte atrás, objeto gigante do assunto
    num terço e o personagem grande reagindo no outro. O texto entra depois (thumb.texto_melhor).
    `hora` (dia, tarde, noite) e `perto` (close no personagem) deixam cada capa do canal diferente."""
    from . import objetos
    t = ler_tema(titulo, nicho)
    if cenario:
        t["cenario"] = cenario
    bg, _ = fundo(W, H, t["cenario"], 6, t=0.3 + (semente % 7) * 0.1)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(s)
    ctx.set_source_surface(bg, 0, 0)
    ctx.paint()
    if hora == "tarde":  # pôr do sol: céu laranja e rosa
        g = cairo.LinearGradient(0, 0, 0, H)
        g.add_color_stop_rgba(0, 1.0, 0.45, 0.25, 0.55)
        g.add_color_stop_rgba(0.6, 1.0, 0.7, 0.3, 0.3)
        g.add_color_stop_rgba(1, 0.4, 0.15, 0.3, 0.35)
        ctx.set_source(g)
        ctx.paint()
    elif hora == "noite":  # noite azulada com lua
        ctx.set_source_rgba(0.03, 0.05, 0.18, 0.62)
        ctx.paint()
        ctx.arc(W * (0.85 if lado > 0 else 0.15), H * 0.15, H * 0.07, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 0.97, 0.85, 0.9)
        ctx.fill()
    if escuro or t["cenario"] in ("noite", "cidade_zumbi"):
        ctx.set_source_rgba(0.02, 0.02, 0.06, 0.45)
        ctx.paint()
    px, cx = (W * 0.27, W * 0.7) if lado > 0 else (W * 0.73, W * 0.3)
    # luz atrás do objeto e do personagem
    for x0, raio, a in ((px, H * 0.55, 0.85), (cx, H * 0.6, 0.55)):
        g = cairo.RadialGradient(x0, H * 0.58, 10, x0, H * 0.58, raio)
        g.add_color_stop_rgba(0, 1, 0.97, 0.8, a)
        g.add_color_stop_rgba(0.35, *cor, a * 0.55)
        g.add_color_stop_rgba(1, *cor, 0)
        ctx.set_source(g)
        ctx.paint()
    raios_velocidade(ctx, W, H, px, H * 0.58, 40, 5, 0.55)
    # objeto gigante, com contorno branco tipo adesivo
    from .render import TEMAS
    tema = dict(TEMAS["papel"], tinta=TINTA, papel=(1, 1, 1), destaque=(0.98, 0.75, 0.1), linha=6, fonte="Inter")
    desenho = objetos.CATALOGO.get(t["objeto"], objetos.CATALOGO["exclamacao"])
    for passada in (0, 1):
        ctx.save()
        ctx.translate(px, H * 0.66)
        ctx.scale(H / 380, H / 380)
        ctx.rotate(-0.08 * lado)
        if passada == 0:  # sombra/contorno grosso
            ctx.push_group()
            ctx.set_line_width(26)
            desenho(ctx, dict(tema, tinta=(1, 1, 1), linha=26), 1.0, 1.0)
            ctx.pop_group_to_source()
            ctx.paint_with_alpha(0.9)
        else:
            ctx.set_line_width(6)
            desenho(ctx, tema, 1.0, 1.0)
        ctx.restore()
    # personagem grande reagindo (cabeça em ~45% da altura)
    sc = H / (265 if perto else 330)
    personagem(ctx, cx, H * (0.7 if perto else 0.64) + 302 * sc, sc, t["pose"] if t["pose"] in boneco.POSES else "surpreso",
               moletom, t["expressao"], -lado)
    s.write_to_png(caminho)
    return caminho
