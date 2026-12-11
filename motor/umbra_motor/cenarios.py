"""Cenários animados em camadas. Cada função desenha o fundo inteiro e devolve a altura do chão."""
import math
import random

import cairo


def _grad_v(ctx, x, y, w, h, c1, c2):
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgb(0, *c1)
    g.add_color_stop_rgb(1, *c2)
    ctx.rectangle(x, y, w, h)
    ctx.set_source(g)
    ctx.fill()


def _nuvem(ctx, x, y, k):
    for dx, dy, r in ((0, 0, 38), (42, -18, 46), (90, 0, 40), (45, 12, 40), (-30, 10, 28), (122, 12, 28)):
        ctx.arc(x + dx * k, y + dy * k, r * k, 0, 2 * math.pi)
        ctx.close_path()
    ctx.set_source_rgb(0.98, 0.98, 1)
    ctx.fill()


def _sol(ctx, x, y, r, cor=(1, 0.82, 0.18), tempo=0):
    for i in range(3):
        ctx.arc(x, y, r * (1.5 + i * 0.35 + 0.05 * math.sin(tempo * 2)), 0, 2 * math.pi)
        ctx.set_source_rgba(*cor, 0.12)
        ctx.fill()
    g = cairo.RadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r)
    g.add_color_stop_rgb(0, 1, 0.95, 0.6)
    g.add_color_stop_rgb(1, *cor)
    ctx.arc(x, y, r, 0, 2 * math.pi)
    ctx.set_source(g)
    ctx.fill()


def _palmeira(ctx, x, chao, k, tempo, lado=1):
    ctx.set_line_cap(1)
    topo = (x + 40 * k * lado, chao - 330 * k)
    ctx.move_to(x, chao)
    ctx.curve_to(x + 10 * k * lado, chao - 120 * k, x + 30 * k * lado, chao - 250 * k, *topo)
    ctx.set_source_rgb(0.42, 0.27, 0.14)
    ctx.set_line_width(24 * k)
    ctx.stroke()
    bal = math.sin(tempo * 1.6 + x) * 0.06
    for i, a in enumerate((-2.6, -1.9, -1.2, -0.5, 0.2, 0.8)):
        a += bal
        ctx.save()
        ctx.translate(*topo)
        ctx.rotate(a)
        ctx.move_to(0, 0)
        ctx.curve_to(60 * k, -40 * k, 120 * k, -10 * k, 160 * k, 40 * k)
        ctx.curve_to(110 * k, 10 * k, 60 * k, 10 * k, 0, 0)
        ctx.set_source_rgb(0.16, 0.6, 0.24) if i % 2 else ctx.set_source_rgb(0.2, 0.7, 0.3)
        ctx.fill_preserve()
        ctx.set_source_rgb(0.08, 0.35, 0.14)
        ctx.set_line_width(3 * k)
        ctx.stroke()
        ctx.restore()
    for dx in (-12, 10):
        ctx.arc(topo[0] + dx * k, topo[1] + 14 * k, 13 * k, 0, 2 * math.pi)
        ctx.set_source_rgb(0.35, 0.24, 0.12)
        ctx.fill()


def _pinheiro(ctx, x, chao, k, cor=(0.13, 0.42, 0.26), neve=False):
    ctx.rectangle(x - 10 * k, chao - 40 * k, 20 * k, 40 * k)
    ctx.set_source_rgb(0.35, 0.22, 0.12)
    ctx.fill()
    for i in range(3):
        y = chao - 40 * k - i * 70 * k
        w = (110 - i * 26) * k
        ctx.move_to(x - w, y)
        ctx.line_to(x, y - 120 * k)
        ctx.line_to(x + w, y)
        ctx.close_path()
        ctx.set_source_rgb(*cor)
        ctx.fill()
        if neve:
            ctx.move_to(x - w * 0.45, y - 66 * k)
            ctx.line_to(x, y - 120 * k)
            ctx.line_to(x + w * 0.45, y - 66 * k)
            ctx.close_path()
            ctx.set_source_rgb(0.97, 0.98, 1)
            ctx.fill()


