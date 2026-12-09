/**
 * UMBRA · Roteirista (crônicas sociais e financeiras em níveis)
 *
 * O método de roteiro do dono do UMBRA, embutido no app:
 *  - SHORT (45–60 s): gancho visual, desenvolvimento ágil, plot twist, loop infinito;
 *  - LONGO (10–16 min): primeiro o plano (7 níveis, elenco, objeto simbólico, virada); depois do OK,
 *    escreve em blocos de 2 níveis para ter profundidade máxima.
 * Os 20 arquétipos viram personagens desenhados pelo motor.
 * Sem chave de IA, um gerador próprio monta a escalada de níveis com os 5 elementos-âncora.
 */
(function (U) {
  'use strict';
  const SISTEMA = `Você é um roteirista especialista em storytelling viral de altíssima retenção para canais dark no YouTube (Vídeos Longos de 10-16 min e Shorts de 45-60 seg), focado em crônicas sociais, financeiras e comportamentais.

### DIRETRIZES DE ESTILO E TOM DE VOZ
1. Segunda Pessoa ("Você"): coloque o espectador como o protagonista da história.
2. Ritmo cinematográfico e frases curtas: frases diretas, visuais e no tempo presente. Descreva cenas e objetos concretos (ex.: "um pote de sorvete com feijão", "uma luminária de um salário mínimo"). Evite adjetivos vazios ou sermões morais.
3. Ironia fina e crítica social: tom observador, empático e levemente melancólico, revelando as contradições do dinheiro, status e tempo.
4. Dados reais na ficção: misture a história inventada com estatísticas reais e pontuais do Brasil (IBGE, Receita Federal, DIEESE) de forma orgânica. Use apenas dados que você tem segurança que são verdadeiros; se não tiver, não invente número.

### BANCO DE ELENCO (20 ARQUÉTIPOS VIRAIS)
Selecione de 2 a 4 arquétipos, dê nomes comuns brasileiros (ex.: Seu Odair, Dona Neide, Marcinha, Dr. Fausto) e um tique ou frase recorrente para cada um:
Protagonistas: 1 O CLT no Limite; 2 O "Dublê de Rico"; 3 O Recém-Promovido Deslumbrado; 4 O Herdeiro Silencioso; 5 O Aposentado Arrependido; 6 O Empreendedor de Palco.
Gatilhos: 7 O Colega que Sobe Primeiro; 8 O Vizinho da Grama Mais Verde; 9 O Parente Oportunista; 10 O Chefe Microgerenciador; 11 O Sócio Sedutor; 12 O Vendedor de Sonhos.
Âncoras da realidade: 13 O Cônjuge Pé no Chão; 14 O Filho Inocente; 15 O Cobrador/Senhorio Implacável; 16 O Prestador de Serviço Invisível.
Rápidos (Shorts): 17 O Cliente de Chinelo na Loja de Luxo; 18 O Jovem "Investidor" de 20 Anos; 19 O Ex-Colega de Escola; 20 O Observador de Hospital/Velório.

### MODO LONGO (10 a 16 minutos)
1. Gancho (0:00-0:50): comece in media res no Nível 1 (escassez). Apresente a escalada e plante um loop aberto (um segredo chocante do nível máximo).
2. Escalada em 7 níveis: em CADA nível atualize obrigatoriamente 5 elementos: Trabalho/Rotina, Moradia, Transporte, Geladeira/Comida e O "Dia 20" (o dinheiro continua acabando antes do mês por causa da inflação do estilo de vida).
3. Personagens recorrentes: o Gatilho da Inveja (sobe um nível antes de você), a Voz da Razão (enxerga a armadilha antes) e o Objeto Simbólico (ex.: papel preso com ímã na geladeira) que atravessa a história.
4. Clímax e virada: no topo, revele o loop aberto (dívidas, solidão, cheque especial). A linha de chegada nunca para de andar; o protagonista recua um ou dois níveis para viver com paz e sobra.
5. Fechamento circular: volte ao cenário inicial (o ciclo continua para outra pessoa) e termine com uma pergunta reflexiva para comentários.

### MODO SHORT (45 a 60 segundos)
1. Gancho visual (0-3s): frase de impacto ou contraste imediato usando um arquétipo.
2. Desenvolvimento ágil (3-40s): frases ultracurtas, tensão ou ironia entre dois arquétipos.
3. Plot twist (40-55s): inversão de expectativa ou revelação financeira/comportamental.
4. Loop infinito (55-60s): a última frase conecta gramaticalmente com a primeira para gerar replay.

### FORMATO DE SAÍDA PARA O APP
Escreva apenas o texto para narração, fluido, sem rubricas, sem marcação de tempo, sem markdown.
Sempre que começar um nível, a frase deve começar exatamente com "Nível N." (ex.: "Nível 3. Cinco mil reais por mês.") — o app transforma isso no cartão do nível na tela.`;

  /** Os 20 arquétipos, com o personagem desenhado de cada um. */
  const ARQUETIPOS = [
    ['clt', 'O CLT no Limite', 'Seu Odair'], ['duble', 'O Dublê de Rico', 'Rodrigo'], ['promovido', 'O Recém-Promovido Deslumbrado', 'Thiago'], ['herdeiro', 'O Herdeiro Silencioso', 'Seu Bento'],
    ['aposentado', 'O Aposentado Arrependido', 'Seu Valdir'], ['palco', 'O Empreendedor de Palco', 'Brenno'], ['colega', 'O Colega que Sobe Primeiro', 'Marcinha'], ['vizinho', 'O Vizinho da Grama Mais Verde', 'Cleiton'],
    ['parente', 'O Parente Oportunista', 'Tio Jair'], ['chefe', 'O Chefe Microgerenciador', 'Dr. Fausto'], ['socio', 'O Sócio Sedutor', 'Vinícius'], ['vendedor', 'O Vendedor de Sonhos', 'Gerente Paulo'],
    ['conjuge', 'O Cônjuge Pé no Chão', 'Dona Neide'], ['filho', 'O Filho Inocente', 'Pedrinho'], ['cobrador', 'O Cobrador Implacável', 'Seu Amaro'], ['invisivel', 'O Prestador Invisível', 'Jailson'],
    ['chinelo', 'O Cliente de Chinelo', 'Seu Zé'], ['investidor', 'O Jovem Investidor', 'Kauã'], ['excolega', 'O Ex-Colega de Escola', 'Renata'], ['observador', 'O Observador de Hospital', 'Enfermeira Lúcia'],
  ];
  const C = (roupa, calca, cabelo, pele, extra = {}) => ({ estilo: 'cabecudo', roupa, calca, cor_acessorio: cabelo, pele, ...extra });
  const P = { clara: [0.98, 0.8, 0.66], media: [0.86, 0.64, 0.48], morena: [0.66, 0.45, 0.32], negra: [0.45, 0.29, 0.2] };
  const VISUAL = {
    clt: C([0.2, 0.42, 0.75], 'jeans', [0.2, 0.14, 0.1], P.media), duble: C([0.15, 0.15, 0.18], 'preta', [0.1, 0.08, 0.06], P.clara), promovido: C([0.3, 0.55, 0.95], 'bege', [0.4, 0.25, 0.12], P.clara),
    herdeiro: C([0.55, 0.5, 0.42], 'marrom', [0.8, 0.8, 0.82], P.clara), aposentado: C([0.75, 0.68, 0.5], 'marrom', [0.9, 0.9, 0.92], P.media), palco: C([0.95, 0.45, 0.15], 'preta', [0.95, 0.8, 0.3], P.clara),
    colega: C([0.12, 0.68, 0.68], 'preta', [0.45, 0.22, 0.08], P.morena), vizinho: C([0.95, 0.85, 0.2], 'bege', [0.1, 0.08, 0.06], P.negra), parente: C([0.85, 0.3, 0.3], 'jeans', [0.25, 0.2, 0.15], P.media),
    chefe: C([0.3, 0.32, 0.38], 'preta', [0.15, 0.12, 0.1], P.clara), socio: C([0.5, 0.1, 0.18], 'preta', [0.08, 0.06, 0.05], P.morena), vendedor: C([0.13, 0.2, 0.42], 'cinza', [0.3, 0.2, 0.12], P.clara),
    conjuge: C([0.35, 0.65, 0.45], 'jeans', [0.25, 0.14, 0.08], P.morena), filho: C([1, 0.6, 0.2], 'jeans', [0.15, 0.1, 0.06], P.media), cobrador: C([0.4, 0.4, 0.45], 'preta', [0.3, 0.3, 0.32], P.negra),
    invisivel: C([0.95, 0.95, 0.97], 'cinza', [0.08, 0.06, 0.05], P.negra), chinelo: C([0.9, 0.9, 0.85], 'bege', [0.6, 0.6, 0.62], P.morena), investidor: C([0.1, 0.1, 0.12], 'jeans', [0.95, 0.85, 0.4], P.clara),
    excolega: C([0.95, 0.42, 0.62], 'preta', [0.08, 0.06, 0.05], P.negra), observador: C([0.55, 0.8, 0.85], 'branca', [0.3, 0.2, 0.1], P.media),
  };
  ARQUETIPOS.forEach(([k, papel, nome]) => { U.personagem.ELENCO['arq_' + k] = { ...VISUAL[k], nome, papel }; });

  // ---------- pedidos para a IA ----------
  const pedidoShort = tema => `SHORT: ${tema}\nEntregue o roteiro completo agora (45 a 60 segundos, 110 a 150 palavras).`;
  const pedidoPlano = tema => `LONGO: ${tema}\nApresente SOMENTE o plano, em JSON válido, sem texto fora do JSON:
{"titulo":"título do vídeo no padrão viral","objeto":"objeto simbólico","segredo":"o loop aberto do nível máximo","virada":"a virada final",
"elenco":[{"arquetipo":"nome do arquétipo da lista","nome":"nome brasileiro","tique":"frase ou tique recorrente"}],
"niveis":[{"n":1,"faixa":"ex.: R$ 1.518 por mês","resumo":"uma linha"}]}
Use exatamente 7 níveis e de 2 a 4 personagens.`;
  const pedidoBloco = (tema, plano, a, b, anterior) => `LONGO: ${tema}
Plano aprovado (OK): ${JSON.stringify(plano)}
${a === 1 ? 'Escreva o GANCHO (0:00-0:50) e depois os níveis 1 e 2.' : b >= 7 ? `Escreva os níveis ${a} a ${b}, depois o CLÍMAX com a revelação do segredo, a virada e o FECHAMENTO CIRCULAR com a pergunta final.` : `Escreva os níveis ${a} e ${b}.`}
${anterior ? 'Continue exatamente de onde o bloco anterior parou. Últimas frases do bloco anterior: "' + anterior.slice(-400) + '"' : ''}
Cada nível com uns 260 a 340 palavras, atualizando Trabalho, Moradia, Transporte, Geladeira e o "Dia 20". Só o texto de narração.`;

  /** Lê o plano em JSON que a IA devolveu. */
  function lerPlano(txt) { const m = String(txt).match(/\{[\s\S]*\}/); if (!m) return null; try { const p = JSON.parse(m[0]); return p.niveis && p.niveis.length ? p : null; } catch (e) { return null; } }

  /** Escolhe os personagens do vídeo a partir do elenco do plano (ou padrão: protagonista + colega). */
  function elencoDoPlano(plano) {
    const chave = nome => { const t = String(nome || '').toLowerCase(); const a = ARQUETIPOS.find(([, papel]) => t.includes(papel.toLowerCase().replace(/^o /, '').split(' ')[0].toLowerCase()) || t.includes(papel.toLowerCase())); return a ? 'arq_' + a[0] : null; };
    const ks = ((plano && plano.elenco) || []).map(e => chave(e.arquetipo)).filter(Boolean);
    const prot = ks.find(k => ['arq_clt', 'arq_duble', 'arq_promovido', 'arq_herdeiro', 'arq_aposentado', 'arq_palco'].includes(k)) || 'arq_clt';
    const outro = ks.find(k => k !== prot) || 'arq_colega';
    return [prot, outro];
  }

  // ---------- gerador próprio (sem IA) ----------
  const FAIXAS = ['Um salário mínimo', 'Dois mil e quinhentos por mês', 'Cinco mil por mês', 'Dez mil por mês', 'Vinte mil por mês', 'Cinquenta mil por mês', 'Cem mil por mês'];
  const ANCORAS = {
    trabalho: ['Você bate ponto às sete e almoça marmita fria no depósito.', 'Você virou assistente e ganhou um crachá com foto.', 'Você é analista. O chefe manda mensagem domingo à noite pedindo algo rapidinho.', 'Você é coordenador. Agora são três reuniões para decidir uma.', 'Você é gerente. Seu celular vibra até no banho.', 'Você é diretor. Sua agenda tem cor para tudo, menos para você.', 'Você é sócio. Não tem mais chefe. Tem conselho.'],
    moradia: ['Você mora num quarto e sala com infiltração em formato de mapa.', 'Você aluga um apartamento com portaria. O porteiro sabe seu nome.', 'Você financia um apartamento em trinta anos. Tem varanda gourmet que ninguém usa.', 'Você muda para um condomínio com academia. Vai duas vezes.', 'Você compra uma casa com piscina. Quem mais usa é o piscineiro.', 'Você tem casa na praia. Vai no feriado e fica no notebook.', 'Você tem três imóveis e nenhum lugar onde se sente em casa.'],
    transporte: ['Você pega dois ônibus e um trem lotado.', 'Você compra uma moto usada em quarenta e oito vezes.', 'Você troca por um carro popular. O IPVA chega em janeiro.', 'Você pega um SUV. O seguro custa um salário mínimo.', 'Você troca de carro todo ano para não parecer que caiu.', 'Você tem motorista. Passa o trajeto respondendo e-mail.', 'Você anda de helicóptero e ainda chega atrasado no aniversário do filho.'],
    geladeira: ['Na geladeira, um pote de sorvete com feijão dentro.', 'Na geladeira, iogurte de marca, só às vezes.', 'Na geladeira, cerveja importada e marmita congelada.', 'Você come fora quatro vezes por semana. A geladeira tem só água com gás.', 'Você contrata cozinheira e come de pé, olhando o celular.', 'Você paga um nutricionista para lembrar de comer.', 'A geladeira é de inox, enorme, e quase vazia.'],
    dia20: ['No dia vinte, você conta moedas para a passagem.', 'No dia vinte, o cartão já está no limite.', 'No dia vinte, você descobre que o parcelamento tem juros.', 'No dia vinte, você usa o cheque especial, mas chama de colchão.', 'No dia vinte, a fatura tem mais páginas que um livro.', 'No dia vinte, o contador liga. Nunca é boa notícia.', 'No dia vinte, o dinheiro não acaba. Acaba o tempo.'],
  };
  function offline(tema, modo) {
    const t = String(tema || 'Sua vida em cada nível de salário').trim();
    if (U.escritor) return U.escritor.roteiro(t, { longo: modo === 'longo', minutos: modo === 'longo' ? 8 : 1 });
    if (modo === 'short') { const tm = t.replace(/[.!?]+$/, ''), tl = tm.charAt(0).toLowerCase() + tm.slice(1);
      return [`${tm}.`, `Parece uma história comum. Não é.`, `O Rodrigo vê primeiro e já tira o celular do bolso.`, `Ele posta, comenta, compara.`, `Parcela o que não precisa em quarenta e oito vezes, só para não ficar para trás.`,
        `Do outro lado da rua, o Seu Zé observa de chinelo.`, `Não posta nada. Não parcela nada.`, `No dia vinte, o cartão do Rodrigo trava no mercado.`, `O Seu Zé paga a conta dele. À vista.`,
        `Porque quem parece rico nem sempre é. E quem é rico quase nunca parece.`, `E tudo isso começou porque alguém viu ${tl}.`].join(' '); }
    const out = [`${t}.`, `Você começa no Nível 1. E existe um segredo no último nível que quase ninguém conta.`,
      `Presa na geladeira por um ímã, tem uma folha de caderno com uma meta escrita à mão.`];
    for (let i = 0; i < 7; i++) {
      out.push(`Nível ${i + 1}. ${FAIXAS[i]}.`, ANCORAS.trabalho[i], ANCORAS.moradia[i], ANCORAS.transporte[i], ANCORAS.geladeira[i], ANCORAS.dia20[i]);
      if (i < 6) out.push(i % 2 ? 'A Marcinha já subiu de nível. Você risca a meta do papel e escreve outra.' : 'Dona Neide abre a planilha e só pergunta: sobrou quanto?');
    }
    out.push('Aqui está o segredo do último nível. A linha de chegada anda junto com você.', 'Quanto mais você ganha, mais caro fica continuar onde está.',
      'Então você faz o que ninguém faz. Você desce dois níveis. De propósito.', 'Vende o carro do status. Devolve a casa grande. Recupera os domingos.',
      'O papel na geladeira agora diz uma palavra só: chega.', 'Em algum quarto e sala, alguém conta moedas no dia vinte e cola uma meta na geladeira.',
      'E você, em que nível está? E com quanto diria chega?');
    return out.join(' ');
  }

  U.roteirista = { SISTEMA, ARQUETIPOS, pedidoShort, pedidoPlano, pedidoBloco, lerPlano, elencoDoPlano, offline };
})(window.UMBRA = window.UMBRA || {});
