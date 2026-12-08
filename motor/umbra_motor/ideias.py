"""Sistema de ideias: de uma frase ("E se você fosse o maior estelionatário do Brasil?") sai o pacote completo:
títulos, gancho, roteiro no tamanho certo (Shorts, 1, 2, 3, 5, 10 ou 20 min), descrição com link do produto,
capítulos, tags, texto da capa e cortes para Shorts. Também caça ideias com alto desempenho (outliers) no YouTube.

Sem chave de IA usa modelos prontos (até ~1 min). Com UMBRA_API_BASE/KEY/MODEL escreve roteiros longos por blocos.
Caçador de outliers usa YT_API_KEY (YouTube Data API, só leitura).

Uso:
  python -m umbra_motor.ideias pacote "E se você fosse o maior estelionatário do Brasil?" --minutos 1 --link https://pay.kiwify.com.br/XXXX
  python -m umbra_motor.ideias cacar "sobrevivência" --idioma pt
  python -m umbra_motor.ideias sugerir --nicho "true crime"
"""
import argparse
import json
import os
import random
import re
import urllib.parse
import urllib.request

from . import series

PALAVRAS_POR_MIN = 150
DURACOES = {"shorts": 0.75, "1": 1, "2": 2, "3": 3, "5": 5, "10": 10, "20": 20}

FORMATOS = {
    "e_se": {"padrao": r"^e se\b|^what if|^y si", "template": "10", "titulos": [
        "{t}", "O que aconteceria se {x} (simulação)", "{X} por 30 dias: veja como termina", "Você duraria? Se {x}"]},
    "voce_sabia": {"padrao": r"voc[eê] sabia|curiosidade|fatos", "template": "18", "titulos": [
        "{t}", "{x}: 7 fatos que ninguém conta", "Você não sabia disso sobre {x}"]},
    "ranking": {"padrao": r"\btop\b|\d+ (maiores|melhores|piores)|ranking", "template": "13", "titulos": [
        "{t}", "O número 1 vai te surpreender: {x}", "{x}, do pior ao melhor"]},
    "dias": {"padrao": r"\bdias?\b.*\b(ilha|zumbi|sobreviv|deserto|neve)|sobrevivi", "template": "01", "titulos": [
        "{t}", "Sobrevivi {x}", "Dia 1 ao Dia 100: {x}"]},
    "crime": {"padrao": r"golp|estelion|crime|assassin|roub|fraud|pris|policia|caso", "template": "10", "titulos": [
        "{t}", "O golpe perfeito: {x}", "Ele enganou o Brasil inteiro: {x}", "Como {x} foi descoberto"]},
    "a_ou_b": {"padrao": r"\bou\b.*\?|voc[eê] prefere|o que voc[eê] faria", "template": "19", "titulos": [
        "{t}", "Você escolheria certo? {x}", "99% erram esta escolha: {x}"]},
    "historia": {"padrao": r"hist[oó]ria|como (a|o) .* come[cç]ou|origem|imp[eé]rio", "template": "08", "titulos": [
        "{t}", "A história real de {x}", "Ninguém te contou a origem de {x}"]},
}

GANCHO_FIXO = {
    "e_se": "Imagine acordar amanhã e descobrir que {x}.",
    "crime": "Em menos de um ano, um único homem fez o Brasil inteiro acreditar numa mentira.",
    "dias": "Dia 1. Eu tinha uma garrafa de água e nenhuma ideia de onde estava.",
    "ranking": "O número 1 desta lista parece mentira, mas é real.",
    "voce_sabia": "Você usa isso todo dia e nunca soube a verdade.",
    "a_ou_b": "Você tem 5 segundos para escolher. E só existe uma resposta certa.",
    "historia": "Tudo começou com um erro que ninguém percebeu.",
}

