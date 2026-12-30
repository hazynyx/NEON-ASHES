import * as THREE from 'three';

export class ThirdPersonCamera {
  public camera: THREE.PerspectiveCamera;
  
  // Orbit angles
  public yaw: number = 0;
  public pitch: number = 0.2; // slight downward angle

  // Camera distances
  private normalDistance: number = 4.2;
  private aimDistance: number = 2.2;
  private vehicleDistance: number = 6.8;
  private interiorDistance: number = 1.85;
  private currentDistance: number = 4.2;

  // View Mode Settings (GTA 5 style cycling with 'V' key)
  public footViewIndex: number = 1; // 0 = CLOSE, 1 = MEDIUM, 2 = FAR, 3 = FIRST_PERSON
  public vehicleViewIndex: number = 0; // 0 = CLOSE, 1 = FAR, 2 = HOOD
  public isFirstPerson: boolean = false;

  // Offsets
  private playerOffset: THREE.Vector3 = new THREE.Vector3(0, 1.6, 0); // Eye height
  private aimOffset: THREE.Vector3 = new THREE.Vector3(0.55, 1.5, 0); // Shoulder offset
  private interiorOffset: THREE.Vector3 = new THREE.Vector3(0, 1.45, 0); // Centered indoor eye/chest height

  // Smoothing
  private targetPosition: THREE.Vector3 = new THREE.Vector3();
  private smoothedTarget: THREE.Vector3 = new THREE.Vector3();
  private cameraLookAt: THREE.Vector3 = new THREE.Vector3();

  // Reusable scratch math objects (eliminates per-frame GC allocations)
  private readonly _camOffset: THREE.Vector3 = new THREE.Vector3();
  private readonly _camDir: THREE.Vector3 = new THREE.Vector3();
  private readonly _desiredCamPos: THREE.Vector3 = new THREE.Vector3();
  private readonly _ray: THREE.Ray = new THREE.Ray();
  private readonly _hit: THREE.Vector3 = new THREE.Vector3();

  // Mode flags
  public isAiming: boolean = false;
  public isVehicleMode: boolean = false;
  public isInteriorMode: boolean = false;

  // Settings
  public sensitivityMultiplier: number = 1.0;
  public invertY: boolean = false;

