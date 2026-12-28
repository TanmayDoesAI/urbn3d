import { isWithin, level, rim } from '../../../src/engine/city/airport-parts.js';
import { crowd, rowOfTrees, scatterTrees } from '../../../src/engine/city/gardens.js';
import { ARCADE, ARCHES, CARVED, CURTAIN, GLOW, HOMES, JALI, NICHES, PANELS, PLAIN, SLATS, STONE } from '../../../src/engine/city/landmark-builder.js'; // prettier-ignore
import { chhatri, dome, oval, stadium } from '../../../src/engine/city/landmark-parts.js';
import * as part from '../../../src/engine/city/monument-parts.js';
import { finial, plot, shikhara } from '../../../src/engine/city/palace-parts.js';
import { ADALAJ } from './adalaj.js';
import { EAVE, lowDome, PALE, SAND } from './old-city.js';
import OUTLINES from './outlines.json';

/* West of the river and around the old city: the stadium, Gandhi's ashram, the brick of Kahn, Correa and Le Corbusier, the lake, Sarkhej and Adalaj.
   Outlines from OpenStreetMap, looks after photos on Wikimedia Commons */

const WHITE = [0.62, 0.62, 0.6],
  BRICK = [0.4, 0.165, 0.095],
  TILES = [0.34, 0.12, 0.07],
  CONCRETE = [0.4, 0.39, 0.36],
  GLASS = [0.05, 0.09, 0.11],
  VOID = [0.025, 0.02, 0.018];
const middleOf = (line) => [0, 1].map((k) => line.reduce((sum, p) => sum + p[k], 0) / line.length);
/** An outline of the map around a middle, so that a landmark stands at [x, z] */
const around = (line, [x, z]) => line.map(([px, pz]) => [px - x, pz - z]);
const sizeOf = (line) => [0, 1].map((k) => Math.max(...line.map((p) => p[k])) - Math.min(...line.map((p) => p[k])));

/** Narendra Modi Stadium, 2020: 132,000 seats, the largest cricket ground of the world, under a ring of white cloth */
const motera = {
  ...{ x: 2659, z: -7673.6, angle: 0, room: [330, 306], isClear: true },
  boxes: [
    [-122, 0, 48, 200, 38],
    [122, 0, 48, 200, 38],
    [0, -112, 200, 46, 38],
    [0, 112, 200, 46, 38],
  ],
  people: [...crowd([-120, 150, 120, 176], 90), ...crowd([-190, -40, -166, 60], 40, { seed: 5 })],
  trees: [...rowOfTrees([-190, 170], [190, 170], 13, { kind: 'palm', high: 9 }), ...rowOfTrees([-190, -168], [190, -168], 15)],
  make(b) {
    stadium(b, {
      ...{ field: [165, 142], outside: [306, 281], height: 34, tiers: 2 },
      seats: [
        [0.55, 0.17, 0.03],
        [0.5, 0.06, 0.03],
        [0.55, 0.17, 0.03],
        [0.05, 0.07, 0.24],
      ],
      colour: [0.58, 0.57, 0.54],
      roof: { colour: [0.66, 0.66, 0.64], reach: 0.24, rise: 6 },
      pitch: [0.42, 0.33, 0.2],
      wall: ARCADE,
    });
    // the lamps are a ring in the edge of the roof
    const ring = oval(306 * 0.77, 281 * 0.77, 72);
    ring.forEach(([x, z], i) => {
      const [nx, nz] = ring[(i + 1) % 72];
      b.quad(
        [
          [x, 39, z],
          [nx, 39, nz],
          [nx, 40.2, nz],
          [x, 40.2, z],
        ].toReversed(),
        [0.8, 0.8, 0.76],
        { wall: GLOW },
      );
      b.quad(
        [
          [x, 39, z],
          [nx, 39, nz],
          [nx, 40.2, nz],
          [x, 40.2, z],
        ],
        WHITE,
      );
    });
    // wide stairs in the south and the north
    for (const side of [-1, 1]) for (let k = 0; k < 14; k++) b.box([60 - k, 0.42 * (k + 1), 1.2], [0, 0, side * (158 - k * 1.2)], [0.5, 0.49, 0.46]); // prettier-ignore
  },
};