IDEIAS_NICHO = {
    "true crime": ["E se você fosse o maior estelionatário do Brasil?", "O golpe da pirâmide que enganou 1 milhão de pessoas",
                   "Como um falso médico atendeu por 10 anos", "O assalto mais silencioso da história do Brasil"],
    "sobrevivência": ["100 dias numa ilha deserta", "E se você ficasse preso num shopping por 30 dias?",
                      "Sobrevivi 7 dias numa cidade zumbi", "E se a internet acabasse para sempre?"],
    "dinheiro": ["E se você ganhasse 1 milhão hoje?", "Como a Nintendo começou vendendo baralho",
                 "O homem que comprou uma ilha com 100 reais", "Por que o dólar não para de subir?"],
    "curiosidades": ["Você sabia que o polvo tem 3 corações?", "Top 5 lugares proibidos do mundo",
                     "E se a Lua sumisse?", "O que acontece se você não dormir por 11 dias?"],
}


def _ia(prompt, max_tokens=None):
    return series._ia(prompt)


def classificar(ideia):
    b = ideia.lower()
    for nome, f in FORMATOS.items():
        if nome != "e_se" and re.search(f["padrao"], b):
            if nome == "crime" or not re.search(FORMATOS["e_se"]["padrao"], b):
                return nome
    if re.search(FORMATOS["e_se"]["padrao"], b):
        return "e_se"
    return "historia"


def _eu(x):
    return re.sub(r"^voc[eê] fosse\b", "você é", x, flags=re.I)


VAZIAS = set("você voce fosse seria esse essa este esta para pela pelo como mais quando onde sobre entre depois antes".split())


def _miolo(ideia):
    x = re.sub(r"^(e se|what if|y si)\s+", "", ideia.strip().rstrip("?").strip(), flags=re.I)
    return x[0].lower() + x[1:] if x else ideia


def titulos(ideia, fmt):
    t = ideia.strip()
    t = t[0].upper() + t[1:]
    x = _miolo(ideia)
    tf = "e_se" if re.search(FORMATOS["e_se"]["padrao"], ideia.lower()) else fmt
    X = re.sub(r"^voc[eê] fosse ", "ser ", x, flags=re.I)
    X = X[0].upper() + X[1:]
    out = [m.format(t=t, x=x, X=X) for m in FORMATOS[tf]["titulos"]]
    return [o[0].upper() + o[1:] for o in out][:4]


def roteiro(ideia, minutos=1.0, idioma="pt", fmt=None):
    fmt = fmt or classificar(ideia)
    palavras = int(PALAVRAS_POR_MIN * minutos)
    hip = bool(re.search(FORMATOS["e_se"]["padrao"], ideia.lower()))
    gancho = (GANCHO_FIXO["e_se"] if hip else GANCHO_FIXO.get(fmt, "")).format(x=_eu(_miolo(ideia)))
    if minutos <= 1.0:
        txt = _ia(f"""Escreva a narração de um vídeo de {int(minutos * 60)} segundos ({palavras} palavras), idioma {idioma}, sobre: "{ideia}".
A primeira frase é o gancho e prende nos 3 primeiros segundos (ex.: "{gancho}"). Frases curtas, concretas, com números e reviravolta.
Termine com uma pergunta que faça comentar. Só a narração, sem títulos.""")
        return txt or _roteiro_fixo(ideia, "e_se_" + fmt if hip else fmt, gancho)
    blocos = max(2, round(minutos / 1.5))
    partes = []
    plano = _ia(f"""Monte a estrutura de um vídeo de {minutos} minutos sobre "{ideia}" ({idioma}) em {blocos} blocos.
Responda só com uma lista numerada, um título de bloco por linha, do gancho ao final com reviravolta.""") or ""
    secoes = [re.sub(r"^\s*\d+[.)-]\s*", "", l).strip() for l in plano.splitlines() if l.strip()][:blocos]
    if not secoes:
        raise SystemExit("Vídeos de 2 a 20 minutos precisam de uma IA configurada (UMBRA_API_BASE, UMBRA_API_KEY, UMBRA_MODEL).")
    for i, s in enumerate(secoes):
        partes.append(_ia(f"""Vídeo "{ideia}" ({idioma}), bloco {i + 1} de {len(secoes)}: "{s}".
Escreva cerca de {palavras // len(secoes)} palavras de narração, frases curtas, fatos verificáveis, sem repetir os blocos anteriores.
{"Comece com o gancho mais forte do vídeo." if i == 0 else "Continue de onde o bloco anterior parou."}
{"Termine com uma reviravolta e uma pergunta para os comentários." if i == len(secoes) - 1 else "Termine deixando curiosidade para o próximo bloco."}
Só a narração.""") or "")
    return "\n\n".join(p for p in partes if p)


