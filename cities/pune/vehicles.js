import { makeCar } from '../../src/engine/vehicles/cars.js';
import { everyday, makeCityBus } from '../../src/engine/vehicles/liveries.js';
import { makeRickshaw } from '../../src/engine/vehicles/rickshaws.js';

// The buses of PMPML by what Wikipedia says of them: white electric ones of 12 and 9 metres, green ones on gas, and older blue ones on gas
const BOARDS = ['स्वारगेट SWARGATE', 'कात्रज KATRAJ', 'निगडी NIGDI', 'हडपसर HADAPSAR', 'पुणे स्टेशन PUNE STATION', 'हिंजवडी HINJAWADI'],
  pmpml = { boards: BOARDS, name: 'पीएमपीएमएल PMPML' },
  electric = {
    ...pmpml,
    roof: [0.62, 0.63, 0.62],
    bands: [
      [2.66, 3.15, '#dfe3e2'],
      [0.98, 1.05, '#3f8f5b'],
    ],
    dust: 0.24,
  },
  long = makeCityBus({
    ...electric,
    number: 'MH 12 RN 6048',
    length: 12,
    hump: [[-3.4, 1.6, 0.34, '#d6dad9']],
    words: [
      ['पुणे महानगर परिवहन', 1.2, 0.7, 0.24, '#2c5a78', 2.6],
      ['ELECTRIC  AC', -2.05, 0.7, 0.2, '#2f7a4a', 1.7],
    ],
  }),
  short = makeCityBus({
    ...electric,
    number: 'MH 12 RN 3115',
    length: 9,
    height: 3.05,
    bands: [
      [2.6, 3.05, '#dfe3e2'],
      [0.98, 1.05, '#3f8f5b'],
    ],
    words: [['ELECTRIC  AC', 0.7, 0.7, 0.22, '#2f7a4a', 1.9]],
  }),
  gas = (number, words) =>
    makeCityBus({
      ...pmpml,
      kind: 'plain',
      number,
      length: 11.6,
      roof: [0.5, 0.52, 0.5],
      bands: [
        [2.5, 3.05, '#e6e4d8'],
        [1.02, 1.09, '#e6e4d8'],
      ],
      words: [
        ['पुणे महानगर परिवहन', 0.6, 0.74, 0.26, words, 2.8],
        ['CNG', -3.4, 0.74, 0.24, words, 0.9],
      ],
      dust: 0.44,
    });

const TAXI = { plate: 'MH 12 QG 7204', plateColour: '#f2b807' };
// black below and yellow above, as the autos of Maharashtra are
const auto = (words, plate) => () =>
  makeRickshaw({ colours: { body: '#161615', hood: '#c79a26', band: '#c79a26', mask: '#c79a26' }, words, plate });

/** What drives in Pune, a city of two-wheelers. role and share: see src/engine/city/traffic.js. mix: how often each role is seen */
export const VEHICLES = {
  mix: { two: 53, car: 28, rickshaw: 11, bus: 4, van: 4 },
  types: [
    { role: 'bus', share: 26, make: long, paints: ['#eef0ee'] },
    { role: 'bus', share: 14, make: short, paints: ['#eef0ee'] },
    { role: 'bus', share: 42, make: gas('MH 12 HB 1427', '#f4f1e2'), paints: ['#3b7d47'] },
    { role: 'bus', share: 18, make: gas('MH 12 EQ 8036', '#f4f1e2'), paints: ['#2c5f98'] },
    { role: 'rickshaw', share: 55, make: auto('गणपती बाप्पा मोरया', 'MH 12 QE 4471'), paints: ['#ffffff'] },
    { role: 'rickshaw', share: 45, make: auto('जय शिवराय', 'MH 14 JS 2096'), paints: ['#ffffff'] },
    { role: 'taxi', share: 100, make: () => makeCar('sedan', TAXI), paints: ['#f2f2ee'] },
    ...everyday({ plates: ['MH 12 TK 5518', 'MH 14 KJ 3042', 'MH 12 VF 9167'], van: 'जय महाराष्ट्र' }),
  ],
};
