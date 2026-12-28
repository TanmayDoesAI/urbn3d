uniform vec3 uSun, uSunColour, uSky, uHaze;
uniform float uNight, uHazeFrom, uTime;

float random(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p),
    f = p - i;
  f *= f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1, 0)), f.x), mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
}
// what is far away gets the colour of the air, then the picture gets its contrast
vec3 finished(vec3 colour, float away) {
  float haze = 1.0 - exp(-pow(max(away - uHazeFrom, 0.0) / 34.0, 1.35));
  colour = mix(colour, uHaze, haze);
  colour = colour * (2.51 * colour + 0.03) / (colour * (2.43 * colour + 0.59) + 0.14);
  return pow(clamp(colour, 0.0, 1.0), vec3(1.0 / 2.2));
}