def _roteiro_fixo(ideia, fmt, gancho):
    x = _miolo(ideia)
    corpo = {
        "crime": f"Tudo começou com uma promessa simples. Lucro rápido, sem risco nenhum. Em poucos meses, mais de 300 pessoas entregaram as economias da vida. O dinheiro sumia em dias, mas os relatórios mostravam lucro. Ninguém desconfiava. Até que um detalhe estranho chamou a atenção da polícia. Uma assinatura igual em centenas de contratos. Quando a verdade apareceu, já era tarde demais.",
        "e_se_crime": "No primeiro mês, tudo funciona. Você promete lucro rápido, sem risco nenhum. Mais de 300 pessoas entregam as economias da vida. O dinheiro entra todo dia, e você paga os primeiros com o dinheiro dos últimos. Mas uma conta nunca fecha. Um cliente desconfia. Depois outro. E então a polícia encontra a sua assinatura em centenas de contratos. No Brasil, estelionato dá de um a cinco anos de prisão, e cada vítima conta.",
        "e_se": f"No primeiro dia, tudo parece um sonho. No segundo, os problemas começam. As pessoas percebem. O dinheiro some. E cada decisão errada custa caro. Em uma semana, você teria que escolher entre fugir ou contar a verdade. A maioria escolheria errado.",
    }.get(fmt, f"Pouca gente sabe, mas {x} esconde uma história maior. Os números parecem impossíveis. Os detalhes mudam tudo. E o final ninguém espera.")
    return f"{gancho} {corpo} E você, o que teria feito no lugar dele? Comenta aqui."


def descricao(ideia, titulo, link=None, produto=None, capitulos=None, idioma="pt", hashtags=None):
    linhas = [titulo, "", f"{_miolo(ideia).capitalize()}: a história completa, do começo à reviravolta final."]
    if link:
        linhas += ["", f"📘 {produto or 'Guia completo'}: {link}"]
    if capitulos:
        linhas += ["", "Capítulos:"] + [f"{c[0]} {c[1]}" for c in capitulos]
    linhas += ["", "Inscreva-se e ative o sininho para a próxima parte.", "",
               " ".join("#" + h for h in (hashtags or []))]
    return "\n".join(linhas).strip()


def _tags(ideia, fmt):
    base = {"crime": ["true crime", "golpe", "história real", "crime brasil"], "e_se": ["e se", "simulação", "curiosidades"],
            "dias": ["sobrevivência", "100 dias", "série"], "ranking": ["top 5", "ranking"], "voce_sabia": ["você sabia", "fatos"],
            "a_ou_b": ["você prefere", "escolha"], "historia": ["história", "documentário"]}[fmt]
    palavras = [w for w in re.findall(r"\w{5,}", ideia.lower()) if w not in VAZIAS][:6]
    return list(dict.fromkeys(base + palavras + ["canal dark", "animação"]))[:15]


def _capitulos(texto, minutos):
    if minutos < 2:
        return None
    blocos = [b for b in texto.split("\n\n") if b.strip()]
    seg, out, t = minutos * 60 / max(1, len(blocos)), [], 0
    for b in blocos:
        nome = re.split(r"[.!?]", b.strip())[0][:48]
        out.append((f"{int(t // 60)}:{int(t % 60):02d}", nome))
        t += seg
    return out


