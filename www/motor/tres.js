/**
 * ECLIPSE X1 · 3D
 * Cenários e personagens em 3D de verdade (three.js r170, MIT): luz física, sombras suaves, reflexos do ambiente,
 * névoa, tone mapping de cinema (ACES) e câmera que se move no espaço.
 * Personagens 3D usam as MESMAS poses do motor 2D (esqueleto em ângulos), rosto desenhado ao vivo numa textura
 * (pisca, emoções, boca de fala) e roupas/cores do elenco. Robô: RobotExpressive (Quaternius, CC0).
 * Uso: cena._3d = true → U.tres.quadro(...) devolve um canvas WebGL pronto para compor no quadro 2D.
 */
import * as THREE from 'three';
import { GLTFLoader } from '../lib/three/GLTFLoader.js';
import { RoomEnvironment } from '../lib/three/RoomEnvironment.js';

const U = window.UMBRA = window.UMBRA || {};
const rad = d => d * Math.PI / 180, sin = Math.sin, cos = Math.cos;
const cor = a => new THREE.Color().setRGB(a[0], a[1], a[2], THREE.SRGBColorSpace); // cores do elenco são sRGB
let R = null, robo = null, carregando = null;

function iniciar(w, h) {
  if (R && R.w === w && R.h === h) return R;
  if (!R) {
    const canvas = document.createElement('canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    R = { canvas, renderer, env, cenas: {}, pers: {}, camera: new THREE.PerspectiveCamera(38, 1, 0.1, 400) };
  }
  R.renderer.setPixelRatio(1); R.renderer.setSize(w, h, false); R.w = w; R.h = h; R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
  return R;
}

/* ---------- texturas desenhadas em canvas ---------- */
function texCanvas(w, h, desenhar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repetir) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir[0], repetir[1]); }
  return t;
}
const ruido = (x, w, h, a) => { for (let i = 0; i < w * h / 60; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
const TEX = {};
function tex(nome) {
  if (TEX[nome]) return TEX[nome];
  const T = {
    asfalto: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#3a3c42'; x.fillRect(0, 0, w, h); ruido(x, w, h, 0.18); }, [30, 30]),
    calcada: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#9a9aa0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7d7d84'; x.lineWidth = 3; for (let i = 0; i <= w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } ruido(x, w, h, 0.12); }, [20, 4]),
    madeira: () => texCanvas(512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = `hsl(28,${45 + i % 3 * 5}%,${36 + (i * 7) % 12}%)`; x.fillRect(0, i * h / 8, w, h / 8); } x.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); } ruido(x, w, h, 0.1); }, [4, 4]),
    grama: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#4f8f3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { x.fillStyle = `hsl(${95 + Math.random() * 20},${40 + Math.random() * 20}%,${28 + Math.random() * 18}%)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 4); } }, [40, 40]),
    areia: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#e2c793'; x.fillRect(0, 0, w, h); ruido(x, w, h, 0.15); }, [30, 30]),
    neve: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#eef3fa'; x.fillRect(0, 0, w, h); ruido(x, w, h, 0.05); }, [30, 30]),
    lua: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#8d8d94'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 14, 0, 7); x.fill(); } ruido(x, w, h, 0.15); }, [20, 20]),
    parede: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#e9e0cf'; x.fillRect(0, 0, w, h); ruido(x, w, h, 0.05); }, [6, 3]),
    tijolo: () => texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#5c5c63'; x.fillRect(0, 0, w, h); x.fillStyle = '#6c6c74'; for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) x.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); ruido(x, w, h, 0.1); }, [6, 3]),
  };
  return (TEX[nome] = T[nome]());
}
function janelas(noite) {
  return texCanvas(128, 256, (x, w, h) => {
    x.fillStyle = noite ? '#1c2030' : '#7a8aa3'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 4; c++) { const on = Math.random() < (noite ? 0.45 : 0.15); x.fillStyle = on ? (noite ? '#ffd68a' : '#dfe8f5') : (noite ? '#0d1018' : '#4d5a70'); x.fillRect(6 + c * 30, 6 + r * 15.6, 22, 10); }
  });
}
function ceu(c1, c2, estrelas) {
  return texCanvas(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, h); if (estrelas) for (let i = 0; i < 60; i++) { x.fillStyle = '#fff'; x.fillRect(Math.random() * w, Math.random() * h * 0.6, 1, 1); } });
}

