"""Thumbnails feitas a partir do PRÓPRIO modelo do vídeo.

Abre o modelo HTML com o roteiro do vídeo, fotografa vários momentos (sem legenda e sem marca), escolhe os
quadros com mais impacto visual, ajusta cor, contraste e nitidez, e coloca o texto gigante no lugar mais
livre da imagem. Saem 3 opções (para o "Testar e comparar" do YouTube) em 1280x720 e uma capa vertical para Shorts.

  python -m umbra_motor.thumb 14 roteiro.txt --texto "R$ 1 MILHÃO" -o saida/capa
"""
import argparse
import io
import math
import os
import re

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageStat

from . import html_render

FONTE = None
AMARELO = (255, 214, 10)


def _fonte(tam):
    global FONTE
    if FONTE is None:
        cands = ["/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf",
                 os.path.expanduser("~/.local/share/fonts/Anton-Regular.ttf")]
        try:
            from . import estilo_ese
            estilo_ese.garantir_fonte()
        except Exception:
            pass
        FONTE = next((c for c in cands if os.path.exists(c)), None)
        if FONTE is None:
            import subprocess
            r = subprocess.run(["fc-match", "-f", "%{file}", "Anton:style=Regular"], capture_output=True, text=True)
            FONTE = r.stdout.strip() or "DejaVuSans-Bold.ttf"
    return ImageFont.truetype(FONTE, tam)


# ---------- 1. fotografar o modelo ----------
ESCONDER = "#cap,#marca,#prog,#ov{display:none!important;opacity:0!important}"


def fotografar(tid, roteiro, formato, momentos=8):
    """Devolve [(imagem, indice_cena, tempo)] de vários momentos do vídeo, sem legenda."""
    linhas = html_render._linhas(roteiro)
    for l in linhas:
        l["dur"] = round(max(3.2, len(l["narracao"].split()) * 0.36 + 0.6), 3)
    W, H = (1080, 1920) if formato == "vertical" else (1920, 1080)
    inicios, t = [], 0.0
    for l in linhas:
        inicios.append(t)
        t += l["dur"]
    # um momento por cena (já com a animação de entrada terminada), no máximo `momentos`
    passo = max(1, math.ceil(len(linhas) / momentos))
    alvos = [(k, inicios[k] + max(1.2, linhas[k]["dur"] - 0.35)) for k in range(0, len(linhas), passo)]
    pagina = html_render.montar_html(tid, linhas, "", formato, None)
    fotos = []
    from playwright.sync_api import sync_playwright
    try:
        with sync_playwright() as p:
            nav = p.chromium.launch(args=["--disable-gpu-vsync"])
            pg = nav.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
            pg.add_init_script(html_render.RELOGIO)
            pg.goto("file://" + os.path.abspath(pagina) + "#auto")
            pg.evaluate("document.fonts.ready")
            pg.add_style_tag(content=ESCONDER)
            agora = 0.0
            for k, alvo in alvos:
                while agora < alvo - 1e-6:  # avança em passos de 1 quadro para as animações ficarem certas
                    pg.evaluate("window.__avancar(33.333)")
                    agora += 1 / 30
                png = pg.screenshot(type="png")
                fotos.append((Image.open(io.BytesIO(png)).convert("RGB"), k, alvo))
            nav.close()
    finally:
        os.remove(pagina)
    return fotos, linhas


# ---------- 2. escolher o melhor quadro ----------
def _colorido(im):
    """Medida de cor viva (Hasler & Süsstrunk) + quantidade de detalhe."""
    pequeno = im.resize((160, 90 if im.width > im.height else 284))
    px = list(pequeno.getdata())
    rg = [r - g for r, g, b in px]
    yb = [(r + g) / 2 - b for r, g, b in px]
    def ms(v):
        m = sum(v) / len(v)
        return m, (sum((x - m) ** 2 for x in v) / len(v)) ** 0.5
    (mrg, srg), (myb, syb) = ms(rg), ms(yb)
    cor = (srg ** 2 + syb ** 2) ** 0.5 + 0.3 * (mrg ** 2 + myb ** 2) ** 0.5
    borda = ImageStat.Stat(pequeno.convert("L").filter(ImageFilter.FIND_EDGES)).mean[0]
    brilho = ImageStat.Stat(pequeno.convert("L")).mean[0]
    escuro = max(0, 45 - brilho) * 1.5  # quadro quase preto não vende
    return cor + borda * 2.2 - escuro


