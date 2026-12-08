"""Cria um canal inteiro a partir de um nicho: nome, @, descrição com SEO, palavras-chave, playlists, 10 vídeos
(título + texto e tipo de capa + roteiro de abertura), avatar, banner, capas e uma prévia da página do canal.

Os formatos vêm dos que mais crescem lá fora ("gringa"): E se..., X vs Y, Todo nível de..., Você sobreviveria...,
Dia 1 vs Dia 100, $1 vs $1.000.000, Por que ninguém... Com UMBRA_API_KEY a IA escreve tudo; sem ela, os modelos
abaixo já entregam um canal completo e coerente.

  python -m umbra_motor.canal "e se" --idioma pt -o saida/canal-ese --capas
  python -m umbra_motor.canal --gringa "what if"     # caça ideias que estão explodindo nos EUA (YT_API_KEY)
"""
import argparse
import json
import os
import random
import re
import unicodedata

# ---------- formatos virais internacionais, já traduzidos ----------
# capa: "unica" (texto gigante + personagem) ou "dividida" (antes x depois)
FORMATOS = {
    "e_se": {"pt": "E se você {x}?", "en": "What If You {x}?", "es": "¿Y si {x}?", "capa": "unica"},
    "vs": {"pt": "{a} vs {b}", "en": "{a} vs {b}", "es": "{a} vs {b}", "capa": "dividida"},
    "niveis": {"pt": "Todo nível de {x}", "en": "Every Level of {x}", "es": "Cada nivel de {x}", "capa": "unica"},
    "sobreviver": {"pt": "Você sobreviveria {x}?", "en": "Could You Survive {x}?", "es": "¿Sobrevivirías {x}?", "capa": "unica"},
    "dias": {"pt": "Sobrevivi 100 dias {x}", "en": "I Survived 100 Days {x}", "es": "Sobreviví 100 días {x}", "capa": "dividida"},
    "dinheiro": {"pt": "R$1 vs R$1.000.000 {x}", "en": "$1 vs $1,000,000 {x}", "es": "$1 vs $1.000.000 {x}", "capa": "dividida"},
    "porque": {"pt": "Por que ninguém {x}?", "en": "Why Nobody {x}?", "es": "¿Por qué nadie {x}?", "capa": "unica"},
    "misterio": {"pt": "O mistério {x}", "en": "The Mystery of {x}", "es": "El misterio {x}", "capa": "unica"},
    "acontece": {"pt": "O que acontece se {x}?", "en": "What Happens If {x}?", "es": "¿Qué pasa si {x}?", "capa": "unica"},
}

