/* UMBRA Studio — modelos virais prontos. Cada modelo sorteia um roteiro do banco (sem IA), narra,
 * cronometra cada parte pela voz (com pausas para roleta, contagem e revelação) e anima tudo no canvas. */
(function (G) {
  'use strict';
  const US = G.US, E = US.ease, P = US.prog, $ = id => document.getElementById(id);
  const TAU = Math.PI * 2;

  /* ================= bancos de roteiro ================= */
  const MENTAL = [
    { gancho: 'Eu vou ler a sua mente em trinta segundos.', passos: ['Pense em um número de um a dez.', 'Multiplique esse número por nove.', 'Se o resultado tiver dois dígitos, some os dois.', 'Agora tire cinco desse número.', 'Transforme o número em letra: um é A, dois é B, três é C.', 'Pense em um país que começa com essa letra.', 'Agora pense em um animal grande que começa com a letra E.', 'E qual é a cor desse animal?'], revela: 'Um elefante cinza na Dinamarca? Mas não existe elefante na Dinamarca!', grande: 'ELEFANTE CINZA', sub: 'na Dinamarca' },
    { gancho: 'Faz essa conta comigo e eu adivinho o resultado.', passos: ['Pense em qualquer número.', 'Multiplique esse número por dois.', 'Agora some dez.', 'Divida tudo por dois.', 'E tire o número que você pensou no começo.'], revela: 'O seu resultado é cinco. Sempre cinco.', grande: '5', sub: 'acertei?' },
    { gancho: 'Responde rápido, sem pensar muito.', passos: ['Quanto é um mais um?', 'Dois mais dois?', 'Quatro mais quatro?', 'Oito mais oito?', 'Dezesseis mais dezesseis?', 'Agora rápido: pense em uma ferramenta e numa cor.'], revela: 'Você pensou num martelo vermelho, não foi?', grande: 'MARTELO VERMELHO', sub: 'a maioria pensa nele' },
    { gancho: 'Esse teste engana quase todo mundo.', passos: ['Pense em um número de dois algarismos.', 'Os dois algarismos têm que ser ímpares.', 'E eles têm que ser diferentes.', 'O número tem que estar entre um e cinquenta.'], revela: 'Você pensou no trinta e sete.', grande: '37', sub: 'o número mais escolhido' },
    { gancho: 'Duvido você não cair nessa.', passos: ['Pense numa verdura.', 'Agora pense num número de um a cinco.', 'Fala o número em voz alta, rápido.'], revela: 'Cenoura e o número três. Acertei?', grande: 'CENOURA', sub: 'e o número 3' },
  ];
  const MONSTROS = {
    palhaco: { g: 'o', nome: 'Palhaço', cor: '#ef4444', hist: [['O palhaço sorri no fim do corredor.', 'Você ouve uma risada baixinha atrás da porta.', 'As luzes da casa começam a piscar.', 'Os passos dele estão cada vez mais perto.', 'Ele já sabe onde você está.'], ['Um balão vermelho aparece na sua janela.', 'Ninguém da sua rua comprou aquele balão.', 'Uma música de circo começa a tocar sozinha.', 'Ele está subindo a escada agora.', 'Não olhe para trás.']] },
    boneca: { g: 'a', nome: 'Boneca', cor: '#f472b6', hist: [['A boneca estava na estante quando você dormiu.', 'Quando você acordou, ela estava na sua cama.', 'Os olhos dela seguem você pelo quarto.', 'À meia-noite ela pisca pela primeira vez.', 'E agora ela quer brincar.'], ['Alguém deixou uma boneca na sua porta.', 'Ela tem o seu nome bordado no vestido.', 'Você jogou ela no lixo.', 'Mas hoje cedo ela estava de volta no sofá.', 'Sorrindo para você.']] },
    lobisomem: { g: 'o', nome: 'Lobisomem', cor: '#a16207', hist: [['A lua cheia apareceu mais cedo hoje.', 'Os cachorros da rua pararam de latir.', 'Algo arranha a parede de fora da casa.', 'Você ouve um uivo bem embaixo da sua janela.', 'Ele sentiu o seu cheiro.']] },
    vampiro: { g: 'o', nome: 'Vampiro', cor: '#b91c1c', hist: [['Um homem pálido bate na sua porta à meia-noite.', 'Ele pede para entrar, bem educado.', 'Você percebe que ele não aparece no espelho.', 'Você falou que sim sem pensar.', 'Agora ele está na sua sala.']] },
    zumbi: { g: 'o', nome: 'Zumbi', cor: '#65a30d', hist: [['O rádio avisa: fiquem dentro de casa.', 'Lá fora, alguém anda torto pela calçada.', 'Ele para e vira a cabeça na sua direção.', 'Depois dele vêm outros dez.', 'E a sua porta não tem tranca.']] },
    fantasma: { g: 'o', nome: 'Fantasma', cor: '#93c5fd', hist: [['A temperatura do quarto caiu de repente.', 'A sua respiração vira fumaça.', 'Uma voz sussurra o seu nome no escuro.', 'A porta do armário abre sozinha.', 'Tem alguém olhando de dentro dele.']] },
    sombra: { g: 'o', nome: 'Homem-sombra', cor: '#7c3aed', hist: [['Você acorda às três da manhã e não consegue se mexer.', 'No canto do quarto tem uma sombra alta.', 'Ela não tem rosto, só dois olhos brilhando.', 'A cada piscada ela chega mais perto.', 'Ela está do lado da sua cama.']] },
    mumia: { g: 'a', nome: 'Múmia', cor: '#d6d3d1', hist: [['O museu fechou e você ficou lá dentro.', 'Um sarcófago antigo começou a tremer.', 'A tampa de pedra caiu no chão.', 'Uma mão enrolada em faixas saiu lá de dentro.', 'E agora ela está procurando você.']] },
    mascarado: { g: 'o', nome: 'Mascarado do Lago', cor: '#e5e7eb', hist: [['O acampamento à beira do lago estava vazio.', 'Na água parada, uma máscara de madeira boiava.', 'Atrás das árvores, um galho estalou.', 'A lanterna piscou e apagou.', 'Ele saiu do lago e veio andando devagar.']] },
    sorriso: { g: 'a', nome: 'Menina do Sorriso', cor: '#fda4af', hist: [['Chegou uma mensagem de um número sem nome.', 'Era só uma foto: uma menina sorrindo demais.', 'Você apagou. A foto voltou.', 'Agora o sorriso dela está maior.', 'E a última foto foi tirada da sua janela.']] },
    espantalho: { g: 'o', nome: 'Espantalho', cor: '#f59e0b', hist: [['Na fazenda do seu avô tem um espantalho velho.', 'Hoje ele estava virado para a casa.', 'De noite, o milharal começou a balançar sem vento.', 'O poste do espantalho amanheceu vazio.', 'Tem palha no corredor da sua casa.']] },
  };
  /* personagens que o usuário adiciona (nome + imagem), guardados neste celular */
  const MEUS_K = 'umbra-roleta-meus', ROLETA_K = 'umbra-roleta-cfg';
  const lerJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  let MEUS = lerJ(MEUS_K, []); const IMGS = {};
  const roletaCfg = () => lerJ(ROLETA_K, { so: false, menino: true });
  function guardarMeus() { try { localStorage.setItem(MEUS_K, JSON.stringify(MEUS)); return true; } catch (e) { US.app.toast('Sem espaço para guardar mais personagens.', true); return false; } }
  /** dados de um personagem da roleta: dos que vêm no app ou dos do usuário (id começa com u:) */
  function info(id) {
    if (String(id).startsWith('u:')) { const p = MEUS.find(x => 'u:' + x.id === id); return p ? { g: p.g || 'o', nome: p.nome, cor: '#ef4444', hist: p.hist && p.hist.length ? [p.hist] : [], meu: p } : { ...MONSTROS.sombra }; }
    return MONSTROS[id] || MONSTROS.sombra;
  }
  function imagemDe(p) { if (!IMGS[p.id]) { const im = new Image(); im.src = p.img; IMGS[p.id] = im; } return IMGS[p.id]; }
  const art = M => (M.g === 'a' ? 'a' : 'o');
  const MENINOS = ['Pedrinho', 'Chico', 'Joãozinho', 'Lucas', 'Davi'];
  function historiaMenino(r, M) {
    const n = US.pick(r, MENINOS), q = `${art(M)} ${M.nome}`;
    return [`O ${n} estava sozinho em casa naquela noite.`, `No jornal, avisaram que ${q} foi vist${art(M)} no bairro.`, 'De repente, a luz do corredor apagou.', 'Alguém bateu três vezes na porta.', `O ${n} olhou pelo olho mágico. Era ${q}.`];
  }
  const PORTAS = [
    { gancho: 'Escolha uma porta e veja o seu destino.', abre: ['Porta um: um baú cheio de ouro. Você ficou rico.', 'Porta dois: um leão com fome. Boa sorte.', 'Porta três: uma passagem para qualquer país do mundo, de graça.'], cores: ['#fbbf24', '#ef4444', '#38bdf8'], icones: ['ouro', 'leao', 'aviao'] },
    { gancho: 'Só uma dessas portas te salva.', abre: ['Porta um: um quarto cheio de aranhas.', 'Porta dois: a saída. Você está livre.', 'Porta três: um quarto que enche de água.'], cores: ['#a3e635', '#34d399', '#3b82f6'], icones: ['aranha', 'saida', 'agua'] },
    { gancho: 'Escolha com cuidado. Não dá para voltar.', abre: ['Porta um: um milhão de reais, mas você nunca mais usa celular.', 'Porta dois: viajar no tempo uma única vez.', 'Porta três: ler a mente das pessoas por um dia.'], cores: ['#22c55e', '#a78bfa', '#f472b6'], icones: ['dinheiro', 'relogio', 'olho'] },
  ];
  const QUIZ = [
    ['Qual é o maior planeta do Sistema Solar?', ['Saturno', 'Júpiter', 'Terra', 'Netuno'], 1], ['Quantos ossos tem o corpo de um adulto?', ['206', '180', '250', '312'], 0],
    ['Qual é o maior oceano do mundo?', ['Atlântico', 'Índico', 'Pacífico', 'Ártico'], 2], ['Qual animal é o maior do mundo?', ['Elefante', 'Tubarão-baleia', 'Girafa', 'Baleia-azul'], 3],
    ['Quantos lados tem um hexágono?', ['Cinco', 'Seis', 'Sete', 'Oito'], 1], ['Qual é a capital da Austrália?', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 2],
    ['Qual é o símbolo químico do ouro?', ['Au', 'Ag', 'Go', 'Or'], 0], ['Quantos minutos tem um dia?', ['1.440', '1.200', '2.400', '960'], 0],
    ['Qual é o rio mais extenso do Brasil inteiro, de ponta a ponta?', ['São Francisco', 'Amazonas', 'Paraná', 'Tietê'], 1], ['Em que continente fica o Egito?', ['Ásia', 'Europa', 'África', 'Oceania'], 2],
    ['Qual é o planeta mais perto do Sol?', ['Vênus', 'Marte', 'Mercúrio', 'Terra'], 2], ['Quantas patas tem uma aranha?', ['Seis', 'Oito', 'Dez', 'Doze'], 1],
    ['Qual é o metal líquido em temperatura ambiente?', ['Mercúrio', 'Chumbo', 'Prata', 'Alumínio'], 0], ['Quem pintou a Mona Lisa?', ['Van Gogh', 'Picasso', 'Leonardo da Vinci', 'Michelangelo'], 2],
    ['Quantos jogadores um time de futebol tem em campo?', ['Dez', 'Onze', 'Doze', 'Nove'], 1], ['Qual é o maior país do mundo em área?', ['China', 'Canadá', 'Brasil', 'Rússia'], 3],
    ['Qual gás as plantas soltam na fotossíntese?', ['Oxigênio', 'Gás carbônico', 'Hélio', 'Nitrogênio'], 0], ['Quantos dentes tem um adulto, com os sisos?', ['28', '32', '30', '36'], 1],
    ['Qual é a língua oficial do Brasil?', ['Espanhol', 'Português', 'Inglês', 'Tupi'], 1], ['Qual é o animal terrestre mais rápido?', ['Leão', 'Guepardo', 'Cavalo', 'Antílope'], 1],
  ];
  const FATOS = [
    'O coração humano bate cerca de cem mil vezes por dia.', 'O polvo tem três corações e sangue azul.', 'O mel guardado do jeito certo pode durar milhares de anos sem estragar.',
    'Um dia em Vênus é mais longo que um ano em Vênus.', 'As formigas não dormem do jeito que a gente dorme: elas tiram centenas de cochilos curtos.', 'Os flamingos são cor-de-rosa por causa do que comem.',
    'A Torre Eiffel fica mais alta no verão, porque o ferro estica com o calor.', 'Um raio é cinco vezes mais quente que a superfície do Sol.', 'As bananas são levemente radioativas.',
    'Você não consegue respirar e engolir ao mesmo tempo.', 'O olho do avestruz é maior que o cérebro dele.', 'A Lua se afasta da Terra cerca de quatro centímetros por ano.',
    'As vacas têm melhores amigas e ficam estressadas quando são separadas.', 'Tubarões existem há mais tempo que as árvores.', 'A língua de uma baleia-azul pode pesar tanto quanto um elefante.',
  ];
  const DIFERENTE = [['O', 'Q'], ['6', '9'], ['M', 'N'], ['b', 'd'], ['E', 'F'], ['8', 'B'], ['W', 'V'], ['5', 'S'], ['p', 'q'], ['u', 'v']];

  /* ================= montagem do plano ================= */
  const nPal = t => String(t || '').split(/\s+/).filter(Boolean).length;
  function cronometrar(segs, narr) {
    const all = narr.palavras || []; let wi = 0, cur = 0.3; const faixas = [], palavras = [];
    segs.forEach(s => {
      const ws = all.slice(wi, wi + nPal(s.texto)); wi += ws.length; s.ini = cur;
      if (ws.length) {
        const a = Math.max(0, ws[0].ini - 0.05), prox = all[wi], b = prox ? Math.min(prox.ini, ws[ws.length - 1].fim + 0.25) : (narr.buffer ? narr.buffer.duration : ws[ws.length - 1].fim + 0.2), d = Math.max(0.3, b - a);
        if (narr.buffer) faixas.push({ buffer: narr.buffer, em: cur, de: a, dur: d });
        ws.forEach(w => palavras.push({ w: w.w, ini: w.ini - a + cur, fim: w.fim - a + cur })); cur += d;
      }
      s.falaFim = cur; cur += s.pausa || 0; s.fim = cur;
    });
    return { faixas, palavras, dur: cur + 0.4 };
  }
  const seg = (texto, cena, extra = {}) => ({ texto, cena, pausa: 0.15, ...extra });

  const MODELOS = [
    {
      id: 'mentalista', nome: 'Mentalista', desc: 'Lê a mente de quem assiste', cor: '#a78bfa', legenda: 'neon',
      roteiro(r) {
        const m = US.pick(r, MENTAL), segs = [seg(m.gancho, 'abre', { pausa: 0.3 })];
        m.passos.forEach((p, i) => segs.push(seg(p, 'passo', { n: i + 1, total: m.passos.length, pausa: 1.6, sons: [{ nome: 'tick', em: 'fala', n: 3, cada: 0.5 }] })));
        segs.push(seg('', 'suspense', { pausa: 1.6, sons: [{ nome: 'riser', em: 0 }] }));
        segs.push(seg(m.revela, 'revela', { pausa: 1.2, grande: m.grande, sub: m.sub, sons: [{ nome: 'boom', em: 0 }] }));
        segs.push(seg('Acertei? Comenta aqui embaixo.', 'fim', { pausa: 1.4 }));
        return { titulo: 'Mentalista: ' + m.grande.toLowerCase(), segs };
      },
    },
    {
      id: 'roleta', nome: 'Roleta de terror', desc: 'Gira, sorteia um monstro e conta a história', cor: '#ef4444', legenda: 'tremor',
      roteiro(r) {
        const cfg = roletaCfg(), meus = MEUS.map(p => 'u:' + p.id), so = cfg.so && meus.length >= 2;
        const ids = US.embaralhar(r, (so ? US.embaralhar(r, meus) : [...US.embaralhar(r, meus).slice(0, 4), ...US.embaralhar(r, Object.keys(MONSTROS))]).slice(0, 8));
        const alvo = ids[Math.floor(r() * ids.length)], M = info(alvo), hist = !M.hist.length || (cfg.menino !== false && r() < 0.5) ? historiaMenino(r, M) : US.pick(r, M.hist);
        const segs = [seg('Gire a roleta do terror. O monstro que sair vai atrás de você hoje.', 'roleta0', { pausa: 0.2 }), seg('', 'gira', { pausa: 5.2, sons: [{ nome: 'whoosh', em: 0 }] }),
          seg(`Você tirou ${art(M)} ${M.nome}.`, 'saiu', { pausa: 0.5, sons: [{ nome: 'boom', em: 0 }, { nome: 'grito', em: 0.15 }] })];
        hist.forEach((h, i) => segs.push(seg(h, 'historia', { k: i, total: hist.length, pausa: 0.5, sons: i === 0 ? [{ nome: 'drone', em: 0 }] : [{ nome: i % 2 ? 'passos' : 'coracao', em: 0 }] })));
        segs.push(seg('', 'susto', { pausa: 1.2, sons: [{ nome: 'grito', em: 0 }, { nome: 'boom', em: 0 }] }));
        segs.push(seg('Qual monstro saiu para você? Comenta e gira de novo.', 'fim', { pausa: 1.2 }));
        return { titulo: 'Roleta do terror: ' + M.nome, segs, ids, alvo };
      },
    },
    {
      id: 'portas', nome: 'Escolha a porta', desc: 'Três portas, um destino', cor: '#fbbf24', legenda: 'karaoke',
      roteiro(r) {
        const p = US.pick(r, PORTAS), segs = [seg(p.gancho, 'portas', { pausa: 0.2 }), seg('Você tem três segundos.', 'conta', { pausa: 3.2, sons: [{ nome: 'tick', em: 'fala', n: 3, cada: 1 }] })];
        p.abre.forEach((a, i) => segs.push(seg(a, 'abre', { porta: i, pausa: 0.6, sons: [{ nome: 'whoosh', em: 0 }, { nome: i === 1 ? 'ding' : 'pop', em: 0.4 }] })));
        segs.push(seg('Qual porta você escolheu? Comenta o número.', 'fim', { pausa: 1.2 }));
        return { titulo: 'Escolha a porta', segs, p };
      },
    },
    {
      id: 'quiz', nome: 'Quiz relâmpago', desc: 'Cinco perguntas com tempo', cor: '#34d399', legenda: 'caixa',
      roteiro(r) {
        const qs = US.embaralhar(r, QUIZ).slice(0, 5), segs = [seg('Só gênio acerta as cinco. Você tem quatro segundos em cada.', 'quiz0', { pausa: 0.3 })];
        qs.forEach((q, i) => { segs.push(seg(`Pergunta ${i + 1}. ${q[0]}`, 'pergunta', { q, n: i + 1, pausa: 4, sons: [{ nome: 'tick', em: 'fala', n: 4, cada: 1 }] })); segs.push(seg(`Resposta: ${q[1][q[2]]}.`, 'resposta', { q, n: i + 1, pausa: 0.5, sons: [{ nome: 'ding', em: 0 }] })); });
        segs.push(seg('Quantas você acertou? Fala nos comentários.', 'fim', { pausa: 1.2 }));
        return { titulo: 'Quiz relâmpago', segs };
      },
    },
    {
      id: 'top5', nome: 'Top 5 você sabia', desc: 'Contagem regressiva de fatos', cor: '#38bdf8', legenda: 'pop',
      roteiro(r) {
        const fs = US.embaralhar(r, FATOS).slice(0, 5), segs = [seg('Cinco fatos que parecem mentira, mas são verdade.', 'top0', { pausa: 0.2 })];
        fs.forEach((f, i) => segs.push(seg(`Número ${5 - i}. ${f}`, 'fato', { n: 5 - i, f, pausa: 0.7, sons: [{ nome: 'whoosh', em: 0 }] })));
        segs.push(seg('Qual desses você não sabia? Comenta.', 'fim', { pausa: 1.2 }));
        return { titulo: 'Top 5 fatos', segs };
      },
    },
    {
      id: 'diferente', nome: 'Ache o diferente', desc: 'Teste de visão em 3 fases', cor: '#f472b6', legenda: 'contorno',
      roteiro(r) {
        const pares = US.embaralhar(r, DIFERENTE).slice(0, 3), segs = [seg('Só um por cento das pessoas acha o diferente em cinco segundos.', 'dif0', { pausa: 0.2 })];
        pares.forEach((par, i) => { const lado = 5 + i * 2, alvo = Math.floor(r() * lado * lado); segs.push(seg(`Fase ${i + 1}. Ache o ${par[1]}.`, 'grade', { par, lado, alvo, fase: i + 1, pausa: 5, sons: [{ nome: 'tick', em: 'fala', n: 5, cada: 1 }] })); segs.push(seg('Achou?', 'achou', { par, lado, alvo, fase: i + 1, pausa: 0.6, sons: [{ nome: 'ding', em: 0 }] })); });
        segs.push(seg('Em quantas fases você achou? Comenta.', 'fim', { pausa: 1.2 }));
        return { titulo: 'Ache o diferente', segs };
      },
    },
  ];
  const PORID = Object.fromEntries(MODELOS.map(m => [m.id, m]));

  /** monta tudo: roteiro → narração → tempos → sons. Sem narrar = tempos estimados (prévia). */
  async function preparar(mod, semente, o = {}) {
    const r = US.rng(semente), R = mod.roteiro(r), texto = R.segs.map(s => s.texto).filter(Boolean).join(' ');
    const narr = o.narrar ? await US.narrar(texto, o) : { buffer: null, palavras: US.estimar(texto) };
    const tl = cronometrar(R.segs, narr);
    const sons = [];
    R.segs.forEach(s => (s.sons || []).forEach(x => { const base = x.em === 'fala' ? s.falaFim : s.ini + (x.em || 0); for (let i = 0; i < (x.n || 1); i++) sons.push({ nome: x.nome, em: base + i * (x.cada || 0) }); }));
    return { mod, R, semente, palavras: tl.palavras, faixasVoz: tl.faixas, dur: tl.dur, sons, fonteVoz: narr.fonte || 'Prévia', r: US.rng(semente + 7) };
  }
  async function audioDe(pl) {
    const fx = [];
    for (const s of pl.sons) { try { const b = await US.sfx(s.nome); fx.push({ buffer: b, em: s.em, vol: s.nome === 'drone' ? 0.5 : s.nome === 'tick' ? 0.45 : 0.75 }); } catch (e) { /* sem som */ } }
    return US.mixar(pl.dur, [...pl.faixasVoz.map(f => ({ ...f, vol: 1 })), ...fx]);
  }

  /* ================= desenho ================= */
  const agora = (pl, t) => { const s = pl.R.segs; for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].ini) return [s[i], i]; return [s[0], 0]; };
  function fundo(ctx, W, H, c1, c2, t, estilo) {
    const g = ctx.createRadialGradient(W / 2, H * 0.38, 0, W / 2, H * 0.45, Math.max(W, H) * 0.8); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (estilo === 'estrelas' || estilo === 'poeira') {
      const rr = US.rng(42); ctx.save();
      for (let i = 0; i < 90; i++) { const x = rr() * W, y = (rr() * H + (estilo === 'poeira' ? -t * 20 * (0.5 + rr()) : 0) + H) % H, a = 0.2 + 0.6 * Math.abs(Math.sin(t * (0.5 + rr()) + i)); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, (0.6 + rr() * 1.8) * W / 1080, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }
  const S = (W, H) => Math.min(W, H) / 1080;
  function titulo(ctx, W, H, txt, y, tam, cor, k = 1) { ctx.save(); ctx.globalAlpha = US.clamp(k); ctx.translate(W / 2, y); const e = 0.8 + 0.2 * E.back(US.clamp(k)); ctx.scale(e, e); US.textoBloco(ctx, txt, 0, 0, W * 0.84, tam, { fonte: 'Anton, Impact, sans-serif', peso: 400, caixa: true, cor, contorno: tam * 0.12, sombra: 'rgba(0,0,0,.6)' }); ctx.restore(); }
  function anel(ctx, x, y, raio, k, cor, larg) { ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = larg; ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(x, y, raio, 0, TAU); ctx.stroke(); ctx.strokeStyle = cor; ctx.shadowColor = cor; ctx.shadowBlur = larg * 2; ctx.beginPath(); ctx.arc(x, y, raio, -Math.PI / 2, -Math.PI / 2 + TAU * US.clamp(k)); ctx.stroke(); ctx.restore(); }

  /* monstro estilizado (silhueta + olhos) */
  function monstro(ctx, id, x, y, tam, brilho = 1, t = 0) {
    const M = info(id); if (M.meu) return desenharMeu(ctx, M, x, y, tam, brilho, t);
    ctx.save(); ctx.translate(x, y); const s = tam / 100;
    ctx.scale(s, s); ctx.fillStyle = '#050507'; ctx.strokeStyle = M.cor; ctx.lineWidth = 3;
    ctx.shadowColor = M.cor; ctx.shadowBlur = 25 * brilho;
    ctx.beginPath();
    if (id === 'palhaco') { ctx.arc(0, -10, 42, 0, TAU); ctx.moveTo(-60, -30); ctx.arc(-48, -30, 16, 0, TAU); ctx.moveTo(64, -30); ctx.arc(48, -30, 16, 0, TAU); }
    else if (id === 'lobisomem') { ctx.moveTo(-45, 40); ctx.lineTo(-50, -20); ctx.lineTo(-40, -70); ctx.lineTo(-20, -40); ctx.lineTo(20, -40); ctx.lineTo(40, -70); ctx.lineTo(50, -20); ctx.lineTo(45, 40); ctx.lineTo(0, 55); ctx.closePath(); }
    else if (id === 'vampiro') { ctx.moveTo(-70, 60); ctx.lineTo(-40, -10); ctx.arc(0, -15, 38, Math.PI, 0); ctx.lineTo(70, 60); ctx.lineTo(30, 20); ctx.lineTo(0, 40); ctx.lineTo(-30, 20); ctx.closePath(); }
    else if (id === 'fantasma') { ctx.moveTo(-45, 60); ctx.lineTo(-45, -10); ctx.arc(0, -10, 45, Math.PI, 0); ctx.lineTo(45, 60); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(45 - i * 22.5 - 11, 60 + (i % 2 ? -14 : 14) + Math.sin(t * 4 + i) * 5, 45 - (i + 1) * 22.5, 60); ctx.closePath(); }
    else if (id === 'mumia') { ctx.ellipse(0, -5, 40, 52, 0, 0, TAU); }
    else if (id === 'boneca') { ctx.arc(0, -15, 40, 0, TAU); ctx.moveTo(-40, -25); ctx.quadraticCurveTo(-65, 30, -40, 55); ctx.moveTo(40, -25); ctx.quadraticCurveTo(65, 30, 40, 55); }
    else if (id === 'mascarado') { ctx.ellipse(0, -5, 40, 56, 0, 0, TAU); }
    else if (id === 'sorriso') { ctx.arc(0, -20, 36, 0, TAU); ctx.moveTo(-36, -20); ctx.lineTo(-48, 70); ctx.lineTo(48, 70); ctx.lineTo(36, -20); }
    else if (id === 'espantalho') { ctx.moveTo(-50, -45); ctx.lineTo(0, -95); ctx.lineTo(50, -45); ctx.closePath(); ctx.moveTo(32, -10); ctx.arc(0, -10, 32, 0, TAU); ctx.moveTo(-75, 20); ctx.lineTo(75, 20); ctx.lineTo(75, 32); ctx.lineTo(-75, 32); ctx.closePath(); }
    else if (id === 'zumbi') { ctx.moveTo(-40, 50); ctx.lineTo(-44, -30); ctx.quadraticCurveTo(-10, -70, 30, -50); ctx.lineTo(46, -10); ctx.lineTo(38, 50); ctx.closePath(); }
    else { ctx.ellipse(0, 0, 38, 62, 0, 0, TAU); }
    ctx.fill(); ctx.stroke();
    if (id === 'mascarado') { ctx.fillStyle = M.cor; ctx.shadowBlur = 0; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, -5, 34, 50, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#050507'; for (const [dx, dy] of [[-18, 8], [18, 8], [0, 22], [-10, 32], [10, 32], [0, -38]]) { ctx.beginPath(); ctx.arc(dx, dy, 3, 0, TAU); ctx.fill(); } }
    if (id === 'sorriso') { ctx.strokeStyle = M.cor; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -16, 24, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); }
    if (id === 'mumia') { ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-40, i * 14); ctx.lineTo(40, i * 14 + 8); ctx.stroke(); } }
    const pisca = (Math.sin(t * 1.7) > 0.96) ? 0.15 : 1, olho = id === 'boneca' ? '#e0f2fe' : id === 'fantasma' ? '#0b1220' : M.cor;
    ctx.shadowBlur = 30 * brilho; ctx.fillStyle = id === 'fantasma' ? '#0b1220' : olho;
    for (const dx of [-15, 15]) { ctx.beginPath(); ctx.ellipse(dx, -18, id === 'boneca' ? 10 : 8, (id === 'boneca' ? 10 : 6) * pisca, 0, 0, TAU); ctx.fill(); }
    if (id === 'palhaco' || id === 'vampiro' || id === 'lobisomem') { ctx.strokeStyle = M.cor; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 8, 20, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); if (id !== 'palhaco') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-8, 26); ctx.lineTo(-4, 36); ctx.lineTo(0, 26); ctx.moveTo(8, 26); ctx.lineTo(4, 36); ctx.lineTo(0, 26); ctx.fill(); } }
    ctx.restore();
  }
  /** personagem do usuário: a foto num círculo com brilho vermelho */
  function desenharMeu(ctx, M, x, y, tam, brilho, t) {
    const r = tam * 0.5, im = imagemDe(M.meu); ctx.save(); ctx.translate(x, y);
    ctx.shadowColor = M.cor; ctx.shadowBlur = 25 * brilho * tam / 100; ctx.fillStyle = '#050507'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.94, 0, TAU); ctx.clip();
    if (im && im.complete && im.naturalWidth) { const k = Math.max(r * 2 / im.naturalWidth, r * 2 / im.naturalHeight); ctx.filter = 'contrast(1.15) saturate(.85)'; ctx.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); ctx.filter = 'none'; }
    const v = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,0,0,.65)'); ctx.fillStyle = v; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
    ctx.strokeStyle = M.cor; ctx.lineWidth = Math.max(2, r * 0.06) * (0.8 + 0.2 * Math.sin(t * 3)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.restore();
  }
  function bolaCristal(ctx, x, y, raio, t, cor) {
    ctx.save(); const g = ctx.createRadialGradient(x - raio * 0.3, y - raio * 0.35, raio * 0.1, x, y, raio); g.addColorStop(0, '#fff'); g.addColorStop(0.25, cor); g.addColorStop(1, '#0b0620'); ctx.fillStyle = g; ctx.shadowColor = cor; ctx.shadowBlur = raio * 0.6; ctx.beginPath(); ctx.arc(x, y, raio, 0, TAU); ctx.fill();
    ctx.clip(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = `rgba(255,255,255,${0.12 + i * 0.03})`; ctx.lineWidth = raio * 0.04; ctx.beginPath(); for (let a = 0; a < TAU; a += 0.1) { const rr = raio * (0.2 + i * 0.13) * (1 + 0.15 * Math.sin(a * 3 + t * (1 + i * 0.3))); const px = x + Math.cos(a + t * 0.5 * (i % 2 ? 1 : -1)) * rr, py = y + Math.sin(a + t * 0.5) * rr * 0.8; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.fillStyle = '#1a1030'; ctx.beginPath(); ctx.moveTo(x - raio * 0.7, y + raio * 0.85); ctx.lineTo(x + raio * 0.7, y + raio * 0.85); ctx.lineTo(x + raio * 0.55, y + raio * 1.15); ctx.lineTo(x - raio * 0.55, y + raio * 1.15); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function roda(ctx, cx, cy, raio, ids, ang, t) {
    const n = ids.length, fatia = TAU / n;
    ctx.save(); ctx.translate(cx, cy); ctx.shadowColor = '#ef4444'; ctx.shadowBlur = raio * 0.15; ctx.fillStyle = '#1a0507'; ctx.beginPath(); ctx.arc(0, 0, raio * 1.06, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    ctx.rotate(ang);
    ids.forEach((id, i) => {
      ctx.save(); ctx.rotate(i * fatia); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, raio, -fatia / 2, fatia / 2); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#150307' : '#2a0a0e'; ctx.fill(); ctx.strokeStyle = 'rgba(239,68,68,.55)'; ctx.lineWidth = raio * 0.012; ctx.stroke();
      ctx.translate(raio * 0.64, 0); ctx.rotate(Math.PI / 2); monstro(ctx, id, 0, 0, raio * 0.36, 0.7, t + i);
      ctx.fillStyle = '#fee2e2'; ctx.font = `700 ${raio * 0.075}px Inter, system-ui`; ctx.textAlign = 'center'; ctx.fillText(info(id).nome.toUpperCase().slice(0, 18), 0, raio * 0.3);
      ctx.restore();
    });
    ctx.restore();
    ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#0a0a0a'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = raio * 0.02; ctx.beginPath(); ctx.arc(0, 0, raio * 0.14, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(0, -raio * 1.13); ctx.lineTo(-raio * 0.07, -raio * 1.26); ctx.lineTo(raio * 0.07, -raio * 1.26); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function porta(ctx, x, y, w, h, cor, abre, n, icone, t) {
    ctx.save(); ctx.translate(x, y);
    const luz = ctx.createLinearGradient(0, -h / 2, 0, h / 2); luz.addColorStop(0, cor); luz.addColorStop(1, '#000'); ctx.fillStyle = luz; ctx.globalAlpha = 0.25 + 0.75 * abre; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.globalAlpha = 1;
    if (abre > 0.3) { ctx.save(); ctx.globalAlpha = US.clamp((abre - 0.3) / 0.5); icon(ctx, icone, 0, 0, w * 0.6, cor, t); ctx.restore(); }
    const fw = w * (1 - 0.82 * E.out(abre));
    ctx.fillStyle = '#2b1a10'; ctx.strokeStyle = cor; ctx.lineWidth = w * 0.025; ctx.shadowColor = cor; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 + fw, -h / 2 + (w - fw) * 0.12); ctx.lineTo(-w / 2 + fw, h / 2 - (w - fw) * 0.12); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2 + fw * 0.15, -h * 0.4, fw * 0.7, h * 0.3); ctx.strokeRect(-w / 2 + fw * 0.15, h * 0.02, fw * 0.7, h * 0.34);
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(-w / 2 + fw * 0.85, 0, w * 0.035, 0, TAU); ctx.fill();
    ctx.strokeStyle = cor; ctx.lineWidth = w * 0.03; ctx.strokeRect(-w / 2 - w * 0.03, -h / 2 - w * 0.03, w * 1.06, h + w * 0.06);
    ctx.fillStyle = '#fff'; ctx.font = `400 ${w * 0.34}px Anton, Impact`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, -h / 2 - w * 0.32);
    ctx.restore();
  }
  function icon(ctx, nome, x, y, s, cor, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * s * 0.03); ctx.fillStyle = cor; ctx.strokeStyle = cor; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round'; ctx.shadowColor = cor; ctx.shadowBlur = s * 0.3;
    const c = s / 2;
    switch (nome) {
      case 'ouro': case 'dinheiro': for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse((i - 2) * c * 0.28, c * 0.4 - (i % 2) * c * 0.25, c * 0.3, c * 0.12, 0, 0, TAU); ctx.fill(); } ctx.font = `800 ${c * 0.7}px Inter`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(nome === 'ouro' ? '★' : 'R$', 0, -c * 0.2); break;
      case 'leao': case 'aranha': monstro(ctx, nome === 'leao' ? 'lobisomem' : 'sombra', 0, 0, s * 0.8, 1, t); break;
      case 'aviao': ctx.beginPath(); ctx.moveTo(-c, 0); ctx.lineTo(c, 0); ctx.moveTo(-c * 0.2, 0); ctx.lineTo(-c * 0.6, -c * 0.6); ctx.moveTo(-c * 0.2, 0); ctx.lineTo(-c * 0.6, c * 0.6); ctx.moveTo(-c * 0.85, 0); ctx.lineTo(-c, -c * 0.3); ctx.stroke(); break;
      case 'saida': ctx.beginPath(); ctx.moveTo(-c * 0.6, 0); ctx.lineTo(c * 0.6, 0); ctx.moveTo(c * 0.2, -c * 0.4); ctx.lineTo(c * 0.6, 0); ctx.lineTo(c * 0.2, c * 0.4); ctx.stroke(); break;
      case 'agua': for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let a = -c; a <= c; a += 4) ctx.lineTo(a, i * c * 0.35 - c * 0.3 + Math.sin(a / 18 + t * 3 + i) * c * 0.08); ctx.stroke(); } break;
      case 'relogio': ctx.beginPath(); ctx.arc(0, 0, c * 0.7, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 3) * c * 0.5, Math.sin(t * 3) * c * 0.5); ctx.moveTo(0, 0); ctx.lineTo(0, -c * 0.35); ctx.stroke(); break;
      case 'olho': ctx.beginPath(); ctx.ellipse(0, 0, c * 0.8, c * 0.42, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, c * 0.22, 0, TAU); ctx.fill(); break;
      default: ctx.beginPath(); ctx.arc(0, 0, c * 0.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function desenhar(ctx, W, H, t, pl, o = {}) {
    const [s, i] = agora(pl, t), m = pl.mod, k = S(W, H), lt = t - s.ini, dS = s.fim - s.ini, vert = H > W;
    let sx = 0, sy = 0; // tremor de câmera
    ctx.save();
    if (m.id === 'mentalista') {
      fundo(ctx, W, H, '#2a1257', '#030108', t, 'estrelas');
      const cy = H * (vert ? 0.34 : 0.42), raio = Math.min(W, H) * (vert ? 0.2 : 0.22) * (1 + 0.03 * Math.sin(t * 2));
      if (s.cena === 'revela') { const fl = 1 - P(lt, 0, 0.5); if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); } sx = (Math.random() - 0.5) * 18 * k * fl; sy = (Math.random() - 0.5) * 18 * k * fl; ctx.translate(sx, sy); }
      bolaCristal(ctx, W / 2, cy, raio, t * (s.cena === 'suspense' ? 3 : 1), s.cena === 'revela' ? '#f0abfc' : '#a78bfa');
      if (s.cena === 'passo') {
        anel(ctx, W / 2, cy, raio * 1.28, (s.n - 1 + P(lt, 0, dS)) / s.total, '#c4b5fd', 10 * k);
        ctx.fillStyle = '#ddd6fe'; ctx.font = `700 ${34 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText(`PASSO ${s.n} DE ${s.total}`, W / 2, cy + raio * 1.75);
        if (t > s.falaFim) { const c = Math.max(1, 3 - Math.floor((t - s.falaFim) / 0.5)); titulo(ctx, W, H, String(c), cy, 150 * k, '#fff', P(t - s.falaFim, 0, 0.2)); }
      }
      if (s.cena === 'abre') titulo(ctx, W, H, 'Vou ler sua mente', cy + raio * 1.85, 92 * k, '#fff', P(lt, 0, 0.4));
      if (s.cena === 'suspense') { ctx.fillStyle = `rgba(0,0,0,${0.5 * P(lt, 0, dS)})`; ctx.fillRect(0, 0, W, H); titulo(ctx, W, H, 'Você pensou em…', cy + raio * 1.8, 90 * k, '#fff', P(lt, 0, 0.4)); }
      if (s.cena === 'revela' || s.cena === 'fim') { const rv = pl.R.segs.find(x => x.cena === 'revela'); titulo(ctx, W, H, rv.grande, cy + raio * 1.75, (rv.grande.length > 6 ? 110 : 230) * k, '#fde68a', P(t - rv.ini, 0, 0.45)); ctx.fillStyle = '#e9d5ff'; ctx.font = `600 ${40 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText(rv.sub, W / 2, cy + raio * 2.5); }
    } else if (m.id === 'roleta') {
      fundo(ctx, W, H, '#2b0508', '#020000', t, 'poeira');
      const gira = pl.R.segs.find(x => x.cena === 'gira'), ids = pl.R.ids, n = ids.length, idx = ids.indexOf(pl.R.alvo);
      const final = -idx * TAU / n - Math.PI / 2 + TAU * 7, kg = gira ? E.out(P(t, gira.ini, gira.fim - 0.3)) : 0;
      if (['roleta0', 'gira', 'saiu'].includes(s.cena)) {
        const cy = H * (vert ? 0.42 : 0.5), raio = Math.min(W, H) * (vert ? 0.38 : 0.36);
        roda(ctx, W / 2, cy, raio, ids, (s.cena === 'roleta0' ? Math.sin(t) * 0.05 - Math.PI / 2 : kg * final), t);
        if (s.cena === 'roleta0') titulo(ctx, W, H, 'Roleta do terror', H * (vert ? 0.1 : 0.08), 96 * k, '#fecaca', P(lt, 0, 0.4));
        if (s.cena === 'saiu') { ctx.fillStyle = `rgba(0,0,0,${0.7 * P(lt, 0, 0.3)})`; ctx.fillRect(0, 0, W, H); monstro(ctx, pl.R.alvo, W / 2, cy, raio * (0.9 + 0.3 * E.back(P(lt, 0, 0.5))), 1.4, t); titulo(ctx, W, H, info(pl.R.alvo).nome, H * (vert ? 0.14 : 0.1), 120 * k, info(pl.R.alvo).cor, P(lt, 0, 0.3)); }
      } else {
        // história: o monstro vem chegando
        const hs = pl.R.segs.filter(x => x.cena === 'historia'), h0 = hs[0], hf = hs[hs.length - 1], kk = s.cena === 'historia' ? P(t, h0.ini, hf.fim) : 1;
        const flick = Math.random() < 0.04 + kk * 0.08 ? 0.25 : 1;
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        const g = ctx.createLinearGradient(0, H * 0.55, 0, H); g.addColorStop(0, '#0a0303'); g.addColorStop(1, '#1d0608'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.55, W, H);
        ctx.strokeStyle = 'rgba(239,68,68,.18)'; ctx.lineWidth = 2 * k; for (let j = 0; j < 9; j++) { ctx.beginPath(); ctx.moveTo(W / 2, H * 0.55); ctx.lineTo(j / 8 * W * 2 - W / 2, H); ctx.stroke(); }
        const sc = s.cena === 'susto' ? 3.5 + E.out(P(lt, 0, 0.25)) * 2 : 0.25 + 1.6 * E.in(kk);
        if (s.cena === 'susto') { sx = (Math.random() - 0.5) * 40 * k; sy = (Math.random() - 0.5) * 40 * k; ctx.translate(sx, sy); }
        ctx.globalAlpha = flick; monstro(ctx, pl.R.alvo, W / 2 + Math.sin(t * 1.3) * 20 * k, H * (0.5 + 0.08 * kk), Math.min(W, H) * 0.32 * sc, 1 + kk, t); ctx.globalAlpha = 1;
        if (s.cena === 'historia') { ctx.fillStyle = '#fca5a5'; ctx.font = `700 ${30 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText(`${info(pl.R.alvo).nome.toUpperCase()} · ${Math.max(1, Math.round((1 - kk) * 50))} METROS DE VOCÊ`, W / 2, H * 0.12); }
        if (s.cena === 'fim') titulo(ctx, W, H, 'Gire de novo', H * 0.2, 110 * k, '#fecaca', P(lt, 0, 0.3));
      }
    } else if (m.id === 'portas') {
      fundo(ctx, W, H, '#1f1305', '#030201', t, 'poeira');
      const p = pl.R.p, cyD = H * (vert ? 0.5 : 0.56), dw = (vert ? W * 0.26 : W * 0.17), dh = dw * 2;
      for (let j = 0; j < 3; j++) {
        const sAb = pl.R.segs.find(x => x.cena === 'abre' && x.porta === j), ab = sAb ? E.inOut(P(t, sAb.ini, sAb.ini + 0.8)) : 0, foco = s.cena === 'abre' && s.porta === j;
        ctx.save(); const x = W / 2 + (j - 1) * dw * 1.25; ctx.translate(x, cyD); const e = foco ? 1.08 : 1; ctx.scale(e, e); porta(ctx, 0, 0, dw, dh, p.cores[j], ab, j + 1, p.icones[j], t); ctx.restore();
      }
      if (s.cena === 'portas') titulo(ctx, W, H, 'Escolha uma porta', H * (vert ? 0.17 : 0.12), 100 * k, '#fde68a', P(lt, 0, 0.4));
      if (s.cena === 'conta' && t > s.falaFim) { const c = Math.max(1, 3 - Math.floor(t - s.falaFim)); titulo(ctx, W, H, String(c), H * (vert ? 0.17 : 0.12), 190 * k, '#fff', P((t - s.falaFim) % 1, 0, 0.2)); }
      if (s.cena === 'fim') titulo(ctx, W, H, 'Qual você escolheu?', H * (vert ? 0.17 : 0.12), 90 * k, '#fde68a', P(lt, 0, 0.4));
    } else if (m.id === 'quiz') {
      fundo(ctx, W, H, '#052e2b', '#010403', t);
      if (s.q) {
        const q = s.q, top = H * (vert ? 0.14 : 0.1);
        ctx.fillStyle = '#6ee7b7'; ctx.font = `800 ${34 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText(`PERGUNTA ${s.n}/5`, W / 2, top);
        US.textoBloco(ctx, q[0], W / 2, top + H * (vert ? 0.09 : 0.12), W * 0.86, (vert ? 64 : 58) * k, { cor: '#fff' });
        const ow = vert ? W * 0.84 : W * 0.38, oh = 104 * k, y0 = H * (vert ? 0.36 : 0.42);
        q[1].forEach((op, j) => {
          const col = vert ? 0 : j % 2, row = vert ? j : Math.floor(j / 2), x = vert ? W / 2 - ow / 2 : W / 2 + (col ? 12 * k : -ow - 12 * k), y = y0 + row * (oh + 22 * k);
          const entra = E.back(P(lt, 0.1 + j * 0.08, 0.45 + j * 0.08)), certa = s.cena === 'resposta' && j === q[2], errada = s.cena === 'resposta' && j !== q[2];
          ctx.save(); ctx.globalAlpha = US.clamp(entra) * (errada ? 0.35 : 1); ctx.translate((1 - entra) * -80 * k, 0);
          ctx.fillStyle = certa ? '#16a34a' : '#0f1f1c'; ctx.strokeStyle = certa ? '#86efac' : 'rgba(110,231,183,.35)'; ctx.lineWidth = 3 * k; US.rr(ctx, x, y, ow, oh, 26 * k); ctx.fill(); ctx.stroke();
          ctx.fillStyle = certa ? '#fff' : '#6ee7b7'; ctx.font = `800 ${40 * k}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('ABCD'[j], x + 30 * k, y + oh / 2);
          ctx.fillStyle = '#fff'; ctx.font = `700 ${40 * k}px Inter`; ctx.fillText(op, x + 90 * k, y + oh / 2); ctx.restore();
        });
        if (s.cena === 'pergunta' && t > s.falaFim) { const kt = P(t, s.falaFim, s.fim); anel(ctx, W / 2, H * (vert ? 0.86 : 0.88), 70 * k, 1 - kt, kt > 0.7 ? '#f87171' : '#34d399', 14 * k); ctx.fillStyle = '#fff'; ctx.font = `800 ${56 * k}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(Math.max(1, Math.ceil(4 - (t - s.falaFim)))), W / 2, H * (vert ? 0.86 : 0.88)); }
      } else titulo(ctx, W, H, s.cena === 'fim' ? 'Quantas você acertou?' : 'Quiz relâmpago', H * 0.36, 110 * k, '#6ee7b7', P(lt, 0, 0.4));
    } else if (m.id === 'top5') {
      fundo(ctx, W, H, '#062033', '#010306', t, 'estrelas');
      if (s.cena === 'fato') {
        const kk = E.out(P(lt, 0, 0.5));
        ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = '#38bdf8'; ctx.font = `400 ${(vert ? 900 : 700) * k}px Anton, Impact`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(s.n), W / 2 + (1 - kk) * 200 * k, H * 0.42); ctx.restore();
        ctx.save(); ctx.translate(W / 2, H * (vert ? 0.2 : 0.18)); ctx.scale(0.7 + 0.3 * E.back(P(lt, 0, 0.4)), 0.7 + 0.3 * E.back(P(lt, 0, 0.4)));
        ctx.fillStyle = '#38bdf8'; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 30; US.rr(ctx, -110 * k, -60 * k, 220 * k, 120 * k, 30 * k); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#00111d'; ctx.font = `400 ${92 * k}px Anton, Impact`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('#' + s.n, 0, 4 * k); ctx.restore();
        ctx.globalAlpha = kk; US.textoBloco(ctx, s.f, W / 2, H * (vert ? 0.42 : 0.5), W * 0.82, (vert ? 66 : 58) * k, { cor: '#fff' }); ctx.globalAlpha = 1;
        for (let j = 0; j < 5; j++) { ctx.fillStyle = 5 - j >= s.n ? '#38bdf8' : 'rgba(255,255,255,.18)'; US.rr(ctx, W / 2 - 150 * k + j * 64 * k, H * 0.92, 44 * k, 10 * k, 5 * k); ctx.fill(); }
      } else titulo(ctx, W, H, s.cena === 'fim' ? 'Qual você não sabia?' : '5 fatos que parecem mentira', H * 0.38, 100 * k, '#bae6fd', P(lt, 0, 0.4));
    } else if (m.id === 'diferente') {
      fundo(ctx, W, H, '#3b0a2a', '#050104', t);
      if (s.par) {
        const n = s.lado, area = Math.min(W * 0.9, H * (vert ? 0.5 : 0.72)), cel = area / n, x0 = W / 2 - area / 2, y0 = H * (vert ? 0.3 : 0.16);
        ctx.fillStyle = '#fbcfe8'; ctx.font = `800 ${36 * k}px Inter`; ctx.textAlign = 'center'; ctx.fillText(`FASE ${s.fase}/3 · ACHE O "${s.par[1]}"`, W / 2, y0 - 50 * k);
        ctx.fillStyle = 'rgba(255,255,255,.04)'; US.rr(ctx, x0 - 16 * k, y0 - 16 * k, area + 32 * k, area + 32 * k, 28 * k); ctx.fill();
        ctx.font = `700 ${cel * 0.62}px Inter`; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
        for (let j = 0; j < n * n; j++) { const cx = x0 + (j % n + 0.5) * cel, cy = y0 + (Math.floor(j / n) + 0.5) * cel, ap = US.clamp((lt - j * 0.004) * 4); ctx.globalAlpha = ap; ctx.fillText(j === s.alvo ? s.par[1] : s.par[0], cx, cy); }
        ctx.globalAlpha = 1;
        if (s.cena === 'achou') { const cx = x0 + (s.alvo % n + 0.5) * cel, cy = y0 + (Math.floor(s.alvo / n) + 0.5) * cel; ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 8 * k; ctx.shadowColor = '#f472b6'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(cx, cy, cel * (0.55 + 0.6 * (1 - E.out(P(lt, 0, 0.4)))), 0, TAU); ctx.stroke(); ctx.shadowBlur = 0; }
        if (s.cena === 'grade' && t > s.falaFim) { const kt = P(t, s.falaFim, s.fim); anel(ctx, W / 2, y0 + area + 120 * k, 60 * k, 1 - kt, '#f472b6', 12 * k); ctx.fillStyle = '#fff'; ctx.font = `800 ${50 * k}px Inter`; ctx.fillText(String(Math.max(1, Math.ceil(5 - (t - s.falaFim)))), W / 2, y0 + area + 120 * k); }
      } else titulo(ctx, W, H, s.cena === 'fim' ? 'Quantas fases você achou?' : 'Teste de visão', H * 0.38, 110 * k, '#fbcfe8', P(lt, 0, 0.4));
    }
    ctx.restore();
    if (o.legenda !== false) { const est = o.estiloLegenda || m.legenda; pl._leg = pl._leg || {}; const lo = pl._leg[est + W] || (pl._leg[est + W] = { estilo: est, y: vert ? 0.8 : 0.86 }); US.legendas.desenhar(ctx, W, H, pl.palavras, t, lo); }
    if (o.marca) { ctx.save(); ctx.globalAlpha = 0.7; ctx.fillStyle = '#fff'; ctx.font = `600 ${28 * k}px Inter`; ctx.textAlign = 'right'; ctx.fillText(o.marca, W - 30 * k, H - 40 * k); ctx.restore(); }
    // barra de progresso fininha (retém a atenção)
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(0, H - 6 * k, W, 6 * k); ctx.fillStyle = m.cor; ctx.fillRect(0, H - 6 * k, W * US.clamp(t / pl.dur), 6 * k);
    US.acabamento(ctx, W, H, { vinheta: 0.5, grao: o.grao !== false });
  }

  /* ================= tela ================= */
  const EST = { sel: 'mentalista', semente: US.semente(), formato: 'vertical', legenda: null, marca: '', pl: null, play: null, minis: [] };
  function montar(raiz) {
    raiz.innerHTML = `<h1>Vídeos virais</h1><p class="sub">Escolha um modelo. O roteiro, a voz, as legendas e os efeitos saem prontos.</p>
      <div class="grade vi-grade" id="vi-grade">${MODELOS.map(m => `<button class="mod" type="button" data-m="${m.id}"><canvas width="216" height="384"></canvas><div><b>${m.nome}</b><small>${m.desc}</small></div></button>`).join('')}</div>
      <h2 id="vi-h">Mentalista</h2>
      <div class="duas">
        <div><div class="palco vert" id="vi-palco"><canvas id="vi-cv" width="540" height="960"></canvas></div>
          <div class="linha" style="justify-content:center;margin-top:10px"><button class="btn peq" type="button" id="vi-sort">Sortear outro roteiro</button><button class="btn peq" type="button" id="vi-play">Pausar</button></div></div>
        <div class="card">
          <label>Roteiro</label><ol class="vi-rot" id="vi-rot"></ol>
          <div id="vi-roleta" hidden></div>
          <label>Estilo da legenda</label><div class="chips" id="vi-leg">${US.legendas.ESTILOS.map(e => `<button type="button" data-l="${e.id}">${e.nome}</button>`).join('')}</div>
          <label>Formato</label><div class="seg" id="vi-fmt"><button type="button" data-f="vertical" class="on">Shorts 9:16</button><button type="button" data-f="horizontal">Longo 16:9</button></div>
          <label for="vi-marca">Seu @ no canto (opcional)</label><input id="vi-marca" placeholder="@seucanal" autocapitalize="none">
          <p class="muted" id="vi-voz"></p>
          <button class="btn pri cheio" type="button" id="vi-go" style="margin-top:8px">Gerar vídeo</button>
        </div>
      </div>`;
    const st = document.createElement('style'); st.textContent = '.vi-grade{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}.vi-rot{margin:0;padding-left:20px;color:#d1d1d6;font-size:14px;max-height:220px;overflow:auto}.vi-rot li{margin:3px 0}.vi-rot li.p{color:var(--mute);font-style:italic;list-style:none;margin-left:-20px}.vi-meus{display:flex;flex-wrap:wrap;gap:8px}.vi-meu{display:flex;align-items:center;gap:8px;padding:4px 6px 4px 4px;border-radius:22px;background:var(--p2);border:1px solid var(--line)}.vi-meu img{width:34px;height:34px;border-radius:50%;object-fit:cover}.vi-meu span{font-size:13px;font-weight:600;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vi-meu button{border:0;background:none;color:var(--mute);width:26px;height:26px;border-radius:50%}.vi-add{border:1px dashed rgba(239,68,68,.6);background:rgba(239,68,68,.08);color:#fecaca;border-radius:22px;padding:8px 14px;font-weight:600}.vi-form{margin-top:10px;padding:12px;border-radius:16px;background:var(--p2);border:1px solid var(--line)}'; raiz.appendChild(st);
    raiz.querySelector('#vi-grade').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; EST.sel = b.dataset.m; EST.semente = US.semente(); EST.legenda = null; atualizar(); $('vi-palco').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    $('vi-sort').onclick = () => { EST.semente = US.semente(); atualizar(); };
    $('vi-play').onclick = () => { if (EST.play) { EST.play.parar(); EST.play = null; $('vi-play').textContent = 'Tocar'; } else tocar(); };
    $('vi-leg').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; EST.legenda = b.dataset.l; marcar(); };
    $('vi-fmt').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; EST.formato = b.dataset.f; atualizar(); };
    $('vi-marca').oninput = e => { EST.marca = e.target.value.trim(); };
    $('vi-go').onclick = gerarVideo;
    $('vi-roleta').onclick = cliqueRoleta;
    miniaturas(raiz); atualizar();
  }
  function marcar() {
    document.querySelectorAll('#vi-grade [data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === EST.sel));
    const leg = EST.legenda || PORID[EST.sel].legenda; document.querySelectorAll('#vi-leg [data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === leg));
    document.querySelectorAll('#vi-fmt [data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === EST.formato));
  }
  /* ---------- personagens da roleta (ficam salvos neste celular) ---------- */
  let formAberto = false;
  const escR = v => String(v).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  function pintarRoleta() {
    const el = $('vi-roleta'); if (!el) return; el.hidden = EST.sel !== 'roleta'; if (el.hidden) return;
    const c = roletaCfg();
    el.innerHTML = `<label>Personagens da roleta</label>
      <p class="muted" style="margin-top:0">Vem com ${Object.keys(MONSTROS).length} monstros próprios do app. Adicione os seus com nome e imagem.</p>
      <div class="vi-meus">${MEUS.map(p => `<div class="vi-meu" data-id="${escR(p.id)}"><img alt="" src="${escR(p.img)}"><span>${escR(p.nome)}</span><button type="button" data-r="tirar" aria-label="Tirar ${escR(p.nome)}">✕</button></div>`).join('')}
        <button class="vi-add" type="button" data-r="abrir">+ Adicionar</button></div>
      ${formAberto ? `<div class="vi-form"><input id="vr-nome" maxlength="24" placeholder="Nome do personagem">
        <div class="seg" id="vr-g" style="margin-top:8px"><button type="button" data-g="o" class="on">Ele (o)</button><button type="button" data-g="a">Ela (a)</button></div>
        <textarea id="vr-hist" rows="3" maxlength="400" placeholder="História (opcional): uma frase por linha" style="margin-top:8px"></textarea>
        <input type="file" id="vr-img" accept="image/*" hidden>
        <div class="linha" style="margin-top:8px"><button class="btn peq pri" type="button" data-r="foto">Escolher imagem e salvar</button><button class="btn peq" type="button" data-r="fechar">Cancelar</button></div>
        <p class="muted">Personagens de filmes têm dono. Use imagens suas ou que você pode usar.</p></div>` : ''}
      <div class="chips" style="margin-top:10px"><button type="button" data-r="so" class="${c.so ? 'on' : ''}">Usar só os meus</button><button type="button" data-r="menino" class="${c.menino !== false ? 'on' : ''}">Histórias do menino</button></div>`;
    if (formAberto) { $('vr-img').onchange = salvarPersonagem; $('vr-g').onclick = e => { const b = e.target.closest('[data-g]'); if (b) $('vr-g').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); }; }
  }
  function cliqueRoleta(e) {
    const b = e.target.closest('[data-r]'); if (!b) return; const a = b.dataset.r, c = roletaCfg();
    if (a === 'abrir') { formAberto = true; pintarRoleta(); const n = $('vr-nome'); if (n) n.focus(); return; }
    if (a === 'fechar') { formAberto = false; return pintarRoleta(); }
    if (a === 'foto') { if (!$('vr-nome').value.trim()) return US.app.toast('Escreva o nome do personagem.'); return $('vr-img').click(); }
    if (a === 'tirar') { const id = b.closest('[data-id]').dataset.id; MEUS = MEUS.filter(p => p.id !== id); delete IMGS[id]; guardarMeus(); if (MEUS.length < 2 && c.so) { c.so = false; try { localStorage.setItem(ROLETA_K, JSON.stringify(c)); } catch (x) { /* ok */ } } return atualizar(); }
    if (a === 'so') { if (!c.so && MEUS.length < 2) return US.app.toast('Adicione pelo menos 2 personagens para usar só os seus.'); c.so = !c.so; }
    if (a === 'menino') c.menino = c.menino === false;
    try { localStorage.setItem(ROLETA_K, JSON.stringify(c)); } catch (x) { /* ok */ }
    EST.semente = US.semente(); atualizar();
  }
  async function salvarPersonagem(e) {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const bm = await createImageBitmap(f), k = Math.min(1, 320 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas');
      cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k); cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height); if (bm.close) bm.close();
      const g = ($('vr-g').querySelector('.on') || { dataset: {} }).dataset.g, hist = $('vr-hist').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8);
      MEUS.push({ id: 'p' + Date.now().toString(36), nome: $('vr-nome').value.trim().slice(0, 24), g: g || 'o', hist, img: cv.toDataURL('image/jpeg', 0.8) });
      if (!guardarMeus()) { MEUS.pop(); return; }
      formAberto = false; US.app.toast('Personagem salvo na roleta.'); EST.semente = US.semente(); atualizar();
    } catch (x) { US.app.toast('Não consegui abrir essa imagem.', true); }
  }
  async function atualizar() {
    marcar(); const m = PORID[EST.sel]; $('vi-h').textContent = m.nome; pintarRoleta();
    const pl = EST.pl = await preparar(m, EST.semente);
    $('vi-rot').innerHTML = pl.R.segs.map(s => s.texto ? `<li></li>` : `<li class="p"></li>`).join('');
    [...$('vi-rot').children].forEach((li, i) => { const s = pl.R.segs[i]; li.textContent = s.texto || (s.cena === 'gira' ? '(a roleta gira)' : s.cena === 'suspense' ? '(suspense)' : s.cena === 'susto' ? '(susto final)' : '…'); });
    const cx = (() => { try { return JSON.parse(localStorage.getItem('umbra-cx')) || {}; } catch (e) { return {}; } })(), modo = US.config.ler().voz || 'auto';
    $('vi-voz').textContent = modo === 'nenhuma' ? 'Sem narração: só legendas e efeitos.' : cx.el && modo !== 'gratis' ? 'Narração com a sua ElevenLabs.' : 'Narração com a voz grátis do celular.';
    const pv = $('vi-palco'); pv.className = 'palco ' + (EST.formato === 'vertical' ? 'vert' : 'hor'); const cv = $('vi-cv'); [cv.width, cv.height] = EST.formato === 'vertical' ? [540, 960] : [960, 540];
    tocar();
  }
  function tocar() {
    if (EST.play) EST.play.parar(); const cv = $('vi-cv'), pl = EST.pl; if (!pl) return; $('vi-play').textContent = 'Pausar';
    EST.play = US.tocar(cv, { dur: pl.dur, repetir: true, desenhar: (ctx, t) => desenhar(ctx, cv.width, cv.height, t, pl, { estiloLegenda: EST.legenda, marca: EST.marca, grao: false }) });
  }
  function miniaturas(raiz) {
    const cvs = [...raiz.querySelectorAll('#vi-grade canvas')], pls = [];
    MODELOS.forEach((m, i) => preparar(m, 1234 + i).then(pl => { pls[i] = pl; }));
    let ult = 0;
    (function loop(ts) {
      if (!raiz.isConnected) return; requestAnimationFrame(loop); if (raiz.hidden || ts - ult < 66) return; ult = ts;
      cvs.forEach((cv, i) => { const pl = pls[i]; if (!pl) return; const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; desenhar(cv.getContext('2d'), cv.width, cv.height, (ts / 1000 + i * 3) % pl.dur, pl, { grao: false, legenda: true }); });
    })(0);
  }
  async function gerarVideo() {
    const m = PORID[EST.sel], semente = EST.semente, [W, H] = US.app.tamanho(EST.formato), fps = US.app.qualidade().fps;
    if (EST.play) { EST.play.parar(); EST.play = null; }
    await US.app.gerar('Gerando ' + m.nome, async (prog, cancelado) => {
      await US.fontes();
      prog('Escrevendo o roteiro', 0.02);
      const pl = await preparar(m, semente, { narrar: true, progresso: (e, k) => prog(e, 0.05 + 0.25 * (k || 0)), aviso: msg => US.app.toast(msg) });
      if (cancelado()) throw new Error('cancelado');
      prog('Mixando voz e efeitos', 0.3);
      const audio = await audioDe(pl);
      let thumb = null;
      const blob = await US.exportarVideo({
        W, H, fps, dur: pl.dur, audio, cancelado,
        desenhar: (ctx, t, i) => { desenhar(ctx, W, H, t, pl, { estiloLegenda: EST.legenda, marca: EST.marca }); if (!thumb && t > Math.min(3, pl.dur / 2)) thumb = US.miniatura(ctx.canvas); },
        progresso: k => prog('Montando o vídeo', 0.32 + 0.66 * k),
      });
      await US.app.salvarVideo(blob, { nome: pl.R.titulo, tipo: 'viral-' + m.id, thumb, dur: pl.dur, W, H, voz: pl.fonteVoz });
      US.app.ir('meus');
    });
    if (!EST.play) tocar();
  }
  US.virais = { MODELOS, preparar, desenhar, audioDe };
  US.modulos = US.modulos || {}; US.modulos.virais = { montar, aoAbrir() { if (!EST.play && EST.pl && document.getElementById('vi-cv')) tocar(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden && EST.play) { EST.play.parar(); EST.play = null; } });
})(window);
