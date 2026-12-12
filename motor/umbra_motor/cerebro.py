"""O cérebro (v2): lê o roteiro e decide, cena por cena, pose, objeto, efeito,
enquadramento, cenário e um prompt visual.

Funciona por regras, sem API. Opcionalmente aceita `llm` (uma função que recebe um
texto e devolve um texto): aí a IA entende a ideia de verdade e as regras ficam de
plano B. Tudo que a IA devolve é validado antes de chegar no renderizador.

Uso:  cenas = planejar(roteiro)                 # só regras
      cenas = planejar(roteiro, llm=minha_fn)   # IA + regras
"""
import json
import re
import unicodedata

PALAVRAS_POR_SEG = 2.6
MIN_PALAVRAS_CENA = 6
MAX_PALAVRAS_CENA = 22


def _norm(s):
    return unicodedata.normalize("NFC", s)


def _sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")


def _r(*radicais):
    """Compila radicais casando só no INÍCIO de palavra (evita 'plan' bater em 'planeta').
    Para casar a palavra inteira, termine o radical com \\b."""
    return re.compile(r"\b(?:" + "|".join(radicais) + ")")


# (padrão, pose, objeto, efeito). Agora vence a regra com MAIS acertos na frase;
# em empate, a que aparece primeiro na lista.
REGRAS = [
    (_r("bankrupt", r"lost\b", "crash", "crisis", "falen", "faliu", "quebr", "crise", "prejuiz",
        "perdeu", "perder", "divida", "caiu", "queda", "despenc", "fracass"), "triste", "queda", "slide in"),
    (_r("million", "billion", "money", r"rich\b", "milho", "bilho", "lucr", "fortuna", r"ric[oa]s?\b",
        "riqueza", "dinheiro", "dolar", r"reais\b", r"vend[ae]u", "fatur", "ganh"), "comemorando", "dinheiro", "pop in"),
    (_r("moeda", r"ouro\b", "tesouro", "econom", "poupa", "invest"), "apontando", "moedas", "bounce"),
    (_r("cresc", "subiu", "dispar", "sucesso", "explod", "recorde"), "comemorando", "grafico", "draw-on"),
    # --- bichos e mar (novos) ---
    (_r("tubarao", "tubaroes", r"shark\b"), "surpreso", "tubarao", "punch zoom"),
    (_r("peixe", "cardume", "golfinho", "baleia", "polvo", r"coral\b", "corais", r"fish\b"), "apontando", "peixe", "pop in"),
    (_r("submarin", "mergulh", "oxigenio", "scuba"), "apontando", "submarino", "slide in"),
    (_r("cachorro", r"cao\b", r"caes\b", "cadela", r"dog\b"), "apontando", "cachorro", "bounce"),
    (_r(r"gatos?\b", r"gata\b", r"cat\b"), "apontando", "gato", "bounce"),
    (_r("carro", r"moto\b", "dirig", "estrada", "veiculo"), "apontando", "carro", "slide in"),
    (_r("aviao", "aeroporto", r"voar\b", r"voo\b", "helicoptero"), "apontando", "aviao", "slide in"),
    (_r("comida", r"comer\b", r"fome\b", "restaurante", "pizza"), "apontando", "comida", "pop in"),
    (_r("livro", "estud", "escola", "aprend", "professor"), "pensando", "livro", "fade in"),
    # --- regras originais (agora com limite de palavra) ---
    (_r("noise", "strange", r"watch\b", "scream", r"fear\b", "shadow", "danger", "ruido", "extran",
        "barulho", "estranh", "observ", "grito", r"medo\b", "sombra", "perigo"), "surpreso", "exclamacao", "punch zoom"),
    (_r(r"fire\b", "smoke", "burn", "fuego", r"humo\b", r"fogo\b", "fogueira", "fumaca", "queim", r"chamas?\b"),
     "apontando", "fogueira", "pop in"),
    (_r("shelter", r"hut\b", "build", "refugio", "construir", "construi", "abrigo", "cabana", "casinha"),
     "apontando", "cabana", "scale up"),
    (_r(r"wood\b", "branch", r"log\b", "madera", r"rama\b", "madeira", "galho", "tronco", "lenha"),
     "apontando", "madeira", "stagger"),
    (_r("bottle", "thirst", "drink", "botella", r"sede\b", "garrafa", "beber", "agua potavel",
        "sem agua", "falta de agua"), "triste", "garrafa", "bounce"),
    (_r(r"idea\b", "invent", "discover", r"plan\b", "ideia", "descobr", "criou", "genial", "solucao",
        "inovac", r"plano\b"), "pensando", "lampada", "elastic"),
    (_r("secret", "mystery", r"why\b", "secreto", "segredo", "misterio", "ninguem sabe", "por que"),
     "pensando", "interrogacao", "pop in"),
    (_r("choc", "incrivel", "inacreditavel", "absurd", "surpre", "bizarr", "assust"),
     "surpreso", "exclamacao", "punch zoom"),
    (_r("carta", "baralho"), "apontando", "cartas", "stagger"),
    (_r(r"gol\b", "chute", r"bolas?\b", "chuteira", "campinho", "futebol"), "comemorando", "bola", "bounce"),
    (_r("campea", "campeao", "titulo", "trofeu", "medalha", "vitoria", "idolo"), "comemorando", "trofeu", "pop in"),
    (_r(r"anos?\b", "seculo", "decada", r"tempo\b", r"horas?\b", r"1[0-9]{3}\b", r"20[0-9]{2}\b"),
     "falando", "relogio", "fade in"),
    (_r("empresa", "fabrica", "predio", "escritorio", "loja", r"banco\b", "corpora"), "apontando", "predio", "scale up"),
    (_r("celular", r"apps?\b", "aplicativo", "internet", r"sites?\b", "rede social", "redes sociais",
        "tecnolog", "computador", "jogo", "game", "console"), "apontando", "celular", "pop in"),
    (_r("produto", "caixa", "entreg", "envio", "enviou", "enviar", "importac", "importou", "importad",
        "exportac", "exportou", "exportad", "estoque"), "apontando", "caixa", "pop in"),
    (_r("mundo", r"pais\b", "paises", "global", "planeta", "japao", "china", r"eua\b", "brasil", "europa",
        "internacional"), "apontando", "globo", "scale up"),
    (_r(r"amor\b", "famil", "casou", "casamento", "filho", "amig", "paixao", "sonho"), "feliz", "coracao", "pop in"),
    (_r("correu", r"corre\b", r"correr\b", "correndo", "fugiu", "fugir", "rapido", "pressa"), "correndo", None, "slide in"),
    (_r("andou", r"andar\b", "andando", "viaj", "caminh", "mudou", "foi para", "chegou"), "andando", None, "slide in"),
    (_r("disse", "falou", "perguntou", "respondeu", "conversa", "socio", "parceir", r"chefe\b", "cliente"),
     "conversa", None, "fade in"),
]

