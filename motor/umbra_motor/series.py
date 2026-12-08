"""Séries "Dia 1 ao Dia N": plano da temporada, ganchos, roteiros, Shorts, horários e títulos
em vários idiomas. Funciona sem API (modelos prontos) e fica melhor com uma IA compatível com
OpenAI (Coarena, OpenAI, Gemini) via UMBRA_API_BASE, UMBRA_API_KEY e UMBRA_MODEL.

Uso:
  python -m umbra_motor.series plano --tema "100 dias numa ilha deserta" --total 100
  python -m umbra_motor.series roteiro --tema "100 dias numa ilha deserta" --dia 1 -o dia1.txt
"""
import argparse
import json
import os
import random
import urllib.request

GANCHOS = [
    {"nome": "Perigo imediato", "modelo": "Comece no pior momento: \"Eu tinha só 3 minutos antes da maré subir.\""},
    {"nome": "Número impossível", "modelo": "\"Eu sobrevivi 100 dias com uma única garrafa de água.\""},
    {"nome": "Pergunta proibida", "modelo": "\"Por que ninguém nunca voltou desta ilha?\""},
    {"nome": "Final primeiro", "modelo": "Mostre o resultado e volte: \"No dia 50 eu já não era mais o mesmo.\""},
    {"nome": "Erro fatal", "modelo": "\"Esse foi o maior erro que cometi em toda a série.\""},
    {"nome": "Contagem", "modelo": "\"Faltam 10 dias para o resgate, e eu acabei de perder tudo.\""},
    {"nome": "Segredo", "modelo": "\"Encontrei algo enterrado na areia que mudou o meu plano.\""},
    {"nome": "Comparação", "modelo": "\"Dia 1 eu não tinha nada. Dia 10 eu tinha uma casa.\""},
    {"nome": "Ameaça", "modelo": "\"Alguma coisa estava me seguindo desde o primeiro dia.\""},
    {"nome": "Desafio ao público", "modelo": "\"Você duraria um único dia aqui? Eu quase não durei.\""},
]

EVENTOS = {
    "praia": ["acordo na praia sem nada", "procuro água potável", "construo o primeiro abrigo", "tento fazer fogo",
              "pesco pela primeira vez", "uma tempestade destrói o abrigo", "encontro outra pegada na areia",
              "exploro a floresta da ilha", "faço uma lança", "vejo um navio ao longe", "um animal invade o acampamento",
              "encontro uma caverna", "fico doente", "construo uma jangada", "descubro que não estou sozinho"],
    "cidade_zumbi": ["acordo numa cidade vazia", "procuro comida no mercado", "bloqueio as portas", "ouço gritos à noite",
                     "encontro um rádio", "a horda chega", "acho um sobrevivente", "a energia acaba", "fujo pelos telhados",
                     "encontro um abrigo militar", "alguém do grupo é mordido", "consigo um carro"],
    "neve": ["acordo no meio da neve", "a temperatura despenca", "construo um iglu", "procuro lenha", "um urso aparece",
             "a tempestade de neve começa", "encontro uma cabana abandonada", "o gelo do lago racha", "fico sem comida"],
    "deserto": ["acordo no deserto", "a água acaba", "encontro um oásis", "uma tempestade de areia chega",
                "acho ruínas antigas", "um escorpião me pica", "caminho de noite para fugir do calor"],
}

EVENTOS_TRAD = {
    "en": dict(zip(EVENTOS["praia"], ["I wake up on the beach with nothing", "I search for drinking water", "I build my first shelter",
        "I try to make fire", "I fish for the first time", "a storm destroys the shelter", "I find another footprint in the sand",
        "I explore the island's forest", "I make a spear", "I see a ship in the distance", "an animal invades the camp",
        "I find a cave", "I get sick", "I build a raft", "I discover I'm not alone"])),
    "es": dict(zip(EVENTOS["praia"], ["despierto en la playa sin nada", "busco agua potable", "construyo mi primer refugio",
        "intento hacer fuego", "pesco por primera vez", "una tormenta destruye el refugio", "encuentro otra huella en la arena",
        "exploro la selva de la isla", "hago una lanza", "veo un barco a lo lejos", "un animal invade el campamento",
        "encuentro una cueva", "me enfermo", "construyo una balsa", "descubro que no estoy solo"])),
}

TITULOS = {
    "pt": "Dia {n}: {evento}", "en": "Day {n}: {evento}", "es": "Día {n}: {evento}",
}