/** A house with a roof of tiles over verandas on wooden posts */
const cottage = (b, wide, deep, { high = 3.2, rise = 3.4, wall = [0.62, 0.6, 0.55], wood = [0.2, 0.055, 0.05] } = {}) => {
  b.box([wide, 0.7, deep], [0, 0, 0], wood);
  b.box([wide - 5, high, deep - 5], [0, 0.7, 0], wall, { wall: PANELS, bay: 2.6, storey: high });
  for (const [px, pz] of [...plot(wide - 1, deep - 1), ...plot((wide - 1) / 3, deep - 1), ...plot(wide - 1, (deep - 1) / 3)]) b.box([0.2, high - 0.3, 0.2], [px, 0.7, pz], wood); // prettier-ignore
  b.tier([wide + 1.4, deep + 1.4], [Math.max(1.5, wide - deep), 0.6], rise, [0, high + 0.4, 0], TILES, { wall: SLATS, bay: 0.6, storey: 0.9 }, TILES); // prettier-ignore
};
const [ASHRAM_X, ASHRAM_Z] = [972, -4180];
/** Gandhi's home from 1917 to 1930; he set out from here on the Salt March */
const ashram = {
  ...{ x: ASHRAM_X, z: ASHRAM_Z, angle: 0, room: [150, 175], isClear: true },
  boxes: [
    [-10, 35, 14, 14, 6],
    [0, -47, 50, 50, 6],
  ],
  people: crowd([-30, -20, 60, 60], 36, { isFree: (x, z) => x + z < 60 }),
  trees: scatterTrees([-72, -86, 84, 86], 74, {
    ...{ high: [8, 15], kinds: ['round', 'tall', 'round', 'umbrella'], seed: 4 },
    isFree: (x, z) => x + z < 62 && Math.hypot(x, z + 46) > 46 && Math.hypot(x + 10, z - 35) > 17 && Math.hypot(x - 56, z + 25) > 15 && Math.hypot(x - 20, z - 20) > 14, // prettier-ignore
  }),
  make(b) {
    // Hridaya Kunj, his house, and Magan Niwas with the spinning wheels
    b.moveTo(962.7, -4144.6, -0.8);
    cottage(b, 20.6, 15.6);
    b.moveTo(1028, -4205.3, -0.8);
    cottage(b, 20.4, 13.6);
    // the museum by Charles Correa, 1963: a grid of brick piers, each square with its own pyramid of tiles, around a court with water
    const [turn, UNIT] = [0.764, 6.1],
      [ox, oz] = OUTLINES.museum[0],
      [c, s] = [Math.cos(turn), Math.sin(turn)];
    b.moveTo(ox, oz, turn);
    for (let i = -9; i < 10; i++)
      for (let j = -9; j < 10; j++) {
        const [px, pz] = [(i + 0.5) * UNIT, (j + 0.5) * UNIT];
        if (!isWithin(OUTLINES.museum, ox + px * c - pz * s, oz + px * s + pz * c)) continue;
        b.box([UNIT, 0.4, UNIT], [px, 0, pz], [0.42, 0.38, 0.32]);
        const isRoom = (i * 5 + j * 3) % 7 > 3;
        if (isRoom) b.box([UNIT - 1, 2.6, UNIT - 1], [px, 0.4, pz], (i + j) % 2 ? BRICK : [0.6, 0.58, 0.52], { wall: SLATS, bay: 1.2, storey: 2.6 }); // prettier-ignore
        for (const [qx, qz] of plot(UNIT - 0.5, UNIT - 0.5, px, pz)) b.box([0.9, 2.7, 0.9], [qx, 0.4, qz], BRICK);
        b.box([UNIT + 0.4, 0.35, UNIT + 0.4], [px, 3, pz], CONCRETE);
        b.tier([UNIT, UNIT], [0.3, 0.3], 2.2, [px, 3.35, pz], TILES, { wall: SLATS, bay: 0.6, storey: 0.8 }, TILES);
      }
  },
};

