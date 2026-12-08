/* ============================================================
   MOTOR DE ANIMAÇÃO — Templates Canal Dark
   Não precisa mexer aqui. Edite só o bloco TEXTO de cada template.
   ============================================================ */
var INK = '#1d1b26';
function st(c, w) { return c ? ' stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' : ''; }
function R(x, y, w, h, f, o) { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r || 0) + '" fill="' + f + '"' + st(o.s, o.w || 3) + (o.op != null ? ' opacity="' + o.op + '"' : '') + (o.x ? ' ' + o.x : '') + '/>'; }
function Ci(x, y, r, f, o) { o = o || {}; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + st(o.s, o.w || 3) + (o.op != null ? ' opacity="' + o.op + '"' : '') + (o.x ? ' ' + o.x : '') + '/>'; }
function E(x, y, rx, ry, f, o) { o = o || {}; return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + st(o.s, o.w || 3) + (o.op != null ? ' opacity="' + o.op + '"' : '') + (o.x ? ' ' + o.x : '') + '/>'; }
function Pa(d, f, o) { o = o || {}; return '<path d="' + d + '" fill="' + (f || 'none') + '"' + st(o.s, o.w || 3) + (o.op != null ? ' opacity="' + o.op + '"' : '') + (o.x ? ' ' + o.x : '') + '/>'; }
function L(a, b, c, d, col, w, x) { return '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"' + (x ? ' ' + x : '') + '/>'; }
function T(x, y, s, txt, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="' + (o.a || 'middle') + '" font-family="' + (o.f || 'Mont') + '" font-weight="' + (o.wt || 800) + '" fill="' + (o.c || '#fff') + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.w || 4) + '" paint-order="stroke"' : '') + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + (o.x ? ' ' + o.x : '') + '>' + txt + '</text>'; }
function G(inner, tr, x) { return '<g' + (tr ? ' transform="' + tr + '"' : '') + (x ? ' ' + x : '') + '>' + inner + '</g>'; }
/* aparece no momento t (0..1) da cena */
function EV(t, inner, anim) { return '<g class="ev ' + (anim || 'pop') + '" data-t="' + t + '">' + inner + '</g>'; }
function lerpCol(a, b, k) { var p = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }; var o = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * k); o += ('0' + v.toString(16)).slice(-2); } return o; }
function rnd(seed) { var s = seed || 1; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

/* ---------- PERSONAGENS ----------
   estilos: toon (cartoon olhão), line (traço fino "E se"), flat (2.5D sem contorno),
   sticker (toon com borda branca), sil (silhueta), paper (recorte) */
function chr(o) {
  var d = { x: 0, y: 0, s: 1, style: 'toon', skin: '#f2c29b', shirt: '#3b7dd8', pants: '#2b2d42', shoe: '#222', hair: '#3a2416', hs: 'short', hat: '', mood: 'neutral', arms: 'down', look: 0, flip: 0, acc: '' };
  for (var k in o) d[k] = o[k];
  var body = d.style === 'line' ? chrLine(d) : d.style === 'flat' ? chrFlat(d) : chrToon(d);
  var filt = d.style === 'sticker' ? ' filter="url(#stk)"' : d.style === 'sil' ? ' filter="url(#sil)"' : d.style === 'paper' ? ' filter="url(#paper)"' : '';
  return '<g transform="translate(' + d.x + ' ' + d.y + ') scale(' + (d.flip ? -d.s : d.s) + ' ' + d.s + ')"><g class="' + (d.anim || 'breathe') + '"' + filt + '>' + body + '</g></g>';
}
function arm(sx, sy, ex, ey, hx, hy, col, skin, s, w) {
  return Pa('M' + sx + ' ' + sy + ' Q' + ex + ' ' + ey + ' ' + hx + ' ' + hy, 'none', { s: s || INK, w: w + 6 }) + Pa('M' + sx + ' ' + sy + ' Q' + ex + ' ' + ey + ' ' + hx + ' ' + hy, 'none', { s: col, w: w }) + Ci(hx, hy, w * .62, skin, { s: s || INK, w: 3 });
}
function chrToon(d) {
  var sk = d.skin, o = '', S = INK, hx = -230;
  var A = { down: [[-40, -162, -58, -128, -60, -92], [40, -162, 58, -128, 60, -92]], up: [[-40, -165, -70, -205, -76, -262], [40, -165, 70, -205, 76, -262]], hips: [[-40, -162, -84, -130, -44, -104], [40, -162, 84, -130, 44, -104]], point: [[-40, -162, -58, -128, -60, -92], [40, -165, 90, -168, 132, -176]], phone: [[-40, -162, -58, -128, -60, -92], [40, -162, 56, -120, 18, -150]], shrug: [[-40, -162, -90, -150, -84, -196], [40, -162, 90, -150, 84, -196]], wave: [[-40, -162, -58, -128, -60, -92], [40, -165, 84, -190, 78, -262]] }[d.arms];
  o += E(0, 4, 54, 9, '#000', { op: .18 });
  o += R(-34, -20, 30, 20, d.shoe, { r: 8, s: S, w: 3 }) + R(4, -20, 30, 20, d.shoe, { r: 8, s: S, w: 3 });
  o += R(-30, -92, 26, 76, d.pants, { s: S, w: 3 }) + R(4, -92, 26, 76, d.pants, { s: S, w: 3 });
  o += Pa('M-42 -96 L-40 -160 Q0 -176 40 -160 L42 -96 Z', d.shirt, { s: S, w: 3 }) + Pa('M8 -160 L40 -160 L42 -96 L14 -96Z', '#000', { op: .12 });
  o += Pa('M-12 -168 Q0 -158 12 -168', 'none', { s: S, w: 3 });
  o += arm(A[0][0], A[0][1], A[0][2], A[0][3], A[0][4], A[0][5], d.shirt, sk, S, 15);
  if (d.arms !== 'phone') o += arm(A[1][0], A[1][1], A[1][2], A[1][3], A[1][4], A[1][5], d.shirt, sk, S, 15);
  /* head */
  if (d.hs === 'long') o += Pa('M-62 ' + (hx - 10) + ' Q-70 ' + (hx + 70) + ' -46 ' + (hx + 74) + ' L46 ' + (hx + 74) + ' Q70 ' + (hx + 70) + ' 62 ' + (hx - 10) + 'Z', d.hair, { s: S, w: 3 });
  o += Ci(-58, hx + 6, 11, sk, { s: S, w: 3 }) + Ci(58, hx + 6, 11, sk, { s: S, w: 3 });
  o += Ci(0, hx, 60, sk, { s: S, w: 3.5 });
  o += Pa('M30 ' + (hx - 48) + ' A60 60 0 0 1 30 ' + (hx + 52) + ' Q52 ' + hx + ' 30 ' + (hx - 48) + 'Z', '#000', { op: .08 });
  if (d.hs === 'short' || d.hs === 'long') o += Pa('M-60 ' + (hx - 4) + ' Q-62 ' + (hx - 66) + ' 0 ' + (hx - 64) + ' Q62 ' + (hx - 66) + ' 60 ' + (hx - 4) + ' Q40 ' + (hx - 34) + ' 10 ' + (hx - 30) + ' Q-30 ' + (hx - 40) + ' -60 ' + (hx - 4) + 'Z', d.hair, { s: S, w: 3 });
  if (d.hs === 'curly') { var cc = ''; for (var i = 0; i < 9; i++) { var a = Math.PI * (1.05 + i * .11); cc += Ci(Math.cos(a) * 54, hx + Math.sin(a) * 50, 19, d.hair, { s: S, w: 3 }); } o += cc; }
  if (d.hs === 'bun') o += Ci(0, hx - 70, 22, d.hair, { s: S, w: 3 }) + Pa('M-60 ' + (hx - 4) + ' Q-62 ' + (hx - 66) + ' 0 ' + (hx - 64) + ' Q62 ' + (hx - 66) + ' 60 ' + (hx - 4) + ' Q0 ' + (hx - 44) + ' -60 ' + (hx - 4) + 'Z', d.hair, { s: S, w: 3 });
  /* face */
  var m = d.mood, lk = d.look, ey = hx - 4;
  if (m === 'happy') { o += Pa('M-34 ' + ey + ' Q-22 ' + (ey - 16) + ' -10 ' + ey, 'none', { s: S, w: 5 }) + Pa('M10 ' + ey + ' Q22 ' + (ey - 16) + ' 34 ' + ey, 'none', { s: S, w: 5 }); }
  else {
    var er = m === 'shock' ? 20 : 17, pr = m === 'shock' ? 5 : 8;
    o += E(-22, ey, er - 2, er, '#fff', { s: S, w: 3 }) + E(22, ey, er - 2, er, '#fff', { s: S, w: 3 });
    o += Ci(-20 + lk, ey + 2, pr, S) + Ci(24 + lk, ey + 2, pr, S) + Ci(-17 + lk, ey - 2, 2.5, '#fff') + Ci(27 + lk, ey - 2, 2.5, '#fff');
    if (m === 'tired') o += Pa('M-40 ' + (ey - 2) + ' Q-22 ' + (ey - 26) + ' -4 ' + (ey - 2) + 'Z', sk, { s: S, w: 3 }) + Pa('M4 ' + (ey - 2) + ' Q22 ' + (ey - 26) + ' 40 ' + (ey - 2) + 'Z', sk, { s: S, w: 3 }) + Pa('M-36 ' + (ey + 22) + ' Q-22 ' + (ey + 28) + ' -8 ' + (ey + 22), 'none', { s: '#7a4a6a', w: 3 }) + Pa('M8 ' + (ey + 22) + ' Q22 ' + (ey + 28) + ' 36 ' + (ey + 22), 'none', { s: '#7a4a6a', w: 3 });
  }
  if (m === 'angry') o += L(-38, ey - 26, -8, ey - 16, S, 6) + L(38, ey - 26, 8, ey - 16, S, 6);
  if (m === 'worried' || m === 'shock') o += L(-36, ey - 24, -10, ey - 30, S, 5) + L(36, ey - 24, 10, ey - 30, S, 5);
  if (m === 'worried') o += Pa('M54 ' + (ey - 30) + ' q8 14 0 22 q-8 -8 0 -22Z', '#7fd3ff', { s: S, w: 2.5, x: 'class="drip"' });
  var my = hx + 32;
  o += { neutral: Pa('M-12 ' + my + ' L12 ' + my, 'none', { s: S, w: 4 }), happy: Pa('M-18 ' + (my - 4) + ' Q0 ' + (my + 22) + ' 18 ' + (my - 4) + 'Z', '#7a2230', { s: S, w: 3 }), shock: E(0, my + 4, 11, 15, '#5a1a24', { s: S, w: 3 }), worried: Pa('M-14 ' + (my + 4) + ' q7 -8 14 0 q7 8 14 0', 'none', { s: S, w: 3.5 }), angry: Pa('M-16 ' + (my + 6) + ' Q0 ' + (my - 6) + ' 16 ' + (my + 6), 'none', { s: S, w: 4 }), tired: Pa('M-10 ' + (my + 2) + ' L10 ' + (my + 2), 'none', { s: S, w: 4 }) }[m];
  /* hats */
  if (d.hat === 'beanie') o += Pa('M-58 ' + (hx - 14) + ' Q-56 ' + (hx - 78) + ' 0 ' + (hx - 78) + ' Q56 ' + (hx - 78) + ' 58 ' + (hx - 14) + 'Z', '#e8a33a', { s: S, w: 3 }) + R(-62, hx - 26, 124, 18, '#c9851f', { r: 8, s: S, w: 3 });
  if (d.hat === 'cap') o += Pa('M-56 ' + (hx - 20) + ' Q-50 ' + (hx - 76) + ' 0 ' + (hx - 74) + ' Q50 ' + (hx - 76) + ' 56 ' + (hx - 20) + 'Z', '#c0392b', { s: S, w: 3 }) + Pa('M20 ' + (hx - 26) + ' Q70 ' + (hx - 30) + ' 92 ' + (hx - 14) + ' L56 ' + (hx - 14) + 'Z', '#a52a1f', { s: S, w: 3 });
  if (d.hat === 'helmet') o += Pa('M-62 ' + (hx - 12) + ' Q-60 ' + (hx - 80) + ' 0 ' + (hx - 80) + ' Q60 ' + (hx - 80) + ' 62 ' + (hx - 12) + 'Z', '#f2c200', { s: S, w: 3 }) + R(-70, hx - 18, 140, 12, '#d9a800', { r: 6, s: S, w: 3 });
  if (d.hat === 'phones') o += Pa('M-62 ' + hx + ' Q-62 ' + (hx - 76) + ' 0 ' + (hx - 76) + ' Q62 ' + (hx - 76) + ' 62 ' + hx, 'none', { s: S, w: 9 }) + R(-74, hx - 16, 22, 40, S, { r: 9 }) + R(52, hx - 16, 22, 40, S, { r: 9 });
  if (d.hat === 'fedora') o += E(0, hx - 44, 86, 14, '#2b2b33', { s: S, w: 3 }) + Pa('M-46 ' + (hx - 46) + ' L-38 ' + (hx - 100) + ' Q0 ' + (hx - 112) + ' 38 ' + (hx - 100) + ' L46 ' + (hx - 46) + 'Z', '#2b2b33', { s: S, w: 3 }) + R(-45, hx - 66, 90, 10, '#9e2a2a');
  if (d.arms === 'phone') o += R(4, -196, 26, 46, '#222', { r: 6, s: S, w: 3 }) + R(8, -192, 18, 36, '#7fd3ff', { r: 3, x: 'class="glow"' }) + arm(40, -162, 56, -120, 18, -150, d.shirt, sk, S, 15);
  return o + (d.acc || '');
}
function chrLine(d) {
  var S = '#2b2d42', o = '', hx = -150;
  o += E(0, 3, 34, 6, '#000', { op: .12 });
  o += L(-10, -62, -16, -6, S, 6) + L(10, -62, 16, -6, S, 6) + Pa('M-28 -4 Q-16 -14 -6 -4Z', S) + Pa('M6 -4 Q16 -14 28 -4Z', S);
  var arms = { down: L(-22, -104, -32, -66, S, 5) + L(22, -104, 32, -66, S, 5), up: L(-22, -108, -36, -150, S, 5) + L(22, -108, 36, -150, S, 5), point: L(-22, -104, -32, -66, S, 5) + L(22, -106, 62, -112, S, 5), hips: Pa('M-22 -104 L-40 -86 L-24 -70', 'none', { s: S, w: 5 }) + Pa('M22 -104 L40 -86 L24 -70', 'none', { s: S, w: 5 }) }[d.arms] || '';
  o += arms;
  o += Pa('M-26 -60 L-24 -112 Q0 -122 24 -112 L26 -60Z', d.shirt, { s: S, w: 3 }) + L(0, -116, 0, -62, S, 2.5);
  o += Ci(0, hx, 34, '#fff', { s: S, w: 3 });
  var m = d.mood;
  if (m === 'happy') o += Pa('M-14 ' + (hx - 2) + ' q5 -8 10 0 M4 ' + (hx - 2) + ' q5 -8 10 0', 'none', { s: S, w: 3 });
  else o += E(-9 + d.look, hx - 2, 3, m === 'shock' ? 7 : 5.5, S) + E(9 + d.look, hx - 2, 3, m === 'shock' ? 7 : 5.5, S);
  if (m === 'worried' || m === 'shock') o += L(-16, hx - 16, -5, hx - 18, S, 2.5) + L(16, hx - 16, 5, hx - 18, S, 2.5);
  if (m === 'angry') o += L(-16, hx - 18, -5, hx - 13, S, 3) + L(16, hx - 18, 5, hx - 13, S, 3);
  o += { neutral: L(-6, hx + 14, 6, hx + 14, S, 2.5), happy: Pa('M-9 ' + (hx + 10) + ' Q0 ' + (hx + 20) + ' 9 ' + (hx + 10), 'none', { s: S, w: 2.5 }), shock: E(0, hx + 15, 5, 7, S), worried: Pa('M-8 ' + (hx + 15) + ' q4 -4 8 0 q4 4 8 0', 'none', { s: S, w: 2.5 }), angry: Pa('M-8 ' + (hx + 16) + ' Q0 ' + (hx + 10) + ' 8 ' + (hx + 16), 'none', { s: S, w: 2.5 }), tired: L(-6, hx + 14, 6, hx + 14, S, 2.5) }[m];
  if (d.hat === 'beanie') o += Pa('M-34 ' + (hx - 6) + ' Q-32 ' + (hx - 46) + ' 0 ' + (hx - 46) + ' Q32 ' + (hx - 46) + ' 34 ' + (hx - 6) + 'Z', '#e8a33a', { s: S, w: 3 }) + R(-36, hx - 14, 72, 11, '#c9851f', { r: 5, s: S, w: 2.5 });
  if (d.hat === 'cap') o += Pa('M-32 ' + (hx - 10) + ' Q-30 ' + (hx - 44) + ' 0 ' + (hx - 44) + ' Q30 ' + (hx - 44) + ' 32 ' + (hx - 10) + 'Z', '#2a3a5a', { s: S, w: 3 }) + Pa('M14 ' + (hx - 14) + ' L52 ' + (hx - 10) + ' L30 ' + (hx - 6) + 'Z', '#2a3a5a', { s: S, w: 2.5 });
  if (d.hat === 'glasses') o += Ci(-10, hx - 2, 9, 'none', { s: S, w: 2.5 }) + Ci(10, hx - 2, 9, 'none', { s: S, w: 2.5 });
  return o + (d.acc || '');
}
function chrFlat(d) {
  var o = '', sk = d.skin, sh = lerpCol(sk, '#3a2010', .22), hx = -232;
  o += E(0, 3, 50, 9, '#000', { op: .2 });
  o += R(-30, -16, 28, 16, d.shoe, { r: 6 }) + R(2, -16, 28, 16, d.shoe, { r: 6 });
  o += Pa('M-28 -96 L-26 -16 L-4 -16 L0 -80 L4 -16 L26 -16 L28 -96Z', d.pants) + Pa('M4 -84 L28 -96 L26 -16 L6 -16Z', '#000', { op: .14 });
  o += Pa('M-40 -94 L-44 -168 Q0 -186 44 -168 L40 -94Z', d.shirt) + Pa('M6 -180 Q30 -178 44 -168 L40 -94 L10 -94Z', '#000', { op: .14 });
  var arms = { down: [Pa('M-44 -166 L-56 -104 L-46 -100 L-36 -150Z', d.shirt), Pa('M44 -166 L56 -104 L46 -100 L36 -150Z', lerpCol(d.shirt, '#000', .15)), Ci(-52, -98, 9, sk), Ci(52, -98, 9, sh)], up: [Pa('M-44 -168 L-66 -232 L-54 -238 L-34 -170Z', d.shirt), Pa('M44 -168 L66 -232 L54 -238 L34 -170Z', lerpCol(d.shirt, '#000', .15)), Ci(-62, -240, 9, sk), Ci(62, -240, 9, sh)], point: [Pa('M-44 -166 L-56 -104 L-46 -100 L-36 -150Z', d.shirt), Pa('M40 -170 L106 -176 L106 -164 L40 -154Z', lerpCol(d.shirt, '#000', .15)), Ci(-52, -98, 9, sk), Ci(112, -170, 9, sh)], phone: [Pa('M-44 -166 L-56 -104 L-46 -100 L-36 -150Z', d.shirt), Pa('M44 -166 L54 -118 L24 -150 L36 -160Z', lerpCol(d.shirt, '#000', .15)), Ci(-52, -98, 9, sk), R(10, -176, 20, 34, '#222', { r: 4 }) + Ci(22, -146, 9, sh)] }[d.arms] || [];
  o += arms.join('');
  o += R(-10, -196, 20, 18, sh);
  o += E(0, hx, 46, 52, sk) + Pa('M8 ' + (hx - 51) + ' A46 52 0 0 1 8 ' + (hx + 51) + ' Q40 ' + hx + ' 8 ' + (hx - 51) + 'Z', '#000', { op: .1 });
  o += E(-46, hx + 4, 7, 11, sk) + E(46, hx + 4, 7, 11, sh);
  if (d.hs !== 'bald') o += Pa('M-48 ' + (hx - 2) + ' Q-50 ' + (hx - 60) + ' 0 ' + (hx - 58) + ' Q50 ' + (hx - 60) + ' 48 ' + (hx - 2) + ' Q44 ' + (hx - 30) + ' 22 ' + (hx - 34) + ' Q-20 ' + (hx - 40) + ' -48 ' + (hx - 2) + 'Z', d.hair);
  if (d.hs === 'long') o += Pa('M-48 ' + (hx - 6) + ' L-54 ' + (hx + 64) + ' L-34 ' + (hx + 64) + ' L-36 ' + (hx + 6) + 'Z', d.hair) + Pa('M48 ' + (hx - 6) + ' L54 ' + (hx + 64) + ' L34 ' + (hx + 64) + ' L36 ' + (hx + 6) + 'Z', d.hair);
  var m = d.mood, ey = hx + 2;
  if (m === 'happy') o += Pa('M-24 ' + ey + ' q8 -9 16 0 M8 ' + ey + ' q8 -9 16 0', 'none', { s: '#2a1a14', w: 4 });
  else o += E(-16 + d.look, ey, 5, m === 'shock' ? 8 : 6.5, '#2a1a14') + E(16 + d.look, ey, 5, m === 'shock' ? 8 : 6.5, '#2a1a14');
  var bw = m === 'angry' ? 1 : m === 'worried' || m === 'shock' ? -1 : 0;
  o += L(-26, ey - 16 - bw * 3, -8, ey - 16 + bw * 3, '#2a1a14', 4) + L(26, ey - 16 - bw * 3, 8, ey - 16 + bw * 3, '#2a1a14', 4);
  o += { neutral: L(-8, hx + 26, 8, hx + 26, '#2a1a14', 4), happy: Pa('M-12 ' + (hx + 22) + ' Q0 ' + (hx + 36) + ' 12 ' + (hx + 22) + 'Z', '#7a2230'), shock: E(0, hx + 28, 7, 9, '#5a1a24'), worried: Pa('M-10 ' + (hx + 28) + ' q5 -5 10 0 q5 5 10 0', 'none', { s: '#2a1a14', w: 3.5 }), angry: Pa('M-10 ' + (hx + 30) + ' Q0 ' + (hx + 22) + ' 10 ' + (hx + 30), 'none', { s: '#2a1a14', w: 4 }), tired: L(-8, hx + 26, 8, hx + 26, '#2a1a14', 4) }[m];
  if (d.hat === 'phones') o += Pa('M-50 ' + hx + ' Q-50 ' + (hx - 66) + ' 0 ' + (hx - 66) + ' Q50 ' + (hx - 66) + ' 50 ' + hx, 'none', { s: '#1b1b22', w: 8 }) + R(-62, hx - 18, 20, 40, '#1b1b22', { r: 9 }) + R(42, hx - 18, 20, 40, '#1b1b22', { r: 9 });
  if (d.hat === 'helmet') o += Pa('M-52 ' + (hx - 10) + ' Q-50 ' + (hx - 70) + ' 0 ' + (hx - 70) + ' Q50 ' + (hx - 70) + ' 52 ' + (hx - 10) + 'Z', '#f2c200') + R(-58, hx - 16, 116, 10, '#d9a800', { r: 5 });
  if (d.hat === 'pack') o = R(-48, -170, 26, 70, '#4a5a3a', { r: 8 }) + o;
  return o + (d.acc || '');
}
/* personagem pixel art */
function pixChr(x, y, px, pal, map) {
  var o = '';
  for (var r = 0; r < map.length; r++) for (var c = 0; c < map[r].length; c++) { var k = map[r][c]; if (k !== '.') o += '<rect x="' + (c * px) + '" y="' + (r * px) + '" width="' + (px + .5) + '" height="' + (px + .5) + '" fill="' + pal[k] + '"/>'; }
  return '<g transform="translate(' + (x - map[0].length * px / 2) + ' ' + (y - map.length * px) + ')"><g class="breathe">' + o + '</g></g>';
}

/* ---------- COMPONENTES ---------- */
function hudSurv(day, agua, comida, x, y, sc) {
  return G(R(0, 0, 150, 76, '#2b2f3a', { r: 8, op: .92 }) + T(12, 18, 11, 'DIA', { a: 'start', c: '#cfd3dc', wt: 800 }) + T(12, 46, 28, '<tspan class="cnt" data-to="' + day + '">' + day + '</tspan>', { a: 'start', c: '#ffcf33', wt: 900 }) + T(12, 60, 8, 'ÁGUA', { a: 'start', c: '#cfd3dc' }) + T(12, 71, 8, 'COMIDA', { a: 'start', c: '#cfd3dc' }) + R(62, 54, 76, 6, '#444a58', { r: 3 }) + R(62, 54, 76 * agua, 6, '#3fa9ff', { r: 3, x: 'class="barw"' }) + R(62, 65, 76, 6, '#444a58', { r: 3 }) + R(62, 65, 76 * comida, 6, '#ff9a2e', { r: 3 }), 'translate(' + x + ' ' + y + ') scale(' + (sc || 1) + ')');
}
function burst(x, y, r, txt, fc, tc, sz) {
  var p = '', n = 14;
  for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n, rr = i % 2 ? r * .66 : r; p += (i ? 'L' : 'M') + (x + Math.cos(a) * rr * 1.25).toFixed(1) + ' ' + (y + Math.sin(a) * rr * .8).toFixed(1); }
  return Pa(p + 'Z', fc || '#ffe135', { s: INK, w: 5 }) + T(x, y + (sz || 40) * .35, sz || 40, txt, { f: 'Bangers', c: tc || '#e2232a', s: INK, w: 5, wt: 400 });
}
function phoneChat(x, y, w, title, sub, msgs, theme) {
  theme = theme || {};
  var h = 120 + msgs.length * 78, o = '';
  o += R(0, 0, w, h, '#111', { r: 34, s: '#333', w: 5 }) + R(10, 10, w - 20, h - 20, theme.bg || '#e9e3da', { r: 26 });
  o += R(10, 10, w - 20, 78, theme.bar || '#1f6b52', { r: 26 }) + R(10, 60, w - 20, 28, theme.bar || '#1f6b52');
  o += T(w / 2, 46, 20, title, { c: '#fff', wt: 800 }) + T(w / 2, 70, 12, sub, { c: '#d7efe6', wt: 400 });
  msgs.forEach(function (m, i) {
    var mw = w - 70, mx = m.me ? 50 : 22, my = 104 + i * 78;
    o += EV(m.t, R(mx, my, mw, 64, m.me ? (theme.me || '#d8f5c8') : '#fff', { r: 12 }) + T(mx + 14, my + 22, 12, m.who, { a: 'start', c: m.c || '#c0392b', wt: 800 }) + T(mx + 14, my + 46, 15, m.txt, { a: 'start', c: '#222', wt: 600 }), 'slide');
  });
  return G(o, 'translate(' + x + ' ' + y + ')');
}
function note(x, y, w, h, rot, title, body, col) {
  return G(R(4, 6, w, h, '#000', { op: .3 }) + R(0, 0, w, h, col || '#f3e7c9') + T(18, 34, 20, title, { a: 'start', c: '#8a2a1a', f: 'Typewriter', wt: 400 }) + body.map(function (b, i) { return T(18, 70 + i * 26, 17, b, { a: 'start', c: '#3a2a1a', f: 'Kalam', wt: 700 }); }).join(''), 'translate(' + x + ' ' + y + ') rotate(' + rot + ')');
}
function stamp(x, y, txt, col, rot, sz) {
  sz = sz || 34; var w = txt.length * sz * .62 + 30;
  return G(R(-w / 2, -sz * .9, w, sz * 1.5, 'none', { s: col, w: 5, r: 6 }) + T(0, sz * .25, sz, txt, { f: 'Anton', c: col, wt: 400, ls: 2 }), 'translate(' + x + ' ' + y + ') rotate(' + rot + ')', 'opacity=".9" filter="url(#rough)"');
}
function counterTxt(x, y, sz, from, to, unit, col, o) {
  o = o || {};
  return T(x, y, sz, '<tspan class="cnt" data-from="' + from + '" data-to="' + to + '"' + (o.money ? ' data-money="1"' : '') + '>' + to + '</tspan>' + (unit ? '<tspan font-size="' + (sz * .42) + '" dx="4">' + unit + '</tspan>' : ''), { c: col || '#ffcf33', s: o.s || INK, w: o.w || 6, f: o.f || 'Anton', wt: 400 });
}
function sweat(x, y, s) { return G(Pa('M0 0 q10 18 0 28 q-10 -10 0 -28Z', '#8fd8ff', { s: INK, w: 3 }), 'translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', 'class="drip"'); }
function confetti(W, H, n, seed) { var r = rnd(seed || 5), o = '', c = ['#ffcf33', '#ff4f6d', '#3fd0ff', '#6bff8a', '#fff', '#b06bff']; for (var i = 0; i < n; i++) o += '<rect class="fallc" style="animation-delay:' + (r() * 2).toFixed(2) + 's" x="' + (r() * W).toFixed(0) + '" y="' + (-r() * H * .3).toFixed(0) + '" width="7" height="12" fill="' + c[i % 6] + '" transform="rotate(' + (r() * 90).toFixed(0) + ')"/>'; return o; }
function starsBg(W, H, n, seed) { var r = rnd(seed || 3), o = ''; for (var i = 0; i < n; i++) o += Ci((r() * W).toFixed(0), (r() * H).toFixed(0), (r() * 1.8 + .4).toFixed(1), '#fff', { x: 'class="tw" style="animation-delay:' + (r() * 2).toFixed(2) + 's"' }); return o; }
function rain(W, H, n, seed, col) { var r = rnd(seed || 9), o = ''; for (var i = 0; i < n; i++) { var x = r() * W * 1.2, y = r() * H; o += L(x, y, x - 8, y + 26, col || '#bfe3ff', 2, 'class="rain" style="animation-delay:' + (r()).toFixed(2) + 's" opacity=".6"'); } return o; }
function vign(W, H, k) { return R(0, 0, W, H, 'url(#vg)', { op: k == null ? 1 : k }); }
function grain(W, H, k) { return R(0, 0, W, H, '#fff', { op: k || .5, x: 'filter="url(#grain)" style="mix-blend-mode:overlay"' }); }
function lightCone(x, y, w, h, col, op) { return Pa('M' + x + ' ' + y + ' L' + (x - w / 2) + ' ' + (y + h) + ' L' + (x + w / 2) + ' ' + (y + h) + 'Z', 'url(#cone)', { op: op || .55, x: 'style="color:' + (col || '#fff6c8') + '"' }); }