FUSOS = {"pt": "America/Sao_Paulo", "en": "America/New_York", "es": "America/Mexico_City", "fr": "Europe/Paris",
         "de": "Europe/Berlin", "hi": "Asia/Kolkata", "ja": "Asia/Tokyo"}

# horários locais do público: 2 a 3 h antes do pico (noite nos dias úteis, tarde no fim de semana)
HORARIOS = {
    "Segunda a sexta": ["12:00 (Short)", "17:30 (episódio)", "20:30 (Short)"],
    "Sábado e domingo": ["10:30 (Short)", "14:00 (episódio)", "19:00 (Short)"],
}


def _cenario_do_tema(tema):
    t = tema.lower()
    for chave, nome in (("ilha", "praia"), ("island", "praia"), ("isla", "praia"), ("praia", "praia"),
                        ("zumbi", "cidade_zumbi"), ("zombie", "cidade_zumbi"), ("neve", "neve"), ("snow", "neve"),
                        ("deserto ", "deserto"), ("deserto", "deserto"), ("desert ", "deserto")):
        if chave in t:
            return nome
    return "praia"


def planejar_serie(tema, total=100, idioma="pt", fuso=None, semente=7):
    rnd = random.Random(semente)
    cen = _cenario_do_tema(tema)
    eventos = EVENTOS[cen]
    eps = []
    for n in range(1, min(total, 100) + 1):
        ev = eventos[(n - 1) % len(eventos)] if n <= len(eventos) else rnd.choice(eventos)
        g = GANCHOS[(n - 1) % len(GANCHOS)]
        evt = traduzir(ev, idioma) if ev in EVENTOS_TRAD.get(idioma, {}) or n <= 12 else ev
        eps.append({"numero": n, "titulo": TITULOS.get(idioma, TITULOS["pt"]).format(n=n, evento=evt[0].upper() + evt[1:]),
                    "evento": ev, "gancho": g["nome"], "barras": _barras(n, rnd)})
    return {"tema": tema, "cenario": cen, "total": total, "idioma": idioma,
            "fuso": fuso or FUSOS.get(idioma, "America/Sao_Paulo"), "horarios": HORARIOS, "episodios": eps}


def _barras(n, rnd):
    f = lambda: round(max(0.08, min(1, rnd.uniform(0.25, 0.95) - (n % 10) * 0.03)), 2)
    return {"fome": f(), "sede": f(), "energia": f()}


def _ia(prompt):
    base, key, modelo = os.environ.get("UMBRA_API_BASE"), os.environ.get("UMBRA_API_KEY"), os.environ.get("UMBRA_MODEL")
    if not (base and key and modelo):
        return None
    req = urllib.request.Request(base.rstrip("/") + "/chat/completions", method="POST",
                                 headers={"Content-Type": "application/json", "Authorization": "Bearer " + key},
                                 data=json.dumps({"model": modelo, "messages": [{"role": "user", "content": prompt}],
                                                  "temperature": 0.8}).encode())
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)["choices"][0]["message"]["content"].strip()


MODELO_FIXO = {
    "pt": ("Dia {d}. Se eu errar hoje, talvez não exista um dia {d1}. Hoje eu {ev}. Minha energia está acabando e a sede não para. "
           "Tentei uma vez e não deu certo. Tentei de novo e quase perdi tudo. Então tive uma ideia: usar o que sobrou do barco. "
           "Juntei madeira e comecei a trabalhar antes de escurecer. Quando a noite chegou, ouvi um barulho estranho atrás das árvores. "
           "O que estava ali? Descubra no Dia {d1}."),
    "en": ("Day {d}. If I fail today, there might not be a day {d1}. Today: {ev}. My energy is running out and the thirst won't stop. "
           "I tried once and it didn't work. I tried again and almost lost everything. Then I had an idea: use what was left of the boat. "
           "I gathered wood and started working before dark. When night came, I heard a strange noise behind the trees. "
           "What was out there? Find out on Day {d1}."),
    "es": ("Día {d}. Si fallo hoy, tal vez no exista un día {d1}. Hoy: {ev}. Mi energía se acaba y la sed no para. "
           "Lo intenté una vez y no funcionó. Lo intenté de nuevo y casi lo pierdo todo. Entonces tuve una idea: usar lo que quedó del barco. "
           "Junté madera y empecé a trabajar antes de que oscureciera. Cuando llegó la noche, escuché un ruido extraño detrás de los árboles. "
           "¿Qué había ahí? Descúbrelo en el Día {d1}."),
}