/** A round opening in a wall of brick, as Louis Kahn cut them. from, to: the wall on the map, looking out to its left */
const roundOpening = (b, [ax, az], [bx, bz], share, y, radius, out) => {
  const long = Math.hypot(bx - ax, bz - az),
    [dx, dz] = [(bx - ax) / long, (bz - az) / long],
    [nx, nz] = [dz * out, -dx * out],
    [mx, mz] = [ax + (bx - ax) * share, az + (bz - az) * share],
    at = (k, r, away) => [mx + dx * Math.cos(k) * r + nx * away, y + Math.sin(k) * r, mz + dz * Math.cos(k) * r + nz * away];
  for (let i = 0; i < 24; i++) {
    const [p, q] = [i, i + 1].map((k) => (k / 24) * 6.2832);
    const face = [at(0, 0, 0.1), at(p, radius, 0.1), at(q, radius, 0.1), at(q, radius, 0.1)],
      edge = [at(p, radius, 0.13), at(p, radius * 1.1, 0.13), at(q, radius * 1.1, 0.13), at(q, radius, 0.13)];
    b.quad(out < 0 ? face : face.toReversed(), VOID);
    b.quad(out < 0 ? edge : edge.toReversed(), [0.5, 0.24, 0.15]);
  }
};
const isLeft = (line) => Math.sign(line.reduce((sum, [x, z], i) => sum + x * line[(i + 1) % line.length][1] - line[(i + 1) % line.length][0] * z, 0)); // prettier-ignore
/** The Indian Institute of Management by Louis Kahn, 1962 to 1974 */
const iim = {
  ...{ x: 0, z: 0 },
  make(b) {
    const { dorms, faculty, classes, library, office } = OUTLINES.iim;
    const brick = (line, high, openings, colour = BRICK, look = { wall: PANELS, bay: 3.6, storey: 3.6 }) => {
      b.walls(line, 0, high, colour, look, [0.36, 0.3, 0.24]);
      rim(b, line, high - 0.5, [[0, 0], [0.18, 0], [0.18, 0.5], [0, 0.7]], CONCRETE); // prettier-ignore
      const out = isLeft(line);
      line.forEach((from, i) => {
        const to = line[(i + 1) % line.length],
          long = Math.hypot(to[0] - from[0], to[1] - from[1]);
        if (long > openings.from) roundOpening(b, from, to, 0.5, high * openings.y, Math.min(openings.radius, long * 0.36), out);
      });
    };
    brick(faculty, 14.6, { from: 9, y: 0.62, radius: 3.4 });
    brick(classes, 14, { from: 7, y: 0.6, radius: 3 });
    brick(library, 17, { from: 9, y: 0.6, radius: 4.8 }, BRICK, { wall: STONE });
    brick(office, 11, { from: 9, y: 0.6, radius: 3 });
    for (const line of dorms) {
      b.walls(line, 0, 4.6, [0.36, 0.145, 0.085], { wall: ARCHES, bay: 4, storey: 4.6 }, false);
      brick(line.map((p) => p), 14.2, { from: 6, y: 0.66, radius: 2.4 }); // prettier-ignore
    }
  },
};

