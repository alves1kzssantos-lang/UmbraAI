# =====================================================================
# CENÁRIOS NOVOS — COLE ESTE BLOCO NO FIM DO SEU cenarios.py
# (depois do destaque_objeto). Usa só coisas que já existem no seu arquivo:
# math, random, cairo, _grad_v, _nuvem, _sol, _pinheiro, _rrect, CATALOGO.
# Cada função tem a mesma assinatura das outras: (ctx, W, H, tempo, rnd)
# e devolve a altura do chão onde o boneco pisa.
# =====================================================================


def _raios_de_luz(ctx, W, H, tempo):
    for i in range(7):
        x0 = W * (0.04 + i * 0.16) + math.sin(tempo * 0.6 + i * 1.7) * W * 0.03
        larg = W * (0.05 + 0.02 * (i % 3))
        dx = -W * 0.12
        g = cairo.LinearGradient(0, 0, 0, H * 0.85)
        g.add_color_stop_rgba(0, 0.85, 0.97, 1, 0.30)
        g.add_color_stop_rgba(1, 0.85, 0.97, 1, 0.0)
        ctx.move_to(x0, 0)
        ctx.line_to(x0 + larg, 0)
        ctx.line_to(x0 + larg * 1.8 + dx, H * 0.85)
        ctx.line_to(x0 - larg * 0.8 + dx, H * 0.85)
        ctx.close_path()
        ctx.set_source(g)
        ctx.fill()


def _peixe(ctx, x, y, k, cor, tempo, fase=0.0):
    """Peixinho olhando para a direita."""
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(k, k)
    bal = math.sin(tempo * 8 + fase) * 6
    ctx.move_to(-22, 0)
    ctx.line_to(-48, -16 + bal)
    ctx.line_to(-48, 16 + bal)
    ctx.close_path()
    ctx.set_source_rgb(*[c * 0.85 for c in cor])
    ctx.fill()
    ctx.save()
    ctx.scale(1, 0.6)
    ctx.arc(0, 0, 32, 0, 2 * math.pi)
    ctx.restore()
    ctx.set_source_rgb(*cor)
    ctx.fill()
    ctx.arc(14, -4, 5, 0, 2 * math.pi)
    ctx.set_source_rgb(1, 1, 1)
    ctx.fill()
    ctx.arc(15.5, -4, 2.4, 0, 2 * math.pi)
    ctx.set_source_rgb(0.05, 0.05, 0.1)
    ctx.fill()
    ctx.restore()


def _alga(ctx, x, base, h, k, tempo, cor):
    ctx.set_line_cap(1)
    ctx.set_line_width(14 * k)
    ctx.set_source_rgb(*cor)
    ctx.move_to(x, base)
    passos = 9
    for i in range(1, passos + 1):
        t = i / passos
        ctx.line_to(x + math.sin(tempo * 1.8 + t * 3.5 + x * 0.01) * 30 * k * t, base - h * t)
    ctx.stroke()


def _coral(ctx, x, base, k, cor, tempo):
    ctx.set_line_cap(1)
    ctx.set_source_rgb(*cor)

    def ramo(x0, y0, ang, compr, larg, prof):
        if prof == 0:
            ctx.arc(x0, y0, larg * 0.9, 0, 2 * math.pi)
            ctx.fill()
            return
        a = ang + math.sin(tempo * 1.2 + x0 * 0.02 + prof) * 0.04
        x1, y1 = x0 + math.sin(a) * compr, y0 - math.cos(a) * compr
        ctx.set_line_width(larg)
        ctx.move_to(x0, y0)
        ctx.line_to(x1, y1)
        ctx.stroke()
        ramo(x1, y1, a - 0.55, compr * 0.72, larg * 0.75, prof - 1)
        ramo(x1, y1, a + 0.5, compr * 0.72, larg * 0.75, prof - 1)

    ramo(x, base, 0.0, 70 * k, 16 * k, 4)


