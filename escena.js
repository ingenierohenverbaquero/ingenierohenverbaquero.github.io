// Portada en 3D: cada aparato es un proyecto y todos están en la misma red.
import * as T from './vendor/three.min.js';

const lienzo = document.getElementById('escena');
const etiqueta = document.getElementById('etiqueta');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AZUL = 0x6cb8ff;

const escena = new T.Scene();
const camara = new T.PerspectiveCamera(30, 1, 0.1, 60);
const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
render.toneMapping = T.ACESFilmicToneMapping;
render.shadowMap.enabled = true;
render.shadowMap.type = T.PCFSoftShadowMap;

escena.add(new T.HemisphereLight(0x9cc4f0, 0x0b1018, 1.5));
const luz = new T.DirectionalLight(0xffffff, 3.2);
luz.position.set(-4, 8, 6);
luz.castShadow = true;
luz.shadow.mapSize.set(1024, 1024);
Object.assign(luz.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
luz.shadow.radius = 6;
escena.add(luz);
const contra = new T.PointLight(AZUL, 40, 14);
contra.position.set(3.5, 3, -3.5);
escena.add(contra);

const mundo = new T.Group();
escena.add(mundo);

/* Materiales y piezas básicas */
const mat = (color, rugoso = 0.55, metal = 0.25) => new T.MeshStandardMaterial({ color, roughness: rugoso, metalness: metal });
const oscuro = mat(0x223144);
const medio = mat(0x344a63);
const claro = mat(0xa9bdd2, 0.4, 0.5);
const brillo = new T.MeshBasicMaterial({ color: AZUL });
const pantalla = mat(0x0a111b, 0.3, 0.1);

function pieza(geo, material, x, y, z, padre) {
  const m = new T.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  padre.add(m);
  return m;
}
const caja = (a, h, f, material, x, y, z, padre) => pieza(new T.BoxGeometry(a, h, f), material, x, y, z, padre);

function aparato(nombre, destino, x, z, giro) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.rotation.y = giro;
  g.userData = { nombre, destino };
  mundo.add(g);
  return g;
}

/* Piso que solo recibe sombra */
const piso = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.45 }));
piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
mundo.add(piso);

/* Portátil: Resuelve */
const portatil = aparato('Resuelve', '#resuelve', -1.45, 1.05, 0.42);
caja(1.9, 0.09, 1.25, claro, 0, 0.05, 0, portatil);
for (let f = 0; f < 4; f++) for (let c = 0; c < 11; c++) caja(0.125, 0.02, 0.125, oscuro, -0.75 + c * 0.15, 0.1, -0.38 + f * 0.15, portatil);
caja(0.55, 0.01, 0.32, medio, 0, 0.1, 0.4, portatil);
const tapa = new T.Group();
tapa.position.set(0, 0.09, -0.6);
tapa.rotation.x = -0.24;
portatil.add(tapa);
caja(1.9, 1.24, 0.06, claro, 0, 0.62, 0, tapa);
const vidrio = new T.Mesh(new T.PlaneGeometry(1.78, 1.112), new T.MeshBasicMaterial({ color: 0x22303f, toneMapped: false }));
vidrio.position.set(0, 0.63, 0.032);
tapa.add(vidrio);
new T.TextureLoader().load('img/resuelve.webp', (t) => {
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  vidrio.material.map = t;
  vidrio.material.color.set(0xe2e8ee);
  vidrio.material.needsUpdate = true;
  if (quieto) dibujar(0);
});

/* Servidor: VPN */
const servidor = aparato('VPN con OpenVPN', '#vpn', 0.4, -1.25, -0.06);
caja(1.25, 2.75, 1.05, oscuro, 0, 1.4, 0, servidor);
const luces = [];
for (let i = 0; i < 8; i++) {
  const y = 0.36 + i * 0.3;
  caja(1.1, 0.25, 0.05, i % 3 === 1 ? medio : pantalla, 0, y, 0.53, servidor);
  for (let r = 0; r < 6; r++) caja(0.018, 0.15, 0.02, medio, -0.42 + r * 0.07, y, 0.56, servidor);
  for (let l = 0; l < 3; l++) {
    const led = new T.Mesh(new T.SphereGeometry(0.024, 10, 10), new T.MeshBasicMaterial({ color: AZUL }));
    led.position.set(0.26 + l * 0.1, y, 0.565);
    led.userData.ritmo = 1.2 + ((i * 7 + l * 5) % 9) * 0.45;
    luces.push(led);
    servidor.add(led);
  }
}

/* Teléfono IP: central Issabel */
const telefono = aparato('Central telefónica IP', '#central', 1.75, 0.85, -0.42);
const base = new T.Group();
base.rotation.x = 0.36;
base.position.y = 0.26;
telefono.add(base);
caja(1.15, 0.13, 1.1, medio, 0, 0, 0, base);
caja(0.62, 0.02, 0.32, pantalla, 0.2, 0.075, -0.33, base);
caja(0.5, 0.01, 0.045, brillo, 0.2, 0.09, -0.39, base);
caja(0.32, 0.01, 0.03, brillo, 0.11, 0.09, -0.3, base);
for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) caja(0.13, 0.04, 0.1, claro, 0.02 + c * 0.18, 0.08, -0.02 + f * 0.14, base);
caja(0.2, 0.1, 0.9, oscuro, -0.38, 0.17, 0, base);
caja(0.24, 0.16, 0.24, oscuro, -0.38, 0.13, -0.38, base);
caja(0.24, 0.16, 0.24, oscuro, -0.38, 0.13, 0.38, base);
caja(1.05, 0.34, 0.14, oscuro, 0, 0.17, -0.42, telefono);