/** Sanskar Kendra, the museum of the city by Le Corbusier, 1954: a box of brick on posts of bare concrete */
const sanskar = {
  ...{ x: -203, z: 1031, angle: 0.354, room: [52, 54] },
  boxes: [[0, 0, 46, 47, 11]],
  make(b) {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (i % 5 == 0 || j % 5 == 0 || (i + j) % 2) b.box([0.8, 3.4, 0.8], [-20 + i * 8, 0, -20 + j * 8], CONCRETE); // prettier-ignore
    b.box([47, 0.8, 48], [0, 3.4, 0], CONCRETE);
    b.walls(plot(46, 47), 4.2, 6.2, [0.36, 0.18, 0.12], { wall: STONE }, CONCRETE);
    b.box([44, 1.2, 45], [0, 10.4, 0], VOID);
    b.walls(plot(48, 49), 11.4, 1.5, [0.33, 0.32, 0.29], {}, [0.12, 0.2, 0.06]);
    b.walls(plot(14, 14).toReversed(), 4.2, 8.8, CONCRETE, { wall: PANELS, bay: 3.5, storey: 4.4 }, false);
    level(b, plot(14, 14), 12.96, VOID);
    b.box([8, 2.4, 0.4], [9, 5.4, 23.6], VOID);
  },
};
/** Amdavad ni Gufa, 1995: a gallery below the ground of which one sees only shells of white mosaic with black lines */
const gufa = {
  ...{ x: -2225, z: -1525, angle: 0, room: [38, 28] },
  make(b) {
    for (const [x, z, r, h, up] of [
      [-9, 0, 6.6, 3.2, 1],
      [0, -3.4, 7, 3.8, 1.4],
      [8.4, 0.6, 6.2, 3, 0.9],
      [1.6, 4.4, 5.6, 2.5, 0.8],
      [-6, -5, 4.2, 2.2, 0.6],
      [-11.6, 5, 3.2, 1.6, 0.5],
    ]) {
      // prettier-ignore
      b.round(part.domeLine(r, h, true), [x, 0, z], WHITE, { sides: 24 });
      for (let k = 0; k < 3; k++) {
        const share = 0.4 + k * 0.2,
          y = h * Math.sqrt(Math.max(0, 1 - share ** 2)) * 0.97;
        b.round([[r * share, y + 0.12], [r * (share + 0.05), y + 0.02]].toReversed(), [x, 0, z], [0.04, 0.04, 0.05], { sides: 24 }); // prettier-ignore
      }
      b.round([[1.1, 0], [0.9, up + 0.8], [1.2, up + 1.1], [0, up + 1.3]], [x, h * 0.86, z], [0.5, 0.5, 0.5], { sides: 12 }); // prettier-ignore
    }
  },
};

/** The temple of ISKCON on the highway, 1997 */
const iskconMiddle = middleOf(OUTLINES.iskcon);
const iskcon = {
  ...{ x: iskconMiddle[0], z: iskconMiddle[1], angle: 0, room: sizeOf(OUTLINES.iskcon).map((v) => v + 8) },
  boxes: [[0, 0, 66, 32, 14]],
  people: crowd([-30, 26, 30, 42], 30),
  make(b) {
    const cream = [0.6, 0.52, 0.4],
      pink = [0.5, 0.3, 0.22],
      line = around(OUTLINES.iskcon, iskconMiddle);
    b.walls(line, 0, 11, cream, { wall: ARCADE, bay: 4, storey: 5.5 }, [0.5, 0.44, 0.36]);
    for (const y of [5.2, 10.4]) rim(b, line, y, EAVE, pink);
    for (const [x, w, h] of [[-22, 9, 17], [0, 12, 25], [22, 9, 17]]) shikhara(b, [x, 11, -1], w, h, cream, { copies: 1, shade: pink }); // prettier-ignore
    for (const x of [-11, 11]) {
      dome(b, 4, 4, [x, 11, 6], cream);
      finial(b, [x, 14.8, 6], 1.6);
    }
  },
};