def fundo_mar(ctx, W, H, tempo, rnd):
    k = W / 1920
    _grad_v(ctx, 0, 0, W, H, (0.1, 0.56, 0.86), (0.01, 0.1, 0.28))
    _raios_de_luz(ctx, W, H, tempo)
    # morros escuros ao longe
    ctx.move_to(0, H)
    for x in range(0, W + 50, 50):
        ctx.line_to(x, H * 0.72 + math.sin(x / 210 + 1) * H * 0.035)
    ctx.line_to(W, H)
    ctx.close_path()
    ctx.set_source_rgb(0.04, 0.22, 0.4)
    ctx.fill()
    # cardume
    cores = [(0.98, 0.6, 0.2), (0.98, 0.85, 0.25), (0.45, 0.82, 0.96), (0.96, 0.5, 0.65)]
    for i in range(9):
        vel = 38 + (i % 4) * 14
        x = (tempo * vel + i * W * 0.23) % (W + 300) - 150
        y = H * (0.16 + (i * 0.13) % 0.46) + math.sin(tempo * 2 + i) * 12
        _peixe(ctx, x, y, k * (0.55 + 0.12 * (i % 4)), cores[i % 4], tempo, i)
    # algas e corais atrás
    r2 = random.Random(31)
    for i in range(9):
        _alga(ctx, W * (0.03 + i * 0.12) + r2.uniform(-20, 20), H * 0.86, r2.uniform(120, 260) * H / 1080,
              k, tempo, (0.1, 0.5 + r2.random() * 0.2, 0.32))
    # chão de areia
    ctx.move_to(0, H)
    ctx.line_to(0, H * 0.84)
    for x in range(0, W + 40, 40):
        ctx.line_to(x, H * 0.84 + math.sin(x / 170) * H * 0.012)
    ctx.line_to(W, H)
    ctx.close_path()
    ctx.set_source_rgb(0.72, 0.63, 0.42)
    ctx.fill()
    for x, tam in ((0.1, 1.0), (0.3, 0.7), (0.72, 0.9), (0.9, 1.1)):
        _coral(ctx, W * x, H * 0.87, k * tam * 1.3, (0.95, 0.4 + 0.2 * tam, 0.45), tempo)
    for i in range(7):  # pedras
        ctx.save()
        ctx.translate(r2.uniform(0, W), H * (0.9 + r2.random() * 0.08))
        ctx.scale(1, 0.55)
        ctx.arc(0, 0, r2.uniform(18, 46) * k * 1.4, 0, 2 * math.pi)
        ctx.restore()
        ctx.set_source_rgb(0.4, 0.4, 0.46)
        ctx.fill()
    # bolhas subindo
    r3 = random.Random(5)
    for i in range(38):
        bx = r3.random() * W + math.sin(tempo * 1.2 + i) * 10
        vel = 30 + (i % 5) * 18
        by = H - ((r3.random() * H + tempo * vel) % H)
        r = (3 + (i % 4) * 2.2) * max(k, 0.5) * 1.3
        ctx.arc(bx, by, r, 0, 2 * math.pi)
        ctx.set_source_rgba(0.85, 0.96, 1, 0.16)
        ctx.fill_preserve()
        ctx.set_source_rgba(0.9, 0.98, 1, 0.55)
        ctx.set_line_width(1.5)
        ctx.stroke()
    return H * 0.84


def _pico(ctx, x, base, w, h, cor, neve=True):
    ctx.move_to(x - w / 2, base)
    for px, py in ((-0.18, 0.7), (-0.05, 0.78), (0, 1.0), (0.12, 0.74), (0.25, 0.6)):
        ctx.line_to(x + w * px, base - h * py)
    ctx.line_to(x + w / 2, base)
    ctx.close_path()
    ctx.set_source_rgb(*cor)
    ctx.fill()
    ctx.move_to(x, base - h)  # lado na sombra
    ctx.line_to(x + w * 0.12, base - h * 0.74)
    ctx.line_to(x + w * 0.25, base - h * 0.6)
    ctx.line_to(x + w / 2, base)
    ctx.line_to(x + w * 0.05, base)
    ctx.close_path()
    ctx.set_source_rgba(0, 0, 0.1, 0.18)
    ctx.fill()
    if neve:
        for px, py in ((0, 1.0), (0.12, 0.74), (0.07, 0.81), (0.02, 0.74), (-0.03, 0.82), (-0.05, 0.78)):
            ctx.line_to(x + w * px, base - h * py)
        ctx.close_path()
        ctx.set_source_rgb(0.97, 0.98, 1)
        ctx.fill()


