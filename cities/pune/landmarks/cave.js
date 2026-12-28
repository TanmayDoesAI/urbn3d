import { level, rim } from '../../../src/engine/city/airport-parts.js';
import { crowd, scatterTrees } from '../../../src/engine/city/gardens.js';
import { GRASS, PLAIN } from '../../../src/engine/city/landmark-builder.js';
import { plot } from '../../../src/engine/city/palace-parts.js';

/*
 * Pataleshwar, 8th century: a yard cut down into the basalt, with a round pavilion for Nandi in it and a hall of pillars in its west wall.
 * The yard is about 95 feet long and 90 feet wide. The ground of the city is flat here, so the rock stands above it, not below.
 * Eight pillars and two half ones are in the front of the hall. The pavilion is drawn after a photo on Wikimedia Commons; sizes that are not
 * given here are approximate
 */
const ROCK = [0.16, 0.13, 0.1],
  FACE = [0.21, 0.17, 0.13],
  PALE = [0.27, 0.22, 0.165],
  SHADE = [0.05, 0.04, 0.032],
  FLOWERS = [0.6, 0.24, 0.04];
const [LONG, DEEP] = [29, 27.4], // the yard: from the north to the south, from the west to the east
  HIGH = 5, // of the rock, approximate
  OPEN = 3.4,
  CAVE = 12;

const pillar = (b, [x, z], y, high, wide, colour = FACE) => b.box([wide, high, wide], [x, y, z], colour);
/** A rock with a rounded edge */
const rock = (b, wide, deep, x, z, high = HIGH) => {
  const outline = plot(wide, deep, x, z);
  b.walls(outline, 0, high, ROCK, {}, false);
  rim(b, outline, high, [[0, 0], [-0.4, 0.3], [-1.2, 0.45]], ROCK); // prettier-ignore
  level(b, plot(wide - 2.4, deep - 2.4, x, z), high + 0.45, [0.075, 0.105, 0.035], { wall: GRASS });
};
const nandi = (b, y) => {
  b.box([1.1, 0.35, 2], [0, y, 0], ROCK);
  b.round([[0.4, 0], [0.48, 0.3], [0.34, 0.75], [0, 0.85]], [0, y + 0.35, 0.3], ROCK, { sides: 10 }); // prettier-ignore
  b.round([[0.3, 0], [0.3, 0.3], [0, 0.55]], [0, y + 0.35, 0.75], ROCK, { sides: 8 }); // prettier-ignore
  b.round([[0.2, 0], [0.25, 0.2], [0, 0.42]], [0, y + 1.05, -0.55], ROCK, { sides: 8 }); // prettier-ignore
  b.round([[0.3, 0], [0.32, 0.08], [0.2, 0.14]], [0, y + 0.95, -0.4], FLOWERS, { sides: 8 }); // prettier-ignore
};
/** The pavilion of Nandi: thick square pillars, twelve around four, under a round slab */
const pavilion = (b) => {
  const [y, high, RADIUS] = [0.35, 2.7, 6.3];
  b.round([[6.4, 0], [6.4, y], [0, y]], [0, 0, 0], FACE, { sides: 36 }); // prettier-ignore
  for (let i = 0; i < 12; i++) {
    const turn = ((i + 0.5) / 12) * 2 * Math.PI;
    pillar(b, [Math.cos(turn) * 5.1, Math.sin(turn) * 5.1], y, high, 1);
  }
  for (const [x, z] of plot(4, 4)) pillar(b, [x, z], y, high, 0.9);
  b.round([[0, 0], [RADIUS - 0.2, 0]].reverse(), [0, y + high, 0], SHADE, { sides: 36 }); // prettier-ignore
  b.round([[RADIUS - 0.2, 0], [RADIUS, 0.12], [RADIUS, 0.6], [RADIUS - 0.35, 0.78], [0, 1.05]], [0, y + high, 0], ROCK, { sides: 36 }); // prettier-ignore
  nandi(b, y);
};
const cave = (b) => {
  const west = -DEEP / 2,
    wide = 26,
    bays = 9;
  level(b, plot(LONG, DEEP), 0.08, PALE);
  // the rock around the yard, open to the east
  for (const side of [-1, 1]) {
    rock(b, 5, DEEP + CAVE + 4, side * (LONG / 2 + 2.5), -CAVE / 2);
    rock(b, LONG / 2 - 2, 4, side * (LONG / 4 + 1), DEEP / 2 + 2);
    b.box([1.5, OPEN, CAVE], [side * (wide / 2 + 0.75), 0, west - CAVE / 2], FACE);
  }
  // the hall: rock above it, its floor, its back wall with three shrines, and the pillars
  rock(b, LONG, 4, 0, west - CAVE - 2);
  const roof = plot(LONG, CAVE, 0, west - CAVE / 2);
  b.walls(roof, OPEN, HIGH - OPEN, ROCK, {}, false);
  level(b, roof, OPEN, SHADE, { isCeiling: true });
  level(b, roof, HIGH + 0.4, [0.075, 0.105, 0.035], { wall: GRASS });
  rim(b, roof, HIGH, [[0, 0], [0, 0.4]], ROCK); // prettier-ignore
  b.box([wide, 0.4, CAVE], [0, 0, west - CAVE / 2], FACE);
  b.box([wide, OPEN, 0.3], [0, 0.4, west - CAVE + 0.2], SHADE);
  for (let i = 0; i <= bays; i++) pillar(b, [(i / bays - 0.5) * (wide - 0.8), west - 0.6], 0.4, OPEN - 0.4, 0.85);
  for (const back of [4, 7.4]) for (let i = 1; i < bays; i++) pillar(b, [(i / bays - 0.5) * (wide - 0.8), west - back], 0.4, OPEN - 0.4, 0.8, ROCK); // prettier-ignore
  for (const x of [-5, 0, 5]) {
    b.box([2.6, 2.6, 0.2], [x, 0.4, west - CAVE + 0.45], ROCK);
    b.box([1.5, 2.1, 0.2], [x, 0.4, west - CAVE + 0.52], [0.3, 0.17, 0.05]);
  }
  pavilion(b);
};

export const PATALESHWAR = {
  ...{ x: -493.3, z: -616, angle: -Math.PI / 2, room: [42, 50], isClear: true }, // +z is east
  boxes: [
    [0, -DEEP / 2 - 8, 39, 16, 5],
    [LONG / 2 + 2.5, 0, 5, 30, 5],
    [-LONG / 2 - 2.5, 0, 5, 30, 5],
    [0, 0, 11, 11, 4],
  ],
  trees: [
    ...scatterTrees([-26, -36, 26, 24], 40, { kinds: ['umbrella', 'round'], high: [10, 16], seed: 5, isFree: (x, z) => Math.abs(x) > 21 || z < -32 || z > 19 }), // prettier-ignore
  ],
  people: [...crowd([-11, 8, 11, 13], 9, { seed: 3 }), ...crowd([-12, -12, 12, -7], 7, { seed: 5 })],
  make: (b) => {
    b.wear(PLAIN);
    cave(b);
  },
};