/** Science City: the round Earth, the hall of robots, the aquarium and the great screen */
const scienceCity = {
  ...{ x: 0, z: 0 },
  people: crowd([-7960, -6330, -7860, -6250], 40),
  boxes: [
    [-7970, -6362, 40, 40, 34],
    [-8094, -6398, 70, 60, 14],
    [-7543, -6285, 60, 100, 18],
  ],
  make(b) {
    b.moveTo(-7970, -6362);
    b.round([[29, 0], [29, 5], [30, 5.4], [30, 6.4], [0, 7]], [0, 0, 0], WHITE, { sides: 40, wall: PANELS, windows: 30 }); // prettier-ignore
    const [sea, land] = [[0.05, 0.17, 0.36], [0.1, 0.28, 0.1]]; // prettier-ignore
    for (let k = -7; k < 9; k++)
      for (let i = 0; i < 32; i++) {
        const at = (lon, lat) => [Math.cos((lon / 16) * Math.PI) * Math.cos((lat / 18) * Math.PI) * 19, 23 + Math.sin((lat / 18) * Math.PI) * 19, Math.sin((lon / 16) * Math.PI) * Math.cos((lat / 18) * Math.PI) * 19], // prettier-ignore
          isLand = Math.sin(i * 0.62 + 1.3) + Math.sin(k * 0.7 + i * 0.35) + 0.5 * Math.sin(i * 1.9 - k * 1.2) > 0.75 || k > 7;
        b.quad([at(i + 1, k), at(i, k), at(i, k + 1), at(i + 1, k + 1)], k > 7 ? WHITE : isLand ? land : sea);
      }
    b.moveTo(0, 0);
    // robots: a low hall with a white roof that folds
    b.walls(OUTLINES.robotics, 0, 12, GLASS, { wall: CURTAIN, bay: 2.4, storey: 4 }, WHITE);
    rim(b, OUTLINES.robotics, 11, [[0, 0], [3, 0.6], [3, 1.6], [0, 2.4]], WHITE); // prettier-ignore
    // the aquarium curls like a shell
    b.walls(OUTLINES.aquatic, 0, 13, [0.1, 0.3, 0.42], { wall: PANELS, bay: 2, storey: 6.5 }, WHITE);
    for (const y of [3.4, 7.4, 12]) rim(b, OUTLINES.aquatic, y, [[0, 0], [1.4, 0.2], [1.4, 0.9], [0, 1.1]], WHITE); // prettier-ignore
    b.walls(OUTLINES.astronomy, 0, 14, [0.1, 0.1, 0.16], { wall: CURTAIN, bay: 3, storey: 7 }, [0.36, 0.37, 0.4]);
    rim(b, OUTLINES.astronomy, 13, [[0, 0], [2, 0.4], [2, 1.4], [0, 1.8]], WHITE); // prettier-ignore
    const [ax, az] = middleOf(OUTLINES.astronomy);
    dome(b, 20, 15, [ax, 14, az], [0.52, 0.53, 0.54], { sides: 36 });
    b.moveTo(-7543.4, -6285, 0.535);
    b.box([36, 18, 116], [0, 0, 0], [0.46, 0.36, 0.26], { wall: NICHES, bay: 6, storey: 9 });
    b.box([38, 1.4, 118], [0, 18, 0], WHITE);
  },
};

