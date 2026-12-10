// Stage 2 characters: the Q-version GLBs are loaded as *placeholders* and
// normalised to ~1.15 m (their town height). When the Meshy real-proportion
// GLBs arrive they replace these two files and the target height becomes
// 1.85 / 1.72 m — no world re-scaling needed. If a GLB fails to load after
// retries, a simple capsule stand-in is used so the scene never goes blank.
import * as THREE from 'three';
import { loadGLB, normaliseHeight } from '../core/loader.js';

const PLACEHOLDER_HEIGHT = 1.15; // Q-version height in the town, per audit

function capsuleStandIn(color, height) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(height * 0.16, height * 0.55, 6, 12),
    new THREE.MeshStandardMaterial({ color, roughness: 0.7 }),
  );
  body.position.y = height * 0.52;
  body.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(height * 0.17, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xf2c9a0, roughness: 0.6 }),
  );
  head.position.y = height * 0.86;
  head.castShadow = true;
  g.add(body, head);
  g.userData.height = height;
  return g;
}

export async function loadCharacter(scene, { url, name, color, x, z, facing }) {
  const loaded = await loadGLB(url);
  let group;
  if (loaded) {
    group = loaded;
    normaliseHeight(group, PLACEHOLDER_HEIGHT);
    group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  } else {
    group = capsuleStandIn(color, PLACEHOLDER_HEIGHT);
  }
  group.name = name;
  group.position.set(x, group.position.y || 0, z);
  group.rotation.y = facing;
  // Landing base height set by normaliseHeight (feet on the snow). The
  // animation loop must add bob/idle offsets on top of this, never
  // overwrite position.y with the offset alone or the body sinks.
  group.userData.baseY = group.position.y;
  scene.add(group);
  return { group, height: PLACEHOLDER_HEIGHT, isPlaceholderGLB: !!loaded, baseY: group.position.y };
}

// The Meshy tree (2.2 MB web build, already verified in the town).
// Falls back to a procedural cone tree so a failed download never
// leaves the plaza empty.
export async function loadTree(scene, x = -5.5, z = 2) {
  const loaded = await loadGLB('/assets/environment/christmas-tree-web.glb');
  let tree;
  if (loaded) {
    tree = loaded;
    const box = new THREE.Box3().setFromObject(tree);
    const size = box.getSize(new THREE.Vector3());
    tree.scale.setScalar(9 / Math.max(size.y, 0.01)); // ~9 m tall, as in town
    const box2 = new THREE.Box3().setFromObject(tree);
    const c2 = box2.getCenter(new THREE.Vector3());
    tree.position.set(x - c2.x, -box2.min.y, z - c2.z);
    tree.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  } else {
    tree = new THREE.Group();
    const green = new THREE.MeshStandardMaterial({ color: 0x1e5c34, roughness: 0.9 });
    [[2.2, 2.6, 1.6], [1.7, 2.2, 3.4], [1.1, 1.8, 5.0]].forEach(([r, h, y]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), green);
      cone.position.y = y; cone.castShadow = true;
      tree.add(cone);
    });
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.3, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.9 }),
    );
    trunk.position.y = 0.6;
    tree.add(trunk);
    tree.position.set(x, 0, z);
  }
  tree.name = 'christmas-tree';
  scene.add(tree);
  return tree;
}