NUMERO = re.compile(r"(?:US\$|R\$|\$)?\s?\d[\d.,]*\s?(?:milh[õo]es|milh[ãa]o|bilh[õo]es|bilh[ãa]o|mil\b|%)?", re.I)

# Cenários: agora com "fundo do mar", montanha, caverna, céu e escola. Vence quem tiver mais acertos.
CENARIOS = [
    (_r("futebol", "estadio", r"gol\b", "real madrid", "jogador", "campeonato", "olheiro", "chuteira", r"clube\b", "torcida"), "estadio"),
    (_r("zombie", "zumbi", "apocalip", "infectad", r"morto.vivo"), "cidade_zumbi"),
    (_r("fundo do mar", "fundo do oceano", "submarin", "mergulh", "afund", r"debaixo d.agua", r"embaixo d.agua",
        "peixe", "tubar", "baleia", "golfinho", "cardume", r"coral\b", "corais", "polvo", "abismo"), "fundo_mar"),
    (_r("beach", "island", "playa", "isla", "praia", r"ilha\b", r"mar\b", "oceano", "naufrag", "areia"), "praia"),
    (_r("snow", "winter", "nieve", r"neve\b", "inverno", r"frio\b", r"gelo\b", "congel", r"polo\b"), "neve"),
    (_r("deserto", "sahara", r"duna"), "deserto"),
    (_r("caverna", "gruta", r"tunel\b"), "caverna"),
    (_r("montanha", "escalad", "everest", r"pico\b", "penhasco"), "montanha"),
    (_r("floresta", "selva", r"mata\b", "acampa", "bosque", "amazon"), "floresta"),
    (_r("espaco", "planeta", r"marte\b", r"lua\b", "astronaut", "foguete", "galaxia"), "espaco"),
    (_r("aviao", "aeroporto", r"voo\b", r"ceu\b", "nuvens"), "ceu"),
    (_r("escola", "sala de aula", "professor", "faculdade"), "escola"),
    (_r(r"casas?\b", r"quarto\b", r"sala\b", r"cozinha\b", r"familia\b"), "casa"),
    (_r("empresa", "escritorio", "trabalho", "reuniao", r"chefe\b"), "escritorio"),
    (_r("cidade", r"ruas?\b", "predio", r"metro\b"), "cidade"),
]