# ---------- formatos prontos: estrutura de história testada, para Shorts e vídeo longo ----------
FORMATOS_PRONTOS = {
    "rico": {
        "nome": "E se eu ficasse rico do dia pra noite?", "categoria": "Dinheiro", "shorts": "14", "longo": "20", "trilha": "leve",
        "estrutura": ["Gancho: o dinheiro aparece do nada", "Dia 1: a euforia", "Dia 2: todo mundo aparece",
                      "Dia 3: o primeiro problema", "A virada: o que quase ninguém sabe", "Final: frase para completar"],
        "shorts_texto": ("Imagine acordar amanhã com 10 milhões de reais na conta. Sem aviso. Sem explicação. "
                         "No primeiro dia, você compra tudo o que sempre quis. Carro, celular, roupa nova. "
                         "No segundo dia, o seu telefone não para de tocar. Parentes que você nem conhecia. Amigos que tinham sumido. "
                         "No terceiro dia, o banco liga: você precisa provar de onde veio esse dinheiro. E é aí que começa o problema. "
                         "Muita gente que ganha na loteria conta que o dinheiro trouxe mais confusão do que imaginava. "
                         "E você? Se ficasse rico do dia pra noite, a primeira coisa que faria seria... Completa nos comentários."),
        "longo_texto": ("Imagine acordar amanhã com 10 milhões de reais na conta. Sem aviso, sem herança, sem explicação.\n\n"
                        "Você abre o aplicativo do banco três vezes, achando que é erro. Não é. O dinheiro está ali, e agora a sua vida vai mudar de um jeito que pouca gente imagina.\n\n"
                        "No primeiro dia, vem a euforia. Você pede demissão por mensagem, compra o carro que via na internet e paga um jantar caro para os amigos. Parece um filme.\n\n"
                        "No segundo dia, o telefone não para. Primos distantes, colegas de escola, vizinhos. Todo mundo tem uma emergência, um projeto ou um negócio imperdível para você investir.\n\n"
                        "No terceiro dia, chega a parte que ninguém conta. O banco pede a origem do dinheiro. A Receita Federal quer saber quanto imposto você vai pagar. E um advogado avisa: gastar sem planejar é o caminho mais rápido para perder tudo.\n\n"
                        "Na primeira semana, você descobre que dinheiro rápido não vem com manual. Quem já passou por isso costuma repetir o mesmo conselho: guardar a maior parte, não contar para ninguém e só tomar grandes decisões depois de alguns meses.\n\n"
                        "Depois de um mês, a pergunta deixa de ser o que comprar e passa a ser quem você quer ser. Porque o dinheiro só aumenta o que você já é.\n\n"
                        "E você? Se ficasse rico do dia pra noite, a primeira coisa que faria seria... Escreve nos comentários e se inscreve para a próxima simulação."),
    },
    "carreira": {"nome": "Modo carreira: do campinho ao Real Madrid?", "categoria": "Interativo A ou B", "shorts": "19", "longo": "08",
                 "trilha": "aventura", "viral": True,
                 "estrutura": ["Gancho: o menino do campinho", "O olheiro aparece", "O empresário e a proposta",
                               "A escolha: A ou B", "Votação nos comentários decide o próximo episódio"],
                 "shorts_texto": ("Ele tinha 15 anos, uma chuteira furada e jogava descalço no campinho do bairro. "
                                  "Até que um olheiro parou o carro do lado do campo e ficou assistindo. "
                                  "Uma semana depois, um empresário bateu na porta da casa dele. "
                                  "Na mão, duas propostas. A: ir agora para o Real Madrid, sozinho, do outro lado do mundo. "
                                  "B: ficar no Brasil, perto da família, e virar ídolo no time do coração. "
                                  "Você decide. Comenta A ou B. A escolha mais votada vira a parte 2. Se inscreve pra não perder."),
                 "longo_texto": ("Ele tinha 15 anos, uma chuteira furada e um sonho maior que o bairro inteiro.\n\n"
                                 "Todo dia, depois da escola, ele corria para o campinho de terra. A mãe trabalhava até tarde, e a bola era a única coisa que fazia o tempo passar.\n\n"
                                 "Numa tarde de sábado, um carro preto parou do lado do campo. Um homem desceu, cruzou os braços e assistiu ao jogo inteiro sem dizer nada.\n\n"
                                 "No fim, ele chamou o menino. Era olheiro. Deixou um cartão e disse só uma frase: você tem uma semana para decidir quem quer ser.\n\n"
                                 "Sete dias depois, um empresário bateu na porta. Terno, relógio caro e duas pastas na mão.\n\n"
                                 "Na primeira pasta, a proposta do Real Madrid. Contrato de base, salário em euro e uma passagem só de ida. Mas ele iria sozinho, sem a família, sem falar a língua.\n\n"
                                 "Na segunda pasta, o time do coração, aqui no Brasil. Menos dinheiro, mas a família por perto e a chance de virar ídolo da torcida que ele ouvia no rádio.\n\n"
                                 "O empresário colocou as duas pastas na mesa e disse: eu volto amanhã para buscar a resposta.\n\n"
                                 "Agora a decisão é sua. A: Real Madrid. B: ficar no Brasil. Comenta A ou B. A escolha mais votada vira o próximo episódio, e a história continua do jeito que vocês decidirem.")},
    "astronauta": {"nome": "E se eu fosse um astronauta?", "categoria": "E se", "shorts": "18", "longo": "17", "trilha": "aventura", "viral": True,
                   "estrutura": ["Gancho: 10 segundos para o lançamento", "A decolagem", "A vida em gravidade zero",
                                 "O primeiro problema no espaço", "A volta para a Terra", "Pergunta para os comentários"],
                   "shorts_texto": ("Faltam 10 segundos para o lançamento, e o seu coração está mais rápido que o foguete. "
                                    "Na decolagem, o corpo fica várias vezes mais pesado. Em poucos minutos, você já está em órbita. "
                                    "Lá em cima, tudo flutua. A água vira bolha, a comida fica presa em velcro e você dorme amarrado na parede. "
                                    "Na Estação Espacial, você vê o sol nascer e se pôr várias vezes no mesmo dia. "
                                    "Mas o corpo sente: os músculos e os ossos enfraquecem, e o treino vira obrigação diária. "
                                    "E você? Se fosse para o espaço, a primeira coisa que faria lá em cima seria... Completa nos comentários."),
                   "longo_texto": ("Faltam 10 segundos para o lançamento. Você está deitado de costas, preso na cadeira, e sente o foguete tremer.\n\n"
                                   "Na decolagem, o peso esmaga o peito. Em poucos minutos, o barulho some, o céu fica preto e você está em órbita.\n\n"
                                   "Na Estação Espacial, tudo flutua. A água forma bolhas no ar, a comida vem em pacotes e você dorme num saco preso à parede.\n\n"
                                   "Como a estação dá uma volta na Terra a cada hora e meia, você vê o sol nascer e se pôr várias vezes no mesmo dia.\n\n"
                                   "Mas o espaço cobra caro. Sem gravidade, os músculos e os ossos enfraquecem, e por isso os astronautas treinam todos os dias.\n\n"
                                   "Um dia, um alarme toca. Um pedaço de lixo espacial está passando perto. A tripulação corre para a nave de emergência e espera em silêncio.\n\n"
                                   "Meses depois, chega a volta. A cápsula entra na atmosfera pegando fogo por fora, o paraquedas abre e você cai no mar. Andar de novo parece aprender tudo outra vez.\n\n"
                                   "E você? Teria coragem de passar seis meses no espaço? Responde nos comentários e se inscreve para a próxima simulação.")},
    "amazonia": {"nome": "E se a Amazônia sumisse do nada?", "categoria": "E se", "shorts": "18", "longo": "07", "trilha": "sombrio", "viral": True,
                 "estrutura": ["Gancho: a floresta desaparece", "O que acontece com a chuva", "O impacto nas cidades",
                               "Os animais e as pessoas", "A reflexão final"],
                 "shorts_texto": ("Imagine acordar e descobrir que a Amazônia sumiu. Do dia pra noite. Nenhuma árvore. "
                                  "A floresta solta tanta umidade no ar que forma os chamados rios voadores, que levam chuva para outras regiões do Brasil. "
                                  "Sem ela, essa chuva diminui. Represas secam, a energia fica mais cara e as plantações sofrem. "
                                  "Milhares de espécies que só existem lá desapareceriam junto. "
                                  "E as comunidades que vivem da floresta perderiam a casa e o sustento. "
                                  "Se a Amazônia sumisse amanhã, a primeira coisa que você sentiria seria... Completa nos comentários."),
                 "longo_texto": ("Imagine acordar amanhã e descobrir que a Amazônia sumiu. Do dia pra noite. Nenhuma árvore, nenhum rio escondido pela mata, só chão.\n\n"
                                 "No começo, ninguém nas grandes cidades percebe. Mas a floresta faz um trabalho invisível: ela solta umidade no ar e forma os rios voadores, que levam chuva para outras partes do Brasil.\n\n"
                                 "Sem esse vapor, a chuva começa a falhar. Represas baixam, a conta de luz sobe e as plantações sofrem com a seca.\n\n"
                                 "Ao mesmo tempo, milhares de espécies de plantas e animais que só existem ali desapareceriam para sempre.\n\n"
                                 "Povos indígenas e comunidades ribeirinhas, que vivem da floresta há gerações, perderiam a casa, a comida e a história.\n\n"
                                 "E o planeta inteiro sentiria. A floresta guarda uma quantidade enorme de carbono, e perder essa proteção deixaria o clima ainda mais instável.\n\n"
                                 "A boa notícia é que isso é só uma simulação. A Amazônia ainda está de pé, e cada escolha conta para ela continuar assim.\n\n"
                                 "E você? O que mudaria primeiro na sua cidade se a Amazônia sumisse? Comenta aqui e se inscreve para a próxima simulação.")},
    "pergunta": {"nome": "Por que o céu é azul?", "categoria": "Pergunta e resposta", "shorts": "03", "longo": "17", "trilha": "leve", "viral": True,
                 "estrutura": ["Gancho: a pergunta na tela", "A resposta mais direta", "O detalhe surpreendente", "Nova pergunta para os comentários"],
                 "shorts_texto": ("Por que o céu é azul? A resposta está na luz do sol. "
                                  "A luz branca do sol é a mistura de todas as cores. Quando ela entra no ar, bate em partículas muito pequenas. "
                                  "A luz azul se espalha muito mais que a vermelha, e por isso o azul chega aos nossos olhos de todos os lados. "
                                  "No fim da tarde, a luz atravessa mais ar, o azul se perde no caminho e sobram o laranja e o vermelho. "
                                  "Agora me responde: por que as nuvens são brancas? Comenta o seu palpite.")},
    "golpe": {"nome": "E se você fosse o maior estelionatário do Brasil?", "categoria": "Mistério e crime", "shorts": "11", "longo": "10", "trilha": "sombrio",
              "estrutura": ["Gancho: a mentira perfeita", "Como o esquema cresce", "O primeiro deslize", "A investigação", "A pena e a lição"]},
    "dias": {"nome": "100 dias numa ilha deserta", "categoria": "Sobrevivência", "shorts": "02", "longo": "01", "trilha": "aventura",
             "estrutura": ["Gancho: o naufrágio", "Água e abrigo", "O primeiro perigo", "A virada", "Cliffhanger para o próximo dia"]},
    "top5": {"nome": "Top 5 lugares proibidos do mundo", "categoria": "Curiosidades", "shorts": "13", "longo": "07", "trilha": "aventura",
             "estrutura": ["Gancho: o número 1 parece mentira", "Do 5 ao 2, um fato forte em cada", "O número 1", "Pergunta para os comentários"]},
    "sabia": {"nome": "Você sabia que o polvo tem 3 corações?", "categoria": "Curiosidades", "shorts": "18", "longo": "17", "trilha": "leve",
              "estrutura": ["Gancho: o fato estranho", "Por que acontece", "O fato ainda mais estranho", "Pergunta para os comentários"]},
    "escolha": {"nome": "Você prefere ser invisível ou ler mentes?", "categoria": "Conversa", "shorts": "19", "longo": "07", "trilha": "leve",
                "estrutura": ["Gancho: 5 segundos para escolher", "Lado A: vantagens e o problema", "Lado B: vantagens e o problema", "Votação nos comentários"]},
    "historia": {"nome": "Como a Nintendo começou vendendo baralho", "categoria": "História", "shorts": "04", "longo": "08", "trilha": "aventura",
                 "estrutura": ["Gancho: o começo improvável", "A primeira grande aposta", "O quase fracasso", "A virada", "Onde está hoje"]},
    "misterio": {"nome": "O barulho no porão que ninguém explicou", "categoria": "Mistério e crime", "shorts": "16", "longo": "10", "trilha": "sombrio",
                 "estrutura": ["Gancho: o primeiro barulho", "As tentativas de explicar", "O detalhe que não fecha", "Final em aberto"]},
}


