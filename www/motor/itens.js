/**
 * ECLIPSE X1 · Biblioteca de itens (120 objetos de cena)
 * Cada item vira um "adesivo" colorido com borda branca, sombra e flutuação, renderizado uma vez e reaproveitado
 * (rápido no celular). O cérebro escolhe o item sozinho pelas palavras do roteiro.
 */
(function (U) {
  'use strict';
  // [chave, emoji, nome, radicais (sem acento)]
  const L = [
    ['carro', '🚗', 'Carro', 'carro|automovel|veiculo'], ['carro_luxo', '🏎️', 'Carro esportivo', 'ferrari|lamborghini|porsche|carro esportivo|carrao'], ['moto', '🏍️', 'Moto', 'moto\\b|motocicleta|motoboy'],
    ['onibus', '🚌', 'Ônibus', 'onibus'], ['caminhao', '🚚', 'Caminhão', 'caminhao|caminhoneiro|frete'], ['aviao', '✈️', 'Avião', 'aviao|avioes|voo\\b|aeroporto|piloto'], ['helicoptero', '🚁', 'Helicóptero', 'helicoptero'],
    ['foguete', '🚀', 'Foguete', 'foguete|lancamento|nasa'], ['navio', '🚢', 'Navio', 'navio|cruzeiro|transatlantico'], ['barco', '⛵', 'Barco', 'barco|veleiro|jangada|bote'], ['bicicleta', '🚲', 'Bicicleta', 'bicicleta|bike|pedal'],
    ['trem', '🚆', 'Trem', 'trem\\b|ferrovia'], ['ambulancia', '🚑', 'Ambulância', 'ambulancia|samu'], ['viatura', '🚓', 'Viatura', 'viatura|policia|policial|delegacia'],
    ['casa', '🏠', 'Casa', 'casa propria|comprou uma casa|imovel|apartamento'], ['mansao', '🏰', 'Castelo', 'castelo|palacio|reino'], ['hospital', '🏥', 'Hospital', 'hospital|internad'], ['banco', '🏦', 'Banco', 'banco\\b|agencia|emprestimo|financiamento'],
    ['escola', '🏫', 'Escola', 'escola|colegio'], ['fabrica', '🏭', 'Fábrica', 'fabrica|industria|producao'], ['loja', '🏪', 'Loja', 'loja|mercadinho|comercio'], ['igreja', '⛪', 'Igreja', 'igreja|templo|missa'],
    ['tenda', '⛺', 'Barraca', 'barraca|acampamento|acampar'], ['ilha', '🏝️', 'Ilha', 'ilha deserta'], ['vulcao', '🌋', 'Vulcão', 'vulcao|lava|erupcao'], ['montanha', '⛰️', 'Montanha', 'montanha|everest|escalar'],
    ['celular2', '📱', 'Smartphone', 'smartphone|iphone|tela do celular'], ['notebook', '💻', 'Notebook', 'notebook|computador|laptop|programar|programador'], ['camera', '📷', 'Câmera', 'camera|foto|fotografia'], ['video', '🎥', 'Filmadora', 'filmar|gravar|filme|cinema'],
    ['tv', '📺', 'Televisão', 'televisao|\\btv\\b|novela|jornal nacional'], ['microfone', '🎤', 'Microfone', 'microfone|cantar|cantor|podcast|show'], ['fone', '🎧', 'Fone', 'fone|musica|ouvir'], ['game', '🎮', 'Controle', 'videogame|game|jogar|gamer|playstation|xbox'],
    ['robo', '🤖', 'Robô', 'robo|inteligencia artificial|\\bia\\b|maquina pensa'], ['satelite', '🛰️', 'Satélite', 'satelite|gps|orbita'], ['bateria', '🔋', 'Bateria', 'bateria|carregar|energia acabou'], ['tomada', '🔌', 'Tomada', 'tomada|eletricidade|apagao|energia'],
    ['lanterna', '🔦', 'Lanterna', 'lanterna|escuro|apagou a luz'], ['vela', '🕯️', 'Vela', 'vela\\b|velas|ritual'], ['chave', '🔑', 'Chave', 'chave|tranca|fechadura'], ['cadeado', '🔒', 'Cadeado', 'cadeado|trancad|segredo guardado'],
    ['bomba', '💣', 'Bomba', 'bomba|explodiu|explosao|detonar'], ['dinamite', '🧨', 'Dinamite', 'dinamite|pavio'], ['faca', '🔪', 'Faca', 'faca|esfaque'], ['escudo', '🛡️', 'Escudo', 'escudo|proteger|protecao|defesa'],
    ['espada', '⚔️', 'Espadas', 'espada|batalha|guerreiro|guerra'], ['algema', '⛓️', 'Correntes', 'algema|corrente|preso|prisao|cadeia'], ['lupa', '🔍', 'Lupa', 'lupa|investig|pista|detetive|procurar'], ['digital', '🫆', 'Impressão digital', 'impressao digital|digitais'],
    ['documento', '📄', 'Documento', 'documento|contrato|papel|assinatura'], ['envelope', '✉️', 'Carta', 'carta\\b|envelope|bilhete'], ['livro', '📖', 'Livro', 'livro|ler|leitura|biblia'], ['caderno', '📒', 'Caderno', 'caderno|anotou|anotacao|diario'],
    ['mapa', '🗺️', 'Mapa', 'mapa|rota|caminho secreto'], ['bussola', '🧭', 'Bússola', 'bussola|norte|perdido'], ['ampulheta', '⏳', 'Ampulheta', 'ampulheta|tempo acabando|contagem|prazo'], ['calendario', '📅', 'Calendário', 'calendario|aniversario|marcou a data'],
    ['alarme', '⏰', 'Despertador', 'despertador|acordou|acordar|madrugada'], ['sino', '🔔', 'Sino', 'sino|notificacao|avis'], ['megafone', '📢', 'Megafone', 'anuncio|anunciou|gritou|megafone'], ['bandeira', '🚩', 'Bandeira', 'bandeira|alerta vermelho|red flag'],
    ['pizza', '🍕', 'Pizza', 'pizza'], ['hamburguer', '🍔', 'Hambúrguer', 'hamburguer|lanche|fast food|mcdonald'], ['cafe', '☕', 'Café', 'cafe\\b|cafezinho'], ['pao', '🍞', 'Pão', 'pao\\b|padaria'],
    ['maca', '🍎', 'Maçã', 'maca\\b|fruta'], ['comida', '🍽️', 'Prato', 'comida|almoco|jantar|comer|fome'], ['bolo', '🎂', 'Bolo', 'bolo|festa de aniversario'], ['agua2', '💧', 'Gota', 'gota|chuva|suor|lagrima'],
    ['remedio', '💊', 'Remédio', 'remedio|pilula|comprimido|farmacia'], ['seringa', '💉', 'Seringa', 'vacina|injecao|seringa'], ['virus', '🦠', 'Vírus', 'virus|bacteria|doenca|pandemia|infecc'], ['dna', '🧬', 'DNA', 'dna|genetic|gene'],
    ['cerebro', '🧠', 'Cérebro', 'cerebro|mente|pensamento|psicolog|inteligente'], ['coracao2', '🫀', 'Coração real', 'coracao bate|infarto|batimento'], ['osso', '🦴', 'Osso', 'osso|esqueleto'], ['olho', '👁️', 'Olho', 'olho|olhando|vigiando|observ'],
    ['caveira', '💀', 'Caveira', 'caveira|morte|morreu|morto|fatal'], ['fantasma', '👻', 'Fantasma', 'fantasma|assombr|espirito'], ['alien', '👽', 'Alien', 'alien|extraterrestre|\\bet\\b|ovni'], ['disco', '🛸', 'Disco voador', 'disco voador|ovni|nave alien'],
    ['monstro', '👹', 'Monstro', 'monstro|demonio|criatura'], ['aranha', '🕷️', 'Aranha', 'aranha|teia'], ['cobra', '🐍', 'Cobra', 'cobra|serpente|veneno'], ['tubarao', '🦈', 'Tubarão', 'tubarao'],
    ['leao', '🦁', 'Leão', 'leao|leoes|selva'], ['lobo', '🐺', 'Lobo', 'lobo|uivo'], ['cachorro', '🐕', 'Cachorro', 'cachorro|cao\\b|pet'], ['gato', '🐈', 'Gato', 'gato|gatinho'],
    ['dinossauro', '🦖', 'Dinossauro', 'dinossauro|jurassic|t-rex'], ['baleia', '🐋', 'Baleia', 'baleia'], ['polvo', '🐙', 'Polvo', 'polvo'], ['abelha', '🐝', 'Abelha', 'abelha|mel\\b'],
    ['sol2', '☀️', 'Sol', 'sol forte|calor|verao'], ['lua2', '🌙', 'Lua', '\\blua\\b|noite inteira'], ['estrela', '⭐', 'Estrela', 'estrela|fama|famoso'], ['raio', '⚡', 'Raio', 'raio|relampago|choque|eletric'],
    ['fogo', '🔥', 'Fogo', 'fogo|incendio|queimou|em chamas'], ['gelo', '🧊', 'Gelo', 'gelo|congelou|frio extremo'], ['tornado', '🌪️', 'Tornado', 'tornado|furacao|tempestade'], ['onda', '🌊', 'Onda', 'onda|tsunami|mar\\b'],
    ['planeta', '🪐', 'Planeta', 'planeta|saturno|jupiter|marte'], ['terra', '🌎', 'Terra', 'planeta terra|o mundo inteiro|humanidade'], ['arvore', '🌳', 'Árvore', 'arvore|floresta|desmatamento'], ['flor', '🌹', 'Rosa', 'rosa\\b|flor|namorad'],
    ['anel', '💍', 'Anel', 'anel|casamento|noivado|casou'], ['presente', '🎁', 'Presente', 'presente|surpresa|ganhou de'], ['medalha', '🏅', 'Medalha', 'medalha|olimpiada|campeao'], ['dado', '🎲', 'Dado', 'dado\\b|sorte|azar|aposta'],
    ['cassino', '🎰', 'Caça-níquel', 'cassino|caca.niquel|bet\\b|jackpot'], ['carteira', '👛', 'Carteira', 'carteira|bolso vazio'], ['cartao', '💳', 'Cartão', 'cartao|credito|debito|fatura|parcel'], ['saco', '💰', 'Saco de dinheiro', 'fortuna|herdou|heranca|riqueza|tesouro'],
    ['ouro', '🪙', 'Ouro', 'ouro|barra de ouro|garimpo'], ['grafico2', '📊', 'Gráfico', 'estatistica|pesquisa|dados|porcentagem'], ['bolsa', '📉', 'Bolsa caindo', 'crash|bolsa caiu|acoes cairam|recessao'], ['cripto', '₿', 'Bitcoin', 'bitcoin|cripto|blockchain'],
    ['coroa2', '👑', 'Coroa', 'rei\\b|rainha|imperador|trono'], ['oculos', '🕶️', 'Óculos escuros', 'oculos escuros|estilo|marra'], ['terno', '👔', 'Gravata', 'terno|gravata|entrevista de emprego|chefe'], ['tenis', '👟', 'Tênis', 'tenis\\b|correr|maratona'],
    ['mochila', '🎒', 'Mochila', 'mochila|viagem|mochilao'], ['mala', '🧳', 'Mala', 'mala\\b|mudou de pais|intercambio'], ['ferramenta', '🔧', 'Ferramenta', 'ferramenta|consertar|conserto|mecanico'], ['martelo', '🔨', 'Martelo', 'martelo|construir|obra|pedreiro|juiz'],
  ];
  const CACHE = {}, TAM = 220;
  function adesivo(em) {
    if (CACHE[em]) return CACHE[em];
    const c = document.createElement('canvas'); c.width = c.height = TAM + 40; const x = c.getContext('2d');
    const base = document.createElement('canvas'); base.width = base.height = TAM + 40; const b = base.getContext('2d');
    b.font = `${TAM * 0.78}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(em, c.width / 2, c.height / 2 + TAM * 0.04);
    // borda branca de adesivo: silhueta branca em volta (12 direções), sombra e o desenho por cima
    const sil = document.createElement('canvas'); sil.width = sil.height = c.width; const s = sil.getContext('2d');
    s.drawImage(base, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, c.width, c.height);
    x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 8;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.drawImage(sil, Math.cos(a) * 9, Math.sin(a) * 9); if (i === 0) x.shadowColor = 'transparent'; }
    x.drawImage(base, 0, 0);
    return (CACHE[em] = c);
  }
  const POR = {};
  L.forEach(([k, em, nome, rad]) => {
    POR[k] = { em, nome, re: new RegExp(rad) };
    U.objetos.CATALOGO[k] = function (ctx, tema, t, tempo) {
      const k2 = Math.min(1, t * 1.6), pulo = k2 < 1 ? 1 + 0.18 * Math.sin(k2 * Math.PI) : 1, flut = Math.sin((tempo || 0) * 2.2) * 8, giro = Math.sin((tempo || 0) * 1.3) * 0.05;
      const img = adesivo(em), lado = 300 * pulo;
      ctx.save(); ctx.translate(0, flut - 20); ctx.rotate(giro); ctx.c.drawImage(img, -lado / 2, -lado / 2, lado, lado); ctx.restore();
    };
  });
  const semAc = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  /** item mais específico citado na frase (o primeiro da lista que bate) */
  function achar(frase) { const b = semAc(frase); for (const [k] of L) if (POR[k].re.test(b)) return k; return null; }
  // o cérebro passa a usar os itens: troca objetos genéricos pelo item citado na frase
  const NA_MAO = new Set(['celular2', 'cartao', 'chave', 'carteira', 'livro', 'documento', 'cafe', 'microfone', 'remedio', 'lupa', 'envelope', 'caderno', 'mapa', 'anel', 'presente', 'bussola', 'lanterna', 'dado', 'ouro', 'flor', 'pizza', 'hamburguer', 'maca', 'saco', 'ferramenta', 'martelo', 'camera']);
  const GENERICO = new Set([null, undefined, '', 'exclamacao', 'interrogacao', 'relogio', 'globo', 'lampada', 'caixa', 'predio']);
  const planejarOrig = U.cerebro.planejar;
  U.cerebro.planejar = function (roteiro) {
    const cenas = planejarOrig(roteiro);
    cenas.forEach(c => { if (['decisao', 'nivel', 'vs', 'lista', 'numero'].includes(c.layout) || !GENERICO.has(c.objeto)) return;
      const k = achar(c.texto); if (!k) return; if (c.layout === 'titulo' || !c.layout) c.layout = 'boneco_objeto';
      if (NA_MAO.has(k) && c.layout === 'boneco_objeto') { c.segura = k; c.objeto = null; } else c.objeto = k; });
    return cenas;
  };
  U.itens = { emoji: k => (POR[k] && POR[k].em) || k, NA_MAO, LISTA: L.map(([k, em, nome]) => ({ k, em, nome })), achar, adesivo, total: L.length };
})(window.UMBRA = window.UMBRA || {});