# cada ideia: formato, recheio por idioma, texto da capa (curto, 1 a 3 palavras ou número), cenários e humor
IDEIAS = {
    "e se": [
        ("e_se", {"pt": "corresse a 150 km/h", "en": "Ran at 150 MPH", "es": "corrieras a 150 km/h"}, "150 KM/H", "cidade", None, "correndo"),
        ("vs", {"pt": ("QI 50", "QI 12.800"), "en": ("IQ 50", "IQ 12,800"), "es": ("CI 50", "CI 12.800")}, None, "casa", "espaco", None),
        ("e_se", {"pt": "nunca precisasse dormir", "en": "Never Had to Sleep", "es": "nunca tuvieras que dormir"}, "0 HORAS", "noite", None, "surpreso"),
        ("e_se", {"pt": "ficasse rico do dia pra noite", "en": "Got Rich Overnight", "es": "te hicieras rico de la noche a la mañana"}, "R$ 1 BI", "cidade", None, "comemorando"),
        ("vs", {"pt": ("FORÇA 1", "FORÇA 1.000"), "en": ("STRENGTH 1", "STRENGTH 1,000"), "es": ("FUERZA 1", "FUERZA 1.000")}, None, "casa", "estadio", None),
        ("sobreviver", {"pt": "sozinho numa ilha", "en": "Alone on an Island", "es": "solo en una isla"}, "1 ANO", "ilha", None, "pensando"),
        ("e_se", {"pt": "pudesse ler mentes", "en": "Could Read Minds", "es": "pudieras leer mentes"}, "100%", "escritorio", None, "pensando"),
        ("dias", {"pt": "no deserto", "en": "in the Desert", "es": "en el desierto"}, ("DIA 1", "DIA 100"), "deserto", "deserto", None),
        ("e_se", {"pt": "fosse o último humano", "en": "Were the Last Human", "es": "fueras el último humano"}, "ÚLTIMO", "cidade_zumbi", None, "triste"),
        ("vs", {"pt": ("1 AMIGO", "1 MILHÃO"), "en": ("1 FRIEND", "1 MILLION"), "es": ("1 AMIGO", "1 MILLÓN")}, None, "casa", "estadio", None),
    ],
    "dinheiro": [
        ("dinheiro", {"pt": "de casa", "en": "House", "es": "de casa"}, ("R$1", "R$1 MI"), "casa", "cidade", None),
        ("niveis", {"pt": "riqueza", "en": "Wealth", "es": "riqueza"}, "NÍVEL 10", "cidade", None, "comemorando"),
        ("e_se", {"pt": "ganhasse R$1.000 por segundo", "en": "Earned $1,000 Every Second", "es": "ganaras $1.000 por segundo"}, "R$1.000/s", "escritorio", None, "surpreso"),
        ("porque", {"pt": "fica rico com salário", "en": "Gets Rich From a Salary", "es": "se hace rico con un salario"}, "SALÁRIO?", "escritorio", None, "pensando"),
        ("vs", {"pt": ("POBRE", "BILIONÁRIO"), "en": ("BROKE", "BILLIONAIRE"), "es": ("POBRE", "MILLONARIO")}, None, "casa", "cidade", None),
        ("e_se", {"pt": "achasse R$1 milhão na rua", "en": "Found $1 Million on the Street", "es": "encontraras $1 millón en la calle"}, "ACHEI!", "cidade", None, "surpreso"),
        ("dias", {"pt": "com R$0", "en": "With $0", "es": "con $0"}, ("R$0", "R$100 MIL"), "cidade", "escritorio", None),
        ("niveis", {"pt": "golpe financeiro", "en": "Financial Scams", "es": "estafa financiera"}, "GOLPE", "noite", None, "bravo"),
        ("sobreviver", {"pt": "um mês sem dinheiro", "en": "a Month With No Money", "es": "un mes sin dinero"}, "30 DIAS", "cidade", None, "triste"),
        ("e_se", {"pt": "herdasse uma empresa falida", "en": "Inherited a Broken Company", "es": "heredaras una empresa en quiebra"}, "FALIU", "escritorio", None, "bravo"),
    ],
    "sobrevivencia": [
        ("sobreviver", {"pt": "na Amazônia", "en": "in the Amazon", "es": "en la Amazonía"}, "SELVA", "floresta", None, "pensando"),
        ("dias", {"pt": "na neve", "en": "in the Snow", "es": "en la nieve"}, ("DIA 1", "DIA 100"), "neve", "neve", None),
        ("sobreviver", {"pt": "no espaço sem traje", "en": "in Space Without a Suit", "es": "en el espacio sin traje"}, "15 SEG", "espaco", None, "surpreso"),
        ("e_se", {"pt": "ficasse preso numa ilha", "en": "Got Stuck on an Island", "es": "quedaras atrapado en una isla"}, "SOS", "ilha", None, "triste"),
        ("niveis", {"pt": "perigo", "en": "Danger", "es": "peligro"}, "NÍVEL 99", "noite", None, "bravo"),
        ("sobreviver", {"pt": "a um apocalipse zumbi", "en": "a Zombie Apocalypse", "es": "un apocalipsis zombi"}, "DIA 1", "cidade_zumbi", None, "bravo"),
        ("dias", {"pt": "na floresta", "en": "in the Forest", "es": "en el bosque"}, ("DIA 1", "DIA 100"), "floresta", "floresta", None),
        ("vs", {"pt": ("SEM ÁGUA", "SEM COMIDA"), "en": ("NO WATER", "NO FOOD"), "es": ("SIN AGUA", "SIN COMIDA")}, None, "deserto", "neve", None),
        ("sobreviver", {"pt": "7 dias no deserto", "en": "7 Days in the Desert", "es": "7 días en el desierto"}, "50 °C", "deserto", None, "triste"),
        ("porque", {"pt": "atravessa esse deserto", "en": "Crosses This Desert", "es": "cruza este desierto"}, "PROIBIDO", "deserto", None, "pensando"),
    ],
    "misterio": [
        ("misterio", {"pt": "do navio que voltou sem ninguém", "en": "the Ship That Came Back Empty", "es": "del barco que volvió vacío"}, "0 PESSOAS", "praia", None, "pensando"),
        ("misterio", {"pt": "da cidade que sumiu do mapa", "en": "the Town That Vanished", "es": "del pueblo que desapareció"}, "SUMIU", "noite", None, "surpreso"),
        ("e_se", {"pt": "ouvisse uma batida na porta às 3h", "en": "Heard a Knock at 3 AM", "es": "escucharas un golpe a las 3 AM"}, "3:00", "casa", None, "surpreso"),
        ("porque", {"pt": "volta dessa floresta", "en": "Comes Back From This Forest", "es": "vuelve de este bosque"}, "NÃO ENTRE", "floresta", None, "pensando"),
        ("vs", {"pt": ("DIA", "NOITE"), "en": ("DAY", "NIGHT"), "es": ("DÍA", "NOCHE")}, None, "cidade", "noite", None),
        ("misterio", {"pt": "da carta escrita 100 anos antes", "en": "the Letter Written 100 Years Early", "es": "de la carta escrita 100 años antes"}, "1925", "escritorio", None, "pensando"),
        ("sobreviver", {"pt": "uma noite na cidade abandonada", "en": "One Night in an Abandoned Town", "es": "una noche en el pueblo abandonado"}, "1 NOITE", "cidade_zumbi", None, "triste"),
        ("niveis", {"pt": "mistérios sem solução", "en": "Unsolved Mysteries", "es": "misterios sin resolver"}, "NÍVEL 10", "noite", None, "pensando"),
        ("acontece", {"pt": "você atender esse número", "en": "You Answer This Number", "es": "contestas este número"}, "NÃO ATENDA", "casa", None, "surpreso"),
        ("misterio", {"pt": "do sinal que veio do espaço", "en": "the Signal From Space", "es": "de la señal del espacio"}, "WOW!", "espaco", None, "surpreso"),
    ],
    "historia": [
        ("e_se", {"pt": "nascesse na Idade Média", "en": "Were Born in the Middle Ages", "es": "nacieras en la Edad Media"}, "ANO 1200", "floresta", None, "triste"),
        ("vs", {"pt": ("ANO 1500", "ANO 2026"), "en": ("YEAR 1500", "YEAR 2026"), "es": ("AÑO 1500", "AÑO 2026")}, None, "floresta", "cidade", None),
        ("sobreviver", {"pt": "um dia como soldado romano", "en": "One Day as a Roman Soldier", "es": "un día como soldado romano"}, "ROMA", "deserto", None, "bravo"),
        ("e_se", {"pt": "fosse faraó por um dia", "en": "Were Pharaoh for a Day", "es": "fueras faraón por un día"}, "FARAÓ", "deserto", None, "confiante"),
        ("niveis", {"pt": "riqueza na história", "en": "Wealth in History", "es": "riqueza en la historia"}, "NÍVEL 10", "cidade", None, "comemorando"),
        ("porque", {"pt": "conseguiu invadir essa cidade", "en": "Could Invade This City", "es": "pudo invadir esta ciudad"}, "1000 ANOS", "cidade", None, "pensando"),
        ("dias", {"pt": "num navio pirata", "en": "on a Pirate Ship", "es": "en un barco pirata"}, ("DIA 1", "DIA 100"), "praia", "ilha", None),
        ("e_se", {"pt": "viajasse para o ano 3000", "en": "Traveled to the Year 3000", "es": "viajaras al año 3000"}, "ANO 3000", "espaco", None, "surpreso"),
        ("vs", {"pt": ("REI", "CAMPONÊS"), "en": ("KING", "PEASANT"), "es": ("REY", "CAMPESINO")}, None, "cidade", "floresta", None),
        ("acontece", {"pt": "você voltar 2.000 anos no tempo", "en": "You Go Back 2,000 Years", "es": "vuelves 2.000 años atrás"}, "-2.000", "deserto", None, "surpreso"),
    ],
    "ciencia": [
        ("acontece", {"pt": "a Lua sumir", "en": "the Moon Disappears", "es": "la Luna desaparece"}, "SEM LUA", "noite", None, "surpreso"),
        ("acontece", {"pt": "você parar de beber água", "en": "You Stop Drinking Water", "es": "dejas de beber agua"}, "3 DIAS", "deserto", None, "triste"),
        ("e_se", {"pt": "caísse num buraco que atravessa a Terra", "en": "Fell Through a Hole in the Earth", "es": "cayeras por un agujero que cruza la Tierra"}, "42 MIN", "espaco", None, "surpreso"),
        ("vs", {"pt": ("TERRA", "MARTE"), "en": ("EARTH", "MARS"), "es": ("TIERRA", "MARTE")}, None, "cidade", "deserto", None),
        ("niveis", {"pt": "calor do universo", "en": "Heat in the Universe", "es": "calor del universo"}, "1 BI °C", "espaco", None, "surpreso"),
        ("acontece", {"pt": "você ficar 1 ano sem dormir", "en": "You Don't Sleep for a Year", "es": "no duermes en un año"}, "365", "noite", None, "triste"),
        ("sobreviver", {"pt": "no fundo do oceano", "en": "at the Bottom of the Ocean", "es": "en el fondo del océano"}, "11 KM", "praia", None, "surpreso"),
        ("e_se", {"pt": "tivesse o tamanho de uma formiga", "en": "Were the Size of an Ant", "es": "tuvieras el tamaño de una hormiga"}, "2 MM", "floresta", None, "surpreso"),
        ("porque", {"pt": "consegue ver o vento", "en": "Can See the Wind", "es": "puede ver el viento"}, "INVISÍVEL", "praia", None, "pensando"),
        ("acontece", {"pt": "o Sol apagar agora", "en": "the Sun Turns Off", "es": "el Sol se apaga"}, "8 MIN", "espaco", None, "triste"),
    ],
}
SINONIMOS = {"what if": "e se", "y si": "e se", "money": "dinheiro", "dinero": "dinheiro", "rico": "dinheiro",
             "survival": "sobrevivencia", "mistério": "misterio", "mystery": "misterio", "terror": "misterio",
             "true crime": "misterio", "história": "historia", "history": "historia", "ciência": "ciencia",
             "science": "ciencia", "curiosidades": "ciencia", "ciencia": "ciencia", "sobrevivência": "sobrevivencia", "supervivencia": "sobrevivencia"}