def escolher(fotos, linhas, texto):
    chaves = {w.lower() for w in re.findall(r"\w{3,}", texto or "")}
    notas = []
    for im, k, _ in fotos:
        n = _colorido(im)
        fala = linhas[k]["narracao"].lower()
        if chaves and any(c in fala for c in chaves):
            n += 25
        if re.search(r"\d", fala):
            n += 8
        if k == 0:
            n -= 6  # a primeira cena costuma ser só abertura
        notas.append(n)
    ordem = sorted(range(len(fotos)), key=lambda i: -notas[i])
    return [fotos[i] for i in ordem]


# ---------- 3. acabamento ----------
def _graduar(im):
    im = ImageEnhance.Color(im).enhance(1.28)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=90, threshold=2))
    W, H = im.size
    vin = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(vin)
    for i in range(40):
        a = int(95 * (1 - i / 40) ** 2)
        d.rectangle([i * W / 80, i * H / 80, W - i * W / 80, H - i * H / 80], outline=a, width=int(W / 80) + 1)
    vin = vin.filter(ImageFilter.GaussianBlur(W / 25))
    preto = Image.new("RGB", (W, H), (0, 0, 0))
    return Image.composite(preto, im, vin)


def _zoom(im, fator, foco=(0.5, 0.5), alvo=(0.5, 0.5)):
    """Aproxima o quadro deixando o assunto (foco) na posição `alvo` da capa (regra dos terços)."""
    W, H = im.size
    w, h = W / fator, H / fator
    x = min(max(0, foco[0] * W - alvo[0] * w), W - w)
    y = min(max(0, foco[1] * H - alvo[1] * h), H - h)
    return im.crop((int(x), int(y), int(x + w), int(y + h))).resize((W, H), Image.LANCZOS)


def _centro_de_interesse(im):
    """Onde está o assunto (personagem/objeto): centro de massa das bordas."""
    p = im.resize((64, 36 if im.width > im.height else 114)).convert("L").filter(ImageFilter.FIND_EDGES)
    w, h = p.size
    tot = sx = sy = 0
    for j in range(h):
        for i in range(w):
            v = p.getpixel((i, j)) ** 1.5
            tot += v
            sx += v * i
            sy += v * j
    return (sx / tot / w, sy / tot / h) if tot else (0.5, 0.5)


def _regiao_livre(im, lados=True):
    """Lugar com menos detalhe para o texto: 'topo', 'base', 'esquerda' ou 'direita'."""
    p = im.convert("L").filter(ImageFilter.FIND_EDGES)
    W, H = p.size
    m = lambda caixa: ImageStat.Stat(p.crop(caixa)).mean[0]
    notas = {"topo": m((0, 0, W, int(H * 0.38))), "base": m((0, int(H * 0.62), W, H)) * 1.12}
    if lados:
        notas["esquerda"] = m((0, 0, int(W * 0.5), H)) * 1.05
        notas["direita"] = m((int(W * 0.5), 0, W, H)) * 1.05
    return min(notas, key=notas.get)


def _quebrar(texto, n_max=2):
    pal = texto.split()
    if len(pal) <= 2 or len(texto) <= 12:
        return [texto]
    if n_max >= 3 and len(pal) >= 3:
        alvo = len(texto) / 3
        out, atual = [], []
        for w in pal:
            if atual and len(" ".join(atual + [w])) > alvo * 1.25 and len(out) < 2:
                out.append(" ".join(atual))
                atual = []
            atual.append(w)
        return out + [" ".join(atual)]
    def ruim(k):  # não deixar "R$" ou um número sozinho no fim da linha
        return re.fullmatch(r"[R$\d.,]+", pal[k - 1]) is not None
    meio = min(range(1, len(pal)), key=lambda k: abs(len(" ".join(pal[:k])) - len(" ".join(pal[k:]))) + (99 if ruim(k) else 0))
    return [" ".join(pal[:meio]), " ".join(pal[meio:])]


