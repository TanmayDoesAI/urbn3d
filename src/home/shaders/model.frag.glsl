uniform float uChosen;
varying vec3 vPlace, vNormal, vColour;
varying vec2 vUv;
varying float vUp;
flat varying int vWall;

float within(float x, float from, float to, float blur) {
  return smoothstep(from - blur, from + blur, x) * (1.0 - smoothstep(to - blur, to + blur, x));
}
float arch(vec2 bay, float wide, float from, float spring, float top, vec2 blur) {
  float aside = min(abs(bay.x - 0.5) / wide, 1.0);
  return within(bay.x, 0.5 - wide, 0.5 + wide, blur.x) * within(bay.y, from, mix(spring, top, 1.0 - pow(aside, 1.8)), blur.y);
}

void main() {
  vec3 n = normalize(vNormal),
    colour = vColour;
  if (!gl_FrontFacing) n = -n;
  vec2 bay = fract(vUv),
    blur = clamp(fwidth(vUv) * 0.7, 0.004, 0.4);
  float detail = 1.0 - smoothstep(0.35, 0.9, max(blur.x, blur.y) * 2.2),
    hole = 0.0;
  if (vWall == ARCHES || vWall == NICHES || vWall == PANELS || vWall == GOTHIC) hole = arch(bay, 0.25, 0.12, 0.48, 0.76, blur);
  else if (vWall == ARCADE) hole = arch(bay, 0.38, 0.0, 0.55, 0.86, blur);
  else if (vWall == COLUMNS) hole = within(bay.x, 0.16, 0.84, blur.x) * within(bay.y, 0.0, 0.92, blur.y);
  else if (vWall == JALI) hole = 0.55 * within(bay.x, 0.2, 0.8, blur.x) * within(bay.y, 0.2, 0.8, blur.y);
  else if (vWall == PIERS || vWall == CURTAIN || vWall == HOMES || vWall == GLOW)
    hole = within(bay.x, 0.2, 0.8, blur.x) * within(bay.y, 0.18, 0.86, blur.y);
  hole *= mix(0.45, 1.0, detail);
  float foot = smoothstep(0.0, 0.3, vUp),
    sun = max(dot(n, uSun), 0.0);
  if (sun > 0.0) sun *= inSun(0.006);
  colour *= 0.93 + 0.14 * noise(vPlace.xz * 60.0 + vPlace.y * 90.0);
  colour *= 1.0 - 0.82 * hole;
  vec3 warm = vec3(1.0, 0.62, 0.3),
    light =
      uSunColour * sun + uSky * (0.72 + 0.4 * n.y) * mix(0.6, 1.0, foot) + uSunColour * vec3(0.5, 0.4, 0.3) * 0.12 * (1.0 - foot);
  // floodlights from below at night
  float flood = (0.25 + 0.75 * clamp(1.0 - abs(n.y), 0.0, 1.0)) * mix(1.25, 0.45, clamp(vUp, 0.0, 1.0));
  light += warm * flood * uNight * (1.5 + 0.9 * uChosen);
  colour *= light * 1.25;
  colour += warm * hole * uNight * (0.4 + 0.5 * random(floor(vUv) + 3.0));
  colour *= 1.0 + 0.22 * uChosen;
  gl_FragColor = vec4(finished(colour, distance(vPlace, cameraPosition)), 1.0);
}
