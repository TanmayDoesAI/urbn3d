import { rim, level } from '../../../src/engine/city/airport-parts.js';
import { crowd, scatterTrees } from '../../../src/engine/city/gardens.js';
import { CARVED, NICHES, STONE, WATER } from '../../../src/engine/city/landmark-builder.js';
import { chhatri, strut } from '../../../src/engine/city/landmark-parts.js';
import { plot } from '../../../src/engine/city/palace-parts.js';
import { PALE, SAND } from './old-city.js';

/* The stepwell of Adalaj, 1498. Three stairs meet in a hall below the ground. From there flights lead north, under galleries on columns, to a
   tank with steps on eight sides, and behind it is the round well. Its outline is from OpenStreetMap, the rest after photos on Wikimedia Commons:
   the number of steps and the height of a floor are approximate */

const [X, Z] = [892.5, -15978],
  GROUND = 0.3, // metres: the paving around it
  TOP = 2.6, // of the plinth
  FLOOR = 3.8, // from one floor to the next
  DEEPEST = -3 * FLOOR, // the way around the tank
  WATERLINE = -16.6,
  BOTTOM = -18,
  HALF = 4, // half the width of the way down
  STAIR = 2.9, // half the width of a stair from outside
  OUT = 8.3, // how far such a stair starts from the plinth
  PAVING = [0.42, 0.36, 0.27],
  LANDINGS = [
    // from z, to z, and the height: between them are the flights
    [8, 7, -FLOOR],
    [1, -3, -2 * FLOOR],
    [-9, -12.53, DEEPEST],
  ];

const eight = (x, z, r) => Array.from({ length: 8 }, (_, i) => [x + Math.cos(((i + 0.5) / 8) * 2 * Math.PI) * r, z + Math.sin(((i + 0.5) / 8) * 2 * Math.PI) * r]), // prettier-ignore
  [TO_SOUTH, TO_NORTH] = [1, 5]; // the sides of such an outline that are open
const WELL = eight(0, -36, 5),
  TANK = eight(0, -19, 7),
  HOLES = [WELL, TANK, plot(8, 6, 0, -6), plot(8, 6, 0, 4), plot(8, 8, 0, 15)],
  // the stairs from outside: where they reach the plinth, and how they are turned
  STAIRS = [
    [0, 24, 0],
    [-9.5, 15, Math.PI / 2],
    [9.5, 15, -Math.PI / 2],
  ],
  STAIR_HOLES = [
    plot(STAIR * 2, OUT, 0, 24 + OUT / 2),
    ...[-1, 1].map((side) => plot(OUT, STAIR * 2, side * (9.5 + OUT / 2), 15)),
  ];

/** The deeper, the less light there is */
const at = (y, colour, by = 1) => colour.map((v) => v * by * Math.max(0.5, 1 + y * 0.025));

/** Steps from one end to the other, only what is seen of them: along z, x is the middle */
const steps = (b, half, [fromZ, fromY], [toZ, toY]) => {
  const count = Math.round((fromY - toY) / 0.21),
    [going, rise] = [(toZ - fromZ) / count, (toY - fromY) / count];
  for (let i = 0; i < count; i++) {
    const [z, y] = [fromZ + i * going, fromY + (i + 1) * rise];
    b.quad([[-half, y, z], [half, y, z], [half, y - rise, z], [-half, y - rise, z]], at(y, SAND, 0.85)); // prettier-ignore
    b.quad([[-half, y, z], [half, y, z], [half, y, z + going], [-half, y, z + going]], at(y, PALE, i % 2 ? 0.7 : 1)); // prettier-ignore
  }
};
const floor = (b, west, east, north, south, y) =>
  b.quad([[west, y, south], [east, y, south], [east, y, north], [west, y, north]], at(y, PALE, 0.9)); // prettier-ignore