def texto(im, txt, onde="topo", larg=0.9, tam_max=None, inclinar=-2.5, alinhar="centro", linhas_max=2, medir=False):
    """Texto gigante: branco com contorno preto grosso e sombra; números e palavras-chave em amarelo."""
    W, H = im.size
    if onde in ("esquerda", "direita"):
        larg, linhas_max = 0.46, 3
        alinhar = onde
    linhas = _quebrar(txt.upper(), linhas_max)
    tam = tam_max or int(H * (0.26 if len(linhas) == 1 else 0.19 if len(linhas) == 2 else 0.16))
    while tam > 30:
        f = _fonte(tam)
        if max(f.getlength(l) for l in linhas) <= W * larg:
            break
        tam -= 4
    f = _fonte(tam)
    borda = max(6, int(tam * 0.085))
    alt = int(tam * 1.02)
    camada = Image.new("RGBA", (W, alt * len(linhas) + borda * 6), (0, 0, 0, 0))
    sombra = Image.new("RGBA", camada.size, (0, 0, 0, 0))
    d, ds = ImageDraw.Draw(camada), ImageDraw.Draw(sombra)
    for i, l in enumerate(linhas):
        lw = f.getlength(l)
        x = (W - lw) / 2 if alinhar == "centro" else W * 0.05 if alinhar == "esquerda" else W * 0.95 - lw
        y = borda * 2 + i * alt
        ds.text((x + borda * 0.9, y + borda * 1.2), l, font=f, fill=(0, 0, 0, 200), stroke_width=borda, stroke_fill=(0, 0, 0, 200))
        for pal in re.finditer(r"\S+", l):  # palavra a palavra, para destacar números
            px = x + f.getlength(l[:pal.start()])
            cor = AMARELO if re.search(r"\d|[$%?!]", pal.group()) else (255, 255, 255)
            d.text((px, y), pal.group(), font=f, fill=cor, stroke_width=borda, stroke_fill=(10, 10, 12))
    sombra = sombra.filter(ImageFilter.GaussianBlur(borda * 0.8))
    sombra.alpha_composite(camada)
    caixa = sombra.getbbox() or (0, 0, W, sombra.height)
    sombra = sombra.crop((max(0, caixa[0] - 8), caixa[1], min(W, caixa[2] + 8), caixa[3]))
    camada = sombra.rotate(inclinar, resample=Image.BICUBIC, expand=True)
    cw, ch = camada.size
    m = int(H * 0.03)
    if alinhar == "esquerda":
        x0 = int(W * 0.035)
    elif alinhar == "direita":
        x0 = int(W * 0.965 - cw)
    else:
        x0 = int((W - cw) / 2)
    if onde in ("esquerda", "direita", "meio"):
        y0 = int((H - ch) / 2)
    else:
        y0 = m if onde == "topo" else H - ch - m
    x0 = min(max(0, x0), max(0, W - cw))
    y0 = min(max(0, y0), max(0, H - ch))
    if medir:
        cheio = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cheio.alpha_composite(camada, (x0, y0))
        return cheio
    base = im.convert("RGBA")
    base.alpha_composite(camada, (x0, y0))
    return base.convert("RGB")


def texto_melhor(im, txt, opcoes=("topo", "base", "esquerda", "direita"), **kw):
    """Testa cada posição e fica com a que cobre MENOS o assunto (menos detalhe por baixo das letras)."""
    bordas = im.convert("L").filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(9))
    preferencia = {"topo": 1.0, "base": 1.1, "esquerda": 1.05, "direita": 1.05}
    melhor, nota_m = None, None
    for onde in opcoes:
        mascara = texto(im, txt, onde, medir=True, **kw).getchannel("A").point(lambda a: 255 if a > 40 else 0)
        area = ImageStat.Stat(mascara).mean[0] or 1
        coberto = ImageStat.Stat(Image.composite(bordas, Image.new("L", im.size, 0), mascara)).mean[0] / area * 255
        nota = coberto * preferencia.get(onde, 1)
        if nota_m is None or nota < nota_m:
            melhor, nota_m = onde, nota
    return texto(im, txt, melhor, **kw), melhor


