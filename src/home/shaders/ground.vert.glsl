uniform mat4 uSunView;
varying vec3 vInSun;
varying vec2 vAside;
void main() {
  vec4 place = modelMatrix * vec4(position, 1.0);
  vAside = position.xz;
  vInSun = (uSunView * place).xyz * 0.5 + 0.5;
  gl_Position = projectionMatrix * viewMatrix * place;
}