def _predio(ctx, x, base, w, h, cor, janela, aceso, quebrado=False, rnd=None):
    ctx.rectangle(x, base - h, w, h)
    ctx.set_source_rgb(*cor)
    ctx.fill()
    if quebrado:
        ctx.move_to(x, base - h)
        for i in range(5):
            ctx.line_to(x + w * (i + 0.5) / 5, base - h - (rnd.random() * 30 - 10))
        ctx.line_to(x + w, base - h)
        ctx.close_path()
        ctx.set_source_rgb(*cor)
        ctx.fill()
    cols, rows = max(1, int(w // 34)), max(1, int(h // 48))
    for r in range(rows):
        for c in range(cols):
            on = aceso and ((r * 7 + c * 13 + int(x)) % 5 == 0)
            ctx.rectangle(x + 10 + c * (w - 14) / cols, base - h + 14 + r * 48, (w - 14) / cols - 12, 26)
            ctx.set_source_rgb(*(janela if on else tuple(v * 0.75 for v in cor)))
            ctx.fill()


def praia(ctx, W, H, tempo, rnd):
    hor = H * 0.55
    _grad_v(ctx, 0, 0, W, hor, (0.36, 0.66, 0.97), (0.7, 0.86, 1))
    _sol(ctx, W * 0.72, H * 0.17, H * 0.055, tempo=tempo)
    for i, (x, y, k) in enumerate(((0.15, 0.14, 1.0), (0.42, 0.22, 1.3), (0.86, 0.1, 0.8))):
        _nuvem(ctx, (W * x + tempo * 12 * (i + 1)) % (W * 1.2) - W * 0.1, H * y, k * W / 1920)
    _grad_v(ctx, 0, hor, W, H * 0.16, (0.12, 0.55, 0.82), (0.25, 0.75, 0.88))
    ctx.set_source_rgba(1, 1, 1, 0.7)
    ctx.set_line_width(3)
    for i in range(14):
        x = (i * 157 + tempo * 30) % W
        y = hor + 20 + (i * 37) % int(H * 0.12)
        ctx.arc(x, y, 14, math.pi * 1.15, math.pi * 1.85)
        ctx.stroke()
    chao = H * 0.79
    ctx.move_to(0, H * 0.7)
    for x in range(0, W + 40, 40):
        ctx.line_to(x, H * 0.7 + math.sin(x / 90 + tempo * 1.4) * 6)
    ctx.line_to(W, H)
    ctx.line_to(0, H)
    ctx.close_path()
    ctx.set_source_rgb(0.95, 0.83, 0.55)
    ctx.fill()
    ctx.set_source_rgba(0.55, 0.42, 0.22, 0.5)
    for _ in range(160):
        ctx.arc(rnd.random() * W, H * 0.72 + rnd.random() * H * 0.28, 1.6, 0, 2 * math.pi)
        ctx.fill()
    _palmeira(ctx, W * 0.07, chao + 20, W / 1920, tempo, 1)
    _palmeira(ctx, W * 0.93, chao + 30, W / 1920 * 0.9, tempo, -1)
    return chao


def cidade(ctx, W, H, tempo, rnd, zumbi=False, noite=False):
    if zumbi:
        _grad_v(ctx, 0, 0, W, H * 0.7, (0.32, 0.08, 0.06), (0.95, 0.45, 0.16))
        _sol(ctx, W * 0.7, H * 0.32, H * 0.08, (0.98, 0.5, 0.2), tempo)
    elif noite:
        _grad_v(ctx, 0, 0, W, H * 0.7, (0.03, 0.04, 0.12), (0.12, 0.14, 0.32))
        for i in range(70):
            a = 0.4 + 0.6 * abs(math.sin(tempo * 1.5 + i))
            ctx.arc(rnd.random() * W, rnd.random() * H * 0.45, 1.6, 0, 2 * math.pi)
            ctx.set_source_rgba(1, 1, 1, a)
            ctx.fill()
        ctx.arc(W * 0.8, H * 0.16, H * 0.06, 0, 2 * math.pi)
        ctx.set_source_rgb(0.97, 0.96, 0.88)
        ctx.fill()
    else:
        _grad_v(ctx, 0, 0, W, H * 0.7, (0.45, 0.7, 0.96), (0.8, 0.9, 1))
        _sol(ctx, W * 0.18, H * 0.15, H * 0.05, tempo=tempo)
        _nuvem(ctx, (W * 0.6 + tempo * 15) % (W * 1.2) - W * 0.1, H * 0.12, W / 1920)
    base = H * 0.74
    longe = (0.42, 0.14, 0.1) if zumbi else (0.12, 0.15, 0.3) if noite else (0.62, 0.7, 0.82)
    perto = (0.2, 0.08, 0.07) if zumbi else (0.07, 0.08, 0.16) if noite else (0.4, 0.46, 0.58)
    janela = (1, 0.75, 0.3) if (noite or zumbi) else (0.85, 0.94, 1)
    r2 = random.Random(7)
    x = -20
    while x < W:
        w = r2.uniform(90, 170) * W / 1920
        _predio(ctx, x, base - 40, w, r2.uniform(200, 420) * H / 1080, longe, janela, noite, zumbi, r2)
        x += w + 8
    x = -40
    while x < W:
        w = r2.uniform(130, 220) * W / 1920
        _predio(ctx, x, base, w, r2.uniform(150, 330) * H / 1080, perto, janela, noite or zumbi, zumbi, r2)
        x += w + r2.uniform(20, 90)
    ctx.rectangle(0, base, W, H - base)
    ctx.set_source_rgb(*((0.18, 0.12, 0.1) if zumbi else (0.14, 0.15, 0.2) if noite else (0.36, 0.38, 0.42)))
    ctx.fill()
    ctx.set_source_rgb(*((0.9, 0.75, 0.3) if not zumbi else (0.5, 0.35, 0.15)))
    for i in range(0, W, 160):
        ctx.rectangle(i + (tempo * 0 % 160), base + (H - base) * 0.55, 80, 8)
        ctx.fill()
    if zumbi:
        for i in range(5):
            fx = W * (0.1 + i * 0.2)
            for j in range(3):
                ctx.arc(fx + math.sin(tempo * 3 + j) * 8, base - 30 - j * 40 - (tempo * 50 + j * 30) % 60,
                        26 - j * 6, 0, 2 * math.pi)
                ctx.set_source_rgba(0.25, 0.22, 0.22, 0.35)
                ctx.fill()
    return base + (H - base) * 0.35


def floresta(ctx, W, H, tempo, rnd, neve=False):
    _grad_v(ctx, 0, 0, W, H * 0.7, (0.55, 0.75, 0.95) if not neve else (0.7, 0.8, 0.9), (0.85, 0.93, 0.98))
    if not neve:
        _sol(ctx, W * 0.82, H * 0.14, H * 0.05, tempo=tempo)
    _grad_v(ctx, 0, H * 0.6, W, H * 0.2, (0.8, 0.88, 0.92) if neve else (0.5, 0.7, 0.45), (0.95, 0.97, 1) if neve else (0.36, 0.6, 0.26))
    for camada, (k, cor, y) in enumerate(((0.6, (0.42, 0.62, 0.5), 0.66), (0.85, (0.2, 0.48, 0.3), 0.72), (1.1, (0.1, 0.36, 0.2), 0.78))):
        r2 = random.Random(camada + 3)
        if neve:
            cor = tuple(min(1, c + 0.15) for c in cor)
        for i in range(int(14 / k)):
            _pinheiro(ctx, r2.uniform(-50, W + 50), H * y, k * W / 1920, cor, neve)
    chao = H * 0.8
    ctx.rectangle(0, H * 0.76, W, H * 0.24)
    ctx.set_source_rgb(*((0.95, 0.97, 1) if neve else (0.36, 0.6, 0.26)))
    ctx.fill()
    if neve:
        r3 = random.Random(11)
        for i in range(140):
            x = (r3.random() * W + math.sin(tempo + i) * 20) % W
            y = (r3.random() * H + tempo * (40 + i % 5 * 20)) % H
            ctx.arc(x, y, 2 + i % 3, 0, 2 * math.pi)
            ctx.set_source_rgba(1, 1, 1, 0.9)
            ctx.fill()
    return chao


def deserto(ctx, W, H, tempo, rnd):
    _grad_v(ctx, 0, 0, W, H * 0.62, (0.98, 0.62, 0.3), (1, 0.88, 0.6))
    _sol(ctx, W * 0.5, H * 0.25, H * 0.09, (1, 0.7, 0.25), tempo)
    for k, cor, y in ((0.7, (0.92, 0.66, 0.38), 0.6), (1.0, (0.96, 0.74, 0.42), 0.7)):
        ctx.move_to(0, H)
        for x in range(0, W + 60, 60):
            ctx.line_to(x, H * y + math.sin(x / (260 * k)) * 40 * k)
        ctx.line_to(W, H)
        ctx.close_path()
        ctx.set_source_rgb(*cor)
        ctx.fill()
    for x, h in ((0.12, 180), (0.88, 140)):
        cx, base = W * x, H * 0.8
        ctx.set_source_rgb(0.25, 0.55, 0.3)
        ctx.set_line_cap(1)
        ctx.set_line_width(34)
        ctx.move_to(cx, base)
        ctx.line_to(cx, base - h)
        ctx.stroke()
        ctx.set_line_width(22)
        ctx.move_to(cx, base - h * 0.5)
        ctx.line_to(cx - 40, base - h * 0.5)
        ctx.line_to(cx - 40, base - h * 0.8)
        ctx.stroke()
    return H * 0.8


def casa(ctx, W, H, tempo, rnd):
    ctx.rectangle(0, 0, W, H)
    ctx.set_source_rgb(0.93, 0.87, 0.78)
    ctx.fill()
    for i in range(0, W, 60):
        ctx.rectangle(i, 0, 30, H * 0.74)
        ctx.set_source_rgba(1, 1, 1, 0.18)
        ctx.fill()
    wx, wy, ww, wh = W * 0.62, H * 0.14, W * 0.24, H * 0.34
    _grad_v(ctx, wx, wy, ww, wh, (0.45, 0.72, 0.98), (0.78, 0.9, 1))
    _nuvem(ctx, wx + (tempo * 10) % ww - 40, wy + wh * 0.35, 0.6 * W / 1920)
    ctx.set_source_rgb(0.98, 0.98, 0.98)
    ctx.set_line_width(14)
    ctx.rectangle(wx, wy, ww, wh)
    ctx.stroke()
    ctx.move_to(wx + ww / 2, wy)
    ctx.line_to(wx + ww / 2, wy + wh)
    ctx.stroke()
    ctx.rectangle(0, H * 0.74, W, H * 0.26)
    ctx.set_source_rgb(0.62, 0.42, 0.26)
    ctx.fill()
    for i in range(0, W, 140):
        ctx.move_to(i, H * 0.74)
        ctx.line_to(i, H)
        ctx.set_source_rgba(0, 0, 0, 0.15)
        ctx.set_line_width(3)
        ctx.stroke()
    # quadro e planta
    ctx.rectangle(W * 0.12, H * 0.2, W * 0.14, H * 0.2)
    ctx.set_source_rgb(0.3, 0.22, 0.16)
    ctx.fill()
    ctx.rectangle(W * 0.125, H * 0.21, W * 0.13, H * 0.18)
    ctx.set_source_rgb(0.95, 0.7, 0.35)
    ctx.fill()
    return H * 0.82


def escritorio(ctx, W, H, tempo, rnd):
    ctx.rectangle(0, 0, W, H)
    ctx.set_source_rgb(0.86, 0.89, 0.93)
    ctx.fill()
    for i in range(4):
        x = W * (0.08 + i * 0.24)
        _grad_v(ctx, x, H * 0.1, W * 0.18, H * 0.42, (0.5, 0.72, 0.95), (0.75, 0.86, 0.98))
    r2 = random.Random(5)
    for i in range(10):
        _predio(ctx, W * 0.08 + i * W * 0.09, H * 0.52, W * 0.06, r2.uniform(80, 220), (0.62, 0.7, 0.82), (0.9, 0.95, 1), False)
    ctx.rectangle(0, H * 0.52, W, 14)
    ctx.set_source_rgb(0.7, 0.74, 0.8)
    ctx.fill()
    ctx.rectangle(0, H * 0.74, W, H * 0.26)
    ctx.set_source_rgb(0.42, 0.45, 0.52)
    ctx.fill()
    return H * 0.82


def ilha(ctx, W, H, tempo, rnd):
    return praia(ctx, W, H, tempo, rnd)


def espaco(ctx, W, H, tempo, rnd):
    _grad_v(ctx, 0, 0, W, H, (0.02, 0.02, 0.08), (0.1, 0.05, 0.2))
    r2 = random.Random(2)
    for i in range(160):
        ctx.arc(r2.random() * W, r2.random() * H, r2.random() * 2 + 0.5, 0, 2 * math.pi)
        ctx.set_source_rgba(1, 1, 1, 0.5 + 0.5 * abs(math.sin(tempo + i)))
        ctx.fill()
    ctx.arc(W * 0.8, H * 0.25, H * 0.12, 0, 2 * math.pi)
    g = cairo.RadialGradient(W * 0.77, H * 0.22, 5, W * 0.8, H * 0.25, H * 0.12)
    g.add_color_stop_rgb(0, 0.95, 0.6, 0.4)
    g.add_color_stop_rgb(1, 0.6, 0.25, 0.3)
    ctx.set_source(g)
    ctx.fill()
    ctx.rectangle(0, H * 0.78, W, H)
    ctx.set_source_rgb(0.55, 0.55, 0.6)
    ctx.fill()
    for i in range(12):
        ctx.save()
        ctx.translate(r2.random() * W, H * 0.82 + r2.random() * H * 0.15)
        ctx.scale(1, 0.35)
        ctx.arc(0, 0, r2.uniform(20, 60), 0, 2 * math.pi)
        ctx.restore()
        ctx.set_source_rgb(0.45, 0.45, 0.5)
        ctx.fill()
    return H * 0.84


def estadio(ctx, W, H, tempo, rnd, noite=None):
    _grad_v(ctx, 0, 0, W, H * 0.4, (0.08, 0.1, 0.22), (0.2, 0.26, 0.48))
    # arquibancada com torcida
    _grad_v(ctx, 0, H * 0.22, W, H * 0.34, (0.16, 0.16, 0.2), (0.24, 0.24, 0.3))
    r2 = random.Random(21)
    cores = [(0.95, 0.95, 0.95), (0.9, 0.2, 0.2), (0.2, 0.4, 0.9), (0.98, 0.8, 0.2), (0.2, 0.7, 0.35)]
    for i in range(520):
        x = r2.random() * W
        y = H * 0.24 + r2.random() * H * 0.3
        pula = abs(math.sin(tempo * 6 + i)) * 4 if i % 3 == 0 else 0
        ctx.arc(x, y - pula, 4 + r2.random() * 3, 0, 2 * math.pi)
        c = r2.choice(cores)
        ctx.set_source_rgba(*c, 0.85)
        ctx.fill()
    # refletores
    for x in (0.12, 0.88):
        ctx.rectangle(W * x - 6, H * 0.02, 12, H * 0.2)
        ctx.set_source_rgb(0.3, 0.3, 0.35)
        ctx.fill()
        _rrect(ctx, W * x - 60, H * 0.02, 120, 44, 8)
        ctx.set_source_rgb(1, 0.98, 0.85)
        ctx.fill()
        g = cairo.RadialGradient(W * x, H * 0.05, 10, W * x, H * 0.05, W * 0.35)
        g.add_color_stop_rgba(0, 1, 1, 0.9, 0.35)
        g.add_color_stop_rgba(1, 1, 1, 0.9, 0)
        ctx.rectangle(0, 0, W, H)
        ctx.set_source(g)
        ctx.fill()
    # placa e gramado com faixas
    ctx.rectangle(0, H * 0.56, W, H * 0.04)
    ctx.set_source_rgb(0.1, 0.1, 0.12)
    ctx.fill()
    for i in range(12):
        ctx.rectangle(i * W / 12, H * 0.6, W / 12, H * 0.4)
        ctx.set_source_rgb(*((0.22, 0.6, 0.28) if i % 2 else (0.26, 0.66, 0.32)))
        ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.85)
    ctx.set_line_width(5)
    ctx.move_to(0, H * 0.7)
    ctx.line_to(W, H * 0.7)
    ctx.stroke()
    ctx.save()
    ctx.translate(W / 2, H * 0.7)
    ctx.scale(1, 0.25)
    ctx.arc(0, 0, W * 0.12, 0, 2 * math.pi)
    ctx.restore()
    ctx.stroke()
    return H * 0.82


CATALOGO = {
    "estadio": estadio,
    "praia": praia, "ilha": ilha, "cidade": cidade,
    "cidade_zumbi": lambda c, W, H, t, r: cidade(c, W, H, t, r, zumbi=True),
    "noite": lambda c, W, H, t, r: cidade(c, W, H, t, r, noite=True),
    "floresta": floresta, "neve": lambda c, W, H, t, r: floresta(c, W, H, t, r, neve=True),
    "deserto": deserto, "casa": casa, "escritorio": escritorio, "espaco": espaco,
}


def _rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()


def _vidro(ctx, x, y, w, h, r):
    _rrect(ctx, x, y, w, h, r)
    ctx.set_source_rgba(0.04, 0.04, 0.06, 0.62)
    ctx.fill_preserve()
    ctx.set_source_rgba(1, 1, 1, 0.14)
    ctx.set_line_width(1.5)
    ctx.stroke()


def _icone(ctx, tipo, x, y, r, cor):
    ctx.save()
    ctx.translate(x, y)
    ctx.arc(0, 0, r, 0, 2 * math.pi)
    ctx.set_source_rgba(*cor, 0.22)
    ctx.fill()
    ctx.set_source_rgb(*cor)
    k = r / 14
    if tipo == "sede":
        ctx.move_to(0, -8 * k)
        ctx.curve_to(6 * k, 0, 7 * k, 3 * k, 0, 8 * k)
        ctx.curve_to(-7 * k, 3 * k, -6 * k, 0, 0, -8 * k)
        ctx.fill()
    elif tipo == "energia":
        for px, py in ((2, -9), (-5, 1), (0, 1), (-2, 9), (5, -1), (0, -1)):
            ctx.line_to(px * k, py * k)
        ctx.close_path()
        ctx.fill()
    elif tipo == "saude":
        ctx.rectangle(-2.5 * k, -7 * k, 5 * k, 14 * k)
        ctx.rectangle(-7 * k, -2.5 * k, 14 * k, 5 * k)
        ctx.fill()
    else:  # fome: maçã
        ctx.arc(0, 1.5 * k, 6.5 * k, 0, 2 * math.pi)
        ctx.fill()
        ctx.rectangle(-0.8 * k, -8 * k, 1.6 * k, 4 * k)
        ctx.fill()
    ctx.restore()


CORES_BARRA = {"fome": (1.0, 0.62, 0.26), "sede": (0.35, 0.72, 1.0), "energia": (1.0, 0.84, 0.3),
               "saude": (0.36, 0.88, 0.5), "medo": (0.78, 0.45, 1.0), "dinheiro": (0.4, 0.9, 0.55)}


def hud(ctx, W, H, dia=None, total=100, barras=None, escala=1.0, tempo=1.0):
    """HUD elegante: cartão de vidro com o dia e o progresso da temporada, e painel de status com ícones."""
    s = escala * W / 1920
    k = min(1.0, max(0.0, tempo / 0.6))
    k = 1 - (1 - k) ** 3
    m = 34 * s
    if dia is not None:
        w, h = 190 * s, 118 * s
        ctx.save()
        ctx.translate(0, -(1 - k) * 40 * s)
        _vidro(ctx, m, m, w, h, 20 * s)
        ctx.select_font_face("Inter", 0, 1)
        ctx.set_font_size(17 * s)
        ctx.set_source_rgba(1, 1, 1, 0.66)
        ctx.move_to(m + 22 * s, m + 32 * s)
        ctx.show_text("DIA")
        ctx.set_font_size(56 * s)
        ctx.set_source_rgb(1, 1, 1)
        num = f"{dia:02d}"
        ctx.move_to(m + 20 * s, m + 86 * s)
        ctx.show_text(num)
        nw = ctx.text_extents(num).x_advance
        ctx.set_font_size(22 * s)
        ctx.set_source_rgba(1, 1, 1, 0.5)
        ctx.move_to(m + 26 * s + nw, m + 86 * s)
        ctx.show_text(f"/{total}")
        _rrect(ctx, m + 22 * s, m + h - 20 * s, w - 44 * s, 6 * s, 3 * s)
        ctx.set_source_rgba(1, 1, 1, 0.16)
        ctx.fill()
        _rrect(ctx, m + 22 * s, m + h - 20 * s, max(6 * s, (w - 44 * s) * dia / total * k), 6 * s, 3 * s)
        ctx.set_source_rgb(1.0, 0.36, 0.3)
        ctx.fill()
        ctx.restore()
    if barras:
        n = len(barras)
        w, lh = 330 * s, 44 * s
        h = 22 * s + n * lh
        x0 = W - m - w
        ctx.save()
        ctx.translate((1 - k) * 60 * s, 0)
        _vidro(ctx, x0, m, w, h, 20 * s)
        for i, (nome, v) in enumerate(barras.items()):
            cor = CORES_BARRA.get(nome, (0.6, 0.6, 1))
            cy = m + 11 * s + lh * i + lh / 2
            _icone(ctx, nome, x0 + 32 * s, cy, 14 * s, cor)
            ctx.select_font_face("Inter", 0, 1)
            ctx.set_font_size(16 * s)
            ctx.set_source_rgba(1, 1, 1, 0.85)
            ctx.move_to(x0 + 56 * s, cy - 6 * s)
            ctx.show_text({"saude": "Saúde", "medo": "Medo", "dinheiro": "Dinheiro"}.get(nome, nome.capitalize()))
            pct = f"{int(round(v * 100))}%"
            ctx.set_source_rgba(1, 1, 1, 0.6)
            e = ctx.text_extents(pct)
            ctx.move_to(x0 + w - 20 * s - e.x_advance, cy - 6 * s)
            ctx.show_text(pct)
            bx, bw = x0 + 56 * s, w - 76 * s
            _rrect(ctx, bx, cy + 4 * s, bw, 8 * s, 4 * s)
            ctx.set_source_rgba(1, 1, 1, 0.14)
            ctx.fill()
            g = cairo.LinearGradient(bx, 0, bx + bw, 0)
            g.add_color_stop_rgb(0, *[c * 0.75 for c in cor])
            g.add_color_stop_rgb(1, *cor)
            _rrect(ctx, bx, cy + 4 * s, max(8 * s, bw * max(0, min(1, v)) * k), 8 * s, 4 * s)
            ctx.set_source(g)
            ctx.fill()
            if v < 0.25 and int(tempo * 3) % 2 == 0:  # alerta pisca quando está baixo
                _rrect(ctx, bx - 2 * s, cy + 2 * s, bw + 4 * s, 12 * s, 6 * s)
                ctx.set_source_rgba(1, 0.3, 0.3, 0.5)
                ctx.set_line_width(2 * s)
                ctx.stroke()
        ctx.restore()


def destaque_objeto(ctx, W, H, texto, tempo, cor=(0.98, 0.55, 0.15)):
    """Fundo em raios (sunburst) com uma placa, para 'objeto em destaque'."""
    cx, cy = W / 2, H * 0.55
    ctx.rectangle(0, 0, W, H)
    ctx.set_source_rgb(*cor)
    ctx.fill()
    for i in range(24):
        a = i * math.pi / 12 + tempo * 0.15
        ctx.move_to(cx, cy)
        ctx.arc(cx, cy, W * 1.2, a, a + math.pi / 24)
        ctx.close_path()
        ctx.set_source_rgba(1, 0.9, 0.5, 0.35)
        ctx.fill()
    if texto:
        ctx.select_font_face("Inter", 0, 1)
        ctx.set_font_size(70 * W / 1920)
        w = ctx.text_extents(texto).x_advance
        k = 1 + 0.04 * math.sin(tempo * 6)
        ctx.save()
        ctx.translate(cx, H * 0.18)
        ctx.scale(k, k)
        ctx.rectangle(-w / 2 - 30, -60, w + 60, 90)
        ctx.set_source_rgb(0.85, 0.15, 0.15)
        ctx.fill()
        ctx.set_source_rgb(1, 1, 1)
        ctx.move_to(-w / 2, 8)
        ctx.show_text(texto)
        ctx.restore()
    return H * 0.85


def fundo_mar(ctx, W, H, tempo, rnd):
    k = max(W, H) / 1920
    _grad_v(ctx, 0, 0, W, H, (0.08, 0.48, 0.72), (0.01, 0.1, 0.27))
    for i in range(6):
        x = W * (0.08 + i * 0.17) + math.sin(tempo * 0.5 + i) * 24 * k
        ctx.move_to(x, 0)
        ctx.line_to(x + 34 * k, 0)
        ctx.line_to(x + 180 * k, H * 0.78)
        ctx.line_to(x + 100 * k, H * 0.78)
        ctx.close_path()
        ctx.set_source_rgba(0.82, 0.96, 1, 0.08)
        ctx.fill()
    rng = random.Random(31)
    colors = ((1, 0.62, 0.22), (1, 0.84, 0.28), (0.38, 0.82, 1))
    for i in range(8):
        x = (tempo * (45 + i * 5) * k + i * W * 0.19) % (W + 120 * k) - 60 * k
        y = H * (0.18 + (i % 5) * 0.105) + math.sin(tempo * 2 + i) * 10 * k
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(k, k)
        ctx.scale(1, 0.6)
        ctx.arc(0, 0, 30, 0, 2 * math.pi)
        ctx.restore()
        ctx.set_source_rgb(*colors[i % len(colors)])
        ctx.fill()
        ctx.move_to(x - 24 * k, y)
        ctx.line_to(x - 48 * k, y - 14 * k)
        ctx.line_to(x - 48 * k, y + 14 * k)
        ctx.close_path()
        ctx.fill()
        ctx.arc(x + 10 * k, y - 3 * k, 3 * k, 0, 2 * math.pi)
        ctx.set_source_rgb(0.04, 0.05, 0.08)
        ctx.fill()
    floor = H * 0.82
    ctx.move_to(0, floor)
    for x in range(0, W + 40, 40):
        ctx.line_to(x, floor + math.sin(x / (140 * k) + tempo) * 8 * k)
    ctx.line_to(W, H)
    ctx.line_to(0, H)
    ctx.close_path()
    ctx.set_source_rgb(0.76, 0.66, 0.47)
    ctx.fill()
    for i in range(9):
        x = W * (0.04 + i * 0.12)
        height = (90 + (i % 4) * 35) * k
        ctx.set_source_rgb(0.12, 0.48 + 0.04 * (i % 3), 0.3)
        ctx.set_line_width(9 * k)
        ctx.set_line_cap(1)
        ctx.move_to(x, floor + 12 * k)
        ctx.curve_to(x + math.sin(tempo + i) * 18 * k, floor - height * 0.4,
                     x - math.sin(tempo + i) * 18 * k, floor - height * 0.8,
                     x + math.sin(tempo * 1.3 + i) * 12 * k, floor - height)
        ctx.stroke()
    for i in range(26):
        x = rng.random() * W
        y = H - ((rng.random() * H + tempo * (35 + i % 5 * 16) * k) % H)
        ctx.arc(x, y, (3 + i % 4 * 1.5) * k, 0, 2 * math.pi)
        ctx.set_source_rgba(0.9, 0.98, 1, 0.3)
        ctx.fill()
    return floor + 12 * k


def montanha(ctx, W, H, tempo, rnd):
    k = max(W, H) / 1920
    _grad_v(ctx, 0, 0, W, H, (0.38, 0.62, 0.91), (0.86, 0.93, 1))
    _sol(ctx, W * 0.8, H * 0.14, H * 0.05, tempo=tempo)
    for layer, (base, color, count, snow) in enumerate((
        (0.67, (0.62, 0.7, 0.82), 5, True),
        (0.76, (0.38, 0.5, 0.62), 6, True),
        (0.82, (0.25, 0.38, 0.31), 8, False),
    )):
        rng = random.Random(40 + layer)
        for i in range(count):
            x = W * (i + 0.5) / count + rng.uniform(-0.035, 0.035) * W
            width = W * rng.uniform(0.22, 0.38)
            height = H * rng.uniform(0.2, 0.39)
            peak = base * H - height
            ctx.move_to(x - width / 2, base * H)
            ctx.line_to(x, peak)
            ctx.line_to(x + width / 2, base * H)
            ctx.close_path()
            ctx.set_source_rgb(*color)
            ctx.fill()
            if snow:
                ctx.move_to(x, peak)
                ctx.line_to(x - width * 0.12, peak + height * 0.24)
                ctx.line_to(x - width * 0.04, peak + height * 0.2)
                ctx.line_to(x + width * 0.05, peak + height * 0.29)
                ctx.line_to(x + width * 0.13, peak + height * 0.22)
                ctx.close_path()
                ctx.set_source_rgb(0.96, 0.98, 1)
                ctx.fill()
    floor = H * 0.82
    ctx.rectangle(0, floor, W, H - floor)
    ctx.set_source_rgb(0.3, 0.48, 0.28)
    ctx.fill()
    for i in range(11):
        _pinheiro(ctx, W * (i + 0.4) / 11, floor + 16 * k, 0.72 * k,
                  (0.1, 0.32, 0.2), False)
    return floor + 18 * k


def caverna(ctx, W, H, tempo, rnd):
    k = max(W, H) / 1920
    _grad_v(ctx, 0, 0, W, H, (0.1, 0.09, 0.15), (0.23, 0.16, 0.23))
    rng = random.Random(9)
    x = -30 * k
    while x < W:
        width = rng.uniform(55, 125) * k
        height = rng.uniform(100, 260) * k
        ctx.move_to(x, 0)
        ctx.line_to(x + width, 0)
        ctx.line_to(x + width / 2, height)
        ctx.close_path()
        ctx.set_source_rgb(0.22, 0.18, 0.27)
        ctx.fill()
        x += width * 0.85
    floor = H * 0.8
    ctx.rectangle(0, floor, W, H - floor)
    ctx.set_source_rgb(0.17, 0.14, 0.21)
    ctx.fill()
    x = 0
    while x < W:
        width = rng.uniform(55, 120) * k
        height = rng.uniform(50, 150) * k
        ctx.move_to(x, floor)
        ctx.line_to(x + width, floor)
        ctx.line_to(x + width / 2, floor - height)
        ctx.close_path()
        ctx.set_source_rgb(0.25, 0.2, 0.3)
        ctx.fill()
        x += width + 60 * k
    for x_ratio, y_ratio in ((0.18, 0.68), (0.76, 0.72), (0.9, 0.61)):
        x, y = W * x_ratio, H * y_ratio
        glow = cairo.RadialGradient(x, y, 0, x, y, 110 * k)
        glow.add_color_stop_rgba(0, 0.35, 0.8, 1, 0.38)
        glow.add_color_stop_rgba(1, 0.35, 0.8, 1, 0)
        ctx.arc(x, y, 110 * k, 0, 2 * math.pi)
        ctx.set_source(glow)
        ctx.fill()
        ctx.move_to(x - 20 * k, floor)
        ctx.line_to(x, y - 75 * k)
        ctx.line_to(x + 20 * k, floor)
        ctx.close_path()
        ctx.set_source_rgb(0.4, 0.78, 0.94)
        ctx.fill()
    return floor + 15 * k


def ceu(ctx, W, H, tempo, rnd):
    k = max(W, H) / 1920
    _grad_v(ctx, 0, 0, W, H, (0.24, 0.56, 0.95), (0.78, 0.9, 1))
    _sol(ctx, W * 0.78, H * 0.16, H * 0.06, tempo=tempo)
    for i, (x, y, size) in enumerate(((0.12, 0.18, 0.8), (0.42, 0.3, 1.1),
                                      (0.7, 0.16, 0.9), (0.9, 0.38, 1.2))):
        px = (W * x + tempo * (12 + i * 5) * k) % (W + 300 * k) - 150 * k
        _nuvem(ctx, px, H * y + math.sin(tempo * 0.5 + i) * 8 * k, size * k)
    floor = H * 0.88
    for layer, color in ((0.82, (0.88, 0.94, 1)), (0.87, (0.97, 0.99, 1))):
        for i in range(-1, int(W / (110 * k)) + 2):
            x = i * 110 * k + (layer * 90)
            ctx.arc(x, H * layer, 78 * k, 0, 2 * math.pi)
            ctx.set_source_rgb(*color)
            ctx.fill()
    ctx.rectangle(0, floor, W, H - floor)
    ctx.set_source_rgb(0.95, 0.98, 1)
    ctx.fill()
    return floor


def escola(ctx, W, H, tempo, rnd):
    k = max(W, H) / 1920
    _grad_v(ctx, 0, 0, W, H * 0.76, (0.96, 0.91, 0.8), (0.87, 0.81, 0.69))
    bx, by, bw, bh = W * 0.17, H * 0.12, W * 0.66, H * 0.38
    _rrect(ctx, bx - 12 * k, by - 12 * k, bw + 24 * k, bh + 24 * k, 10 * k)
    ctx.set_source_rgb(0.43, 0.29, 0.17)
    ctx.fill()
    _rrect(ctx, bx, by, bw, bh, 6 * k)
    ctx.set_source_rgb(0.1, 0.29, 0.22)
    ctx.fill()
    rng = random.Random(17)
    ctx.set_source_rgba(0.95, 0.97, 0.88, 0.78)
    ctx.set_line_width(4 * k)
    for i in range(6):
        y = by + bh * (0.18 + i * 0.12)
        ctx.move_to(bx + bw * 0.08, y)
        for _ in range(7):
            ctx.line_to(bx + bw * rng.uniform(0.1, 0.9), y + rng.uniform(-8, 8) * k)
        ctx.stroke()
    cx, cy, radius = W * 0.9, H * 0.17, H * 0.045
    ctx.arc(cx, cy, radius, 0, 2 * math.pi)
    ctx.set_source_rgb(0.98, 0.98, 0.95)
    ctx.fill_preserve()
    ctx.set_source_rgb(0.2, 0.2, 0.22)
    ctx.set_line_width(4 * k)
    ctx.stroke()
    for angle, length in ((tempo * 0.15, 0.48), (tempo * 1.2, 0.72)):
        ctx.move_to(cx, cy)
        ctx.line_to(cx + math.sin(angle) * radius * length,
                    cy - math.cos(angle) * radius * length)
        ctx.stroke()
    floor = H * 0.76
    ctx.rectangle(0, floor, W, H - floor)
    ctx.set_source_rgb(0.64, 0.44, 0.27)
    ctx.fill()
    for x in range(0, W, int(150 * k) or 1):
        ctx.move_to(x, floor)
        ctx.line_to(x - 35 * k, H)
        ctx.set_source_rgba(0.12, 0.08, 0.04, 0.16)
        ctx.set_line_width(2 * k)
        ctx.stroke()
    return H * 0.86


CATALOGO.update({
    "fundo_mar": fundo_mar,
    "montanha": montanha,
    "caverna": caverna,
    "ceu": ceu,
    "escola": escola,
})