# Objetos que NÃO fazem sentido em certos cenários (ex.: cachorro no fundo do mar).
INCOMPATIVEIS = {
    "fundo_mar": {"fogueira", "cabana", "madeira", "carro", "aviao", "cachorro", "gato", "garrafa", "cartas", "bola", "celular"},
    "espaco": {"fogueira", "cabana", "madeira", "carro", "peixe", "tubarao", "submarino", "cachorro", "gato"},
    "deserto": {"peixe", "tubarao", "submarino"},
    "neve": {"peixe", "tubarao", "submarino"},
    "caverna": {"aviao", "carro", "submarino", "tubarao"},
}

# Objeto que entra quando a frase não tem palavra-chave mas o cenário é conhecido.
OBJETO_PADRAO = {
    "fundo_mar": "peixe", "estadio": "bola", "espaco": "globo", "cidade": "predio",
    "escritorio": "predio", "ceu": "aviao", "escola": "livro", "floresta": "madeira",
    "caverna": "lampada",
}

# --- descrições em inglês para gerador de imagem/vídeo (campo "prompt_visual") ---
CENARIO_DESC = {
    "estadio": "a packed football stadium", "cidade_zumbi": "a ruined city overrun by zombies",
    "fundo_mar": "deep under the ocean, blue water, light rays, bubbles, coral and fish",
    "praia": "a tropical beach with sand and waves", "neve": "a snowy frozen landscape",
    "deserto": "a vast sandy desert with dunes", "caverna": "a dark cave with stalactites and glowing crystals",
    "montanha": "a tall rocky mountain",
    "floresta": "a dense forest", "espaco": "outer space with stars and planets", "ceu": "the sky above the clouds",
    "escola": "a classroom", "casa": "a cozy home interior", "escritorio": "a modern office",
    "cidade": "a busy city street",
}
POSE_DESC = {
    "falando": "talking to the viewer", "triste": "looking sad", "comemorando": "celebrating",
    "apontando": "pointing at something", "surpreso": "looking surprised", "pensando": "thinking",
    "andando": "walking", "correndo": "running",
}
OBJETO_DESC = {
    "queda": "a falling red arrow", "dinheiro": "stacks of money", "moedas": "gold coins", "grafico": "a growing chart",
    "exclamacao": "a big exclamation mark", "fogueira": "a campfire", "cabana": "a small wooden hut",
    "madeira": "pieces of wood", "garrafa": "a water bottle", "lampada": "a glowing light bulb",
    "interrogacao": "a big question mark", "cartas": "playing cards", "bola": "a football", "trofeu": "a golden trophy",
    "relogio": "a clock", "predio": "a tall building", "celular": "a smartphone", "caixa": "a cardboard box",
    "globo": "a globe", "coracao": "a heart", "peixe": "a fish", "tubarao": "a shark", "submarino": "a submarine",
    "cachorro": "a dog", "gato": "a cat", "carro": "a car", "aviao": "an airplane", "comida": "food", "livro": "a book",
}

POSES = set(POSE_DESC)
OBJETOS = {o for _, _, o, _ in REGRAS if o}
CENARIOS_VALIDOS = {n for _, n in CENARIOS}


def dividir_frases(texto):
    texto = re.sub(r"\s+", " ", _norm(texto).strip())
    partes = [p for p in re.split(r"(?<=[.!?…])\s+", texto) if p]
    pedacos = []
    for p in partes:  # frase muito longa é quebrada em vírgulas
        if len(p.split()) > MAX_PALAVRAS_CENA:
            pedacos.extend(x for x in re.split(r"(?<=[,;:])\s+", p) if x)
        else:
            pedacos.append(p)
    cenas, buf = [], ""
    for p in pedacos:
        buf = (buf + " " + p).strip()
        if len(buf.split()) >= MIN_PALAVRAS_CENA:
            cenas.append(buf)
            buf = ""
    if buf:  # sobra curta gruda na cena anterior em vez de virar uma cena minúscula
        if cenas:
            cenas[-1] += " " + buf
        else:
            cenas.append(buf)
    return cenas


