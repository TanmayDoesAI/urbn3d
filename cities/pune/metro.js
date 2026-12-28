/* What the trip planner and the drawing of the lines need to know about the metro of Pune, besides public/data/pune/net.json */
export const METRO = {
  lineNames: { PURPLE: 'Purple', AQUA: 'Aqua', PINK: 'Pink' },
  lineLetters: { PURPLE: 'P', AQUA: 'A', PINK: 'Pi' },
  trackLetters: {},
  fronts: { PURPLE: ['round', 0], AQUA: ['round', 0], PINK: ['round', 0] },
  high: {},
  quickPicks: ['SWAR', 'PRS', 'HP1'],
  wellKnown: ['DIST', 'SWAR', 'PRS', 'DECC', 'PCMC', 'HP1', 'KASB', 'VANA'],
  popular: ['DIST', 'SWAR', 'PRS', 'DECC', 'PCMC', 'HP1'],
  sample: { from: 'Pune Junction', to: 'Shaniwar Wada', text: 'Pune Junction to Shaniwar Wada, door to door' },
  middle: { x: -3800, z: -3800 },
  named: ['SWAR', 'DIST', 'PCMC', 'VANA', 'RAMW', 'MAAN', 'HP1', 'PRS', 'SPPU'],
  namedWhenLarge: ['SWAR', 'KASB', 'DIST', 'SHIV', 'DAPO', 'NASH', 'PCMC', 'VANA', 'GARW', 'DECC', 'PRS', 'YERW', 'RAMW', 'SPPU', 'BALE', 'WAKA', 'HP1', 'MAAN'], // prettier-ignore
  cardDiscount: { busy: 0, quiet: 0 },
  openNote: '{n} stations are open.',
};
