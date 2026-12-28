import { landmarkSet } from '../../../src/engine/city/landmark-parts.js';
import { highTowers } from '../../../src/engine/city/towers.js';
import TOWERS from '../towers.json';
import { PATALESHWAR } from './cave.js';
import { SINHAGAD } from './fort.js';
import { PALACE } from './palace.js';
import { FORECOURT, WADA } from './wada.js';

export const { buildings, clearings, boxes, trees, people, rooms } = landmarkSet([
  WADA,
  FORECOURT,
  PALACE,
  PATALESHWAR,
  SINHAGAD,
  ...highTowers(TOWERS),
]);