/* ---------- cenários 3D ---------- */
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o));
function malha(geo, mat, x = 0, y = 0, z = 0, sombra = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; return m; }
function luzes(cena, { sol = 0xfff1dd, forca = 2.6, ceuC = 0xbcd6ff, chaoC = 0x6b5a48, amb = 0.9, dir = [6, 10, 6] } = {}) {
  cena.add(new THREE.HemisphereLight(ceuC, chaoC, amb));
  const d = new THREE.DirectionalLight(sol, forca); d.position.set(...dir); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024); d.shadow.camera.left = -12; d.shadow.camera.right = 12; d.shadow.camera.top = 12; d.shadow.camera.bottom = -6; d.shadow.radius = 4; d.shadow.bias = -0.0004;
  cena.add(d);
  const rim = new THREE.DirectionalLight(0xbfd4ff, forca * 0.55); rim.position.set(-4, 5, -6); cena.add(rim); // recorte: separa o personagem do fundo
  return d;
}
function arvore(g, x, z, k = 1, neve = false) {
  g.add(malha(new THREE.CylinderGeometry(0.12 * k, 0.18 * k, 1.4 * k, 8), M(0x6b4a2b), x, 0.7 * k, z));
  for (let i = 0; i < 3; i++) g.add(malha(new THREE.ConeGeometry((1.1 - i * 0.25) * k, 1.3 * k, 10), M(neve && i === 2 ? 0xf3f6fb : 0x2f6b3a, { roughness: 0.9 }), x, (1.5 + i * 0.6) * k, z));
}
function predios(g, noite, z0 = -12) {
  const jan = janelas(noite);
  for (let i = 0; i < 22; i++) {
    const w = 2 + Math.random() * 2.5, h = 5 + Math.random() * 16, x = -26 + i * 2.6 + Math.random(), z = z0 - Math.random() * 10;
    const t = jan.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 4))); t.needsUpdate = true;
    const mat = M(noite ? 0x2a2e3c : 0x8794a8, { map: t, emissive: noite ? 0xffffff : 0x000000, emissiveMap: noite ? t : null, emissiveIntensity: noite ? 0.6 : 0, roughness: 0.6, metalness: 0.15 });
    g.add(malha(new THREE.BoxGeometry(w, h, 3), mat, x, h / 2, z));
  }
}
function poste(g, x, z, noite) {
  g.add(malha(new THREE.CylinderGeometry(0.05, 0.07, 4, 8), M(0x2b2d33, { metalness: 0.6, roughness: 0.4 }), x, 2, z));
  g.add(malha(new THREE.BoxGeometry(0.9, 0.08, 0.2), M(0x2b2d33), x + 0.4, 4, z));
  const l = malha(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: noite ? 0xffd27a : 0x777766, emissiveIntensity: noite ? 3 : 0.4 }), x + 0.8, 3.92, z, false);
  g.add(l);
  if (noite) { const p = new THREE.PointLight(0xffc970, 6, 9, 1.6); p.position.set(x + 0.8, 3.7, z); g.add(p); }
}
function interior(g, { parede = 'parede', piso = 'madeira', corParede = 0xffffff, janela = true, noite = false } = {}) {
  const p = M(corParede, { map: tex(parede) }), w = 16;
  g.add(malha(new THREE.PlaneGeometry(w, 9), p, 0, 4.5, -4).rotateX(0)); // fundo
  const l = malha(new THREE.PlaneGeometry(10, 9), p, -w / 2, 4.5, 1); l.rotation.y = Math.PI / 2; g.add(l);
  const r = malha(new THREE.PlaneGeometry(10, 9), p, w / 2, 4.5, 1); r.rotation.y = -Math.PI / 2; g.add(r);
  const ch = malha(new THREE.PlaneGeometry(w, 12), M(0xffffff, { map: tex(piso), roughness: 0.55 }), 0, 0, 1); ch.rotation.x = -Math.PI / 2; g.add(ch);
  g.add(malha(new THREE.BoxGeometry(w, 0.25, 0.1), M(0xf5f1ea), 0, 0.12, -3.95)); // rodapé
  if (janela) {
    g.add(malha(new THREE.BoxGeometry(3.4, 2.6, 0.12), M(0xf4f4f4), 3.2, 4.2, -3.95));
    g.add(malha(new THREE.PlaneGeometry(3.1, 2.3), new THREE.MeshBasicMaterial({ map: ceu(noite ? '#0b1030' : '#6fb3ff', noite ? '#2a2f5a' : '#d9ecff', noite) }), 3.2, 4.2, -3.88, false));
    g.add(malha(new THREE.BoxGeometry(0.08, 2.3, 0.06), M(0xf4f4f4), 3.2, 4.2, -3.85));
  }
}
const MOVEIS = {
  sofa: (g, x, z, c = 0x4a5d8a) => { g.add(malha(new THREE.BoxGeometry(2.6, 0.5, 0.9), M(c, { roughness: 0.95 }), x, 0.45, z)); g.add(malha(new THREE.BoxGeometry(2.6, 0.8, 0.25), M(c, { roughness: 0.95 }), x, 0.9, z - 0.35)); },
  mesa: (g, x, z) => { g.add(malha(new THREE.BoxGeometry(1.8, 0.08, 0.9), M(0x8b5e3c, { roughness: 0.5 }), x, 0.78, z)); for (const [a, b] of [[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]]) g.add(malha(new THREE.BoxGeometry(0.07, 0.78, 0.07), M(0x5b3d26), x + a, 0.39, z + b)); },
  estante: (g, x, z) => { g.add(malha(new THREE.BoxGeometry(1.4, 2.6, 0.4), M(0x6e4a30), x, 1.3, z)); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) g.add(malha(new THREE.BoxGeometry(0.16, 0.42, 0.3), M(new THREE.Color().setHSL(Math.random(), 0.5, 0.45)), x - 0.5 + j * 0.24, 0.45 + i * 0.6, z + 0.03)); },
  cama: (g, x, z) => { g.add(malha(new THREE.BoxGeometry(2.2, 0.5, 1.2), M(0xffffff), x, 0.4, z)); g.add(malha(new THREE.BoxGeometry(2.2, 0.08, 1.2), M(0x7aa7d8), x, 0.68, z)); },
  grade: (g, x0, x1, z) => { for (let x = x0; x <= x1; x += 0.35) g.add(malha(new THREE.CylinderGeometry(0.035, 0.035, 4.2, 8), M(0x55585e, { metalness: 0.8, roughness: 0.35 }), x, 2.1, z)); g.add(malha(new THREE.BoxGeometry(x1 - x0 + 0.4, 0.12, 0.12), M(0x55585e, { metalness: 0.8, roughness: 0.35 }), (x0 + x1) / 2, 4.1, z)); },
};
function montarCenario(nome) {
  const cena = new THREE.Scene(), g = new THREE.Group(); cena.add(g); cena.environment = R.env;
  const noite = ['noite', 'cidade_zumbi', 'estrada', 'tempestade'].includes(nome);
  const chao = (t, c = 0xffffff, rough = 0.95) => { const m = malha(new THREE.PlaneGeometry(200, 200), M(c, { map: tex(t), roughness: rough }), 0, 0, 0); m.rotation.x = -Math.PI / 2; g.add(m); };
  if (['cidade', 'noite', 'cidade_zumbi', 'estrada', 'metro', 'estadio'].includes(nome) || !nome) {
    cena.background = noite ? ceu('#05081a', '#1d2350', true) : nome === 'cidade_zumbi' ? ceu('#3a0d06', '#c4552a') : ceu('#5b9bea', '#cfe4ff');
    cena.fog = new THREE.Fog(noite ? 0x0b1030 : nome === 'cidade_zumbi' ? 0x6a2a18 : 0xc8dcf5, 12, 60);
    luzes(cena, noite ? { sol: 0x9fb4ff, forca: 0.5, ceuC: 0x2a3366, chaoC: 0x111111, amb: 0.5 } : nome === 'cidade_zumbi' ? { sol: 0xff9a5a, forca: 2.2, ceuC: 0xff8a50, chaoC: 0x331111 } : {});
    chao('asfalto', 0xffffff, 0.8);
    const calc = malha(new THREE.BoxGeometry(200, 0.15, 5), M(0xffffff, { map: tex('calcada') }), 0, 0.07, -5); g.add(calc);
    for (let x = -30; x < 30; x += 3) g.add(malha(new THREE.BoxGeometry(1.4, 0.01, 0.15), M(0xf2c94c, { roughness: 0.6 }), x, 0.01, 2.6, false));
    predios(g, noite); for (let x = -12; x <= 12; x += 6) poste(g, x, -3.2, noite);
  } else if (['casa', 'escritorio', 'hospital', 'sala_aula', 'mansao', 'prisao', 'laboratorio', 'escola', 'igreja', 'quarto', 'academia', 'supermercado', 'aeroporto', 'cafeteria'].includes(nome)) {
    cena.background = new THREE.Color(0x222226);
    luzes(cena, { forca: 1.6, dir: [3, 8, 5], ceuC: 0xfff4e6, chaoC: 0x806a55, amb: 1.1 });
    const teto = new THREE.PointLight(0xfff0d6, 14, 14, 1.4); teto.position.set(0, 6.5, 0); g.add(teto);
    if (nome === 'prisao') { interior(g, { parede: 'tijolo', piso: 'asfalto', janela: false }); MOVEIS.grade(g, -5, 5, 1.8); MOVEIS.cama(g, 3.5, -2.8); }
    else if (nome === 'hospital') { interior(g, { corParede: 0xd9f2f0 }); MOVEIS.cama(g, -3, -2.6); }
    else if (nome === 'mansao') { interior(g, { corParede: 0x8a3b3b }); MOVEIS.sofa(g, -3.4, -2.8, 0x6b1f2a); MOVEIS.estante(g, 5, -3.6); }
    else if (nome === 'sala_aula' || nome === 'escola') { interior(g, { corParede: 0xf3ead2 }); g.add(malha(new THREE.BoxGeometry(5, 2.2, 0.08), M(0x1f4a35, { roughness: 0.9 }), -1.5, 3.4, -3.9)); MOVEIS.mesa(g, -4, -1.5); MOVEIS.mesa(g, 4, -1.5); }
    else if (nome === 'escritorio' || nome === 'laboratorio') { interior(g, { corParede: 0xdfe6ee, piso: 'calcada' }); MOVEIS.mesa(g, -3.4, -2.2); MOVEIS.estante(g, 5, -3.6); }
    else if (nome === 'igreja') { interior(g, { corParede: 0xb89a78, janela: false }); for (let i = 0; i < 3; i++) for (const x of [-3.6, 3.6]) g.add(malha(new THREE.BoxGeometry(2.6, 0.9, 0.5), M(0x5a3a22, { roughness: 0.6 }), x, 0.45, -1 - i * 1.4)); for (const x of [-1.2, 1.2]) { g.add(malha(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 12), M(0xf5f0e0), x, 1.35, -3.5)); const lv = new THREE.PointLight(0xffb060, 3, 4, 2); lv.position.set(x, 1.75, -3.4); g.add(lv); } g.add(malha(new THREE.BoxGeometry(2.4, 1.1, 0.8), M(0xe8e0d0), 0, 0.55, -3.6)); }
    else if (nome === 'quarto') { interior(g, { corParede: 0x3a4170, noite: true }); MOVEIS.cama(g, 1.5, -2.6); const ab = new THREE.PointLight(0xffb870, 8, 6, 1.6); ab.position.set(3.4, 1.6, -3); g.add(ab); }
    else if (nome === 'academia') { interior(g, { corParede: 0x3a3b40, piso: 'asfalto', janela: false }); for (let i = 0; i < 5; i++) { g.add(malha(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8), M(0x999999, { metalness: 0.8 }), -4 + i * 0.6, 0.9, -3.4, false)); } g.add(malha(new THREE.BoxGeometry(3.4, 0.1, 0.5), M(0x222222), -2.8, 0.7, -3.4)); for (const x of [3, 4]) { const an = malha(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 24), M(0x151515, { roughness: 0.6 }), x, 0.45, -3.4); an.rotation.x = Math.PI / 2; g.add(an); } }
    else if (nome === 'supermercado') { interior(g, { corParede: 0xf2f2ee, piso: 'calcada', janela: false }); const cs = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0xfb8c00]; for (const x of [-4, 4]) { g.add(malha(new THREE.BoxGeometry(2.8, 2.4, 0.6), M(0xb0b4b8, { metalness: 0.3 }), x, 1.2, -3.4)); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) g.add(malha(new THREE.BoxGeometry(0.3, 0.38, 0.3), M(cs[(i + r) % 5], { roughness: 0.4 }), x - 1.2 + i * 0.4, 0.35 + r * 0.58, -3.1, false)); } }
    else if (nome === 'aeroporto' || nome === 'cafeteria') { interior(g, { corParede: nome === 'aeroporto' ? 0xdfe8f2 : 0x8a5a3c, piso: nome === 'aeroporto' ? 'calcada' : 'madeira' }); if (nome === 'cafeteria') { g.add(malha(new THREE.BoxGeometry(5, 1.1, 0.8), M(0x3a2416, { roughness: 0.5 }), 0, 0.55, -3.2)); for (const x of [-1.6, 0, 1.6]) { const l = new THREE.PointLight(0xffc070, 5, 5, 1.8); l.position.set(x, 3.2, -2); g.add(l); g.add(malha(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffc070, emissiveIntensity: 2 }), x, 3.3, -2, false)); } } else { for (let i = 0; i < 6; i++) g.add(malha(new THREE.BoxGeometry(0.55, 0.5, 0.55), M(0x1e5bb8, { roughness: 0.5 }), -3.5 + i * 0.7, 0.45, -3)); } }
    else { interior(g, {}); MOVEIS.sofa(g, -3.4, -2.8); MOVEIS.estante(g, 5, -3.6); }
  } else if (['floresta', 'neve', 'montanha', 'vale', 'fazenda'].includes(nome)) {
    const neve = nome === 'neve' || nome === 'vale';
    cena.background = ceu(neve ? '#9fb6d4' : '#6aa9f0', neve ? '#eef3fa' : '#d8ecff'); cena.fog = new THREE.Fog(neve ? 0xe4ecf6 : 0xbfd9c8, 8, 45);
    luzes(cena, { ceuC: neve ? 0xdde8ff : 0xcfe6ff, chaoC: neve ? 0xaab4c0 : 0x3c5a2a }); chao(neve ? 'neve' : 'grama');
    for (let i = 0; i < 60; i++) { const x = (Math.random() - 0.5) * 50, z = -3 - Math.random() * 30; if (Math.abs(x) < 3 && z > -6) continue; arvore(g, x, z, 0.8 + Math.random() * 0.8, neve); }
  } else if (['praia', 'ilha'].includes(nome)) {
    cena.background = ceu('#3f8fe8', '#cfe8ff'); cena.fog = new THREE.Fog(0xcfe4f5, 20, 80);
    luzes(cena, { sol: 0xfff0d0, forca: 3 }); chao('areia');
    const mar = malha(new THREE.PlaneGeometry(200, 80, 60, 20), M(0x1f8fb8, { roughness: 0.08, metalness: 0.3 }), 0, 0.05, -45, false); mar.rotation.x = -Math.PI / 2; mar.userData.mar = true; g.add(mar);
    for (const [x, z] of [[-5, -4], [6, -6], [-9, -8]]) { g.add(malha(new THREE.CylinderGeometry(0.12, 0.2, 4.5, 8), M(0x8a6a44), x, 2.25, z)); for (let i = 0; i < 7; i++) { const f = malha(new THREE.ConeGeometry(0.35, 2.4, 4), M(0x2f8a3a), x, 4.4, z); f.rotation.z = Math.PI / 2.3; f.rotation.y = i / 7 * Math.PI * 2; f.geometry.translate(0, 1.1, 0); g.add(f); } }
  } else if (nome === 'backrooms') { // nível 0: papel de parede amarelo, carpete úmido, lâmpadas fluorescentes zumbindo
    cena.background = new THREE.Color(0x8a7d3e); cena.fog = new THREE.Fog(0xb9a85c, 3, 26);
    cena.add(new THREE.HemisphereLight(0xfff6c8, 0x6b5a2a, 1.4));
    const papel = texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#cdbd6c'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(140,120,50,.35)'; x.lineWidth = 4; for (let yy = 0; yy < h; yy += 32) for (let xx = 0; xx < w; xx += 32) { x.beginPath(); x.moveTo(xx, yy + 16); x.lineTo(xx + 16, yy); x.lineTo(xx + 32, yy + 16); x.stroke(); } ruido(x, w, h, 0.12); for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(110,90,40,.12)'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 30, 0, 7); x.fill(); } }, [3, 1]);
    const carpete = texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#9c8b56'; x.fillRect(0, 0, w, h); ruido(x, w, h, 0.2); for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(70,55,25,.18)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 40, 10 + Math.random() * 20, 0, 0, 7); x.fill(); } }, [20, 20]);
    const forro = texCanvas(256, 256, (x, w, h) => { x.fillStyle = '#d9d2b0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a89f78'; x.lineWidth = 4; x.strokeRect(0, 0, w, h); ruido(x, w, h, 0.08); }, [30, 30]);
    const ch = malha(new THREE.PlaneGeometry(80, 80), M(0xffffff, { map: carpete, roughness: 1 })); ch.rotation.x = -Math.PI / 2; g.add(ch);
    const te = malha(new THREE.PlaneGeometry(80, 80), M(0xffffff, { map: forro }), 0, 3.6, 0, false); te.rotation.x = Math.PI / 2; g.add(te);
    const mp = M(0xffffff, { map: papel, roughness: 0.9 });
    const paredes = [[-3.2, -6, 0.25, 12], [3.2, -8, 0.25, 10], [0, -14, 9, 0.25], [-6.5, -9, 6.5, 0.25], [6.5, -3, 6.5, 0.25], [-9, -18, 0.25, 8], [5, -19, 0.25, 9], [-2, -24, 10, 0.25]];
    paredes.forEach(([x, z, w, d]) => g.add(malha(new THREE.BoxGeometry(w, 3.6, d), mp, x, 1.8, z)));
    for (let z = 2; z > -26; z -= 4.5) for (const x of [-1.5, 1.5]) { const pa = malha(new THREE.BoxGeometry(1.2, 0.05, 0.6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfffbe0, emissiveIntensity: 2.2 }), x, 3.57, z, false); pa.userData.flicker = Math.random() * 10; g.add(pa); }
    for (let z = 0; z > -24; z -= 8) { const l = new THREE.PointLight(0xfff4c2, 9, 12, 1.5); l.position.set(0, 3.3, z); l.userData.flickerLuz = z; g.add(l); }
  } else if (['deserto', 'egito', 'cidade_antiga', 'mar_vermelho', 'arca'].includes(nome)) {
    const base = montarCenario('deserto_base'); if (nome === 'egito') for (const [x, z, h] of [[5, -16, 10], [-9, -22, 8], [15, -26, 7]]) base.add(malha(new THREE.ConeGeometry(h * 0.9, h, 4), M(0xd9b27a, { roughness: 0.95 }), x, h / 2, z));
    if (nome === 'cidade_antiga') for (let i = 0; i < 14; i++) { const w = 2 + Math.random() * 2, h = 2 + Math.random() * 2.5; base.add(malha(new THREE.BoxGeometry(w, h, 2.5), M(new THREE.Color().setHSL(0.09, 0.35, 0.62 + Math.random() * 0.12), { roughness: 0.95 }), -18 + i * 2.8, h / 2, -9 - Math.random() * 8)); }
    return base;
  } else if (nome === 'deserto_base') {
    cena.background = ceu('#e8894a', '#ffd9a0'); cena.fog = new THREE.Fog(0xf0c890, 18, 75); luzes(cena, { sol: 0xffd9a0, forca: 2.1, ceuC: 0xffd2a0, chaoC: 0xa0703a });
    const gd = new THREE.PlaneGeometry(200, 200, 100, 100), pos = gd.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, (y > 4 ? 1 : 0) * (sin(x * 0.12) * 1.6 + cos(y * 0.09) * 1.2 + 1.5)); } gd.computeVertexNormals();
    const d = malha(gd, M(0xe2bd88, { map: tex('areia') })); d.rotation.x = -Math.PI / 2; g.add(d);
    for (const [x, z] of [[-6, -5], [7, -8]]) { g.add(malha(new THREE.CapsuleGeometry(0.3, 2, 6, 10), M(0x3f8a45), x, 1.3, z)); g.add(malha(new THREE.CapsuleGeometry(0.18, 0.7, 6, 10), M(0x3f8a45), x + 0.5, 1.7, z)); }
  } else if (nome === 'espaco') {
    cena.background = new THREE.Color(0x020208); luzes(cena, { sol: 0xffffff, forca: 3, ceuC: 0x334466, chaoC: 0x111111, amb: 0.3 });
    const st = new THREE.BufferGeometry(), v = []; for (let i = 0; i < 2000; i++) v.push((Math.random() - 0.5) * 300, Math.random() * 150, -50 - Math.random() * 100); st.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.add(new THREE.Points(st, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35 })));
    const pl = malha(new THREE.SphereGeometry(14, 48, 32), M(0xc86a4a, { roughness: 0.9 }), 22, 22, -70, false); g.add(pl); chao('lua', 0xffffff);
  } else if (nome === 'fundo_mar') {
    cena.background = ceu('#0a5c7a', '#021827'); cena.fog = new THREE.FogExp2(0x0a4a63, 0.06);
    luzes(cena, { sol: 0x9ff0ff, forca: 2, ceuC: 0x4fd0ff, chaoC: 0x0a2a33 }); chao('areia', 0xc9e0d8);
    for (let i = 0; i < 26; i++) { const k = malha(new THREE.CylinderGeometry(0.04, 0.06, 1.5 + Math.random() * 2, 6), M(0x2e9a5a), (Math.random() - 0.5) * 20, 1, -2 - Math.random() * 12); k.userData.alga = Math.random() * 6; g.add(k); }
  } else return montarCenario('cidade');
  return cena;
}

