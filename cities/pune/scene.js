import { makePlaces } from '../../src/engine/city/rooms.js';
import { AREAS, PARKED } from './areas.js';
import { boxes, buildings, clearings, people, rooms, trees } from './landmarks/index.js';
import { VEHICLES } from './vehicles.js';

/** What only the 3D view needs. It is loaded after the planner: see cities/README.md */
export default {
  vehicles: VEHICLES,
  surfaces: AREAS,
  parked: PARKED,
  landmarks: { buildings, trees, people },
  places: makePlaces({ rooms, clearings, boxes }),
};