/** A wall between two points, floor by floor, with a ledge at each. inwards: where the ledge goes, [x, z] */
const wall = (b, [ax, az], [bx, bz], low, high, look = NICHES) => {
  const long = Math.hypot(bx - ax, bz - az);
  for (let top = high; top > low + 0.01;) {
    const next = Math.max(low, (Math.ceil(top / FLOOR - 0.001) - 1) * FLOOR);
    const y = (top + next) / 2;
    b.quad([[ax, next, az], [bx, next, bz], [bx, top, bz], [ax, top, az]], at(y, SAND), { wall: top - next < 2 ? CARVED : look, across: Math.max(1, Math.round(long / 1.9)) }); // prettier-ignore
    top = next;
  }
};
/** A square column with a foot, brackets on its head, and no more than that: there are many */
const column = (b, x, z, y, high) => {
  const colour = at(y + high / 2, PALE);
  b.box([0.62, 0.45, 0.62], [x, y, z], colour, { wall: STONE }, false);
  b.box([0.4, high - 0.95, 0.4], [x, y + 0.45, z], colour, { wall: CARVED }, false);
  b.tier([0.42, 0.42], [1.05, 0.7], 0.5, [x, y + high - 0.5, z], colour, { wall: STONE }, false);
};
/** The floors between two holes: each a slab on beams, with a low wall at its edges, and columns that stand on the one below */
const gallery = (b, half, south, north, bottom, columns) => {
  for (let y = bottom; y < -0.01; y += FLOOR) {
    const isTop = y + FLOOR > -0.01,
      high = isTop ? -y + GROUND : FLOOR - 0.4;
    for (const z of [south - 0.35, north + 0.35]) for (const x of columns) column(b, x, z, y, high);
    if (isTop) continue;
    const up = y + FLOOR;
    b.box([half * 2, 0.4, south - north], [0, up - 0.4, (south + north) / 2], at(up, PALE), { wall: CARVED }, at(up, PALE, 0.9));
    for (const z of [south - 0.12, north + 0.12])
      b.box([half * 2, 0.75, 0.2], [0, up, z], at(up, SAND), { wall: CARVED }, at(up, PALE));
  }
};
/** Eight walls around a shaft, open to the way on some sides, with a ledge at every floor */
const shaft = (b, line, open) => {
  line.forEach((from, i) => {
    const to = line[(i + 1) % 8];
    wall(b, from, to, BOTTOM, open.includes(i) ? DEEPEST : GROUND);
  });
  const isOpen = (p) => open.some((i) => line[i][0] == p[0] && line[i][1] == p[1]);
  for (const y of [-FLOOR, -2 * FLOOR])
    rim(b, line, y, [[0, -0.35], [-0.35, -0.3], [-0.8, 0], [-0.8, 0.12], [0, 0.12]], at(y, PALE), { isOpen }); // prettier-ignore
};

const below = (b) => {
  // from three sides down to the hall
  for (const [x, z, turn] of STAIRS) {
    b.moveTo(X + x, Z + z, turn);
    steps(b, STAIR, [OUT, GROUND], [0, -FLOOR]);
    const end = turn ? -2.5 : -2;
    floor(b, -STAIR, STAIR, end, 0, -FLOOR);
    for (const side of [-STAIR, STAIR]) wall(b, [side, end], [side, OUT], -FLOOR, GROUND, STONE);
  }
  b.moveTo(X, Z);
  // the hall: columns all around the opening above it
  floor(b, -7, 7, 8, 22, -FLOOR);
  for (const side of [-1, 1]) {
    wall(b, [side * 7, 8], [side * 7, 15 - STAIR], -FLOOR, GROUND);
    wall(b, [side * 7, 15 + STAIR], [side * 7, 22], -FLOOR, GROUND);
    wall(b, [side * STAIR, 22], [side * 7, 22], -FLOOR, GROUND);
    wall(b, [side * HALF, 8], [side * 7, 8], -FLOOR, GROUND);
    for (const z of [10.7, 13.4, 16.6, 19.3]) column(b, side * 4.35, z, -FLOOR, FLOOR + GROUND);
    for (const z of [10.7, 19.3]) column(b, side * 1.6, z, -FLOOR, FLOOR + GROUND);
  }
  // the way down between two walls
  LANDINGS.forEach(([from, to, y], i) => {
    floor(b, -HALF, HALF, to, from, y);
    if (i) steps(b, HALF, [LANDINGS[i - 1][1], LANDINGS[i - 1][2]], [from, y]);
  });
  for (const side of [-1, 1]) {
    wall(b, [side * HALF, 8], [side * HALF, -12.53], DEEPEST, GROUND);
    for (const y of [-FLOOR, -2 * FLOOR]) b.box([0.25, 0.3, y < -FLOOR ? 13.5 : 20.5], [side * (HALF - 0.12), y - 0.15, y < -FLOOR ? -5.78 : -2.26], at(y, PALE), { wall: STONE }, at(y, PALE)); // prettier-ignore
    // where it gets narrower before the tank, and the short way from there to the well
    wall(b, [side * 2.68, -12.53], [side * HALF, -12.53], DEEPEST, GROUND);
    wall(b, [side * 2.68, -25.47], [side * 2.68, -31.38], DEEPEST, GROUND);
    wall(b, [side * 1.91, -31.38], [side * 2.68, -31.38], DEEPEST, GROUND);
  }
  gallery(b, HALF, 1, -3, -2 * FLOOR, [-3.6, -1.4, 1.4, 3.6]);
  gallery(b, HALF, -9, -12.53, DEEPEST, [-3.6, -1.6, 1.6, 3.6]);
  gallery(b, 2.68, -25.47, -31.38, DEEPEST, [-1.7, 1.7]);
  floor(b, -2.68, 2.68, -31.38, -25.47, DEEPEST);
  // the tank: steps on all eight sides, down into the water
  shaft(b, TANK, [TO_SOUTH, TO_NORTH]);
  for (let k = 0; k < 14; k++) {
    const [out, y] = [-0.7 - k * 0.25, DEEPEST - k * 0.42];
    rim(b, TANK, y, [[out + (k ? 0.25 : 0.7), 0], [out, 0], [out, -0.42]], at(y, PALE, k % 2 ? 0.88 : 1)); // prettier-ignore
  }
  level(b, eight(0, -19, 3.8), WATERLINE, [0.02, 0.045, 0.035], { wall: WATER });
  shaft(b, WELL, [TO_SOUTH]);
  level(b, WELL, WATERLINE, [0.015, 0.035, 0.03], { wall: WATER });
};

