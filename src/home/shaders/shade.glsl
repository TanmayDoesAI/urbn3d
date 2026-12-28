uniform sampler2D uShadows;
uniform vec4 uTile; // where in the picture of shadows, and how large
varying vec3 vInSun;

float inSun(float bias) {
  vec3 p = vInSun;
  if (any(lessThan(p.xy, vec2(0.01))) || any(greaterThan(p.xy, vec2(0.99)))) return 1.0;
  vec2 texel = vec2(1.0 / 2048.0, 1.0 / 1024.0),
    at = uTile.xy + p.xy * uTile.zw;
  float lit = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 aside = vec2(i == 0 || i == 3 ? -0.8 : 0.8, i < 2 ? -0.8 : 0.8);
    lit += step(p.z - bias, texture2D(uShadows, at + aside * texel).r);
  }
  return lit * 0.25;
}