def pacote_pronto(chave, minutos=0.75, idioma="pt", link=None, produto=None):
    """Pacote completo a partir de um formato pronto, com o modelo animado certo para Shorts ou vídeo longo."""
    f = FORMATOS_PRONTOS[chave]
    pk = pacote(f["nome"], minutos, idioma, link, produto)
    texto = f.get("shorts_texto" if minutos < 1 else "longo_texto")
    if texto and not os.environ.get("UMBRA_API_KEY"):
        pk["roteiro"] = texto
        frases = [x for x in re.split(r"(?<=[.!?])\s+", texto) if x]
        pk["gancho"] = frases[0]
        pk["shorts"] = series.shorts_do_episodio(texto, 3) if minutos >= 1 else []
    pk["template_sugerido"] = f["shorts"] if minutos < 1 else f["longo"]
    pk["estrutura"] = f["estrutura"]
    pk["trilha"] = f["trilha"]
    return pk


# modelos irmãos: mesmo clima, formato nativo vertical (Shorts) ou horizontal (vídeo longo)
PARES = {"01": "02", "07": "09", "08": "03", "10": "11", "15": "05", "17": "18", "20": "04"}


def par_no_formato(mod, formato):
    from . import html_render
    if html_render.formato_do_template(mod) == formato:
        return mod
    inv = {v: k for k, v in PARES.items()}
    return (PARES if formato == "vertical" else inv).get(mod, mod)