const isOnStair = (x, z) => STAIRS.some(([sx, sz]) => (sx ? Math.abs(z - sz) < 4.6 && Math.abs(x) < 20 : Math.abs(x) < 6));

export const ADALAJ = {
  ...{ x: X, z: Z, angle: 0, room: [44, 110], isClear: true },
  people: crowd([-18, 22, 18, 33], 20, { y: GROUND, isFree: (x, z) => !isOnStair(x, z) }),
  trees: scatterTrees([-52, -66, 58, 46], 44, { high: [8, 13], isFree: (x) => Math.abs(x) > 21, seed: 6 }),
  pit: { y: GROUND, holes: [...HOLES, ...STAIR_HOLES], make: below },
  make(b) {
    // the paving, around the plinth and the stairs
    for (const side of [-1, 1])
      for (const [near, far, north, south] of [
        [9.5, 20, -54, 15 - STAIR],
        [9.5 + OUT, 20, 15 - STAIR, 15 + STAIR],
        [9.5, 20, 15 + STAIR, 24],
        [STAIR, 20, 24, 34],
      ])
        level(b, plot(far - near, south - north, (side * (near + far)) / 2, (north + south) / 2), GROUND, PAVING);
    level(b, plot(STAIR * 2, 10 - OUT, 0, 34 - (10 - OUT) / 2), GROUND, PAVING);
    level(b, plot(19, 2, 0, -53), GROUND, PAVING);
    // the plinth: strips from north to south around the holes, with a carved band and a low wall
    b.walls(plot(19, 76, 0, -14), GROUND, TOP - GROUND, SAND, { wall: CARVED, bay: 4, storey: TOP }, false);
    const ends = [...new Set([-52, 24, ...HOLES.flat().map(([, z]) => z)])].sort((p, q) => p - q);
    ends.slice(1).forEach((south, i) => {
      const north = ends[i],
        middle = (north + south) / 2;
      // the two sides of a hole that this strip goes along, from west to east
      const sides = HOLES.flatMap((hole) => hole.map((p, k) => [p, hole[(k + 1) % hole.length]]))
        .filter(([[, az], [, bz]]) => az > middle != bz > middle)
        .map(([[ax, az], [bx, bz]]) => [north, south].map((z) => ax + ((bx - ax) * (z - az)) / (bz - az)))
        .sort((p, q) => p[0] + p[1] - q[0] - q[1]);
      const lines = [[-9.5, -9.5], ...sides, [9.5, 9.5]];
      for (let k = 0; k < lines.length; k += 2) {
        const [west, east] = [lines[k], lines[k + 1]];
        b.quad([[west[1], TOP, south], [east[1], TOP, south], [east[0], TOP, north], [west[0], TOP, north]], [0.45, 0.33, 0.21]); // prettier-ignore
      }
    });
    for (const hole of HOLES) {
      rim(b, hole, TOP, [[0, 0.7], [0.5, 0.7], [0.5, 0]], PALE); // prettier-ignore
      b.walls(hole.toReversed(), GROUND, TOP + 0.7 - GROUND, PALE, { wall: CARVED }, false);
    }
    for (const [x, z, turn] of STAIRS) {
      b.moveTo(X + x, Z + z, turn);
      for (const side of [-1, 1]) {
        b.box([1, 2, 8.6], [side * 3.4, 0, 4.3], SAND, { wall: CARVED });
        chhatri(b, 1, 3, [side * 3.4, 2, 7.8], PALE, { kind: 'half', columns: 6 });
      }
    }
    b.moveTo(X, Z);
    for (const z of [-46, -28, -11, -1, 9]) for (const side of [-1, 1]) strut(b, [side * 9, TOP, z], [side * 9, TOP + 1.2, z], 0.3, 0.2, PALE, 6); // prettier-ignore
  },
};
