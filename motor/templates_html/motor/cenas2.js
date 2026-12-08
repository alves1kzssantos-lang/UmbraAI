/* ===== 11 ARQUIVO CONFIDENCIAL (9:16) ===== */
function desk(W, H) { var o = R(0, 0, W, H, '#5a3a22'); for (var y = 0; y < H; y += 46) o += R(0, y, W, 2, '#4a2e1a') + Pa('M0 ' + (y + 20) + ' q135 -10 270 0 t270 0', 'none', { s: '#6a4628', w: 2, op: .6 }); return o + Ci(W * .7, H * .2, 300, '#ffd27a', { op: .12, x: 'filter="url(#blur6)"' }); }
function polaroid(x, y, rot, inner, cap) { return G(R(-86, -96, 172, 200, '#000', { op: .3, x: 'transform="translate(5 7)"' }) + R(-86, -96, 172, 200, '#f6f3ec') + R(-74, -84, 148, 140, '#2a3346') + inner + T(0, 86, 18, cap, { f: 'Kalam', wt: 700, c: '#222' }), 'translate(' + x + ' ' + y + ') rotate(' + rot + ')'); }
CENAS['11'] = { nome: 'Arquivo Confidencial', formato: 'vertical', legenda: 'maquina', legendaAltura: 7, palavrasPorVez: 3, corDestaque: '#ff5a4a', camera: ['push', 'tilt', 'push'], cenas: [
  function (W, H) {
    var o = desk(W, H);
    o += G(R(-200, -250, 400, 500, '#000', { op: .3, x: 'transform="translate(8 10)"' }) + Pa('M-200 -250 L-60 -250 L-40 -276 L60 -276 L80 -250 L200 -250 L200 250 L-200 250Z', '#d9b878') + R(-200, -230, 400, 480, '#e8c98a') + T(0, -150, 22, 'ARQUIVO Nº 0047', { f: 'Typewriter', wt: 400, c: '#3a2a1a' }) + L(-160, -120, 160, -120, '#8a6a3a', 2), 'translate(270 470) rotate(-3)');
    o += EV(.3, stamp(270, 470, 'CONFIDENCIAL', '#c81e1e', -12, 46), 'pop');
    o += EV(.6, polaroid(380, 690, 9, G(chr({ style: 'toon', x: 0, y: 140, s: .6, shirt: '#444', hat: 'cap', mood: 'angry' }), '', 'clip-path="inset(-84px -74px -56px -74px)"'), 'SUSPEITO?'), 'drop');
    return o + vign(W, H, .7);
  },
  function (W, H) {
    var o = desk(W, H) + G(R(0, 0, 420, 640, '#f4f1ea') + T(30, 60, 20, 'RELATÓRIO', { a: 'start', f: 'Typewriter', wt: 400, c: '#222' }) + T(30, 92, 14, 'Data: 12/03/1987  ·  Agente: ████', { a: 'start', f: 'Typewriter', wt: 400, c: '#444' }), 'translate(60 150) rotate(1)');
    for (var i = 0; i < 12; i++) { var y = 290 + i * 38, w = 300 + (i * 37 % 60); o += R(90, y, w, 12, '#999', { op: .5, r: 2 }); if (i % 3 === 1) o += EV(.1 + i * .05, R(90 + (i * 23 % 80), y - 6, 180, 24, '#111'), 'fade'); }
    o += EV(.8, stamp(300, 600, 'ULTRA SECRETO', '#c81e1e', 8, 40), 'pop');
    return o + vign(W, H, .6);
  },
  function (W, H) {
    var o = desk(W, H) + G(R(0, 0, 440, 360, '#e8dcc0') + Pa('M40 80 Q120 40 200 90 T400 120 M60 260 Q160 200 260 260 T420 230', 'none', { s: '#8a7a5a', w: 3 }) + Ci(180, 160, 70, 'none', { s: '#c81e1e', w: 5 }) + L(130, 110, 230, 210, '#c81e1e', 5) + L(230, 110, 130, 210, '#c81e1e', 5), 'translate(50 140) rotate(-2)');
    o += EV(.2, polaroid(140, 640, -8, G(Pa('M-74 56 L-20 -10 L20 20 L74 -40 L74 56Z', '#5a6a4a'), ''), 'LOCAL'), 'drop') + EV(.4, polaroid(390, 660, 7, G(chr({ style: 'sil', x: 0, y: 130, s: .55 }), ''), '??'), 'drop');
    o += EV(.7, stamp(270, 800, 'ARQUIVADO', '#2a4ac8', -6, 44), 'pop');
    return o + vign(W, H, .7);
  }
] };
/* ===== 12 QUADRINHO (9:16) ===== */
function panel(x, y, w, h, bg, inner, id) { return '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/></clipPath>' + G(R(x, y, w, h, bg) + R(x, y, w, h, 'url(#dots)') + inner, '', 'clip-path="url(#' + id + ')"') + R(x, y, w, h, 'none', { s: INK, w: 7 }); }
function speed(cx, cy, n, col) { var o = ''; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; o += L(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140, cx + Math.cos(a) * 700, cy + Math.sin(a) * 700, col || '#fff', i % 2 ? 6 : 12); } return o; }
function bubble(x, y, w, h, txt, tail) { return G(Pa('M0 0 H' + w + ' V' + h + ' H' + (w * .4) + ' L' + (tail || -20) + ' ' + (h + 40) + ' L' + (w * .22) + ' ' + h + ' H0Z', '#fff', { s: INK, w: 5 }) + T(w / 2, h / 2 + 12, 30, txt, { f: 'Bangers', wt: 400, c: INK }), 'translate(' + x + ' ' + y + ')'); }
CENAS['12'] = { nome: 'Quadrinho (HQ)', formato: 'vertical', legenda: 'quadrinho', palavrasPorVez: 3, corDestaque: '#e2232a', legendaAltura: 5, camera: ['tilt', 'shake', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#fff');
    o += EV(0, panel(20, 20, 500, 270, '#ffd84a', chr({ style: 'toon', x: 140, y: 420, s: 1.1, shirt: '#2f6fd0', mood: 'neutral' }) + bubble(250, 50, 240, 90, 'SERÁ QUE...?', 30), 'p1'), 'fade');
    o += EV(.3, panel(20, 306, 240, 330, '#6bc2ff', chr({ style: 'toon', x: 140, y: 720, s: 1.05, shirt: '#d6383f', hs: 'long', hair: '#6a3a1a', mood: 'shock' }), 'p2'), 'fade');
    o += EV(.55, panel(276, 306, 244, 330, '#ff7a9a', speed(398, 470, 22) + T(398, 500, 70, '!!!', { f: 'Bangers', wt: 400, c: INK }), 'p3'), 'fade');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#fff') + panel(20, 20, 500, 780, '#ffd84a', speed(270, 420, 30) + chr({ style: 'toon', x: 270, y: 820, s: 1.9, shirt: '#2f6fd0', mood: 'shock', arms: 'up' }), 'p4');
    o += EV(.15, burst(270, 170, 150, 'BOOM!', '#ff4a2a', '#ffe135', 96), 'pop');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#fff') + panel(20, 20, 500, 780, '#6bc2ff', chr({ style: 'toon', x: 270, y: 1300, s: 3.2, shirt: '#d6383f', hs: 'long', hair: '#6a3a1a', mood: 'angry' }), 'p5');
    o += EV(.2, bubble(60, 60, 420, 120, 'VOCÊ NÃO SABE DE NADA!', 60), 'pop');
    return o;
  }
] };
/* ===== 13 RANKING TOP 5 (9:16) ===== */
function rankCard(i, y, title, col) { return G(R(0, 0, 440, 104, '#1a1630', { r: 18, s: col, w: 3 }) + R(0, 0, 104, 104, col, { r: 18 }) + T(52, 72, 56, '#' + i, { f: 'Anton', wt: 400, c: '#1a1630' }) + T(126, 64, 26, title, { a: 'start', wt: 900 }), 'translate(50 ' + y + ')'); }
CENAS['13'] = { nome: 'Ranking Top 5', formato: 'vertical', legenda: 'destaque', legendaAltura: 5, palavrasPorVez: 3, corDestaque: '#ffcf33', camera: ['tilt', 'push', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#0e0b1e') + Ci(270, 300, 380, '#3a1a6a', { op: .6, x: 'filter="url(#blur6)"' }) + T(270, 110, 64, 'TOP 5', { f: 'Anton', wt: 400, c: '#ffcf33', s: INK, w: 6 });
    var c = ['#7c8cff', '#5ad1ff', '#6bff9a', '#ffb13b', '#ff4f6d'], t = ['ITEM CINCO', 'ITEM QUATRO', 'ITEM TRÊS', 'ITEM DOIS', '???'];
    for (var i = 0; i < 5; i++) o += EV(i * .15, rankCard(5 - i, 170 + i * 124, t[i], c[i]), 'slide');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#0e0b1e') + lightCone(270, -20, 520, 900, '#ffe9a0', .45) + confetti(W, H, 60, 9);
    o += EV(.1, T(270, 380, 260, '#1', { f: 'Anton', wt: 400, c: '#ffcf33', s: INK, w: 10, x: 'class="pulse"' }), 'pop');
    o += chr({ style: 'toon', x: 270, y: 860, s: 1.3, shirt: '#ff4f6d', mood: 'happy', arms: 'up' });
    return o + vign(W, H, .8);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#0e0b1e') + Ci(270, 400, 300, '#3a1a6a', { op: .6, x: 'filter="url(#blur6)"' });
    o += R(190, 640, 160, 220, '#ffcf33', { s: INK, w: 4 }) + T(270, 740, 70, '1', { f: 'Anton', wt: 400, c: INK }) + R(30, 720, 160, 140, '#c9d1e0', { s: INK, w: 4 }) + T(110, 810, 60, '2', { f: 'Anton', wt: 400, c: INK }) + R(350, 760, 160, 100, '#d9894a', { s: INK, w: 4 }) + T(430, 836, 56, '3', { f: 'Anton', wt: 400, c: INK });
    o += chr({ style: 'toon', x: 270, y: 640, s: .95, shirt: '#ff4f6d', mood: 'happy', arms: 'up' }) + chr({ style: 'toon', x: 110, y: 720, s: .85, shirt: '#5ad1ff', mood: 'neutral', hs: 'curly' }) + chr({ style: 'toon', x: 430, y: 760, s: .8, shirt: '#6bff9a', mood: 'worried', hs: 'long', hair: '#a0522d' });
    return o;
  }
] };
/* ===== 14 DINHEIRO & SALDO (9:16) ===== */
function bill(x, y, rot, s) { return G(R(-60, -28, 120, 56, '#4aa86a', { r: 4, s: '#1f5a34', w: 3 }) + Ci(0, 0, 16, '#8fd6a6', { s: '#1f5a34', w: 2 }) + T(0, 7, 18, '$', { c: '#1f5a34', wt: 900 }) + T(-44, -10, 10, '100', { c: '#1f5a34', wt: 900 }), 'translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + (s || 1) + ')'); }
CENAS['14'] = { nome: 'Dinheiro & Saldo (E se você ficasse rico)', formato: 'vertical', legenda: 'destaque', legendaAltura: 5, palavrasPorVez: 3, corDestaque: '#6bff9a', camera: ['push', 'shake', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#0d1a14') + Ci(270, 360, 280, '#1f6a44', { op: .5, x: 'filter="url(#blur6)"' });
    o += G(R(0, 0, 400, 470, '#111', { r: 40, s: '#333', w: 6 }) + R(12, 12, 376, 446, '#f4f6f8', { r: 32 }) + R(12, 12, 376, 150, '#6a2bd6', { r: 32 }) + R(12, 120, 376, 42, '#6a2bd6') + T(40, 66, 18, 'Meu Banco', { a: 'start', wt: 900 }) + T(40, 110, 14, 'Saldo disponível', { a: 'start', c: '#e0d4ff', wt: 600 }) + counterTxt(200, 240, 50, 0, 1000000, '', '#111', { money: 1, s: '#f4f6f8', w: 1, f: 'Mont' }) + R(40, 290, 320, 64, '#eef0f4', { r: 14 }) + T(60, 330, 16, 'Pix recebido · agora', { a: 'start', c: '#333', wt: 800 }) + T(340, 330, 16, '+R$ 1 mi', { a: 'end', c: '#1f9a54', wt: 900 }) + R(40, 370, 320, 64, '#eef0f4', { r: 14 }) + T(60, 410, 16, 'Remetente: ???', { a: 'start', c: '#333', wt: 800 }), 'translate(70 90)');
    o += chr({ style: 'toon', x: 270, y: 1040, s: 1.5, shirt: '#2f6fd0', mood: 'shock', arms: 'down' });
    return o + vign(W, H, .7);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#123a28'), r = rnd(3);
    for (var i = 0; i < 26; i++) o += G(bill((r() * W).toFixed(0), (-60 - r() * 500).toFixed(0), (r() * 180).toFixed(0), .8 + r() * .5), '', 'class="fallc" style="animation-duration:' + (2 + r() * 2).toFixed(1) + 's;animation-delay:' + (r() * 2).toFixed(1) + 's"');
    o += chr({ style: 'toon', x: 270, y: 830, s: 1.7, shirt: '#2f6fd0', mood: 'happy', arms: 'up' });
    for (var j = 0; j < 5; j++) o += bill(110 + j * 80, 880 - (j % 2) * 20, j * 7 - 14, 1.1);
    return o + vign(W, H, .6);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#0d1a14') + R(0, 0, W, H, 'url(#grid)', { op: .15 });
    o += Pa('M40 760 L140 700 L220 720 L300 560 L380 600 L500 260', 'none', { s: '#6bff9a', w: 10, x: 'class="drawl" stroke-dasharray="900" stroke-dashoffset="900"' }) + EV(.75, Pa('M500 220 L530 300 L460 290Z', '#6bff9a'), 'pop');
    o += EV(.3, counterTxt(270, 160, 64, 1000000, 8400000, '', '#fff', { money: 1, f: 'Anton' }), 'pop');
    o += EV(.6, G(R(-90, -30, 180, 60, '#6bff9a', { r: 30 }) + T(0, 12, 30, '+740%', { wt: 900, c: '#0d1a14' }), 'translate(270 240)'), 'pop');
    return o;
  }
] };
/* ===== 15 PIXEL ART RETRÔ (16:9) ===== */
var PX = { pal: { k: '#1a1a2a', s: '#f2b48a', h: '#5a2a1a', r: '#e2432a', b: '#2a5ad8', w: '#ffffff', y: '#ffd21f' }, hero: ['....hhhh....', '...hhhhhh...', '...hsssss...', '..hskskss...', '...ssssss...', '....sss.....', '...rrrrrr...', '..srrrrrrs..', '..srrrrrrs..', '....bbbb....', '...bb..bb...', '...bb..bb...', '..kkk..kkk..'] };
function pxGround(W, y, col, col2) { var o = R(0, y, W, 540 - y, col); for (var x = 0; x < W; x += 40) o += R(x, y, 40, 8, col2) + R(x + 20, y + 40, 20, 20, col2, { op: .4 }); return o; }
function pxCloud(x, y, s) { return G(R(0, 8, 64, 16, '#fff') + R(8, 0, 40, 8, '#fff') + R(16, -8, 16, 8, '#fff'), 'translate(' + x + ' ' + y + ') scale(' + s + ')', 'class="float"'); }
function hearts(n) { var o = ''; for (var i = 0; i < 3; i++) o += G(R(4, 0, 8, 4, i < n ? '#e2432a' : '#555') + R(16, 0, 8, 4, i < n ? '#e2432a' : '#555') + R(0, 4, 28, 8, i < n ? '#e2432a' : '#555') + R(4, 12, 20, 4, i < n ? '#e2432a' : '#555') + R(8, 16, 12, 4, i < n ? '#e2432a' : '#555'), 'translate(' + (24 + i * 36) + ' 22)'); return o; }
CENAS['15'] = { nome: 'Pixel Art Retrô', formato: 'horizontal', legenda: 'pixel', palavrasPorVez: 3, corDestaque: '#ffd21f', camera: ['panr', 'push', 'none'], cenas: [
  function (W, H) {
    var o = '', b = ['#5ab4ff', '#6cc0ff', '#80ccff', '#96d6ff']; b.forEach(function (c, i) { o += R(0, i * 100, W, 100, c); });
    o += pxCloud(120, 80, 2) + pxCloud(620, 120, 1.6) + R(600, 240, 120, 180, '#3a8a3a') + R(560, 300, 200, 120, '#3a8a3a') + R(140, 260, 160, 160, '#2f7a2f');
    o += pxGround(W, 420, '#8a5a2a', '#5ab43a');
    for (var i = 0; i < 4; i++) o += G(R(0, 0, 16, 24, '#ffd21f') + R(4, 4, 8, 16, '#ffe98a'), 'translate(' + (420 + i * 60) + ' 330)', 'class="bob" style="animation-delay:' + i * .15 + 's"');
    o += pixChr(300, 420, 7, PX.pal, PX.hero) + hearts(3) + T(930, 44, 20, 'MOEDAS <tspan class="cnt" data-to="12">12</tspan>', { a: 'end', f: 'Pixel', wt: 400, c: '#ffd21f', s: '#000', w: 4 });
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#140e1e'); for (var y = 0; y < 420; y += 40) for (var x = (y / 40 % 2) * 30; x < W; x += 60) o += R(x, y, 56, 36, '#241a32');
    o += pxGround(W, 420, '#3a2a4a', '#5a4a6a');
    [200, 760].forEach(function (x) { o += R(x, 220, 16, 50, '#6a4a2a') + G(R(x - 4, 196, 24, 24, '#ff8a2a') + R(x + 2, 186, 12, 14, '#ffd21f'), '', 'class="flick"') + Ci(x + 8, 210, 90, '#ff8a2a', { op: .15 }); });
    o += pixChr(300, 420, 7, PX.pal, PX.hero) + G(R(0, 0, 60, 40, '#5ad16a') + R(10, 10, 10, 10, '#000') + R(40, 10, 10, 10, '#000') + R(-6, 30, 72, 10, '#3aa04a'), 'translate(620 380)', 'class="bob"');
    o += EV(.4, T(480, 160, 34, '!', { f: 'Pixel', wt: 400, c: '#ffd21f', s: '#000', w: 6 }), 'pop');
    return o + hearts(2);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#1a1a3a'); for (var i = 0; i < 40; i++) o += R(i * 24, 0, 12, H, '#22224a');
    o += EV(.1, T(480, 220, 56, 'LEVEL UP!', { f: 'Pixel', wt: 400, c: '#ffd21f', s: '#e2432a', w: 8, x: 'class="pulse"' }), 'pop');
    o += EV(.4, T(480, 300, 22, 'NÍVEL <tspan class="cnt" data-from="9" data-to="10">10</tspan>', { f: 'Pixel', wt: 400, c: '#fff' }), 'fade');
    o += pixChr(480, 470, 9, PX.pal, PX.hero);
    return o;
  }
] };
/* ===== 16 TERROR LANTERNA (9:16) ===== */
function torch(W, H, x, y, r) { return '<mask id="tm"><rect width="' + W + '" height="' + H + '" fill="#fff"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#hole)" class="wob"/></mask><radialGradient id="hole"><stop offset=".5" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' + R(0, 0, W, H, '#020203', { op: .97, x: 'mask="url(#tm)"' }); }
CENAS['16'] = { nome: 'Terror com Lanterna', formato: 'vertical', legenda: 'giz', palavrasPorVez: 2, corDestaque: '#ff3b3b', camera: ['push', 'none', 'shake'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#2a2a22') + Pa('M0 0 L200 330 L340 330 L540 0Z', '#3a382c') + Pa('M0 960 L200 600 L340 600 L540 960Z', '#22201a') + Pa('M0 0 L200 330 L200 600 L0 960Z', '#34322a') + Pa('M540 0 L340 330 L340 600 L540 960Z', '#302e26');
    o += R(230, 380, 80, 220, '#151410', { s: '#4a463a', w: 4 }) + Ci(296, 500, 5, '#aa9a6a');
    o += EV(.5, G(Pa('M230 380 L270 390 L270 600 L230 600Z', '#000'), '', ''), 'fade');
    o += EV(.6, E(260, 470, 5, 3, '#ff3b3b', { x: 'filter="url(#glowf)"' }) + E(278, 470, 5, 3, '#ff3b3b', { x: 'filter="url(#glowf)"' }), 'fade');
    return o + torch(W, H, 270, 470, 200) + grain(W, H, .3);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#020203'), r = rnd(13);
    for (var i = 0; i < 9; i++) { var x = 60 + r() * 420, y = 120 + r() * 640, s = .6 + r(); o += EV(i * .08, G(E(-12, 0, 8, 5, '#f4f0c8', { x: 'filter="url(#glowf)"' }) + E(12, 0, 8, 5, '#f4f0c8', { x: 'filter="url(#glowf)"' }) + E(-12, 0, 3, 4, '#000') + E(12, 0, 3, 4, '#000'), 'translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') scale(' + s.toFixed(2) + ')', 'class="blink"'), 'fade'); }
    return o + grain(W, H, .35);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#0a0806') + Ci(270, 760, 360, '#ffcf8a', { op: .2, x: 'filter="url(#blur6)"' });
    o += chr({ style: 'toon', x: 270, y: 1300, s: 3, shirt: '#3a3a30', skin: '#e8c8a0', hair: '#1a1410', mood: 'shock' });
    o += R(0, 0, W, H, '#ff9a3a', { op: .12, x: 'class="flick"' });
    return o + R(0, 0, W, 360, 'url(#vg)') + vign(W, H, 1) + grain(W, H, .3);
  }
] };
/* ===== 17 ESPAÇO & CIÊNCIA (16:9) ===== */
CENAS['17'] = { nome: 'Espaço & Ciência', formato: 'horizontal', legenda: 'destaque', palavrasPorVez: 3, corDestaque: '#6fd8ff', camera: ['panr', 'push', 'pull'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#060a1e') + starsBg(W, H, 140, 4) + Ci(240, 120, 260, '#3a1a6a', { op: .35, x: 'filter="url(#blur6)"' });
    o += G(Ci(0, 0, 150, '#e88a4a') + Pa('M-150 -10 Q0 -40 150 -10 L150 20 Q0 -10 -150 20Z', '#c96a3a', { op: .7 }) + Pa('M-140 50 Q0 30 140 50 L130 80 Q0 60 -130 80Z', '#c96a3a', { op: .6 }) + Pa('M40 -146 A150 150 0 0 1 40 146 Q140 0 40 -146Z', '#000', { op: .3 }), 'translate(640 270)') + E(640, 270, 260, 52, 'none', { s: '#ffd6a8', w: 12, x: 'transform="rotate(-14 640 270)" opacity=".85"' });
    o += G(chr({ style: 'flat', x: 0, y: 0, s: .7, shirt: '#f0f0f0', pants: '#d8d8d8', skin: '#e2a877', hat: 'helmet', mood: 'happy', arms: 'up' }), 'translate(220 420) rotate(-12)', 'class="float"');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#060a1e') + starsBg(W, H, 120, 7);
    o += Ci(260, 300, 170, '#2f7ae0') + Pa(land(5, 230, 270, 70), '#4ab46a') + Pa(land(8, 320, 360, 40), '#4ab46a') + Ci(260, 300, 170, 'none', { s: '#9fd8ff', w: 8, op: .5 }) + Pa('M300 140 A170 170 0 0 1 300 460 Q420 300 300 140Z', '#000', { op: .35 });
    o += G(G(Ci(0, 0, 46, '#7a6a5a') + Ci(-14, -10, 10, '#5a4a3a') + Ci(14, 14, 7, '#5a4a3a'), '', 'class="spin"') + Pa('M40 -20 L240 -90 L240 90 L40 20Z', '#ffb36a', { op: .35 }), 'translate(700 200)', 'class="bob"');
    o += EV(.3, G(R(-150, -40, 300, 84, '#0e1638', { r: 14, s: '#6fd8ff', w: 2 }) + T(0, -14, 14, 'DISTÂNCIA', { c: '#9fb0d6', wt: 800 }) + counterTxt(0, 34, 40, 380000, 12000, 'km', '#6fd8ff', { s: '#0e1638', w: 2 }), 'translate(700 430)'), 'slide');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#03040c') + starsBg(W, H, 90, 12);
    o += G(E(0, 0, 330, 90, 'none', { s: '#ff9a3a', w: 30, op: .5 }) + E(0, 0, 250, 66, 'none', { s: '#ffd28a', w: 18, op: .7 }) + E(0, 0, 180, 46, 'none', { s: '#fff4d8', w: 8 }), 'translate(480 270) rotate(-10)', 'filter="url(#glowf)"') + Ci(480, 270, 110, '#000') + Ci(480, 270, 116, 'none', { s: '#ffd28a', w: 4, x: 'filter="url(#glowf)"' });
    o += EV(.5, T(480, 90, 40, 'BURACO NEGRO', { f: 'Anton', wt: 400, c: '#fff', ls: 4 }), 'fade');
    return o;
  }
] };
/* ===== 18 VOCÊ SABIA? (9:16) ===== */
CENAS['18'] = { nome: 'Você Sabia? (fatos rápidos)', formato: 'vertical', legenda: 'destaque', palavrasPorVez: 3, corDestaque: '#ff3d7f', camera: ['push', 'push', 'shake'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#ffd21f') + R(0, 0, W, H, 'url(#dots)') + G(speed(270, 300, 26, '#fff') , '', 'opacity=".35"');
    o += EV(0, G(T(0, 0, 92, 'VOCÊ', { f: 'Anton', wt: 400, c: '#fff', s: INK, w: 12 }) + T(0, 96, 104, 'SABIA?', { f: 'Anton', wt: 400, c: '#ff3d7f', s: INK, w: 12 }), 'translate(270 170) rotate(-5)'), 'pop');
    o += chr({ style: 'toon', x: 200, y: 880, s: 1.55, shirt: '#ff3d7f', mood: 'happy', arms: 'point', hair: '#2a1a10' });
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#1a1430') + Ci(270, 400, 300, '#ff3d7f', { op: .25, x: 'filter="url(#blur6)"' });
    o += counterTxt(270, 470, 200, 0, 87, '%', '#ffd21f', { s: INK, w: 12 });
    o += EV(.5, G(R(-210, 0, 420, 120, '#fff', { r: 22 }) + T(0, 50, 26, 'das pessoas nunca', { c: INK, wt: 800 }) + T(0, 92, 30, 'perceberam isso', { c: '#ff3d7f', wt: 900 }), 'translate(270 560)'), 'slide');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#2a1aff') + R(0, 0, W, H, 'url(#dots)');
    o += G(Ci(0, 0, 120, '#ffe55a', { s: INK, w: 7 }) + R(-40, 110, 80, 60, '#cfcfcf', { s: INK, w: 6 }) + Pa('M-40 10 q40 -60 80 0 M0 -50 v-30', 'none', { s: '#a05a00', w: 8 }), 'translate(270 380)', 'class="pulse"');
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; o += EV(.2, L(270 + Math.cos(a) * 160, 380 + Math.sin(a) * 160, 270 + Math.cos(a) * 220, 380 + Math.sin(a) * 220, '#ffe55a', 10), 'fade'); }
    o += EV(.6, G(Ci(0, 0, 50, '#2fd16a', { s: INK, w: 6 }) + Pa('M-22 0 L-6 18 L24 -16', 'none', { s: '#fff', w: 10 }), 'translate(400 260)'), 'pop');
    return o;
  }
] };
/* ===== 19 O QUE VOCÊ FARIA? A/B (9:16) ===== */
CENAS['19'] = { nome: 'O Que Você Faria? (escolha A ou B)', formato: 'vertical', legenda: 'destaque', palavrasPorVez: 3, legendaAltura: 4, corDestaque: '#ffd21f', camera: ['none', 'none', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, 480, '#e8304a') + R(0, 480, W, 480, '#2a6ae0');
    o += G(Ci(0, 0, 46, '#fff') + T(0, 18, 52, 'A', { f: 'Anton', wt: 400, c: '#e8304a' }), 'translate(70 70)') + T(270, 200, 40, '1 MILHÃO HOJE', { f: 'Anton', wt: 400 }) + T(270, 250, 22, 'mas nunca mais sai de casa', { wt: 800, c: '#ffe0e6' });
    o += G(Ci(0, 0, 46, '#fff') + T(0, 18, 52, 'B', { f: 'Anton', wt: 400, c: '#2a6ae0' }), 'translate(70 890)') + T(270, 740, 40, 'R$ 10 MIL/MÊS', { f: 'Anton', wt: 400 }) + T(270, 790, 22, 'pelo resto da vida', { wt: 800, c: '#dbe6ff' });
    o += G(Ci(0, 0, 54, '#111', { s: '#fff', w: 6 }) + T(0, 16, 40, 'OU', { f: 'Anton', wt: 400 }), 'translate(270 480)');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#14121f');
    o += chr({ style: 'toon', x: 270, y: 900, s: 1.55, shirt: '#ffd21f', mood: 'worried', arms: 'shrug' });
    o += EV(.1, G(R(-110, -50, 220, 100, '#e8304a', { r: 20 }) + T(0, 18, 50, 'A?', { f: 'Anton', wt: 400 }), 'translate(130 200) rotate(-8)'), 'pop') + EV(.35, G(R(-110, -50, 220, 100, '#2a6ae0', { r: 20 }) + T(0, 18, 50, 'B?', { f: 'Anton', wt: 400 }), 'translate(410 240) rotate(8)'), 'pop');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#14121f') + T(270, 120, 40, 'RESULTADO', { f: 'Anton', wt: 400, ls: 4 });
    o += R(60, 200, 420, 90, '#2a2638', { r: 45 }) + G(R(0, 0, 420 * .38, 90, '#e8304a', { r: 45 }), 'translate(60 200)', 'class="growx"') + T(90, 260, 36, 'A', { a: 'start', f: 'Anton', wt: 400 }) + counterTxt(420, 264, 44, 0, 38, '%', '#fff', { w: 2, s: '#2a2638' });
    o += R(60, 330, 420, 90, '#2a2638', { r: 45 }) + G(R(0, 0, 420 * .62, 90, '#2a6ae0', { r: 45 }), 'translate(60 330)', 'class="growx"') + T(90, 390, 36, 'B', { a: 'start', f: 'Anton', wt: 400 }) + counterTxt(420, 394, 44, 0, 62, '%', '#fff', { w: 2, s: '#2a2638' });
    o += EV(.7, T(270, 560, 34, 'COMENTA 👇', { wt: 900, c: '#ffd21f' }), 'pop');
    return o;
  }
] };
/* ===== 20 PAPEL RECORTADO — HISTÓRIA (16:9) ===== */
function hillP(y, amp, col, seed) { var r = rnd(seed), p = 'M-20 540 L-20 ' + y; for (var x = 0; x <= 1000; x += 80) p += ' Q' + (x + 40) + ' ' + (y - amp * r()) + ' ' + (x + 80) + ' ' + (y - amp * .3 * r()); return Pa(p + ' L1000 540Z', col, { x: 'filter="url(#paper)"' }); }
CENAS['20'] = { nome: 'Papel Recortado (história)', formato: 'horizontal', legenda: 'maquina', palavrasPorVez: 3, corDestaque: '#ffcf6a', camera: ['panr', 'push', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#e9d2a6') + R(0, 0, W, H, '#fff', { op: .4, x: 'filter="url(#grain)" style="mix-blend-mode:multiply"' });
    o += Ci(760, 120, 60, '#f2a23a', { x: 'filter="url(#paper)"' });
    o += hillP(300, 90, '#b8a06a', 3) + G(R(560, 170, 50, 150, '#9a8a7a') + R(540, 150, 90, 30, '#9a8a7a') + R(640, 220, 150, 100, '#8a7a6a') + R(780, 160, 50, 160, '#9a8a7a') + R(770, 140, 70, 26, '#9a8a7a') + Pa('M690 320 v-50 a20 20 0 0 1 40 0 v50Z', '#4a3a2a'), '', 'filter="url(#paper)"');
    o += hillP(380, 70, '#7a8a4a', 7) + hillP(460, 50, '#5a6a3a', 11);
    o += chr({ style: 'paper', x: 240, y: 480, s: .8, shirt: '#8a3a2a', pants: '#4a3a2a', skin: '#e2b890', hs: 'short', hair: '#5a3a1a', mood: 'neutral' }) + chr({ style: 'paper', x: 330, y: 486, s: .7, shirt: '#3a5a8a', pants: '#4a3a2a', skin: '#e2b890', hs: 'long', hair: '#2a1a10', mood: 'happy' });
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#e9d2a6');
    o += G(R(100, 140, 220, 260, '#d8c49a') + Pa('M90 150 L210 60 L330 150Z', '#a84a2a') + R(140, 200, 50, 60, '#4a3a2a') + R(230, 200, 50, 60, '#4a3a2a') + R(400, 120, 240, 280, '#cdb88c') + Pa('M390 130 L520 40 L650 130Z', '#8a3a22') + R(700, 160, 200, 240, '#d8c49a') + Pa('M690 170 L800 80 L910 170Z', '#a84a2a'), '', 'filter="url(#paper)"');
    o += G(R(420, 290, 200, 14, '#3a5a8a') + Pa('M420 290 L440 260 L600 260 L620 290Z', '#e9e0c8'), '', 'filter="url(#paper)"') + R(0, 400, W, 140, '#b89a6a', { x: 'filter="url(#paper)"' });
    o += chr({ style: 'paper', x: 200, y: 470, s: .75, shirt: '#6a4a2a', mood: 'neutral', skin: '#e2b890' }) + chr({ style: 'paper', x: 520, y: 470, s: .75, shirt: '#2a5a3a', mood: 'happy', skin: '#c98a5a', hs: 'bun', hair: '#2a1a10', arms: 'wave' }) + chr({ style: 'paper', x: 800, y: 470, s: .7, shirt: '#8a2a2a', mood: 'worried', skin: '#e2b890', flip: 1 });
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#3a2a1a');
    o += G(R(180, 60, 600, 420, '#f0dcae') + E(180, 270, 24, 214, '#d8c08a') + E(780, 270, 24, 214, '#d8c08a'), '', 'filter="url(#paper)"');
    o += T(480, 140, 40, 'ANO 1347', { f: 'Typewriter', wt: 400, c: '#5a2a1a' });
    ['A cidade ficou em silêncio.', 'Ninguém sabia o motivo.', 'Até que alguém chegou...'].forEach(function (l, i) { o += EV(.15 + i * .25, T(480, 230 + i * 60, 28, l, { f: 'Kalam', wt: 700, c: '#3a2a1a' }), 'fade'); });
    return o + vign(W, H, .7);
  }
] };