/* ---------- personagem 3D ---------- */
function rgbDe(v, def) { if (Array.isArray(v)) return v; if (typeof v === 'string' && U.personagem && U.personagem.ROUPAS[v]) return U.personagem.ROUPAS[v]; return def; }
function rosto(tr) { // textura do rosto, redesenhada a cada quadro (emoção, piscar, boca)
  const c = document.createElement('canvas'); c.width = c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { c, x: c.getContext('2d'), t, desenhar(em, pis, fala, ol) {
    const x = this.x; x.clearRect(0, 0, 256, 256); const K = '#141018', ox = ol * 8;
    for (const d of [-1, 1]) { const ex = 128 + d * 46 + ox, ey = 118, ry = 26 * (em === 'surpreso' || em === 'assustado' ? 1.2 : 1) * Math.max(0.08, 1 - pis);
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, ey, 21, ry, 0, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = K; x.stroke();
      if (pis < 0.7) { x.save(); x.beginPath(); x.ellipse(ex, ey, 21, ry, 0, 0, 7); x.clip(); x.fillStyle = tr._iris || '#5b3a22'; x.beginPath(); x.arc(ex + ol * 5, ey + 4, 14, 0, 7); x.fill(); x.fillStyle = K; x.beginPath(); x.arc(ex + ol * 5, ey + 4, 7, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + ol * 5 - 4, ey - 1, 4, 0, 7); x.fill(); x.restore(); }
      const inc = ({ feliz: -0.15, triste: 0.35, assustado: 0.3, bravo: -0.45, pensando: 0.2 }[em] || -0.1) * d; x.save(); x.translate(ex, ey - 38 - (em === 'surpreso' ? 8 : 0)); x.rotate(inc); x.fillStyle = tr._sob || '#2a1d14'; x.beginPath(); x.roundRect ? x.roundRect(-20, -5, 40, 10, 5) : x.rect(-20, -5, 40, 10); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(255,110,110,.3)'; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(128 + d * 70 + ox, 160, 16, 9, 0, 0, 7); x.fill(); }
    const my = 182 + 0;
    if (fala > 0.18 || em === 'surpreso' || em === 'assustado') { const a = em === 'surpreso' ? 0.9 : 0.35 + fala * 0.65; x.fillStyle = '#5a0f18'; x.beginPath(); x.ellipse(128 + ox, my, 22, 6 + 16 * a, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(110 + ox, my - 6 - 16 * a * 0.7, 36, 6); x.lineWidth = 4; x.strokeStyle = K; x.beginPath(); x.ellipse(128 + ox, my, 22, 6 + 16 * a, 0, 0, 7); x.stroke(); }
    else { x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = K; x.beginPath(); if (em === 'triste') x.arc(128 + ox, my + 22, 22, Math.PI * 1.2, Math.PI * 1.8); else x.arc(128 + ox, my - 14, 26, Math.PI * 0.2, Math.PI * 0.8); x.stroke(); }
    this.t.needsUpdate = true; } };
}
function criarPersonagem(tr) {
  const pele = cor(tr.pele || [0.96, 0.8, 0.64]), roupa = cor(rgbDe(tr.roupa, [0.25, 0.45, 0.85])), calca = cor(rgbDe(tr.calca && U.personagem.CALCAS[tr.calca] ? U.personagem.CALCAS[tr.calca] : null, [0.2, 0.22, 0.3])), cab = cor(tr.cabelo || [0.13, 0.1, 0.09]);
  const mPele = new THREE.MeshPhysicalMaterial({ color: pele, roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color(1, 0.75, 0.65), clearcoat: 0.05 }), mRoupa = new THREE.MeshPhysicalMaterial({ color: roupa, roughness: 0.78, sheen: 0.6, sheenRoughness: 0.6, sheenColor: roupa.clone().lerp(new THREE.Color(1, 1, 1), 0.4) }), mCalca = M(calca, { roughness: 0.85 }), mCab = M(cab, { roughness: 0.6 }), mTenis = M(0xf4f4f6, { roughness: 0.5 });
  const raiz = new THREE.Group(), quadril = new THREE.Group(); quadril.position.y = 0.95; raiz.add(quadril);
  const tronco = new THREE.Group(); quadril.add(tronco);
  const perfil = [[0.001, -0.08], [0.24, -0.06], [0.29, 0.06], [0.27, 0.28], [0.31, 0.5], [0.34, 0.66], [0.3, 0.78], [0.16, 0.86], [0.001, 0.88]].map(([r, y]) => new THREE.Vector2(r, y));
  const corpo = malha(new THREE.LatheGeometry(perfil, 40), tr.traje === 'jaleco' ? M(0xf4f4f6, { roughness: 0.7 }) : mRoupa, 0, 0, 0); corpo.scale.set(1.08, 1, 0.74); tronco.add(corpo);
  if (!tr.traje || tr.traje === 'moletom') { const bolso = malha(new THREE.BoxGeometry(0.34, 0.14, 0.04), M(cor(rgbDe(tr.roupa, [0.25, 0.45, 0.85]).map(v => v * 0.82)), { roughness: 0.85 }), 0, 0.24, 0.23); tronco.add(bolso);
    const gola = malha(new THREE.TorusGeometry(0.15, 0.035, 10, 28), M(cor(rgbDe(tr.roupa, [0.25, 0.45, 0.85]).map(v => v * 0.75))), 0, 0.84, 0.02); gola.rotation.x = Math.PI / 2; tronco.add(gola); }
  if (tr.traje === 'terno') { const g = malha(new THREE.BoxGeometry(0.08, 0.36, 0.02), M(cor(tr.gravata || [0.8, 0.12, 0.16])), 0, 0.55, 0.235); tronco.add(g); tronco.add(malha(new THREE.ConeGeometry(0.12, 0.2, 3), M(0xf8f8f8), 0, 0.73, 0.2)); }
  if (tr.traje === 'vestido') tronco.add(malha(new THREE.ConeGeometry(0.48, 0.75, 20, 1, true), mRoupa, 0, -0.05, 0));
  if (tr.traje === 'tunica') { // túnica até o tornozelo, faixa na cintura e manto em diagonal
    const saia = malha(new THREE.LatheGeometry([[0.42, -0.86], [0.36, -0.6], [0.3, -0.25], [0.27, 0.02]].map(([r, y]) => new THREE.Vector2(r, y)), 32), mRoupa, 0, 0, 0); saia.scale.set(1.08, 1, 0.8); tronco.add(saia);
    const fx = malha(new THREE.TorusGeometry(0.29, 0.04, 10, 32), M(cor(tr.faixa || [0.55, 0.35, 0.18]), { roughness: 0.7 }), 0, 0.06, 0); fx.rotation.x = Math.PI / 2; fx.scale.set(1.08, 0.76, 1); tronco.add(fx);
    if (tr.manto) { const mt = malha(new THREE.BoxGeometry(0.2, 0.95, 0.5), new THREE.MeshPhysicalMaterial({ color: cor(tr.manto), roughness: 0.8, sheen: 0.6, sheenColor: cor(tr.manto).lerp(new THREE.Color(1, 1, 1), 0.3) }), 0.02, 0.42, 0.02); mt.rotation.z = 0.62; mt.scale.set(1, 1, 0.98); tronco.add(mt); }
  }
  const pescoco = malha(new THREE.CylinderGeometry(0.09, 0.1, 0.14, 12), mPele, 0, 0.86, 0); tronco.add(pescoco);
  const cabeca = new THREE.Group(); cabeca.position.y = 0.9; cabeca.scale.setScalar(1.12); tronco.add(cabeca);
  const crânio = malha(new THREE.SphereGeometry(0.36, 48, 36), mPele, 0, 0.33, 0); crânio.scale.set(1, 1.04, 0.95); cabeca.add(crânio);
  for (const d of [-1, 1]) { const o = malha(new THREE.SphereGeometry(0.08, 12, 10), mPele, d * 0.35, 0.33, 0); o.scale.set(0.6, 1, 0.8); cabeca.add(o); }
  const face = rosto(tr), plano = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshStandardMaterial({ map: face.t, transparent: true, roughness: 0.7, depthWrite: false }));
  plano.position.set(0, 0.32, 0.335); cabeca.add(plano); // rosto "decalque" sobre a esfera
  const nariz = malha(new THREE.SphereGeometry(0.045, 12, 10), mPele, 0, 0.3, 0.35); nariz.scale.set(1, 0.8, 0.9); cabeca.add(nariz);
  const est = tr.cab || 'topete', acc = tr.acessorio || 'nenhum';
  if (!['bone', 'chapeu', 'cartola', 'capuz', 'coroa', 'capacete'].includes(acc)) {
    const cap = malha(new THREE.SphereGeometry(0.375, 32, 16, 0, Math.PI * 2, 0, est === 'raspado' ? Math.PI * 0.38 : Math.PI * 0.5), mCab, 0, 0.35, -0.02); cap.rotation.x = -0.25; cabeca.add(cap);
    if (est === 'topete') { const t = malha(new THREE.SphereGeometry(0.2, 24, 16), mCab, 0.04, 0.64, 0.2); t.scale.set(1.35, 0.55, 1.05); t.rotation.x = -0.35; cabeca.add(t); }
    if (est === 'longo' || est === 'coque') { if (est === 'longo') cabeca.add(malha(new THREE.CapsuleGeometry(0.3, 0.45, 6, 14), mCab, 0, 0.12, -0.14)); else cabeca.add(malha(new THREE.SphereGeometry(0.15, 16, 12), mCab, 0, 0.76, -0.12)); }
    if (est === 'cacheado') for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; cabeca.add(malha(new THREE.SphereGeometry(0.12, 10, 8), mCab, cos(a) * 0.3, 0.55 + sin(a * 2) * 0.05, sin(a) * 0.22 - 0.05)); }
  } else {
    const ca = cor(tr.cor_acessorio || [0.85, 0.15, 0.15]);
    if (acc === 'bone') { cabeca.add(malha(new THREE.SphereGeometry(0.38, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), M(ca), 0, 0.37, 0)); const ab = malha(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 24, 1, false, -Math.PI / 2, Math.PI), M(ca), 0, 0.42, 0.22); cabeca.add(ab); }
    else if (acc === 'cartola' || acc === 'chapeu') { cabeca.add(malha(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 28), M(ca), 0, 0.62, 0)); cabeca.add(malha(new THREE.CylinderGeometry(0.27, 0.29, acc === 'cartola' ? 0.5 : 0.22, 24), M(ca), 0, acc === 'cartola' ? 0.88 : 0.74, 0)); }
    else if (acc === 'coroa') cabeca.add(malha(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8, 1, true), M(0xffcc33, { metalness: 0.9, roughness: 0.25 }), 0, 0.74, 0));
    else cabeca.add(malha(new THREE.SphereGeometry(0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6), M(ca), 0, 0.33, -0.03));
  }
  if (tr.barba) { const b = malha(new THREE.SphereGeometry(0.33, 24, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.4), mCab, 0, 0.3, 0.03); cabeca.add(b); }
  if (acc === 'oculos') for (const d of [-1, 1]) { const o = malha(new THREE.TorusGeometry(0.075, 0.012, 8, 20), M(0x111111, { metalness: 0.5 }), d * 0.12, 0.36, 0.34); cabeca.add(o); }
  const membro = (x, y, l1, l2, r, mat, matFim, fim) => { const a = new THREE.Group(); a.position.set(x, y, 0); const s1 = malha(new THREE.CapsuleGeometry(r, l1, 10, 20), mat, 0, -l1 / 2, 0); a.add(s1);
    const b = new THREE.Group(); b.position.y = -l1; a.add(b); b.add(malha(new THREE.CapsuleGeometry(r * 0.9, l2, 10, 20), mat, 0, -l2 / 2, 0)); const f = fim(); f.position.y = -l2 - r * 0.6; b.add(f); return { a, b }; };
  const mao = () => malha(new THREE.SphereGeometry(0.085, 14, 10), mPele);
  const pe = () => { const p = new THREE.Group(); const t = malha(new THREE.CapsuleGeometry(0.09, 0.16, 6, 10), mTenis, 0, 0, 0.06); t.rotation.x = Math.PI / 2; p.add(t); p.add(malha(new THREE.BoxGeometry(0.2, 0.04, 0.34), M(cor(tr.sola || tr.cor_acessorio || [0.85, 0.2, 0.25])), 0, -0.07, 0.06)); return p; };
  const mManga = tr.traje === 'jaleco' ? M(0xf4f4f6, { roughness: 0.7 }) : mRoupa;
  const bE = membro(-0.36, 0.72, 0.3, 0.28, 0.075, mManga, mPele, mao), bD = membro(0.36, 0.72, 0.3, 0.28, 0.075, mManga, mPele, mao);
  tronco.add(bE.a); tronco.add(bD.a);
  const pE = membro(-0.14, 0, 0.42, 0.4, 0.1, mCalca, mTenis, pe), pD = membro(0.14, 0, 0.42, 0.4, 0.1, mCalca, mTenis, pe);
  quadril.add(pE.a); quadril.add(pD.a);
  raiz.userData = { quadril, tronco, cabeca, bE, bD, pE, pD, face, tr };
  return raiz;
}
function posar(p, pose, nome, tempo, emocao, fala, ol, pis) {
  const u = p.userData, anda = nome === 'andando' || nome === 'correndo';
  u.tronco.rotation.z = -rad(pose.tronco) * 0.6; u.cabeca.rotation.z = -rad(pose.cabeca) * 0.6; u.cabeca.rotation.x = nome === 'triste' ? 0.25 : nome === 'pensando' ? -0.1 : 0;
  u.bE.a.rotation.set(anda ? -rad(pose.ba) : 0, 0, rad(pose.ba)); u.bE.b.rotation.set(anda ? -0.5 : 0, 0, rad(pose.aa));
  u.bD.a.rotation.set(anda ? rad(pose.bb) : 0, 0, rad(pose.bb)); u.bD.b.rotation.set(anda ? -0.5 : 0, 0, rad(pose.ab));
  if (anda) { u.pE.a.rotation.set(rad(pose.pa) * 0.9, 0, 0); u.pE.b.rotation.x = rad(pose.ja) * 0.8; u.pD.a.rotation.set(rad(pose.pb) * 0.9, 0, 0); u.pD.b.rotation.x = rad(pose.jb) * 0.8; }
  else { u.pE.a.rotation.set(0, 0, rad(pose.pa) * 0.5); u.pE.b.rotation.set(0, 0, 0); u.pD.a.rotation.set(0, 0, rad(pose.pb) * 0.5); u.pD.b.rotation.set(0, 0, 0); }
  u.quadril.position.y = 0.95 + Math.sin(tempo * 2.1) * 0.006 + (U.boneco ? -U.boneco.pulo(nome, tempo) * 0.004 : 0);
  u.tronco.scale.y = 1 + Math.sin(tempo * 2.1) * 0.008; // respiração
  u.face.desenhar(emocao || 'neutro', pis, fala, ol);
}

