"""Objetos de cena desenhados em vetor: dinheiro, gráfico, prédio, lâmpada etc."""
import math


def back_out(t):
    t = max(0.0, min(1.0, t))
    c = 1.70158
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2


def _rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def _contorno(ctx, tema, fill):
    ctx.set_source_rgb(*fill)
    ctx.fill_preserve()
    ctx.set_source_rgb(*tema["tinta"])
    ctx.stroke()


def dinheiro(ctx, tema, t, tempo):
    verde = (0.36, 0.72, 0.42)
    for i in range(5):
        k = back_out(t * 1.6 - i * 0.12)
        if k <= 0:
            continue
        ctx.save()
        ctx.translate(-10 + (i % 2) * 18, 60 - i * 34)
        ctx.scale(k, k)
        _rrect(ctx, -95, -24, 190, 48, 8)
        _contorno(ctx, tema, verde)
        ctx.arc(0, 0, 14, 0, 2 * math.pi)
        ctx.stroke()
        ctx.restore()
    if t > 0.6:
        ctx.set_source_rgb(*tema["tinta"])
        ctx.select_font_face(tema["fonte"], 0, 1)
        ctx.set_font_size(64)
        ctx.move_to(70, -120 + math.sin(tempo * 3) * 6)
        ctx.show_text("$")


