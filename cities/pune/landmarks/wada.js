import { isWithin, level, rim } from '../../../src/engine/city/airport-parts.js';
import { crowd, rowOfTrees, scatterTrees } from '../../../src/engine/city/gardens.js';
import { CLAY, PLAIN, STONE, WATER } from '../../../src/engine/city/landmark-builder.js';
import * as part from '../../../src/engine/city/monument-parts.js';
import { plot, roofAround } from '../../../src/engine/city/palace-parts.js';
import { limb, loft } from '../../../src/engine/city/statue-parts.js';
import OUTLINES from './outlines.json';

/*
 * Shaniwar Wada, the palace of the Peshwas: foundation 1730, opened 1732, burnt down in 1828. What stands are the ramparts with nine
 * bastions, the gates, and the plinths of the palace between lawns and fountains. Outlines, ponds and lawns are those of OpenStreetMap, the
 * wall is 12 metres high there, and the gate is drawn after photos on Wikimedia Commons. Heights of its parts are approximate
 */
const BASALT = [0.15, 0.122, 0.1],
  DARK = [0.105, 0.088, 0.075],
  LIGHT = [0.26, 0.215, 0.17],
  WOOD = [0.2, 0.072, 0.034],
  PLASTER = [0.62, 0.58, 0.5],
  DOOR = [0.045, 0.042, 0.045],
  BRONZE = [0.09, 0.066, 0.036],
  GAP = [0.02, 0.017, 0.015];
const { wada: WALL, yard: YARD } = OUTLINES;
const TOP = 10,
  HIGH = 12,
  GATE = { x: 85.2, z: 145.6 }, // the Delhi Gate in the north wall, between two of the bastions
  isGate = ([ax, az], [bx, bz]) => [ax, bx].every((x) => x > 80 && x < 90.3) && [az, bz].every((z) => z < 141);

const gate = (b) => {
  const front = 6; // from the middle of the gate house to its face
  b.moveTo(GATE.x, GATE.z, Math.PI);
  part.portal(b, { wide: 9.8, high: 9.4, thick: 3, deep: 1.6, open: 6.4, spring: 4.6, rise: 3.1, at: [0, 0.8, front - 1.5], colour: LIGHT, door: false, inside: LIGHT }); // prettier-ignore
  // the inner arch with its doors, and the spikes against elephants on their upper half
  part.portal(b, { wide: 6.5, high: 7.9, thick: 1, deep: 0.5, open: 4.7, spring: 4, rise: 2.4, at: [0, 0.8, front - 0.96], colour: LIGHT, door: false, inside: DOOR, back: PLAIN }); // prettier-ignore
  b.box(
    [0.16, 6.2, 0.16],
    [0, 0.8, front - 0.86],
    LIGHT.map((c) => c * 0.5),
  );
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 6; k++)
        b.round([[0.07, 0], [0.012, 0.01]].map(([r, h]) => [r, h]), [side * (0.3 + i * 0.34), 3.1 + k * 0.42, front - 0.9], [0.12, 0.11, 0.11], { sides: 4 }); // prettier-ignore
  b.box([0.9, 1.9, 0.08], [-1.5, 0.8, front - 0.94], GAP);
  for (const x of [-4.2, -2.6, -0.9, 0.9, 2.6, 4.2]) b.box([0.16, 0.95, 0.1], [x, 8.6, front], GAP);
  for (const side of [-1, 1]) loft(b, [[-0.42, 0.02], [0, 0.42], [0.42, 0.02]].map(([y, r]) => [7.4 + y, side * 3.9, front, r, 0.16]), LIGHT, { sides: 10 }); // prettier-ignore
  part.flight(b, 9.4, 0.8, [0, 0, front], LIGHT, { going: 0.45, rise: 0.2 });
  // the balcony on its brackets, and the hall of the musicians behind it, of wood
  for (let i = 0; i < 11; i++) {
    const x = -4.4 + i * 0.88;
    b.quad([[x - 0.16, 9.2, front], [x + 0.16, 9.2, front], [x + 0.16, 10.2, front + 1.1], [x - 0.16, 10.2, front + 1.1]], DARK); // prettier-ignore
    for (const side of [-0.16, 0.16]) b.quad([[x + side, 9.2, front], [x + side, 10.2, front + 1.1], [x + side, 10.2, front], [x + side, 9.2, front]], DARK); // prettier-ignore
  }
  b.box([10.2, 0.4, 1.4], [0, 10.2, front + 0.5], LIGHT);
  b.box([28, 0.6, 11.8], [0, TOP - 0.05, 0], DARK);
  b.box([27.6, 3.5, 10.4], [0, 10.6, -0.6], PLASTER, { wall: PLAIN });
  for (const look of [0, Math.PI]) {
    b.moveTo(GATE.x, GATE.z, Math.PI + look);
    const face = look ? 5.8 : 4.6;
    // wooden posts with a dark opening between them
    for (const side of [-1, 1])
      for (const x of [6.4, 9.2, 12]) {
        b.box([1.5, 2.3, 0.1], [side * x, 10.9, face + 0.02], GAP);
        b.box([0.3, 3.5, 0.24], [side * (x + 1.35), 10.6, face + 0.02], WOOD);
      }
    b.box([27.8, 0.5, 0.3], [0, 13.6, face + 0.03], WOOD);
    part.arcade(b, { long: 9.8, high: 3.5, deep: 2, bays: 5, at: [0, 10.6, face + (look ? -0.4 : 1.2)], colour: WOOD, kind: 'cusped', columns: 0.15, spring: 0.52, rise: 0.3, roof: 0.2 }); // prettier-ignore
    part.balustrade(b, [-4.8, face + (look ? 0.62 : 2.24)], [4.8, face + (look ? 0.62 : 2.24)], 10.6, WOOD, { high: 0.8, every: 0.5 }); // prettier-ignore
  }
  b.moveTo(GATE.x, GATE.z, Math.PI);
  b.tier([30.4, 14.6], [21, 1.6], 2.6, [0, 14.1, 0.4], [0.24, 0.15, 0.11], { wall: CLAY });
};

