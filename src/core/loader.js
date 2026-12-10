// GLB loader with retry, following the lesson from the Christmas Eve town:
// a Meshy download can fail once and succeed on retry, so never give up
// after a single attempt. Returns null after all attempts so the caller
// can fall back to a procedural stand-in instead of a blank scene.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const draco = new DRACOLoader();
draco.setDecoderPath('/draco/');
draco.setDecoderConfig({ type: 'wasm' });

export function loadGLB(url, { attempts = 3 } = {}) {
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  return new Promise((resolve) => {
    let tried = 0;
    const tryOnce = () => {
      tried += 1;
      loader.load(
        url,
        (gltf) => resolve(gltf.scene),
        undefined,
        (err) => {
          console.warn(`[loader] ${url} attempt ${tried}/${attempts} failed`, err?.message ?? err);
          if (tried < attempts) setTimeout(tryOnce, 600 * tried);
          else resolve(null);
        },
      );
    };
    tryOnce();
  });
}

// Normalise a loaded character to a target standing height (metres) so a
// placeholder can be swapped for the real-proportion model later without
// re-tuning the world scale. Drops the feet onto y=0.
export function normaliseHeight(group, targetHeight) {
  const box = new THREE.Box3().setFromObject(group);
  const size = box.getSize(new THREE.Vector3());
  if (size.y <= 0) return 0;
  group.scale.setScalar(targetHeight / size.y);
  const box2 = new THREE.Box3().setFromObject(group);
  group.position.y -= box2.min.y;
  return targetHeight;
}
