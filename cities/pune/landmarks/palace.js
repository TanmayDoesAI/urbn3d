import { level, rim } from '../../../src/engine/city/airport-parts.js';
import { crowd, rowOfTrees, scatterTrees } from '../../../src/engine/city/gardens.js';
import { gable, tiled } from '../../../src/engine/city/gothic-parts.js';
import { CLAY, NICHES, PLAIN, WATER } from '../../../src/engine/city/landmark-builder.js';
import * as part from '../../../src/engine/city/monument-parts.js';
import { plot } from '../../../src/engine/city/palace-parts.js';

/*
 * Aga Khan Palace, 1892: an open passage with round arches runs around the ground floor, and every floor above is smaller. The outline is
 * that of OpenStreetMap, the porch, the gables and the tower are drawn after a photo on Wikimedia Commons. Heights, and where the upper floors
 * end, are approximate
 */
const WALL = [0.5, 0.44, 0.37],
  TRIM = [0.78, 0.76, 0.72],
  TILES = [0.42, 0.105, 0.06],
  SLABS = [0.4, 0.3, 0.24],
  STYLE = { stone: WALL, trim: TRIM, roof: TILES };
const HOME = { x: 4958.6, z: -3426, angle: -1.4827 }, // +x is north, +z is east, where the gardens are
  GROUND = 6.2,
  FIRST = 5.4,
  SECOND = 4.8,
  FLOOR = 0.6;
const turned = ([x, z], turn) => [
  HOME.x + x * Math.cos(HOME.angle) - z * Math.sin(HOME.angle),
  HOME.z + x * Math.sin(HOME.angle) + z * Math.cos(HOME.angle),
  HOME.angle + turn,
];
const home = (b) => b.moveTo(...turned([0, 0], 0));
/** Runs put for every side of a rectangle [west, north, east, south], as if the side looked to +z. skip: sides without */
const everySide = (b, [w, n, e, s], put, skip = []) => {
  const [x, z] = [(w + e) / 2, (n + s) / 2];
  [
    [[x, s], 0, e - w],
    [[w, z], Math.PI / 2, s - n],
    [[x, n], Math.PI, e - w],
    [[e, z], -Math.PI / 2, s - n],
  ].forEach(([at, turn, long], i) => {
    if (skip.includes(i)) return;
    b.moveTo(...turned(at, turn));
    put(long, i);
  });
  home(b);
};
const middleOf = ([w, n, e, s]) => [(w + e) / 2, (n + s) / 2, e - w, s - n];

/** A floor with open arches on its sides, a ledge, and a railing around the terrace on top */
const arched = (b, rect, y, high, { skip = [], bay = 3.4, rail = true, deep = 2.5 } = {}) => {
  const [x, z, wide, long] = middleOf(rect);
  b.box([wide - deep * 2, high, long - deep * 2], [x, y, z], WALL);
  everySide(
    b,
    rect,
    (side) =>
      part.arcade(b, {
        ...{ long: side, high, deep, bays: Math.max(1, Math.round(side / bay)), at: [0, y, -deep / 2] },
        ...{ colour: WALL, trim: TRIM, kind: 'round', share: 0.66, spring: 0.5, rise: 0.23, roof: 0 },
      }),
    skip,
  );
  const outline = plot(wide, long, x, z);
  rim(b, outline, y + high - 0.4, [[0, 0], [0.45, 0.15], [0.45, 0.45], [0, 0.5]], TRIM); // prettier-ignore
  level(b, outline, y + high, SLABS);
  if (rail) everySide(b, rect, (side) => part.balustrade(b, [-side / 2, -0.2], [side / 2, -0.2], y + high, TRIM, { every: 0.6 }), skip); // prettier-ignore
};
/** The white spires on the gables */
const spire = (b, [x, y, z], high) =>
  b.round([[0.5, 0], [0.5, 0.2], [0.26, 0.26], [0.42, 0.4], [0.2, 0.5], [0.3, 0.62], [0.1, 0.72], [0.14, 0.82], [0, 1]].map(([r, h]) => [r * (high / 4), h * high]), [x, y, z], TRIM, { sides: 8 }); // prettier-ignore

const SOUTH = [-39.9, -13.2, -21, 11.2],
  MIDDLE = [-21, -7.2, 17, 11.2],
  NORTH = [17, -12.4, 29.6, 11.2],
  PORCH = [31, -3, 42.4, 6.4];