def _parse_valor(d):
    if re.fullmatch(r"\d{1,3}(?:\.\d{3})+(?:,\d+)?", d):   # 1.234  /  1.234,56
        return float(d.replace(".", "").replace(",", "."))
    if re.fullmatch(r"\d+,\d+", d):                        # 2,5
        return float(d.replace(",", "."))
    if re.fullmatch(r"\d+\.\d+", d):                       # 2.5
        return float(d)
    return float(re.sub(r"\D", "", d))


def _numero_em_destaque(frase):
    for m in NUMERO.finditer(frase):
        bruto = m.group(0).strip()
        achado = re.search(r"\d[\d.,]*", bruto)
        if not achado:
            continue
        digitos = achado.group(0).rstrip(".,")
        prefixo = bruto[: bruto.index(digitos[0])].strip()
        sufixo = bruto[bruto.index(digitos) + len(digitos):].strip(" ,.;:")
        tem_unidade = "%" in bruto or "mil" in bruto.lower()
        if len(re.sub(r"\D", "", digitos)) < 2 and not tem_unidade:
            continue
        # ano (1900–2100) sem moeda/unidade não é número para contar: deixa o relógio cuidar
        if digitos.isdigit() and len(digitos) == 4 and 1900 <= int(digitos) <= 2100 and not tem_unidade and "$" not in prefixo:
            continue
        try:
            valor = _parse_valor(digitos)
        except ValueError:
            continue
        return {"valor": valor, "modelo": digitos, "prefixo": prefixo, "sufixo": sufixo}
    return None


def _palavra_chave(frase, padrao):
    base = _sem_acento(frase)
    m = padrao.search(base)
    if not m or len(base) != len(frase):
        return None
    for w in re.finditer(r"\w[\w$%]*", frase):
        if w.start() <= m.start() < w.end():
            return w.group(0)
    return None


def _melhor(lista, base):
    """Item da lista com mais acertos na frase (empate: o primeiro)."""
    melhor, pontos = None, 0
    for item in lista:
        n = len(item[0].findall(base))
        if n > pontos:
            melhor, pontos = item, n
    return melhor


def detectar_cenario(texto):
    item = _melhor(CENARIOS, _sem_acento(texto))
    return item[1] if item else None


def _finalizar(cena):
    """Garante coerência entre cenário, objeto e layout (roda de novo após a IA/manual mexerem)."""
    cen = cena.get("cenario")
    trocou = False
    if cena["objeto"] in INCOMPATIVEIS.get(cen, ()):
        cena["objeto"], trocou = OBJETO_PADRAO.get(cen), True
    if cena["objeto"] is None and cena["layout"] != "conversa" and cena["pose"] not in ("andando", "correndo"):
        cena["objeto"] = OBJETO_PADRAO.get(cen)
        trocou = trocou or cena["objeto"] is not None
    if trocou and cena["objeto"]:
        cena["efeito"] = "pop in"
    if cena["layout"] == "conversa":
        return
    if cena["pose"] in ("andando", "correndo"):
        cena["layout"] = "travessia"
    elif cena["numero"]:
        cena["layout"], cena["efeito"] = "numero", "count-up"
    elif cena["objeto"] is None:
        cena["layout"] = "titulo"
    else:
        cena["layout"] = "boneco_objeto"


def _prompt_visual(cena):
    partes = [CENARIO_DESC.get(cena.get("cenario"), "a simple clean background")]
    if cena.get("noite"):
        partes.append("at night")
    partes.append("a cartoon character " + POSE_DESC.get(cena["pose"], "talking"))
    if cena.get("objeto"):
        partes.append(OBJETO_DESC.get(cena["objeto"], "a " + cena["objeto"]))
    partes.append("flat 2D illustration, vertical 9:16")
    return ", ".join(partes)


