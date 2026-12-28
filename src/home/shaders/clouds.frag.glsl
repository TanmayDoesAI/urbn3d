uniform float uClouds;
varying vec3 vPlace;

void main() {
  float thick = cloudAt(vPlace.xz),
    lit = clamp(0.75 + (thick - cloudAt(vPlace.xz + uSun.xz * 0.7)) * 1.4, 0.35, 1.3);
  vec3 colour = (uSunColour * 0.3 * lit + uSky * 1.1) * 0.95;
  gl_FragColor = vec4(finished(colour, 0.0), thick * uClouds);
}
