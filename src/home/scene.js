/* India as a model in the sea, with a famous building at every city. Light and shadows are those of this moment in India */
import {
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  CustomBlending,
  DepthTexture,
  DoubleSide,
  BackSide,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  NearestFilter,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Texture,
  Vector3,
  Vector4,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three';
import { WALL_NUMBERS } from '../engine/city/landmark-builder.js';
import { FAMOUS } from './famous.js';
import { lightAt } from './light.js';
import common from './shaders/common.glsl?raw';
import shade from './shaders/shade.glsl?raw';
import landVertex from './shaders/land.vert.glsl?raw';
import landFragment from './shaders/land.frag.glsl?raw';
import seaVertex from './shaders/sea.vert.glsl?raw';
import seaFragment from './shaders/sea.frag.glsl?raw';
import clouds from './shaders/clouds.glsl?raw';
import cloudFragment from './shaders/clouds.frag.glsl?raw';
import skyFragment from './shaders/sky.frag.glsl?raw';
import modelVertex from './shaders/model.vert.glsl?raw';
import modelFragment from './shaders/model.frag.glsl?raw';
import groundVertex from './shaders/ground.vert.glsl?raw';
import groundFragment from './shaders/ground.frag.glsl?raw';

const TILES = [4, 2], // the picture of shadows has one part for each building
  TILE = 512, // pixels
  DEEP = -0.06; // units: how far the land goes into the sea

const addressOf = (name) => `${import.meta.env.BASE_URL}data/india/${name}?v=${import.meta.env.VITE_DATA}`;
const load = async (name) => {
  const response = await fetch(addressOf(name));
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return response;
};
const loadPacked = async (name) => {
  const data = await (await load(name)).arrayBuffer(),
    length = new DataView(data).getUint32(0, true);
  return { data, head: JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length))), from: 4 + length };
};
const loadPicture = async (name) => {
  const picture = await createImageBitmap(await (await load(name)).blob(), { imageOrientation: 'none' }),
    texture = new Texture(picture);
  Object.assign(texture, { flipY: false, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  return texture;
};

const landShape = ({ data, head, from }) => {
  const { unit, points, corners, rings } = head,
    ringPoints = rings.reduce((sum, count) => sum + count, 0),
    numbers = new Int16Array(data, from, (points + ringPoints) * 3),
    first = from + Math.ceil(numbers.byteLength / 4) * 4,
    surface = points > 65535 ? new Uint32Array(data, first, corners) : new Uint16Array(data, first, corners);
  const position = new Float32Array((points + ringPoints * 2) * 3),
    side = new Float32Array(points + ringPoints * 2),
    indices = [];
  for (let i = 0; i < points * 3; i++) position[i] = numbers[i] * unit;
  let read = points,
    write = points;
  for (const count of rings) {
    for (let i = 0; i < count; i++) {
      const [x, y, z] = [0, 1, 2].map((k) => numbers[(read + i) * 3 + k] * unit);
      position.set([x, y, z, x, DEEP, z], (write + i * 2) * 3);
      side.set([1, 0.002], write + i * 2);
      const [a, b] = [write + i * 2, write + ((i + 1) % count) * 2];
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
    read += count;
    write += count * 2;
  }
  const all = new Uint32Array(corners + indices.length);
  all.set(surface);
  all.set(indices, corners);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aSide', new BufferAttribute(side, 1));
  geometry.setIndex(new BufferAttribute(all, 1));
  return geometry;
};
const modelShape = ({ data, head, from }, id) => {
  const { count, corners, metres, ...at } = head[id],
    { size, turn } = FAMOUS[id],
    [wide, high, deep] = at.box.map(([a, b]) => b - a),
    scale = size / Math.max(wide, high, deep),
    whole = new Int16Array(data, from + at.positions, count * 4),
    position = new Float32Array(count * 3),
    [cosine, sine] = [Math.cos(turn), Math.sin(turn)];
  for (let i = 0; i < count; i++) {
    const [x, y, z] = [0, 1, 2].map((k) => (whole[i * 4 + k] / 32767) * metres * scale);
    position.set([x * cosine + z * sine, y, z * cosine - x * sine], i * 3);
  }
  const normals = new Int8Array(data, from + at.normals, count * 4).slice();
  for (let i = 0; i < count * 4; i += 4) {
    const [x, z] = [normals[i], normals[i + 2]];
    normals[i] = x * cosine + z * sine;
    normals[i + 2] = z * cosine - x * sine;
  }
  const geometry = new BufferGeometry(),
    Indices = count > 65535 ? Uint32Array : Uint16Array;
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 4, true));
  geometry.setAttribute('aColour', new BufferAttribute(new Uint8Array(data, from + at.colours, count * 4), 4, true));
  geometry.setAttribute('aWindows', new BufferAttribute(new Uint16Array(data, from + at.windows, count * 2), 2, true));
  geometry.setIndex(new BufferAttribute(new Indices(data, from + at.indices, corners), 1));
  geometry.computeBoundingSphere();
  return { geometry, high: high * scale, wide: wide * scale, reach: geometry.boundingSphere.radius };
};

/** cities: [{ id, lat, lon }]. Throws where there is no WebGL */
export async function makeScene(canvas, cities) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = LinearSRGBColorSpace; // the shaders do it
  const [land, models, landPicture, maps] = await Promise.all([
    loadPacked('land.bin'),
    loadPacked('landmarks.bin'),
    loadPicture('land.webp'),
    loadPicture('maps.webp'),
  ]);
  maps.generateMipmaps = false;
  maps.minFilter = LinearFilter;

  const { west, north, east, south, middle, squeeze } = land.head,
    toPlace = (lat, lon) => [(lon - middle[0]) * squeeze, middle[1] - lat],
    [left, top] = toPlace(north, west),
    [right, bottom] = toPlace(south, east);
  const uniforms = {
    uSun: { value: new Vector3() },
    uSunColour: { value: new Vector3() },
    uSky: { value: new Vector3() },
    uSea: { value: new Vector3() },
    uHaze: { value: new Vector3() },
    uTop: { value: new Vector3() },
    uNight: { value: 0 },
    uHazeFrom: { value: 60 },
    uTime: { value: 0 },
    uClouds: { value: 0 },
    uLand: { value: landPicture },
    uMaps: { value: maps },
    uArea: { value: new Vector4(left, top, right - left, bottom - top) },
  };
  const material = (vertexShader, fragment, { uniforms: own = {}, ...options } = {}) =>
    new ShaderMaterial({ vertexShader, fragmentShader: common + fragment, uniforms: { ...uniforms, ...own }, ...options });
  const scene = new Scene(),
    camera = new PerspectiveCamera(30, 1, 0.3, 900),
    add = (geometry, look, order) => {
      const mesh = new Mesh(geometry, look);
      Object.assign(mesh, { frustumCulled: false, renderOrder: order });
      scene.add(mesh);
      return mesh;
    };
  add(landShape(land), material(landVertex, landFragment, { side: DoubleSide }), 1);
  const sea = add(new CircleGeometry(700, 48).rotateX(-Math.PI / 2), material(seaVertex, clouds + seaFragment), 2),
    sky = add(new SphereGeometry(800, 24, 16), material(seaVertex, skyFragment, { side: BackSide, depthWrite: false }), 3);

  const cloud = add(
    new PlaneGeometry(90, 70).rotateX(-Math.PI / 2),
    material(seaVertex, clouds + cloudFragment, { transparent: true, depthWrite: false }),
    5,
  );
  cloud.position.y = 1.9;

  // buildings, each with its own small picture of the shadow
  const shadows = new WebGLRenderTarget(TILES[0] * TILE, TILES[1] * TILE, { minFilter: NearestFilter, magFilter: NearestFilter });
  shadows.depthTexture = new DepthTexture(shadows.width, shadows.height);
  const sunCamera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20),
    shadowScene = new Scene(),
    onlyDepth = {
      vertexShader:
        'uniform float uGrown; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y * uGrown, position.z, 1.0); }',
      fragmentShader: 'void main() { gl_FragColor = vec4(1.0); }',
      side: DoubleSide,
    };
  const places = Object.fromEntries(
    cities
      .filter(({ id }) => FAMOUS[id] && models.head[id])
      .map(({ id, lat, lon }, i) => {
        const shape = modelShape(models, id),
          [x, z] = toPlace(lat, lon).map((value, k) => value + (FAMOUS[id].aside?.[k] ?? 0)),
          tile = [(i % TILES[0]) / TILES[0], Math.floor(i / TILES[0]) / TILES[1]],
          own = {
            uGrown: { value: 0 },
            uChosen: { value: 0 },
            uSunView: { value: new Matrix4() },
            uShadows: { value: shadows.depthTexture },
            uTile: { value: new Vector4(...tile, 1 / TILES[0], 1 / TILES[1]) },
          };
        const y = land.head.heights[id] ?? 0.1,
          mesh = add(
            shape.geometry,
            material(modelVertex, shade + modelFragment, { uniforms: own, side: DoubleSide, defines: WALL_NUMBERS }),
            0,
          ),
          ground = add(
            new PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
            material(groundVertex, shade + groundFragment, {
              uniforms: own,
              depthWrite: false,
              transparent: true,
              ...{ blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor },
              ...{ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 },
            }),
            4,
          ),
          shadow = new Mesh(shape.geometry, new ShaderMaterial({ ...onlyDepth, uniforms: own }));
        shadowScene.add(shadow);
        for (const part of [mesh, shadow]) part.position.set(x, y, z);
        ground.position.set(x, y + 0.012, z);
        return [id, { ...shape, x, y, z, i, own, mesh, ground, shadow, size: 1 }];
      }),
  );
  const list = Object.values(places);

  const drawShadows = () => {
    const sun = uniforms.uSun.value;
    renderer.setRenderTarget(shadows);
    renderer.clear();
    for (const place of list) {
      const reach = place.reach * place.size * 1.25;
      Object.assign(sunCamera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: reach * 6 });
      sunCamera.position.set(place.x, place.y + (place.high * place.size) / 2, place.z).addScaledVector(sun, reach * 3);
      sunCamera.lookAt(place.x, place.y + (place.high * place.size) / 2, place.z);
      sunCamera.updateProjectionMatrix();
      sunCamera.updateMatrixWorld();
      place.own.uSunView.value.multiplyMatrices(sunCamera.projectionMatrix, sunCamera.matrixWorldInverse);
      for (const other of list) other.shadow.visible = other == place;
      shadows.viewport.set((place.i % TILES[0]) * TILE, Math.floor(place.i / TILES[0]) * TILE, TILE, TILE);
      renderer.setRenderTarget(shadows);
      renderer.autoClear = false;
      renderer.render(shadowScene, sunCamera);
    }
    shadows.viewport.set(0, 0, shadows.width, shadows.height);
    renderer.autoClear = true;
    renderer.setRenderTarget(null);
  };

  let areShadowsOld = true;
  const point = new Vector3();
  return {
    camera,
    places,
    extent: { left, right, top, bottom },
    toPlace,
    setTime(time) {
      const { towards, sun, sky: air, sea: water, haze, top: above, night } = lightAt(time);
      uniforms.uSun.value.set(...towards);
      uniforms.uSunColour.value.set(...sun);
      uniforms.uSky.value.set(...air);
      uniforms.uSea.value.set(...water);
      uniforms.uHaze.value.set(...haze);
      uniforms.uTop.value.set(...above);
      uniforms.uNight.value = night;
      areShadowsOld = true;
      return night;
    },
    /** grown: 0 to 1, how far it has come out of the ground. size: 1 is as in famous.js. chosen: 0 to 1 */
    setModel(id, { grown = 1, size = 1, chosen = 0 }) {
      const place = places[id];
      place.own.uChosen.value = chosen;
      if (grown == place.own.uGrown.value && Math.abs(size - place.size) < 0.0005) return;
      Object.assign(place, { size });
      place.own.uGrown.value = grown;
      for (const part of [place.mesh, place.shadow]) part.scale.setScalar(size);
      place.mesh.visible = place.ground.visible = grown > 0.001;
      place.ground.scale.setScalar(place.reach * size * 2.4);
      areShadowsOld = true;
    },
    setClouds(share) {
      uniforms.uClouds.value = share * 0.72;
      cloud.visible = share > 0.01;
    },
    setHaze: (from) => (uniforms.uHazeFrom.value = from),
    resize(width, height, density) {
      renderer.setPixelRatio(density);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
    },
    /** Pixels from the corner of the canvas */
    onScreen(x, y, z, width, height) {
      point.set(x, y, z).project(camera);
      return { x: (point.x * 0.5 + 0.5) * width, y: (0.5 - point.y * 0.5) * height, isInFront: point.z < 1 };
    },
    draw(time) {
      uniforms.uTime.value = time;
      sea.position.set(camera.position.x, 0, camera.position.z);
      sky.position.copy(camera.position);
      if (areShadowsOld) drawShadows();
      areShadowsOld = false;
      renderer.render(scene, camera);
    },
  };
}
