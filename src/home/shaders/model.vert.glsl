attribute vec4 aColour;
attribute vec2 aWindows;
uniform mat4 uSunView;
uniform float uGrown;
varying vec3 vPlace, vNormal, vColour, vInSun;
varying vec2 vUv;
varying float vUp;
flat varying int vWall;

void main() {
  vec3 p = position;
  vUp = p.y;
  p.y *= uGrown;
  vec4 place = modelMatrix * vec4(p, 1.0);
  vPlace = place.xyz;
  vNormal = mat3(modelMatrix) * normal;
  vColour = aColour.rgb * aColour.rgb;
  vWall = int(aColour.a * 255.0 + 0.5);
  vUv = aWindows * (65535.0 / 64.0);
  vInSun = (uSunView * place).xyz * 0.5 + 0.5;
  gl_Position = projectionMatrix * viewMatrix * place;
}