const palace = (b) => {
  home(b);
  const top = FLOOR + GROUND,
    upper = top + FIRST;
  for (const [w, n, e, s] of [SOUTH, MIDDLE, NORTH, PORCH])
    b.box([e - w + 0.8, FLOOR, s - n + 0.8], [(w + e) / 2, 0, (n + s) / 2], [0.3, 0.27, 0.24]);
  arched(b, SOUTH, FLOOR, GROUND, { skip: [3] });
  arched(b, MIDDLE, FLOOR, GROUND, { skip: [1, 3] });
  arched(b, NORTH, FLOOR, GROUND, { skip: [1], rail: false });
  // the porch at the north end: open on three sides, with a terrace
  everySide(
    b,
    PORCH,
    (side) =>
      part.arcade(b, {
        ...{ long: side, high: GROUND, deep: 0.8, bays: 3, at: [0, FLOOR, -0.4], colour: WALL, trim: TRIM, kind: 'round' },
        ...{ share: 0.66, spring: 0.52, rise: 0.21, roof: 0, isOpen: true },
      }),
    [1],
  );
  const [px, pz, pw, pd] = middleOf(PORCH);
  level(b, plot(pw, pd, px, pz), top - 0.5, WALL, { isCeiling: true });
  level(b, plot(pw, pd, px, pz), top, SLABS);
  rim(b, plot(pw, pd, px, pz), top - 0.4, [[0, 0], [0.45, 0.15], [0.45, 0.45], [0, 0.5]], TRIM); // prettier-ignore
  everySide(b, PORCH, (side) => part.balustrade(b, [-side / 2, -0.2], [side / 2, -0.2], top, TRIM, { every: 0.6 }), [1]);
  // the low roofs of tiles at both sides of the porch
  for (const z of [-8.2, 8]) tiled(b, [12, z < 0 ? 8.4 : 6.4], 2.6, [23.3, top, z], STYLE);
  // the middle: a set-back floor under a long roof of tiles, with a gable at its end
  const hall = [-21, -4.6, 25, 7.6];
  arched(b, hall, top, FIRST, { skip: [1], rail: false, deep: 2 });
  tiled(b, [46, 12.6], 3.4, [2, upper, 1.5], STYLE);
  b.moveTo(...turned([24.9, 1.5], -Math.PI / 2));
  gable(b, 9, 3.6, 0.8, [0, upper, 0], STYLE);
  spire(b, [0, upper + 3.2, 0], 3.8);
  home(b);
  // three floors at the south end, with a gable to the north and to the gardens
  const second = [-38.4, -11.4, -21.6, 9.6],
    [x, z, wide, long] = middleOf(second),
    roof = upper + SECOND;
  arched(b, [-39.2, -12.4, -21, 10.4], top, FIRST);
  b.box([wide, SECOND, long], [x, upper, z], WALL, { wall: NICHES, bay: 2.8, storey: SECOND }, SLABS);
  rim(b, plot(wide, long, x, z), roof - 0.5, [[0, 0], [0.6, 0.2], [0.6, 0.5], [0, 0.6]], TRIM); // prettier-ignore
  everySide(b, second, (side, i) => {
    part.balustrade(b, [-side / 2, -0.2], [side / 2, -0.2], roof, TRIM, { every: 0.6 });
    if (i % 2 == 0) return gable(b, 8, 2.6, 0.7, [0, roof, 0], STYLE);
    gable(b, 9, 3, 0.7, [0, roof, 0], STYLE);
    spire(b, [0, roof + 2.7, 0], 4.2);
  });
  // the tower with its open room and a pointed roof
  const [tx, tz] = [-23.2, -10.4];
  b.box([4.6, roof + 2.4, 4.6], [tx, 0, tz], WALL, { wall: NICHES, bay: 2.3, storey: 4.6 });
  rim(b, plot(4.6, 4.6, tx, tz), roof + 1.9, [[0, 0], [0.5, 0.15], [0.5, 0.45], [0, 0.5]], TRIM); // prettier-ignore
  for (const [cx, cz] of plot(4, 4, tx, tz)) b.box([0.5, 2.6, 0.5], [cx, roof + 2.4, cz], WALL);
  for (const [cx, cz] of [[-1.9, 0], [1.9, 0], [0, -1.9], [0, 1.9]]) b.box([0.3, 2.6, 0.3], [tx + cx, roof + 2.4, tz + cz], TRIM); // prettier-ignore
  b.tier([5.8, 5.8], [0.3, 0.3], 2.4, [tx, roof + 5, tz], TILES, { wall: CLAY });
  spire(b, [tx, roof + 7.2, tz], 1.6);
  part.flight(b, 5, FLOOR, [-5, 0, 11.6], TRIM, { going: 0.4, rise: 0.2 });
  // the fountains between the lawns
  for (const [fx, fz] of [
    [4980, -3409],
    [4969, -3502],
  ]) {
    // prettier-ignore
    b.moveTo(fx, fz);
    part.pond(b, plot(6, 6), 0.4, TRIM, { wall: WATER });
    b.round([[0.4, 0], [0.25, 0.9], [1, 1.2], [0, 1.25]], [0, 0, 0], TRIM, { sides: 10 }); // prettier-ignore
  }
};

export const PALACE = {
  ...{ ...HOME, room: [112, 34], isClear: true },
  boxes: [
    [-30.4, -1, 18.4, 24, 17],
    [2, 1.5, 46, 14, 14],
    [23, -0.5, 13, 23, 7],
    [36.5, 1.7, 11.5, 9.4, 7],
  ],
  trees: [
    ...rowOfTrees([-40, 46], [40, 46], 9, { kind: 'palm', high: 11 }),
    ...scatterTrees([-60, -40, 50, -22], 22, { high: [8, 14], seed: 3 }),
    ...scatterTrees([-46, 18, 46, 44], 9, { kinds: ['bush', 'pink'], high: [1.6, 3], seed: 9 }),
  ],
  people: [...crowd([-20, 13, 20, 34], 26, { seed: 7 }), ...crowd([42, -2, 52, 8], 8, { seed: 8 })],
  make: (b) => {
    b.wear(PLAIN);
    palace(b);
  },
};