/** Hazari Karanje, the fountain like a lotus with sixteen petals */
const lotus = (b) => {
  const [x, z] = [0, 1].map((k) => OUTLINES.fountain.reduce((sum, p) => sum + p[k], 0) / OUTLINES.fountain.length);
  part.ribbed(b, [[3.7, 0], [3.9, 0.45], [3.5, 0.45], [3.3, 0.15]], [x, 0.12, z], [LIGHT], { ribs: 16, depth: 0.14 }); // prettier-ignore
  b.round([[3.4, 0.3], [0, 0.3]], [x, 0.12, z], [0.03, 0.08, 0.08], { sides: 16, wall: WATER }); // prettier-ignore
  b.round([[0.5, 0], [0.3, 0.7], [0.6, 0.95], [0, 1]], [x, 0.12, z], LIGHT, { sides: 12 }); // prettier-ignore
};

/** Bajirao I on his horse, in front of the gate */
const rider = (b, x, z) => {
  b.moveTo(x, z, Math.PI);
  b.tier([4.6, 6.4], [4.2, 6], 0.5, [0, 0, 0], LIGHT);
  b.tier([2.7, 4.6], [2.4, 4.3], 3, [0, 0.5, 0], DARK);
  b.box([2.8, 0.25, 4.7], [0, 3.5, 0], LIGHT);
  const by = 1.45,
    at = (places) => places.map(([px, h, pz, r]) => [px * by, 3.75 + h * by, pz * by, r * by]),
    shape = (rows, colour) => loft(b, rows.map(([h, px, pz, w, d]) => [3.75 + h * by, px * by, pz * by, w * by, d * by]), colour, { sides: 12 }); // prettier-ignore
  limb(b, at([[0, 1.3, -0.75, 0.3], [0, 1.25, 0, 0.33], [0, 1.35, 0.6, 0.31], [0, 1.85, 0.98, 0.17], [0, 2.1, 1.15, 0.15], [0, 1.85, 1.5, 0.09]]), BRONZE); // prettier-ignore
  for (const side of [-1, 1]) {
    limb(
      b,
      at([
        [side * 0.17, 1.15, -0.8, 0.17],
        [side * 0.18, 0.62, -0.92, 0.09],
        [side * 0.18, 0.06, -0.85, 0.07],
      ]),
      BRONZE,
    );
    limb(b, at(side > 0 ? [[0.16, 1.15, 0.65, 0.14], [0.17, 0.85, 1.05, 0.08], [0.17, 0.5, 0.9, 0.06]] : [[-0.16, 1.15, 0.65, 0.14], [-0.17, 0.6, 0.7, 0.08], [-0.17, 0.06, 0.68, 0.07]]), BRONZE); // prettier-ignore
    limb(
      b,
      at([
        [side * 0.16, 1.62, 0.02, 0.13],
        [side * 0.38, 1.2, 0.22, 0.09],
        [side * 0.36, 0.78, 0.1, 0.07],
      ]),
      BRONZE,
    );
    limb(
      b,
      at([
        [side * 0.24, 2.22, 0.02, 0.09],
        [side * 0.36, 1.95, 0.2, 0.07],
        [side * 0.12, 1.85, 0.42, 0.05],
      ]),
      BRONZE,
    );
  }
  limb(
    b,
    at([
      [0, 1.45, -1.02, 0.1],
      [0, 0.95, -1.25, 0.07],
      [0, 0.45, -1.22, 0.03],
    ]),
    BRONZE,
  );
  shape([[1.55, 0, 0, 0.2, 0.17], [1.9, 0, 0, 0.18, 0.14], [2.25, 0, 0.02, 0.23, 0.14], [2.34, 0, 0.02, 0.09, 0.09], [2.42, 0, 0.03, 0.08, 0.09], [2.55, 0, 0.03, 0.1, 0.12], [2.62, 0, 0.02, 0.17, 0.18], [2.72, 0, 0.02, 0.15, 0.16], [2.78, 0, 0.02, 0.02, 0.02]], BRONZE); // prettier-ignore
};