def seta(im, alvo, cor=(235, 30, 40)):
    """Seta vermelha curva apontando para o assunto (clássico das capas que mais clicam)."""
    W, H = im.size
    camada = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    ax, ay = alvo[0] * W, alvo[1] * H
    lado = -1 if ax > W / 2 else 1
    sx, sy = ax + lado * W * 0.22, ay + H * 0.18
    pts = [(sx + (ax - sx) * t + lado * math.sin(t * math.pi) * W * 0.05, sy + (ay - sy) * t) for t in [i / 20 for i in range(17)]]
    for w, c in ((int(H * 0.034), (255, 255, 255, 255)), (int(H * 0.022), cor + (255,))):
        d.line(pts, fill=c, width=w, joint="curve")
    ang = math.atan2(ay - pts[-1][1], ax - pts[-1][0])
    tip = (ax - math.cos(ang) * H * 0.02, ay - math.sin(ang) * H * 0.02)
    for esc, c in ((1.35, (255, 255, 255, 255)), (1.0, cor + (255,))):
        r = H * 0.05 * esc
        d.polygon([tip, (tip[0] - r * math.cos(ang - 0.55), tip[1] - r * math.sin(ang - 0.55)),
                   (tip[0] - r * math.cos(ang + 0.55), tip[1] - r * math.sin(ang + 0.55))], fill=c)
    base = im.convert("RGBA")
    base.alpha_composite(camada)
    return base.convert("RGB")


# ---------- arte desenhada por IA de imagem (opcional) ----------
CENA_NICHO = {"misterio": "dark moody night scene, cold blue and red light, fog, suspense",
              "historia": "historical setting, warm golden light, epic atmosphere",
              "ciencia": "space and science setting, glowing planets, cosmic light",
              "dinheiro": "piles of cash and gold coins flying, green and gold glow",
              "sobrevivencia": "wild dangerous nature, dramatic sky, survival gear"}


def prompt_arte(titulo, texto_capa="", nicho="e se", expressao="shocked"):
    """Pedido para a IA desenhar a capa no estilo dos canais 'E se' (sem texto: o texto entra depois, perfeito)."""
    return ("YouTube thumbnail illustration, 16:9, bold clean 2D cartoon vector style like the most popular "
            "'What If' animated channels. Main character: round white head, small black hair tuft, big expressive eyes, "
            f"yellow hoodie, {expressao} expression, large in frame, dynamic pose. Scene that clearly shows: \"{titulo}\". "
            f"{CENA_NICHO.get(nicho, 'vivid colorful environment')}. Strong rim light, glow behind the character, "
            "speed lines, depth of field background, high contrast, saturated colors, one clear focal point, "
            "empty space at the top for a title. Absolutely no text, no letters, no numbers, no logos, no watermark.")


