// Fresnel rim glow whose strength pulses with the latest incident's intensity.
export const glowVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 world = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-world.xyz);
    gl_Position = projectionMatrix * world;
  }
`;

export const glowFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.5);
    float pulse = 0.75 + 0.25 * sin(uTime * 6.0);
    float alpha = rim * uIntensity * pulse;
    gl_FragColor = vec4(uColor * (0.6 + alpha), alpha);
  }
`;
