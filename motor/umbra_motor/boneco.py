"""Bonecos palito 2D: esqueleto, poses, interpolação e desenho com Cairo."""
import math

# Comprimentos em pixels para escala 1.0 (boneco de ~400 px em 1080p)
TORSO, PESCOCO, CABECA = 118, 14, 40
BRACO, ANTEBRACO = 66, 60
COXA, CANELA = 78, 74

# Ângulos em graus a partir de "para baixo"; positivo vai para a direita da tela.
# Antebraço e canela são relativos ao segmento de cima.
POSES = {
    "em_pe":      dict(tronco=0, cabeca=0, ba=-14, aa=-6, bb=14, ab=6, pa=-9, ja=0, pb=9, jb=0),
    "falando":    dict(tronco=-2, cabeca=-4, ba=-22, aa=-55, bb=28, ab=70, pa=-9, ja=0, pb=9, jb=0),
    "apontando":  dict(tronco=3, cabeca=6, ba=-14, aa=-8, bb=92, ab=4, pa=-11, ja=0, pb=9, jb=0),
    "comemorando": dict(tronco=0, cabeca=-6, ba=-126, aa=-34, bb=126, ab=34, pa=-16, ja=0, pb=16, jb=0),
    "pensando":   dict(tronco=-3, cabeca=12, ba=-28, aa=118, bb=52, ab=158, pa=-8, ja=0, pb=10, jb=0),
    "triste":     dict(tronco=5, cabeca=22, ba=-5, aa=-4, bb=8, ab=4, pa=-6, ja=0, pb=6, jb=0),
    "surpreso":   dict(tronco=-4, cabeca=-8, ba=-118, aa=-38, bb=118, ab=38, pa=-14, ja=0, pb=14, jb=0),
    "andando":    dict(tronco=4, cabeca=2, ba=-20, aa=-20, bb=20, ab=20, pa=-22, ja=10, pb=22, jb=10),
    "correndo":   dict(tronco=14, cabeca=4, ba=-45, aa=-80, bb=45, ab=80, pa=-38, ja=40, pb=38, jb=30),
    "bracos_cruzados": dict(tronco=0, cabeca=-2, ba=-24, aa=128, bb=24, ab=-128, pa=-10, ja=0, pb=10, jb=0),
}

EMOCAO_POR_POSE = {"comemorando": "feliz", "triste": "triste", "surpreso": "surpreso",
                   "pensando": "neutro", "falando": "feliz", "correndo": "assustado"}


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def mistura(a, b, t):
    t = ease(t)
    return {k: a[k] + (b[k] - a[k]) * t for k in a}


def pose_animada(nome, tempo, energia=1.0):
    """Pose com movimento vivo: respiração, gestos e ciclo de passos."""
    p = dict(POSES.get(nome, POSES["em_pe"]))
    resp = math.sin(tempo * 2.2)
    p["tronco"] += resp * 1.2
    if nome == "falando":
        g = math.sin(tempo * 5.3) * energia
        p["bb"] += g * 14
        p["ab"] += g * 22
        p["aa"] += math.sin(tempo * 3.7) * 12 * energia
        p["cabeca"] += math.sin(tempo * 2.9) * 4
    elif nome in ("andando", "correndo"):
        vel = 7.5 if nome == "andando" else 13
        amp = 1.0 if nome == "andando" else 1.25
        c = math.sin(tempo * vel)
        p["pa"] = -c * 26 * amp
        p["pb"] = c * 26 * amp
        p["ja"] = 12 + max(0, c) * 34 * amp
        p["jb"] = 12 + max(0, -c) * 34 * amp
        p["ba"] = c * 26 * amp - 6
        p["bb"] = -c * 26 * amp + 6
    elif nome == "comemorando":
        p["ba"] += math.sin(tempo * 9) * 10
        p["bb"] -= math.sin(tempo * 9) * 10
    elif nome == "pensando":
        p["cabeca"] += math.sin(tempo * 1.3) * 3
    return p


