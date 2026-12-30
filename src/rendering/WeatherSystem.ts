import * as THREE from 'three';

export type WeatherState = 'clear' | 'light_rain' | 'heavy_rain';

/**
 * Dynamic coastal noir rain particle system centered around the player.
 * Uses a single BufferGeometry LineSegments draw call (minimal GPU overhead).
 */
export class WeatherSystem {
  public state: WeatherState = 'light_rain';
  public wetness: number = 0.35; // 0 = dry, 1 = soaked wet sheen
  public readonly group: THREE.Group;

  private readonly lines: THREE.LineSegments;
  private readonly positions: Float32Array;
  private readonly speeds: Float32Array;
  private readonly dropCount = 700;
  private readonly boxSize = 72;
  private readonly maxHeight = 30;
  private readonly material: THREE.LineBasicMaterial;
  private autoCycleTimer: number = 140;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    this.positions = new Float32Array(this.dropCount * 6); // 2 vertices per streak
    this.speeds = new Float32Array(this.dropCount);

    for (let i = 0; i < this.dropCount; i++) {
      const x = (Math.random() - 0.5) * this.boxSize;
      const y = Math.random() * this.maxHeight;
      const z = (Math.random() - 0.5) * this.boxSize;
      const len = 0.65 + Math.random() * 0.55;
      this.speeds[i] = 22 + Math.random() * 14;
      const idx = i * 6;
      this.positions[idx] = x;
      this.positions[idx + 1] = y;
      this.positions[idx + 2] = z;
      this.positions[idx + 3] = x + 0.14;
      this.positions[idx + 4] = y + len;
      this.positions[idx + 5] = z + 0.08;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    this.material = new THREE.LineBasicMaterial({
      color: 0xa5c8e8,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });

    this.lines = new THREE.LineSegments(geo, this.material);
    this.lines.frustumCulled = false;
    this.group.add(this.lines);
    scene.add(this.group);
    this.setWeather('light_rain');
  }

  public setWeather(state: WeatherState): void {
    this.state = state;
    if (state === 'clear') {
      this.lines.visible = false;
      this.material.opacity = 0;
    } else if (state === 'light_rain') {
      this.lines.visible = true;
      this.material.opacity = 0.24;
    } else {
      this.lines.visible = true;
      this.material.opacity = 0.42;
    }
  }

  public cycleWeather(): WeatherState {
    const order: WeatherState[] = ['clear', 'light_rain', 'heavy_rain'];
    const next = order[(order.indexOf(this.state) + 1) % order.length];
    this.setWeather(next);
    return next;
  }

  public update(deltaTime: number, playerPos: THREE.Vector3, isIndoor: boolean): void {
    // Organic coastal weather shifting every ~140s
    this.autoCycleTimer -= deltaTime;
    if (this.autoCycleTimer <= 0) {
      this.autoCycleTimer = 140;
      this.cycleWeather();
    }

    const targetWet = this.state === 'heavy_rain' ? 1.0 : this.state === 'light_rain' ? 0.45 : 0.0;
    this.wetness += (targetWet - this.wetness) * Math.min(1, deltaTime * 0.25);

    if (isIndoor || this.state === 'clear') {
      this.lines.visible = false;
      return;
    }

    this.lines.visible = true;
    const speedMult = this.state === 'heavy_rain' ? 1.35 : 0.9;
    const streakLen = this.state === 'heavy_rain' ? 1.15 : 0.72;
    const half = this.boxSize / 2;

    this.group.position.set(playerPos.x, 0, playerPos.z);

    for (let i = 0; i < this.dropCount; i++) {
      const idx = i * 6;
      const dy = this.speeds[i] * speedMult * deltaTime;
      let y = this.positions[idx + 1] - dy;
      let x = this.positions[idx] - dy * 0.11;
      let z = this.positions[idx + 2] - dy * 0.06;

      if (y < 0) {
        y = this.maxHeight - Math.random() * 4;
        x = (Math.random() - 0.5) * this.boxSize;
        z = (Math.random() - 0.5) * this.boxSize;
      } else {
        if (x < -half) x += this.boxSize;
        if (x > half) x -= this.boxSize;
        if (z < -half) z += this.boxSize;
        if (z > half) z -= this.boxSize;
      }

      this.positions[idx] = x;
      this.positions[idx + 1] = y;
      this.positions[idx + 2] = z;
      this.positions[idx + 3] = x + 0.16;
      this.positions[idx + 4] = y + streakLen;
      this.positions[idx + 5] = z + 0.09;
    }

    (this.lines.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  public dispose(): void {
    this.lines.geometry.dispose();
    this.material.dispose();
  }
}