NOMES = {
    "e se": {"pt": ["E se?", "Mundo do E se", "E se Fosse Você", "Vida Alternativa"],
             "en": ["What If Today", "The What If Guy", "Alternate You", "Imagine This"],
             "es": ["¿Y si?", "Mundo Y Si", "Otra Vida", "Imagina Esto"]},
    "dinheiro": {"pt": ["Do Zero ao Bilhão", "Grana Infinita", "R$1 a R$1 Milhão", "Rico ou Pobre"],
                 "en": ["Zero to Billion", "Money Levels", "Broke vs Rich", "Money Unlocked"],
                 "es": ["De Cero al Millón", "Dinero Infinito", "Pobre o Rico", "Niveles de Dinero"]},
    "sobrevivencia": {"pt": ["Dia 100", "Sobreviveria?", "Último a Sair", "Modo Sobrevivência"],
                      "en": ["Day 100", "Could You Survive", "Last One Out", "Survival Mode"],
                      "es": ["Día 100", "¿Sobrevivirías?", "Modo Supervivencia", "Último en Salir"]},
    "misterio": {"pt": ["Arquivo Sombrio", "Caso Arquivado", "3 da Manhã", "Sem Explicação"],
                 "en": ["Dark Archive", "Case Closed?", "3 AM Files", "No Explanation"],
                 "es": ["Archivo Oscuro", "Caso Cerrado", "Las 3 AM", "Sin Explicación"]},
    "historia": {"pt": ["Máquina do Tempo", "Se Fosse Hoje", "História em 1 Minuto", "Era Uma Vez Real"],
                 "en": ["Time Machine Kid", "History in Minutes", "Back Then", "Born in the Wrong Era"],
                 "es": ["Máquina del Tiempo", "Historia en Minutos", "Si Fuera Hoy", "Nacido en Otra Época"]},
    "ciencia": {"pt": ["O Que Acontece Se", "Ciência Absurda", "Curioso Demais", "Física Maluca"],
                "en": ["What Happens If", "Absurd Science", "Too Curious", "Crazy Physics"],
                "es": ["Qué Pasa Si", "Ciencia Absurda", "Demasiado Curioso", "Física Loca"]},
}
SLOGANS = {"e se": {"pt": "Toda semana uma vida diferente", "en": "A different life every week", "es": "Cada semana una vida distinta"},
           "dinheiro": {"pt": "Do zero ao bilhão, em desenho", "en": "From zero to billions, animated", "es": "De cero al millón, animado"},
           "sobrevivencia": {"pt": "Você duraria quanto tempo?", "en": "How long would you last?", "es": "¿Cuánto durarías?"},
           "misterio": {"pt": "Casos que ninguém conseguiu explicar", "en": "Cases nobody could explain", "es": "Casos que nadie pudo explicar"},
           "historia": {"pt": "E se você tivesse nascido lá?", "en": "What if you were born back then?", "es": "¿Y si hubieras nacido allí?"},
           "ciencia": {"pt": "A ciência do impossível, em desenho", "en": "The science of the impossible, animated", "es": "La ciencia de lo imposible, animada"}}
CORES = {"e se": ("amarelo", (0.98, 0.78, 0.15)), "dinheiro": ("verde", (0.25, 0.78, 0.45)),
         "sobrevivencia": ("vermelho", (0.92, 0.32, 0.25)), "misterio": ("preto", (0.86, 0.15, 0.18)),
         "historia": ("vermelho", (0.85, 0.62, 0.25)), "ciencia": ("azul", (0.25, 0.6, 1.0))}
# identidade visual de cada nicho: estilo do banner, cenários, cor do texto das capas e modo escuro
VISUAL = {"e se": dict(banner="raios", cen="cidade", cen2="espaco", texto=(1, 1, 1), escuro=False),
          "dinheiro": dict(banner="dividido", cen="casa", cen2="cidade", texto=(1, 1, 1), escuro=False),
          "sobrevivencia": dict(banner="raios", cen="floresta", cen2="neve", texto=(1, 1, 1), escuro=False),
          "misterio": dict(banner="noite", cen="noite", cen2="cidade_zumbi", texto=(1, 0.86, 0.2), escuro=True),
          "historia": dict(banner="dividido", cen="floresta", cen2="cidade", texto=(1, 0.93, 0.75), escuro=False),
          "ciencia": dict(banner="faixa", cen="espaco", cen2="cidade", texto=(1, 1, 1), escuro=False)}
PLAYLISTS = {"pt": ["Shorts que viralizaram", "E se... (vídeos longos)", "Comparações: X vs Y", "Desafios de 100 dias"],
             "en": ["Viral Shorts", "What If... (full videos)", "X vs Y Comparisons", "100 Days Challenges"],
             "es": ["Shorts virales", "¿Y si...? (videos largos)", "Comparaciones: X vs Y", "Retos de 100 días"]}
PLAYLISTS_NICHO = {
    "misterio": {"pt": ["Shorts de mistério", "Casos sem solução", "Histórias das 3h da manhã", "Lugares proibidos"],
                 "en": ["Mystery Shorts", "Unsolved Cases", "3 AM Stories", "Forbidden Places"],
                 "es": ["Shorts de misterio", "Casos sin resolver", "Historias de las 3 AM", "Lugares prohibidos"]},
    "historia": {"pt": ["Shorts de história", "E se você vivesse em...", "Antes vs agora", "Impérios em minutos"],
                 "en": ["History Shorts", "What If You Lived In...", "Then vs Now", "Empires in Minutes"],
                 "es": ["Shorts de historia", "¿Y si vivieras en...?", "Antes vs ahora", "Imperios en minutos"]},
    "ciencia": {"pt": ["Shorts de ciência", "O que acontece se...", "Espaço", "Corpo humano"],
                "en": ["Science Shorts", "What Happens If...", "Space", "Human Body"],
                "es": ["Shorts de ciencia", "¿Qué pasa si...?", "Espacio", "Cuerpo humano"]},
    "dinheiro": {"pt": ["Shorts de dinheiro", "R$1 vs R$1 milhão", "Níveis de riqueza", "Golpes explicados"],
                 "en": ["Money Shorts", "$1 vs $1 Million", "Levels of Wealth", "Scams Explained"],
                 "es": ["Shorts de dinero", "$1 vs $1 millón", "Niveles de riqueza", "Estafas explicadas"]},
    "sobrevivencia": {"pt": ["Shorts de sobrevivência", "Você sobreviveria?", "Desafios de 100 dias", "Lugares extremos"],
                      "en": ["Survival Shorts", "Could You Survive?", "100 Days Challenges", "Extreme Places"],
                      "es": ["Shorts de supervivencia", "¿Sobrevivirías?", "Retos de 100 días", "Lugares extremos"]},
}
DESC = {
    "pt": ("{nome} {sobre}. {slogan}.\n\n"
           "Toda semana: vídeos de \"E se...?\", comparações (X vs Y), desafios de 100 dias e Shorts diários às 12h, 15h e 19h.\n\n"
           "Inscreva-se e ative o sininho para escolher o próximo episódio nos comentários.\n\n{tags}"),
    "en": ("{nome} {sobre}. {slogan}.\n\n"
           "Every week: \"What If...?\" stories, X vs Y comparisons, 100-day challenges and daily Shorts.\n\n"
           "Subscribe and turn on notifications to pick the next episode in the comments.\n\n{tags}"),
    "es": ("{nome} {sobre}. {slogan}.\n\n"
           "Cada semana: historias de \"¿Y si...?\", comparaciones (X vs Y), retos de 100 días y Shorts diarios.\n\n"
           "Suscríbete y activa la campanita para elegir el próximo episodio en los comentarios.\n\n{tags}"),
}
PALAVRAS = {"pt": ["e se", "animação", "curiosidades", "desenho animado", "história animada", "comparação", "desafio 100 dias"],
            "en": ["what if", "animation", "animated story", "cartoon", "comparison", "100 days challenge", "storytime"],
            "es": ["y si", "animación", "curiosidades", "dibujos animados", "historia animada", "comparación", "reto 100 días"]}


