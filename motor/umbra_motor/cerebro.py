"""O cérebro: lê o roteiro e decide, cena por cena, a pose, o objeto, o efeito e o
enquadramento. Funciona por regras, sem nenhuma API."""
import json
import re
import unicodedata

PALAVRAS_POR_SEG = 2.6


def _sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")


# (radicais, pose, objeto, efeito do objeto) — a primeira regra que bater vence
REGRAS = [
    (r"bankrupt|lost|crash|crisis|falen|faliu|quebr|crise|prejuiz|perdeu|perder|divida|caiu|queda|despenc|fracass", "triste", "queda", "slide in"),
    (r"million|billion|money|rich|milho|bilho|lucr|fortuna|rico|riqueza|dinheiro|dolar|reais|vend[ae]u|fatur|ganh", "comemorando", "dinheiro", "pop in"),
    (r"moeda|ouro|tesouro|econom|poupa|invest", "apontando", "moedas", "bounce"),
    (r"cresc|subiu|dispar|sucesso|explod|recorde", "comemorando", "grafico", "draw-on"),
    (r"noise|strange|watch|scream|fear|shadow|danger|ruido|extran|barulho|estranh|observ|grito|medo|sombra|perigo", "surpreso", "exclamacao", "punch zoom"),
    (r"fire|smoke|burn|fuego|humo|fogo|fogueira|fumaca|queim|chama", "apontando", "fogueira", "pop in"),
    (r"shelter|hut|build|refugio|construir|abrigo|cabana|casinha|construi|construir", "apontando", "cabana", "scale up"),
    (r"wood|branch|log|madera|rama|madeira|galho|tronco|lenha", "apontando", "madeira", "stagger"),
    (r"water|bottle|thirst|drink|agua|botella|sed\\b|garrafa|sede|beber", "triste", "garrafa", "bounce"),
    (r"idea|invent|discover|plan|ideia|descobr|criou|genial|solucao|inovac|plano", "pensando", "lampada", "elastic"),
    (r"secret|mystery|why|how |secreto|segredo|misterio|ninguem sabe|por que|porque|como ", "pensando", "interrogacao", "pop in"),
    (r"choc|incrivel|inacreditavel|absurd|surpre|bizarr|assust", "surpreso", "exclamacao", "punch zoom"),
    (r"carta|baralho", "apontando", "cartas", "stagger"),
    (r"\bgol\b|chute|bola|chuteira|campinho|futebol", "comemorando", "bola", "bounce"),
    (r"campe[aã]o|titulo|tro[fe]u|medalha|vit[oó]ria|idolo", "comemorando", "trofeu", "pop in"),
    (r"\bano|\bseculo|decada|\btempo\b|\bhora|\bnoite|\b1[0-9]{3}\b|\b20[0-9]{2}\b", "falando", "relogio", "fade in"),
    (r"empresa|fabrica|predio|sede|escritorio|loja|banco|corpora", "apontando", "predio", "scale up"),
    (r"celular|app|aplicativo|internet|site|rede social|tecnolog|computador|jogo|game|console", "apontando", "celular", "pop in"),
    (r"produto|caixa|entreg|envi|import|export|estoque", "apontando", "caixa", "pop in"),
    (r"mundo|pais|paises|global|planeta|japao|china|eua|brasil|europa|internacional", "apontando", "globo", "scale up"),
    (r"amor|famil|casou|filho|amig|paixao|sonho", "feliz", "coracao", "pop in"),
    (r"correu|fugiu|corr[ea]|rapido|pressa", "correndo", None, "slide in"),
    (r"andou|viaj|caminh|mudou|foi para|chegou", "andando", None, "slide in"),
    (r"disse|falou|perguntou|respondeu|conversa|socio|parceir|chefe|cliente", "conversa", None, "fade in"),
]

NUMERO = re.compile(r"(?:US\$|R\$|\$)?\s?\d[\d.,]*\s?(?:milh[õo]es|milh[ãa]o|bilh[õo]es|bilh[ãa]o|mil\b|%)?", re.I)


def dividir_frases(texto):
    texto = re.sub(r"\s+", " ", texto.strip())
    partes = re.split(r"(?<=[.!?…])\s+", texto)
    cenas, buf = [], ""
    for p in partes:
        buf = (buf + " " + p).strip()
        if len(buf.split()) >= 6 or p is partes[-1]:
            cenas.append(buf)
            buf = ""
    if buf:
        cenas.append(buf)
    return [c for c in cenas if c]