def montanha(ctx, W, H, tempo, rnd):
    k = W / 1920
    _grad_v(ctx, 0, 0, W, H * 0.7, (0.36, 0.6, 0.92), (0.84, 0.92, 0.99))
    _sol(ctx, W * 0.8, H * 0.15, H * 0.05, tempo=tempo)
    for i, (x, y, s) in enumerate(((0.2, 0.12, 1.0), (0.55, 0.2, 1.2))):
        _nuvem(ctx, (W * x + tempo * 10 * (i + 1)) % (W * 1.2) - W * 0.1, H * y, s * k)
    camadas = ((0.66, (0.66, 0.74, 0.88), 0.5, 0.34, 4), (0.73, (0.46, 0.57, 0.76), 0.42, 0.34, 5),
               (0.79, (0.3, 0.4, 0.55), 0.36, 0.3, 6))
    for c, (base, cor, larg, alt, n) in enumerate(camadas):
        r2 = random.Random(c + 40)
        for i in range(n):
            x = W * (i + 0.5) / n + r2.uniform(-0.04, 0.04) * W
            _pico(ctx, x, H * base, W * larg * r2.uniform(0.8, 1.2), H * alt * r2.uniform(0.7, 1.15), cor, c < 2)
    ctx.rectangle(0, H * 0.79, W, H * 0.21)
    ctx.set_source_rgb(0.34, 0.5, 0.3)
    ctx.fill()
    r4 = random.Random(8)
    for i in range(9):
        _pinheiro(ctx, W * (i + 0.5) / 9 + r4.uniform(-30, 30), H * 0.82, 0.8 * k, (0.1, 0.34, 0.2), False)
    return H * 0.86