def _prompt_narr(texto, idioma):
    from . import narracao
    return narracao.prompt_narracao(texto, idioma)["completo"]


def pacote(ideia, minutos=1.0, idioma="pt", link=None, produto=None):
    fmt = classificar(ideia)
    texto = roteiro(ideia, minutos, idioma, fmt)
    tit = titulos(ideia, fmt)
    tags = _tags(ideia, fmt)
    hashtags = [t.replace(" ", "") for t in tags[:3]] + (["shorts"] if minutos < 1 else [])
    caps = _capitulos(texto, minutos)
    frases = [f for f in re.split(r"(?<=[.!?])\s+", texto) if f]
    chave = [w for w in re.findall(r"\w+", _miolo(ideia)) if w.lower() not in VAZIAS and len(w) > 2]
    capa = " ".join(chave[-3:] if len(chave) > 3 else chave).upper()
    return {
        "ideia": ideia, "formato": fmt, "template_sugerido": FORMATOS[fmt]["template"], "duracao_min": minutos,
        "titulos": tit, "gancho": frases[0] if frases else "", "roteiro": texto,
        "descricao": descricao(ideia, tit[0], link, produto, caps, idioma, hashtags),
        "tags": tags, "capa_texto": capa, "capitulos": caps,
        "shorts": series.shorts_do_episodio(texto, 3) if minutos >= 1 else [],
        "prompt_narracao": _prompt_narr(texto, idioma),
        "fixar_comentario": f"Qual parte mais te chocou? 👇 {('Material completo: ' + link) if link else ''}".strip(),
    }


