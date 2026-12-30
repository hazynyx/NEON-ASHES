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
  public isPatrolling: boolean = false;
  private patrolIndex: number = 0;
  private static readonly PATROL_ROUTE: THREE.Vector3[] = [
    new THREE.Vector3(12, 0, -40),
    new THREE.Vector3(12, 0, 40),
    new THREE.Vector3(-22, 0, 40),
    new THREE.Vector3(-22, 0, -40)
  ];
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
      if (this.isPatrolling) {
        const wp = PoliceCruiser.PATROL_ROUTE[this.patrolIndex];
        const dx = wp.x - this.vehicle.position.x;
        const dz = wp.z - this.vehicle.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 10) {
          this.patrolIndex = (this.patrolIndex + 1) % PoliceCruiser.PATROL_ROUTE.length;
        } else {
          const desiredHeading = Math.atan2(-dx, -dz);
          let angleDiff = desiredHeading - this.vehicle.heading;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
          this.vehicle.heading += THREE.MathUtils.clamp(angleDiff, -deltaTime * 1.4, deltaTime * 1.4);
          this.vehicle.targetSpeed = 10;
        }
      } else {
        // Idle / slow down
        this.vehicle.targetSpeed = 0;
      }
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

export class PoliceHelicopter {
  public group: THREE.Group;
  private mainRotor: THREE.Mesh;
  private tailRotor: THREE.Mesh;
  private spotlight: THREE.SpotLight;
  private spotlightTarget: THREE.Object3D;
  private searchBeam: THREE.Mesh;
  private strobeRed: THREE.Mesh;
  private strobeBlue: THREE.Mesh;
  private orbitAngle: number = 0;
  private strobeTimer: number = 0;
  private strobeState: boolean = false;
  public isActive: boolean = false;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.65
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.35,
      metalness: 0.25
    });

    // Fuselage body
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 4.8), hullMat);
    this.group.add(body);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.35, 3.6), stripeMat);
    stripe.position.set(0, -0.1, 0.2);
    this.group.add(stripe);

    // Cockpit canopy
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.0, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.9, roughness: 0.15 })
    );
    canopy.position.set(0, 0.15, -2.5);
    this.group.add(canopy);

    // Tail boom & vertical fin
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 4.6), hullMat);
    tail.position.set(0, 0.25, 4.4);
    this.group.add(tail);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.9), stripeMat);
    fin.position.set(0, 0.75, 6.4);
    this.group.add(fin);

    // Main rotor
    this.mainRotor = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 0.08, 0.4),
      new THREE.MeshBasicMaterial({ color: 0x334155 })
    );
    this.mainRotor.position.set(0, 1.15, -0.2);
    this.group.add(this.mainRotor);

    // Tail rotor
    this.tailRotor = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.8, 0.18),
      new THREE.MeshBasicMaterial({ color: 0x334155 })
    );
    this.tailRotor.position.set(0.38, 0.75, 6.4);
    this.group.add(this.tailRotor);

    // Belly strobes
    this.strobeRed = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 3.0 })
    );
    this.strobeRed.position.set(-0.9, -0.82, 0.6);
    this.group.add(this.strobeRed);

    this.strobeBlue = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.2 })
    );
    this.strobeBlue.position.set(0.9, -0.82, 0.6);
    this.group.add(this.strobeBlue);

    // Ground-tracking searchlight
    this.spotlightTarget = new THREE.Object3D();
    scene.add(this.spotlightTarget);

    this.spotlight = new THREE.SpotLight(0xe0f2fe, 14, 95, Math.PI / 11, 0.55, 1.0);
    this.spotlight.position.set(0, -0.8, -1.8);
    this.spotlight.target = this.spotlightTarget;
    this.group.add(this.spotlight);

    // Volumetric-style searchlight cone mesh
    const coneGeo = new THREE.ConeGeometry(7.5, 42, 16, 1, true);
    coneGeo.translate(0, -21, 0);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.searchBeam = new THREE.Mesh(coneGeo, coneMat);
    this.searchBeam.position.set(0, -0.9, -1.8);
    this.group.add(this.searchBeam);

    this.group.visible = false;
    scene.add(this.group);
  }

  public setActive(active: boolean, targetPos?: THREE.Vector3): void {
    if (this.isActive === active) return;
    this.isActive = active;
    this.group.visible = active;
    this.spotlight.intensity = active ? 14 : 0;
    if (active && targetPos) {
      this.group.position.set(targetPos.x + 28, 34, targetPos.z + 28);
      this.spotlightTarget.position.copy(targetPos);
    }
  }

  public update(deltaTime: number, targetPos: THREE.Vector3): void {
    if (!this.isActive) return;

    this.orbitAngle += deltaTime * 0.55;
    const radius = 26;
    const altitude = 30;
    const desiredX = targetPos.x + Math.cos(this.orbitAngle) * radius;
    const desiredZ = targetPos.z + Math.sin(this.orbitAngle) * radius;
    const desiredY = altitude + Math.sin(this.orbitAngle * 2.0) * 1.6;

    this.group.position.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, deltaTime * 3.0));
    this.group.lookAt(targetPos.x, this.group.position.y - 6, targetPos.z);

    // Spin rotors
    this.mainRotor.rotation.y += deltaTime * 28;
    this.tailRotor.rotation.x += deltaTime * 36;

    // Track player with spotlight and cone
    this.spotlightTarget.position.lerp(new THREE.Vector3(targetPos.x, 0.2, targetPos.z), Math.min(1, deltaTime * 4.5));
    this.searchBeam.lookAt(this.spotlightTarget.position);
    this.searchBeam.rotateX(-Math.PI / 2);

    // Alternating strobe flash
    this.strobeTimer += deltaTime;
    if (this.strobeTimer > 0.14) {
      this.strobeTimer = 0;
      this.strobeState = !this.strobeState;
      (this.strobeRed.material as THREE.MeshStandardMaterial).emissiveIntensity = this.strobeState ? 3.5 : 0.2;
      (this.strobeBlue.material as THREE.MeshStandardMaterial).emissiveIntensity = this.strobeState ? 0.2 : 3.5;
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
  public helicopter: PoliceHelicopter;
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
    this.helicopter = new PoliceHelicopter(this.scene);

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Listen for gunshots or crimes
    this.eventBus.on('player:weaponFire', () => {
      // Gunshot in public has a chance to attract police attention if wantedLevel == 0
      if (this.wantedLevel === 0 && Math.random() < 0.35) {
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
    this.helicopter.setActive(false);
  }

  public ensureAmbientPatrol(): void {
    if (this.cruisers.length > 0) {
      if (this.wantedLevel === 0) {
        this.cruisers[0].isPatrolling = true;
      }
      return;
    }
    const vehicle = this.vehicleMgr.spawnVehicleAt('police_cruiser', new THREE.Vector3(12, 0, -35), 0);
    const patrol = new PoliceCruiser(vehicle);
    patrol.isPatrolling = true;
    patrol.isPursuing = false;
    this.cruisers.push(patrol);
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

    // 1b. Air Support Helicopter at 4+ Stars
    const shouldHaveHeli = this.wantedLevel >= 4;
    if (shouldHaveHeli && !this.helicopter.isActive) {
      this.helicopter.setActive(true, targetPos);
      this.hud.showNotification('VCPD AIR SUPPORT DISPATCHED');
    } else if (!shouldHaveHeli && this.helicopter.isActive) {
      this.helicopter.setActive(false);
    }
    this.helicopter.update(deltaTime, targetPos);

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
        // Disengage pursuit; keep the lead unit on calm street patrol
        this.cruisers.forEach((c, idx) => {
          c.isPursuing = false;
          c.isPatrolling = idx === 0;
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
        const idx = this.vehicleMgr.vehicles.indexOf(c.vehicle);
        if (idx !== -1) this.vehicleMgr.vehicles.splice(idx, 1);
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