def traduzir(texto, idioma):
    if idioma == "pt":
        return texto
    if texto in EVENTOS_TRAD.get(idioma, {}):
        return EVENTOS_TRAD[idioma][texto]
    try:
        t = _ia(f"Traduza para o idioma '{idioma}', mantendo o tom e sem explicações: {texto}")
    except Exception:
        t = None
    return t or texto


def roteiro(tema, dia, total=100, idioma="pt", plano=None):
    plano = plano or planejar_serie(tema, total, idioma)
    ep = plano["episodios"][dia - 1]
    prox = plano["episodios"][dia]["evento"] if dia < len(plano["episodios"]) else "o fim da jornada"
    g = next(x for x in GANCHOS if x["nome"] == ep["gancho"])
    texto = _ia(f"""Escreva a narração em primeira pessoa do episódio {dia} de {total} da série "{tema}", idioma {idioma}.
Evento do dia: {ep['evento']}. Próximo episódio: {prox}.
Regras: a PRIMEIRA frase é um gancho forte do tipo "{g['nome']}" ({g['modelo']}). Frases curtas, uma ideia por frase,
de 12 a 18 frases. Use palavras concretas (água, fogo, abrigo, madeira, barulho, noite). Mostre tentativa, falha e virada.
Termine com um cliffhanger que leve ao próximo episódio. Só o texto da narração, sem títulos nem marcações.""")
    if texto:
        return texto
    ev = traduzir(ep["evento"], idioma)
    return MODELO_FIXO.get(idioma, MODELO_FIXO["pt"]).format(d=dia, d1=dia + 1, ev=ev)


# ganchos de engajamento para Shorts: fazem comentar e se inscrever
COMPLETE_A_FRASE = [
    ("Se eu tivesse só uma coisa nessa ilha, seria", "Completa a frase nos comentários."),
    ("O maior erro que alguém pode cometer aqui é", "Termina essa frase aí embaixo."),
    ("Quem sobrevive a isso é porque", "Completa nos comentários, quero ver."),
    ("A primeira coisa que eu faria no meu lugar era", "Responde nos comentários."),
    ("Só 1% das pessoas acertaria o que vem depois de", "Chuta nos comentários antes da parte 2."),
]
INSCREVA = {
    "pt": "Se inscreve agora pra não perder a parte {p} às {h}.",
    "en": "Subscribe now so you don't miss part {p} at {h}.",
    "es": "Suscríbete ahora para no perderte la parte {p} a las {h}.",
}


def shorts_engajamento(texto, horarios=("12:00", "15:00", "19:00"), idioma="pt", semente=0):
    """3 Shorts em sequência: cada um termina chamando para a próxima parte no próximo horário,
    e o último deixa uma frase para completar nos comentários."""
    partes = shorts_do_episodio(texto, len(horarios))
    rnd = random.Random(semente)
    frase, pedido = rnd.choice(COMPLETE_A_FRASE)
    out = []
    for i, p in enumerate(partes):
        p = p.replace(" O episódio completo está no canal.", "")
        if i < len(partes) - 1:
            p += " " + INSCREVA.get(idioma, INSCREVA["pt"]).format(p=i + 2, h=horarios[i + 1].replace(":00", "h"))
        else:
            p += f" {frase}... {pedido} E se inscreve pra amanhã ter mais."
        out.append(p)
    return out


def shorts_do_episodio(texto, n=3):
    """Corta o roteiro em Shorts: gancho, virada e cliffhanger (cada um com 4 a 6 frases)."""
    import re
    frases = [f for f in re.split(r"(?<=[.!?])\s+", texto.strip()) if f]
    k = max(3, len(frases) // n)
    partes = [frases[i:i + k] for i in range(0, len(frases), k)][:n]
    return [" ".join(p) + " O episódio completo está no canal." for p in partes]


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.series")
    ap.add_argument("acao", choices=["plano", "roteiro", "shorts"])
    ap.add_argument("--tema", required=True)
    ap.add_argument("--total", type=int, default=100)
    ap.add_argument("--dia", type=int, default=1)
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("-o", "--saida")
    a = ap.parse_args(argv)
    if a.acao == "plano":
        out = json.dumps(planejar_serie(a.tema, a.total, a.idioma), ensure_ascii=False, indent=1)
    elif a.acao == "roteiro":
        out = roteiro(a.tema, a.dia, a.total, a.idioma)
    else:
        out = "\n\n".join(shorts_do_episodio(roteiro(a.tema, a.dia, a.total, a.idioma)))
    if a.saida:
        with open(a.saida, "w", encoding="utf-8") as f:
            f.write(out)
    print(out[:1500])


if __name__ == "__main__":
    main()