/* Kankaria, the round lake that a sultan had dug in 1451, with a garden on its island */
const [LAKE_X, LAKE_Z] = [3055, 1798];
const kankaria = {
  ...{ x: LAKE_X, z: LAKE_Z, angle: 0 },
  people: [
    ...Array.from({ length: 130 }, (_, i) => {
      const turn = i * 2.399,
        away = 306 + ((i * 7) % 10);
      return [Math.cos(turn) * away, Math.sin(turn) * away, 0.3, i];
    }),
    ...crowd([-36, -40, 44, 40], 40),
  ],
  trees: [
    ...Array.from({ length: 92 }, (_, i) => {
      const turn = ((i + 0.5) / 92) * 6.2832;
      return [Math.cos(turn) * 330, Math.sin(turn) * 330, i % 5 ? 'round' : 'palm', 8 + (i % 4)];
    }),
    ...scatterTrees([-42, -48, 48, 44], 46, { high: [7, 12], kinds: ['round', 'palm', 'tall'], isFree: (x, z) => Math.hypot(x, z + 4) > 17 && Math.abs(x) > 5 }), // prettier-ignore
  ],
  boxes: [[0, -4, 18, 18, 9]],
  make(b) {
    const stone = [0.46, 0.38, 0.28];
    // steps down to the water on all 34 sides, and a wall with a rail above them
    const corners = Array.from({ length: 34 }, (_, i) => ((i + 0.5) / 34) * 6.2832);
    corners.forEach((from, i) => {
      const to = corners[(i + 1) % 34] + (i == 33 ? 6.2832 : 0);
      const at = (turn, r, y) => [Math.cos(turn) * r, y, Math.sin(turn) * r];
      for (let k = 0; k < 4; k++) {
        const [r, y] = [300 - k * 0.9, 1.1 - k * 0.24];
        b.quad([at(to, r, y), at(from, r, y), at(from, r - 0.9, y), at(to, r - 0.9, y)].toReversed(), stone.map((v) => v * (k % 2 ? 0.86 : 1))); // prettier-ignore
        b.quad([at(from, r - 0.9, y), at(to, r - 0.9, y), at(to, r - 0.9, y - 0.24), at(from, r - 0.9, y - 0.24)], stone.map((v) => v * 0.6)); // prettier-ignore
      }
      const [p, q] = [at(from, 301, 0), at(to, 301, 0)];
      part.balustrade(b, [p[0], p[2]], [q[0], q[2]], 0.2, [0.6, 0.57, 0.5], { every: 3 });
    });
    // the small train that goes around the lake
    const RAIL = 319;
    for (const r of [RAIL - 0.4, RAIL + 0.4])
      for (let i = 0; i < 120; i++) {
        const at = (k, away) => [Math.cos((k / 120) * 6.2832) * away, 0.36, Math.sin((k / 120) * 6.2832) * away];
        b.quad([at(i, r - 0.06), at(i + 1, r - 0.06), at(i + 1, r + 0.06), at(i, r + 0.06)].toReversed(), [0.25, 0.24, 0.23], { wall: PLAIN }); // prettier-ignore
      }
    for (let k = 0; k < 8; k++) {
      const turn = 1.2 - k * 0.0135;
      b.moveTo(LAKE_X + Math.cos(turn) * RAIL, LAKE_Z + Math.sin(turn) * RAIL, turn + Math.PI / 2);
      if (!k) {
        b.box([4, 1, 1.5], [0, 0.4, 0], [0.45, 0.05, 0.04]);
        b.box([1.4, 1.5, 1.5], [-1.2, 1.4, 0], [0.45, 0.05, 0.04], { wall: PANELS, bay: 0.7, storey: 1.5 });
        b.round([[0.5, 0], [0.5, 0.1], [0.26, 0.2], [0.34, 0.9]], [1.3, 1.4, 0], [0.05, 0.05, 0.05], { sides: 10 }); // prettier-ignore
        continue;
      }
      const paint = [[0.05, 0.2, 0.45], [0.55, 0.36, 0.04], [0.08, 0.32, 0.14]][k % 3]; // prettier-ignore
      b.box([3.9, 0.9, 1.5], [0, 0.4, 0], paint);
      for (const [px, pz] of plot(3.6, 1.4)) b.box([0.1, 1.2, 0.1], [px, 1.3, pz], WHITE);
      b.box([4.1, 0.16, 1.7], [0, 2.4, 0], paint);
    }
    b.moveTo(LAKE_X, LAKE_Z);
    // Nagina Wadi, the pavilion of the island, and the arches of the way to it
    b.round([[16, 0], [16, 0.8], [15, 0.8], [15, 1.4], [0, 1.4]], [0, 0, -4], stone, { sides: 8 }); // prettier-ignore
    for (let i = 0; i < 16; i++) part.column(b, [Math.cos((i / 16) * 6.2832) * 9, 1.4, -4 + Math.sin((i / 16) * 6.2832) * 9], 4.6, 0.3, WHITE, 8); // prettier-ignore
    b.round([[10.4, 0], [10.4, 0.6], [9.4, 1]], [0, 6, -4], PALE, { sides: 16 }); // prettier-ignore
    dome(b, 8.4, 5, [0, 7, -4], WHITE, { sides: 32 });
    finial(b, [0, 11.8, -4], 2);
    for (const side of [-1, 1]) {
      part.arcade(b, { long: 6, high: 5.4, deep: 3, bays: 1, at: [side * 6.4, 0.2, 250], colour: PALE, trim: SAND, isOpen: true }); // prettier-ignore
      chhatri(b, 1.8, 4.4, [side * 6.4, 5.8, 250], PALE);
      part.balustrade(b, [side * 13.6 + 2, 54], [side * 13.6 + 2, 252], 0.3, [0.56, 0.5, 0.42], { every: 3 });
    }
  },
};