def pulo(nome, tempo):
    if nome == "comemorando":
        return -abs(math.sin(tempo * 4.5)) * 34
    if nome == "correndo":
        return -abs(math.sin(tempo * 13)) * 12
    if nome == "andando":
        return -abs(math.sin(tempo * 7.5)) * 5
    return math.sin(tempo * 2.2) * 1.5


def _ponto(x, y, ang, comp):
    r = math.radians(ang)
    return x + math.sin(r) * comp, y + math.cos(r) * comp


def desenhar(ctx, x, y, escala, pose, tinta, emocao="neutro", olhar=1, fala=0.0, espessura=9, cor_pele=None):
    """Desenha o boneco com o quadril em (x, y)."""
    s = escala
    ctx.save()
    ctx.set_line_cap(1)  # ROUND
    ctx.set_line_join(1)
    ctx.set_line_width(espessura * s)
    ctx.set_source_rgb(*tinta)
    t = math.radians(pose["tronco"])
    ombro = (x + math.sin(t) * TORSO * s, y - math.cos(t) * TORSO * s)
    pesc = (ombro[0] + math.sin(t) * PESCOCO * s, ombro[1] - math.cos(t) * PESCOCO * s)
    ch = math.radians(pose["tronco"] + pose["cabeca"])
    centro = (pesc[0] + math.sin(ch) * CABECA * s, pesc[1] - math.cos(ch) * CABECA * s)

    def membro(base, a1, a2, l1, l2):
        m = _ponto(base[0], base[1], a1, l1 * s)
        f = _ponto(m[0], m[1], a1 + a2, l2 * s)
        ctx.move_to(*base)
        ctx.line_to(*m)
        ctx.line_to(*f)
        ctx.stroke()
        return f

    # pernas e tronco
    membro((x, y), pose["pa"], pose["ja"], COXA, CANELA)
    membro((x, y), pose["pb"], pose["jb"], COXA, CANELA)
    ctx.move_to(x, y)
    ctx.line_to(*pesc)
    ctx.stroke()
    # braços (o de trás primeiro)
    membro(ombro, pose["ba"], pose["aa"], BRACO, ANTEBRACO)
    mao = membro(ombro, pose["bb"], pose["ab"], BRACO, ANTEBRACO)

    # cabeça
    ctx.arc(centro[0], centro[1], CABECA * s, 0, 2 * math.pi)
    if cor_pele:
        ctx.set_source_rgb(*cor_pele)
        ctx.fill_preserve()
        ctx.set_source_rgb(*tinta)
    ctx.stroke()
    _rosto(ctx, centro, s, emocao, olhar, fala, pose["cabeca"])
    ctx.restore()
    return mao


def _rosto(ctx, c, s, emocao, olhar, fala, inclinacao):
    cx, cy = c[0] + olhar * 8 * s, c[1] + max(-6, min(10, inclinacao * 0.25)) * s
    ctx.set_line_width(5 * s)
    for dx in (-13, 13):
        if emocao == "feliz":
            ctx.arc(cx + dx * s, cy - 4 * s, 6 * s, math.pi * 1.1, math.pi * 1.9)
            ctx.stroke()
        else:
            r = 6.5 if emocao in ("surpreso", "assustado") else 4.5
            ctx.arc(cx + dx * s, cy - 6 * s, r * s, 0, 2 * math.pi)
            ctx.fill()
    my = cy + 14 * s
    if emocao in ("surpreso", "assustado"):
        ctx.arc(cx, my + 2 * s, 7 * s, 0, 2 * math.pi)
        ctx.stroke()
    elif emocao == "triste":
        ctx.arc(cx, my + 10 * s, 10 * s, math.pi * 1.2, math.pi * 1.8)
        ctx.stroke()
    elif fala > 0.05:
        ctx.save()
        ctx.translate(cx, my)
        ctx.scale(1, 0.35 + fala * 0.9)
        ctx.arc(0, 0, 9 * s, 0, 2 * math.pi)
        ctx.restore()
        ctx.fill()
    else:
        ctx.arc(cx, my - 4 * s, 11 * s, math.pi * 0.2, math.pi * 0.8)
        ctx.stroke()