var DEFS = '<defs>' +
  '<filter id="stk" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feOffset in="d" dx="6" dy="9" result="o"/><feFlood flood-color="#000" flood-opacity=".55"/><feComposite in2="o" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
  '<filter id="sil"><feFlood flood-color="#08070c"/><feComposite in2="SourceAlpha" operator="in"/></filter>' +
  '<filter id="paper" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" type="saturate" values="0" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="tx"/><feBlend in="SourceGraphic" in2="tx" mode="multiply" result="b"/><feOffset in="SourceAlpha" dx="5" dy="7" result="o"/><feFlood flood-color="#000" flood-opacity=".35"/><feComposite in2="o" operator="in" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="b"/></feMerge></filter>' +
  '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>' +
  '<filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>' +
  '<filter id="glowf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
  '<filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>' +
  '<radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>' +
  '<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".95"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>' +
  '<pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.6" fill="#000" opacity=".22"/></pattern>' +
  '<pattern id="tiles" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#eef0f3"/><path d="M40 0 L0 0 0 40" fill="none" stroke="#d9dde3" stroke-width="2"/></pattern>' +
  '<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0 L0 0 0 24" fill="none" stroke="#9aa1ad" stroke-width="1.2"/></pattern>' +
  '</defs>';

/* ---------- PLAYER ---------- */
var CAPCSS = {
  youtube: 'font-family:Mont;font-weight:700;color:#fff;text-transform:none;font-size:3.1cqw;letter-spacing:-.005em;text-shadow:0 .15cqw .5cqw rgba(0,0,0,.85),0 0 .12cqw rgba(0,0,0,.9);background:rgba(0,0,0,.38);padding:.22em .7em .26em;border-radius:.5em;box-decoration-break:clone;-webkit-box-decoration-break:clone',
  limpa: 'font-family:Mont;font-weight:800;color:#fff;-webkit-text-stroke:.6cqw #111;paint-order:stroke fill;text-transform:none;font-size:6.4cqw',
  destaque: 'font-family:Mont;font-weight:900;color:#fff;-webkit-text-stroke:.7cqw #111;paint-order:stroke fill;text-transform:uppercase;font-size:6.6cqw;text-shadow:0 .5cqw .8cqw rgba(0,0,0,.45)',
  impacto: 'font-family:Anton;color:#fff;-webkit-text-stroke:.8cqw #000;paint-order:stroke fill;text-transform:uppercase;font-size:9cqw;letter-spacing:.02em',
  caixa: 'font-family:Mont;font-weight:900;color:#fff;background:#d9141e;padding:.4em .55em .3em;text-transform:uppercase;font-size:6cqw;box-decoration-break:clone;-webkit-box-decoration-break:clone',
  quadrinho: 'font-family:Bangers;color:#111;background:#fff;border:.7cqw solid #111;border-radius:1.6cqw;padding:.15em .5em .05em;text-transform:uppercase;font-size:8cqw;letter-spacing:.04em;box-shadow:1cqw 1cqw 0 #111',
  maquina: 'font-family:Typewriter;color:#f3ead8;background:rgba(0,0,0,.72);padding:.25em .6em;font-size:5.6cqw',
  pixel: 'font-family:Pixel;color:#fff;text-shadow:.5cqw .5cqw 0 #000,-.3cqw -.3cqw 0 #000,.5cqw -.3cqw 0 #000,-.3cqw .5cqw 0 #000;font-size:4.4cqw;line-height:1.6',
  neon: 'font-family:Mont;font-weight:900;color:#fff;text-transform:uppercase;font-size:7cqw;text-shadow:0 0 .8cqw #ff2b5e,0 0 2.2cqw #ff2b5e,0 0 4cqw #ff2b5e',
  giz: 'font-family:Kalam;font-weight:700;color:#fff;font-size:7.4cqw;text-shadow:0 .4cqw 0 rgba(0,0,0,.5)'
};
function play(cfg) {
  // modo app: o UMBRA AI abre o modelo dentro do aplicativo, com o roteiro do usuário e a narração em sincronia
  var APP = /app/.test(location.hash);
  if (APP) {
    // o roteiro chega no endereço (#app&d=...), que funciona em qualquer WebView
    try { var md = location.hash.match(/[#&]d=([^&]*)/); if (md) { var dd = JSON.parse(decodeURIComponent(md[1])); if (dd.t && dd.t.length) TEXTO = dd.t; if (dd.m != null) cfg.marca = dd.m; } } catch (e) {}
    if (!/[#&]d=/.test(location.hash)) cfg.marca = '';
  }
  var root = document.getElementById('st'), fmt = cfg.formato || 'vertical', W = fmt === 'vertical' ? 540 : 960, H = fmt === 'vertical' ? 960 : 540;
  root.className = fmt;
  root.innerHTML = '<div id="cam"><div id="v"></div></div><div id="hud"></div><div id="cap"><span></span></div>' + (cfg.marca ? '<div id="marca">' + cfg.marca + '</div>' : '') + '<div id="prog"><i></i></div><div id="ov"><b>' + cfg.nome + '</b><small>' + (fmt === 'vertical' ? 'Shorts / TikTok / Reels · 9:16' : 'Vídeo longo YouTube · 16:9') + '</small><button type="button">▶ Assistir</button><small class="tip">Dica: grave a tela para virar vídeo</small></div>';
  var cap = root.querySelector('#cap'), sp = cap.firstChild, V = root.querySelector('#v'), cam = root.querySelector('#cam'), prog = root.querySelector('#prog i');
  cap.style.cssText = 'bottom:' + (cfg.legendaAltura || (fmt === 'vertical' ? 22 : 7)) + '%';
  sp.style.cssText = CAPCSS[cfg.legenda || 'destaque'];
  var hiCol = cfg.corDestaque || '#ffd21f';
  var timers = [], raf = 0;
  function clear() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); }
  function chunks(txt) { var w = txt.split(/\s+/), out = [], n = cfg.palavrasPorVez || 2; for (var i = 0; i < w.length; i += n) out.push(w.slice(i, i + n).join(' ')); return out; }
  function capHTML(c, hi) { return c.split(' ').map(function (w) { var k = w.toLowerCase().replace(/[.,!?:;"]/g, ''); return (hi || []).some(function (h) { return h.toLowerCase() === k; }) ? '<em style="color:' + hiCol + ';font-style:normal">' + w + '</em>' : w; }).join(' '); }
  var NT = Math.max(TEXTO.length, 1);
  function render(k, tFix) {
    var i = k % cfg.cenas.length;
    var sc = cfg.cenas[i], txt = TEXTO[k] || TEXTO[i] || { narracao: '', destaque: [] };
    var dur = (txt.dur ? txt.dur : Math.max(3.2, txt.narracao.split(/\s+/).length * .36 + .6)) * 1000;
    V.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">' + DEFS + sc(W, H) + '</svg>';
    if (APP) { try { parent.postMessage({ umbra: 'cena', k: k, n: NT, texto: txt.narracao, dur: dur }, '*'); } catch (e) {} }
    var cm = cfg.camera ? cfg.camera[i] : 'push';
    cam.className = ''; void cam.offsetWidth; cam.className = 'cam-' + (cm || 'push'); cam.style.animationDuration = dur + 'ms';
    var evs = V.querySelectorAll('.ev'), cnts = V.querySelectorAll('.cnt'), ch = chunks(txt.narracao);
    function at(t) {
      evs.forEach(function (e) { e.classList.toggle('in', t >= +e.dataset.t); });
      cnts.forEach(function (e) { var f = +(e.dataset.from || 0), to = +e.dataset.to, k = Math.min(1, t / .8), v = f + (to - f) * (1 - Math.pow(1 - k, 3)); e.textContent = e.dataset.money ? 'R$ ' + Math.round(v).toLocaleString('pt-BR') : (Number.isInteger(to) ? Math.round(v) : v.toFixed(1)).toLocaleString('pt-BR'); });
      var ci = Math.min(ch.length - 1, Math.floor(t * ch.length));
      if (sp.dataset.i != ci) { sp.dataset.i = ci; sp.innerHTML = capHTML(ch[ci] || '', txt.destaque); sp.classList.remove('pp'); void sp.offsetWidth; sp.classList.add('pp'); }
      prog.style.width = ((k + t) / NT * 100) + '%';
    }
    if (tFix != null) { root.classList.add('still'); at(tFix); return; }
    var t0 = performance.now();
    (function tick(now) { var t = (now - t0) / dur; at(Math.min(t, .999)); if (t < 1) raf = requestAnimationFrame(tick); })(t0);
    timers.push(setTimeout(function () {
      clear();
      if (window.__umbraAuto && k + 1 >= NT) { window.__fim = true; return; }
      if (APP && k + 1 >= NT) { try { parent.postMessage({ umbra: 'fim' }, '*'); } catch (e) {} if (!/loop/.test(location.hash)) return; }
      render((k + 1) % NT);
    }, dur));
  }
  var m = location.hash.match(/s=(\d+)(?:&t=([\d.]+))?/);
  if (m) { root.querySelector('#ov').remove(); render(+m[1], +(m[2] || .7)); return; }
  if (APP) { root.querySelector('#ov').remove(); if (!cfg.marca) { var mk0 = root.querySelector('#marca'); if (mk0) mk0.remove(); } render(0); return; }
  if (/auto/.test(location.hash)) { window.__umbraAuto = true; root.querySelector('#ov').remove(); if (cfg.semMarca) { var mk = root.querySelector('#marca'); if (mk) mk.remove(); } render(0); return; }
  root.querySelector('#ov button').onclick = function () { root.querySelector('#ov').remove(); render(0); };
}