def arte_ia(titulo, texto_capa, saida_png, nicho="e se", aviso=print):
    """Desenha a cena da capa com uma IA de imagem compatível com OpenAI (/images/generations).
    Configure UMBRA_IMG_KEY (e se quiser UMBRA_IMG_BASE e UMBRA_IMG_MODEL). Sem chave, devolve None."""
    chave = os.environ.get("UMBRA_IMG_KEY")
    if not chave:
        return None
    import base64
    import json
    import urllib.request
    base = os.environ.get("UMBRA_IMG_BASE", "https://api.openai.com/v1").rstrip("/")
    corpo = {"model": os.environ.get("UMBRA_IMG_MODEL", "gpt-image-1"), "prompt": prompt_arte(titulo, texto_capa, nicho),
             "size": os.environ.get("UMBRA_IMG_TAMANHO", "1536x1024"), "n": 1}
    req = urllib.request.Request(base + "/images/generations", data=json.dumps(corpo).encode(), method="POST",
                                 headers={"Authorization": "Bearer " + chave, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            d = json.load(r)["data"][0]
        if not d.get("b64_json") and not str(d.get("url", "")).startswith("https://"):
            raise RuntimeError("URL de imagem inválida (só https)")
        dados = base64.b64decode(d["b64_json"]) if d.get("b64_json") else urllib.request.urlopen(d["url"], timeout=60).read()  # nosec B310: só https
        with open(saida_png, "wb") as f:
            f.write(dados)
        return saida_png
    except Exception as e:
        aviso(f"IA de imagem falhou ({str(e)[:120]}); usando o quadro do modelo.")
        return None


VISUAL_NICHO = {"e se": ("amarelo", (0.98, 0.78, 0.15), False), "dinheiro": ("verde", (0.25, 0.78, 0.45), False),
                "sobrevivencia": ("vermelho", (0.92, 0.32, 0.25), False), "misterio": ("preto", (0.86, 0.15, 0.18), True),
                "historia": ("vermelho", (0.85, 0.62, 0.25), False), "ciencia": ("azul", (0.25, 0.6, 1.0), False)}


def capa_desenhada(titulo, texto_capa, saida_jpg, nicho="e se", cenario=None, lado=1, dividida=None,
                   hora="dia", perto=False, semente=0):
    """Capa pronta (com texto) desenhada pelo motor para ESTE tema. `dividida` = (esq, dir, cen_e, cen_d)."""
    from . import estilo_ese
    moletom, cor, escuro = VISUAL_NICHO.get(nicho, VISUAL_NICHO["e se"])
    png = os.path.splitext(saida_jpg)[0] + "-arte.png"
    if dividida:
        estilo_ese.capa_dividida(png, *dividida, moletom=moletom, escuro=escuro)
        im = _graduar(Image.open(png).convert("RGB"))
    else:
        estilo_ese.capa_tema(png, titulo, nicho, moletom, cor, escuro, lado=lado, cenario=cenario, hora=hora,
                             perto=perto, semente=semente)
        im, _ = texto_melhor(_graduar(Image.open(png).convert("RGB")), texto_capa, ("topo",), inclinar=-2.5 * lado,
                             tam_max=int(720 * 0.22))
    im.save(saida_jpg, quality=92)
    return saida_jpg


def arte_motor(titulo, saida_png, nicho="e se", lado=1):
    """Cena do tema desenhada pelo próprio motor (cenário + objeto gigante + personagem reagindo), sem texto."""
    try:
        from . import estilo_ese
        moletom, cor, escuro = VISUAL_NICHO.get(nicho, VISUAL_NICHO["e se"])
        return estilo_ese.capa_tema(saida_png, titulo, nicho, moletom, cor, escuro, lado=lado)
    except Exception:
        return None


# ---------- 4. tudo junto ----------
def gerar(tid, roteiro, texto_capa, saida_base, vertical_tambem=True, aviso=print, titulo=None, nicho="e se", pular=0):
    """Gera saida_base-1.jpg, -2.jpg, -3.jpg (1280x720) e saida_base-shorts.jpg (1080x1920).
    Com UMBRA_IMG_KEY a opção 1 é uma arte desenhada por IA só para esse vídeo; as outras saem do modelo.
    `pular` evita repetir o mesmo quadro quando vários vídeos do canal usam o mesmo modelo."""
    os.makedirs(os.path.dirname(os.path.abspath(saida_base)), exist_ok=True)
    arte = arte_ia(titulo or texto_capa, texto_capa, saida_base + "-arte.png", nicho, aviso) if titulo else None
    propria = False
    if titulo and not arte:  # sem IA de fora: o próprio motor desenha a cena do tema
        arte = arte_motor(titulo, saida_base + "-arte.png", nicho)
        propria = bool(arte)
    # a capa sai do MESMO modelo do vídeo; só 02 (Shorts) tem um irmão horizontal idêntico
    th = {"02": "01"}.get(tid, tid)
    formato = html_render.formato_do_template(th)
    fotos, linhas = fotografar(th, roteiro, formato)
    melhores = escolher(fotos, linhas, texto_capa)
    if pular:
        r = pular % len(melhores)
        melhores = melhores[r:] + melhores[:r]
    feitos = []
    if arte:
        im = Image.open(arte).convert("RGB")
        w, h = im.size
        alvo_h = int(w * 9 / 16)
        im = im.crop((0, (h - alvo_h) // 2, w, (h - alvo_h) // 2 + alvo_h)).resize((1280, 720), Image.LANCZOS)
        im, _ = texto_melhor(_graduar(im), texto_capa, ("topo",) if propria else ("topo", "base", "esquerda", "direita"),
                             inclinar=-2.5, tam_max=int(720 * 0.22) if propria else None)
        im.save(f"{saida_base}-1.jpg", quality=92)
        feitos.append(f"{saida_base}-1.jpg")
    for i, (im, k, t) in enumerate(melhores[:3 - len(feitos)], len(feitos)):
        lateral = formato == "vertical"
        if lateral:  # modelo só vertical: assunto à direita, fundo do quadro e texto à esquerda
            im = _vertical_para_largo(im)
        foco = _centro_de_interesse(im)
        im = im.resize((1280, 720), Image.LANCZOS)
        if i == 2 and not lateral:
            im = _zoom(im, 1.3, foco)
            foco = (0.5, 0.55)
        im = _graduar(im)
        if lateral:
            im = texto(im, texto_capa, "meio", larg=0.54, tam_max=int(720 * (0.24 if len(texto_capa) <= 12 else 0.19)), inclinar=(-2.5, 2, -1.5)[i], alinhar="esquerda",
                       linhas_max=3 if len(texto_capa) > 22 else 2)
        else:
            im, _ = texto_melhor(im, texto_capa, inclinar=(-2.5, 2, -1.5)[i])
        arq = f"{saida_base}-{i + 1}.jpg"
        im.save(arq, quality=92)
        feitos.append(arq)
    if vertical_tambem:
        tv = {"01": "02"}.get(tid, tid)
        if html_render.formato_do_template(tv) == "vertical":
            fv, lv = fotografar(tv, roteiro, "vertical", 5)
            im = escolher(fv, lv, texto_capa)[0][0].resize((1080, 1920), Image.LANCZOS)
        else:  # modelo só horizontal: recorte 9:16 em volta do assunto do melhor quadro
            quadro = melhores[0][0]
            fx, _ = _centro_de_interesse(quadro)
            w = int(quadro.height * 9 / 16)
            x = int(min(max(0, fx * quadro.width - w / 2), quadro.width - w))
            im = quadro.crop((x, 0, x + w, quadro.height)).resize((1080, 1920), Image.LANCZOS)
        im, _ = texto_melhor(_graduar(im), texto_capa, ("topo", "base"), larg=0.9)
        arq = f"{saida_base}-shorts.jpg"
        im.save(arq, quality=92)
        feitos.append(arq)
    aviso("Capas: " + ", ".join(os.path.basename(f) for f in feitos))
    return feitos


def fotografar_cenas(cenas, formato="longo", tema="papel", momentos=8):
    """Mesmo que fotografar(), mas para vídeos do motor de personagens (render.py)."""
    import cairo
    from . import render
    W, H = render.FORMATOS[formato]
    fotos = []
    boas = [k for k, c in enumerate(cenas) if c.get("layout") not in ("titulo",)] or list(range(len(cenas)))
    passo = max(1, math.ceil(len(boas) / momentos))
    for k in boas[::passo]:
        c = dict(cenas[k])
        # capa limpa: sem letreiros e contadores do vídeo (o texto da capa entra depois); rótulo de objeto fica
        if not c.get("objeto"):
            c["destaque"] = None
        if c.get("layout") == "numero":
            c["layout"] = "boneco_objeto"
        c.setdefault("duracao", max(3.0, len(c["texto"].split()) * 0.36 + 0.6))
        c["_indice"] = k
        c.setdefault("_palavras", render._tempos_palavras(c["texto"], c["duracao"]))
        surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        render.quadro(surf, render.TEMAS[tema], c, max(1.0, c["duracao"] - 0.4), W, H, formato == "shorts", False, False)
        buf = io.BytesIO()
        surf.write_to_png(buf)
        fotos.append((Image.open(io.BytesIO(buf.getvalue())).convert("RGB"), k, 0))
    return fotos, [{"narracao": c["texto"]} for c in cenas]


def gerar_de_cenas(cenas, texto_capa, saida_base, aviso=print, titulo=None, nicho="e se"):
    """Capa 1280x720 de um vídeo do motor de personagens: opção 1 desenhada para o tema, as outras das cenas."""
    fotos, linhas = fotografar_cenas(cenas, "longo")
    feitos = []
    arte = arte_motor(titulo, saida_base + "-arte.png", nicho) if titulo else None
    if arte:
        im = Image.open(arte).convert("RGB")
        im, _ = texto_melhor(_graduar(im), texto_capa, ("topo",), inclinar=-2.5, tam_max=int(720 * 0.22))
        im.save(f"{saida_base}-1.jpg", quality=92)
        feitos.append(f"{saida_base}-1.jpg")
    for i, (im, k, _) in enumerate(escolher(fotos, linhas, texto_capa)[:3 - len(feitos)], len(feitos)):
        im = _zoom(im.resize((1280, 720), Image.LANCZOS), (1.1, 1.18, 1.25)[i], (0.5, 0.58), (0.5, 0.58))
        im, _ = texto_melhor(_graduar(im), texto_capa, inclinar=(-2.5, 2, -1.5)[i])
        arq = f"{saida_base}-{i + 1}.jpg"
        im.save(arq, quality=92)
        feitos.append(arq)
    aviso("Capas: " + ", ".join(os.path.basename(f) for f in feitos))
    return feitos


def _janela_vertical(im, prop=0.75):
    """Recorte vertical (largura/altura = prop) na altura com mais conteúdo."""
    W, H = im.size
    h = min(H, int(W / prop))
    e = im.convert("L").resize((54, 96)).filter(ImageFilter.FIND_EDGES)
    linhas = [sum(e.getpixel((i, j)) for i in range(54)) for j in range(96)]
    jh = int(96 * h / H)
    melhor = max(range(0, 96 - jh + 1), key=lambda j: sum(linhas[j:j + jh]))
    y = int(melhor * H / 96)
    return im.crop((0, y, W, y + h))


def _vertical_para_largo(im):
    """Modelo vertical em capa 16:9: assunto inteiro à direita, fundo do próprio quadro, espaço do texto à esquerda."""
    W, H = 1920, 1080
    fundo = im.resize((W, int(W * im.height / im.width))).crop((0, 300, W, 300 + H)).filter(ImageFilter.GaussianBlur(28))
    fundo = ImageEnhance.Brightness(fundo).enhance(0.6)
    assunto = _janela_vertical(im).resize((int(H * 0.75), H), Image.LANCZOS)
    m = Image.new("L", assunto.size, 255)  # borda esquerda suave para fundir com o fundo
    d = ImageDraw.Draw(m)
    for i in range(90):
        d.line([(i, 0), (i, H)], fill=int(255 * i / 90))
    fundo.paste(assunto, (W - assunto.width, 0), m)
    sombra = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(sombra)
    for x in range(0, W - assunto.width + 120, 4):
        d.line([(x, 0), (x, H)], fill=int(170 * max(0, 1 - x / (W - assunto.width + 120)) ** 0.8), width=4)
    return Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), fundo, sombra)


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.thumb")
    ap.add_argument("template")
    ap.add_argument("roteiro")
    ap.add_argument("--texto", required=True)
    ap.add_argument("-o", "--saida", default="capa")
    a = ap.parse_args(argv)
    gerar(a.template, open(a.roteiro, encoding="utf-8").read(), a.texto, a.saida)


if __name__ == "__main__":
    main()
