uniform sampler2D uLand, uMaps;
varying vec3 vPlace;
varying vec2 vMap;
varying float vSide;

float map(vec2 part) {
  return texture2D(uMaps, (clamp(vMap, 0.002, 0.998) + part) * 0.5).r;
}

void main() {
  vec3 colour = texture2D(uLand, vMap).rgb,
    n = normalize(vec3((0.5 - map(vec2(0, 0))) * 5.0, 0.62, (0.5 - map(vec2(1, 0))) * 5.0));
  float open = map(vec2(1, 1)),
    lights = map(vec2(0, 1)),
    snow = smoothstep(0.62, 0.8, min(colour.r, colour.b));
  colour = pow(colour, vec3(2.0));
  // the satellite saw it through the air: more colour, and brighter
  colour = max(mix(vec3(dot(colour, vec3(0.3, 0.6, 0.1))), colour, 1.02), 0.0) * vec3(2.2, 1.85, 1.85);
  // woods are deep green, not loud
  colour.g *= 1.0 - 0.22 * smoothstep(0.0, 0.06, colour.g - max(colour.r, colour.b));
  colour = mix(colour, vec3(0.82, 0.86, 0.92), snow * 0.7);
  // what the picture of the satellite is too coarse for, close by
  float away = distance(vPlace, cameraPosition),
    close = 1.0 - smoothstep(9.0, 26.0, away);
  if (close > 0.0) {
    vec2 p = vPlace.xz * 13.0;
    float rough = noise(p) + 0.5 * noise(p * 2.7) + 0.28 * noise(p * 7.1);
    colour *= 1.0 + (rough - 0.89) * 0.5 * close;
    n = normalize(n + close * (1.0 - snow) * 0.22 * vec3(noise(p * 1.9 + 7.0) - 0.5, 0.0, noise(p * 1.9 + 31.0) - 0.5));
    // streets and villages, not one bright spot
    vec2 grain = vPlace.xz * 52.0;
    float dots = pow(noise(grain), 3.0) * 2.6 + pow(noise(grain * 2.3), 5.0) * 5.0;
    lights *= mix(1.0, min(dots, 2.2) * (0.55 + 0.7 * noise(p * 0.6)), close);
  }
  if (vSide > 0.001) {
    // the cut through the ground: layers of earth and rock
    vec3 wide = cross(dFdx(vPlace), dFdy(vPlace));
    n = normalize(wide) * (gl_FrontFacing ? 1.0 : -1.0);
    float bend = noise(vPlace.xz * 1.3) * 0.22,
      layer = 0.65 * noise(vec2((vPlace.y + bend) * 13.0, 2.0)) + 0.35 * noise(vec2((vPlace.y + bend) * 41.0, 9.0));
    n = normalize(mix(n, normalize(vec3(uSun.x, 0.3, uSun.z)), 0.55));
    colour = mix(vec3(0.1, 0.062, 0.042), vec3(0.42, 0.31, 0.21), smoothstep(0.25, 0.75, layer)) * (0.55 + 0.45 * vSide);
    open = 0.5;
    lights = 0.0;
  }
  float sun = max(dot(n, uSun), 0.0),
    shade = mix(0.42, 1.25, open);
  vec3 light = uSunColour * sun * mix(0.72, 1.1, open) + uSky * (0.62 + 0.38 * n.y) * shade;
  colour *= light;
  // lights shine a little into the haze above them
  float flicker = 0.86 + 0.14 * sin(uTime * 1.7 + random(floor(vPlace.xz * 22.0)) * 40.0);
  colour +=
    (vec3(1.0, 0.56, 0.2) * lights + vec3(1.0, 0.8, 0.5) * min(lights * lights * lights, 1.0) * 1.7) *
    uNight *
    uNight *
    1.3 *
    flicker;
  gl_FragColor = vec4(finished(colour, away), 1.0);
}
