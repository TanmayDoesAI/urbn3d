uniform vec3 uTop;
varying vec3 vPlace;

void main() {
  vec3 sight = normalize(vPlace - cameraPosition);
  float up = max(sight.y, 0.0),
    near = max(dot(sight, uSun), 0.0);
  vec3 colour = mix(uHaze, uTop, 1.0 - exp(-up * 13.0));
  colour += uSunColour * (pow(near, 900.0) * 2.0 + pow(near, 14.0) * 0.1) * (1.0 - uNight * 0.7);
  vec2 star = vec2(atan(sight.x, sight.z) * 90.0, sight.y * 120.0);
  float lit = step(0.985, random(floor(star))) * smoothstep(0.5, 0.0, length(fract(star) - 0.5));
  colour += lit * uNight * uNight * smoothstep(0.03, 0.25, up) * 0.8;
  gl_FragColor = vec4(finished(colour, 0.0), 1.0);
}
