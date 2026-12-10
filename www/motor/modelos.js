/**
 * UMBRA · Modelos de personagem
 *
 * Um modelo é um "canal pronto": personagem principal + parceiro, o mundo onde a história acontece
 * (cenários), o estilo visual, a legenda, a trilha e o jeito de escrever o roteiro.
 * A pessoa escolhe o modelo, digita o tema na hora e o vídeo sai com aquele personagem do começo ao fim.
 */
(function (U) {
  'use strict';
  const M = (id, nome, nicho, desc, p, c, cenarios, preset, cor, exemplos, tom, abertura) =>
    ({ id, nome, nicho, desc, personagem: p, parceiro: c, cenarios, preset, cor, exemplos, tom, abertura });

  const MODELOS = [
    M('niveis', 'Vida em níveis', 'Em alta', 'O formato “Sua vida em cada nível de salário”: 7 níveis, os 5 elementos em cada um, o Dia 20 e a virada no topo. Roteiro com o método de crônica viral.',
      'arq_clt', 'arq_colega', ['casa', 'cidade', 'escritorio'], 'grana', [1, 0.8, 0.2],
      ['Sua vida em cada nível de salário no Brasil', 'Níveis de riqueza', 'A vida dos 20 aos 60 anos', 'Níveis de fama'],
      'crônica social e financeira em segunda pessoa, irônica e melancólica', null),
    M('cronica', 'Crônica em 60s', 'Em alta', 'Shorts de crônica: dois arquétipos, ironia, plot twist e final que emenda no começo para o replay.',
      'arq_chinelo', 'arq_duble', ['cidade', 'escritorio', 'casa'], 'grana', [0.95, 0.42, 0.3],
      ['O vizinho do carro novo', 'O cliente de chinelo na concessionária', 'O ex-colega que reapareceu rico'],
      'ironia fina, frases ultracurtas, plot twist e loop infinito', null),
    M('ese_moletom', 'E se? Moletom', 'Em alta', 'O formato mais copiado dos canais “E se”: cabeça branca, moletom e hipóteses que viralizam.',
      'ese_azul', 'ese_vermelho', ['cidade', 'casa', 'espaco'], 'ese', [0.22, 0.45, 0.9],
      ['E se a gravidade sumisse por 5 segundos?', 'E se você fosse invisível por um dia?', 'E se todos os humanos sumissem?'],
      'curioso, simples e direto, consequências em sequência (primeiro, depois, no fim)', t => /^e se/i.test(t) ? t : 'E se ' + t.replace(/^\w/, c => c.toLowerCase())),
    M('relatos', 'Relatos sombrios', 'Dark', 'Um narrador de capuz vive relatos e casos sombrios. O estilo mais forte para canal dark.',
      'hacker', 'amigo', ['noite', 'tempestade', 'castelo'], 'terror', [1, 0.15, 0.2],
      ['O relato do vigia noturno', 'A última mensagem que ela recebeu', 'O hotel que apagou o quarto 13'],
      'sussurrado e tenso, primeira pessoa, detalhes sensoriais, final em aberto, sem violência explícita', null),
    M('crimes', 'Crimes reais', 'True crime', 'O detetive e o parceiro reconstroem casos reais famosos, pista por pista.',
      'detetive', 'lucas', ['noite', 'cidade', 'escritorio'], 'dark', [0.3, 0.75, 1],
      ['O roubo do século no Banco Central', 'O caso que a polícia nunca resolveu', 'O golpista que enganou o mundo'],
      'jornalístico e tenso, fatos verdadeiros e datas, respeitoso com vítimas', null),
    M('psicologia', 'Psicologia dark', 'Psicologia', 'Truques da mente, manipulação e comportamento humano explicados com o personagem de moletom.',
      'ese_cinza', 'detetive', ['noite', 'cidade', 'tempestade'], 'dark', [0.55, 0.55, 0.65],
      ['Sinais de que alguém está te manipulando', 'Por que você procrastina', 'O efeito que faz você gastar mais'],
      'calmo e profundo, falando com "você", exemplos do dia a dia', null),
    M('palitos', 'História em palitos', 'História', 'Bonequinhos palito contam a história do mundo de um jeito simples e engraçado.',
      'palito', 'palito_azul', ['deserto', 'castelo', 'cidade'], 'doc', [0.85, 0.22, 0.25],
      ['A história do Egito em 1 minuto', 'Como surgiu o dinheiro', 'A guerra mais curta da história'],
      'leve e engraçado, mas com fatos verdadeiros e datas', null),
    M('vida_real', 'Histórias da vida real', 'Drama', 'Ana e Lucas vivem histórias reais emocionantes, com reviravolta no final.',
      'ana', 'lucas', ['casa', 'cidade', 'escritorio'], 'ese', [0.95, 0.42, 0.62],
      ['Ela devolveu a carteira e mudou de vida', 'O pai que trabalhou 20 anos escondido', 'O vizinho que ninguém conhecia'],
      'emocionante, narrativa em terceira pessoa, reviravolta e lição no final', null),
    M('vovo', 'Sabedoria do vovô', 'Lições', 'O vovô ensina lições de vida e de dinheiro para o neto, como uma conversa.',
      'vovo', 'davi', ['casa', 'praia', 'floresta'], 'doc', [0.96, 0.78, 0.66],
      ['O conselho de dinheiro que eu ignorei', 'Por que os antigos viviam mais felizes', '3 lições que levei 70 anos para aprender'],
      'acolhedor e sábio, diálogo entre avô e neto, lição prática', null),
    M('gamer', 'Mundo pixel', 'Games', 'Personagens 8 bits contam histórias de games, recordes e segredos de jogos.',
      'pixel', 'pixel_rosa', ['floresta', 'montanha', 'cidade'], 'rapido', [0.2, 0.62, 0.36],
      ['O segredo escondido no Mario', 'O jogo mais difícil já criado', 'Como Minecraft virou o mais vendido'],
      'animado, nostálgico, curiosidades numeradas', null),
    M('fofos', 'Curiosidades fofas', 'Família', 'Gelo e Bubu explicam curiosidades para toda a família. Conteúdo leve e seguro.',
      'blob', 'blob_roxo', ['praia', 'escola', 'cidade'], 'rapido', [0.35, 0.85, 0.55],
      ['Por que os gatos ronronam?', 'Como as abelhas fazem mel?', 'De onde vem o arco-íris?'],
      'fofo, alegre, frases bem simples, para todas as idades', null),
    M('ia', 'IA e futuro', 'Tecnologia', 'O robô Nexus mostra como a inteligência artificial e a tecnologia vão mudar o mundo.',
      'robo_ia', 'lucas', ['laboratorio', 'cidade', 'espaco'], 'dark', [1, 0.55, 0.15],
      ['Profissões que a IA vai mudar', 'O robô que aprendeu a mentir', 'Como será o mundo em 2050'],
      'futurista e claro, com exemplos reais e uma reflexão no final', null),
    M('ovni', 'Aliens e OVNIs', 'Mistério', 'Zork, o alien, comenta os casos de OVNI mais famosos do mundo, incluindo os do Brasil.',
      'alien', 'davi', ['espaco', 'deserto', 'noite'], 'dark', [0.55, 0.85, 0.5],
      ['O caso Varginha', 'A área 51 explicada', 'O sinal Wow! do espaço'],
      'misterioso e curioso, separando fatos de boatos', null),
    M('robos', 'Como funciona?', 'Educação', 'O robô RX-1 desmonta e explica como as coisas funcionam por dentro.',
      'robo', 'anime', ['laboratorio', 'escola', 'cidade'], 'rapido', [0.2, 0.9, 1],
      ['Como funciona um avião?', 'Como a internet chega na sua casa?', 'Como funciona o Pix?'],
      'didático e rápido, passo a passo numerado', null),
    M('ese', 'E se?', 'Hipóteses', 'O herói de bandana vive o “e se” na pele. Perfeito para hipóteses malucas que prendem até o fim.',
      'heroi', 'amigo', ['cidade', 'casa', 'praia'], 'ese', [0.3, 0.6, 1],
      ['E se você acordasse com 1 milhão na conta?', 'E se a internet acabasse amanhã?', 'E se você vivesse 1000 anos?'],
      'curioso e envolvente, falando com o espectador ("você")', t => /^e se/i.test(t) ? t : 'E se ' + t.replace(/^\w/, c => c.toLowerCase())),
    M('detetive', 'Casos sem explicação', 'Mistério', 'O detetive investiga casos reais e estranhos, cena por cena, numa cidade escura.',
      'detetive', 'vilao', ['noite', 'cidade', 'casa'], 'dark', [0.55, 0.42, 1],
      ['O avião que sumiu sem deixar rastro', 'A casa onde ninguém consegue morar', 'O homem que voltou depois de 20 anos'],
      'sério e misterioso, frases curtas, suspense crescente', null),
    M('hacker', 'Golpes e hackers', 'Tecnologia', 'Um hacker de capuz explica os maiores golpes e ataques digitais da história.',
      'hacker', 'empresaria', ['escritorio', 'laboratorio', 'noite'], 'dark', [0.2, 0.9, 0.7],
      ['O golpe que roubou 1 bilhão de um banco', 'Como um adolescente invadiu a NASA', 'O vírus que parou o mundo'],
      'tenso e didático, explicando como aconteceu sem ensinar a fazer', null),
    M('milionario', 'Histórias de bilionários', 'Dinheiro', 'O milionário de cartola conta como pessoas reais ficaram ricas (e algumas perderam tudo).',
      'milionario', 'amigo', ['cidade', 'escritorio', 'praia'], 'grana', [1, 0.8, 0.2],
      ['Como ele saiu do zero e ficou bilionário', 'O homem mais rico que já existiu', 'Ganhou na loteria e perdeu tudo'],
      'inspirador e direto, com números concretos e viradas', null),
    M('sobrevivencia', 'Sobrevivendo 100 dias', 'Sobrevivência', 'A aventureira enfrenta 100 dias num lugar extremo. Série com contador de dias e barras de vida.',
      'aventureira', 'amigo', ['floresta', 'montanha', 'ilha', 'deserto'], 'serie', [1, 0.6, 0.2],
      ['100 dias sozinho numa ilha deserta', 'Sobrevivendo 100 dias no deserto', '100 dias numa floresta congelada'],
      'narrativa em primeira pessoa, dia a dia, com desafios e decisões', t => /dia/i.test(t) ? t : '100 dias: ' + t),
    M('terror', 'Lendas de terror', 'Terror', 'O herói encara lendas e casos assustadores. Clima de tempestade, castelo e sombra.',
      'heroi', 'demonio', ['tempestade', 'castelo', 'noite'], 'terror', [0.95, 0.15, 0.2],
      ['A lenda da loira do banheiro', 'O castelo onde ninguém dorme', 'A ligação que ninguém deveria atender'],
      'sombrio, tenso, com pausas e reviravolta no final, sem violência explícita', null),
    M('reis', 'Reis e impérios', 'História', 'O rei e o sábio contam a história de impérios, batalhas e reis que mudaram o mundo.',
      'rei', 'sabio', ['castelo', 'deserto', 'cidade'], 'doc', [0.95, 0.75, 0.35],
      ['A queda do Império Romano', 'O rei mais cruel da história', 'Como Napoleão perdeu tudo'],
      'documental, épico, com datas e fatos verdadeiros', null),
    M('espaco', 'Mistérios do espaço', 'Ciência', 'A astronauta leva o espectador por planetas, buracos negros e mistérios do universo.',
      'astronauta', 'cientista', ['espaco', 'laboratorio'], 'neon', [0.35, 0.85, 1],
      ['O que tem dentro de um buraco negro?', 'E se a Lua sumisse?', 'O som mais assustador do espaço'],
      'maravilhado e claro, comparações do dia a dia para números gigantes', null),
    M('ciencia', 'Ciência em 1 minuto', 'Ciência', 'A cientista explica uma pergunta do dia a dia com experimentos no laboratório.',
      'cientista', 'anime', ['laboratorio', 'escola', 'casa'], 'rapido', [0.2, 0.75, 0.85],
      ['Por que o céu é azul?', 'O que acontece se você não dormir?', 'Por que o gelo boia?'],
      'rápido, simples, uma ideia por frase, termina com um fato surpreendente', null),
    M('curiosidades', 'Você sabia?', 'Curiosidades', 'O Kai traz curiosidades rápidas e malucas, perfeitas para Shorts.',
      'anime', 'amigo', ['cidade', 'praia', 'escola', 'estadio'], 'rapido', [1, 0.8, 0.15],
      ['3 coisas que você não sabia sobre aviões', 'Curiosidades sobre o corpo humano', 'Fatos bizarros sobre animais'],
      'animado, ritmo rápido, numerando as curiosidades', null),
    M('streamer', 'Internet e games', 'Internet', 'A streamer conta histórias da internet, de games e de influenciadores.',
      'streamer', 'anime', ['noite', 'cidade', 'casa'], 'dark', [0.95, 0.42, 0.62],
      ['O jogo que viciou o mundo inteiro', 'O youtuber que sumiu da internet', 'A história do primeiro meme'],
      'jovem e descontraído, com gírias leves e humor', null),
    M('ninja', 'Mentalidade ninja', 'Motivação', 'O ninja ensina lições de disciplina e mentalidade com histórias curtas e marcantes.',
      'ninja', 'sabio', ['montanha', 'floresta', 'castelo'], 'dark', [0.88, 0.14, 0.18],
      ['A regra dos 5 segundos', 'Por que os disciplinados vencem', 'O hábito que mudou a vida dele'],
      'calmo e firme, frases de impacto, lição clara no final', null),
    M('negocios', 'Negócios que deram certo', 'Empreender', 'A empresária mostra como pequenas ideias viraram empresas gigantes.',
      'empresaria', 'heroi', ['escritorio', 'cidade'], 'grana', [0.12, 0.68, 0.68],
      ['Como o iFood começou', 'A ideia simples que virou bilhões', 'O erro que quase quebrou a Apple'],
      'empolgante e prático, com a lição de negócio no final', null),
    M('oceano', 'Segredos do oceano', 'Natureza', 'O explorador mergulha no fundo do mar atrás de criaturas e tesouros perdidos.',
      'sabio', 'aventureira', ['fundo_mar', 'praia', 'ilha'], 'doc', [0.2, 0.6, 1],
      ['O que existe no ponto mais fundo do mar', 'O tesouro do navio que afundou', 'O animal mais estranho do oceano'],
      'curioso e cinematográfico, descrevendo o que se vê', null),
    M('versus', 'Quem venceria?', 'Batalhas', 'Herói contra vilão: comparações e batalhas hipotéticas com placar na tela.',
      'heroi', 'vilao', ['estadio', 'cidade', 'deserto'], 'rapido', [1, 0.45, 0.15],
      ['100 homens contra 1 gorila', 'Leão contra tigre: quem vence?', 'Romanos contra vikings'],
      'empolgante como narrador de luta, comparando ponto a ponto e dando o veredito', t => /contra|vs|venceria/i.test(t) ? t : t + ': quem venceria?'),
    M('escola', 'Aula animada', 'Educação', 'O professor e o aluno explicam qualquer matéria de um jeito fácil, como uma aula de 1 minuto.',
      'sabio', 'anime', ['escola', 'laboratorio', 'casa'], 'ese', [0.4, 0.85, 0.5],
      ['Como funciona a inflação', 'Revolução Francesa em 1 minuto', 'Fotossíntese explicada fácil'],
      'didático e simpático, como um professor bom explicando para um aluno', null),
    M('biblia', 'Histórias bíblicas', 'Fé', '20 histórias da Bíblia contadas com palavras próprias e a referência no final: Davi e Golias, Moisés, Noé, Jonas, Daniel, o filho pródigo… Escolha uma ou deixe a do dia.',
      'jesus', 'pedro', ['cidade_antiga', 'deserto', 'arca'], 'biblia', [0.98, 0.78, 0.35],
      ['Davi e Golias', 'Moisés e o Mar Vermelho', 'Noé e a arca', 'Jonas e o grande peixe', 'Daniel na cova dos leões', 'O filho pródigo'],
      'reverente, emocionante e fiel ao texto bíblico, com a referência no final', null),
    M('palavra', 'Palavra do dia', 'Fé', 'Short diário: uma palavra da Bíblia (Fé, Paz, Coragem…), o versículo com a referência, uma reflexão curta e o final “Se você ama Jesus, curte e comenta amém”. 30 palavras prontas, uma por dia.',
      'sabio_b', 'maria', ['cidade_antiga', 'floresta', 'praia'], 'biblia', [0.95, 0.85, 0.55],
      ['Fé', 'Paz', 'Coragem', 'Esperança', 'Perdão', 'Força'],
      'devocional, acolhedor e curto, com o versículo e a referência', null),
    M('backrooms', 'Backrooms 3D', 'Terror', 'O nível 0 dos Backrooms em 3D: corredores amarelos sem fim, carpete úmido e lâmpadas que piscam. Terror liminar com regras e final em loop.',
      'heroi', 'sombra', ['backrooms'], 'backrooms', [0.86, 0.78, 0.36],
      ['Eu caí nos Backrooms', 'As 5 regras para sobreviver nos Backrooms', 'O que existe no nível 0', 'A porta que não deveria estar ali'],
      'tenso, em segunda pessoa, com pausas, regras de sobrevivência e final em loop', null),
  ];
  MODELOS.find(m => m.id === 'niveis').roteirista = true; MODELOS.find(m => m.id === 'backrooms').d3 = true; MODELOS.find(m => m.id === 'biblia').fonte = 'biblia'; MODELOS.find(m => m.id === 'palavra').fonte = 'palavra'; MODELOS.find(m => m.id === 'cronica').roteirista = true;
  const PORID = Object.fromEntries(MODELOS.map(m => [m.id, m]));

  /** Opções do motor para gerar o vídeo com este modelo. */
  function opcoes(id) {
    const m = PORID[id]; if (!m) return {};
    const pre = (U.extras && U.extras.PRESETS[m.preset]) || {};
    return { preset: m.preset, estilo: 'cartoon', tema: pre.tema, legenda: pre.legenda === 'minimal' ? 'contorno' : pre.legenda, vinheta: pre.vinheta, grao: pre.grao, serie: pre.serie,
      particulas: pre.particulas !== false, elenco: [m.personagem, m.parceiro], cenario: m.cenarios };
  }
  /** Título/gancho a partir do tema digitado. */
  function titulo(id, tema) { const m = PORID[id]; tema = String(tema || '').trim(); return m && m.abertura ? m.abertura(tema) : tema; }
  /** Pedido de roteiro para a IA, já no tom do modelo. */
  function prompt(id, tema, duracao, idioma = 'português do Brasil') {
    const m = PORID[id];
    return `Você é roteirista de um canal de animação no YouTube chamado "${m.nome}" (nicho: ${m.nicho}).
O protagonista é ${U.personagem.ELENCO[m.personagem].nome || m.personagem} e aparece em todas as cenas.
Tom: ${m.tom}.
Escreva um roteiro de ${duracao}, em ${idioma}, sobre: ${titulo(id, tema)}.
Regras: gancho fortíssimo na primeira frase; frases curtas (máximo 18 palavras); fatos verdadeiros quando o tema for real; final com convite para se inscrever.
Responda SOMENTE com um array JSON: [{"visual":"o que aparece","narracao":"texto falado","segundos":5}]`;
  }


  /** Vitrine animada do modelo: o mundo, o personagem principal e o parceiro (W×H lógicos, 1080×1920 ou 1920×1080). */
  function vitrine(ctx, id, tempo, W, H) {
    const m = PORID[id]; if (!m) return;
    const cen = m.cenarios[Math.floor(tempo / 4) % m.cenarios.length], f = U.cenarios.CATALOGO[cen] || U.cenarios.CATALOGO.cidade;
    const chao = f(ctx, W, H, tempo, U.util.aleatorio(3)) || H * 0.78;
    const g = ctx.radial(W * 0.55, chao - H * 0.2, 0, W * 0.55, chao - H * 0.2, Math.max(W, H) * 0.5);
    g.add_color_stop_rgba(0, ...m.cor, 0.35); g.add_color_stop_rgba(1, ...m.cor, 0); ctx.set_source(g); ctx.paint();
    const ret = H > W, s = ret ? 2.05 : 1.25, P = U.personagem, B = U.boneco, perna = (P.COXA + P.CANELA) * 0.97;
    const poses = ['falando', 'apontando', 'comemorando', 'pensando'], pose = poses[Math.floor(tempo / 2.5) % poses.length];
    const fala = Math.max(0, Math.sin(tempo * 11)) * 0.8;
    // parceiro atrás, menor
    const s2 = s * 0.74, x2 = ret ? W * 0.2 : W * 0.3;
    P.desenhar(ctx, x2, chao - perna * s2, s2, B.pose_animada('falando', tempo + 1), P.ELENCO[m.parceiro], 'feliz', 1, 0);
    const x1 = ret ? W * 0.6 : W * 0.6;
    ctx.save(); ctx.translate(x1, chao + 8 * s); ctx.scale(1, 0.18); ctx.arc(0, 0, 80 * s, 0, 2 * Math.PI); ctx.restore(); ctx.set_source_rgba(0, 0, 0, 0.28); ctx.fill();
    P.desenhar(ctx, x1, chao - perna * s, s, B.pose_animada(pose, tempo), P.ELENCO[m.personagem], B.EMOCAO_POR_POSE[pose] || 'feliz', -1, fala);
  }

  U.modelos = { MODELOS, PORID, opcoes, titulo, prompt, vitrine };
})(window.UMBRA = window.UMBRA || {});
