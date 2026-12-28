import OUTLINES from './landmarks/outlines.json';

/* What is on the ground around the landmarks. Metres, z is south */
export const AREAS = [
  // Shaniwar Wada: walks of stone between the lawns that OpenStreetMap has
  { kind: 'paving', points: OUTLINES.yard },
  ...OUTLINES.lawns.map((points) => ({ kind: 'lawn', points, hasKerb: true })),
  { kind: 'paving', points: [[52, 92], [118, 90], [118, 137], [52, 139]] }, // prettier-ignore
];
export const PARKED = [];
