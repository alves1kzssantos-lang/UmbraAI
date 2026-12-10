/** UMBRA Motor — o cérebro: lê o roteiro e decide, cena por cena, pose, objeto, efeito, cenário e
 *  enquadramento. Funciona por regras, offline (porte de cerebro.py). */
(function (U) {
  'use strict';
  const PALAVRAS_POR_SEG = 2.85;
  const semAcento = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // [radicais, pose, objeto, efeito] — a primeira regra que bater vence
  const REGRAS = [
    [/\bol[aá]\b|\boi\b|bem.vind|tchau|at[eé] a pr[oó]xima|se inscrev/, 'acenando', null, 'pop in'],
    [/ser[aá] que|talvez|quem sabe|n[aã]o sei|ningu[eé]m sabe|depende/, 'encolher', 'interrogacao', 'pop in'],
    [/imagina|pensa (r[aá]pido|bem)|reflet|pergunt[ae] a si/, 'mao_queixo', 'lampada', 'elastic'],
    [/orgulh|confian|chefe de|venceu|conseguiu|dono/, 'maos_cintura', null, 'pop in'],
    [/bankrupt|lost|crash|crisis|falen|faliu|quebr|crise|prejuiz|perdeu|perder|divida|caiu|queda|despenc|fracass/, 'triste', 'queda', 'slide in'],
    [/million|billion|money|rich|milho|bilho|lucr|fortuna|rico|riqueza|dinheiro|dolar|reais|vend[ae]u|fatur|ganh/, 'comemorando', 'dinheiro', 'pop in'],
    [/moeda|ouro|tesouro|econom|poupa|invest/, 'apontando', 'moedas', 'bounce'],
    [/cresc|subiu|dispar|sucesso|explod|recorde/, 'comemorando', 'grafico', 'draw-on'],
    [/noise|strange|watch|scream|fear|shadow|danger|ruido|extran|barulho|estranh|observ|grito|medo|sombra|perigo/, 'surpreso', 'exclamacao', 'punch zoom'],
    [/fire|smoke|burn|fuego|humo|fogo|fogueira|fumaca|queim|chama/, 'apontando', 'fogueira', 'pop in'],
    [/shelter|hut|build|refugio|construir|abrigo|cabana|casinha|construi/, 'apontando', 'cabana', 'scale up'],
    [/wood|branch|log|madera|rama|madeira|galho|tronco|lenha/, 'apontando', 'madeira', 'stagger'],
    [/water|bottle|thirst|drink|agua|botella|sed\b|garrafa|sede|beber/, 'triste', 'garrafa', 'bounce'],
    [/idea|invent|discover|plan|ideia|descobr|criou|genial|solucao|inovac|plano/, 'pensando', 'lampada', 'elastic'],
    [/secret|mystery|why|how |secreto|segredo|misterio|ninguem sabe|por que|porque|como /, 'pensando', 'interrogacao', 'pop in'],
    [/choc|incrivel|inacreditavel|absurd|surpre|bizarr|assust/, 'surpreso', 'exclamacao', 'punch zoom'],
    [/carta|baralho/, 'apontando', 'cartas', 'stagger'],
    [/\bgol\b|chute|\bbola\b|chuteira|campinho|futebol/, 'comemorando', 'bola', 'bounce'],
    [/campeao|titulo|trofeu|medalha|vitoria|idolo/, 'comemorando', 'trofeu', 'pop in'],
    [/\bano|\bseculo|decada|\btempo\b|\bhora|\bnoite|\b1[0-9]{3}\b|\b20[0-9]{2}\b/, 'falando', 'relogio', 'fade in'],
    [/empresa|fabrica|predio|escritorio|loja|banco|corpora/, 'apontando', 'predio', 'scale up'],
    [/celular|app|aplicativo|internet|site|rede social|tecnolog|computador|jogo|game|console/, 'apontando', 'celular', 'pop in'],
    [/produto|caixa|entreg|envi|import|export|estoque/, 'apontando', 'caixa', 'pop in'],
    [/mundo|pais|paises|global|planeta|japao|china|eua|brasil|europa|internacional/, 'apontando', 'globo', 'scale up'],
    [/amor|famil|casou|filho|amig|paixao|sonho/, 'feliz', 'coracao', 'pop in'],
    [/correu|fugiu|corr[ea]|rapido|pressa/, 'correndo', null, 'slide in'],
    [/andou|viaj|caminh|mudou|foi para|chegou/, 'andando', null, 'slide in'],
    [/disse|falou|perguntou|respondeu|conversa|socio|parceir|chefe|cliente/, 'conversa', null, 'fade in'],
  ];
  const CENARIOS = [
    [/igreja|culto|altar|missa|catedral|ora[cç][aã]o|pastor\b/, 'igreja'],
    [/academia|treino|muscula|halter|maromb|supino/, 'academia'],
    [/supermercado|mercado|compras|carrinho de compra|prateleira/, 'supermercado'],
    [/aeroporto|avi[aã]o|voo\b|embarque|viagem internacional/, 'aeroporto'],
    [/caf[eé]\b|cafeteria|padaria|barista/, 'cafeteria'],
    [/fazenda|ro[cç]a|celeiro|vaca|planta[cç][aã]o|interior do estado/, 'fazenda'],
    [/quarto|dormir|madrugada|cama|ins[oô]nia|pesadelo/, 'quarto'],
    [/backroom|n[ií]vel 0|liminar|corredor amarel|papel de parede amarel|l[aâ]mpadas? fluoresc/, 'backrooms'],
    [/arca|dil[uú]vio|no[eé]\b|tempestade no mar|barco|navio/, 'arca'],
    [/mar vermelho|o mar se abriu|abriu o mar|atravess(ou|aram) o mar/, 'mar_vermelho'],
    [/egito|fara[oó]|pir[aâ]mide|escravid/, 'egito'],
    [/jerusal[eé]m|bel[eé]m|jeric[oó]|babil[oô]nia|n[ií]nive|betânia|bet[aâ]nia|templo|filisteu|israel|profeta|rei saul|disc[ií]pulo|t[uú]mulo/, 'cidade_antiga'],
    [/hospital|m[eé]dic|enferm|cirurg|uti\b|doen[çc]a|paciente/, 'hospital'],
    [/pris[aã]o|cadeia|pres[oa]\b|cela|penitenci|deten/, 'prisao'],
    [/cassino|aposta|bet\b|roleta|jogo de azar|loteria|ca[çc]a.n[ií]quel/, 'cassino'],
    [/fundo do mar|submarin|mergulh|tubar[aã]o|peixe|coral|abismo/, 'fundo_mar'],
    [/mans[aã]o|pal[aá]cio|herdeir|milion[aá]ri|bilion[aá]ri|luxo/, 'mansao'],
    [/estrada|rodovia|carro|dirigi|viagem de carro|caminhoneiro|acidente/, 'estrada'],
    [/metr[oô]|trem|esta[çc][aã]o|vag[aã]o/, 'metro'],
    [/escola|sala de aula|professor|aluno|prova|faculdade|estud/, 'sala_aula'],
    [/futebol|estadio|\bgol\b|jogador|campeonato|olheiro|chuteira|clube|torcida/, 'estadio'],
    [/zombie|zumbi|apocalip|infectad|morto.vivo/, 'cidade_zumbi'],
    [/beach|island|playa|isla|praia|ilha|mar\b|oceano|naufrag|areia/, 'praia'],
    [/snow|winter|nieve|neve|inverno|frio|gelo|congel|polo/, 'neve'],
    [/deserto|sahara|duna/, 'deserto'],
    [/floresta|selva|mata|acampa|bosque|amazon/, 'floresta'],
    [/espaco|planeta|marte|lua\b|astronaut|foguete/, 'espaco'],
    [/casa|quarto|sala|cozinha|familia/, 'casa'],
    [/empresa|escritorio|trabalho|reuniao|chefe/, 'escritorio'],
    [/cidade|rua|predio|metro/, 'cidade'],
  ];
  const NUMERO = /(?:US\$|R\$|\$)?\s?\d[\d.,]*\s?(?:milh[õo]es|milh[ãa]o|bilh[õo]es|bilh[ãa]o|mil\b|%)?/gi;

  function dividirFrases(texto) {
    texto = texto.trim().replace(/\s+/g, ' ');
    const partes = texto.split(/(?<=[.!?…])\s+/);
    const cenas = []; let buf = '';
    partes.forEach((p, i) => {
      buf = (buf + ' ' + p).trim();
      if (buf.split(' ').length >= 6 || i === partes.length - 1) { cenas.push(buf); buf = ''; }
    });
    if (buf) cenas.push(buf);
    return cenas.filter(Boolean);
  }
  function numeroEmDestaque(frase) {
    for (const m of frase.matchAll(NUMERO)) {
      const bruto = m[0].trim(); const dm = bruto.match(/\d[\d.,]*/); if (!dm) continue;
      const digitos = dm[0].replace(/[.,]+$/, '');
      if (digitos.replace(/\D/g, '').length < 2 && !bruto.includes('%') && !/mil/i.test(bruto)) continue;
      const valor = digitos.length === 4 && /^\d+$/.test(digitos) ? +digitos : parseFloat(digitos.replace(/\./g, '').replace(',', '.'));
      const prefixo = bruto.slice(0, bruto.indexOf(digitos[0])).trim();
      const sufixo = bruto.slice(bruto.indexOf(digitos) + digitos.length).replace(/^[\s,.;:]+|[\s,.;:]+$/g, '');
      return { valor, modelo: digitos, prefixo, sufixo };
    }
    return null;
  }
  function palavraChave(frase, radicais) {
    const m = semAcento(frase).match(radicais); if (!m) return null;
    const ini = m.index;
    for (const w of frase.matchAll(/[\p{L}\p{N}_][\p{L}\p{N}_$%]*/gu)) if (w.index <= ini && ini < w.index + w[0].length + 1) return w[0];
    return null;
  }
  const detectarCenario = texto => { const b = semAcento(texto); for (const [r, n] of CENARIOS) if (r.test(b)) return n; return null; };

  function planejarCena(frase, indice, anterior) {
    const base = semAcento(frase);
    const cena = { texto: frase, pose: 'falando', objeto: null, efeito: 'fade in', layout: 'boneco_objeto', destaque: null, numero: numeroEmDestaque(frase), emocao: null };
    for (const [radicais, pose, objeto, efeito] of REGRAS) {
      if (!radicais.test(base)) continue;
      if (pose === 'conversa') Object.assign(cena, { layout: 'conversa', pose: 'falando', efeito });
      else if (pose === 'feliz') Object.assign(cena, { pose: 'falando', emocao: 'feliz', objeto, efeito });
      else Object.assign(cena, { pose, objeto, efeito });
      const kw = palavraChave(frase, radicais);
      cena.destaque = kw && kw.length > 3 ? kw : null;
      break;
    }
    const vs = frase.match(/^(.{2,40}?)\s+(?:vs\.?|versus|contra|x)\s+(.{2,40}?)[.!?]*$/i);
    const rank = frase.match(/^(?:n[uú]mero|top|#)\s*(\d{1,2})\b|^(\d{1,2})[º°.)]\s/i);
    const NUM = { um: 1, dois: 2, tres: 3, 'três': 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10 };
    const niv = frase.match(/^(?:n[ií]vel|level)\s+(\d{1,2}|um|dois|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez)\b[\s:.,–—-]*(.*)$/i);
    const dec = frase.match(/^(?:voc[eê] decide|o que voc[eê] faria|e voc[eê]|escolha)[^A]*?\bA[,):]\s*(.+?),?\s+ou\s+B[,):]\s*(.+?)[?.!]*$/i);
    if (dec) { cena.layout = 'decisao'; cena.opA = dec[1].trim().slice(0, 40); cena.opB = dec[2].trim().slice(0, 40); cena.objeto = null; }
    else if (niv) { cena.layout = 'nivel'; cena.nivel = +niv[1] || NUM[niv[1].toLowerCase()] || 1; cena.nivelTxt = niv[2].split(/[.!?](\s|$)/)[0].trim().slice(0, 48); }
    else if (vs && !cena.numero) { cena.layout = 'vs'; cena.vs = [vs[1].trim(), vs[2].trim()]; }
    else if (rank) { cena.layout = 'lista'; cena.rank = +(rank[1] || rank[2]); }
    else if (cena.pose === 'andando' || cena.pose === 'correndo') cena.layout = 'travessia';
    else if (cena.numero && cena.layout !== 'conversa') { cena.layout = 'numero'; cena.efeito = 'count-up'; }
    else if (!cena.objeto && cena.layout === 'boneco_objeto') cena.layout = 'titulo';
    if (indice === 0) cena.gancho = true;
    if (frase.includes('?') && !cena.objeto && cena.layout !== 'conversa' && cena.layout !== 'decisao') Object.assign(cena, { objeto: 'interrogacao', pose: 'pensando', layout: 'boneco_objeto' });
    cena.lado = anterior && anterior.lado === 1 ? -1 : 1;
    cena.cenario = detectarCenario(frase) || (anterior || {}).cenario || null;
    if (/\bnoite|madrugada|escure|lua\b|\bnight|dark|noche|oscur/.test(base)) cena.noite = true;
    cena.duracao = Math.max(2.4, frase.split(' ').length / PALAVRAS_POR_SEG + 0.5);
    return cena;
  }
  function planejar(roteiro) {
    const frases = dividirFrases(roteiro);
    const cenas = []; let ant = null;
    frases.forEach((f, i) => { const c = planejarCena(f, i, ant); cenas.push(c); ant = c; });
    // formato "níveis": cada cena depois de um "Nível N" carrega o selo do nível atual
    let nv = null, total = Math.max(0, ...cenas.map(c => c.nivel || 0));
    cenas.forEach(c => { if (c.layout === 'nivel') nv = c.nivel; if (nv) { c.hudNivel = nv; c.hudTotal = Math.max(total, 7); } });
    return cenas;
  }
  U.cerebro = { planejar, dividirFrases, detectarCenario, semAcento, REGRAS, CENARIOS, planejarCena };
})(window.UMBRA = window.UMBRA || {});
