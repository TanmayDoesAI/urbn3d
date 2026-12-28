attribute float aSide;
uniform vec4 uArea; // west, north, width, height
varying vec3 vPlace;
varying vec2 vMap;
varying float vSide;

void main() {
  vPlace = position;
  vSide = aSide;
  vMap = (position.xz - uArea.xy) / uArea.zw;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
