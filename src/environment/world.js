// World shell for Stage 2: true-scale ground, street, house shell and snow.
// Dimensions follow 03 Spatial Design (real-proportion): door 1.0 x 2.1 m,
// ceiling 2.8 m. The house is a shell for now — interior rooms, furniture
// and collision are Stage 4. Snow + cold-blue outdoor light vs warm light
// spilling from the doorway is the lighting language settled on 2026-12-10.
import * as THREE from 'three';

export function buildWorld(scene) {
  const world = new THREE.Group();
  world.name = 'world-shell';

  // Snow ground (40 x 40 m yard + street strip).
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: 0xdfe9f5, roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  // Street: dark strip along the front (z = +14).
  const street = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 6),
    new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.9 }),
  );
  street.rotation.x = -Math.PI / 2;
  street.position.set(0, 0.01, 14);
  street.receiveShadow = true;
  world.add(street);

  // House shell: 8 m wide (x) x 6 m deep (z), walls 2.8 m high, centred
  // at z = -6. Front wall is built from segments so the 1.0 m doorway
  // at x = 0 is genuinely open (no fake door plane).
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x8a5a44, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.8 });
  const addBox = (w, h, d, x, y, z, mat = wallMat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    world.add(m);
    return m;
  };
  // Back + side walls.
  addBox(8, 2.8, 0.3, 0, 1.4, -9);          // back
  addBox(0.3, 2.8, 6, -4, 1.4, -6);         // left
  addBox(0.3, 2.8, 6, 4, 1.4, -6);          // right
  // Front wall segments around the doorway (door 1.0 wide, 2.1 high).
  addBox(3.5, 2.8, 0.3, -2.25, 1.4, -3);    // left of door
  addBox(3.5, 2.8, 0.3, 2.25, 1.4, -3);     // right of door
  addBox(1.0, 0.7, 0.3, 0, 2.45, -3);       // lintel above door
  // Roof: simple gable prism (two slabs) + snow cap.
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x5b3a3a, roughness: 0.9 });
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 6.8), roofMat);
  roofL.position.set(-2, 3.6, -6); roofL.rotation.z = 0.42; roofL.castShadow = true;
  const roofR = roofL.clone(); roofR.position.x = 2; roofR.rotation.z = -0.42;
  world.add(roofL, roofR);
  // Warm interior light spilling out of the doorway.
  const porch = new THREE.PointLight(0xffb45e, 30, 12, 1.8);
  porch.position.set(0, 2.0, -2.2);
  world.add(porch);
  const interior = new THREE.PointLight(0xffc37a, 18, 9, 1.8);
  interior.position.set(0, 2.0, -6);
  world.add(interior);
  // Porch step + door frame trim.
  addBox(1.6, 0.18, 0.9, 0, 0.09, -2.6, trimMat);
  addBox(0.12, 2.1, 0.36, -0.56, 1.05, -3, trimMat);
  addBox(0.12, 2.1, 0.36, 0.56, 1.05, -3, trimMat);

  // Street lamp (cold light) at the front corner.
  const lampPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8),
    new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.6, metalness: 0.4 }),
  );
  lampPole.position.set(6, 1.7, 10);
  lampPole.castShadow = true;
  world.add(lampPole);
  const lamp = new THREE.PointLight(0xbfd8ff, 14, 10, 1.8);
  lamp.position.set(6, 3.4, 10);
  world.add(lamp);

  // Snowfall: 1200 points drifting down inside a 36 m box.
  const count = 1200;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 36;
    pos[i * 3 + 1] = Math.random() * 14;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 36;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.07, transparent: true, opacity: 0.9,
  }));
  snow.name = 'snowfall';
  world.add(snow);

  scene.add(world);
  return {
    group: world,
    snow,
    // Yard bounds for the Stage 2 movement clamp (house walls are not
    // solid yet — Stage 4 adds real collision; the doorway is walkable).
    bounds: { minX: -14, maxX: 14, minZ: -13, maxZ: 13 },
    update(dt, t) {
      const p = snow.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        let y = p.getY(i) - dt * 0.9;
        if (y < 0) y = 14;
        p.setY(i, y);
        p.setX(i, p.getX(i) + Math.sin(t * 0.6 + i) * dt * 0.25);
      }
      p.needsUpdate = true;
    },
  };
}
