import * as THREE from 'three';

export class CityLighting {
  public sunLight: THREE.DirectionalLight;
  public ambientLight: THREE.AmbientLight;
  public hemiLight: THREE.HemisphereLight;
  
  // Time of day (0.0 to 24.0 hours)
  public timeOfDay: number = 19.0; // Starts at scenic sunset twilight (7:00 PM) for rich visibility & atmosphere
  public timeSpeed: number = 0.05; // Game hours per real second
  private cityFillLight: THREE.DirectionalLight;
  private readonly targetSunColor = new THREE.Color();
  private readonly targetAmbientColor = new THREE.Color();
  private readonly targetHemiSky = new THREE.Color();
  private readonly targetHemiGround = new THREE.Color();
  private readonly targetHorizon = new THREE.Color(0x1f3047);

  constructor(private scene: THREE.Scene) {
    // Hemisphere light for natural sky/ground ambient bounce
    this.hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 1.0);
    scene.add(this.hemiLight);

    // Ambient light
    this.ambientLight = new THREE.AmbientLight(0x475569, 1.1);
    scene.add(this.ambientLight);

    // Directional sunlight / moonlight
    this.sunLight = new THREE.DirectionalLight(0xfff3db, 1.4);
    this.sunLight.position.set(60, 100, 40);
    this.sunLight.castShadow = true;

    // Configure shadow map parameters
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 280;
    this.sunLight.shadow.camera.left = -90;
    this.sunLight.shadow.camera.right = 90;
    this.sunLight.shadow.camera.top = 90;
    this.sunLight.shadow.camera.bottom = -90;
    this.sunLight.shadow.bias = -0.0005;

    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    // City street bounce fill light (soft upward sky/neon reflection)
    this.cityFillLight = new THREE.DirectionalLight(0x60a5fa, 0.45);
    this.cityFillLight.position.set(-40, -10, -40);
    scene.add(this.cityFillLight);
  }

  public update(deltaTime: number, playerPos: THREE.Vector3): void {
    // Advance time
    this.timeOfDay = (this.timeOfDay + deltaTime * this.timeSpeed) % 24.0;

    // Follow player with shadow frustum center
    this.sunLight.target.position.set(playerPos.x, 0, playerPos.z);
    this.sunLight.target.updateMatrixWorld();

    // Calculate sun elevation and angle based on hour
    const angle = ((this.timeOfDay - 6.0) / 24.0) * Math.PI * 2;
    const height = Math.sin(angle);
    const distance = 100;

    this.sunLight.position.set(
      playerPos.x + Math.cos(angle) * distance,
      Math.max(20, height * distance),
      playerPos.z + Math.sin(angle * 0.5) * 40
    );

    // Smoothly interpolate light colors, intensity, and horizon fog across time phases
    let tSunI = 1.1;
    let tAmbI = 1.25;
    let tHemiI = 1.1;
    let tFillI = 0.55;

    if (this.timeOfDay >= 5.5 && this.timeOfDay < 8.0) {
      // Dawn: soft rose/amber low sun
      this.targetSunColor.setHex(0xffc994);
      this.targetAmbientColor.setHex(0x6b7280);
      this.targetHemiSky.setHex(0xf3b37a);
      this.targetHemiGround.setHex(0x283242);
      this.targetHorizon.setHex(0x6c6e7f);
      tSunI = 1.3; tAmbI = 1.05; tHemiI = 1.1; tFillI = 0.4;
    } else if (this.timeOfDay >= 8.0 && this.timeOfDay < 17.5) {
      // Daytime: crisp coastal sky
      this.targetSunColor.setHex(0xfff5e6);
      this.targetAmbientColor.setHex(0x526072);
      this.targetHemiSky.setHex(0xbae6fd);
      this.targetHemiGround.setHex(0x334155);
      this.targetHorizon.setHex(0x8bb2cc);
      tSunI = 1.45; tAmbI = 1.0; tHemiI = 1.15; tFillI = 0.32;
    } else if (this.timeOfDay >= 17.5 && this.timeOfDay < 20.5) {
      // Dusk / Sunset (Amber/Crimson twilight)
      this.targetSunColor.setHex(0xffaa55);
      this.targetAmbientColor.setHex(0x64748b);
      this.targetHemiSky.setHex(0xfb923c);
      this.targetHemiGround.setHex(0x1e293b);
      this.targetHorizon.setHex(0x4a3b47);
      tSunI = 1.35; tAmbI = 1.15; tHemiI = 1.05; tFillI = 0.45;
    } else {
      // Night (Moonlit coastal noir with clear city visibility)
      this.targetSunColor.setHex(0xa5f3fc);
      this.targetAmbientColor.setHex(0x334155);
      this.targetHemiSky.setHex(0x7dd3fc);
      this.targetHemiGround.setHex(0x1e293b);
      this.targetHorizon.setHex(0x131d2b);
      tSunI = 1.1; tAmbI = 1.25; tHemiI = 1.1; tFillI = 0.55;
    }

    const lerpRate = deltaTime === 0 ? 1.0 : Math.min(1.0, deltaTime * 1.5);
    this.sunLight.color.lerp(this.targetSunColor, lerpRate);
    this.ambientLight.color.lerp(this.targetAmbientColor, lerpRate);
    this.hemiLight.color.lerp(this.targetHemiSky, lerpRate);
    this.hemiLight.groundColor.lerp(this.targetHemiGround, lerpRate);
    this.sunLight.intensity += (tSunI - this.sunLight.intensity) * lerpRate;
    this.ambientLight.intensity += (tAmbI - this.ambientLight.intensity) * lerpRate;
    this.hemiLight.intensity += (tHemiI - this.hemiLight.intensity) * lerpRate;
    this.cityFillLight.intensity += (tFillI - this.cityFillLight.intensity) * lerpRate;

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.lerp(this.targetHorizon, lerpRate);
    }
    if (this.scene.fog) {
      this.scene.fog.color.lerp(this.targetHorizon, lerpRate);
    }
  }

  public getTimeString(): string {
    const hours = Math.floor(this.timeOfDay);
    const minutes = Math.floor((this.timeOfDay % 1) * 60);
    const hh = hours.toString().padStart(2, '0');
    const mm = minutes.toString().padStart(2, '0');
    return `${hh}:${mm}`;
  }
}
