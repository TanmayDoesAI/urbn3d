import * as THREE from 'three';
import { floats } from '../geometry.js';
import { ORDER } from '../measures.js';
import { readHills } from './hill-height.js';
import { groundColours } from './look.js';
import hillVertex from '../shaders/hill.vert.glsl?raw';
import hillFragment from '../shaders/hill.frag.glsl?raw';

const PATCH = 24, // squares to each side of a piece, so that only what is in sight is drawn
  BELOW = 1.5; // metres: how far its edge goes into the ground

/** The hills, on top of the flat streets */
export function makeHills({ data, uniforms, makeMaterial, addMesh }) {
  const hills = readHills(data.hills);
  if (!hills) return;
  const { west, north, step, nx, nz, heights } = hills,
    at = (i, j) => heights[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))],
    isHigh = heights instanceof Uint16Array, // a byte of a picture ends at 255
    map = isHigh
      ? new THREE.DataTexture(
          Uint16Array.from(heights, (metres) => THREE.DataUtils.toHalfFloat(metres / 255)),
          nx,
          nz,
          THREE.RedFormat,
          THREE.HalfFloatType,
        )
      : new THREE.DataTexture(heights.slice(), nx, nz, THREE.RedFormat);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.unpackAlignment = 1;
  map.needsUpdate = true;
  // for the trees that stand on them, see tree.vert.glsl
  uniforms.uHills.value = map;
  uniforms.uHillArea.value.set(west - step / 2, north - step / 2, nx * step, nz * step);

  const material = makeMaterial(hillVertex, groundColours + hillFragment, {});
  for (let j0 = 0; j0 < nz - 1; j0 += PATCH)
    for (let i0 = 0; i0 < nx - 1; i0 += PATCH) {
      const [positions, normals, indices] = [[], [], []],
        [wide, high] = [Math.min(PATCH, nx - 1 - i0), Math.min(PATCH, nz - 1 - j0)];
      for (let j = j0; j <= j0 + high; j++)
        for (let i = i0; i <= i0 + wide; i++) {
          const up = at(i, j),
            normal = new THREE.Vector3(at(i - 1, j) - at(i + 1, j), 2 * step, at(i, j - 1) - at(i, j + 1)).normalize();
          positions.push(west + i * step, up || -BELOW, north + j * step);
          normals.push(normal.x, normal.y, normal.z);
        }
      for (let j = 0; j < high; j++)
        for (let i = 0; i < wide; i++) {
          const corner = j * (wide + 1) + i,
            [a, b, c, d] = [corner, corner + 1, corner + wide + 1, corner + wide + 2],
            isHill = (n) => positions[n * 3 + 1] > 0;
          if ([a, b, c].some(isHill)) indices.push(a, c, b);
          if ([b, c, d].some(isHill)) indices.push(b, c, d);
        }
      if (!indices.length) continue;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', floats(positions, 3));
      geometry.setAttribute('normal', floats(normals, 3));
      geometry.setIndex(indices);
      geometry.computeBoundingSphere();
      addMesh(geometry, material, ORDER.BUILDINGS + 0.5).frustumCulled = true;
    }
}
