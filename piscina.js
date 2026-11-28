// Bolo piscina em 3D: bacia de bolo + recheio despejado + cobertura. Tudo procedural (sem modelos externos).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const palco = document.getElementById('palco');
const RM = document.documentElement.classList.contains('rm');
const mobile = matchMedia('(max-width: 900px)').matches;
const G = window.gsap;

let renderer;
try {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', 'Bolo piscina em 3D. Use os botões de recheio para trocar.');
  canvas.setAttribute('role', 'img');
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile, powerPreference: 'high-performance' });
  palco.appendChild(canvas);
} catch (e) {
  palco.classList.add('sem-3d');
  throw e;
}
palco.classList.add('ok-3d');
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2, 2560 / innerWidth));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

const luz = new THREE.DirectionalLight(0xfff0dc, 2.4); luz.position.set(-3.5, 3, 2); scene.add(luz);
const luz2 = new THREE.DirectionalLight(0xffc6e0, 0.6); luz2.position.set(3, 1.5, -2); scene.add(luz2);
scene.add(new THREE.AmbientLight(0xffffff, 0.25));

/* ---------- Texturas feitas em canvas ---------- */
function texMiolo() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const r = Math.random() * 2.4 + .4, g = 200 + Math.random() * 55 | 0;
    x.fillStyle = `rgba(${g},${g * .92 | 0},${g * .82 | 0},${Math.random() * .7})`;
    x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); x.fill();
  }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(90,60,40,${Math.random() * .18})`; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, Math.random() * 1.6, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const miolo = texMiolo();

/* ---------- Bolo (perfil girado: bacia) ---------- */
const BORDA_Y = 0.47, FUNDO_Y = 0.2, R_IN = 0.82;
const perfil = [];
perfil.push(new THREE.Vector2(0.001, 0));
perfil.push(new THREE.Vector2(0.97, 0));
perfil.push(new THREE.Vector2(1.0, 0.025));
for (let i = 0; i <= 8; i++) { const t = i / 8; perfil.push(new THREE.Vector2(1.0 + 0.035 * Math.sin(t * Math.PI * .9), 0.03 + t * 0.38)); }
[[1.028, 0.46], [1.005, 0.49], [0.965, 0.508], [0.92, 0.512], [0.875, 0.503], [0.84, 0.488]].forEach(([r, y]) => perfil.push(new THREE.Vector2(r, y)));
for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; perfil.push(new THREE.Vector2(Math.max(0.001, R_IN * Math.cos(t)), BORDA_Y - (BORDA_Y - FUNDO_Y) * Math.sin(t))); }
const geoBolo = new THREE.LatheGeometry(perfil, mobile ? 72 : 120);
// casca mais tostada nas laterais e embaixo, borda de cima dourada, miolo claro dentro da bacia
{
  const p = geoBolo.attributes.position, cores = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z);
    let f;
    if (r > 0.97 && y < 0.47) f = 0.5 + 0.22 * (y / 0.47);           // lateral tostada
    else if (r > 0.84 && y >= 0.44) f = 0.86 + 0.08 * Math.random();    // borda de cima
    else f = 1.0;                                                        // miolo
    if (y < 0.03) f *= 0.8;
    cores.push(f, f * 0.97, f * 0.93);
  }
  geoBolo.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
}
const matBolo = new THREE.MeshStandardMaterial({ color: 0xE3B66E, map: miolo, bumpMap: miolo, bumpScale: 0.6, roughness: 0.88, vertexColors: true });
const bolo = new THREE.Mesh(geoBolo, matBolo);

const raioNa = (h) => { const s = Math.min(1, Math.max(0, (BORDA_Y - h) / (BORDA_Y - FUNDO_Y))); return R_IN * Math.cos(Math.asin(s)); };

/* ---------- Recheio (superfície + borda + fio despejado) ---------- */
const matRecheio = new THREE.MeshPhysicalMaterial({ color: 0x4A2618, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.3 });
const geoSup = new THREE.CircleGeometry(1, 72); geoSup.rotateX(-Math.PI / 2);
// leve ondulação para não parecer um disco chapado
{ const p = geoSup.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, 0.018 * (1 - r * r) + 0.004 * Math.sin(x * 9) * Math.cos(z * 7)); } geoSup.computeVertexNormals(); }
const superficie = new THREE.Mesh(geoSup, matRecheio);
const aro = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 10, 72), matRecheio); aro.rotation.x = Math.PI / 2;
const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 1, 18, 1, true), matRecheio);
fio.visible = false;

/* ---------- Cobertura (instâncias) ---------- */
const N = mobile ? 160 : 260;
const geos = {
  granulado: new THREE.CapsuleGeometry(0.011, 0.04, 3, 6),
  coco: new THREE.BoxGeometry(0.014, 0.008, 0.1),
  po: new THREE.SphereGeometry(0.016, 6, 5),
  avela: new THREE.DodecahedronGeometry(0.03, 0),
  canela: new THREE.SphereGeometry(0.008, 5, 4)
};
const matCob = new THREE.MeshStandardMaterial({ color: 0x2a140c, roughness: 0.5 });
const cobertura = new THREE.Group();
const instancias = {};
const dummy = new THREE.Object3D();
for (const [k, g] of Object.entries(geos)) {
  const im = new THREE.InstancedMesh(g, matCob.clone(), N); im.visible = false;
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.9;
    dummy.position.set(Math.cos(a) * r, 0.02 + Math.random() * 0.01, Math.sin(a) * r);
    dummy.rotation.set(k === 'granulado' ? Math.PI / 2 : Math.random() * 3, Math.random() * 6.3, k === 'coco' ? Math.random() * .4 : Math.random() * 3);
    dummy.scale.setScalar(0.8 + Math.random() * 0.5); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
  }
  instancias[k] = im; cobertura.add(im);
}

/* ---------- Prato + toalhinha + sombra ---------- */
const prato = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.2, 0.05, 72), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0 }));
prato.position.y = -0.025;
const toalha = new THREE.Mesh(new THREE.CircleGeometry(1.62, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, alphaTest: 0.5, roughness: 1 }));
toalha.rotation.x = -Math.PI / 2; toalha.position.y = -0.052;
new THREE.TextureLoader().load('img/toalhinha.svg', (t) => { t.colorSpace = THREE.SRGBColorSpace; toalha.material.map = t; toalha.material.needsUpdate = true; pedirQuadro(); });
const sombra = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = -0.06; return m;
})();

const giro = new THREE.Group();
giro.add(bolo, superficie, aro, cobertura, prato, toalha);
scene.add(sombra, giro, fio);

/* ---------- Estado e sabores ---------- */
const SABORES = {
  brigadeiro: { massa: 0x5A3424, recheio: 0x4A2618, cob: 'granulado', corCob: 0x24110a },
  ninho: { massa: 0xE6BC78, recheio: 0xEEDDB8, cob: 'po', corCob: 0xFFFFFF },
  avela: { massa: 0xE6BC78, recheio: 0xEADCBF, cob: 'avela', corCob: 0x7A4422 },
  prestigio: { massa: 0x5A3424, recheio: 0xF1E6CF, cob: 'coco', corCob: 0xFFFFFF },
  cenoura: { massa: 0xE58B2E, recheio: 0x4A2618, cob: 'granulado', corCob: 0x24110a },
  churros: { massa: 0xD7A25E, recheio: 0xB0682A, cob: 'canela', corCob: 0x6E3B19 }
};
const E = { nivel: FUNDO_Y, cob: 0, fio: 0, fioTopo: 0, elev: 0.32, rot: 0, arrasto: 0 };
let sabor = window.CIA?.recheio || 'brigadeiro';
let jaEncheu = false;

function aplicarCores(id, instantaneo) {
  const s = SABORES[id];
  const cm = new THREE.Color(s.massa), cr = new THREE.Color(s.recheio);
  if (instantaneo || !G) { matBolo.color.copy(cm); matRecheio.color.copy(cr); }
  else {
    G.to(matBolo.color, { r: cm.r, g: cm.g, b: cm.b, duration: .6, ease: 'power2.inOut' });
    matRecheio.color.copy(cr);
  }
  for (const [k, im] of Object.entries(instancias)) { im.visible = k === s.cob; im.material.color.setHex(s.corCob); }
}

function atualizar() {
  const h = E.nivel, r = raioNa(h) + 0.012;
  const cheio = h > FUNDO_Y + 0.005;
  superficie.visible = aro.visible = cheio;
  superficie.position.y = h; superficie.scale.set(r, 1, r);
  aro.position.y = h + 0.004; aro.scale.set(r, r, 1);
  cobertura.position.y = h + (1 - E.cob) * 0.5; cobertura.scale.setScalar(Math.max(0.001, r * (0.4 + 0.6 * E.cob)));
  cobertura.visible = E.cob > 0.01;
  for (const im of Object.values(instancias)) im.material.opacity = E.cob;
  // fio de recheio: do alto até a superfície
  fio.visible = E.fio > 0.01;
  if (fio.visible) {
    const topo = 2.4 - E.fioTopo * (2.4 - h), base = h + 0.01;
    const len = Math.max(0.001, topo - base);
    fio.scale.set(E.fio, len, E.fio); fio.position.set(0, base + len / 2, 0);
  }
  // câmera: de perfil para vista de cima (elev em radianos)
  const d = mobile ? 6.6 : 6.3;
  camera.position.set(0, 0.25 + Math.sin(E.elev) * d, Math.cos(E.elev) * d);
  camera.lookAt(0, 0.12, 0);
  giro.rotation.y = E.rot + E.arrasto;
}
for (const im of Object.values(instancias)) { im.material.transparent = true; }

function encher(id) {
  sabor = id;
  if (!G || RM) { aplicarCores(id, true); E.nivel = BORDA_Y - 0.012; E.cob = 1; E.fio = 0; pedirQuadro(); return; }
  G.killTweensOf(E);
  const tl = G.timeline({ onUpdate: pedirQuadro });
  if (E.nivel > FUNDO_Y + 0.01) {
    tl.to(E, { cob: 0, duration: .25, ease: 'power2.in' })
      .to(E, { nivel: FUNDO_Y, duration: .45, ease: 'power2.in' });
  }
  tl.add(() => aplicarCores(id))
    .set(E, { fio: 1, fioTopo: 0 })
    .fromTo(E, { fioTopo: 0 }, { fioTopo: 0, duration: 0 })
    .to(E, { nivel: BORDA_Y - 0.012, duration: 1.25, ease: 'power1.inOut' })
    .to(E, { fioTopo: 1, duration: .35, ease: 'power2.in' }, '-=.3')
    .set(E, { fio: 0 })
    .to(E, { cob: 1, duration: .7, ease: 'bounce.out' }, '-=.05');
}
window.addEventListener('cia:recheio', (e) => { if (jaEncheu) encher(e.detail.id); else sabor = e.detail.id; });
aplicarCores(sabor, true);

/* ---------- Arrastar para girar ---------- */
let arrastando = false, x0 = 0, base = 0, vel = 0, ultimoX = 0;
renderer.domElement.addEventListener('pointerdown', (e) => { arrastando = true; x0 = ultimoX = e.clientX; base = E.arrasto; renderer.domElement.setPointerCapture(e.pointerId); });
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!arrastando) return; E.arrasto = base + (e.clientX - x0) * 0.012; vel = (e.clientX - ultimoX) * 0.012; ultimoX = e.clientX; pedirQuadro();
});
const soltar = () => { arrastando = false; };
renderer.domElement.addEventListener('pointerup', soltar); renderer.domElement.addEventListener('pointercancel', soltar);

/* ---------- Tamanho, visibilidade e laço ---------- */
function tamanho() {
  const w = palco.clientWidth, h = palco.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); pedirQuadro();
}
new ResizeObserver(tamanho).observe(palco);
let visivel = false, raf = 0, ultimo = performance.now();
new IntersectionObserver((ents) => {
  visivel = ents[0].isIntersecting;
  if (visivel && !jaEncheu) { jaEncheu = true; encher(sabor); }
  if (visivel) pedirQuadro();
}, { threshold: 0.25 }).observe(palco);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pedirQuadro(); });

function laco(t) {
  raf = 0;
  const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
  if (!RM && !arrastando) { E.rot += dt * 0.25; E.arrasto += vel; vel *= 0.92; }
  atualizar(); renderer.render(scene, camera);
  if (visivel && !document.hidden && !RM) raf = requestAnimationFrame(laco);
}
function pedirQuadro() { if (!raf) raf = requestAnimationFrame(laco); }
window.CIA = window.CIA || {}; window.CIA.piscina = { E, encher, quadro: () => { atualizar(); renderer.render(scene, camera); } };

/* ---------- Câmera guiada pela rolagem ---------- */
if (G && window.ScrollTrigger && !RM) {
  G.fromTo(E, { elev: 0.22 }, { elev: 0.95, ease: 'none', scrollTrigger: { trigger: '#piscina', start: 'top 85%', end: 'center 35%', scrub: 0.6, onUpdate: pedirQuadro } });
} else { E.elev = 0.7; }
tamanho();