def planejar_cena(frase, indice, anterior=None, cenario_padrao=None):
    frase = _norm(frase)
    base = _sem_acento(frase)
    cena = {"texto": frase, "pose": "falando", "objeto": None, "efeito": "fade in",
            "layout": "boneco_objeto", "destaque": None, "numero": _numero_em_destaque(frase),
            "emocao": None}
    regra = _melhor(REGRAS, base)
    if regra:
        padrao, pose, objeto, efeito = regra
        if pose == "conversa":
            cena.update(layout="conversa", pose="falando", efeito=efeito)
        elif pose == "feliz":
            cena.update(pose="falando", emocao="feliz", objeto=objeto, efeito=efeito)
        else:
            cena.update(pose=pose, objeto=objeto, efeito=efeito)
        kw = _palavra_chave(frase, padrao)
        cena["destaque"] = kw if kw and len(kw) > 3 else None
    if indice == 0:
        cena["gancho"] = True
    if "?" in frase and cena["objeto"] is None and cena["layout"] != "conversa":
        cena.update(objeto="interrogacao", pose="pensando")
    # evita repetir o mesmo enquadramento duas vezes seguidas
    cena["lado"] = -1 if (anterior and anterior.get("lado") == 1) else 1
    cena["cenario"] = detectar_cenario(frase) or (anterior or {}).get("cenario") or cenario_padrao
    if re.search(r"\bnoite\b|madrugada|escur|\blua\b|\bnight|\bdark|noche|oscur", base):
        cena["noite"] = True
    elif anterior and anterior.get("noite") and not re.search(r"\bdia\b|manha|amanhec|\bsol\b|morning", base):
        cena["noite"] = True
    cena["duracao"] = max(2.4, len(frase.split()) / PALAVRAS_POR_SEG + 0.5)
    _finalizar(cena)
    return cena


def _refinar_com_llm(cenas, llm):
    """Pede à IA cenário/pose/objeto/prompt visual por cena. Qualquer erro = mantém as regras."""
    pedido = (
        "Para cada cena do roteiro abaixo, devolva SOMENTE um JSON (uma lista, mesma ordem e mesmo tamanho) "
        'com objetos {"cenario": ..., "pose": ..., "objeto": ..., "prompt_visual": ...}.\n'
        f"cenario: um de {sorted(CENARIOS_VALIDOS)} ou null. pose: um de {sorted(POSES)}. "
        f"objeto: um de {sorted(OBJETOS)} ou null. "
        "prompt_visual: descrição curta, em inglês, do que aparece na imagem, FIEL ao texto da cena "
        "(lugar, ação, objetos). Não invente lugar que o texto não cita.\n"
        "Cenas: " + json.dumps([c["texto"] for c in cenas], ensure_ascii=False)
    )
    try:
        bruto = re.sub(r"^```(?:json)?\s*|\s*```$", "", str(llm(pedido)).strip())
        dados = json.loads(bruto)
        if not isinstance(dados, list) or len(dados) != len(cenas):
            return cenas
    except Exception:
        return cenas
    for c, d in zip(cenas, dados):
        if not isinstance(d, dict):
            continue
        if d.get("cenario") in CENARIOS_VALIDOS:
            c["cenario"] = d["cenario"]
        if d.get("pose") in POSES:
            c["pose"] = d["pose"]
        if d.get("objeto") in OBJETOS:
            c["objeto"] = d["objeto"]
        pv = d.get("prompt_visual")
        if isinstance(pv, str) and pv.strip():
            c["prompt_visual"] = pv.strip()[:300]
        if c["layout"] != "conversa":
            c["layout"] = "boneco_objeto"
        _finalizar(c)
    return cenas


def planejar(roteiro, llm=None):
    """Aceita texto corrido ou JSON [{texto, pose?, objeto?, ...}] e devolve as cenas."""
    roteiro = roteiro.strip()
    manuais = None
    if roteiro.startswith("["):
        try:
            manuais = json.loads(roteiro)
            frases = [c["texto"] for c in manuais]
        except (ValueError, KeyError, TypeError):
            manuais = None
    if manuais is None:
        frases = dividir_frases(roteiro)
    padrao = detectar_cenario(" ".join(frases))
    cenas, ant = [], None
    for i, f in enumerate(frases):
        c = planejar_cena(f, i, ant, padrao)
        cenas.append(c)
        ant = c
    if llm and manuais is None:
        cenas = _refinar_com_llm(cenas, llm)
    if manuais:
        for c, m in zip(cenas, manuais):
            c.update({k: v for k, v in m.items() if v is not None})
    for c in cenas:
        c.setdefault("prompt_visual", _prompt_visual(c))
    return cenas
