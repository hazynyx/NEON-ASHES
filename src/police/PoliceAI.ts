import * as THREE from 'three';
import { Player } from '../player/Player.ts';
import { Vehicle } from '../vehicles/Vehicle.ts';
import { VehicleManager } from '../vehicles/VehicleManager.ts';
import { AudioManager } from '../audio/AudioManager.ts';
import { HUD } from '../ui/HUD.ts';
import { EventBus } from '../core/EventBus.ts';

export class PoliceCruiser {
  public vehicle: Vehicle;
  public isPursuing: boolean = false;
  private lightbarGroup!: THREE.Group;
  private redLight!: THREE.PointLight;
  private blueLight!: THREE.PointLight;
  private redLensMesh!: THREE.Mesh;
  private blueLensMesh!: THREE.Mesh;
  private strobeTimer: number = 0;
  private strobeState: boolean = false;

  constructor(vehicle: Vehicle) {
    this.vehicle = vehicle;
    this.vehicle.isAIControlled = true;
    this.buildLightbar();
  }

  private buildLightbar(): void {
    this.lightbarGroup = new THREE.Group();
    this.lightbarGroup.position.set(0, 1.54, 0.2); // Positioned squarely on car roof cap

    // Black aerodynamic bracket
    const bracketGeo = new THREE.BoxGeometry(1.4, 0.08, 0.28);
    const bracketMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.8
    });
    const bracket = new THREE.Mesh(bracketGeo, bracketMat);
    this.lightbarGroup.add(bracket);

    // Left Red Strobe Lens (-X)
    const lensGeo = new THREE.BoxGeometry(0.55, 0.12, 0.22);
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.2,
      roughness: 0.1
    });
    this.redLensMesh = new THREE.Mesh(lensGeo, redMat);
    this.redLensMesh.position.set(-0.38, 0.09, 0);
    this.lightbarGroup.add(this.redLensMesh);

    this.redLight = new THREE.PointLight(0xef4444, 0, 24);
    this.redLight.position.set(-0.38, 0.25, 0);
    this.lightbarGroup.add(this.redLight);

    // Right Blue Strobe Lens (+X)
    const blueMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.2,
      roughness: 0.1
    });
    this.blueLensMesh = new THREE.Mesh(lensGeo, blueMat);
    this.blueLensMesh.position.set(0.38, 0.09, 0);
    this.lightbarGroup.add(this.blueLensMesh);

    this.blueLight = new THREE.PointLight(0x3b82f6, 0, 24);
    this.blueLight.position.set(0.38, 0.25, 0);
    this.lightbarGroup.add(this.blueLight);

    // Center Siren Speaker Box
    const speakerGeo = new THREE.BoxGeometry(0.18, 0.1, 0.24);
    const speakerMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9 });
    const speaker = new THREE.Mesh(speakerGeo, speakerMat);
    speaker.position.set(0, 0.08, 0);
    this.lightbarGroup.add(speaker);

    this.vehicle.mesh.add(this.lightbarGroup);
  }

  public update(
    deltaTime: number,
    targetPos: THREE.Vector3,
    targetVelocity: THREE.Vector3,
    worldColliders: THREE.Box3[]
  ): void {
    // 1. Strobe Lightbar Animation
    if (this.isPursuing) {
      this.strobeTimer += deltaTime;
      if (this.strobeTimer > 0.12) {
        this.strobeTimer = 0;
        this.strobeState = !this.strobeState;

        // Alternate rapid pulse between Red and Blue
        if (this.strobeState) {
          (this.redLensMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 3.5;
          (this.blueLensMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
          this.redLight.intensity = 3.2;
          this.blueLight.intensity = 0.1;
        } else {
          (this.redLensMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
          (this.blueLensMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 3.5;
          this.redLight.intensity = 0.1;
          this.blueLight.intensity = 3.2;
        }
      }
    } else {
      (this.redLensMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1;
      (this.blueLensMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1;
      this.redLight.intensity = 0;
      this.blueLight.intensity = 0;
    }

    if (!this.isPursuing) {
      // Idle patrol / slow down
      this.vehicle.targetSpeed = 0;
      this.vehicle.update(deltaTime, undefined, worldColliders);
      return;
    }

    // 2. Predictive Pursuit Navigation (Interception angle)
    const distToTarget = this.vehicle.position.distanceTo(targetPos);
    const leadTime = Math.min(1.8, distToTarget / Math.max(12, this.vehicle.speed));
    const interceptTarget = targetPos.clone().add(targetVelocity.clone().multiplyScalar(leadTime));

    const dx = interceptTarget.x - this.vehicle.position.x;
    const dz = interceptTarget.z - this.vehicle.position.z;
    const desiredHeading = Math.atan2(-dx, -dz);

    // Normalize angle difference to [-PI, PI]
    let diff = desiredHeading - this.vehicle.heading;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;

    // Smooth steering turn
    const turnRate = 3.2 * deltaTime;
    this.vehicle.heading += THREE.MathUtils.clamp(diff, -turnRate, turnRate);
    this.vehicle.steerAngle = THREE.MathUtils.clamp(diff * 1.5, -0.6, 0.6);

    // 3. Dynamic Pursuit Speed & Ramming
    if (distToTarget > 35) {
      // Long distance chase: full acceleration
      this.vehicle.targetSpeed = this.vehicle.config.maxSpeed;
    } else if (distToTarget > 12) {
      // Mid distance: match target speed with aggressive overtake margin
      this.vehicle.targetSpeed = Math.min(this.vehicle.config.maxSpeed, Math.max(18, targetVelocity.length() + 6));
    } else {
      // Close distance: Ramming or tactical box-in
      this.vehicle.targetSpeed = Math.min(this.vehicle.config.maxSpeed, Math.max(16, targetVelocity.length() + 8));
    }

    this.vehicle.update(deltaTime, undefined, worldColliders);
  }

  public destroy(scene: THREE.Scene): void {
    if (this.lightbarGroup && this.vehicle.mesh) {
      this.vehicle.mesh.remove(this.lightbarGroup);
    }
  }
}

export class PoliceManager {
  private scene: THREE.Scene;
  private audio: AudioManager;
  private hud: HUD;
  private vehicleMgr: VehicleManager;
  private eventBus: EventBus;

  public wantedLevel: number = 0;
  public cruisers: PoliceCruiser[] = [];
  public isEvading: boolean = false;
  public evasionCountdown: number = 0;
  private readonly evasionMaxTime: number = 10.0; // 10 seconds out of sight to clear

  private spawnCooldown: number = 0;

  constructor(
    scene: THREE.Scene,
    audio: AudioManager,
    hud: HUD,
    vehicleMgr: VehicleManager
  ) {
    this.scene = scene;
    this.audio = audio;
    this.hud = hud;
    this.vehicleMgr = vehicleMgr;
    this.eventBus = EventBus.getInstance();

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Listen for gunshots or crimes
    this.eventBus.on('player:shotFired', () => {
      // Gunshot in public has a chance to attract police attention if wantedLevel == 0
      if (this.wantedLevel === 0 && Math.random() < 0.4) {
        this.addCrime('shot_fired');
      }
    });

    this.eventBus.on('pedestrian:hit', () => {
      this.addCrime('hit_pedestrian');
    });

    this.eventBus.on('npc:killed', () => {
      this.addCrime('killed_npc');
    });
  }

  public setWantedLevel(stars: number): void {
    const clamped = THREE.MathUtils.clamp(Math.round(stars), 0, 5);
    const oldLevel = this.wantedLevel;
    this.wantedLevel = clamped;

    this.hud.setWantedStars(this.wantedLevel);

    if (this.wantedLevel > 0 && oldLevel === 0) {
      this.hud.showNotification(`POLICE PURSUIT ACTIVE • WANTED LEVEL ${this.wantedLevel}★`);
      if (this.wantedLevel >= 2) {
        this.audio.startSiren();
      }
    } else if (this.wantedLevel === 0 && oldLevel > 0) {
      this.audio.stopSiren();
      this.audio.playLosePolice();
      this.hud.showNotification('WANTED LEVEL CLEARED • POLICE EVADED');
    }

    if (this.wantedLevel >= 2 && !this.isSirenPlaying()) {
      this.audio.startSiren();
    } else if (this.wantedLevel < 2) {
      this.audio.stopSiren();
    }

    this.eventBus.emit('police:wantedChanged', {
      wantedLevel: this.wantedLevel,
      oldLevel
    });
  }

  private isSirenPlaying(): boolean {
    return (this.audio as any).isSirenActive === true;
  }

  public addCrime(crime: 'shot_fired' | 'hit_pedestrian' | 'carjacking' | 'killed_npc'): void {
    let increment = 1;
    if (crime === 'killed_npc') increment = 2;
    this.setWantedLevel(this.wantedLevel + increment);
  }

  public clearWanted(): void {
    this.setWantedLevel(0);
    this.isEvading = false;
    this.evasionCountdown = 0;
    this.cruisers.forEach(c => {
      c.isPursuing = false;
    });
  }

  public update(
    deltaTime: number,
    player: Player,
    playerVehicle: Vehicle | null,
    worldColliders: THREE.Box3[]
  ): void {
    const targetPos = playerVehicle ? playerVehicle.position : player.position;
    const targetVel = playerVehicle ? playerVehicle.velocity : player.velocity;

    // 1. Maintain Cruiser Squad Count based on Wanted Level
    this.updateSquadAllocation(deltaTime, targetPos, player.heading);

    // 2. Update Active Cruisers
    let closestCruiserDist = Infinity;
    this.cruisers.forEach(c => {
      c.isPursuing = this.wantedLevel > 0;
      c.update(deltaTime, targetPos, targetVel, worldColliders);
      const d = c.vehicle.position.distanceTo(targetPos);
      if (d < closestCruiserDist) closestCruiserDist = d;
    });

    // 3. Evasion & Search Cooldown Mechanics
    if (this.wantedLevel > 0) {
      const isOutOfRange = closestCruiserDist > 65.0; // Break 65m perimeter
      if (isOutOfRange) {
        if (!this.isEvading) {
          this.isEvading = true;
          this.evasionCountdown = this.evasionMaxTime;
          this.hud.showNotification('LOSING POLICE... STAY OUT OF SIGHT');
        } else {
          this.evasionCountdown -= deltaTime;
          if (this.evasionCountdown <= 0) {
            // Successfully evaded!
            this.clearWanted();
          }
        }
      } else {
        // Spotted again! Reset evasion countdown
        if (this.isEvading) {
          this.isEvading = false;
          this.evasionCountdown = 0;
          this.hud.showNotification('POLICE SPOTTED YOU! PURSUIT RESUMED');
        }
      }
    }
  }

  private updateSquadAllocation(deltaTime: number, targetPos: THREE.Vector3, playerHeading: number): void {
    if (this.wantedLevel === 0) {
      if (this.cruisers.length > 0) {
        // Disengage all cruisers
        this.cruisers.forEach(c => {
          c.isPursuing = false;
        });
      }
      return;
    }

    // Target number of cruisers:
    // 1★: 1 cruiser
    // 2★: 2 cruisers
    // 3★+: 3 cruisers
    const desiredSquadSize = Math.min(3, Math.max(1, this.wantedLevel));

    // Despawn cruisers that are excessively far away (> 200m)
    this.cruisers = this.cruisers.filter(c => {
      const dist = c.vehicle.position.distanceTo(targetPos);
      if (dist > 220) {
        c.destroy(this.scene);
        return false;
      }
      return true;
    });

    // Spawn reinforcements if below quota and not actively in evasion cooldown
    this.spawnCooldown -= deltaTime;
    if (!this.isEvading && this.cruisers.length < desiredSquadSize && this.spawnCooldown <= 0) {
      this.spawnCooldown = 4.0; // Cooldown between cruiser dispatches
      this.dispatchCruiser(targetPos, playerHeading);
    }
  }

  private dispatchCruiser(targetPos: THREE.Vector3, playerHeading: number): void {
    // Spawn cruiser ahead on the road or behind player (~60-75m away)
    const angleOffset = Math.random() > 0.5 ? 0 : Math.PI;
    const spawnAngle = playerHeading + angleOffset + (Math.random() - 0.5) * 0.5;
    const spawnDist = 65 + Math.random() * 20;

    const spawnPos = new THREE.Vector3(
      targetPos.x - Math.sin(spawnAngle) * spawnDist,
      0,
      targetPos.z - Math.cos(spawnAngle) * spawnDist
    );

    const vehicle = this.vehicleMgr.spawnVehicleAt('police_cruiser', spawnPos, spawnAngle + Math.PI);
    const cruiser = new PoliceCruiser(vehicle);
    cruiser.isPursuing = true;
    this.cruisers.push(cruiser);

    this.hud.showNotification('VCPD SQUAD EN ROUTE');
  }

  public getCruisers(): PoliceCruiser[] {
    return this.cruisers;
  }
}