const HOME = { x: 88.4, z: 222.6 },
  // on the ground, and not in a pond or inside of a plinth
  isFree = (x, z) =>
    ![...OUTLINES.plinths, ...OUTLINES.ponds, OUTLINES.fountain].some((outline) => isWithin(outline, HOME.x + x, HOME.z + z));

export const WADA = {
  ...{ ...HOME, room: [172, 182], isClear: true },
  boxes: [
    [-6, -80, 128, 7, 11],
    [0, 79, 134, 6, 11],
    [-69, 0, 6, 150, 11],
    [70, 0, 5, 150, 11],
    [-3, -77, 28, 12, 15],
  ],
  trees: [
    ...rowOfTrees([-60, -52], [-60, 60], 13, { high: 9 }),
    ...rowOfTrees([62, -20], [62, 70], 14, { high: 10 }),
    ...scatterTrees([-20, 50, 40, 74], 12, { high: [6, 10], seed: 5 }),
    ...scatterTrees([-58, -72, -28, -46], 5, { high: [6, 9], seed: 8 }),
  ],
  people: [
    ...crowd([-26, -118, 22, -88], 46, { isFree }),
    ...crowd([-12, -64, 12, 60], 34, { seed: 4, isFree }),
    ...crowd([-60, -60, 60, 70], 24, { seed: 6, isFree }),
  ],
  make(b) {
    b.moveTo(0, 0);
    // the ramparts: stone up to the ledge, and a breastwork above it
    const around = { wall: STONE, isOpen: isGate };
    rim(b, WALL, 0, [[0.5, 0], [0, TOP - 0.7]], BASALT, around); // prettier-ignore
    rim(b, WALL, TOP - 0.7, [[0, 0], [0.32, 0.12], [0.32, 0.42], [0.04, 0.6]], LIGHT, around); // prettier-ignore
    rim(b, WALL, TOP - 0.1, [[0.04, 0], [0.04, HIGH - TOP], [-0.9, HIGH - TOP], [-0.9, 0]], BASALT, around); // prettier-ignore
    b.walls(YARD, 0, TOP, LIGHT, { wall: STONE }, false);
    roofAround(b, WALL, [YARD], TOP, [0.19, 0.16, 0.125]);
    // slits on the two bastions beside the gate, and the windows above them
    for (const [x, z] of [
      [75.4, 140],
      [94.7, 139.4],
    ])
      // prettier-ignore
      for (let i = 0; i < 7; i++) {
        const turn = -Math.PI + (i + 0.5) * (Math.PI / 7),
          [cosine, sine] = [Math.cos(turn), Math.sin(turn)];
        b.moveTo(x + cosine * 5.35, z + sine * 5.35, turn - Math.PI / 2);
        b.box([0.18, 1.3, 0.2], [0, 6, 0], GAP);
        if (i % 2) b.box([0.8, 0.9, 0.5], [0, 10.7, -0.2], GAP);
      }
    b.moveTo(0, 0);
    for (const outline of OUTLINES.plinths) {
      b.walls(outline, 0, 0.9, LIGHT, { wall: STONE }, [0.3, 0.25, 0.19]);
      rim(b, outline, 0.6, [[0, 0], [0.2, 0.05], [0.2, 0.32], [-0.5, 0.32]], LIGHT); // prettier-ignore
    }
    for (const outline of OUTLINES.ponds) part.pond(b, outline, 0.3, LIGHT, { wall: WATER });
    lotus(b);
    rider(b, 85.2, 86.4);
    gate(b);
    b.moveTo(GATE.x, 154.6);
    level(b, plot(24, 0.1), 0.1, LIGHT);
  },
};
/** The open place in front of the gate */
export const FORECOURT = {
  ...{ x: 85, z: 112, room: [70, 56], isClear: true, make() {} },
  trees: [...rowOfTrees([-30, -20], [-30, 14], 11, { high: 8 }), ...rowOfTrees([30, -20], [30, 14], 11, { high: 8 })],
};