# ---------- caçador de outliers (YouTube Data API, só leitura) ----------
def _yt(caminho, **p):
    p["key"] = os.environ["YT_API_KEY"]
    with urllib.request.urlopen("https://www.googleapis.com/youtube/v3/" + caminho + "?" + urllib.parse.urlencode(p), timeout=30) as r:
        return json.load(r)


def cacar(assunto, idioma="pt", regiao="BR", n=25, dias=60):
    """Vídeos recentes do assunto com visualizações muito acima do tamanho do canal (views / inscritos)."""
    import datetime as dt
    depois = (dt.datetime.utcnow() - dt.timedelta(days=dias)).strftime("%Y-%m-%dT%H:%M:%SZ")
    busca = _yt("search", part="snippet", q=assunto, type="video", maxResults=min(50, n * 2), order="viewCount",
                publishedAfter=depois, relevanceLanguage=idioma, regionCode=regiao)
    ids = [i["id"]["videoId"] for i in busca.get("items", [])]
    if not ids:
        return []
    vids = _yt("videos", part="statistics,snippet,contentDetails", id=",".join(ids))["items"]
    canais = {c["id"]: c for c in _yt("channels", part="statistics", id=",".join({v["snippet"]["channelId"] for v in vids}))["items"]}
    out = []
    for v in vids:
        insc = int(canais.get(v["snippet"]["channelId"], {}).get("statistics", {}).get("subscriberCount", 0) or 0)
        views = int(v["statistics"].get("viewCount", 0))
        out.append({"titulo": v["snippet"]["title"], "canal": v["snippet"]["channelTitle"], "views": views,
                    "inscritos": insc, "outlier": round(views / max(insc, 100), 1),
                    "url": "https://youtu.be/" + v["id"], "duracao": v["contentDetails"]["duration"]})
    return sorted(out, key=lambda x: -x["outlier"])[:n]


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.ideias")
    ap.add_argument("acao", choices=["pacote", "pronto", "cacar", "sugerir"])
    ap.add_argument("texto", nargs="?", default="")
    ap.add_argument("--minutos", default="1", help="shorts, 1, 2, 3, 5, 10 ou 20")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--link")
    ap.add_argument("--produto")
    ap.add_argument("--nicho", default="true crime")
    ap.add_argument("-o", "--saida")
    ap.add_argument("--render", help="também gera o MP4 com o modelo animado sugerido (ex.: video.mp4)")
    ap.add_argument("--modelo", help="força um modelo animado (01 a 20)")
    a = ap.parse_args(argv)
    if a.acao == "pacote":
        out = pacote(a.texto, (DURACOES[a.minutos] if a.minutos in DURACOES else float(a.minutos)), a.idioma, a.link, a.produto)
    elif a.acao == "pronto":
        out = pacote_pronto(a.texto or "rico", DURACOES[a.minutos] if a.minutos in DURACOES else float(a.minutos), a.idioma, a.link, a.produto)
    elif a.acao == "cacar":
        out = cacar(a.texto, a.idioma)
    else:
        out = IDEIAS_NICHO.get(a.nicho, sum(IDEIAS_NICHO.values(), []))
    s = json.dumps(out, ensure_ascii=False, indent=1)
    if a.saida:
        open(a.saida, "w", encoding="utf-8").write(s)
    print(s)
    if a.acao in ("pacote", "pronto") and a.render:
        from . import html_render, voz
        fmt = "vertical" if out["duracao_min"] < 1 else "horizontal"
        mod = a.modelo or par_no_formato(out["template_sugerido"], fmt)
        modelo = voz.achar_modelo()
        modelo = modelo if modelo and voz.piper_disponivel() else None
        html_render.renderizar(mod, out["roteiro"], a.render, fmt, 30, modelo, trilha_fundo=out.get("trilha", "sombrio"))
        print("Vídeo:", a.render)
        from . import thumb  # capas tiradas do mesmo modelo do vídeo
        thumb.gerar(mod, out["roteiro"], out.get("capa_texto") or out["titulos"][0], os.path.splitext(a.render)[0] + "-capa")


if __name__ == "__main__":
    main()
