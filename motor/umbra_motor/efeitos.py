"""Os 24 efeitos de motion, com os nomes da Biblioteca de Motion apenasdouglas (MIT,
github.com/apenasdouglas/ai-motion-library). Implementação própria em Cairo.

Cada curva recebe t de 0 a 1 e devolve o progresso já com aceleração."""
import math


def clamp(t):
    return max(0.0, min(1.0, t))


# ---------- curvas de ritmo ----------
def ease_in_out(t):
    t = clamp(t)
    return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2


def ease_out(t):
    return 1 - (1 - clamp(t)) ** 3


def overshoot(t, c=1.70158):
    t = clamp(t)
    return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2


def bounce(t):
    t = clamp(t)
    n, d = 7.5625, 2.75
    if t < 1 / d:
        return n * t * t
    if t < 2 / d:
        t -= 1.5 / d
        return n * t * t + .75
    if t < 2.5 / d:
        t -= 2.25 / d
        return n * t * t + .9375
    t -= 2.625 / d
    return n * t * t + .984375


def elastic(t):
    t = clamp(t)
    if t in (0, 1):
        return t
    return 2 ** (-10 * t) * math.sin((t * 10 - .75) * (2 * math.pi) / 3) + 1


def spring(t, rigidez=12, amortecimento=4.5):
    t = clamp(t)
    return 1 - math.exp(-amortecimento * t) * math.cos(rigidez * t)


def pulse(tempo, freq=2.2, amp=.06):
    return 1 + amp * (0.5 + 0.5 * math.sin(tempo * freq * 2 * math.pi))


CURVAS = {"ease in-out": ease_in_out, "overshoot": overshoot, "bounce": bounce,
          "elastic": elastic, "spring": spring, "ease out": ease_out}


# ---------- entradas: devolvem (alpha, dx, dy, escala) ----------
def entrada(nome, t, distancia=140):
    if nome == "fade in":
        return ease_out(t), 0, 0, 1
    if nome == "slide in":
        k = ease_out(t)
        return k, (1 - k) * distancia, 0, 1
    if nome == "pop in":
        return clamp(t * 3), 0, 0, max(0.001, overshoot(t))
    if nome == "scale up":
        return ease_out(t), 0, 0, .8 + .2 * ease_out(t)
    if nome == "blur in":
        k = ease_out(t)
        return k, 0, 0, 1.08 - .08 * k
    if nome == "bounce":
        return clamp(t * 4), 0, -(1 - bounce(t)) * distancia * 2, 1
    if nome == "elastic":
        return clamp(t * 3), 0, 0, max(0.001, elastic(t))
    return 1, 0, 0, 1


def stagger(i, t_global, atraso=.08, dur=.45):
    return clamp((t_global - i * atraso) / dur)


# ---------- texto e números ----------
def typewriter(texto, t):
    n = int(len(texto) * clamp(t))
    return texto[:n]


def count_up(valor, t):
    return valor * ease_out(t)


def formatar_numero(v, modelo):
    """Mantém o formato do número original (1889, 3,5 ou 8.000.000)."""
    casas = 0
    if "," in modelo and modelo.rsplit(",", 1)[1].isdigit() and len(modelo.rsplit(",", 1)[1]) <= 2:
        casas = len(modelo.rsplit(",", 1)[1])
    s = f"{v:,.{casas}f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if len(modelo) == 4 and modelo.isdigit():  # anos não levam ponto
        s = s.replace(".", "")
    return s


def text_swap(palavras, tempo, intervalo=1.0):
    return palavras[int(tempo / intervalo) % len(palavras)]


def ticker(ctx, texto, tempo, y, largura, tema, velocidade=180):
    ctx.select_font_face(tema["fonte"], 0, 1)
    ctx.set_font_size(30)
    w = ctx.text_extents(texto + "   •   ").x_advance
    x = -(tempo * velocidade) % w
    ctx.set_source_rgb(*tema["tinta"])
    while x < largura:
        ctx.move_to(x, y)
        ctx.show_text(texto + "   •   ")
        x += w


# ---------- formas e transições ----------
def draw_on(t):
    return ease_in_out(t)


def wipe(ctx, t, w, h, cor):
    k = ease_in_out(t)
    ctx.set_source_rgb(*cor)
    ctx.rectangle(0, 0, w * k, h)
    ctx.fill()


def punch_zoom(t_desde_batida, forca=.10, dur=.35):
    if t_desde_batida < 0 or t_desde_batida > dur:
        return 1.0
    k = t_desde_batida / dur
    return 1 + forca * (1 - ease_out(k)) * min(1, k * 8)


def bar_grow(t):
    return ease_out(t)


def mask_reveal(ctx, t, x, y, w, h):
    """Recorta a área visível de baixo para cima; chamar antes de desenhar e depois ctx.restore()."""
    k = ease_out(t)
    ctx.save()
    ctx.rectangle(x, y + h * (1 - k), w, h * k)
    ctx.clip()


LISTA = ["fade in", "slide in", "pop in", "scale up", "blur in", "stagger", "overshoot",
         "bounce", "spring", "ease in-out", "elastic", "pulse", "typewriter", "count-up",
         "word reveal", "ticker", "highlight", "text swap", "draw-on", "mask reveal",
         "wipe", "punch zoom", "bar grow", "morph"]