CAPA_TRAD = {  # texto da capa em inglês / espanhol
    "0 HORAS": ("0 HOURS", "0 HORAS"), "1 ANO": ("1 YEAR", "1 AÑO"), "ÚLTIMO": ("LAST ONE", "EL ÚLTIMO"),
    "DIA 1": ("DAY 1", "DÍA 1"), "DIA 100": ("DAY 100", "DÍA 100"), "NÍVEL 10": ("LEVEL 10", "NIVEL 10"),
    "SALÁRIO?": ("SALARY?", "¿SALARIO?"), "ACHEI!": ("FOUND IT!", "¡LO HALLÉ!"), "GOLPE": ("SCAM", "ESTAFA"),
    "30 DIAS": ("30 DAYS", "30 DÍAS"), "FALIU": ("BANKRUPT", "QUIEBRA"), "SELVA": ("JUNGLE", "SELVA"),
    "NÍVEL 99": ("LEVEL 99", "NIVEL 99"), "PROIBIDO": ("FORBIDDEN", "PROHIBIDO"), "R$ 1 BI": ("$1 BILLION", "$1 MIL MILLONES"),
    "R$1": ("$1", "$1"), "R$1 MI": ("$1M", "$1M"), "R$1.000/s": ("$1,000/SEC", "$1.000/s"), "R$0": ("$0", "$0"),
    "R$100 MIL": ("$100K", "$100 MIL"), "0 PESSOAS": ("0 PEOPLE", "0 PERSONAS"), "SUMIU": ("GONE", "DESAPARECIÓ"),
    "NÃO ENTRE": ("DON'T ENTER", "NO ENTRES"), "1 NOITE": ("1 NIGHT", "1 NOCHE"), "NÃO ATENDA": ("DON'T ANSWER", "NO CONTESTES"),
    "ANO 1200": ("YEAR 1200", "AÑO 1200"), "FARAÓ": ("PHARAOH", "FARAÓN"), "1000 ANOS": ("1000 YEARS", "1000 AÑOS"),
    "ANO 3000": ("YEAR 3000", "AÑO 3000"), "SEM LUA": ("NO MOON", "SIN LUNA"), "3 DIAS": ("3 DAYS", "3 DÍAS"),
    "INVISÍVEL": ("INVISIBLE", "INVISIBLE"), "ROMA": ("ROME", "ROMA"),
}
SOBRE = {  # primeira frase da descrição, por nicho
    "e se": {"pt": "mostra, em animação, o que aconteceria se a sua vida mudasse de um jeito impossível",
             "en": "shows, in animation, what would happen if your life changed in an impossible way",
             "es": "muestra, en animación, qué pasaría si tu vida cambiara de una forma imposible"},
    "dinheiro": {"pt": "explica dinheiro, riqueza e golpes em histórias animadas, do R$0 ao bilhão",
                 "en": "explains money, wealth and scams through animated stories, from $0 to a billion",
                 "es": "explica dinero, riqueza y estafas con historias animadas, de $0 al millón"},
    "sobrevivencia": {"pt": "coloca você nos lugares mais perigosos do planeta e conta quanto tempo você duraria",
                      "en": "drops you into the most dangerous places on Earth and shows how long you would last",
                      "es": "te lleva a los lugares más peligrosos del planeta y muestra cuánto durarías"},
    "misterio": {"pt": "conta, em animação, os casos mais estranhos e sem explicação do mundo, do jeito que ninguém te contou",
                 "en": "tells, in animation, the strangest unexplained cases in the world, the way nobody told you",
                 "es": "cuenta, en animación, los casos más extraños y sin explicación del mundo"},
    "historia": {"pt": "te coloca dentro da história: como seria a sua vida em Roma, no Egito, na Idade Média ou no futuro",
                 "en": "puts you inside history: what your life would be like in Rome, Egypt, the Middle Ages or the future",
                 "es": "te mete dentro de la historia: cómo sería tu vida en Roma, Egipto, la Edad Media o el futuro"},
    "ciencia": {"pt": "responde, em animação, as perguntas mais absurdas da ciência, com fatos de verdade",
                "en": "answers science's most absurd questions in animation, with real facts",
                "es": "responde, en animación, las preguntas más absurdas de la ciencia, con datos reales"},
}


NICHO_TAGS = {
    "misterio": {"pt": ["mistério", "casos sem solução", "histórias assustadoras"], "en": ["mystery", "unsolved", "creepy stories"],
                 "es": ["misterio", "casos sin resolver", "historias de miedo"]},
    "historia": {"pt": ["história", "idade média", "roma antiga"], "en": ["history", "middle ages", "ancient rome"],
                 "es": ["historia", "edad media", "roma antigua"]},
    "ciencia": {"pt": ["ciência", "espaço", "física"], "en": ["science", "space", "physics"], "es": ["ciencia", "espacio", "física"]},
    "dinheiro": {"pt": ["dinheiro", "finanças", "ficar rico"], "en": ["money", "finance", "get rich"], "es": ["dinero", "finanzas", "hacerse rico"]},
    "sobrevivencia": {"pt": ["sobrevivência", "100 dias", "desafio"], "en": ["survival", "100 days", "challenge"],
                      "es": ["supervivencia", "100 días", "reto"]},
}


def _tr(txt, idioma):
    if idioma == "pt" or txt not in CAPA_TRAD:
        return txt
    return CAPA_TRAD[txt][0 if idioma == "en" else 1]