/* ---------- robô 3D (CC0) ---------- */
function carregar() {
  if (carregando) return carregando;
  carregando = new Promise(res => { try { new GLTFLoader().load('lib/three/RobotExpressive.glb', g => { robo = g; res(true); }, undefined, () => res(false)); } catch (e) { res(false); } });
  return carregando;
}
const ROBO_ANIM = { falando: 'Idle', em_pe: 'Idle', andando: 'Walking', correndo: 'Running', comemorando: 'Dance', acenando: 'Wave', surpreso: 'Jump', apontando: 'ThumbsUp', pensando: 'Idle', triste: 'Sitting', maos_cintura: 'Idle', encolher: 'No', mao_queixo: 'Yes', bracos_cruzados: 'Standing' };

/* ---------- quadro ---------- */
const EMO = { dinheiro: '💵', moedas: '🪙', grafico: '📈', queda: '📉', celular: '📱', lampada: '💡', interrogacao: '❓', exclamacao: '❗', relogio: '⏰', trofeu: '🏆', coracao: '❤️', globo: '🌍', predio: '🏢', caixa: '📦', fogueira: '🔥', garrafa: '🧴', bola: '⚽', cartas: '🃏', cabana: '🛖', madeira: '🪵' };
const SPR = {};
function sprite(obj) {
  const em = (U.itens && U.itens.emoji(obj)) !== obj ? U.itens.emoji(obj) : EMO[obj]; if (!em || !U.itens) return null;
  if (!SPR[em]) { const t = new THREE.CanvasTexture(U.itens.adesivo(em)); t.colorSpace = THREE.SRGBColorSpace; SPR[em] = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); }
  return SPR[em];
}
function quadro(cn, tempo, W, H, shorts, pw, ph) {
  iniciar(pw, ph);
  const nome = cn._cenario || 'cidade';
  if (!R.cenas[nome]) R.cenas[nome] = montarCenario(nome);
  const cena = R.cenas[nome], T = (cn._inicio || 0) + tempo;
  // limpa personagens/itens do quadro anterior
  (cena.userData.temp || []).forEach(o => cena.remove(o)); cena.userData.temp = [];
  cena.traverse(o => { if (o.userData.flicker != null && o.material) o.material.emissiveIntensity = (Math.floor(T * 9 + o.userData.flicker) % 31 === 0) ? 0.3 : 2.2; if (o.userData.flickerLuz != null) o.intensity = (Math.floor(T * 9 + o.userData.flickerLuz) % 37 === 0) ? 2 : 9; if (o.userData.mar) { o.position.y = 0.05 + Math.sin(T * 0.8) * 0.03; } if (o.userData.alga != null) o.rotation.z = Math.sin(T * 1.5 + o.userData.alga) * 0.15; });
  const dois = cn.layout === 'conversa', trajes = [cn._traje, dois ? cn._traje2 : null].filter(Boolean);
  trajes.forEach((tr, i) => {
    const chave = (tr.nome || 'p') + (tr.estilo || ''), x = dois ? (i ? 1.25 : -1.25) : (cn.lado === -1 ? 0.6 : -0.6);
    if (tr.estilo === 'robo' && robo) {
      if (!R.pers[chave]) { const g = robo.scene.clone(true); g.scale.setScalar(0.3); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.userData.mix = new THREE.AnimationMixer(g); g.userData.acoes = {}; R.pers[chave] = g; }
      const g = R.pers[chave], an = ROBO_ANIM[cn.pose] || 'Idle'; let a = g.userData.acoes[an]; if (!a) { const clip = robo.animations.find(c => c.name === an) || robo.animations[0]; a = g.userData.acoes[an] = g.userData.mix.clipAction(clip); }
      Object.values(g.userData.acoes).forEach(b => { if (b !== a) b.stop(); }); a.play(); g.userData.mix.setTime(T % 60);
      g.position.set(x, 0, -1); g.rotation.y = dois ? (i ? -0.5 : 0.5) : (x < 0 ? 0.25 : -0.25); cena.add(g); cena.userData.temp.push(g); return;
    }
    if (!R.pers[chave]) { R.pers[chave] = criarPersonagem(tr); }
    const p = R.pers[chave], pn = (i === 0 ? cn.pose : 'em_pe') || 'falando';
    let pose = U.boneco.pose_animada(pn, tempo); if (U.boneco.mistura) pose = U.boneco.mistura('3d' + chave, pn, pose);
    const fala = i === 0 ? (U._falaAgora != null ? U._falaAgora : Math.abs(Math.sin(tempo * 13)) * Math.abs(Math.sin(tempo * 3.1))) : 0;
    const ciclo = (T + i * 1.7) % 3.6, pis = ciclo < 0.16 ? Math.sin(Math.PI * ciclo / 0.16) : 0;
    posar(p, pose, pn, tempo, i === 0 ? (cn.emocao || U.boneco.EMOCAO_POR_POSE[pn] || 'neutro') : 'neutro', fala, dois ? (i ? -1 : 1) : 0, pis);
    const anda = pn === 'andando' || pn === 'correndo'; p.position.set(x + (anda ? Math.sin(tempo * 0.6) * 0.5 : 0), 0, anda ? Math.cos(tempo * 0.6) * 0.3 : 0);
    p.rotation.y = dois ? (i ? -0.55 : 0.55) : (x < 0 ? 0.3 : -0.3);
    cena.add(p); cena.userData.temp.push(p);
  });
  const sp = cn.objeto && sprite(cn.objeto);
  if (sp) { const k = Math.min(1, Math.max(0, (tempo - 0.2) / 0.5)); sp.scale.setScalar(1.3 * (k < 1 ? 1 + 0.2 * Math.sin(k * Math.PI) : 1) * k + 0.001); sp.position.set(cn.lado === -1 ? -1.1 : 1.2, 2.55 + Math.sin(T * 2) * 0.06, 0.3); cena.add(sp); cena.userData.temp.push(sp); }
  // câmera de cinema contínua (tempo global, sem tranco no corte)
  const cam = R.camera, k = shorts ? 1 : 0.8, i = cn._indice || 0;
  const dist = (shorts ? 5.6 : 6.2) - 0.35 * Math.sin(Math.PI * Math.min(1, tempo / Math.max(1, cn.duracao))) * (i % 2 ? 1 : -1);
  cam.position.set(Math.sin(T * 0.11) * 1.6 * k, 1.75 + Math.sin(T * 0.17) * 0.15, dist);
  cam.lookAt(Math.sin(T * 0.07) * 0.3, shorts ? 1.45 : 1.35, 0);
  cam.fov = shorts ? 46 : 34; cam.updateProjectionMatrix();
  R.renderer.render(cena, cam);
  return R.canvas;
}
U.tres = { quadro, carregar, pronto: () => true, CENARIOS: ['igreja', 'quarto', 'academia', 'supermercado', 'aeroporto', 'cafeteria', 'fazenda', 'vale', 'backrooms', 'egito', 'cidade_antiga', 'cidade', 'noite', 'cidade_zumbi', 'estrada', 'casa', 'escritorio', 'hospital', 'sala_aula', 'mansao', 'prisao', 'floresta', 'neve', 'praia', 'deserto', 'espaco', 'fundo_mar'] };
carregar();
