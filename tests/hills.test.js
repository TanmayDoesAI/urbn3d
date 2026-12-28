import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { hillAt, readHills } from '../src/engine/city/hill-height.js';

/** Three by three points, 40 metres apart, with their first at -40, -40 */
const bytesOf = (...heights) => {
  const bytes = new Uint8Array(20 + heights.length);
  new Int32Array(bytes.buffer, 0, 5).set([-40, -40, 40, 3, 3]);
  bytes.set(heights, 20);
  return bytes;
};
afterEach(() => readHills());

test('a city without hills is flat', () => {
  readHills();
  assert.equal(hillAt(0, 0), 0);
});

test('a hill is as high as its points, straight between them and flat around it', () => {
  readHills(bytesOf(0, 0, 0, 0, 100, 0, 0, 0, 0));
  assert.equal(hillAt(0, 0), 100);
  assert.equal(hillAt(-20, 0), 50);
  assert.equal(hillAt(0, 10), 75);
  assert.equal(hillAt(-40, -40), 0);
  for (const [x, z] of [[-41, 0], [0, -1000], [40, 0], [5000, 5000]]) assert.equal(hillAt(x, z), 0); // prettier-ignore
});

test('a hill may be higher than one byte can say', () => {
  const low = bytesOf(...Array(9).fill(0)),
    bytes = new Uint8Array(20 + 18);
  bytes.set(low.subarray(0, 20));
  new Uint16Array(bytes.buffer, 20).set([0, 0, 0, 0, 700, 0, 0, 0, 0]);
  readHills(bytes);
  assert.equal(hillAt(0, 0), 700);
  assert.equal(hillAt(-20, 0), 350);
  assert.equal(hillAt(-40, -40), 0);
});
