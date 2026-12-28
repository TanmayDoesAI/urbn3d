import { landmarkSet } from '../../../src/engine/city/landmark-parts.js';
import { highTowers } from '../../../src/engine/city/towers.js';
import TOWERS from '../towers.json';
import { CAPITAL } from './gandhinagar.js';
import { NEW_CITY } from './new-city.js';
import { OLD_CITY } from './old-city.js';
import OUTLINES from './outlines.json';
import { RIVER } from './river.js';

// GIFT One and Two have models of their own. Outside GIFT City nothing may be higher than about 100 metres
const others = TOWERS.filter(([name]) => !name.startsWith('GIFT')).map(([name, high, x, z, line]) => [
  ...[name, x < 9000 ? Math.min(high, 90) : high, x, z, line],
]);

/** Where the houses of the map make room for a landmark that is as large as its outline */
const roomFor = (line) => {
  const edges = line.map(([ax, az], i) => {
      const [bx, bz] = line[(i + 1) % line.length];
      return [Math.hypot(bx - ax, bz - az), Math.atan2(bz - az, bx - ax)];
    }),
    angle = edges.toSorted((p, q) => q[0] - p[0])[0][1],
    [cosine, sine] = [Math.cos(angle), Math.sin(angle)],
    along = line.map(([x, z]) => x * cosine + z * sine),
    across = line.map(([x, z]) => z * cosine - x * sine),
    [west, east, north, south] = [Math.min(...along), Math.max(...along), Math.min(...across), Math.max(...across)],
    [u, v] = [(west + east) / 2, (north + south) / 2];
  return { x: u * cosine - v * sine, z: u * sine + v * cosine, width: east - west + 4, depth: south - north + 4, angle };
};
const { iim, sankul, secretariat, robotics, aquatic, astronomy, mahatma, hospital } = OUTLINES;
const OUTLINED = [...iim.dorms, iim.faculty, iim.classes, iim.library, iim.office, ...sankul, ...secretariat, robotics, aquatic, astronomy, mahatma, hospital]; // prettier-ignore

const set = landmarkSet([...RIVER, ...OLD_CITY, ...NEW_CITY, ...CAPITAL, ...highTowers(others, {}, 0.7)]);
export const { buildings, boxes, trees, people, pits } = set;
export const rooms = [
  ...set.rooms,
  ...OUTLINED.map(roomFor),
  { x: 1078, z: -164, width: 56, depth: 92, angle: 0 }, // the square before Bhadra Fort
  { x: -7970, z: -6362, width: 66, depth: 66, angle: 0 },
  { x: -7543.4, z: -6285, width: 44, depth: 124, angle: 0.535 },
  { x: -6846, z: 3521, width: 100, depth: 24, angle: 0 },
  { x: -6946, z: 3420, width: 24, depth: 80, angle: 0 },
  { x: 5905, z: -23385, width: 150, depth: 170, angle: -0.523 },
];
export const clearings = [...set.clearings, [6440, -23040, 80], [6540, -23040, 80], [6400, -23210, 60], [6330, -23110, 50]];
