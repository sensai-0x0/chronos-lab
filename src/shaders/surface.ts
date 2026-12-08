// Interfering travelling waves on a plane, displaced on the GPU and coloured by height.
export const surfaceVertexShader = /* glsl */ `
  uniform float uTime;
  varying float vHeight;
  float wave(vec2 p) {
    return 0.35 * sin(p.x * 1.7 + uTime) * cos(p.y * 1.3 - uTime * 0.7)
         + 0.15 * sin(length(p) * 3.0 - uTime * 2.0);
  }
  void main() {
    vec3 p = position;
    p.z = wave(p.xy);
    vHeight = p.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

export const surfaceFragmentShader = /* glsl */ `
  varying float vHeight;
  void main() {
    float t = clamp(vHeight * 1.4 + 0.5, 0.0, 1.0);
    vec3 low = vec3(0.05, 0.10, 0.30);
    vec3 high = vec3(0.45, 0.95, 0.90);
    gl_FragColor = vec4(mix(low, high, t), 1.0);
  }
`;