# roteiro de 1 minuto por formato (sem IA); {t} = título, {a}/{b} = lados da comparação
ROTEIROS = {
    "pt": {
        "e_se": ["{t}", "No primeiro segundo, parece o melhor presente do mundo.",
                 "Mas o seu corpo, a sua rotina e as pessoas à sua volta não estão prontos para isso.",
                 "No primeiro dia, o que era normal vira impossível. E o impossível vira rotina.",
                 "Na primeira semana, alguém percebe. E quem percebe nunca guarda segredo.",
                 "No primeiro mês, você descobre o preço que ninguém te contou.",
                 "No fim, a pergunta não é se vale a pena. É quanto você aceitaria perder.",
                 "Você aceitaria? Comenta aqui e se inscreve para o próximo E se."],
        "vs": ["{a} contra {b}. Mesma pessoa, mesmo dia, vidas completamente diferentes.",
               "Às sete da manhã, {a} ainda está tentando desligar o despertador.",
               "{b} já resolveu três problemas antes do café.",
               "Na escola, no trabalho e no dinheiro, a distância só aumenta.",
               "Mas tem uma coisa que {b} nunca vai ter.", "E é justamente isso que {a} tem de sobra.",
               "Qual dos dois você seria? Comenta {a} ou {b}."],
        "niveis": ["{t}, do nível 1 ao nível 10.", "Nível 1: todo mundo já passou por isso.",
                   "Nível 3: aqui a maioria desiste.", "Nível 5: agora começa a ficar perigoso.",
                   "Nível 7: pouquíssimas pessoas no mundo chegaram aqui.", "Nível 9: a ciência ainda não sabe explicar.",
                   "E o nível 10... é melhor você nem saber.", "Em qual nível você está? Comenta o número."],
        "sobreviver": ["{t}", "Os primeiros minutos decidem tudo.", "Sem preparo, o corpo humano aguenta muito menos do que você imagina.",
                       "A primeira hora é de pânico. A segunda é de escolhas.", "No primeiro dia, você precisa de água, abrigo e calma. Nessa ordem.",
                       "Quem sobrevive não é o mais forte. É quem não comete o erro número um.",
                       "E esse erro quase todo mundo comete.", "Quanto tempo você duraria? Comenta aqui."],
        "dias": ["{t}.", "Dia 1: nada de comida, nada de abrigo, só o que eu tinha nos bolsos.",
                 "Dia 7: aprendi que o pior inimigo não é o lugar. É a cabeça.", "Dia 30: construí o primeiro abrigo de verdade.",
                 "Dia 60: achei algo que não deveria estar ali.", "Dia 99: tudo que eu construí foi colocado à prova.",
                 "E o dia 100 mudou tudo.", "Se inscreve para ver os próximos 100 dias."],
        "dinheiro": ["{t}.", "Com {a}, você mal consegue o básico.", "Subindo um pouco, as coisas já ficam mais confortáveis.",
                     "Na faixa do meio, aparecem os detalhes que ninguém imagina.", "Perto do topo, tudo parece exagero.",
                     "E com {b}, o que você recebe é difícil até de acreditar.", "Qual você escolheria? Comenta aqui."],
        "porque": ["{t}", "Parece simples. Todo mundo acha que conseguiria.", "Mas tem um motivo que quase ninguém conhece.",
                   "Começou há muitos anos, com uma decisão que parecia pequena.", "E desde então, todos que tentaram descobriram a mesma coisa.",
                   "O motivo de verdade é mais estranho do que você imagina.", "Você tentaria mesmo assim? Comenta aqui."],
    },
    "en": {
        "e_se": ["{t}", "For the first second, it feels like the best gift in the world.",
                 "But your body, your routine and the people around you are not ready for it.",
                 "On day one, normal becomes impossible. And impossible becomes routine.",
                 "In the first week, someone notices. And people who notice never keep secrets.",
                 "In the first month, you find out the price nobody told you about.",
                 "In the end, the question isn't whether it's worth it. It's how much you'd be willing to lose.",
                 "Would you take it? Comment below and subscribe for the next What If."],
        "vs": ["{a} versus {b}. Same person, same day, completely different lives.",
               "At 7 a.m., {a} is still fighting the alarm clock.", "{b} has already solved three problems before breakfast.",
               "At school, at work and with money, the gap only grows.", "But there is one thing {b} will never have.",
               "And that's exactly what {a} has plenty of.", "Which one would you be? Comment {a} or {b}."],
        "niveis": ["{t}, from level 1 to level 10.", "Level 1: everyone has been here.", "Level 3: this is where most people quit.",
                   "Level 5: now it gets dangerous.", "Level 7: only a handful of people ever got this far.",
                   "Level 9: science still can't explain it.", "And level 10... you don't want to know.", "What level are you? Comment the number."],
        "sobreviver": ["{t}", "The first minutes decide everything.", "Unprepared, the human body lasts far less than you think.",
                       "The first hour is panic. The second is choices.", "On day one you need water, shelter and calm. In that order.",
                       "The survivor isn't the strongest. It's whoever avoids mistake number one.",
                       "And almost everyone makes that mistake.", "How long would you last? Comment below."],
        "dias": ["{t}.", "Day 1: no food, no shelter, only what was in my pockets.", "Day 7: the worst enemy isn't the place. It's your mind.",
                 "Day 30: I built my first real shelter.", "Day 60: I found something that shouldn't be there.",
                 "Day 99: everything I built was put to the test.", "And day 100 changed everything.", "Subscribe for the next 100 days."],
        "dinheiro": ["{t}.", "With {a}, you barely get the basics.", "A little higher, things get comfortable.",
                     "In the middle, details appear that nobody expects.", "Near the top, everything looks excessive.",
                     "And with {b}, what you get is hard to even believe.", "Which one would you pick? Comment below."],
        "porque": ["{t}", "It looks simple. Everyone thinks they could do it.", "But there's a reason almost nobody knows.",
                   "It started years ago, with a decision that seemed small.", "Since then, everyone who tried found out the same thing.",
                   "The real reason is stranger than you think.", "Would you still try? Comment below."],
    },
}
ROTEIROS["pt"]["misterio"] = ["{t}.", "Tudo começou numa noite comum, com um detalhe que ninguém notou.",
    "Na manhã seguinte, nada estava no lugar.", "As primeiras explicações pareciam fazer sentido. Até a segunda pista aparecer.",
    "Testemunhas contaram a mesma história, sem nunca terem se falado.", "Até hoje, ninguém conseguiu provar o que aconteceu.",
    "Mas existe uma teoria que explica tudo.", "Qual é a sua teoria? Comenta aqui."]
ROTEIROS["en"]["misterio"] = ["{t}.", "It all began on an ordinary night, with a detail nobody noticed.",
    "By the next morning, nothing was where it should be.", "The first explanations made sense. Until the second clue showed up.",
    "Witnesses told the same story without ever speaking to each other.", "To this day, nobody has proved what happened.",
    "But there is one theory that explains everything.", "What's your theory? Comment below."]
ROTEIROS["pt"]["acontece"] = ["{t}", "Nos primeiros segundos, quase nada muda.", "Depois de alguns minutos, os primeiros sinais aparecem.",
    "Em poucas horas, o efeito já é impossível de ignorar.", "Em alguns dias, a vida como você conhece fica de cabeça para baixo.",
    "E a parte mais assustadora é que isso é ciência de verdade.", "Você sabia disso? Comenta aqui."]
ROTEIROS["en"]["acontece"] = ["{t}", "For the first few seconds, almost nothing changes.", "After a few minutes, the first signs appear.",
    "Within hours, the effect is impossible to ignore.", "In a few days, life as you know it is turned upside down.",
    "And the scariest part is that this is real science.", "Did you know that? Comment below."]
