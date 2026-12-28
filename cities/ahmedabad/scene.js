import { makePlaces } from '../../src/engine/city/rooms.js';
import { AIRPORT, AIRPORT_BOXES, AIRPORT_ROOFS } from './airport/index.js';
import { AREAS, PARKED } from './areas.js';
import { boxes, buildings, clearings, people, pits, rooms, trees } from './landmarks/index.js';
import { BRIDGES } from './landmarks/river.js';
import { VEHICLES } from './vehicles.js';

/** What only the 3D view needs. It is loaded after the planner: see cities/README.md */
export default {
  vehicles: VEHICLES,
  airport: AIRPORT,
  bridges: BRIDGES,
  surfaces: AREAS,
  parked: PARKED,
  landmarks: { buildings, pits, trees, people },
  places: makePlaces({ rooms, clearings, boxes: [...boxes, ...AIRPORT_BOXES], roofs: AIRPORT_ROOFS }),
};
