import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { CITY_SCENE } from '../src/core/city-scene.js';
import { isWithin } from '../src/engine/city/airport-parts.js';

const { buildings = [], pits = [] } = CITY_SCENE.landmarks,
  SPACING = 0.9, // metres between the places that are looked at
  DEEP = 1.2; // metres below its opening, more than half of a pit is

test('one can look into every pit, down to a floor', { skip: !pits.length }, () => {
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    above = buildings.map((make) => new THREE.Mesh(make(), material)),
    ray = new THREE.Raycaster();
  for (const { y, holes, make } of pits) {
    const inside = new THREE.Mesh(make(), material);
    for (const hole of holes) {
      const [xs, zs] = [0, 1].map((k) => hole.map((p) => p[k])),
        depths = [];
      let covered = 0;
      for (let x = Math.min(...xs) + SPACING / 2; x < Math.max(...xs); x += SPACING)
        for (let z = Math.min(...zs) + SPACING / 2; z < Math.max(...zs); z += SPACING) {
          if (!isWithin(hole, x, z)) continue;
          // straight down, and as the camera of the tour looks from each side
          for (const [dx, dz] of [
            [0, 0],
            [0.7, 0],
            [-0.7, 0],
            [0, 0.7],
            [0, -0.7],
          ]) {
            // prettier-ignore
            ray.set(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, -1, dz).normalize());
            const [hit] = ray.intersectObject(inside);
            assert.ok(hit, `there is a gap in a pit, seen through ${x.toFixed(1)}, ${z.toFixed(1)}`);
            if (!dx && !dz) depths.push(hit.distance);
          }
          ray.set(new THREE.Vector3(x, y + 60, z), new THREE.Vector3(0, -1, 0));
          ray.far = 60.5;
          if (ray.intersectObjects(above).length) covered++;
          ray.far = Infinity;
        }
      // the eaves of a small dome may reach over an edge
      assert.ok(covered < depths.length * 0.15, `${covered} of ${depths.length} places over a pit are covered`);
      depths.sort((p, q) => p - q);
      assert.ok(depths[depths.length >> 1] > DEEP, 'a pit has no depth');
    }
  }
});