/** Sarkhej Roza, from 1446: tomb, mosque and palace around a great tank, all on columns, without one arch */
const [SARKHEJ_X, SARKHEJ_Z] = [-6766, 3206];
const sarkhej = {
  ...{ x: SARKHEJ_X, z: SARKHEJ_Z, angle: 0, room: [190, 130] },
  boxes: [
    [-4, -4, 32, 32, 12],
    [-68, -6, 24, 74, 8],
    [58, 14, 24, 24, 9],
  ],
  people: crowd([-44, -34, 40, 40], 34),
  make(b) {
    level(b, plot(180, 118, -4, 8), 0.34, [0.44, 0.38, 0.3]);
    // the tomb of the saint: a square of 32 metres, screens of brass and stone, one great dome among small ones
    const tomb = (x, z, size, high, radius, count) => {
      b.box([size + 3, 1, size + 3], [x, 0, z], SAND);
      b.box([size, high, size], [x, 1, z], SAND, { wall: JALI, bay: size / 7, storey: high });
      b.box([size + 0.8, 0.8, size + 0.8], [x, 1 + high, z], PALE);
      part.eaves(b, plot(size + 0.8, size + 0.8, x, z), 1.4 + high, PALE, { out: 1.4 });
      part.merlons(b, plot(size, size, x, z), 1.8 + high, SAND, { high: 1, every: 1.1 });
      b.box([radius * 2.3, 2.4, radius * 2.3], [x, 1.8 + high, z], SAND, { wall: JALI, bay: 2, storey: 2.4 });
      lowDome(b, radius, [x, 4.2 + high, z]);
      for (let i = 0; i < count; i++)
        for (const k of [0, count - 1])
          for (const [u, v] of [[i, k], [k, i]]) lowDome(b, (size / count) * 0.36, [x + ((u + 0.5) / count - 0.5) * size, 1.8 + high, z + ((v + 0.5) / count - 0.5) * size]); // prettier-ignore
    };
    tomb(-4, -4, 32, 6.2, 7, 5);
    tomb(58, 14, 23, 5.6, 5, 4);
    // the mosque west of it: a yard with a hall of columns and rows of low domes
    b.box([24, 6.4, 0.9], [-68, 0, -42.6], SAND, { wall: STONE });
    b.box([0.9, 6.4, 74], [-79.6, 0, -6], SAND, { wall: STONE });
    for (const x of [-57, -62.5, -68, -73.5]) part.colonnade(b, [x, -41], [x, 29], { y: 0.4, high: 4.8, radius: 0.3, every: 3.9, colour: SAND, sides: 6 }); // prettier-ignore
    b.box([24.6, 1.2, 75], [-68, 5.8, -6], SAND, { wall: PANELS, bay: 1.4, storey: 1.2 });
    part.eaves(b, plot(24.6, 75, -68, -6), 6.6, PALE, { out: 1.2 });
    for (let i = 0; i < 9; i++) for (const x of [-73, -63]) lowDome(b, i == 4 ? 3.4 : 2.7, [x, 7, -38 + i * 8]);
    // the pavilion of sixteen columns in the yard
    for (const u of [-1.5, -0.5, 0.5, 1.5]) for (const v of [-1.5, -0.5, 0.5, 1.5]) part.column(b, [-3 + u * 2.6, 0.4, 24 + v * 2.6], 3.8, 0.24, SAND, 8); // prettier-ignore
    b.box([10, 0.6, 10], [-3, 4.2, 24], SAND);
    for (const [px, pz] of [...plot(5.4, 5.4, -3, 24), [-3, 24]]) lowDome(b, 1.5, [px, 4.8, pz]);
    // steps around the tank
    b.moveTo(0, 0);
    const line = [[-6926.4, 3243.8], [-6771.7, 3249.1], [-6772.2, 3285], [-6707.2, 3286.9], [-6704.3, 3511.1], [-6937.7, 3508.5]]; // prettier-ignore
    for (let k = 0; k < 6; k++) rim(b, line, 0.14 + k * 0.22, [[k * 0.9, 0], [k * 0.9, 0.22], [(k + 1) * 0.9, 0.22], [(k + 1) * 0.9, -0.4]], SAND.map((v) => v * (k % 2 ? 1 : 0.88))); // prettier-ignore
    // the palace over the water, two floors of columns with three balconies
    for (const [x, z, turn, long] of [
      [-6846, 3521, Math.PI, 92],
      [-6946, 3420, -Math.PI / 2, 70],
    ]) {
      // prettier-ignore
      b.moveTo(x, z, turn);
      b.box([long, 1.6, 14], [0, 0, 0], SAND, { wall: STONE });
      b.box(
        [long, 9.4, 0.8],
        [0, 1.6, -5],
        SAND.map((v) => v * 0.6),
        { wall: ARCHES, bay: 5, storey: 4.7 },
      );
      for (const y of [1.6, 6.4]) {
        part.colonnade(b, [-long / 2 + 1, 6], [long / 2 - 1, 6], {
          y,
          high: 4,
          radius: 0.28,
          every: 3.6,
          colour: SAND,
          sides: 6,
        });
        b.box([long, 0.6, 12.6], [0, y + 4.2, 0.4], PALE);
        for (const u of [-0.36, 0, 0.36]) {
          b.box([5, 0.5, 2.6], [u * long, y, 7.4], PALE);
          for (const v of [-2, 2]) b.box([0.4, 4.2, 0.4], [u * long + v, y, 8.4], SAND);
          b.tier([6.4, 3.8], [5, 2.4], 0.9, [u * long, y + 4.2, 7.4], SAND);
        }
      }
    }
  },
};