def _numero_em_destaque(frase):
    for m in NUMERO.finditer(frase):
        bruto = m.group(0).strip()
        digitos = re.search(r"\d[\d.,]*", bruto).group(0).rstrip(".,")
        if len(re.sub(r"\D", "", digitos)) < 2 and "%" not in bruto and "mil" not in bruto.lower():
            continue
        if len(digitos) == 4 and digitos.isdigit():
            valor = float(digitos)
        else:
            valor = float(digitos.replace(".", "").replace(",", "."))
        prefixo = bruto[: bruto.index(digitos[0])].strip()
        sufixo = bruto[bruto.index(digitos) + len(digitos):].strip(" ,.;:")
        return {"valor": valor, "modelo": digitos, "prefixo": prefixo, "sufixo": sufixo}
    return None


def _palavra_chave(frase, radicais):
    m = re.search(radicais, _sem_acento(frase))
    if not m:
        return None
    ini = m.start()
    # acha a palavra original na mesma posição
    palavras = list(re.finditer(r"\w[\w$%]*", frase))
    for w in palavras:
        if w.start() <= ini < w.end() + 1:
            return w.group(0)
    return None


CENARIOS = [
    (r"futebol|estadio|\bgol\b|real madrid|jogador|campeonato|olheiro|chuteira|clube|torcida", "estadio"),
    (r"zombie|zumbi|apocalip|infectad|morto.vivo", "cidade_zumbi"),
    (r"beach|island|playa|isla|praia|ilha|mar\b|oceano|naufrag|areia", "praia"),
    (r"snow|winter|nieve|neve|inverno|frio|gelo|congel|polo", "neve"),
    (r"deserto|sahara|duna", "deserto"),
    (r"floresta|selva|mata|acampa|bosque|amazon", "floresta"),
    (r"espaco|planeta|marte|lua\b|astronaut|foguete", "espaco"),
    (r"casa|quarto|sala|cozinha|familia", "casa"),
    (r"empresa|escritorio|trabalho|reuniao|chefe", "escritorio"),
    (r"cidade|rua|predio|metro", "cidade"),
]


def detectar_cenario(texto):
    base = _sem_acento(texto)
    for radicais, nome in CENARIOS:
        if re.search(radicais, base):
            return nome
    return None


def planejar_cena(frase, indice, anterior=None):
    base = _sem_acento(frase)
    cena = {"texto": frase, "pose": "falando", "objeto": None, "efeito": "fade in",
            "layout": "boneco_objeto", "destaque": None, "numero": _numero_em_destaque(frase),
            "emocao": None}
    for radicais, pose, objeto, efeito in REGRAS:
        if re.search(radicais, base):
            if pose == "conversa":
                cena.update(layout="conversa", pose="falando", efeito=efeito)
            elif pose == "feliz":
                cena.update(pose="falando", emocao="feliz", objeto=objeto, efeito=efeito)
            else:
                cena.update(pose=pose, objeto=objeto, efeito=efeito)
            kw = _palavra_chave(frase, radicais)
            cena["destaque"] = kw if kw and len(kw) > 3 else None
            break
    if cena["pose"] in ("andando", "correndo"):
        cena["layout"] = "travessia"
    elif cena["numero"] and cena["layout"] != "conversa":
        cena["layout"] = "numero"
        cena["efeito"] = "count-up"
    elif cena["objeto"] is None and cena["layout"] == "boneco_objeto":
        cena["layout"] = "titulo"
    if indice == 0:
        cena["gancho"] = True
    if "?" in frase and cena["objeto"] is None and cena["layout"] != "conversa":
        cena.update(objeto="interrogacao", pose="pensando", layout="boneco_objeto")
    # evita repetir o mesmo enquadramento duas vezes seguidas
    cena["lado"] = -1 if (anterior and anterior.get("lado") == 1) else 1
    cena["cenario"] = detectar_cenario(frase) or (anterior or {}).get("cenario")
    b = _sem_acento(frase)
    if re.search(r"\bnoite|madrugada|escure|lua\b|\bnight|dark|noche|oscur", b):
        cena["noite"] = True

    cena["duracao"] = max(2.4, len(frase.split()) / PALAVRAS_POR_SEG + 0.5)
    return cena


def planejar(roteiro):
    """Aceita texto corrido ou JSON [{texto, pose?, objeto?, ...}] e devolve as cenas."""
    roteiro = roteiro.strip()
    manuais = None
    if roteiro.startswith("["):
        manuais = json.loads(roteiro)
        frases = [c["texto"] for c in manuais]
    else:
        frases = dividir_frases(roteiro)
    cenas, ant = [], None
    for i, f in enumerate(frases):
        c = planejar_cena(f, i, ant)
        if manuais:
            c.update({k: v for k, v in manuais[i].items() if v is not None})
        cenas.append(c)
        ant = c
    return cenas
