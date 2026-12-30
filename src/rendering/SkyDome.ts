import * as THREE from 'three';

/**
 * Lightweight atmospheric gradient sky dome responding to timeOfDay.
 * Renders as a single BackSide sphere centered around the player with zero shadows.
 */
export class SkyDome {
  public readonly mesh: THREE.Mesh;
  private readonly uniforms: {
    topColor: { value: THREE.Color };
    midColor: { value: THREE.Color };
    horizonColor: { value: THREE.Color };
  };

  private readonly cTop = new THREE.Color();
  private readonly cMid = new THREE.Color();
  private readonly cHor = new THREE.Color();

  constructor(scene: THREE.Scene) {
    this.uniforms = {
      topColor: { value: new THREE.Color(0x09101c) },
      midColor: { value: new THREE.Color(0x16243a) },
      horizonColor: { value: new THREE.Color(0x2c3b52) }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = position;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
          col = mix(col, topColor, smoothstep(0.28, 0.85, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });

    const geo = new THREE.SphereGeometry(520, 24, 16);
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
  }

  public update(timeOfDay: number, playerPos: THREE.Vector3): void {
    this.mesh.position.set(playerPos.x, 0, playerPos.z);

    if (timeOfDay >= 5.5 && timeOfDay < 8.0) {
      // Dawn: cool slate zenith -> soft rose/amber horizon
      this.cTop.setHex(0x1e3a5f);
      this.cMid.setHex(0x526b8c);
      this.cHor.setHex(0xf3b37a);
    } else if (timeOfDay >= 8.0 && timeOfDay < 17.5) {
      // Day: crisp coastal blue
      this.cTop.setHex(0x1e4e79);
      this.cMid.setHex(0x4b7fa8);
      this.cHor.setHex(0xb8d4e8);
    } else if (timeOfDay >= 17.5 && timeOfDay < 20.5) {
      // Dusk: noir twilight indigo -> burnt amber/crimson glow
      this.cTop.setHex(0x0f1a2d);
      this.cMid.setHex(0x2c344f);
      this.cHor.setHex(0xb86238);
    } else {
      // Night: deep coastal noir slate -> subtle steel-cyan horizon
      this.cTop.setHex(0x050911);
      this.cMid.setHex(0x0f1b2d);
      this.cHor.setHex(0x1f3047);
    }

    this.uniforms.topColor.value.copy(this.cTop);
    this.uniforms.midColor.value.copy(this.cMid);
    this.uniforms.horizonColor.value.copy(this.cHor);
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