def moedas(ctx, tema, t, tempo):
    ouro = (0.98, 0.78, 0.25)
    for i in range(6):
        k = back_out(t * 1.8 - i * 0.1)
        if k <= 0:
            continue
        ctx.save()
        ctx.translate((i % 3) * 70 - 70, 70 - (i // 3) * 26 - (i % 3) * 8)
        ctx.scale(k, k * 0.45)
        ctx.arc(0, 0, 44, 0, 2 * math.pi)
        _contorno(ctx, tema, ouro)
        ctx.restore()


def grafico(ctx, tema, t, tempo, subindo=True):
    ctx.set_source_rgb(*tema["tinta"])
    ctx.move_to(-150, -130)
    ctx.line_to(-150, 110)
    ctx.line_to(170, 110)
    ctx.stroke()
    pts = [(-140, 80), (-80, 40), (-30, 60), (30, -10), (80, 10), (150, -110)]
    if not subindo:
        pts = [(x, -30 - y) for x, y in pts]
    n = max(2, int(len(pts) * min(1, t * 1.3)) + 1)
    cor = (0.25, 0.8, 0.45) if subindo else (0.92, 0.3, 0.25)
    ctx.set_source_rgb(*cor)
    ctx.set_line_width(12)
    ctx.move_to(*pts[0])
    for p in pts[1:n]:
        ctx.line_to(*p)
    ctx.stroke()
    x, y = pts[min(n, len(pts)) - 1]
    ang = math.atan2(y - pts[min(n, len(pts)) - 2][1], x - pts[min(n, len(pts)) - 2][0])
    ctx.move_to(x + math.cos(ang) * 26, y + math.sin(ang) * 26)
    ctx.line_to(x + math.cos(ang + 2.5) * 24, y + math.sin(ang + 2.5) * 24)
    ctx.line_to(x + math.cos(ang - 2.5) * 24, y + math.sin(ang - 2.5) * 24)
    ctx.close_path()
    ctx.fill()
    ctx.set_line_width(tema["linha"])


def queda(ctx, tema, t, tempo):
    grafico(ctx, tema, t, tempo, subindo=False)


def predio(ctx, tema, t, tempo):
    k = back_out(t * 1.4)
    ctx.save()
    ctx.translate(0, 120)
    ctx.scale(1, k)
    _rrect(ctx, -90, -300, 180, 300, 6)
    _contorno(ctx, tema, tema["papel2"])
    for r in range(5):
        for c in range(3):
            ctx.rectangle(-62 + c * 46, -270 + r * 52, 26, 30)
            _contorno(ctx, tema, tema["destaque"] if (r + c + int(tempo * 2)) % 4 == 0 else tema["papel"])
    ctx.restore()


def lampada(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.scale(k, k)
    brilho = 0.5 + 0.5 * math.sin(tempo * 6)
    ctx.set_source_rgba(1, 0.85, 0.3, 0.25 + brilho * 0.2)
    ctx.arc(0, -40, 110, 0, 2 * math.pi)
    ctx.fill()
    ctx.arc(0, -40, 70, 0, 2 * math.pi)
    _contorno(ctx, tema, (1, 0.86, 0.32))
    ctx.rectangle(-30, 28, 60, 40)
    _contorno(ctx, tema, tema["papel2"])
    for a in range(8):
        r = math.radians(a * 45 + tempo * 20)
        ctx.move_to(math.cos(r) * 92, -40 + math.sin(r) * 92)
        ctx.line_to(math.cos(r) * 122, -40 + math.sin(r) * 122)
    ctx.set_source_rgb(*tema["tinta"])
    ctx.stroke()
    ctx.restore()


def interrogacao(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.rotate(math.sin(tempo * 2.5) * 0.12)
    ctx.scale(k, k)
    ctx.select_font_face(tema["fonte"], 0, 1)
    ctx.set_font_size(260)
    ctx.move_to(-70, 90)
    ctx.text_path("?")
    _contorno(ctx, tema, tema["destaque"])
    ctx.restore()


def exclamacao(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.scale(k, k)
    ctx.select_font_face(tema["fonte"], 0, 1)
    ctx.set_font_size(260)
    ctx.move_to(-35, 90 + math.sin(tempo * 8) * 4)
    ctx.text_path("!")
    _contorno(ctx, tema, (0.95, 0.32, 0.26))
    ctx.restore()


def relogio(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.scale(k, k)
    ctx.arc(0, 0, 110, 0, 2 * math.pi)
    _contorno(ctx, tema, tema["papel2"])
    for i in range(12):
        a = math.radians(i * 30)
        ctx.move_to(math.cos(a) * 88, math.sin(a) * 88)
        ctx.line_to(math.cos(a) * 100, math.sin(a) * 100)
    ctx.stroke()
    for comp, vel in ((70, 1.5), (50, 0.12)):
        a = tempo * vel * 2 * math.pi - math.pi / 2
        ctx.move_to(0, 0)
        ctx.line_to(math.cos(a) * comp, math.sin(a) * comp)
        ctx.stroke()
    ctx.restore()


def celular(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.rotate(-0.08)
    ctx.scale(k, k)
    _rrect(ctx, -80, -150, 160, 300, 24)
    _contorno(ctx, tema, tema["papel2"])
    _rrect(ctx, -62, -124, 124, 236, 10)
    _contorno(ctx, tema, tema["destaque"])
    for i in range(3):
        _rrect(ctx, -46, -100 + i * 62, 92, 44, 8)
        _contorno(ctx, tema, tema["papel"])
    ctx.restore()


def caixa(ctx, tema, t, tempo):
    k = back_out(t * 1.4)
    ctx.save()
    ctx.translate(0, 40)
    ctx.scale(k, k)
    ctx.move_to(-110, -60)
    ctx.line_to(0, -110)
    ctx.line_to(110, -60)
    ctx.line_to(0, -10)
    ctx.close_path()
    _contorno(ctx, tema, tema["destaque"])
    ctx.move_to(-110, -60)
    ctx.line_to(-110, 60)
    ctx.line_to(0, 110)
    ctx.line_to(0, -10)
    ctx.close_path()
    _contorno(ctx, tema, tema["papel2"])
    ctx.move_to(110, -60)
    ctx.line_to(110, 60)
    ctx.line_to(0, 110)
    ctx.line_to(0, -10)
    ctx.close_path()
    _contorno(ctx, tema, tema["papel"])
    ctx.restore()


def coracao(ctx, tema, t, tempo):
    k = back_out(t * 1.5) * (1 + 0.06 * math.sin(tempo * 7))
    ctx.save()
    ctx.scale(k * 1.6, k * 1.6)
    ctx.move_to(0, 40)
    ctx.curve_to(-90, -20, -50, -90, 0, -45)
    ctx.curve_to(50, -90, 90, -20, 0, 40)
    ctx.close_path()
    ctx.set_line_width(ctx.get_line_width() / 1.6)
    _contorno(ctx, tema, (0.93, 0.3, 0.38))
    ctx.restore()


def globo(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.scale(k, k)
    ctx.arc(0, 0, 115, 0, 2 * math.pi)
    _contorno(ctx, tema, (0.35, 0.6, 0.95))
    for dx in (-0.55, 0, 0.55):
        ctx.save()
        ctx.scale(max(0.05, abs(math.cos(tempo + dx * 2))), 1)
        ctx.arc(0, 0, 115, 0, 2 * math.pi)
        ctx.restore()
        ctx.stroke()
    ctx.move_to(-115, 0)
    ctx.line_to(115, 0)
    ctx.stroke()
    ctx.restore()


def _naipe(ctx, i):
    if i == 1:  # espadas: coração invertido + cabo
        ctx.move_to(0, -34)
        ctx.curve_to(-40, 0, -34, 34, 0, 16)
        ctx.curve_to(34, 34, 40, 0, 0, -34)
        ctx.close_path()
        ctx.move_to(-10, 34)
        ctx.line_to(10, 34)
        ctx.line_to(0, 14)
        ctx.close_path()
    elif i == 0:  # copas
        ctx.move_to(0, 30)
        ctx.curve_to(-46, 0, -26, -40, 0, -16)
        ctx.curve_to(26, -40, 46, 0, 0, 30)
        ctx.close_path()
    else:  # ouros
        ctx.move_to(0, -36)
        ctx.line_to(26, 0)
        ctx.line_to(0, 36)
        ctx.line_to(-26, 0)
        ctx.close_path()


def cartas(ctx, tema, t, tempo):
    for i in range(3):
        k = back_out(t * 1.7 - i * 0.15)
        if k <= 0:
            continue
        ctx.save()
        ctx.rotate(math.radians(-18 + i * 18))
        ctx.translate(0, -30)
        ctx.scale(k, k)
        _rrect(ctx, -62, -90, 124, 180, 12)
        _contorno(ctx, tema, tema["papel2"])
        _naipe(ctx, i)
        ctx.set_source_rgb(0.9, 0.25, 0.25) if i != 1 else ctx.set_source_rgb(*tema["tinta"])
        ctx.fill()
        ctx.set_source_rgb(*tema["tinta"])
        ctx.restore()



def garrafa(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.rotate(0.2 + math.sin(tempo * 2) * 0.05)
    ctx.scale(k, k)
    _rrect(ctx, -40, -60, 80, 170, 26)
    _contorno(ctx, tema, (0.6, 0.85, 0.95))
    ctx.rectangle(-36, 20, 72, 86)
    ctx.set_source_rgba(0.2, 0.55, 0.95, 0.6)
    ctx.fill()
    ctx.rectangle(-18, -110, 36, 52)
    _contorno(ctx, tema, (0.6, 0.85, 0.95))
    ctx.rectangle(-22, -128, 44, 22)
    _contorno(ctx, tema, (0.2, 0.45, 0.85))
    ctx.restore()


def fogueira(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.translate(0, 80)
    ctx.scale(k, k)
    for a in (-0.35, 0.35):
        ctx.save()
        ctx.rotate(a)
        _rrect(ctx, -90, -14, 180, 28, 12)
        _contorno(ctx, tema, (0.55, 0.35, 0.18))
        ctx.restore()
    for i, (cor, esc) in enumerate((((0.95, 0.3, 0.12), 1.0), ((1, 0.62, 0.15), 0.7), ((1, 0.9, 0.4), 0.4))):
        h = (150 + 18 * math.sin(tempo * 9 + i)) * esc
        w = 70 * esc
        ctx.move_to(-w, -10)
        ctx.curve_to(-w, -h * 0.5, -w * 0.2, -h * 0.7, 0, -h)
        ctx.curve_to(w * 0.3, -h * 0.6, w, -h * 0.5, w, -10)
        ctx.close_path()
        ctx.set_source_rgb(*cor)
        ctx.fill()
    for j in range(4):
        y = -170 - ((tempo * 60 + j * 45) % 180)
        ctx.arc(math.sin(tempo + j) * 20, y, 22 + j * 4, 0, 2 * math.pi)
        ctx.set_source_rgba(0.45, 0.45, 0.48, 0.35)
        ctx.fill()
    ctx.restore()


def cabana(ctx, tema, t, tempo):
    k = back_out(t * 1.4)
    ctx.save()
    ctx.translate(0, 120)
    ctx.scale(1, k)
    ctx.move_to(-170, 0)
    ctx.line_to(0, -250)
    ctx.line_to(170, 0)
    ctx.close_path()
    _contorno(ctx, tema, (0.62, 0.45, 0.24))
    for i in range(6):
        ctx.move_to(-150 + i * 10, -30 - i * 36)
        ctx.line_to(150 - i * 10, -30 - i * 36)
    ctx.set_source_rgb(0.42, 0.28, 0.14)
    ctx.stroke()
    ctx.move_to(-45, 0)
    ctx.line_to(0, -80)
    ctx.line_to(45, 0)
    ctx.close_path()
    ctx.set_source_rgb(0.12, 0.08, 0.05)
    ctx.fill()
    ctx.restore()


def madeira(ctx, tema, t, tempo):
    for i in range(4):
        k = back_out(t * 1.7 - i * 0.12)
        if k <= 0:
            continue
        ctx.save()
        ctx.translate(-20 + (i % 2) * 40, 80 - i * 40)
        ctx.scale(k, k)
        _rrect(ctx, -110, -18, 220, 36, 16)
        _contorno(ctx, tema, (0.62, 0.42, 0.22))
        ctx.arc(108, 0, 16, 0, 2 * math.pi)
        _contorno(ctx, tema, (0.85, 0.7, 0.45))
        ctx.restore()



def bola(ctx, tema, t, tempo):
    k = back_out(t * 1.5)
    ctx.save()
    ctx.translate(0, 40 - abs(math.sin(tempo * 4)) * 60)
    ctx.rotate(tempo * 2)
    ctx.scale(k, k)
    ctx.arc(0, 0, 90, 0, 2 * math.pi)
    _contorno(ctx, tema, (1, 1, 1))
    for i in range(5):
        a = i * 2 * math.pi / 5
        ctx.save()
        ctx.translate(math.cos(a) * 58, math.sin(a) * 58)
        ctx.rotate(a)
        for j in range(5):
            b = j * 2 * math.pi / 5
            ctx.line_to(math.cos(b) * 18, math.sin(b) * 18)
        ctx.close_path()
        ctx.set_source_rgb(*tema["tinta"])
        ctx.fill()
        ctx.restore()
    for j in range(5):
        b = j * 2 * math.pi / 5 - math.pi / 2
        ctx.line_to(math.cos(b) * 26, math.sin(b) * 26)
    ctx.close_path()
    ctx.set_source_rgb(*tema["tinta"])
    ctx.fill()
    ctx.restore()


def trofeu(ctx, tema, t, tempo):
    k = back_out(t * 1.4)
    ouro = (0.98, 0.78, 0.22)
    ctx.save()
    ctx.translate(0, 30)
    ctx.scale(k, k)
    for lado in (-1, 1):
        ctx.arc(lado * 92, -90, 34, 0, 2 * math.pi)
        ctx.set_line_width(14)
        ctx.set_source_rgb(*[c * 0.8 for c in ouro])
        ctx.stroke()
    ctx.set_line_width(tema["linha"])
    ctx.move_to(-80, -150)
    ctx.line_to(80, -150)
    ctx.curve_to(80, -40, 40, 0, 0, 0)
    ctx.curve_to(-40, 0, -80, -40, -80, -150)
    ctx.close_path()
    _contorno(ctx, tema, ouro)
    ctx.rectangle(-16, 0, 32, 50)
    _contorno(ctx, tema, ouro)
    ctx.rectangle(-60, 50, 120, 34)
    _contorno(ctx, tema, (0.35, 0.25, 0.18))
    for i in range(6):
        a = tempo * 2 + i
        ctx.arc(math.cos(a) * 120, -110 + math.sin(a * 1.3) * 60, 5, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 0.8, 0.6 + 0.4 * math.sin(tempo * 6 + i))
        ctx.fill()
    ctx.restore()


CATALOGO = {
    "bola": bola, "trofeu": trofeu,
    "garrafa": garrafa, "fogueira": fogueira, "cabana": cabana, "madeira": madeira,
    "dinheiro": dinheiro, "moedas": moedas, "grafico": grafico, "queda": queda,
    "predio": predio, "lampada": lampada, "interrogacao": interrogacao,
    "exclamacao": exclamacao, "relogio": relogio, "celular": celular,
    "caixa": caixa, "coracao": coracao, "globo": globo, "cartas": cartas,
}
