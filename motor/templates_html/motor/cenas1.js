var CENAS = {};
function itemCard(x, y, w, h, label, col, sub, rot) {
  return G(R(3, 4, w, h, '#000', { r: 4, op: .25 }) + R(0, 0, w, h, '#f6f3ec', { r: 4, s: '#2b2d42', w: 2.5 }) + R(0, 0, w, h * .34, col, { r: 4 }) + R(0, h * .3, w, h * .06, col) + T(w / 2, h * .25, Math.min(14, w / 4.6), label, { c: '#fff', wt: 900 }) + (sub ? T(w / 2, h * .72, 11, sub, { c: '#2b2d42', wt: 800 }) : ''), 'translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')');
}
/* ===== 01 E SE — SOBREVIVÊNCIA (16:9) ===== */
CENAS['01'] = { nome: '"E se" Sobrevivência', formato: 'horizontal', legenda: 'limpa', palavrasPorVez: 2, camera: ['push', 'none', 'panl'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#f2f3f5') + Pa('M0 330 L960 330 L960 540 L0 540Z', '#e2e4e8') + Pa('M0 540 L420 330 L540 330 L960 540Z', '#d5d8de');
    for (var i = 0; i < 7; i++) { var k = i / 7, x = 560 + i * 62 * (1 + k * 2.2), y = 120 - i * 18 * (1 + k), h = 230 + i * 34 * (1 + k), w = 70 * (1 + k * 2.2); var cols = ['#e8505b', '#f6a93b', '#4a90e2', '#7ed321', '#9b59b6', '#f5d33b']; for (var r = 0; r < 4; r++) o += R(x, y + r * h / 4, w, h / 4 - 10, cols[(i + r) % 6], { r: 3 }) + R(x, y + (r + 1) * h / 4 - 12, w, 8, '#c3c7cf'); }
    for (var j = 0; j < 7; j++) { var q = j / 7, xx = 400 - j * 62 * (1 + q * 2.2) - 70 * (1 + q * 2.2); o += R(xx, 150 - j * 14 * (1 + q), 70 * (1 + q * 2.2), 190 + j * 30 * (1 + q), '#e9ebef', { op: .9 }); }
    o += R(330, 70, 160, 34, '#2c5ea8', { r: 4 }) + T(410, 94, 16, 'ÁGUA MINERAL', { wt: 900 }) + L(360, 40, 360, 70, '#888', 2) + L(460, 40, 460, 70, '#888', 2);
    o += chr({ style: 'line', x: 420, y: 470, s: 1.25, shirt: '#2f8f7a', hat: 'beanie', arms: 'point', mood: 'neutral', look: 4 });
    o += EV(.45, chr({ style: 'line', x: 300, y: 420, s: .8, shirt: '#8a5a3a', mood: 'worried', hat: 'cap' }), 'fade');
    return o + hudSurv(4, .55, .4, 24, 18);
  },
  function (W, H) {
    var o = R(0, 0, W, H, 'url(#tiles)') + R(250, 30, 460, 430, '#4b4f5c', { r: 10 }) + R(270, 50, 420, 390, '#e6e8ec', { r: 4 }) + R(270, 50, 420, 390, 'url(#grid)') + R(240, 478, 480, 14, '#e03c3c', { r: 7 });
    var items = [['ARROZ', '#d6383f', '5 kg', 300, 90, -6], ['FEIJÃO', '#3a7a3a', '1 kg', 430, 70, 4], ['SARDINHA', '#3466b8', 'lata', 310, 300, 0], ['BISCOITO', '#c98a2e', 'pacote', 470, 240, -3], ['SAL', '#2c6fd0', '1 kg', 600, 320, 8], ['MACARRÃO', '#e8b33a', '500 g', 590, 110, -4], ['GÁS', '#2a4a9a', 'botijão', 420, 360, 2]];
    items.forEach(function (it, i) { o += EV(.08 + i * .12, itemCard(it[3], it[4], 84, 96, it[0], it[1], it[2], it[5]), 'drop'); });
    o += G(R(420, -40, 36, 130, '#2f8f7a', { r: 18, s: '#2b2d42', w: 3 }) + Ci(438, 92, 18, '#2b2d42'), '', 'class="bob"');
    return o + hudSurv(4, .5, .55, 24, 18) + EV(.5, R(440, 14, 50, 20, '#3a3d48', { r: 10 }) + T(465, 29, 12, '2x ▶▶', { wt: 900 }), 'fade');
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#e9ebef'), r = rnd(4), b = '';
    for (var row = 0; row < 4; row++) for (var c = 0; c < 22; c++) b += R(c * 46 - 10, 30 + row * 90, 34, 56, ['#e8505b', '#f6a93b', '#4a90e2', '#7ed321', '#9b59b6', '#f5d33b'][Math.floor(r() * 6)], { r: 4 });
    o += G(b, '', 'filter="url(#blur6)" opacity=".75"') + R(0, 380, W, 160, '#d9dce2');
    o += R(600, 300, 360, 110, '#5a5e6a', { r: 6 }) + R(600, 300, 360, 18, '#e03c3c') + R(820, 250, 70, 50, '#333', { r: 6 }) + R(828, 258, 54, 30, '#9fe8c9');
    o += R(690, 150, 120, 44, '#d62b2b', { r: 6 }) + T(750, 180, 20, 'CAIXA 3', { wt: 900 });
    o += Pa('M120 410 L300 410 L284 490 L136 490Z', 'none', { s: '#2b2d42', w: 4 }) + L(130, 450, 290, 450, '#2b2d42', 2) + R(150, 386, 40, 26, '#d6383f', { r: 3 }) + R(196, 380, 40, 32, '#f6a93b', { r: 3 }) + R(242, 388, 36, 22, '#3466b8', { r: 3 }) + Ci(160, 500, 9, '#2b2d42') + Ci(270, 500, 9, '#2b2d42');
    o += chr({ style: 'line', x: 350, y: 500, s: 1.35, shirt: '#2f8f7a', hat: 'beanie', mood: 'worried' });
    o += chr({ style: 'line', x: 560, y: 500, s: 1.35, shirt: '#8a5a3a', hat: 'cap', acc: '', mood: 'angry', flip: 1, arms: 'hips' });
    o += EV(.55, T(500, 360, 22, '+20', { c: '#e03c3c', wt: 900 }), 'pop');
    return o + hudSurv(4, .45, .7, 24, 18);
  }
] };
/* ===== 02 E SE — SOBREVIVÊNCIA SHORTS (9:16) ===== */
CENAS['02'] = { nome: '"E se" Sobrevivência — Shorts', formato: 'vertical', legenda: 'limpa', palavrasPorVez: 2, camera: ['push', 'none', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#dfe3ea') + R(0, 620, W, 340, '#c9ced8');
    o += R(70, 120, 400, 330, '#2b3a55', { s: '#2b2d42', w: 6 }) + G(rain(400, 330, 70, 3), 'translate(70 120)', 'clip-path="inset(0)"') + Pa('M70 330 L140 300 L200 320 L260 270 L330 310 L400 280 L470 300 L470 450 L70 450Z', '#1d2940') + L(270, 120, 270, 450, '#2b2d42', 6) + L(70, 285, 470, 285, '#2b2d42', 6);
    o += R(60, 450, 420, 16, '#9aa1ad', { s: '#2b2d42', w: 3 });
    o += R(80, 640, 380, 110, '#7b6fa8', { r: 18, s: '#2b2d42', w: 3 }) + R(70, 600, 70, 150, '#6a5f96', { r: 18, s: '#2b2d42', w: 3 }) + R(400, 600, 70, 150, '#6a5f96', { r: 18, s: '#2b2d42', w: 3 });
    o += chr({ style: 'line', x: 270, y: 700, s: 2.1, shirt: '#2f8f7a', hat: 'beanie', mood: 'worried', arms: 'down' });
    o += R(0, 870, W, 90, '#6fa8dc', { op: .55, x: 'class="bob"' });
    return o + hudSurv(37, .2, .35, 20, 20, 1.15);
  },
  function (W, H) {
    var o = R(0, 0, W, H, 'url(#tiles)') + R(40, 160, 460, 560, '#4b4f5c', { r: 12 }) + R(58, 178, 424, 524, '#e6e8ec', { r: 4 }) + R(58, 178, 424, 524, 'url(#grid)');
    o += T(270, 130, 30, 'INVENTÁRIO', { c: '#2b2d42', wt: 900, ls: 2 });
    var it = [['ÁGUA', '#3a8fd8', '3 L'], ['ARROZ', '#d6383f', '2 kg'], ['LANTERNA', '#444', 'pilhas'], ['REMÉDIO', '#2aa876', 'caixa'], ['ENLATADO', '#c98a2e', '4 un'], ['VELA', '#e8b33a', '6 un']];
    it.forEach(function (a, i) { o += EV(.06 + i * .11, itemCard(84 + (i % 2) * 196, 214 + Math.floor(i / 2) * 160, 172, 132, a[0], a[1], a[2], (i % 3 - 1) * 3), 'drop'); });
    o += EV(.82, G(R(0, 0, 120, 44, '#e03c3c', { r: 22 }) + T(60, 30, 22, '−1 ÁGUA', { wt: 900 }), 'translate(330 120)'), 'pop');
    return o + hudSurv(37, .18, .35, 20, 20, 1.15);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#2b2f3a') + R(0, 0, W, H, 'url(#grid)', { op: .25 });
    o += T(270, 250, 30, 'RESERVA DE ÁGUA', { c: '#cfd3dc', wt: 900, ls: 3 });
    o += R(90, 300, 360, 380, '#3a3f4c', { r: 30, s: '#cfd3dc', w: 4 }) + G(R(96, 306, 348, 368, '#3fa9ff', { r: 26 }), '', 'class="drain"');
    o += Pa('M96 560 q44 -16 88 0 t88 0 t88 0 t88 0 L444 674 L96 674Z', '#3fa9ff');
    o += counterTxt(270, 520, 110, 100, 12, '%', '#fff', { s: '#2b2f3a', w: 8 });
    o += EV(.6, G(R(-130, 0, 260, 50, '#e03c3c', { r: 25 }) + T(0, 34, 24, 'NÍVEL CRÍTICO', { wt: 900 }), 'translate(270 850)', 'class="pulse"'), 'pop');
    return o + hudSurv(37, .12, .3, 20, 20, 1.15);
  }
] };
/* ===== 03 EXPLICADOR 2.5D QUENTE (9:16) ===== */
function facade(W, H, seed, tone) {
  var o = R(0, 0, W, H, tone || '#c9a26a'), r = rnd(seed);
  for (var y = 40; y < H; y += 120) { o += R(0, y + 86, W, 10, '#a8824e'); for (var x = 20; x < W; x += 110) { o += R(x, y, 70, 80, '#3d4a5a', { op: .85 }) + R(x, y, 70, 10, '#8a6a3e') + R(x + 4, y + 40, 62, 3, '#556'); if (r() > .7) o += R(x + 4, y + 14, 62, 24, '#f2c66b', { op: .7 }); if (r() > .6) o += G(R(0, 0, 44, 30, '#e8e6e0', { s: '#888', w: 2 }) + Ci(16, 15, 10, 'none', { s: '#666', w: 2 }), 'translate(' + (x + 14) + ' ' + (y + 54) + ')'); o += Pa('M' + (x + 10) + ' ' + (y + 96) + ' l0 ' + (20 + r() * 40), 'none', { s: '#6d5a3c', w: 4, op: .4 }); } }
  return o;
}
CENAS['03'] = { nome: 'Explicador 2.5D (estilo documentário)', formato: 'vertical', legenda: 'destaque', palavrasPorVez: 3, corDestaque: '#ffc425', camera: ['tilt', 'push', 'push'], cenas: [
  function (W, H) {
    var o = G(facade(700, 1100, 5), 'translate(-80 -60) skewY(-8)');
    o += R(0, 0, W, H, '#f6c56b', { op: .16 });
    o += G(G(R(-60, -44, 120, 88, '#eceae4', { r: 6, s: '#9a9a9a', w: 3 }) + Ci(-10, 0, 32, '#d8d6d0', { s: '#777', w: 4 }) + Ci(-10, 0, 6, '#777') + R(36, -32, 16, 64, '#cc2a2a') + T(44, 10, 12, '35kg', { c: '#fff', wt: 900, x: 'transform="rotate(-90 44 6)"' }), '', 'class="spin" style="animation-duration:5s"'), 'translate(300 380)', 'class="fallg"');
    o += Pa('M362 340 q30 40 10 90', 'none', { s: '#222', w: 4 });
    o += EV(.25, counterTxt(380, 250, 66, 0, 80, 'km/h', '#ffd55a', { s: '#5a3a10', w: 6 }), 'pop');
    o += EV(.5, L(300, 460, 300, 600, '#d62b2b', 5) + Pa('M288 590 L300 614 L312 590Z', '#d62b2b'), 'fade');
    return o + vign(W, H, .7);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#c9b48a') + G(facade(260, 1000, 9, '#b9945c'), 'translate(-40 0)') + G(facade(260, 1000, 11, '#a8834e'), 'translate(330 -80)');
    o += R(0, 760, W, 200, '#7d7a74') + R(0, 760, W, 12, '#5a5650');
    o += R(30, 700, 140, 60, '#3d4a5a', { r: 18 }) + Ci(60, 760, 16, '#222') + Ci(140, 760, 16, '#222');
    o += chr({ style: 'flat', x: 290, y: 800, s: 1.9, shirt: '#e0b43a', pants: '#3a4a7a', skin: '#e2a877', hair: '#3a2416', hat: 'phones', arms: 'phone', mood: 'neutral', look: 3 });
    o += EV(.4, counterTxt(300, 150, 72, 0, 80, 'km/h', '#ffd55a', { s: '#5a3a10', w: 6 }), 'pop');
    return o + vign(W, H, .6);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#f1efe9') + R(0, 0, W, H, 'url(#grid)', { op: .3 });
    o += R(150, 120, 46, 640, '#f2c200', { s: '#8a6a10', w: 3 });
    for (var i = 0; i <= 10; i++) o += L(150, 120 + i * 64, 176, 120 + i * 64, '#5a4a10', 3) + T(186, 126 + i * 64, 14, (100 - i * 10), { a: 'start', c: '#5a4a10', wt: 800 });
    o += R(220, 740, 260, 24, '#55585f') + R(340, 520, 14, 220, '#888') + Ci(347, 500, 40, '#bfc3c9', { s: '#777', w: 3 });
    o += G(Pa('M300 470 Q300 410 347 406 Q394 410 394 470Z', '#f2c200', { s: '#8a6a10', w: 3 }) + R(292, 466, 110, 12, '#d9a800', { r: 6 }), '', 'class="bob"');
    o += G(R(318, 160, 60, 50, '#2b2b2b', { r: 4 }) + T(348, 192, 14, '5kg', { c: '#fff', wt: 800 }) + L(348, 210, 348, 300, '#555', 3), '', 'class="fallw"');
    o += EV(.55, counterTxt(300, 330, 72, 0, 49, 'J', '#2b2d42', { s: '#fff', w: 8 }), 'pop');
    return o;
  }
] };
/* ===== 04 CARTOON NOTURNO (9:16) ===== */
function nightRoom(W, H, wall) {
  var o = R(0, 0, W, H, wall || '#1f2a4a'); for (var x = 0; x < W; x += 54) o += R(x, 0, 27, 720, '#000', { op: .07 });
  o += R(0, 720, W, 240, '#3a2a24') + R(0, 720, W, 10, '#2a1c16');
  o += R(60, 140, 150, 160, '#0e1630', { s: '#4a3a2a', w: 10 }) + L(135, 140, 135, 300, '#4a3a2a', 6) + Pa('M160 180 a22 22 0 1 0 22 30 a17 17 0 1 1 -22 -30Z', '#fff4c9') + R(340, 160, 120, 90, '#4a3a2a', { s: '#2a1c16', w: 6 }) + Pa('M352 238 L390 200 L414 222 L430 206 L448 238Z', '#6a8a7a');
  return o;
}
CENAS['04'] = { nome: 'Cartoon Noturno (história)', formato: 'vertical', legenda: 'destaque', palavrasPorVez: 3, camera: ['push', 'shake', 'push'], cenas: [
  function (W, H) {
    var o = nightRoom(W, H) + R(0, 0, W, H, '#0a0f24', { op: .35 });
    o += chr({ style: 'toon', x: 270, y: 1240, s: 3.1, shirt: '#2f6fd0', skin: '#8a5a3a', hair: '#1a120e', mood: 'tired', look: 0 });
    return o + vign(W, H, .9);
  },
  function (W, H) {
    var o = nightRoom(W, H, '#4a1c2a');
    for (var x = 0; x < W; x += 54) o += R(x, 0, 27, 720, '#fff', { op: .04 });
    o += chr({ style: 'toon', x: 270, y: 820, s: 1.65, shirt: '#d6383f', skin: '#f2c29b', hair: '#6a3a1a', hs: 'long', mood: 'happy', arms: 'up' });
    o += EV(.1, burst(270, 210, 150, 'GOOOL', '#ffe135', '#e2232a', 92), 'pop') + confetti(W, H, 50, 4);
    return o + vign(W, H, .7);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#1a1430');
    o += Ci(270, 560, 520, '#c98a5a', { s: INK, w: 6 }) + Pa('M270 40 A520 520 0 0 1 270 1080 Q520 560 270 40Z', '#000', { op: .1 });
    o += E(140, 500, 115, 125, '#fff', { s: INK, w: 6 }) + E(400, 500, 115, 125, '#fff', { s: INK, w: 6 }) + Ci(160, 530, 26, INK) + Ci(380, 530, 26, INK) + Ci(170, 520, 8, '#fff') + Ci(390, 520, 8, '#fff');
    o += L(40, 340, 220, 330, INK, 14) + L(500, 340, 320, 330, INK, 14);
    o += R(170, 760, 200, 26, INK, { r: 13 });
    o += sweat(270, 120, 2.2) + G(sweat(470, 280, 1.8), '', 'style="animation-delay:.5s"') + G(sweat(80, 300, 1.4), '', 'style="animation-delay:.9s"');
    return o + vign(W, H, .8);
  }
] };
/* ===== 05 STICKER NOIR (9:16) ===== */
function noirBg(W, H, red) {
  return R(0, 0, W, H, '#0b0b0f') + Ci(W / 2, H * .42, 420, red ? '#5a0d14' : '#26262e', { op: .9, x: 'filter="url(#blur6)"' }) + Ci(W / 2, H * .42, 260, red ? '#8a1420' : '#3a3a44', { op: .6, x: 'filter="url(#blur6)"' });
}
CENAS['05'] = { nome: 'Sticker Noir', formato: 'vertical', legenda: 'impacto', palavrasPorVez: 2, corDestaque: '#ff2b3a', camera: ['push', 'panr', 'push'], cenas: [
  function (W, H) {
    var o = noirBg(W, H, 1);
    o += chr({ style: 'sticker', x: 270, y: 820, s: 1.5, shirt: '#2a2a30', pants: '#1a1a1e', skin: '#e8d8c8', hat: 'fedora', mood: 'angry', arms: 'hips', hair: '#111' });
    o += EV(.25, G(T(0, 0, 70, 'O ÚLTIMO', { f: 'Anton', wt: 400, c: '#111' }) + T(0, 72, 70, 'SUSPEITO', { f: 'Anton', wt: 400, c: '#ff2b3a' }), 'translate(270 110) rotate(-4)', 'filter="url(#stk)"'), 'pop');
    return o + grain(W, H, .35) + vign(W, H, 1);
  },
  function (W, H) {
    var o = noirBg(W, H, 0), it = [];
    it.push(G(R(-40, -70, 80, 140, '#1a1a1e', { r: 12 }) + R(-32, -60, 64, 110, '#ff2b3a', { r: 4 }) + T(0, 0, 18, '3 CHAMADAS', { c: '#fff', wt: 900, x: 'transform="rotate(-90)"' }), 'translate(130 300) rotate(-12)', 'filter="url(#stk)"'));
    it.push(G(Ci(0, 0, 34, 'none', { s: '#c9c9c9', w: 12 }) + R(28, -8, 90, 16, '#c9c9c9') + R(96, 8, 12, 22, '#c9c9c9') + R(76, 8, 12, 16, '#c9c9c9'), 'translate(330 290) rotate(18)', 'filter="url(#stk)"'));
    it.push(G(E(0, 0, 40, 60, '#2a2a30') + E(-14, -76, 12, 14, '#2a2a30') + E(10, -84, 10, 12, '#2a2a30') + E(30, -76, 9, 11, '#2a2a30'), 'translate(160 600) rotate(-20)', 'filter="url(#stk)"'));
    it.push(G(R(-70, -50, 140, 100, '#e8e2d4') + R(-60, -40, 120, 70, '#2a2a30') + T(0, 46, 16, 'FOTO 1983', { c: '#ff2b3a', f: 'Typewriter', wt: 400 }), 'translate(370 620) rotate(8)', 'filter="url(#stk)"'));
    it.forEach(function (s, i) { o += EV(.06 + i * .17, s, 'pop'); });
    return o + grain(W, H, .35) + vign(W, H, 1);
  },
  function (W, H) {
    var o = noirBg(W, H, 1);
    o += chr({ style: 'sticker', x: 150, y: 780, s: 1.2, shirt: '#2a2a30', pants: '#1a1a1e', skin: '#e8d8c8', hat: 'fedora', mood: 'angry', look: 6 });
    o += chr({ style: 'sticker', x: 400, y: 780, s: 1.2, shirt: '#8a1420', pants: '#1a1a1e', skin: '#e8d8c8', hs: 'long', hair: '#111', mood: 'worried', flip: 1, look: 6 });
    o += EV(.3, G(T(0, 0, 150, '?', { f: 'Anton', wt: 400, c: '#ff2b3a' }), 'translate(275 360)', 'filter="url(#stk)" class="pulse"'), 'pop');
    return o + grain(W, H, .35) + vign(W, H, 1);
  }
] };
/* ===== 06 CONVERSA DE CELULAR (9:16) ===== */
CENAS['06'] = { nome: 'História em Conversa de Celular', formato: 'vertical', legenda: 'destaque', palavrasPorVez: 3, camera: ['none', 'push', 'shake'], cenas: [
  function (W, H) {
    return R(0, 0, W, H, '#14182a') + Ci(270, 480, 300, '#2a3a6a', { op: .5, x: 'filter="url(#blur6)"' }) + phoneChat(80, 90, 380, 'GRUPO DA FAMÍLIA', 'Mãe, Pai, Tia Rosa, você', [{ who: 'Mãe', txt: 'Alguém viu o cofre??', t: .05 }, { who: 'Tia Rosa', c: '#2a7ad0', txt: 'Não fui eu 👀', t: .3 }, { who: 'Pai', c: '#8a3ad0', txt: 'Tava aberto ontem', t: .55 }, { who: 'Você', c: '#1f6b52', txt: '...', t: .8, me: 1 }]);
  },
  function (W, H) {
    var o = nightRoom(W, H, '#151c34') + R(0, 0, W, H, '#000', { op: .45 });
    o += Ci(300, 470, 160, '#7fd3ff', { op: .25, x: 'filter="url(#blur6)" class="glow"' });
    o += chr({ style: 'toon', x: 270, y: 920, s: 2.1, shirt: '#3a3a4a', skin: '#e0b090', hair: '#2a1a10', mood: 'worried', arms: 'phone', look: 4 });
    return o + vign(W, H, .9);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#0e1220');
    ['Mãe: CADÊ VOCÊ?', 'Pai: atende o telefone', 'Tia Rosa: eu vi tudo 😶'].forEach(function (m, i) { o += EV(.05 + i * .2, G(R(0, 0, 440, 84, '#f2f2f5', { r: 20, op: .96 }) + R(16, 16, 52, 52, '#1f6b52', { r: 12 }) + T(42, 52, 26, '💬', {}) + T(84, 36, 14, 'MENSAGENS · agora', { a: 'start', c: '#666', wt: 800 }) + T(84, 62, 19, m, { a: 'start', c: '#111', wt: 800 }), 'translate(50 ' + (120 + i * 100) + ')'), 'slide'); });
    o += chr({ style: 'toon', x: 270, y: 1060, s: 2.2, shirt: '#3a3a4a', skin: '#e0b090', hair: '#2a1a10', mood: 'shock' });
    return o + vign(W, H, .8);
  }
] };
/* ===== 07 MAPA "E SE" (16:9) ===== */
function land(seed, cx, cy, rr) { var r = rnd(seed), p = ''; for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2, d = rr * (.7 + r() * .45); p += (i ? 'L' : 'M') + (cx + Math.cos(a) * d * 1.3).toFixed(0) + ' ' + (cy + Math.sin(a) * d).toFixed(0); } return p + 'Z'; }
function mapBase(W, H) {
  var o = R(0, 0, W, H, '#1d5c8c') + R(0, 0, W, H, 'url(#grid)', { op: .15 });
  o += Pa(land(7, 380, 280, 190), '#e9d9a6', { s: '#2b2d42', w: 4 }) + Pa(land(12, 760, 170, 90), '#e9d9a6', { s: '#2b2d42', w: 4 }) + Pa(land(21, 790, 430, 70), '#e9d9a6', { s: '#2b2d42', w: 4 });
  o += Pa(land(31, 330, 250, 80), '#9fcf7a', { op: .9 }) + Pa(land(44, 460, 340, 60), '#c9a26a', { op: .8 });
  return o;
}
function pin(x, y, col, label) { return G(Pa('M0 0 C-18 -24 -18 -50 0 -50 C18 -50 18 -24 0 0Z', col, { s: '#2b2d42', w: 3 }) + Ci(0, -34, 7, '#fff') + (label ? G(R(-label.length * 5 - 10, -88, label.length * 10 + 20, 28, '#2b2d42', { r: 14 }) + T(0, -68, 15, label, { wt: 900 }), '') : ''), 'translate(' + x + ' ' + y + ')'); }
CENAS['07'] = { nome: 'Mapa "E se" (geografia)', formato: 'horizontal', legenda: 'destaque', palavrasPorVez: 3, camera: ['push', 'pull', 'push'], cenas: [
  function (W, H) {
    var o = mapBase(W, H);
    o += EV(.15, pin(300, 230, '#e03c3c', 'CAPITAL'), 'drop') + EV(.35, pin(470, 330, '#f6a93b', 'PORTO'), 'drop') + EV(.55, pin(760, 170, '#3fa9ff', 'ILHA NORTE'), 'drop');
    o += EV(.7, Pa('M300 200 Q520 60 750 130', 'none', { s: '#fff', w: 5, x: 'stroke-dasharray="14 12"' }) + Pa('M738 116 L760 130 L734 140Z', '#fff'), 'fade');
    return o + vign(W, H, .5);
  },
  function (W, H) {
    var o = mapBase(W, H);
    [60, 120, 180, 240].forEach(function (r, i) { o += EV(i * .15, Ci(380, 280, r, '#e03c3c', { op: .18 - i * .03, s: '#e03c3c', w: 3 }), 'pop'); });
    o += pin(380, 290, '#e03c3c');
    o += EV(.5, G(R(-120, -40, 240, 80, '#2b2d42', { r: 12, op: .92 }) + counterTxt(0, 24, 52, 0, 1200, 'km', '#ffd21f', { s: '#2b2d42', w: 2 }), 'translate(760 300)'), 'pop');
    return o;
  },
  function (W, H) {
    var o = mapBase(W, H);
    o += R(0, 0, W, H, '#3fa9ff', { op: .45, x: 'class="flood"' });
    o += EV(.3, G(R(-150, -36, 300, 72, '#e03c3c', { r: 36 }) + T(0, 14, 34, 'INUNDADO', { wt: 900 }), 'translate(380 280) rotate(-6)'), 'pop');
    o += EV(.55, G(R(0, 0, 210, 110, '#2b2d42', { r: 14, op: .92 }) + T(105, 34, 16, 'TERRA SECA', { c: '#cfd3dc', wt: 800 }) + counterTxt(105, 92, 52, 100, 23, '%', '#fff', { w: 2, s: '#2b2d42' }), 'translate(720 30)'), 'slide');
    return o;
  }
] };
/* ===== 08 LINHA DO TEMPO (16:9) ===== */
function cityRow(W, base, col, win, seed, ruin) { var r = rnd(seed), o = ''; for (var x = -10; x < W; x += 70 + r() * 40) { var h = 80 + r() * 200, w = 50 + r() * 40; o += ruin ? Pa('M' + x + ' ' + base + ' L' + x + ' ' + (base - h) + ' L' + (x + w * .4) + ' ' + (base - h + 30) + ' L' + (x + w * .7) + ' ' + (base - h - 10) + ' L' + (x + w) + ' ' + (base - h + 50) + ' L' + (x + w) + ' ' + base + 'Z', col) : R(x, base - h, w, h, col); if (win && !ruin) for (var y = base - h + 12; y < base - 14; y += 24) for (var xx = x + 8; xx < x + w - 10; xx += 16) if (r() > .4) o += R(xx, y, 8, 12, win); } return o; }
CENAS['08'] = { nome: 'Linha do Tempo "Dia 1 → Ano 10"', formato: 'horizontal', legenda: 'destaque', palavrasPorVez: 3, corDestaque: '#5ff2c4', camera: ['panr', 'none', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#0f1730') + starsBg(W, H, 50, 8) + L(60, 280, 900, 280, '#2c3a66', 10) + G(L(60, 280, 900, 280, '#5ff2c4', 10, 'stroke-dasharray="840" stroke-dashoffset="840"'), '', 'class="drawl"');
    [['DIA 1', 'tudo normal'], ['MÊS 1', 'falta comida'], ['ANO 1', 'cidades vazias'], ['ANO 10', 'natureza volta']].forEach(function (m, i) {
      var x = 110 + i * 250; o += EV(.1 + i * .2, Ci(x, 280, 18, '#5ff2c4', { s: '#0f1730', w: 5 }) + G(R(-90, 0, 180, 92, '#1a2546', { r: 12, s: '#2c3a66', w: 2 }) + T(0, 36, 28, m[0], { f: 'Anton', wt: 400, c: '#fff' }) + T(0, 68, 16, m[1], { c: '#9fb0d6', wt: 800 }), 'translate(' + x + ' ' + (i % 2 ? 320 : 130) + ')'), 'pop');
    });
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W / 2, H, '#8fd3ff') + cityRow(W / 2, 470, '#4a6fa5', '#ffe39a', 3) + R(0, 470, W / 2, 70, '#6a7a8a');
    o += R(W / 2, 0, W / 2, H, '#7a8a6a') + G(cityRow(W / 2, 470, '#4a4a42', '', 3, 1) + R(0, 470, W / 2, 70, '#3a5a2a'), 'translate(' + W / 2 + ' 0)');
    var r = rnd(7); for (var i = 0; i < 30; i++) o += Ci(W / 2 + r() * W / 2, 300 + r() * 180, 10 + r() * 22, ['#3f8f3a', '#5aa04a', '#2f6f2a'][i % 3]);
    o += R(W / 2 - 4, 0, 8, H, '#fff');
    o += G(R(-80, 0, 160, 48, '#111', { r: 24 }) + T(0, 33, 24, 'ANTES', { wt: 900 }), 'translate(240 40)') + G(R(-90, 0, 180, 48, '#5ff2c4', { r: 24 }) + T(0, 33, 24, 'DEPOIS', { wt: 900, c: '#0f1730' }), 'translate(720 40)');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#0f1730');
    for (var i = 0; i < 6; i++) o += G(R(-120, -150, 240, 300, '#f4f1ea', { r: 10, s: '#2c3a66', w: 3 }) + R(-120, -150, 240, 60, '#e03c3c', { r: 10 }) + T(0, -110, 24, ['JAN', 'MAR', 'JUN', 'SET', 'DEZ', 'ANO 10'][i], { wt: 900 }), 'translate(' + (480 + i * 4) + ' ' + (280 - i * 4) + ') rotate(' + (i * 3 - 8) + ')', 'class="ev drop" data-t="' + (i * .12) + '"');
    o += EV(.75, counterTxt(480, 330, 120, 0, 10, 'ANOS', '#0f1730', { s: '#f4f1ea', w: 2 }), 'pop');
    return o + vign(W, H, .6);
  }
] };
/* ===== 09 COMPARAÇÃO DE ESCALA (9:16) ===== */
CENAS['09'] = { nome: 'Comparação de Escala', formato: 'vertical', legenda: 'destaque', legendaAltura: 4, palavrasPorVez: 3, corDestaque: '#7cf29a', camera: ['tilt', 'push', 'none'], cenas: [
  function (W, H) {
    var o = L(20, 820, 520, 820, '#cfd3dc', 4);
    [['PESSOA', 1.7, 40, '#ffcf33'], ['CASA', 8, 140, '#3fa9ff'], ['PRÉDIO', 100, 360, '#ff6b6b'], ['?', 330, 620, '#7cf29a']].forEach(function (b, i) {
      var x = 50 + i * 120, h = Math.min(b[2], 600);
      o += EV(i * .18, G(R(0, 820 - h, 90, h, b[3], { r: 8 }) + T(45, 846, 16, b[0], { wt: 900, c: '#cfd3dc' }) + counterTxt(45, 806 - h, 30, 0, b[1], 'm', '#fff', { s: '#101820', w: 5 }), 'translate(' + x + ' 0)'), 'fade');
    });
    return R(0, 0, W, H, '#101820') + R(0, 0, W, H, 'url(#grid)', { op: .2 }) + G(o, 'translate(0 -70)') + chr({ style: 'flat', x: 95, y: 750, s: .16, shirt: '#ffcf33' });
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#05070f') + starsBg(W, H, 80, 2);
    o += EV(0, Ci(130, 760, 40, '#3fa9ff', { s: '#fff', w: 3 }) + T(130, 830, 18, 'PEQUENO', { wt: 900 }), 'pop');
    o += EV(.3, Ci(340, 420, 220, '#ff9a3a', { x: 'filter="url(#glowf)"' }) + Ci(340, 420, 220, 'none', { s: '#ffd28a', w: 4 }) + T(340, 430, 30, 'GIGANTE', { wt: 900 }), 'pop');
    o += EV(.6, counterTxt(270, 120, 76, 1, 1300, 'x', '#7cf29a', { s: '#05070f', w: 6 }), 'pop');
    return o;
  },
  function (W, H) {
    var o = R(0, 0, W / 2, H, '#ff4f6d') + R(W / 2, 0, W / 2, H, '#3f7bff');
    o += chr({ style: 'toon', x: 140, y: 560, s: 1.1, shirt: '#fff', mood: 'angry' }) + chr({ style: 'toon', x: 400, y: 560, s: 1.1, shirt: '#111', skin: '#8a5a3a', hair: '#111', hs: 'curly', mood: 'angry', flip: 1 });
    o += EV(.05, Ci(270, 330, 62, '#ffd21f', { s: INK, w: 6 }) + T(270, 352, 58, 'VS', { f: 'Anton', wt: 400, c: INK }), 'pop');
    [['FORÇA', .8, .6], ['VELOCIDADE', .4, .9], ['RESISTÊNCIA', .7, .7]].forEach(function (s, i) { var y = 600 + i * 84; o += EV(.25 + i * .18, T(270, y, 18, s[0], { wt: 900 }) + R(40, y + 12, 200, 22, '#000', { op: .3, r: 11 }) + R(240 - 200 * s[1], y + 12, 200 * s[1], 22, '#fff', { r: 11 }) + R(300, y + 12, 200, 22, '#000', { op: .3, r: 11 }) + R(300, y + 12, 200 * s[2], 22, '#fff', { r: 11 }), 'fade'); });
    return o;
  }
] };
/* ===== 10 TRUE CRIME SILHUETA (16:9) ===== */
CENAS['10'] = { nome: 'True Crime Silhueta', formato: 'horizontal', legenda: 'caixa', palavrasPorVez: 3, camera: ['push', 'panl', 'push'], cenas: [
  function (W, H) {
    var o = R(0, 0, W, H, '#0a0c14') + R(0, 380, W, 160, '#121520');
    o += R(80, 40, 220, 340, '#141826') + R(660, 20, 300, 360, '#141826');
    for (var y = 70; y < 340; y += 60) { o += R(110, y, 40, 30, '#1e2436') + R(200, y, 40, 30, y === 190 ? '#ffd27a' : '#1e2436'); o += R(700, y, 40, 30, '#1e2436') + R(800, y, 40, 30, '#1e2436'); }
    o += L(480, 80, 480, 400, '#2a2e3a', 8) + R(456, 70, 48, 16, '#2a2e3a', { r: 6 }) + lightCone(480, 86, 380, 330, '#ffe9b0', .5) + E(480, 410, 180, 26, '#ffe9b0', { op: .2 });
    o += chr({ style: 'sil', x: 520, y: 420, s: .95, hat: 'fedora', arms: 'down' }) + Pa('M520 420 L760 470 L780 460 L540 414Z', '#000', { op: .6 });
    o += EV(.5, E(498, 214, 6, 3, '#ff2b3a', { x: 'filter="url(#glowf)"' }) + E(522, 214, 6, 3, '#ff2b3a', { x: 'filter="url(#glowf)"' }), 'fade');
    return o + rain(W, H, 50, 4, '#6a7a9a') + vign(W, H, 1);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#3a2a1e') + R(30, 30, 900, 480, '#b48a5a', { r: 4, s: '#5a3a20', w: 10 });
    var ph = [[140, 90, -6], [420, 70, 4], [700, 100, -3], [260, 300, 5], [580, 310, -5]];
    ph.forEach(function (p, i) { o += EV(i * .12, G(R(-70, -50, 140, 150, '#f4f1ea') + R(-60, -40, 120, 100, '#2a2a30') + G(chr({ style: 'sil', x: 0, y: 90, s: .38 }), '', '') + T(0, 92, 13, ['SUSPEITO 1', 'VÍTIMA', 'TESTEMUNHA', 'CARRO', 'LOCAL'][i], { c: '#222', f: 'Typewriter', wt: 400 }) + Ci(0, -42, 6, '#d62b2b'), 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')'), 'pop'); });
    o += EV(.65, Pa('M140 50 L420 30 L700 60 M420 30 L580 270 M140 50 L260 260 L580 270', 'none', { s: '#d62b2b', w: 3 }), 'fade');
    return o + vign(W, H, .7);
  },
  function (W, H) {
    var o = R(0, 0, W, H, '#14161e') + L(480, 0, 480, 90, '#333', 4) + Pa('M430 90 L530 90 L500 70 L460 70Z', '#2a2e3a') + lightCone(480, 90, 520, 450, '#fff2c8', .45);
    o += R(240, 380, 480, 40, '#3a3020') + R(260, 420, 20, 120, '#2a2016') + R(680, 420, 20, 120, '#2a2016');
    o += chr({ style: 'sil', x: 300, y: 440, s: 1.05, arms: 'down' }) + chr({ style: 'flat', x: 660, y: 440, s: 1, shirt: '#3a4a6a', pants: '#222', skin: '#d9a77a', mood: 'angry', flip: 1, arms: 'point' });
    o += EV(.5, R(400, 360, 70, 20, '#f4f1ea', { x: 'transform="rotate(-6 435 370)"' }), 'drop');
    return o + vign(W, H, 1);
  }
] };
