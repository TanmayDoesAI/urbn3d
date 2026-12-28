// the shadow of a building on the land, and at night the light around it
uniform float uGrown;
varying vec2 vAside;

void main() {
  float away = length(vAside),
    edge = 1.0 - smoothstep(0.7, 1.0, away),
    dark = (1.0 - inSun(0.002)) * mix(0.62, 0.25, uNight),
    near = 1.0 - smoothstep(0.1, 0.62, away);
  vec3 glow = vec3(1.0, 0.55, 0.22) * near * near * uNight * 0.55 * uGrown;
  float alpha = max(dark, near * 0.28 * uGrown * (1.0 - uNight)) * edge;
  gl_FragColor = vec4(glow * edge, alpha);
}