ROTEIROS["es"] = {
    "e_se": ["{t}", "En el primer segundo, parece el mejor regalo del mundo.",
             "Pero tu cuerpo, tu rutina y la gente a tu alrededor no están listos para esto.",
             "El primer día, lo normal se vuelve imposible. Y lo imposible se vuelve rutina.",
             "En la primera semana, alguien se da cuenta. Y quien se da cuenta nunca guarda el secreto.",
             "En el primer mes, descubres el precio que nadie te contó.",
             "Al final, la pregunta no es si vale la pena. Es cuánto estarías dispuesto a perder.",
             "¿Aceptarías? Comenta y suscríbete para el próximo Y si."],
    "vs": ["{a} contra {b}. La misma persona, el mismo día, vidas completamente distintas.",
           "A las siete de la mañana, {a} sigue peleando con el despertador.", "{b} ya resolvió tres problemas antes del desayuno.",
           "En la escuela, en el trabajo y con el dinero, la distancia solo crece.", "Pero hay algo que {b} nunca va a tener.",
           "Y es justo lo que a {a} le sobra.", "¿Cuál serías tú? Comenta {a} o {b}."],
    "niveis": ["{t}, del nivel 1 al nivel 10.", "Nivel 1: todos hemos pasado por aquí.", "Nivel 3: aquí la mayoría se rinde.",
               "Nivel 5: ahora empieza a ser peligroso.", "Nivel 7: muy pocas personas llegaron hasta aquí.",
               "Nivel 9: la ciencia todavía no lo puede explicar.", "Y el nivel 10... mejor ni saberlo.", "¿En qué nivel estás? Comenta el número."],
    "sobreviver": ["{t}", "Los primeros minutos lo deciden todo.", "Sin preparación, el cuerpo humano aguanta mucho menos de lo que crees.",
                   "La primera hora es pánico. La segunda, decisiones.", "El primer día necesitas agua, refugio y calma. En ese orden.",
                   "Quien sobrevive no es el más fuerte. Es quien no comete el error número uno.",
                   "Y casi todos cometen ese error.", "¿Cuánto durarías? Comenta abajo."],
    "dias": ["{t}.", "Día 1: sin comida, sin refugio, solo lo que tenía en los bolsillos.", "Día 7: el peor enemigo no es el lugar. Es la mente.",
             "Día 30: construí mi primer refugio de verdad.", "Día 60: encontré algo que no debía estar ahí.",
             "Día 99: todo lo que construí fue puesto a prueba.", "Y el día 100 lo cambió todo.", "Suscríbete para los próximos 100 días."],
    "dinheiro": ["{t}.", "Con {a}, apenas alcanzas lo básico.", "Un poco más arriba, todo se vuelve cómodo.",
                 "En el medio aparecen detalles que nadie imagina.", "Cerca de la cima, todo parece exagerado.",
                 "Y con {b}, lo que recibes cuesta creerlo.", "¿Cuál elegirías? Comenta abajo."],
    "porque": ["{t}", "Parece simple. Todos creen que podrían hacerlo.", "Pero hay un motivo que casi nadie conoce.",
               "Empezó hace muchos años, con una decisión que parecía pequeña.", "Desde entonces, todos los que lo intentaron descubrieron lo mismo.",
               "El motivo real es más extraño de lo que imaginas.", "¿Lo intentarías igual? Comenta abajo."],
    "misterio": ["{t}.", "Todo empezó una noche normal, con un detalle que nadie notó.", "A la mañana siguiente, nada estaba en su lugar.",
                 "Las primeras explicaciones tenían sentido. Hasta que apareció la segunda pista.",
                 "Los testigos contaron la misma historia sin haber hablado entre ellos.", "Hasta hoy, nadie pudo probar lo que pasó.",
                 "Pero hay una teoría que lo explica todo.", "¿Cuál es tu teoría? Comenta abajo."],
    "acontece": ["{t}", "En los primeros segundos, casi nada cambia.", "A los pocos minutos aparecen las primeras señales.",
                 "En unas horas, el efecto ya es imposible de ignorar.", "En pocos días, la vida que conoces queda patas arriba.",
                 "Y lo más aterrador es que esto es ciencia real.", "¿Lo sabías? Comenta abajo."],
}


def roteiro_video(fmt, titulo, recheio, idioma):
    linhas = ROTEIROS.get(idioma, ROTEIROS["pt"]).get(fmt) or ROTEIROS["pt"]["e_se"]
    a, b = (recheio if isinstance(recheio, tuple) else ("", ""))
    if fmt == "dinheiro":
        a, b = {"pt": ("R$1", "R$1 milhão"), "en": ("$1", "$1 million"), "es": ("$1", "$1 millón")}[idioma]
    return " ".join(l.format(t=titulo, a=a, b=b) for l in linhas)


def _nicho(n):
    n = (n or "e se").strip().lower()
    n = SINONIMOS.get(n, n)
    return n if n in IDEIAS else "e se"


def handle(nome):
    s = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    s = re.sub(r"[^A-Za-z0-9]", "", s.title())
    return "@" + (s or "Canal")


def _titulo(fmt, recheio, idioma):
    m = FORMATOS[fmt][idioma]
    if fmt == "vs":
        a, b = recheio
        cap = lambda t: " ".join(w if w in ("QI", "IQ", "CI") or not w.isalpha() else w.capitalize() for w in t.split())
        return m.format(a=cap(a), b=cap(b))
    return m.format(x=recheio).replace("  ", " ").strip()


def videos(nicho, idioma="pt", n=10):
    out = []
    for i, (fmt, rech, capa_txt, cen1, cen2, pose) in enumerate(IDEIAS[nicho][:n]):
        r = rech[idioma]
        if fmt == "vs":
            capa = {"tipo": "dividida", "esquerda": r[0], "direita": r[1], "cen_e": cen1, "cen_d": cen2}
        elif isinstance(capa_txt, tuple):
            capa = {"tipo": "dividida", "esquerda": _tr(capa_txt[0], idioma), "direita": _tr(capa_txt[1], idioma), "cen_e": cen1, "cen_d": cen2 or cen1}
        else:
            capa = {"tipo": "unica", "texto": _tr(capa_txt, idioma), "cenario": cen1, "pose": pose or "em_pe",
                    "expressao": {"correndo": "confiante", "comemorando": "feliz"}.get(pose, pose if pose in
                                  ("surpreso", "pensando", "triste", "bravo") else "confiante")}
        titulo = _titulo(fmt, r, idioma)
        v = {"n": i + 1, "formato": fmt, "titulo": titulo, "capa": capa, "shorts": i < 4, "gancho": _gancho(titulo, idioma)}
        from . import narracao  # roteiro + prompt de narração prontos para cada vídeo
        v["roteiro"] = roteiro_video(fmt, titulo, r, idioma)
        v["prompt_narracao"] = narracao.prompt_narracao(v["roteiro"], idioma)["completo"]
        out.append(v)
    return out


def _gancho(titulo, idioma):
    t = titulo.rstrip("?")
    return {"pt": f"{t}? Nos primeiros 10 segundos já dá tudo errado.",
            "en": f"{t}? Ten seconds in, everything goes wrong.",
            "es": f"¿{t.lstrip('¿')}? A los 10 segundos todo sale mal."}[idioma]


def criar(nicho="e se", idioma="pt", semente=None, usar_ia=True):
    nicho = _nicho(nicho)
    rnd = random.Random(semente)
    nomes = list(NOMES[nicho][idioma])
    rnd.shuffle(nomes)
    nome = nomes[0]
    slogan = SLOGANS[nicho][idioma]
    tags = PALAVRAS[idioma]
    canal = {"nicho": nicho, "idioma": idioma, "nome": nome, "outros_nomes": nomes[1:], "handle": handle(nome),
             "slogan": slogan, "descricao": DESC[idioma].format(nome=nome, sobre=SOBRE[nicho][idioma], slogan=slogan, tags=" ".join("#" + t.replace(" ", "") for t in tags[:5])),
             "palavras_chave": tags + NICHO_TAGS.get(nicho, {}).get(idioma, []),
             "playlists": PLAYLISTS_NICHO.get(nicho, {}).get(idioma) or PLAYLISTS[idioma], "visual": VISUAL[nicho], "moletom": CORES[nicho][0], "cor": CORES[nicho][1],
             "horarios": ["12:00", "15:00", "19:00"], "videos": videos(nicho, idioma)}
    if usar_ia and os.environ.get("UMBRA_API_KEY"):
        try:
            from . import ia
            extra = ia.chat(
                f"Canal de YouTube animado, nicho '{nicho}', idioma {idioma}, estilo dos canais 'What If' americanos. "
                f"Dê 10 NOVAS ideias de vídeo em JSON: lista de objetos com 'titulo' (até 60 letras, curiosidade forte) "
                f"e 'capa' (2 a 3 palavras ou um número, MAIÚSCULAS). Só o JSON.", temperatura=0.9)
            novas = json.loads(re.search(r"\[[\s\S]*\]", extra).group(0))
            cen = ["cidade", "espaco", "ilha", "noite", "floresta", "deserto", "escritorio", "estadio", "neve", "casa"]
            canal["videos_ia"] = [{"n": 11 + k, "titulo": v["titulo"], "capa": {"tipo": "unica", "texto": v["capa"][:14],
                                   "cenario": cen[k % len(cen)], "pose": "apontando", "expressao": "confiante"}}
                                  for k, v in enumerate(novas[:10])]
        except Exception as e:  # sem IA o canal continua completo
            canal["aviso_ia"] = str(e)[:120]
    return canal


