import { hillAt } from '../../../src/engine/city/hill-height.js';
import { PLAIN, STONE } from '../../../src/engine/city/landmark-builder.js';
import * as part from '../../../src/engine/city/monument-parts.js';
import { rampart } from '../../../src/engine/city/palace-parts.js';

/*
 * Sinhagad, the fort on the hill south-west of the city. Its two gates stand where OpenStreetMap has them. Steep rock guards most of the
 * edge, so walls stand only beside the gates: they follow the slope there, and how far they go is approximate, like the shape of the gates
 */
const BASALT = [0.17, 0.14, 0.11],
  LIGHT = [0.25, 0.205, 0.155];
const PUNE_GATE = { x: -10061, z: 17249, angle: 2.83 },
  KALYAN_GATE = { x: -10631, z: 17581, angle: -1.03 };
// prettier-ignore
const WALLS = [
  [[-10067, 17247], [-10087, 17239], [-10115, 17234], [-10143, 17233], [-10170, 17227], [-10197, 17218]],
  [[-10055, 17251], [-10034, 17257], [-10009, 17270], [-9985, 17285], [-9965, 17304]],
  [[-10627, 17575], [-10616, 17557], [-10600, 17534], [-10581, 17514], [-10560, 17495]],
  [[-10635, 17587], [-10644, 17606], [-10651, 17633], [-10659, 17660], [-10678, 17681]],
];
/** An arch of stone between two round towers */
const gate = (b, { x, z, angle }) => {
  b.moveTo(x, z, angle, hillAt(x, z));
  part.portal(b, { wide: 7, high: 7.5, thick: 4, deep: 2, open: 3.2, spring: 2.8, rise: 1.9, at: [0, 0, 0], colour: LIGHT, trim: BASALT, wall: STONE, back: PLAIN, isOpen: true }); // prettier-ignore
  part.merlons(b, [[-3.5, -2], [3.5, -2], [3.5, 2], [-3.5, 2]], 7.5, LIGHT, { high: 0.9, every: 1.1 }); // prettier-ignore
  b.box([12, 8, 7], [0, -8, 0], BASALT, { wall: STONE });
  for (const side of [-1, 1])
    b.round([[4, -10], [3.4, 0], [3.1, 7.4], [3.4, 7.6], [3.4, 8.6], [3, 8.6], [3, 7.7], [0, 7.7]], [side * 6, 0, 0], BASALT, { sides: 16, wall: STONE }); // prettier-ignore
};
export const SINHAGAD = {
  ...{ x: 0, z: 0 },
  make(b) {
    b.moveTo(0, 0);
    for (const line of WALLS) rampart(b, line, 5, 2.4, BASALT, { towers: 58, tower: 4, trim: LIGHT });
    for (const each of [PUNE_GATE, KALYAN_GATE]) gate(b, each);
  },
};