def caverna(ctx, W, H, tempo, rnd):
    k = W / 1920
    _grad_v(ctx, 0, 0, W, H, (0.08, 0.07, 0.12), (0.2, 0.14, 0.22))
    r2 = random.Random(9)
    for _ in range(14):  # manchas na parede
        ctx.arc(r2.random() * W, r2.random() * H * 0.7, r2.uniform(60, 200) * k, 0, 2 * math.pi)
        ctx.set_source_rgba(0.3, 0.24, 0.34, 0.12)
        ctx.fill()
    x = -20
    while x < W:  # estalactites
        w = r2.uniform(50, 130) * k * 1.4
        h = r2.uniform(90, 300) * H / 1080
        ctx.move_to(x, 0)
        ctx.line_to(x + w, 0)
        ctx.line_to(x + w * 0.5, h)
        ctx.close_path()
        ctx.set_source_rgb(0.2, 0.16, 0.24)
        ctx.fill()
        ctx.move_to(x + w * 0.5, 0)
        ctx.line_to(x + w, 0)
        ctx.line_to(x + w * 0.5, h)
        ctx.close_path()
        ctx.set_source_rgba(0, 0, 0, 0.25)
        ctx.fill()
        x += w * 0.8
    ctx.rectangle(0, H * 0.8, W, H * 0.2)
    ctx.set_source_rgb(0.17, 0.13, 0.2)
    ctx.fill()
    x = 0
    while x < W:  # estalagmites
        w = r2.uniform(50, 120) * k * 1.4
        h = r2.uniform(50, 170) * H / 1080
        ctx.move_to(x, H * 0.81)
        ctx.line_to(x + w, H * 0.81)
        ctx.line_to(x + w * 0.5, H * 0.81 - h)
        ctx.close_path()
        ctx.set_source_rgb(0.22, 0.18, 0.26)
        ctx.fill()
        x += w * 1.6 + r2.uniform(0, 140)
    for cx, cy, tam in ((0.82, 0.76, 1.0), (0.9, 0.79, 0.7), (0.1, 0.78, 0.8)):  # cristais brilhando
        px, py = W * cx, H * cy
        pulso = 0.5 + 0.5 * math.sin(tempo * 2 + cx * 9)
        g = cairo.RadialGradient(px, py, 0, px, py, 150 * k * tam)
        g.add_color_stop_rgba(0, 0.4, 0.85, 1, 0.45 * (0.6 + pulso * 0.4))
        g.add_color_stop_rgba(1, 0.4, 0.85, 1, 0)
        ctx.arc(px, py, 150 * k * tam, 0, 2 * math.pi)
        ctx.set_source(g)
        ctx.fill()
        for dx, hh in ((-24, 70), (0, 110), (24, 60)):
            ctx.move_to(px + dx * k * tam - 14 * k * tam, py)
            ctx.line_to(px + dx * k * tam, py - hh * k * tam)
            ctx.line_to(px + dx * k * tam + 14 * k * tam, py)
            ctx.close_path()
            ctx.set_source_rgb(0.45, 0.85, 1)
            ctx.fill()
    # tocha com luz tremendo
    tx, ty = W * 0.16, H * 0.5
    ctx.rectangle(tx - 6 * k, ty, 12 * k, 110 * k)
    ctx.set_source_rgb(0.4, 0.27, 0.14)
    ctx.fill()
    fl = math.sin(tempo * 14) * 0.08 + math.sin(tempo * 23) * 0.05
    ctx.save()
    ctx.translate(tx, ty)
    ctx.scale(1 + fl, 1 + fl * 1.5)
    ctx.move_to(0, -64 * k)
    ctx.curve_to(26 * k, -26 * k, 22 * k, 0, 0, 6 * k)
    ctx.curve_to(-22 * k, 0, -26 * k, -26 * k, 0, -64 * k)
    ctx.set_source_rgb(1, 0.6, 0.15)
    ctx.fill()
    ctx.restore()
    g = cairo.RadialGradient(tx, ty - 30 * k, 0, tx, ty - 30 * k, W * 0.4)
    g.add_color_stop_rgba(0, 1, 0.7, 0.3, 0.42 + fl)
    g.add_color_stop_rgba(1, 1, 0.7, 0.3, 0)
    ctx.rectangle(0, 0, W, H)
    ctx.set_source(g)
    ctx.fill()
    g = cairo.RadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, W * 0.75)  # vinheta escura
    g.add_color_stop_rgba(0, 0, 0, 0, 0)
    g.add_color_stop_rgba(1, 0, 0, 0, 0.6)
    ctx.rectangle(0, 0, W, H)
    ctx.set_source(g)
    ctx.fill()
    return H * 0.84


def ceu(ctx, W, H, tempo, rnd):
    k = W / 1920
    _grad_v(ctx, 0, 0, W, H, (0.22, 0.52, 0.95), (0.78, 0.9, 1))
    _sol(ctx, W * 0.75, H * 0.2, H * 0.08, tempo=tempo)
    for i, (x, y, s, v) in enumerate(((0.1, 0.12, 1.2, 14), (0.4, 0.3, 1.6, 9), (0.7, 0.45, 1.0, 20), (0.9, 0.08, 0.8, 12))):
        _nuvem(ctx, (W * x + tempo * v) % (W * 1.25) - W * 0.12, H * y, s * k)
    for camada, (y, cor) in enumerate(((0.9, (0.84, 0.9, 1.0)), (0.86, (0.96, 0.98, 1.0)))):
        for i in range(-1, int(W / 90) + 2):
            ctx.arc(i * 90 + (camada * 45) + math.sin(tempo * 0.5 + i) * 6, H * y + math.sin(i * 1.7) * 14,
                    (70 + (i * 37) % 40) * max(k, 0.55) * 1.4, 0, 2 * math.pi)
            ctx.set_source_rgb(*cor)
            ctx.fill()
    ctx.rectangle(0, H * 0.93, W, H * 0.07)
    ctx.set_source_rgb(0.96, 0.98, 1)
    ctx.fill()
    return H * 0.86