# modelo animado de cada formato (e por nicho): a capa sai do mesmo modelo que o vídeo vai usar
MODELO_FORMATO = {"e_se": "12", "vs": "09", "niveis": "13", "sobreviver": "01", "dias": "01", "dinheiro": "14",
                  "porque": "18", "misterio": "10", "acontece": "17"}
MODELO_NICHO = {"misterio": {"e_se": "05", "porque": "10", "sobreviver": "05", "niveis": "11", "acontece": "06"},
                "historia": {"e_se": "20", "sobreviver": "04", "niveis": "08", "porque": "08", "acontece": "08", "dias": "20"},
                "ciencia": {"e_se": "17", "sobreviver": "17", "porque": "18", "niveis": "13"},
                "dinheiro": {"e_se": "14", "porque": "18", "sobreviver": "14", "niveis": "13", "dias": "14"}}


# formatos em que o modelo animado mostra o próprio assunto
MODELO_COMBINA = {"vs": ("09", "19"), "dinheiro": ("14",), "niveis": ("13", "11", "08"), "acontece": ("17",),
                  "misterio": ("10", "05", "16", "11"), "porque": ("18",)}
ROTACAO = {"e_se": ["12", "18", "05", "17"], "sobreviver": ["01", "16"], "acontece": ["17", "18"]}


def modelo_do_video(nicho, fmt, n=0):
    fixo = MODELO_NICHO.get(nicho, {}).get(fmt)
    if fixo:
        return fixo
    rot = ROTACAO.get(fmt)
    return rot[n % len(rot)] if rot else MODELO_FORMATO.get(fmt, "12")


# cenários parecidos para trocar quando o tema pede um cenário já usado no canal
PARECIDOS = {"cidade": ["escritorio", "estadio", "casa", "noite", "cidade_zumbi"], "praia": ["ilha", "deserto"],
             "ilha": ["praia", "floresta"], "deserto": ["praia", "estadio"], "floresta": ["neve", "ilha"],
             "neve": ["floresta", "espaco"], "noite": ["cidade_zumbi", "casa", "espaco"], "casa": ["escritorio", "noite"],
             "escritorio": ["casa", "cidade"], "espaco": ["noite", "neve"], "estadio": ["cidade", "praia"],
             "cidade_zumbi": ["noite", "deserto"]}
TODOS_CENARIOS = ["cidade", "praia", "floresta", "espaco", "casa", "deserto", "neve", "estadio", "escritorio",
                  "ilha", "noite", "cidade_zumbi"]


def variar_cenario(desejado, usados):
    """Nunca repete cenário em capas seguidas do canal (o feed fica variado, como nos canais grandes)."""
    for c in [desejado] + PARECIDOS.get(desejado, []) + TODOS_CENARIOS:
        if c and usados.get(c, 0) == min(usados.get(x, 0) for x in TODOS_CENARIOS):
            usados[c] = usados.get(c, 0) + 1
            return c
    usados[desejado] = usados.get(desejado, 0) + 1
    return desejado


def _texto_capa(c):
    return c.get("texto") or f"{c['esquerda']} VS {c['direita']}"


def gerar_imagens(canal, pasta):
    from . import estilo_ese as E
    os.makedirs(pasta, exist_ok=True)
    E.avatar(os.path.join(pasta, "avatar.png"), canal["moletom"], canal["cor"])
    vis = canal.get("visual", VISUAL["e se"])
    E.banner(os.path.join(pasta, "banner.png"), canal["nome"], canal["slogan"], canal["moletom"], vis["cen"],
             estilo=vis["banner"], cenario2=vis["cen2"], cor_texto=vis["texto"])
    usados = {}
    cen_usados = {}
    for v in canal["videos"] + canal.get("videos_ia", []):
        c = v["capa"]
        arq = os.path.join(pasta, f"capa-{v['n']:02d}.png")
        v["modelo"] = modelo_do_video(canal["nicho"], v.get("formato", "e_se"), v["n"])
        if v.get("roteiro"):
            try:  # capa profissional tirada do próprio modelo animado do vídeo (3 opções)
                from . import thumb
                vez = usados.get(v["modelo"], 0)
                usados[v["modelo"]] = vez + 1
                base = os.path.join(pasta, f"capa-{v['n']:02d}")
                # opção 1: capa desenhada pelo motor para ESTE tema (cenário, objeto e reação do personagem)
                from . import estilo_ese
                n = v["n"]
                if c["tipo"] == "dividida":
                    div = (c["esquerda"], c["direita"], variar_cenario(c["cen_e"], cen_usados),
                           variar_cenario(c["cen_d"], cen_usados))
                    cen = None
                else:
                    div = None
                    cen = variar_cenario(c.get("cenario") or estilo_ese.ler_tema(v["titulo"], canal["nicho"])["cenario"],
                                         cen_usados)
                hora = "noite" if vis.get("escuro") else ("dia", "tarde", "dia", "noite")[n % 4]
                um = thumb.capa_desenhada(v["titulo"], _texto_capa(c), base + "-1.jpg", canal["nicho"], cen,
                                          1 if n % 2 else -1, div, hora=hora, perto=n % 3 == 0, semente=n)
                # opções 2 e 3: tiradas do vídeo (modelo animado que combina, ou as cenas do motor)
                if v["modelo"] in MODELO_COMBINA.get(v.get("formato"), ()) and vez < 2:
                    resto = thumb.gerar(v["modelo"], v["roteiro"], _texto_capa(c), base + "-m", vertical_tambem=False,
                                        aviso=lambda *x: None, pular=vez * 2)
                else:
                    from . import cerebro, render
                    cenas = cerebro.planejar(v["roteiro"])
                    render.aplicar_estilo(cenas, "cartoon", c.get("cenario") or c.get("cen_d") or "cidade", ["heroi", "amigo"])
                    if vis.get("escuro"):
                        for cn in cenas:
                            cn["noite"] = True
                    resto = thumb.gerar_de_cenas(cenas, _texto_capa(c), base + "-m", aviso=lambda *x: None)
                opcoes = [um] + resto[:2]
                Image_ = __import__("PIL.Image", fromlist=["Image"])
                Image_.open(opcoes[0]).save(arq)
                v["arquivo"], v["opcoes_capa"] = os.path.basename(arq), [os.path.basename(o) for o in opcoes]
                continue
            except Exception as e:
                print("capa pelo modelo falhou:", e)
        if c["tipo"] == "dividida":
            E.capa_dividida(arq, c["esquerda"], c["direita"], c["cen_e"], c["cen_d"], canal["moletom"],
                            cor_texto=vis["texto"], escuro=vis["escuro"])
        else:
            E.capa(arq, c["texto"], c["cenario"], canal["moletom"], c["expressao"], c["pose"],
                   cor_texto=vis["texto"], escuro=vis["escuro"])
        v["arquivo"] = os.path.basename(arq)
    with open(os.path.join(pasta, "canal.json"), "w", encoding="utf-8") as f:
        json.dump(canal, f, ensure_ascii=False, indent=2)
    return pasta