  constructor(fov: number = 65, aspect: number = window.innerWidth / window.innerHeight) {
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 1000);
    this.camera.position.set(0, 3, 5);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
    });
  }

  public handleMouseLook(deltaX: number, deltaY: number, baseSensitivity: number = 0.0022): void {
    const sens = baseSensitivity * this.sensitivityMultiplier;
    this.yaw -= deltaX * sens;
    const ySign = this.invertY ? -1 : 1;
    this.pitch += deltaY * sens * ySign;

    // Clamp pitch (tighter clamp inside interiors so ceiling/floor aren't clipped)
    const maxPitch = this.isInteriorMode ? Math.PI / 3.4 : Math.PI / 2.3;
    const minPitch = this.isInteriorMode ? -Math.PI / 4.5 : -Math.PI / 3.0;
    this.pitch = Math.max(minPitch, Math.min(maxPitch, this.pitch));
  }

  public cycleViewMode(): string {
    if (this.isVehicleMode) {
      this.vehicleViewIndex = (this.vehicleViewIndex + 1) % 3;
      if (this.vehicleViewIndex === 0) return 'VEHICLE // CLOSE';
      if (this.vehicleViewIndex === 1) return 'VEHICLE // FAR';
      return 'VEHICLE // HOOD CAM';
    } else {
      this.footViewIndex = (this.footViewIndex + 1) % 4;
      this.isFirstPerson = this.footViewIndex === 3;
      if (this.footViewIndex === 0) return 'VIEW // CLOSE';
      if (this.footViewIndex === 1) return 'VIEW // MEDIUM';
      if (this.footViewIndex === 2) return 'VIEW // FAR';
      return 'VIEW // FIRST PERSON';
    }
  }

  public update(
    targetPos: THREE.Vector3,
    targetHeading: number,
    deltaTime: number,
    worldColliders?: THREE.Box3[]
  ): void {
    // Determine desired distance & offsets
    let desiredDist = this.normalDistance;
    let offset = this.playerOffset;

    if (this.isAiming) {
      desiredDist = this.aimDistance;
      offset = this.aimOffset;
    } else if (this.isInteriorMode) {
      desiredDist = this.interiorDistance;
      offset = this.interiorOffset;
    } else if (this.isVehicleMode) {
      if (this.vehicleViewIndex === 0) {
        desiredDist = 5.2;
        offset = new THREE.Vector3(0, 1.65, 0);
      } else if (this.vehicleViewIndex === 1) {
        desiredDist = 7.5;
        offset = new THREE.Vector3(0, 2.1, 0);
      } else {
        // HOOD / BUMPER CAM
        desiredDist = 0.08;
        const vehFwd = new THREE.Vector3(-Math.sin(targetHeading), 0, -Math.cos(targetHeading));
        offset = new THREE.Vector3(0, 1.35, 0).addScaledVector(vehFwd, 0.8);
      }
      // In vehicle mode, gently align camera yaw with vehicle heading if not moving mouse
      const headingDiff = targetHeading - this.yaw;
      // Normalize angle difference to [-PI, PI]
      const normDiff = Math.atan2(Math.sin(headingDiff), Math.cos(headingDiff));
      this.yaw += normDiff * Math.min(1.0, deltaTime * 2.5);
    } else {
      // On Foot View Cycling
      if (this.footViewIndex === 0) {
        // Close over-the-shoulder
        desiredDist = 2.4;
        offset = new THREE.Vector3(0.35, 1.5, 0);
      } else if (this.footViewIndex === 1) {
        // Medium default
        desiredDist = 4.2;
        offset = new THREE.Vector3(0, 1.6, 0);
      } else if (this.footViewIndex === 2) {
        // Far tactical
        desiredDist = 6.5;
        offset = new THREE.Vector3(0, 1.85, 0);
      } else {
        // First Person (head eyes)
        desiredDist = 0.08;
        offset = new THREE.Vector3(0, 1.68, 0.12);
      }
    }

    // Smoothly transition distance
    this.currentDistance += (desiredDist - this.currentDistance) * Math.min(1.0, deltaTime * 8.0);

    // Instant snap if distance jump is large (teleportation, safehouse entry, respawn)
    this.targetPosition.copy(targetPos).add(offset);
    if (this.smoothedTarget.distanceTo(this.targetPosition) > 5.0) {
      this.smoothedTarget.copy(this.targetPosition);
      this.currentDistance = desiredDist;
    } else {
      this.smoothedTarget.lerp(this.targetPosition, Math.min(1.0, deltaTime * 12.0));
    }

    // Calculate ideal camera position based on yaw & pitch
    const cosPitch = Math.cos(this.pitch);
    const sinPitch = Math.sin(this.pitch);
    const cosYaw = Math.cos(this.yaw);
    const sinYaw = Math.sin(this.yaw);

    this._camOffset.set(
      sinYaw * cosPitch * this.currentDistance,
      sinPitch * this.currentDistance,
      cosYaw * cosPitch * this.currentDistance
    );

    this._desiredCamPos.copy(this.smoothedTarget).add(this._camOffset);

    // Camera raycast collision avoidance against world colliders (zero allocations)
    if (worldColliders && worldColliders.length > 0 && this._camOffset.lengthSq() > 0.0001) {
      this._camDir.copy(this._camOffset).normalize();
      this._ray.set(this.smoothedTarget, this._camDir);
      let closestDistance = this.currentDistance;

      for (const box of worldColliders) {
        if (this._ray.intersectBox(box, this._hit)) {
          const dist = this.smoothedTarget.distanceTo(this._hit);
          if (dist < closestDistance && dist > 0.6) {
            closestDistance = Math.max(0.7, dist - 0.25);
          }
        }
      }

      this._desiredCamPos.copy(this.smoothedTarget).addScaledVector(this._camDir, closestDistance);
    }
    const desiredCamPos = this._desiredCamPos;

    this.camera.position.copy(desiredCamPos);

    // Look at smoothed target point
    this.cameraLookAt.copy(this.smoothedTarget);
    this.camera.lookAt(this.cameraLookAt);
  }

  public snap(
    targetPos: THREE.Vector3,
    yaw?: number,
    pitch?: number,
    worldColliders?: THREE.Box3[]
  ): void {
    if (yaw !== undefined) this.yaw = yaw;
    if (pitch !== undefined) this.pitch = pitch;

    let desiredDist = this.normalDistance;
    let offset = this.playerOffset;
    if (this.isAiming) {
      desiredDist = this.aimDistance;
      offset = this.aimOffset;
    } else if (this.isInteriorMode) {
      desiredDist = this.interiorDistance;
      offset = this.interiorOffset;
    } else if (this.isVehicleMode) {
      desiredDist = this.vehicleDistance;
    }

    this.currentDistance = desiredDist;
    this.targetPosition.copy(targetPos).add(offset);
    this.smoothedTarget.copy(this.targetPosition);

    const cosPitch = Math.cos(this.pitch);
    const sinPitch = Math.sin(this.pitch);
    const cosYaw = Math.cos(this.yaw);
    const sinYaw = Math.sin(this.yaw);

    const camOffset = new THREE.Vector3(
      sinYaw * cosPitch * this.currentDistance,
      sinPitch * this.currentDistance,
      cosYaw * cosPitch * this.currentDistance
    );

    const desiredCamPos = this.smoothedTarget.clone().add(camOffset);

    if (worldColliders && worldColliders.length > 0) {
      const ray = new THREE.Ray(this.smoothedTarget, camOffset.clone().normalize());
      let closestDistance = this.currentDistance;

      for (const box of worldColliders) {
        const intersection = new THREE.Vector3();
        if (ray.intersectBox(box, intersection)) {
          const dist = this.smoothedTarget.distanceTo(intersection);
          if (dist < closestDistance && dist > 0.6) {
            closestDistance = Math.max(0.7, dist - 0.25);
          }
        }
      }

      desiredCamPos.copy(this.smoothedTarget).add(
        camOffset.clone().normalize().multiplyScalar(closestDistance)
      );
    }

    this.camera.position.copy(desiredCamPos);
    this.cameraLookAt.copy(this.smoothedTarget);
    this.camera.lookAt(this.cameraLookAt);
  }

  public getForward(): THREE.Vector3 {
    const fwd = new THREE.Vector3();
    this.camera.getWorldDirection(fwd);
    fwd.y = 0;
    fwd.normalize();
    return fwd;
  }

  public getRight(): THREE.Vector3 {
    const fwd = this.getForward();
    return new THREE.Vector3(-fwd.z, 0, fwd.x);
  }
}