def escola(ctx, W, H, tempo, rnd):
    k = W / 1920
    ctx.rectangle(0, 0, W, H)
    ctx.set_source_rgb(0.93, 0.9, 0.8)
    ctx.fill()
    ctx.rectangle(0, H * 0.5, W, H * 0.25)  # rodapé verde da parede
    ctx.set_source_rgb(0.4, 0.62, 0.55)
    ctx.fill()
    bx, by, bw, bh = W * 0.18, H * 0.1, W * 0.64, H * 0.36
    _rrect(ctx, bx - 14 * k, by - 14 * k, bw + 28 * k, bh + 28 * k, 10 * k)
    ctx.set_source_rgb(0.45, 0.3, 0.18)
    ctx.fill()
    _rrect(ctx, bx, by, bw, bh, 6 * k)
    ctx.set_source_rgb(0.12, 0.3, 0.24)
    ctx.fill()
    r2 = random.Random(17)
    ctx.set_source_rgba(1, 1, 1, 0.7)
    ctx.set_line_cap(1)
    ctx.set_line_width(4 * k + 1)
    for i in range(7):  # riscos de giz
        y = by + bh * (0.15 + i * 0.11)
        x = bx + bw * 0.06
        ctx.move_to(x, y)
        for _ in range(int(r2.uniform(5, 12))):
            x += r2.uniform(20, 60) * k
            ctx.line_to(x, y + r2.uniform(-10, 10) * k)
        ctx.stroke()
    ctx.rectangle(bx, by + bh + 14 * k, bw, 10 * k)  # bandeja do giz
    ctx.set_source_rgb(0.4, 0.27, 0.16)
    ctx.fill()
    cx, cy, rr = W * 0.9, H * 0.18, H * 0.055  # relógio
    ctx.arc(cx, cy, rr, 0, 2 * math.pi)
    ctx.set_source_rgb(1, 1, 1)
    ctx.fill_preserve()
    ctx.set_source_rgb(0.2, 0.2, 0.25)
    ctx.set_line_width(5 * k + 1)
    ctx.stroke()
    for ang, comp, esp in ((tempo * 0.1, 0.5, 4), (tempo * 1.2, 0.8, 2.5)):
        ctx.move_to(cx, cy)
        ctx.line_to(cx + math.sin(ang) * rr * comp, cy - math.cos(ang) * rr * comp)
        ctx.set_line_width(esp * k + 1)
        ctx.stroke()
    ctx.rectangle(0, H * 0.75, W, H * 0.25)  # piso de madeira
    ctx.set_source_rgb(0.66, 0.46, 0.28)
    ctx.fill()
    for i in range(0, W, 160):
        ctx.move_to(i, H * 0.75)
        ctx.line_to(i - 40, H)
        ctx.set_source_rgba(0, 0, 0, 0.14)
        ctx.set_line_width(3)
        ctx.stroke()
    for i in range(5):  # carteiras ao fundo
        x = W * (0.08 + i * 0.2)
        ctx.rectangle(x, H * 0.66, W * 0.12, 12 * k + 4)
        ctx.set_source_rgb(0.5, 0.34, 0.2)
        ctx.fill()
        ctx.rectangle(x + 10 * k, H * 0.66, 8 * k + 2, H * 0.1)
        ctx.rectangle(x + W * 0.12 - 18 * k, H * 0.66, 8 * k + 2, H * 0.1)
        ctx.fill()
    return H * 0.86


CATALOGO.update({
    "fundo_mar": fundo_mar, "oceano": fundo_mar,
    "montanha": montanha, "caverna": caverna, "ceu": ceu, "escola": escola,
})


def obter_cenario(nome):
    """Use no renderizador: devolve a função do cenário, ou 'cidade' se o nome não existir."""
    return CATALOGO.get(nome) or CATALOGO["cidade"]