/** The stepwell of Dada Hari near the old city, 1499 */
const dadaHari = {
  ...{ x: 3547, z: -2104, angle: Math.PI / 2, room: [16, 80] },
  make(b) {
    b.walls(plot(9, 70), 0, 1.2, SAND, { wall: CARVED, bay: 3, storey: 1.2 }, [0.42, 0.33, 0.23]);
    for (const [z, d] of [
      [-26, 6],
      [-12, 7],
      [2, 7],
      [18, 11],
    ]) {
      // prettier-ignore
      level(b, plot(5.6, d, 0, z), 1.22, [0.1, 0.075, 0.05]);
      level(b, plot(3.8, d - 1.8, 0, z), 1.24, VOID);
      b.walls(plot(6.2, d + 0.6, 0, z), 1.2, 0.5, PALE, {}, false);
    }
    part.arcade(b, { long: 8, high: 4, deep: 6, bays: 3, at: [0, 0.2, 38], colour: SAND, trim: PALE, isOpen: true });
    lowDome(b, 2.4, [0, 4.6, 38]);
  },
};

/** SVP Hospital by the river, 18 floors and 78 metres after OpenStreetMap */
const hospital = {
  ...{ x: 32, z: 317, angle: 0 },
  boxes: [[0, 0, 130, 64, 78, 1.74]],
  make(b) {
    const line = OUTLINES.hospital;
    b.moveTo(0, 0);
    b.walls(line, 0, 8.6, CONCRETE, { wall: NICHES, bay: 5, storey: 8.6 }, false);
    b.walls(line, 8.6, 69.4, WHITE, { wall: HOMES, bay: 4, storey: 4.1 }, CONCRETE);
    for (let y = 8.2; y < 78; y += 17.4) rim(b, line, y, [[0, 0], [0.8, 0.1], [0.8, 1], [0, 1.2]], WHITE); // prettier-ignore
    rim(b, line, 77.6, [[0, 0], [0.5, 0], [0.5, 1.8], [0, 1.8]], WHITE); // prettier-ignore
    b.moveTo(32, 317, 1.74);
    b.box([26, 5, 16], [-30, 78, 0], CONCRETE, { wall: SLATS });
    b.box([26, 5, 16], [26, 78, 0], CONCRETE, { wall: SLATS });
  },
};

export const NEW_CITY = [hospital, motera, ashram, iim, sanskar, gufa, iskcon, scienceCity, kankaria, sarkhej, ADALAJ, dadaHari];