/* Conmutador: une a todos */
const conmutador = aparato('', '', 0.3, 0.72, 0);
caja(1.15, 0.2, 0.55, oscuro, 0, 0.11, 0, conmutador);
for (let i = 0; i < 8; i++) {
  caja(0.095, 0.075, 0.02, pantalla, -0.45 + i * 0.128, 0.09, 0.28, conmutador);
  caja(0.035, 0.014, 0.02, brillo, -0.45 + i * 0.128, 0.16, 0.28, conmutador);
}

/* Cables y datos que viajan por ellos */
const cableMat = mat(0x46627f, 0.7, 0.1);
const v = (x, y, z) => new T.Vector3(x, y, z);
const cables = [
  [v(-0.12, 0.08, 1.02), v(-0.3, 0.03, 1.55), v(-0.75, 0.03, 1.62), v(-0.95, 0.05, 1.2)],
  [v(0.3, 0.12, 0.44), v(0.12, 0.03, 0.12), v(0.55, 0.03, -0.3), v(0.4, 0.12, -0.72)],
  [v(0.7, 0.08, 1.02), v(0.85, 0.03, 1.55), v(1.35, 0.03, 1.72), v(1.6, 0.06, 1.32)],
].map((p) => new T.CatmullRomCurve3(p));
const datos = [];
cables.forEach((curva, i) => {
  pieza(new T.TubeGeometry(curva, 50, 0.028, 8), cableMat, 0, 0, 0, mundo);
  for (let n = 0; n < 3; n++) {
    const d = new T.Mesh(new T.SphereGeometry(0.05, 12, 12), brillo);
    d.userData = { curva, fase: n / 3 + i * 0.13, sentido: n === 1 ? -1 : 1 };
    datos.push(d);
    mundo.add(d);
  }
});

/* Tamaño: la cámara se aleja si el espacio es angosto.
   En pantallas anchas la escena se corre a la derecha, para dejar libre el texto. */
function ajustar() {
  const { clientWidth: a, clientHeight: h } = lienzo;
  if (!a || !h) return;
  render.setPixelRatio(Math.min(devicePixelRatio, 2));
  render.setSize(a, h, false);
  camara.aspect = a / h;
  const ancha = a > 900;
  // 10.3 relaciona la distancia con el ancho que ocupa la escena; 540 px quedan para el texto.
  const lejos = ancha ? Math.max(11.6, (10.3 * h) / Math.min(a - 540, 760)) : Math.max(10.6, 12.6 / camara.aspect);
  camara.position.set(0.15, lejos * 0.5, lejos * 0.88);
  camara.lookAt(0.15, 0.85, 0);
  if (ancha) camara.setViewOffset(a, h, -a * 0.2, 0, a, h);
  else camara.clearViewOffset();
  camara.updateProjectionMatrix();
  if (quieto) dibujar(0);
}

/* Ratón: gira un poco la escena y señala cada aparato */
const raton = new T.Vector2(9, 9);
const rayo = new T.Raycaster();
const aparatos = [portatil, servidor, telefono];
let activo = null;
let giro = 0;

function señalar() {
  rayo.setFromCamera(raton, camara);
  const toque = rayo.intersectObjects(aparatos, true)[0];
  let g = toque && toque.object;
  while (g && !g.userData.destino) g = g.parent;
  if (g !== activo) {
    activo = g || null;
    lienzo.style.cursor = activo ? 'pointer' : '';
    etiqueta.hidden = !activo;
    if (activo) etiqueta.textContent = activo.userData.nombre;
  }
}
function mover(e) {
  const r = lienzo.getBoundingClientRect();
  raton.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  etiqueta.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
  señalar();
}
lienzo.addEventListener('pointermove', mover);
lienzo.addEventListener('pointerleave', () => { raton.set(9, 9); señalar(); });
lienzo.addEventListener('click', (e) => {
  mover(e);
  if (activo) document.querySelector(activo.userData.destino).scrollIntoView();
});

function dibujar(ms) {
  const s = ms / 1000;
  const meta = Math.abs(raton.x) <= 1 ? raton.x * 0.16 : 0;
  giro += (meta - giro) * 0.05;
  mundo.rotation.y = giro + (quieto ? 0 : Math.sin(s * 0.3) * 0.07);
  luces.forEach((l) => { l.visible = quieto || Math.sin(s * l.userData.ritmo * 3) > -0.35; });
  datos.forEach((d) => {
    const { curva, fase, sentido } = d.userData;
    const t = (((s * 0.28 + fase) % 1) + 1) % 1;
    curva.getPointAt(sentido > 0 ? t : 1 - t, d.position);
  });
  aparatos.forEach((g) => { g.position.y += ((g === activo ? 0.13 : 0) - g.position.y) * 0.14; });
  render.render(escena, camara);
}

new ResizeObserver(ajustar).observe(lienzo);
ajustar();
lienzo.classList.add('lista');
if (!quieto) {
  // Solo se dibuja mientras la portada está a la vista.
  new IntersectionObserver(([e]) => render.setAnimationLoop(e.isIntersecting ? dibujar : null)).observe(lienzo);
}
