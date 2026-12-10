/**
 * UMBRA · Escritor offline
 * Escreve roteiros de canal dark SEM IA externa: entende o título, escolhe a estrutura certa
 * (E se, Níveis, Virada, Mistério, Terror, Dias de sobrevivência, Versus, Lista, Dinheiro, História)
 * e monta o texto a partir de bancos de frases por nicho, sorteados por uma semente tirada do título.
 * Também gera títulos, ideias e SEO.
 */
(function (U) {
  'use strict';

  /* ---------- utilidades ---------- */
  const semAc = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const limpa = s => (s || '').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
  function ctx(seed) {
    const r = rng(seed), usados = new Set();
    const pick = a => { if (!a || !a.length) return ''; for (let i = 0; i < 6; i++) { const x = a[Math.floor(r() * a.length)]; if (!usados.has(x)) { usados.add(x); return x; } } return a[Math.floor(r() * a.length)]; };
    const embaralha = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    /** k itens em ordem (para histórias que avançam no tempo) */
    const seq = (a, k) => { k = Math.min(k, a.length); const idx = embaralha(a.map((_, i) => i)).slice(0, k).sort((x, y) => x - y); return idx.map(i => a[i]); };
    return { r, pick, embaralha, seq, int: (a, b) => a + Math.floor(r() * (b - a + 1)) };
  }
  const NOMES_H = ['Lucas', 'Rafael', 'Diego', 'Bruno', 'Thiago', 'Mateus', 'Caio', 'Renan', 'Gustavo', 'Vitor', 'André', 'Felipe', 'Samuel', 'Davi'];
  const NOMES_M = ['Ana', 'Júlia', 'Camila', 'Larissa', 'Bianca', 'Letícia', 'Marina', 'Beatriz', 'Sofia', 'Clara'];
  const CIDADES = ['Recife', 'Curitiba', 'Belo Horizonte', 'Manaus', 'Salvador', 'Goiânia', 'Porto Alegre', 'Fortaleza', 'Campinas', 'Belém'];
  const EXTENSO = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
  function fill(t, v) { return t.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m); }

  /* ---------- leitura do título ---------- */
  const TIPOS = [
    ['palavra', /palavra do dia|vers[ií]culo do dia|devocional/i],
    ['biblia', /b[ií]bli|\bdavi\b|golias|mois[eé]s|\bno[eé]\b|arca de|jonas|daniel|sans[aã]o|\bester\b|elias|zaqueu|l[aá]zaro|samaritano|pr[oó]digo|jesus|ressurrei|\bpaulo\b|\brute\b|g[eê]nesis|par[aá]bola/i],
    ['backrooms', /backroom|n[ií]vel 0|liminar|level 0|sala infinita|corredor(es)? amarel/i],
    ['niveis', /n[ií]vel|n[ií]veis|cada (idade|classe|faixa|fase)|de pobre a rico|classe (baixa|m[eé]dia|alta)/i],
    ['ese', /^\s*e\s+se\b/i],
    ['dias', /\b(dia\s*\d+|\d+\s*dias?)\b|sobreviv/i],
    ['versus', /\s(vs\.?|versus|x|contra)\s/i],
    ['terror', /ningu[eé]m volta|hospital (fechado|abandonado)|terror|assombr|fantasma|maldi[çc]|dem[oô]n|lenda|abandonad|meia.noite|possu[ií]d|cemit[eé]rio|bruxa/i],
    ['misterio', /mist[eé]rio|ningu[eé]m (sabe|explica)|desaparec|\bcaso\b|enigma|ovni|alien|et\b|varginha|sumiu|nunca (foi|foram) encontrad|crime|assalt|roubo|golpe|detetive|investiga/i],
    ['lista', /^\s*\d+\s+\w|\b(coisas|fatos|curiosidades|motivos|sinais|segredos|erros|h[aá]bitos)\b/i],
    ['virada', /como (ele|ela|um|uma|o|a)\b|saiu do zero|do zero|ficou (rico|milion[aá]rio|bilion[aá]rio)|virou|construiu|come[çc]ou com|bilion[aá]rio|milion[aá]rio/i],
    ['dinheiro', /dinheiro|rico|pobre|parcel|cart[aã]o|d[ií]vida|chinelo|ostent|sal[aá]rio|pix|investi|aposentad|herança|loteria|mega.sena/i],
  ];
  function tipoDe(t) { for (const [k, re] of TIPOS) if (re.test(t)) return k; return 'historia'; }
  function sujeito(t, tipo) {
    let s = (t || '').replace(/[?!.…"“”]+/g, '').trim();
    if (tipo === 'ese') s = s.replace(/^\s*e\s+se\s+/i, '');
    else if (tipo === 'niveis') s = s.replace(/^.*?n[ií]ve(l|is)\s+(de\s+|do\s+|da\s+)?/i, '').replace(/^(sua vida em cada\s+)/i, '');
    else if (tipo === 'lista') s = s.replace(/^\s*\d+\s+(coisas|fatos|curiosidades|motivos|sinais|segredos|erros|h[aá]bitos)\s+(que\s+)?(voc[eê]\s+)?(n[aã]o\s+)?(sabia|sabe|conhece)?\s*(sobre|de|do|da|dos|das)?\s*/i, '');
    return s.trim() || t;
  }
  const DOMINIOS = {
    tecnologia: /internet|celular|wi.?fi|energia|eletricidade|luz\b|tecnologia|rede social|computador|ia\b|intelig[eê]ncia artificial|rob[oô]|google|whatsapp|tiktok|youtube/,
    corpo: /dorm|comer|beber|corpo|cora[çc][aã]o|c[eé]rebro|imortal|invis[ií]vel|envelhec|respir|sangue|olho|m[uú]scul|vacin|doen/,
    dinheiro: /dinheiro|milh[aã]o|milh[oõ]es|rico|pobre|sal[aá]rio|banco|real\b|reais|imposto|pix|loteria|mega|heran|bilh/,
    espaco: /lua|sol\b|terra\b|planeta|marte|espa[çc]o|gravidade|estrela|buraco negro|asteroide|galax|universo/,
    natureza: /oceano|mar\b|chuva|neve|gelo|vulc|terremoto|tsunami|floresta|amaz[oô]nia|calor|frio|clima|[aá]gua/,
    animais: /animal|animais|cachorro|gato|tubar|le[aã]o|formiga|abelha|dinossauro|baleia|cobra|inseto/,
    sociedade: /brasil|pa[ií]s|escola|governo|pris[aã]o|cidade|lei\b|elei|guerra|trabalho|emprego|carro|avi[aã]o/,
  };
  function dominio(t) { const s = semAc(t); for (const [k, re] of Object.entries(DOMINIOS)) if (re.test(s)) return k; return 'geral'; }

  /* ================= E SE ================= */
  const ESE = {
    gancho: ['E se {X}? Parece impossível. Mas olha o que aconteceria, passo a passo.', 'E se {X}? A maioria das pessoas nunca pensou nisso. E a resposta assusta.',
      'E se {X}? Pensa rápido: o que você faria primeiro?', 'E se {X}? Vou te mostrar o que aconteceria nas primeiras horas, nos primeiros dias e depois de um ano.'],
    tempos: [['Nos primeiros minutos', 'Na primeira hora'], ['No primeiro dia', 'Nas primeiras vinte e quatro horas'], ['Depois de uma semana', 'No sétimo dia'], ['Depois de um mês', 'No trigésimo dia'], ['Depois de um ano', 'Um ano depois']],
    tecnologia: ['quase ninguém percebe. Todo mundo acha que é só uma falha boba.', 'o celular vira um tijolo de vidro. Mensagens não chegam. Mapas não abrem.', 'os bancos travam. O pix para. Quem não tem dinheiro vivo fica sem comprar nem pão.',
      'as filas nos mercados dobram de tamanho. O dinheiro em papel vira ouro.', 'os aeroportos param. Os voos ficam no chão porque nada se comunica.', 'as empresas mandam todo mundo para casa. Ninguém sabe trabalhar sem tela.',
      'as pessoas voltam a bater na porta dos vizinhos para saber das notícias.', 'o rádio a pilha vira o objeto mais disputado da cidade.', 'quem sabe consertar coisas com as mãos vira a pessoa mais importante do bairro.',
      'os jovens descobrem que nunca tinham decorado um número de telefone.', 'as cidades ficam estranhamente silenciosas à noite.', 'o mundo se adapta. Mais devagar, mais perto, mais humano.'],
    corpo: ['o corpo começa a mandar sinais. Primeiro, um cansaço estranho.', 'a cabeça pesa. A concentração some. Tudo irrita.', 'o cérebro começa a falhar em coisas simples, como lembrar onde deixou a chave.',
      'o humor vira uma montanha russa. Num minuto você ri, no outro quer chorar.', 'o coração acelera sem motivo. O corpo entra em modo de alerta.', 'os médicos já não conseguem prever o que vem depois.',
      'as pessoas à sua volta percebem que você não é mais o mesmo.', 'você entende que o corpo cobra cada exagero. E cobra com juros.', 'o espelho mostra alguém que você não reconhece.'],
    dinheiro: ['o celular não para de tocar. Parentes que você nem lembrava aparecem.', 'você compra a primeira coisa que sempre quis. E a sensação dura dez minutos.', 'o gerente do banco te liga pelo nome. Com uma voz bem diferente da de antes.',
      'os amigos começam a te tratar diferente. Alguns se afastam. Outros chegam perto demais.', 'você descobre que dinheiro parado some mais rápido do que parece.', 'os impostos e as despesas comem uma parte que você nem imaginava.',
      'você percebe que ninguém te ensinou a lidar com tanto dinheiro.', 'cada decisão errada custa mais caro do que o seu salário antigo inteiro.', 'você entende que ficar rico é uma coisa. Continuar rico é outra.'],
    espaco: ['os cientistas são os primeiros a perceber. E ficam em silêncio.', 'as marés enlouquecem. O mar invade cidades inteiras do litoral.', 'o céu muda de cor. As noites ficam diferentes de tudo que a gente conhece.',
      'os satélites começam a sair da rota. O GPS para de funcionar.', 'os dias ficam mais longos. Ou mais curtos. O relógio do corpo enlouquece.', 'os animais sentem antes da gente. Pássaros voam sem direção.',
      'os governos se reúnem às pressas. Ninguém tem um plano.', 'a humanidade olha para cima como nunca tinha olhado antes.', 'o planeta continua girando. Mas nada mais é como antes.'],
    natureza: ['a temperatura muda de um jeito que ninguém nunca viu.', 'as plantações são as primeiras a sentir. O preço da comida dispara.', 'as cidades do litoral começam a planejar a fuga.',
      'os rios mudam de curso. Bairros inteiros ficam embaixo d\'água.', 'os animais migram para lugares onde nunca estiveram.', 'a água potável vira assunto de segurança nacional.',
      'milhões de pessoas precisam mudar de cidade.', 'a natureza mostra quem manda de verdade.', 'a gente aprende, do pior jeito, que tudo está conectado.'],
    animais: ['os primeiros a perceber são os donos de bichos de estimação.', 'a cadeia alimentar inteira começa a se desequilibrar.', 'as pragas que esses animais controlavam explodem.',
      'os cientistas correm para entender o que está acontecendo.', 'as fazendas sentem o impacto e a comida fica mais cara.', 'cidades inteiras precisam mudar de rotina.',
      'a natureza tenta se reorganizar sozinha.', 'a gente percebe que até o menor animal tinha um papel gigante.'],
    sociedade: ['as notícias explodem. Ninguém fala de outra coisa.', 'as pessoas correm para os mercados e esvaziam as prateleiras.', 'o governo faz um pronunciamento. Que não acalma ninguém.',
      'as escolas fecham. As empresas não sabem o que fazer.', 'os preços sobem todo dia, às vezes duas vezes no mesmo dia.', 'as ruas ficam vazias de dia e cheias de boatos à noite.',
      'aparecem os oportunistas, vendendo solução para tudo.', 'as famílias se juntam como não faziam há anos.', 'o país inteiro descobre do que é feito de verdade.'],
    geral: ['quase ninguém acredita. Parece notícia falsa.', 'a curiosidade vira preocupação. E a preocupação vira medo.', 'as pessoas começam a mudar a rotina sem perceber.',
      'surgem as primeiras teorias. Cada uma mais estranha que a outra.', 'quem se preparou antes começa a ganhar vantagem.', 'o assunto toma conta de todas as conversas.',
      'tudo que era normal começa a parecer frágil.', 'a gente aprende a viver de um jeito novo.', 'ninguém lembra mais como era antes.'],
    final: ['No fim, a pergunta não é se você sobreviveria. É quem você viraria.', 'E você? Estaria entre os que se adaptam, ou entre os que ficam para trás?', 'Parece ficção. Mas está mais perto do que você imagina.',
      'Então me diz nos comentários: você aguentaria?', 'E a parte mais assustadora? Nada disso precisa de um milagre para acontecer.'],
    decisao: ['Você decide: A, ficar e enfrentar, ou B, fugir enquanto dá?', 'Você decide: A, contar para todo mundo, ou B, guardar segredo?', 'Você decide: A, aproveitar agora, ou B, guardar para depois?'],
  };
  function escreveEse(X, c, o) {
    const dom = dominio(X), passos = o.longo ? 5 : 4, banco = c.seq(ESE[dom] || ESE.geral, passos * 2), extra = c.seq(ESE.geral, passos);
    const out = [fill(c.pick(ESE.gancho), { X })];
    for (let i = 0; i < passos; i++) {
      const t = c.pick(ESE.tempos[i]);
      out.push(`${t}, ${banco[i * 2]}`);
      out.push(cap(banco[i * 2 + 1]));
      if (o.longo) out.push(cap(extra[i]));
    }
    out.push(o.interativo ? c.pick(ESE.decisao) : c.pick(ESE.final));
    return out;
  }

  /* ================= NÍVEIS ================= */
  const NIV = {
    salario: [
      ['Você ganha um salário mínimo.', 'Cada real tem destino antes de cair na conta. Mercado, luz, passagem.', 'O lanche da rua é o seu luxo do mês.'],
      ['Você ganha três mil reais.', 'Já dá para pedir comida no fim de semana. Mas o cartão vive no limite.', 'Qualquer imprevisto vira parcela.'],
      ['Você ganha cinco mil.', 'Você troca de celular a cada dois anos e começa a pensar em carro.', 'Mas guardar dinheiro ainda parece impossível.'],
      ['Você ganha dez mil.', 'Viagem uma vez por ano, academia, plano de saúde.', 'E a primeira vez que você sobra dinheiro no fim do mês.'],
      ['Você ganha vinte mil.', 'Você já não olha o preço no cardápio.', 'Mas descobre que o estilo de vida cresce junto com o salário.'],
      ['Você ganha cinquenta mil.', 'Você tem contador, investimentos e um carro que chama atenção.', 'E pela primeira vez o dinheiro começa a trabalhar por você.'],
      ['Você ganha cem mil por mês.', 'O seu maior problema não é pagar as contas. É o tempo.', 'E você entende que dinheiro resolve muita coisa. Menos o que mais importa.'],
    ],
    idade: [
      ['Você tem dez anos.', 'O maior problema do mundo é a hora de dormir.', 'Tudo é novo, tudo é enorme.'], ['Você tem quinze.', 'Você quer ser aceito a qualquer custo.', 'E acha que os adultos não entendem nada.'],
      ['Você tem vinte.', 'Você acha que tem todo o tempo do mundo.', 'E gasta como se tivesse.'], ['Você tem trinta.', 'As contas chegam. As escolhas começam a pesar.', 'E você percebe que ninguém tem tudo resolvido.'],
      ['Você tem quarenta.', 'Você para de se importar com o que os outros pensam.', 'E começa a cuidar do corpo que maltratou.'], ['Você tem sessenta.', 'Você sabe exatamente o que importa.', 'E se arrepende do que não fez, não do que fez.'],
      ['Você tem oitenta.', 'Cada manhã é um presente.', 'E você daria tudo para ter de novo uma tarde comum dos vinte anos.']],
    geral: ['começa com quase nada. Só curiosidade.', 'aprende o básico e acha que já sabe tudo.', 'quebra a cara pela primeira vez. E isso muda tudo.', 'começa a ver padrões que ninguém mais vê.',
      'vira referência para os outros. Mas a pressão aumenta.', 'joga em outro nível. Poucos chegam aqui.', 'chega ao topo. E descobre que o topo é solitário.'],
  };
  function escreveNiveis(X, c, o) {
    const s = semAc(X), out = [];
    const banco = /sal[aá]rio|renda|ganha|dinheiro|rico|classe/.test(s) ? NIV.salario : /idade|anos/.test(s) ? NIV.idade : null;
    out.push(c.pick([`Sua vida em cada nível de ${X}. Veja até onde você chega.`, `Cada nível de ${X}. Fica até o final, porque o último muda tudo.`, `${cap(X)}, nível por nível. Em qual você está?`]));
    const n = 7;
    for (let i = 0; i < n; i++) {
      if (banco) { const [a, b, d] = banco[i]; out.push(`Nível ${i + 1}. ${a}`); out.push(b); if (o.longo || i === n - 1) out.push(d); }
      else { out.push(`Nível ${i + 1}. Aqui, quem entra no mundo de ${X} ${NIV.geral[i]}`); if (o.longo) out.push(c.pick(ESE.geral).replace(/^./, m => m.toUpperCase())); }
    }
    out.push(c.pick(['E você, em que nível está? Escreve nos comentários.', 'Comenta o seu nível. Sem mentir.', 'Agora me diz: qual nível você quer alcançar este ano?']));
    return out;
  }

  /* ================= VIRADA (do zero ao topo) ================= */
  const VIR = {
    origem: ['{N} cresceu numa casa onde faltava quase tudo, menos vontade.', 'Aos dezessete anos, {N} dividia um quarto com três irmãos e não tinha nem computador.', '{N} começou com cem reais emprestados e um caderno cheio de ideias.',
      'Ninguém apostava em {N}. Nem a própria família.', '{N} trabalhava de madrugada e estudava de dia, dormindo quatro horas por noite.'],
    tentativa: ['A primeira ideia foi vender na rua. Durou três semanas.', 'O primeiro negócio quebrou em seis meses e deixou uma dívida de vinte mil.', 'Ele tentou de tudo. Revenda, entrega, conserto. Nada pegava.',
      'Ele postou cento e vinte vídeos. A maioria não passou de cinquenta visualizações.'],
    queda: ['Teve uma noite em que {N} pensou em desistir de vez.', 'Os amigos riam. Diziam que era perda de tempo.', 'O dinheiro acabou. E a conta de luz chegou no mesmo dia.', 'Ele perdeu tudo que tinha guardado em uma única decisão errada.'],
    virada: ['Até que ele percebeu um detalhe que todo mundo ignorava.', 'Foi aí que ele parou de copiar os outros e fez o contrário.', 'Até que um cliente fez uma pergunta que mudou tudo.', 'Ele decidiu fazer uma coisa só, todos os dias, sem falhar.'],
    sobe: ['No primeiro mês, vendeu dez vezes mais.', 'Em um ano, o faturamento passou de um milhão.', 'Em dois anos, ele tinha trinta funcionários.', 'O vídeo que ninguém via começou a explodir. Um milhão de visualizações em uma semana.'],
    licao: ['E o segredo? Ele nunca contou para ninguém. Até agora: consistência quando ninguém está olhando.', 'A lição é simples e dura: quase todo mundo desiste um passo antes da virada.',
      'Ele não era o mais inteligente. Só foi o último a desistir.', 'Hoje, {N} diz que o fracasso foi o melhor professor que ele teve.'],
  };
  function escreveVirada(X, c, o) {
    const N = c.pick(NOMES_H), v = { N };
    const out = [cap(X.replace(/\?$/, '')) + '. ' + c.pick(['A história é mais louca do que parece.', 'E ninguém acreditava nele.', 'Tudo começou com quase nada.'])];
    for (const k of ['origem', 'tentativa', 'queda', 'virada', 'sobe']) { out.push(fill(c.pick(VIR[k]), v)); if (o.longo || k === 'queda' || k === 'sobe') out.push(fill(c.pick(VIR[k]), v)); }
    out.push(fill(c.pick(VIR.licao), v));
    return out;
  }

  /* ================= MISTÉRIO / CRIME ================= */
  const MIS = {
    gancho: ['{X}. Até hoje, ninguém conseguiu explicar o que aconteceu.', '{X}. Uma história que a polícia preferia que você não conhecesse.', 'Esse caso tem um detalhe que tira o sono de quem investiga. {X}.'],
    normal: ['Era uma noite comum, às {H} da manhã.', 'Tudo começou numa terça-feira normal, em {C}.', 'Ninguém desconfiou de nada no começo.'],
    estranho: ['As câmeras desligaram por exatos quatro minutos.', 'A porta estava trancada por dentro.', 'Uma testemunha viu uma luz forte no céu. Depois, silêncio.', 'O relógio da sala parou na mesma hora.', 'Não havia pegadas. Nenhuma.'],
    investiga: ['O investigador {N} passou meses atrás de uma pista.', 'Os detetives refizeram o caminho minuto a minuto.', 'Cada pista nova levava a outra pergunta.'],
    teorias: ['A primeira teoria: alguém de dentro sabia de tudo.', 'A segunda: tudo foi planejado meses antes.', 'A terceira, a mais estranha, ninguém tem coragem de dizer em voz alta.'],
    virada: ['Mas um detalhe pequeno contou outra história.', 'Até que alguém encontrou uma anotação escondida.', 'E então apareceu um segundo nome que ninguém esperava.'],
    final: ['O caso nunca foi encerrado. E você, o que acha que aconteceu?', 'Até hoje, a pergunta continua aberta. Comenta a sua teoria.', 'Algumas respostas talvez nunca apareçam.'],
  };
  function escreveMisterio(X, c, o) {
    const v = { X: cap(X.replace(/[?.]$/, '')), H: c.pick(['duas e quatorze', 'três e dez', 'quatro em ponto', 'meia noite e meia']), C: c.pick(CIDADES), N: c.pick(NOMES_H) };
    const out = [fill(c.pick(MIS.gancho), v), fill(c.pick(MIS.normal), v), c.pick(MIS.estranho), c.pick(MIS.estranho), c.pick(MIS.estranho)];
    out.push(fill(c.pick(MIS.investiga), v));
    out.push(...MIS.teorias);
    out.push(c.pick(MIS.virada), c.pick(MIS.final));
    return out;
  }

  /* ================= TERROR (relato) ================= */
  const TER = {
    gancho: ['Ninguém volta igual depois de passar uma noite ali. {X}.', 'Eu nunca contei essa história para ninguém. {X}.', 'Se você ouvir três batidas na porta depois da meia noite, não abra. {X}.'],
    corpo: ['Era a primeira vez que eu entrava naquele lugar.', 'O ar lá dentro era frio demais para aquela época do ano.', 'As luzes piscaram três vezes.', 'Do fundo do corredor, veio um barulho de passos.',
      'A porta se fechou sozinha atrás de mim.', 'Meu celular desligou com a bateria cheia.', 'Eu ouvi meu nome. Baixinho. Vindo de dentro da parede.', 'Quando olhei para trás, a sombra no chão não era a minha.'],
    final: ['Eu saí correndo e nunca mais voltei. Mas às vezes, à noite, eu ainda ouço meu nome.', 'Até hoje eu não sei o que vi. Só sei que algo me seguiu até em casa.', 'Dizem que o lugar está fechado. Mas toda madrugada, alguém acende a luz lá dentro.'],
  };
  function escreveTerror(X, c, o) {
    const g0 = semAc(X).split(' ').slice(0, 2).join(' '), gs = TER.gancho.filter(g => !semAc(g).startsWith(g0));
    const out = [fill(c.pick(gs.length ? gs : TER.gancho), { X: cap(X.replace(/[?.]$/, '')) })];
    c.seq(TER.corpo, o.longo ? 8 : 6).forEach(f => out.push(f));
    out.push(c.pick(TER.final));
    return out;
  }

  /* ================= BÍBLIA (histórias com referência) ================= */
  function escrevePalavra(X) {
    const B = U.biblia; if (!B) return [cap(X) + '.'];
    const p = B.palavraDe(X.replace(/palavra do dia:?/i, '')) || B.palavraDoDia(Math.floor(Date.now() / 864e5));
    return B.roteiroPalavra(p).split(/(?<=[.!?])\s+/).filter(Boolean);
  }
  function escreveBiblia(X) {
    const B = U.biblia; if (!B) return [cap(X) + '.'];
    const h = B.achar(X) || B.doDia(Math.floor(Date.now() / 864e5));
    return B.roteiro(h).split(/(?<=[.!?])\s+/).filter(Boolean);
  }
  /* ================= BACKROOMS (terror liminar) ================= */
  const BR = {
    gancho: ['Se você atravessar a parede no lugar errado, você cai aqui. E quase ninguém volta.', 'Imagina acordar num corredor amarelo que nunca termina.', 'Existe um lugar com seiscentos milhões de quilômetros de salas vazias. E você acabou de entrar.', '{X}. E a luz acabou de piscar.'],
    corpo: ['O carpete está úmido. O cheiro é de mofo antigo.', 'As lâmpadas fluorescentes zumbem sem parar, no mesmo tom, o tempo todo.', 'Toda parede tem o mesmo papel de parede amarelo. Toda sala parece a anterior.', 'Você anda por horas e não encontra uma janela. Nem uma porta de saída.', 'Ao longe, um barulho. Passos molhados no carpete.', 'A regra número um: não corra. Correr faz barulho.', 'A regra número dois: se a luz apagar de vez, fique parado.', 'Num canto, uma mensagem riscada na parede: eles não gostam de luz.', 'O tempo aqui não passa igual. O relógio parou na mesma hora.', 'De repente, uma porta de metal que não estava ali antes.', 'Você ouve o seu próprio nome, vindo de outra sala.', 'O zumbido das lâmpadas fica mais alto. Alguma coisa está perto.'],
    final: ['Você abre a porta. E é o mesmo corredor amarelo. Você nunca saiu.', 'A luz pisca. Quando volta, você não está mais sozinho.', 'Se um dia você notar uma parede amarela demais, não encoste nela.'],
  };
  function escreveBackrooms(X, c, o) {
    const out = [fill(c.pick(BR.gancho), { X: cap(X.replace(/[?.]$/, '')) })];
    c.seq(BR.corpo, o.longo ? 10 : 6).forEach(f => out.push(f)); out.push(c.pick(BR.final)); return out;
  }

  /* ================= DIAS (sobrevivência) ================= */
  const LUGARES = {
    ilha: /ilha|praia|naufrag/, floresta: /floresta|selva|amaz|mata/, neve: /neve|gelo|frio|polo|ant[aá]rtida/, deserto: /deserto|duna|saara/,
    espaco: /espa[çc]o|marte|lua|nave/, zumbi: /zumbi|apocal/, mar: /mar\b|oceano|barco|bote/, prisao: /pris[aã]o|cadeia/, cidade: /cidade|metr[oô]|pr[eé]dio/,
  };
  const DIAS = {
    ilha: ['Você acorda na areia, sem nada além da roupa do corpo.', 'A sede chega antes da fome. Você precisa de água doce.', 'Você acha cocos e uma garrafa velha trazida pelo mar.', 'Você consegue fazer fogo depois de horas esfregando madeira.',
      'Você constrói um abrigo com galhos e folhas de palmeira.', 'Você aprende a pescar nas pedras com as mãos.', 'A solidão pesa mais que a fome.', 'Você escreve SOS gigante na areia.'],
    floresta: ['Você se perde na trilha e o sinal do celular some.', 'A noite cai rápido. Os barulhos da mata assustam.', 'Você segue o som de um rio para achar água.', 'Você faz uma fogueira para espantar os bichos.',
      'Você monta um abrigo longe do chão.', 'Você aprende quais frutas não comer, do pior jeito.', 'Você marca as árvores para não andar em círculo.', 'Você ouve um helicóptero ao longe.'],
    neve: ['O frio corta a pele em minutos.', 'Você cava um abrigo na própria neve.', 'O fogo vira a coisa mais preciosa do mundo.', 'A fome chega e não tem nada à vista.', 'Seus dedos perdem a sensibilidade.', 'Uma nevasca prende você por três dias.', 'Você aprende a ler o céu para saber quando sair.'],
    deserto: ['O sol queima antes das nove da manhã.', 'Você aprende a andar só à noite.', 'Cada gole de água é contado.', 'Você cava para achar sombra.', 'Uma tempestade de areia apaga suas pegadas.', 'Você enxerga um oásis. Que não existe.'],
    espaco: ['O alarme toca. O oxigênio da nave caiu pela metade.', 'Você desliga tudo que não é essencial.', 'A comida congelada precisa durar meses.', 'Você conserta um painel solar no escuro.', 'O silêncio do espaço começa a mexer com a cabeça.', 'A Terra aparece pequena na janela.'],
    zumbi: ['A cidade está vazia. O silêncio é o primeiro aviso.', 'Você bloqueia a porta com tudo que tem.', 'Você sai só de dia, em busca de comida.', 'Você encontra outro sobrevivente. Mas pode confiar?', 'O rádio capta uma mensagem de um abrigo seguro.', 'Você aprende a não fazer barulho nenhum.'],
    geral: ['Tudo que você tem cabe numa mochila.', 'A fome aparece mais rápido do que você imaginava.', 'Você aprende a improvisar com o que encontra.', 'A primeira noite é a mais longa.', 'Você cria uma rotina para não enlouquecer.', 'Você fica mais forte. E mais quieto.', 'Você começa a ver esperança no horizonte.'],
  };
  function escreveDias(X, c, o) {
    const s = semAc(X); let lug = 'geral'; for (const [k, re] of Object.entries(LUGARES)) if (re.test(s)) { lug = k; break; }
    const marcos = o.longo ? [1, 2, 3, 7, 15, 30, 60, 100] : [1, 3, 7, 15, 30, 100], b0 = DIAS[lug] || DIAS.geral;
    const banco = b0.length >= marcos.length ? c.seq(b0, marcos.length) : c.seq(b0.concat(DIAS.geral), marcos.length);
    const T = cap(X.replace(/[?.]$/, ''));
    const out = [c.pick([`${T}. Quanto tempo você aguentaria?`, `${T}. E cada dia foi pior que o anterior.`, `Você teria coragem? ${T}.`])];
    marcos.forEach((d, i) => out.push(`Dia ${d}. ${banco[i]}`));
    out.push(c.pick(['Até que algo aparece no horizonte. E você decide se vale a pena arriscar.', 'E no último dia, você entende que sobreviveu porque nunca parou de tentar.', 'Comenta: até que dia você chegaria?']));
    return out;
  }

  /* ================= VERSUS ================= */
  function escreveVersus(X, c, o) {
    const m = X.split(/\s+(?:vs\.?|versus|x|contra)\s+/i), A = (m[0] || 'o primeiro').trim(), B = (m[1] || 'o segundo').replace(/:.*$/, '').replace(/[?.!]$/, '').trim();
    const rounds = c.embaralha([['velocidade', 'Quem chega primeiro?'], ['força', 'Quem aguenta mais pressão?'], ['inteligência', 'Quem pensa mais rápido?'], ['resistência', 'Quem dura mais tempo?'], ['custo', 'Quem sai mais barato?'], ['estratégia', 'Quem joga melhor quando tudo dá errado?']]).slice(0, o.longo ? 6 : 3);
    const out = [`${cap(A)} contra ${B}. Quem vence de verdade?`];
    let pa = 0, pb = 0;
    rounds.forEach(([k, q], i) => { const ganha = c.r() < 0.5; ganha ? pa++ : pb++; out.push(`Round ${i + 1}: ${k}. ${q}`); out.push(c.pick([`Aqui, ${ganha ? A : B} leva vantagem. E não é por pouco.`, `Nesse quesito, ${ganha ? A : B} domina.`, `${cap(ganha ? A : B)} vence esse round com folga.`, `Parece equilibrado, mas ${ganha ? A : B} leva.`])); });
    out.push(pa === pb ? 'Empate. Agora é com você.' : `Placar final: ${pa > pb ? A : B} vence.`);
    out.push('Concorda? Escreve nos comentários quem ganharia.');
    return out;
  }

  /* ================= LISTA (curiosidades verdadeiras) ================= */
  const FATOS = {
    aviao: ['Os aviões comerciais voam a cerca de dez quilômetros de altura, mais alto que o Monte Everest.', 'Piloto e copiloto costumam comer refeições diferentes, para os dois não passarem mal ao mesmo tempo.', 'O banheiro do avião pode ser destrancado por fora pela tripulação.',
      'Um avião comercial é atingido por raio de vez em quando, e foi projetado para aguentar.', 'Seu paladar fica mais fraco lá em cima, por isso a comida de bordo vem mais temperada.', 'As janelas dos aviões são redondas porque cantos quadrados concentram tensão e podem rachar.'],
    espaco: ['Um dia em Vênus dura mais que um ano em Vênus.', 'No espaço não existe som, porque não há ar para ele se propagar.', 'As pegadas deixadas na Lua podem durar milhões de anos, porque lá não tem vento.',
      'O Sol representa mais de noventa e nove por cento de toda a massa do sistema solar.', 'Os astronautas ficam um pouco mais altos no espaço, porque a coluna se estica sem gravidade.', 'A luz do Sol leva cerca de oito minutos para chegar até a Terra.'],
    corpo: ['O seu corpo produz milhões de células novas a cada segundo.', 'O cérebro consome cerca de vinte por cento da energia do corpo.', 'O osso mais forte do corpo humano é o fêmur.', 'Você pisca mais de quinze mil vezes por dia.',
      'O estômago troca o próprio revestimento a cada poucos dias para não se digerir.', 'O coração bate mais de cem mil vezes por dia.'],
    oceano: ['Mais de oitenta por cento dos oceanos nunca foi explorado.', 'O ponto mais fundo do oceano tem quase onze quilômetros.', 'A maior parte do oxigênio que você respira vem de algas marinhas.', 'Existem rios e lagos no fundo do mar, feitos de água mais salgada.', 'A baleia azul é o maior animal que já existiu.'],
    animais: ['Os polvos têm três corações e sangue azul.', 'As vacas têm melhores amigas e ficam estressadas quando são separadas.', 'Os golfinhos dormem com metade do cérebro de cada vez.', 'As formigas não têm pulmões.', 'Os flamingos são rosa por causa do que comem.', 'O coração de um camarão fica na cabeça.'],
    dinheiro: ['O dinheiro em papel é feito, em grande parte, de algodão.', 'A maior parte do dinheiro do mundo não existe em notas, só em números no sistema dos bancos.', 'O real foi lançado em mil novecentos e noventa e quatro.', 'Juros compostos fazem uma dívida pequena dobrar sem você perceber.', 'Muita gente que ganha na loteria perde tudo em poucos anos.'],
    sono: ['Ficar sem dormir por muito tempo afeta o cérebro como se você tivesse bebido.', 'Durante o sono, o cérebro faz uma espécie de limpeza.', 'Você esquece a maioria dos sonhos poucos minutos depois de acordar.', 'A luz da tela do celular atrasa o sono.'],
    brasil: ['O Brasil tem a maior biodiversidade do planeta.', 'A floresta amazônica cobre mais da metade do território brasileiro.', 'O Brasil faz fronteira com quase todos os países da América do Sul, menos dois.', 'O Brasil é o maior produtor de café do mundo há mais de cento e cinquenta anos.'],
  };
  const TOPICOS = { aviao: /avi[aã]o|avi[oõ]es|voo|piloto|aeroporto/, espaco: /espa[çc]o|planeta|lua|sol\b|astronaut|universo|estrela/, corpo: /corpo|c[eé]rebro|cora[çc][aã]o|osso|humano/, oceano: /oceano|mar\b|fundo do mar/, animais: /animal|animais|bicho|polvo|golfinho|formiga/, dinheiro: /dinheiro|real\b|banco|rico|juros/, sono: /sono|dormir|sonho/, brasil: /brasil/ };
  function escreveLista(X, c, o, titulo) {
    const s = semAc(X + ' ' + titulo); let top = null; for (const [k, re] of Object.entries(TOPICOS)) if (re.test(s)) { top = k; break; }
    const n = Math.min(+((titulo.match(/^\s*(\d+)/) || [])[1] || (o.longo ? 7 : 3)), 10);
    if (!top) return escreveHistoria(X, c, o);
    const fatos = c.embaralha(FATOS[top]).slice(0, n);
    const out = [`${cap(EXTENSO[n] || String(n))} coisas que você não sabia sobre ${X.replace(/[?.]$/, '')}. A última vai te surpreender.`];
    fatos.forEach((f, i) => out.push(`${i === fatos.length - 1 ? 'E a última' : ['Primeira', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta', 'Sétima', 'Oitava', 'Nona'][i]}. ${f}`));
    out.push(c.pick(['Qual delas você já sabia? Comenta aí.', 'Manda esse vídeo para alguém que acha que sabe tudo.']));
    return out;
  }

  /* ================= DINHEIRO (histórias) ================= */
  const DIN = [
    v => [`${v.A} ganha cinco mil por mês. ${v.B} ganha a mesma coisa.`, `${v.A} parcela um celular novo em doze vezes.`, `${v.B} guarda quinhentos por mês, sem falhar.`, `No primeiro ano, ${v.A} parece mais rico. Roupas, viagens, fotos.`,
      `No quinto ano, ${v.B} tem uma reserva que paga seis meses de vida.`, `Aí os dois perdem o emprego no mesmo mês.`, `${v.A} entra no cheque especial. ${v.B} dorme tranquila.`, 'A diferença nunca foi o salário. Foi o que cada um fez com ele.'],
    v => [`${v.A} vê primeiro e já tira o celular do bolso.`, 'Ele posta, comenta, compara. Parcela o que não precisa em quarenta e oito vezes, só para não ficar para trás.', `Do outro lado da rua, ${v.B} observa de chinelo. Não posta nada. Não parcela nada.`,
      `No dia vinte, o cartão de ${v.A} trava no mercado.`, `${v.B} paga a conta dele. À vista.`, 'Porque quem parece rico nem sempre é. E quem é rico quase nunca parece.'],
    v => [`${v.A} ganha uma herança de duzentos mil reais.`, 'Na primeira semana, carro novo. Na segunda, festa para os amigos.', 'No terceiro mês, um negócio que um conhecido garantiu que era certeiro.', 'No sexto mês, sobrou menos do que ele tinha antes da herança.',
      `${v.B}, a irmã, ganhou a mesma coisa.`, 'Comprou um imóvel pequeno e alugou.', 'Hoje, o aluguel paga as contas dela. Todo mês. Para sempre.', 'Dinheiro na mão errada some. Na mão certa, multiplica.'],
  ];
  function escreveDinheiro(X, c, o) {
    const v = { A: c.pick(NOMES_H), B: c.pick(NOMES_M) };
    const out = [cap(X.replace(/[?.]$/, '')) + '. ' + c.pick(['Presta atenção nessa história.', 'Essa história vai mexer com o seu bolso.', 'Parece simples. Não é.'])];
    out.push(...c.pick(DIN)(v));
    if (o.longo) out.push(...c.pick(DIN)({ A: c.pick(NOMES_H), B: c.pick(NOMES_M) }));
    out.push(c.pick(['E você, é mais parecido com quem?', 'Comenta: qual dos dois é você hoje?']));
    return out;
  }

  /* ================= HISTÓRIA (geral) ================= */
  const HIS = {
    gancho: ['{T}. Parece uma história comum. Não é.', 'Ninguém esperava o que veio depois. {T}.', '{T}. E tudo mudou em uma única noite.'],
    meio: ['{N} nunca tinha pensado nisso até aquele dia.', 'Começou com um detalhe pequeno, que quase ninguém notou.', 'Em poucos dias, todo mundo em volta começou a falar disso.', 'As coisas saíram do controle mais rápido do que qualquer um imaginava.',
      'Foi aí que {N} tomou a decisão mais arriscada da vida.', 'Ninguém concordou. Mas ninguém tinha uma ideia melhor.', 'E então veio a parte que ninguém conta.', 'O que parecia o fim era só o começo.'],
    final: ['E é por isso que essa história ainda é lembrada.', 'Moral? Às vezes, o detalhe que ninguém vê é o que muda tudo.', 'Comenta: você teria feito o mesmo?'],
  };
  function escreveHistoria(X, c, o) {
    const v = { T: cap(X.replace(/[?.]$/, '')), N: c.pick(NOMES_H) };
    const out = [fill(c.pick(HIS.gancho), v)];
    c.seq(HIS.meio, o.longo ? 8 : 7).forEach(f => out.push(fill(f, v)));
    out.push(c.pick(HIS.final));
    return out;
  }

  const ESCRITORES = { palavra: escrevePalavra, biblia: escreveBiblia, backrooms: escreveBackrooms, ese: escreveEse, niveis: escreveNiveis, virada: escreveVirada, misterio: escreveMisterio, terror: escreveTerror, dias: escreveDias, versus: escreveVersus, lista: escreveLista, dinheiro: escreveDinheiro, historia: escreveHistoria };

  /**
   * roteiro(titulo, {longo, minutos, interativo, semente}) → texto
   * Curto ≈ 45–60 s. Longo: repete o ciclo da estrutura com variações até chegar na duração.
   */
  function roteiro(titulo, o = {}) {
    titulo = limpa(titulo);
    const tipo = o.tipo || tipoDe(titulo), X = sujeito(titulo, tipo), c = ctx(hash(titulo + '|' + (o.semente || 0)));
    let frases = ESCRITORES[tipo](X, c, o, titulo);
    if (o.longo) {
      const alvo = (o.minutos || 3) * 150; let k = 1;
      while (frases.join(' ').split(' ').length < alvo && k < 8) {
        const c2 = ctx(hash(titulo + '|' + k)), mais = ESCRITORES[tipo](X, c2, o, titulo).slice(1, -1);
        frases = frases.slice(0, -1).concat([c2.pick(['E isso é só o começo.', 'Mas tem mais.', 'Agora vem a parte que pouca gente conhece.', 'E aqui a história vira.'])], mais, frases.slice(-1)); k++;
      }
    }
    if (!o.longo && o.alvoSeg > 8) { // mesma duração do vídeo de referência (≈ 2,85 palavras por segundo)
      const max = Math.round(o.alvoSeg * 2.85); let n = frases.join(' ').split(' ').length;
      while (n > max && frases.length > 4) { frases.splice(frases.length - 2, 1); n = frases.join(' ').split(' ').length; }
    }
    return frases.map(f => limpa(f)).filter(Boolean).map(f => /[.!?…]$/.test(f) ? f : f + '.').join(' ');
  }

  /* ---------- títulos e ideias ---------- */
  const PADROES = {
    ese: ['E se {a}?'], niveis: ['Sua vida em cada nível de {n}'], dias: ['Sobrevivi {d} dias {l}', '{d} dias {l}: quanto tempo você aguentaria?'],
    misterio: ['O mistério {m} que ninguém explica', 'O caso {m} que a polícia nunca resolveu', 'Ninguém sabe o que aconteceu {ml}'],
    versus: ['{vs}: quem ganha?'], historia: ['Ele passou {tp} {lg}. Olha o que aconteceu', 'A noite em que tudo mudou {lg}'], virada: ['Como ele {v}', 'Ele {v} em dois anos'], dinheiro: ['{p}'], lista: ['{q} coisas que você não sabia sobre {t}'], terror: ['Ninguém volta {lt}'],
  };
  const BANCO = {
    a: ['a internet acabasse amanhã', 'você ganhasse um milhão hoje', 'a Lua desaparecesse', 'você não dormisse por 30 dias', 'o dinheiro deixasse de existir', 'você fosse invisível por um dia', 'a gravidade sumisse por 5 segundos', 'o Brasil fosse uma ilha', 'os oceanos secassem', 'você vivesse 200 anos', 'a energia acabasse no mundo inteiro', 'as abelhas sumissem'],
    n: ['salário no Brasil', 'idade', 'riqueza', 'fama', 'inteligência', 'classe social'], d: ['100', '30', '7', '365'], l: ['numa ilha deserta', 'na floresta amazônica', 'no deserto', 'na neve', 'no espaço', 'numa cidade zumbi'],
    m: ['da casa abandonada', 'do avião desaparecido', 'da cidade que sumiu do mapa', 'da luz no céu', 'do cofre vazio', 'do farol apagado'], v: ['saiu do zero e ficou milionário', 'transformou 100 reais em um império', 'construiu um negócio vendendo na rua', 'ficou rico com uma ideia simples'],
    p: ['Quem parece rico x quem é rico', 'O erro que deixa a classe média pobre', 'Por que quem ganha na loteria perde tudo', 'Rico de chinelo, pobre de carro novo'], q: ['3', '5', '7'], t: ['aviões', 'o espaço', 'o corpo humano', 'o oceano', 'animais', 'o sono', 'o Brasil'],
    lt: ['desse castelo abandonado', 'dessa estrada à meia noite', 'desse hospital fechado', 'dessa floresta'],
    ml: ['naquele hospital', 'dentro da prisão', 'no cassino às 3 da manhã', 'na mansão do milionário', 'no último vagão do metrô', 'no fundo do mar'],
    vs: ['Leão vs tigre', 'Pobre esperto vs rico preguiçoso', 'Celular de 2010 vs celular de hoje', 'Brasil de 1990 vs Brasil de hoje', 'Tubarão vs orca', 'Gorila vs urso', 'CLT vs empreendedor'],
    tp: ['30 dias', 'uma noite', '1 ano', '24 horas'], lg: ['numa prisão', 'num hospital abandonado', 'num cassino', 'numa mansão vazia', 'no metrô', 'numa ilha deserta'],
  };
  function ideias(nicho, n = 12, semente = 0) {
    const c = ctx(hash(String(nicho) + semente)), s = semAc(nicho || '');
    let tipos = Object.keys(PADROES);
    if (/e se|ese/.test(s)) tipos = ['ese']; else if (/dinheiro|grana|financ|rico/.test(s)) tipos = ['dinheiro', 'virada', 'niveis']; else if (/mist|crime|dark/.test(s)) tipos = ['misterio', 'terror', 'historia'];
    else if (/terror|medo/.test(s)) tipos = ['terror', 'misterio']; else if (/sobreviv/.test(s)) tipos = ['dias']; else if (/curios|ciencia|fato/.test(s)) tipos = ['lista', 'ese']; else if (/nivel|niveis/.test(s)) tipos = ['niveis']; else if (/versus|vs|quem ganha/.test(s)) tipos = ['versus'];
    const out = new Set(); let g = 0;
    while (out.size < n && g++ < 200) { const t = c.pick(tipos), p = c.pick(PADROES[t]); out.add(cap(p.replace(/\{(\w+)\}/g, (m, k) => c.pick(BANCO[k] || ['']))).replace(/\s+/g, ' ')); }
    return [...out];
  }
  /** Mesmo formato do título de referência, tema novo (para "recriar com outro tema"). */
  function variarTitulo(t, semente = 1) {
    const tipo = tipoDe(t), c = ctx(hash(t + '#' + semente)), p = PADROES[tipo];
    if (!p) return t;
    let novo = t, g = 0; while (novo === t && g++ < 10) novo = cap(c.pick(p).replace(/\{(\w+)\}/g, (m, k) => c.pick(BANCO[k] || [''])));
    return novo;
  }

  /* ---------- SEO ---------- */
  const PARADAS = new Set('a o e é de do da dos das em no na nos nas um uma uns umas para pra por com sem que se você voce seu sua isso esse essa este esta ele ela eles elas mais muito como quando onde qual quem ao aos à às já não nao foi ser ter tem vai ou nem só so cada sobre até ate'.split(' '));
  const HASH = { ese: ['#ese', '#curiosidades', '#shorts'], niveis: ['#niveis', '#dinheiro', '#shorts'], dias: ['#sobrevivencia', '#desafio', '#shorts'], misterio: ['#misterio', '#casosreais', '#shorts'], terror: ['#terror', '#relatos', '#shorts'],
    virada: ['#historiareal', '#empreendedorismo', '#shorts'], dinheiro: ['#dinheiro', '#financas', '#shorts'], lista: ['#curiosidades', '#vocesabia', '#shorts'], versus: ['#versus', '#quemganha', '#shorts'], historia: ['#historia', '#animacao', '#shorts'] };
  function seo(titulo, texto = '', o = {}) {
    const tipo = tipoDe(titulo), c = ctx(hash(titulo + 'seo'));
    const base = limpa(titulo).replace(/\s*[.]$/, '');
    const titulos = [base, base.length < 60 ? base + (tipo === 'ese' ? ' (a resposta assusta)' : tipo === 'misterio' ? ' (até hoje sem resposta)' : ' (fica até o final)') : base,
      tipo === 'ese' ? 'O que aconteceria se ' + sujeito(base, 'ese') + '?' : tipo === 'niveis' ? cap(sujeito(base, 'niveis')) + ': em qual nível você está?' : 'Ninguém te conta isso: ' + base.charAt(0).toLowerCase() + base.slice(1)].map(x => x.slice(0, 100));
    const palavras = semAc(base).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !PARADAS.has(w) && !/(sse|ssem|ria|riam|ndo|aram|eram|ou|ava|ia)$/.test(w));
    const freq = {}; palavras.forEach(w => freq[w] = (freq[w] || 0) + 1);
    const chave = Object.entries(freq).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 8);
    const TAGN = { ese: ['e se', 'o que aconteceria se', 'curiosidades', 'hipoteses'], niveis: ['niveis', 'cada nivel', 'salario', 'vida real'], dias: ['sobrevivencia', 'desafio', 'dias sobrevivendo'], misterio: ['misterio', 'casos reais', 'misterios nao resolvidos'], terror: ['terror', 'relatos de terror', 'historias de terror'], virada: ['historia real', 'do zero ao topo', 'empreendedorismo', 'motivacao'], dinheiro: ['dinheiro', 'financas', 'educacao financeira'], lista: ['curiosidades', 'voce sabia', 'fatos'], versus: ['versus', 'quem ganha', 'comparacao'], historia: ['historia', 'historias animadas'] };
    const tags = [...new Set([semAc(base).replace(/[^a-z0-9\s]/g, '').trim(), ...(TAGN[tipo] || []), ...chave, 'animacao', 'canal dark', 'shorts'])].filter(Boolean).slice(0, 15);
    const frase1 = (texto.split(/(?<=[.!?])\s/)[0] || base).slice(0, 150);
    const descricao = `${frase1}\n\n${c.pick(['Assista até o final e comenta o que você achou.', 'Fica até o final: a última parte muda tudo.', 'Se inscreve para ver a próxima história.'])}\n\n${(HASH[tipo] || HASH.historia).join(' ')}${o.produto ? '\n\n👉 ' + o.produto : ''}`;
    return { titulo: titulos[0], titulos, descricao, tags, thumb: null, tipo };
  }

  U.escritor = { roteiro, tipoDe, sujeito, dominio, ideias, variarTitulo, seo, TIPOS: Object.keys(ESCRITORES) };
})(window.UMBRA = window.UMBRA || {});
