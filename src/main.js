// Stage 2 entry: renderer + camera + third-person follow + WASD.
// Scope is deliberately small: prove the Vite + Three.js pipeline, the
// GLB loader with retry, true-scale world shell and placeholder characters
// all run together. Stage 3 adds the animation state machine, real
// collision and the Meshy real-proportion swap.
import * as THREE from 'three';
import { buildWorld } from './environment/world.js';
import { loadCharacter, loadTree } from './character/characters.js';

const statusEl = document.getElementById('status');
const setStatus = (s) => { statusEl.textContent = s; };

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1626);
scene.fog = new THREE.Fog(0x0b1626, 22, 55);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 120);
camera.position.set(4, 3.2, 9);

// Cold-blue night ambient + moon key light; warm light comes from the house.
scene.add(new THREE.AmbientLight(0x8fb0d8, 0.55));
const moon = new THREE.DirectionalLight(0xcfe4ff, 1.1);
moon.position.set(-12, 18, 8);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -20; moon.shadow.camera.right = 20;
moon.shadow.camera.top = 20; moon.shadow.camera.bottom = -20;
scene.add(moon);

const world = buildWorld(scene);
const clock = new THREE.Clock();
let player; let kerGroup; let treeObj;
let playerBaseY = 0; let kerBaseY = 0; // landing base heights (feet on snow)

async function init() {
  setStatus('正在加载圣诞树与角色…');
  const [tree, souya, ker] = await Promise.all([
    loadTree(scene, -5.5, 2),
    loadCharacter(scene, { url: '/assets/characters/chr_souya_q.glb', name: 'souya', color: 0x1c2733, x: 1.2, z: 4, facing: Math.PI }),
    loadCharacter(scene, { url: '/assets/characters/chr_ker_q.glb', name: 'ker', color: 0x2b2b2b, x: -1.2, z: 4.5, facing: Math.PI }),
  ]);
  treeObj = tree; player = souya.group; kerGroup = ker.group;
  playerBaseY = souya.baseY ?? player.position.y;
  kerBaseY = ker.baseY ?? kerGroup.position.y;
  setStatus(
    `场景就绪：圣诞树 ${tree ? '已加载' : '占位'} · souya ${souya.isPlaceholderGLB ? 'Q 版占位 GLB' : '程序化占位'} · ` +
    `可儿 ${ker.isPlaceholderGLB ? 'Q 版占位 GLB' : '程序化占位'} · 真人比例 GLB 待 Meshy`,
  );
  tick();
}
init();

// --- Third-person controls (WASD + drag orbit + wheel zoom) ---
const keys = new Set();
addEventListener('keydown', (e) => keys.add(e.code));
addEventListener('keyup', (e) => keys.delete(e.code));

let yaw = 0.6;            // camera orbit around souya
let camDist = 6.5;
let dragging = false; let lastX = 0; let lastY = 0; let pitch = 0.32;
renderer.domElement.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
addEventListener('pointerup', () => { dragging = false; });
addEventListener('pointermove', (e) => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * 0.005;
  pitch = THREE.MathUtils.clamp(pitch + (e.clientY - lastY) * 0.004, 0.08, 1.1);
  lastX = e.clientX; lastY = e.clientY;
});
renderer.domElement.addEventListener('wheel', (e) => {
  camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.005, 3, 12);
}, { passive: true });

const speed = 3.2; // m/s, walking pace

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Movement relative to camera yaw.
  const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
  const move = new THREE.Vector3();
  if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(fwd);
  if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(fwd);
  if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
  if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);
  if (move.lengthSq() > 0) {
    move.normalize();
    player.position.addScaledVector(move, speed * dt);
    player.rotation.y = Math.atan2(move.x, move.z);
    // Gentle walk bob (real walk cycle is Stage 3, with the new models).
    // Bob rides on top of the landing base height, never replaces it.
    player.position.y = playerBaseY + Math.abs(Math.sin(t * 9)) * 0.03;
  } else {
    player.position.y = playerBaseY;
  }
  // Yard clamp (Stage 4 replaces this with wall collision).
  const b = world.bounds;
  player.position.x = THREE.MathUtils.clamp(player.position.x, b.minX, b.maxX);
  player.position.z = THREE.MathUtils.clamp(player.position.z, b.minZ, b.maxZ);

  // ker idles near the tree, facing it.
  kerGroup.position.y = kerBaseY + Math.sin(t * 1.4) * 0.012;
  kerGroup.lookAt(treeObj.position.x, kerGroup.position.y, treeObj.position.z);

  world.update(dt, t);

  // Follow camera.
  const target = player.position.clone().add(new THREE.Vector3(0, 1.1, 0));
  camera.position.set(
    target.x + Math.sin(yaw) * Math.cos(pitch) * camDist,
    target.y + Math.sin(pitch) * camDist,
    target.z + Math.cos(yaw) * Math.cos(pitch) * camDist,
  );
  camera.lookAt(target);

  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
