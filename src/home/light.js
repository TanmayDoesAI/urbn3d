/* The light over India at a moment: where the sun really stands, and the colours that go with it */

const RAD = Math.PI / 180,
  MIDDLE = { lat: 22 * RAD, lon: 82.6 },
  MOON = [-0.42, 0.62, 0.66];

// height: sine of how high the sun stands. Colours are linear
const HOURS = [
  { height: -0.2, sun: [0.13, 0.19, 0.34], sky: [0.022, 0.036, 0.075], sea: [0.004, 0.011, 0.026], haze: [0.018, 0.032, 0.07], top: [0.004, 0.008, 0.022], night: 1 },
  { height: -0.05, sun: [0.3, 0.2, 0.3], sky: [0.09, 0.1, 0.19], sea: [0.012, 0.03, 0.06], haze: [0.3, 0.17, 0.19], top: [0.025, 0.045, 0.12], night: 0.85 },
  { height: 0.06, sun: [2.3, 0.86, 0.32], sky: [0.2, 0.19, 0.29], sea: [0.02, 0.055, 0.085], haze: [0.86, 0.43, 0.25], top: [0.09, 0.14, 0.27], night: 0.35 },
  { height: 0.24, sun: [3.0, 1.75, 0.86], sky: [0.28, 0.32, 0.42], sea: [0.012, 0.055, 0.088], haze: [0.66, 0.63, 0.64], top: [0.13, 0.25, 0.44], night: 0 },
  { height: 0.6, sun: [3.0, 2.62, 2.1], sky: [0.34, 0.43, 0.56], sea: [0.01, 0.062, 0.105], haze: [0.46, 0.63, 0.8], top: [0.12, 0.3, 0.55], night: 0 },
]; // prettier-ignore

/** Where the sun stands over the middle of India: [east, up, south] */
export const sunAt = (time) => {
  const days = time / 864e5 - 10957.5, // since noon of 1 January 2000
    mean = (280.46 + 0.9856474 * days) * RAD,
    anomaly = (357.528 + 0.9856003 * days) * RAD,
    along = mean + (1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD,
    tilt = 23.439 * RAD,
    declination = Math.asin(Math.sin(tilt) * Math.sin(along)),
    ascension = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along)),
    turned = ((280.46062 + 360.98564737 * days + MIDDLE.lon) % 360) * RAD - ascension;
  return [
    -Math.cos(declination) * Math.sin(turned),
    Math.sin(MIDDLE.lat) * Math.sin(declination) + Math.cos(MIDDLE.lat) * Math.cos(declination) * Math.cos(turned),
    -(Math.cos(MIDDLE.lat) * Math.sin(declination) - Math.sin(MIDDLE.lat) * Math.cos(declination) * Math.cos(turned)),
  ];
};
const mix = (a, b, share) => (Array.isArray(a) ? a.map((value, i) => mix(value, b[i], share)) : a + (b - a) * share);
const scaled = (vector, length = 1) => vector.map((value) => (value * length) / Math.hypot(...vector));

export const lightAt = (time) => {
  const [east, up, south] = sunAt(time),
    next = Math.max(
      1,
      HOURS.findIndex(({ height }) => height > up),
    ),
    last = up >= HOURS.at(-1).height ? HOURS.length - 1 : next,
    [from, to] = [HOURS[last - 1], HOURS[last]],
    share = Math.min(1, Math.max(0, (up - from.height) / (to.height - from.height))),
    colours = Object.fromEntries(Object.keys(from).map((key) => [key, mix(from[key], to[key], share)]));
  // shadows never get endless, and at noon the mountains still have a dark side
  const high = Math.min(0.72, Math.max(0.2, up)),
    flat = scaled([east, Math.max(0.35, Math.abs(south)) * Math.sign(south || 1)], Math.sqrt(1 - high * high)),
    day = [flat[0], high, flat[1]],
    isNight = Math.min(1, Math.max(0, (0.02 - up) / 0.12));
  return { ...colours, up, towards: scaled(mix(day, scaled(MOON), isNight)) };
};
