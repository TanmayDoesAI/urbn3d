/* How high the hills of a city are: hills.bin, written by tools/build_hills.py. Flat where a city has none */

let hills = null;
/** bytes: of hills.bin, or nothing */
export const readHills = (bytes) => {
  hills = null;
  if (!bytes) return null;
  const [west, north, step, nx, nz] = new Int32Array(bytes.buffer, bytes.byteOffset, 5);
  // one byte for each point, or two where a hill is higher than 255 metres
  const isHigh = bytes.length - 20 > nx * nz,
    heights = isHigh ? new Uint16Array(bytes.slice(20).buffer) : bytes.subarray(20);
  return (hills = { west, north, step, nx, nz, heights });
};
/** Metres above the streets */
export const hillAt = (x, z) => {
  if (!hills) return 0;
  const { west, north, step, nx, nz, heights } = hills,
    [across, down] = [(x - west) / step, (z - north) / step],
    [i, j] = [Math.floor(across), Math.floor(down)];
  if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 0;
  const [u, v] = [across - i, down - j],
    at = j * nx + i;
  // in the two triangles that the model has
  const [a, b, c, d] = [heights[at], heights[at + 1], heights[at + nx], heights[at + nx + 1]];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
};