def pagina(canal, pasta, saida_png, largura=1440):
    """Prévia realista da página do canal (tema escuro do YouTube), em PNG."""
    import base64
    import html as H

    def img(n):
        with open(os.path.join(pasta, n), "rb") as f:
            return "data:image/png;base64," + base64.b64encode(f.read()).decode()

    from PIL import Image
    import io
    ban = Image.open(os.path.join(pasta, "banner.png")).crop((0, 508, 2560, 932)).resize((1280, 212))
    b = io.BytesIO()
    ban.save(b, "PNG")
    ban64 = "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()
    views = ["2,1 mi", "870 mil", "1,4 mi", "530 mil", "3,2 mi", "96 mil", "410 mil", "1,1 mi", "250 mil", "680 mil"]
    quando = ["há 2 dias", "há 4 dias", "há 1 semana", "há 1 semana", "há 2 semanas", "há 2 semanas", "há 3 semanas",
              "há 1 mês", "há 1 mês", "há 1 mês"]
    cards = "".join(
        f'<div class="v"><div class="th"><img src="{img(v["arquivo"])}"><span>{["12:41","9:58","15:20","11:03","18:47","8:12","14:35","10:50","13:09","16:22"][i]}</span></div>'
        f'<div class="t">{H.escape(v["titulo"])}</div><div class="m">{views[i]} visualizações • {quando[i]}</div></div>'
        for i, v in enumerate(canal["videos"][:8]))
    pl = "".join(f"<b>{H.escape(p)}</b>" for p in canal["playlists"])
    desc = H.escape(canal["descricao"].split("\n")[0])
    doc = f"""<!doctype html><meta charset=utf-8><style>
*{{box-sizing:border-box;margin:0}}body{{background:#0f0f0f;color:#f1f1f1;font-family:Inter,Roboto,Arial,sans-serif;width:{largura}px}}
.top{{height:56px;display:flex;align-items:center;padding:0 24px;gap:16px;border-bottom:1px solid #222}}
.logo{{font-weight:800;font-size:20px;letter-spacing:-.5px}}.logo i{{display:inline-block;width:28px;height:20px;background:#f00;border-radius:6px;margin-right:6px;vertical-align:-3px}}
.busca{{margin:0 auto;width:560px;height:40px;border:1px solid #303030;border-radius:20px;background:#121212;padding:0 18px;line-height:38px;color:#888}}
.w{{width:1284px;margin:0 auto;padding-top:16px}}.ban{{width:100%;border-radius:16px;display:block}}
.hd{{display:flex;gap:24px;align-items:center;margin:24px 0 8px}}.av{{width:160px;height:160px;border-radius:50%}}
h1{{font-size:36px;font-weight:800;letter-spacing:-.5px}}.sub{{color:#aaa;margin:8px 0;font-size:14px}}.sub b{{color:#f1f1f1;font-weight:600}}
.ds{{color:#aaa;font-size:14px;max-width:760px;line-height:1.45}}.bt{{margin-top:14px;display:inline-block;background:#f1f1f1;color:#0f0f0f;font-weight:600;padding:10px 18px;border-radius:20px;font-size:14px}}
.tabs{{display:flex;gap:28px;border-bottom:1px solid #303030;margin-top:18px;font-weight:600;color:#aaa;font-size:15px}}.tabs span{{padding:12px 0}}.tabs .on{{color:#fff;border-bottom:2px solid #fff}}
.pl{{display:flex;gap:10px;margin:18px 0}}.pl b{{background:#272727;border-radius:8px;padding:7px 12px;font-size:14px;font-weight:600}}.pl b:first-child{{background:#f1f1f1;color:#0f0f0f}}
.g{{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 16px;padding-bottom:40px}}.th{{position:relative}}.th img{{width:100%;border-radius:12px;display:block;aspect-ratio:16/9}}
.th span{{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.8);font-size:12px;font-weight:600;padding:2px 5px;border-radius:4px}}
.t{{font-weight:600;font-size:15px;margin-top:10px;line-height:1.35}}.m{{color:#aaa;font-size:13px;margin-top:4px}}
</style><div class=top><div class=logo><i></i>YouTube</div><div class=busca>Pesquisar</div></div>
<div class=w><img class=ban src="{ban64}"><div class=hd><img class=av src="{img('avatar.png')}"><div>
<h1>{H.escape(canal['nome'])}</h1><div class=sub><b>{H.escape(canal['handle'])}</b> • 1,24 mi de inscritos • {len(canal['videos'])} vídeos</div>
<div class=ds>{desc}</div><span class=bt>Inscrever-se</span></div></div>
<div class=tabs><span>Início</span><span class=on>Vídeos</span><span>Shorts</span><span>Playlists</span><span>Comunidade</span></div>
<div class=pl>{pl}</div><div class=g>{cards}</div></div>"""
    html_arq = os.path.join(pasta, "_pagina.html")
    with open(html_arq, "w", encoding="utf-8") as f:
        f.write(doc)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        nav = p.chromium.launch()
        pg = nav.new_page(viewport={"width": largura, "height": 900}, device_scale_factor=1)
        pg.goto("file://" + os.path.abspath(html_arq))
        pg.screenshot(path=saida_png, full_page=True)
        nav.close()
    os.remove(html_arq)
    return saida_png


def cacar_gringa(assunto, n=20):
    """Ideias que estão explodindo nos EUA (vídeos com muito mais views que o tamanho do canal)."""
    from .ideias import cacar
    return cacar(assunto, idioma="en", regiao="US", n=n)


def main(argv=None):
    ap = argparse.ArgumentParser(prog="umbra_motor.canal")
    ap.add_argument("nicho", nargs="?", default="e se", help="e se | dinheiro | sobrevivencia | misterio | historia | ciencia (ou em inglês)")
    ap.add_argument("--idioma", default="pt", choices=["pt", "en", "es"])
    ap.add_argument("-o", "--saida", default="saida/canal")
    ap.add_argument("--capas", action="store_true", help="gera avatar, banner, capas e a prévia da página")
    ap.add_argument("--gringa", metavar="ASSUNTO", help="caça ideias virais nos EUA (precisa de YT_API_KEY)")
    ap.add_argument("--semente", type=int)
    a = ap.parse_args(argv)
    if a.gringa:
        for v in cacar_gringa(a.gringa):
            print(f"{v['outlier']:>6}x  {v['views']:>11,}  {v['titulo']}  ({v['canal']})  {v['url']}")
        return
    c = criar(a.nicho, a.idioma, a.semente)
    if a.capas:
        gerar_imagens(c, a.saida)
        print("Página:", pagina(c, a.saida, os.path.join(a.saida, "pagina-canal.png")))
    print(json.dumps({k: c[k] for k in ("nome", "handle", "slogan", "playlists")}, ensure_ascii=False, indent=2))
    for v in c["videos"]:
        print(f"{v['n']:2}. {v['titulo']}")


if __name__ == "__main__":
    main()
