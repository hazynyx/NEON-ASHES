import * as THREE from 'three';
import { Player } from '../player/Player.ts';
import { InputManager } from '../core/InputManager.ts';
import { EventBus } from '../core/EventBus.ts';

export interface NPCData {
  id: string;
  name: string;
  isStoryNPC: boolean;
  position: THREE.Vector3;
  heading: number;
  dialogue?: Array<{ speaker: string; text: string }>;
}

export type NPCScheduleRole = 'commuter' | 'dockworker' | 'shopkeeper' | 'night_shift';

export class NPC {
  public mesh: THREE.Group;
  public data: NPCData;
  public position: THREE.Vector3;
  public velocity: THREE.Vector3 = new THREE.Vector3();
  public isFleeing: boolean = false;
  public fleeTimer: number = 0;
  public scheduleRole: NPCScheduleRole;
  public currentActivity: string = 'Patrolling';
  private scheduleSpeedMult: number = 1.0;

  // Limbs for walking
  private leftLeg!: THREE.Group;
  private rightLeg!: THREE.Group;
  private leftArm?: THREE.Group;
  private rightArm?: THREE.Group;
  private animTimer: number = 0;

  constructor(scene: THREE.Scene, data: NPCData) {
    this.data = data;
    this.position = data.position.clone();
    const roles: NPCScheduleRole[] = ['commuter', 'dockworker', 'shopkeeper', 'night_shift'];
    const hash = data.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    this.scheduleRole = roles[hash % roles.length];

    this.mesh = new THREE.Group();
    this.buildNPCMesh();
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = data.heading;
    scene.add(this.mesh);

    // Tag for bullet hit detection
    (this.mesh as any).isNPC = true;
    (this.mesh as any).npcEntity = this;
  }

  private buildNPCMesh(): void {
    if (this.data.id === 'jonah_reyes') {
      this.buildJonahMesh();
      return;
    }
    if (this.data.id === 'detective_ward') {
      this.buildWardMesh();
      return;
    }
    if (this.data.id === 'nora_kess') {
      this.buildNoraMesh();
      return;
    }
    if (this.data.id === 'vincent_drake') {
      this.buildDrakeMesh();
      return;
    }
    if (this.data.id === 'damien_cross') {
      this.buildCrossMesh();
      return;
    }
    if (this.data.id === 'chief_harlan') {
      this.buildHarlanMesh();
      return;
    }
    if (this.data.id === 'lena_voss') {
      this.buildLenaMesh();
      return;
    }
    if (this.data.id === 'mara_vale') {
      this.buildMaraMesh();
      return;
    }

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd2a078 });
    const clothesColors = [0x334155, 0x475569, 0x64748b, 0x1e293b, 0x581c87];
    const clothCol = this.data.isStoryNPC
      ? 0x854d0e // Brown/gold cardigan for neighbor Mrs. Gable
      : clothesColors[Math.floor(Math.random() * clothesColors.length)];

    const clothMat = new THREE.MeshStandardMaterial({ color: clothCol });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.28), clothMat);
    torso.position.y = 1.1;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skinMat);
    head.position.y = 1.62;
    head.castShadow = true;
    this.mesh.add(head);

    // Hair
    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.1, 0.28),
      new THREE.MeshStandardMaterial({ color: this.data.isStoryNPC ? 0x94a3b8 : 0x1c1917 })
    );
    hair.position.y = 1.74;
    this.mesh.add(hair);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.18, 0.7, 0.18);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.15, 0.7, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
    leftLegMesh.position.y = -0.35;
    this.leftLeg.add(leftLegMesh);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.15, 0.7, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
    rightLegMesh.position.y = -0.35;
    this.rightLeg.add(rightLegMesh);
    this.mesh.add(this.rightLeg);
  }

  private buildJonahMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd2a078, roughness: 0.8 });
    const coverallMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.75, metalness: 0.2 }); // Dark navy mechanic coveralls
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 }); // Heavy brown leather toolbelt
    const bootsMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }); // Steel-toe boots
    const toolMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 }); // Chrome vanadium steel
    const capMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 }); // Grey shop cap
    const badgeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }); // Amber name badge

    // 1. Torso (Mechanic Coveralls)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.3), coverallMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Embroidered "JONAH" name patch on left breast
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.02), badgeMat);
    patch.position.set(-0.16, 1.28, 0.16);
    this.mesh.add(patch);

    // Heavy Leather Toolbelt with pockets
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.34), beltMat);
    belt.position.y = 0.78;
    this.mesh.add(belt);

    // Hanging socket wrench on belt loop
    const hangingWrench = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), toolMat);
    hangingWrench.position.set(-0.24, 0.72, 0.18);
    hangingWrench.rotation.z = -0.2;
    this.mesh.add(hangingWrench);

    // 2. Head with Stubble & Mechanic Cap
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.66;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.26), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    // Mechanic baseball cap
    const capDome = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.28), capMat);
    capDome.position.y = 0.14;
    headGroup.add(capDome);

    const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.14), capMat);
    capVisor.position.set(0, 0.1, 0.18);
    headGroup.add(capVisor);

    this.mesh.add(headGroup);

    // 3. Arms
    const armGeo = new THREE.BoxGeometry(0.18, 0.65, 0.18);

    // Left Arm (hanging at side)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.38, 1.4, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, coverallMat);
    leftArmMesh.position.y = -0.3;
    leftArmMesh.castShadow = true;
    leftArm.add(leftArmMesh);
    const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), skinMat);
    leftHand.position.y = -0.65;
    leftArm.add(leftHand);
    this.mesh.add(leftArm);

    // Right Arm (raised forward holding heavy torque wrench)
    const rightArm = new THREE.Group();
    rightArm.position.set(0.38, 1.4, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, coverallMat);
    rightArmMesh.position.y = -0.3;
    rightArmMesh.rotation.x = -0.6; // Angled forward
    rightArmMesh.castShadow = true;
    rightArm.add(rightArmMesh);

    const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), skinMat);
    rightHand.position.set(0, -0.6, 0.15);
    rightArm.add(rightHand);

    // Heavy-Duty Torque Wrench
    const wrenchShaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), toolMat);
    wrenchShaft.position.set(0, -0.55, 0.25);
    wrenchShaft.rotation.x = 0.5;
    rightArm.add(wrenchShaft);

    const wrenchHead = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), toolMat);
    wrenchHead.position.set(0, -0.38, 0.35);
    rightArm.add(wrenchHead);

    this.mesh.add(rightArm);

    // 4. Legs with Knee Patches & Work Boots
    const legGeo = new THREE.BoxGeometry(0.2, 0.7, 0.2);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.16, 0.7, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, coverallMat);
    leftLegMesh.position.y = -0.35;
    this.leftLeg.add(leftLegMesh);
    const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.28), bootsMat);
    leftBoot.position.set(0, -0.68, 0.04);
    this.leftLeg.add(leftBoot);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.16, 0.7, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, coverallMat);
    rightLegMesh.position.y = -0.35;
    this.rightLeg.add(rightLegMesh);
    const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.28), bootsMat);
    rightBoot.position.set(0, -0.68, 0.04);
    this.rightLeg.add(rightBoot);
    this.mesh.add(this.rightLeg);
  }

  private buildNoraMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9b391 });
    const blazerMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.25 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.5 });
    const slacksMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8 });

    // Torso (charcoal corporate blazer + teal inner layer)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.25), blazerMat);
    torso.position.y = 1.1;
    torso.castShadow = true;
    this.mesh.add(torso);

    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.04), shirtMat);
    badge.position.set(0, 1.18, 0.13);
    this.mesh.add(badge);

    // Head & Hair
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), skinMat);
    head.position.y = 1.6;
    head.castShadow = true;
    this.mesh.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.22, 0.27), hairMat);
    hair.position.set(0, 1.69, -0.02);
    this.mesh.add(hair);

    // Arms & Legs
    const armGeo = new THREE.BoxGeometry(0.13, 0.56, 0.14);
    const leftArm = new THREE.Mesh(armGeo, blazerMat);
    leftArm.position.set(-0.3, 1.1, 0);
    this.mesh.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, blazerMat);
    rightArm.position.set(0.3, 1.1, 0.06);
    rightArm.rotation.x = -0.35;
    this.mesh.add(rightArm);

    // Handheld diagnostic tablet in right hand
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.04, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
    );
    tablet.position.set(0.3, 0.96, 0.28);
    this.mesh.add(tablet);

    const legGeo = new THREE.BoxGeometry(0.18, 0.72, 0.19);
    const leftLeg = new THREE.Mesh(legGeo, slacksMat);
    leftLeg.position.set(-0.12, 0.38, 0);
    this.mesh.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, slacksMat);
    rightLeg.position.set(0.12, 0.38, 0);
    this.mesh.add(rightLeg);
  }

  private buildDrakeMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xcfa382 });
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.38, metalness: 0.2 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7 }); // Silver temples

    // Tailored double-breasted jacket
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.28), suitMat);
    torso.position.y = 1.1;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Crisp white shirt collar + crimson silk tie
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.32, 0.04), shirtMat);
    shirt.position.set(0, 1.24, 0.14);
    this.mesh.add(shirt);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.05), crimsonMat);
    tie.position.set(0, 1.18, 0.15);
    this.mesh.add(tie);

    // Crimson pocket square
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), crimsonMat);
    pocket.position.set(-0.15, 1.24, 0.15);
    this.mesh.add(pocket);

    // Head & swept silver-dark hair
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skinMat);
    head.position.y = 1.62;
    head.castShadow = true;
    this.mesh.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), hairMat);
    hair.position.set(0, 1.76, -0.01);
    this.mesh.add(hair);

    // Arms (composed, relaxed stance)
    const armGeo = new THREE.BoxGeometry(0.14, 0.58, 0.15);
    const leftArm = new THREE.Mesh(armGeo, suitMat);
    leftArm.position.set(-0.33, 1.09, 0.02);
    this.mesh.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, suitMat);
    rightArm.position.set(0.33, 1.09, 0.02);
    this.mesh.add(rightArm);

    // Slacks & polished shoes
    const legGeo = new THREE.BoxGeometry(0.19, 0.72, 0.2);
    const leftLeg = new THREE.Mesh(legGeo, suitMat);
    leftLeg.position.set(-0.13, 0.38, 0);
    this.mesh.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, suitMat);
    rightLeg.position.set(0.13, 0.38, 0);
    this.mesh.add(rightLeg);
  }

  private buildCrossMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc9a084 });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.48, metalness: 0.25 });
    const turtleneckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });

    // Long slate-black trench overcoat
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.78, 0.3), coatMat);
    torso.position.y = 1.08;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Lower coat tails
    const coatTail = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.26), coatMat);
    coatTail.position.y = 0.56;
    this.mesh.add(coatTail);

    // High turtleneck collar
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.22), turtleneckMat);
    collar.position.set(0, 1.46, 0.02);
    this.mesh.add(collar);

    // Subtle crimson lapel pin
    const pin = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    pin.position.set(0.14, 1.3, 0.16);
    this.mesh.add(pin);

    // Head, dark hair, red glowing earpiece
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skinMat);
    head.position.y = 1.64;
    head.castShadow = true;
    this.mesh.add(head);

    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), hairMat);
    hair.position.set(0, 1.78, -0.01);
    this.mesh.add(hair);

    const earpiece = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.08, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    earpiece.position.set(-0.15, 1.64, 0.02);
    this.mesh.add(earpiece);

    // Arms & leather gloves
    const armGeo = new THREE.BoxGeometry(0.15, 0.56, 0.15);
    const leftArm = new THREE.Mesh(armGeo, coatMat);
    leftArm.position.set(-0.34, 1.08, 0);
    this.mesh.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, coatMat);
    rightArm.position.set(0.34, 1.08, 0.04);
    this.mesh.add(rightArm);

    const gloveGeo = new THREE.BoxGeometry(0.14, 0.12, 0.14);
    const lg = new THREE.Mesh(gloveGeo, gloveMat);
    lg.position.set(-0.34, 0.78, 0);
    this.mesh.add(lg);
    const rg = new THREE.Mesh(gloveGeo, gloveMat);
    rg.position.set(0.34, 0.78, 0.04);
    this.mesh.add(rg);

    // Trousers
    const legGeo = new THREE.BoxGeometry(0.19, 0.72, 0.2);
    const leftLeg = new THREE.Mesh(legGeo, gloveMat);
    leftLeg.position.set(-0.13, 0.36, 0);
    this.mesh.add(leftLeg);
    const rightLeg = new THREE.Mesh(legGeo, gloveMat);
    rightLeg.position.set(0.13, 0.36, 0);
    this.mesh.add(rightLeg);
  }

  private buildHarlanMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xc9a082, roughness: 0.75 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x0b1628, roughness: 0.52, metalness: 0.15 }); // VCPD dress navy
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.3, metalness: 0.45 }); // Glossy visor & oxfords
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 }); // Command brass
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 }); // Silver-grey sides
    const ribbonRed = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const ribbonBlue = new THREE.MeshBasicMaterial({ color: 0x2563eb });

    // Dress tunic torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.3), navyMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Lower tunic skirt / waist belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.32), darkTrimMat);
    belt.position.y = 0.76;
    this.mesh.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.04), goldMat);
    buckle.position.set(0, 0.76, 0.17);
    this.mesh.add(buckle);

    // White shirt collar & dark dress tie
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.05), shirtMat);
    shirtV.position.set(0, 1.38, 0.16);
    this.mesh.add(shirtV);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.04), tieMat);
    tie.position.set(0, 1.29, 0.18);
    this.mesh.add(tie);

    // Gold shoulder epaulettes (Chief 4-star command bars)
    const epauletteGeo = new THREE.BoxGeometry(0.18, 0.05, 0.14);
    const leftEp = new THREE.Mesh(epauletteGeo, goldMat);
    leftEp.position.set(-0.24, 1.5, 0);
    this.mesh.add(leftEp);
    const rightEp = new THREE.Mesh(epauletteGeo, goldMat);
    rightEp.position.set(0.24, 1.5, 0);
    this.mesh.add(rightEp);

    // Gold Chief Shield Badge (left chest) & service ribbons (right chest)
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.03), goldMat);
    badge.position.set(-0.17, 1.3, 0.16);
    this.mesh.add(badge);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.025), ribbonBlue);
    r1.position.set(0.16, 1.33, 0.16);
    this.mesh.add(r1);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.025), ribbonRed);
    r2.position.set(0.16, 1.29, 0.16);
    this.mesh.add(r2);

    // Double-breasted brass buttons
    const btnGeo = new THREE.BoxGeometry(0.035, 0.035, 0.03);
    for (const bx of [-0.09, 0.09]) {
      for (const by of [1.12, 0.96]) {
        const btn = new THREE.Mesh(btnGeo, goldMat);
        btn.position.set(bx, by, 0.16);
        this.mesh.add(btn);
      }
    }

    // Head & silver temples
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.28, 0.26), skinMat);
    head.position.y = 1.65;
    head.castShadow = true;
    this.mesh.add(head);

    const sideHairGeo = new THREE.BoxGeometry(0.05, 0.12, 0.22);
    const leftHair = new THREE.Mesh(sideHairGeo, hairMat);
    leftHair.position.set(-0.14, 1.68, -0.02);
    this.mesh.add(leftHair);
    const rightHair = new THREE.Mesh(sideHairGeo, hairMat);
    rightHair.position.set(0.14, 1.68, -0.02);
    this.mesh.add(rightHair);

    // Peaked police-chief cap (crown + gold braid band + crest + glossy visor)
    const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.32), navyMat);
    capCrown.position.set(0, 1.84, 0.01);
    this.mesh.add(capCrown);
    const capBand = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.05, 0.31), goldMat);
    capBand.position.set(0, 1.77, 0);
    this.mesh.add(capBand);
    const capCrest = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.03), goldMat);
    capCrest.position.set(0, 1.84, 0.175);
    this.mesh.add(capCrest);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.16), darkTrimMat);
    visor.position.set(0, 1.755, 0.2);
    this.mesh.add(visor);

    // Arms with gold cuff stripes
    const armGeo = new THREE.BoxGeometry(0.17, 0.6, 0.17);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.37, 1.4, 0);
    const la = new THREE.Mesh(armGeo, navyMat);
    la.position.y = -0.28;
    la.castShadow = true;
    this.leftArm.add(la);
    const lc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.18), goldMat);
    lc.position.y = -0.5;
    this.leftArm.add(lc);
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.37, 1.4, 0);
    const ra = new THREE.Mesh(armGeo, navyMat);
    ra.position.y = -0.28;
    ra.castShadow = true;
    this.rightArm.add(ra);
    const rc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.18), goldMat);
    rc.position.y = -0.5;
    this.rightArm.add(rc);
    this.mesh.add(this.rightArm);

    // Trousers with subtle gold command stripe & polished shoes
    const legGeo = new THREE.BoxGeometry(0.2, 0.68, 0.22);
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.14, 0.68, 0);
    const ll = new THREE.Mesh(legGeo, navyMat);
    ll.position.y = -0.34;
    this.leftLeg.add(ll);
    const ls = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.66, 0.04), goldMat);
    ls.position.set(-0.105, -0.34, 0);
    this.leftLeg.add(ls);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.11, 0.26), darkTrimMat);
    lShoe.position.set(0, -0.66, 0.04);
    this.leftLeg.add(lShoe);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.14, 0.68, 0);
    const rl = new THREE.Mesh(legGeo, navyMat);
    rl.position.y = -0.34;
    this.rightLeg.add(rl);
    const rs = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.66, 0.04), goldMat);
    rs.position.set(0.105, -0.34, 0);
    this.rightLeg.add(rs);
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.11, 0.26), darkTrimMat);
    rShoe.position.set(0, -0.66, 0.04);
    this.rightLeg.add(rShoe);
    this.mesh.add(this.rightLeg);
  }

  private buildLenaMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4ab8e, roughness: 0.75 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x5b1d2e, roughness: 0.5, metalness: 0.15 }); // Burgundy leather jacket
    const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 });
    const jeansMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x2b1b17, roughness: 0.65 }); // Dark chestnut
    const bagMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.7 });
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });

    // Torso (burgundy cropped leather jacket + dark knit center)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.64, 0.26), jacketMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    this.mesh.add(torso);

    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.52, 0.05), sweaterMat);
    inner.position.set(0, 1.14, 0.13);
    this.mesh.add(inner);

    // Silver pendant
    const pendant = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.03), silverMat);
    pendant.position.set(0, 1.34, 0.16);
    this.mesh.add(pendant);

    // Crossbody satchel strap & small data pouch
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.68, 0.28), bagMat);
    strap.position.set(0.04, 1.08, 0);
    strap.rotation.z = -0.35;
    this.mesh.add(strap);

    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.1), bagMat);
    pouch.position.set(-0.26, 0.82, 0.04);
    this.mesh.add(pouch);

    // Head & shoulder-length dark chestnut hair
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.27, 0.25), skinMat);
    head.position.y = 1.6;
    head.castShadow = true;
    this.mesh.add(head);

    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), hairMat);
    hairTop.position.set(0, 1.73, -0.01);
    this.mesh.add(hairTop);

    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.12), hairMat);
    hairBack.position.set(0, 1.54, -0.11);
    this.mesh.add(hairBack);

    const sideHairGeo = new THREE.BoxGeometry(0.06, 0.28, 0.14);
    const lh = new THREE.Mesh(sideHairGeo, hairMat);
    lh.position.set(-0.14, 1.56, -0.02);
    this.mesh.add(lh);
    const rh = new THREE.Mesh(sideHairGeo, hairMat);
    rh.position.set(0.14, 1.56, -0.02);
    this.mesh.add(rh);

    // Arms
    const armGeo = new THREE.BoxGeometry(0.14, 0.56, 0.14);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.3, 1.38, 0);
    const la = new THREE.Mesh(armGeo, jacketMat);
    la.position.y = -0.26;
    la.castShadow = true;
    this.leftArm.add(la);
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.3, 1.38, 0);
    const ra = new THREE.Mesh(armGeo, jacketMat);
    ra.position.y = -0.26;
    ra.castShadow = true;
    this.rightArm.add(ra);
    this.mesh.add(this.rightArm);

    // Legs & boots
    const legGeo = new THREE.BoxGeometry(0.17, 0.68, 0.19);
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.12, 0.68, 0);
    const ll = new THREE.Mesh(legGeo, jeansMat);
    ll.position.y = -0.34;
    this.leftLeg.add(ll);
    const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.23), bootMat);
    lBoot.position.set(0, -0.64, 0.03);
    this.leftLeg.add(lBoot);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.12, 0.68, 0);
    const rl = new THREE.Mesh(legGeo, jeansMat);
    rl.position.y = -0.34;
    this.rightLeg.add(rl);
    const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.23), bootMat);
    rBoot.position.set(0, -0.64, 0.03);
    this.rightLeg.add(rBoot);
    this.mesh.add(this.rightLeg);
  }

  private buildMaraMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd1a486, roughness: 0.75 });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x8a6d4b, roughness: 0.65 }); // Camel reporter trench
    const blouseMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.55 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5 });
    const slacksMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.8 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b241c, roughness: 0.65 }); // Auburn-brown bob
    const padMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 });
    const badgeAccent = new THREE.MeshBasicMaterial({ color: 0xe58e26 }); // Chronicle amber press badge

    // Trench torso & lower skirt
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), coatMat);
    torso.position.y = 1.12;
    torso.castShadow = true;
    this.mesh.add(torso);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.28), coatMat);
    skirt.position.y = 0.64;
    this.mesh.add(skirt);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.3), beltMat);
    belt.position.y = 0.84;
    this.mesh.add(belt);

    // Ivory blouse V-cut
    const blouse = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.05), blouseMat);
    blouse.position.set(0, 1.32, 0.145);
    this.mesh.add(blouse);

    // Vespera Chronicle PRESS badge lanyard on left chest
    const pressCard = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.03), padMat);
    pressCard.position.set(-0.14, 1.24, 0.155);
    this.mesh.add(pressCard);
    const pressStripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.035), badgeAccent);
    pressStripe.position.set(-0.14, 1.28, 0.16);
    this.mesh.add(pressStripe);

    // Reporter satchel on left hip
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.12), beltMat);
    bag.position.set(-0.28, 0.82, 0);
    this.mesh.add(bag);

    // Head & swept bob hair
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.27, 0.25), skinMat);
    head.position.y = 1.6;
    head.castShadow = true;
    this.mesh.add(head);

    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), hairMat);
    hairTop.position.set(0, 1.73, -0.01);
    this.mesh.add(hairTop);

    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.12), hairMat);
    hairBack.position.set(0, 1.6, -0.11);
    this.mesh.add(hairBack);

    const bobGeo = new THREE.BoxGeometry(0.06, 0.22, 0.18);
    const lb = new THREE.Mesh(bobGeo, hairMat);
    lb.position.set(-0.14, 1.6, -0.02);
    this.mesh.add(lb);
    const rb = new THREE.Mesh(bobGeo, hairMat);
    rb.position.set(0.14, 1.6, -0.02);
    this.mesh.add(rb);

    // Arms (right hand holds reporter notepad)
    const armGeo = new THREE.BoxGeometry(0.14, 0.56, 0.14);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.31, 1.38, 0);
    const la = new THREE.Mesh(armGeo, coatMat);
    la.position.y = -0.26;
    la.castShadow = true;
    this.leftArm.add(la);
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.31, 1.38, 0);
    const ra = new THREE.Mesh(armGeo, coatMat);
    ra.position.y = -0.26;
    ra.castShadow = true;
    this.rightArm.add(ra);
    const notepad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.16), padMat);
    notepad.position.set(0, -0.52, 0.1);
    this.rightArm.add(notepad);
    this.mesh.add(this.rightArm);

    // Legs & low boots
    const legGeo = new THREE.BoxGeometry(0.17, 0.66, 0.19);
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.12, 0.66, 0);
    const ll = new THREE.Mesh(legGeo, slacksMat);
    ll.position.y = -0.33;
    this.leftLeg.add(ll);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.23), beltMat);
    lShoe.position.set(0, -0.63, 0.03);
    this.leftLeg.add(lShoe);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.12, 0.66, 0);
    const rl = new THREE.Mesh(legGeo, slacksMat);
    rl.position.y = -0.33;
    this.rightLeg.add(rl);
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.23), beltMat);
    rShoe.position.set(0, -0.63, 0.03);
    this.rightLeg.add(rShoe);
    this.mesh.add(this.rightLeg);
  }

  private buildWardMesh(): void {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd2a078, roughness: 0.8 });
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0.1 }); // Noir dark navy overcoat
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 }); // White dress shirt
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }); // Crimson tie
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }); // Charcoal suit trousers
    const shoesMat = new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.3, metalness: 0.4 }); // Polished oxfords
    const badgeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 }); // Gold IA shield

    // 1. Torso & Overcoat
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.74, 0.3), coatMat);
    torso.position.y = 1.15;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Trench coat lower flap
    const coatFlap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.32), coatMat);
    coatFlap.position.y = 0.65;
    this.mesh.add(coatFlap);

    // Shirt & Tie V-cut
    const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 0.05), shirtMat);
    shirtV.position.set(0, 1.35, 0.16);
    this.mesh.add(shirtV);

    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.04), tieMat);
    tie.position.set(0, 1.25, 0.18);
    this.mesh.add(tie);

    // Gold IA Detective Shield Badge on left chest
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.03), badgeMat);
    badge.position.set(-0.16, 1.32, 0.17);
    this.mesh.add(badge);

    // 2. Head & Fedora Hat
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skinMat);
    head.position.y = 1.64;
    head.castShadow = true;
    this.mesh.add(head);

    // Fedora Brim
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 16), coatMat);
    brim.position.y = 1.76;
    this.mesh.add(brim);

    // Fedora Crown
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.28), coatMat);
    crown.position.y = 1.86;
    this.mesh.add(crown);

    // 3. Arms
    const armGeo = new THREE.BoxGeometry(0.18, 0.64, 0.18);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.38, 1.4, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, coatMat);
    leftArmMesh.position.y = -0.3;
    leftArmMesh.castShadow = true;
    this.leftArm.add(leftArmMesh);
    this.mesh.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.38, 1.4, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, coatMat);
    rightArmMesh.position.y = -0.3;
    rightArmMesh.castShadow = true;
    this.rightArm.add(rightArmMesh);
    this.mesh.add(this.rightArm);

    // 4. Legs & Shoes
    const legGeo = new THREE.BoxGeometry(0.22, 0.68, 0.24);
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.15, 0.7, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
    leftLegMesh.position.y = -0.35;
    this.leftLeg.add(leftLegMesh);
    const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.28), shoesMat);
    leftShoe.position.set(0, -0.68, 0.04);
    this.leftLeg.add(leftShoe);
    this.mesh.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.15, 0.7, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
    rightLegMesh.position.y = -0.35;
    this.rightLeg.add(rightLegMesh);
    const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.28), shoesMat);
    rightShoe.position.set(0, -0.68, 0.04);
    this.rightLeg.add(rightShoe);
    this.mesh.add(this.rightLeg);
  }

  public applySchedule(timeOfDay: number): void {
    if (this.data.isStoryNPC) {
      this.currentActivity = 'Stationed';
      this.scheduleSpeedMult = 0;
      return;
    }
    const isNight = timeOfDay < 6 || timeOfDay >= 22;
    const isRush = (timeOfDay >= 7 && timeOfDay < 10) || (timeOfDay >= 17 && timeOfDay < 20);
    if (this.scheduleRole === 'night_shift') {
      this.currentActivity = isNight ? 'Night Shift' : 'Off-Duty';
      this.scheduleSpeedMult = isNight ? 1.15 : 0.7;
    } else if (this.scheduleRole === 'dockworker') {
      this.currentActivity = timeOfDay >= 6 && timeOfDay < 18 ? 'Harbor Shift' : 'Heading Home';
      this.scheduleSpeedMult = timeOfDay >= 6 && timeOfDay < 18 ? 1.05 : 0.85;
    } else if (this.scheduleRole === 'shopkeeper') {
      this.currentActivity = timeOfDay >= 8 && timeOfDay < 21 ? 'Errands' : 'Closed';
      this.scheduleSpeedMult = isNight ? 0.65 : 0.95;
    } else {
      this.currentActivity = isRush ? 'Commuting' : isNight ? 'Late Walk' : 'Day Walk';
      this.scheduleSpeedMult = isRush ? 1.25 : isNight ? 0.75 : 1.0;
    }
  }

  public update(deltaTime: number): void {
    if (this.isFleeing) {
      this.fleeTimer -= deltaTime;
      if (this.fleeTimer <= 0) {
        this.isFleeing = false;
        this.velocity.set(0, 0, 0);
      } else {
        // Run away in direction
        this.position.addScaledVector(this.velocity, deltaTime);
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = Math.atan2(this.velocity.x, this.velocity.z);

        // Animate legs running
        this.animTimer += deltaTime * 12;
        this.leftLeg.rotation.x = Math.sin(this.animTimer) * 0.7;
        this.rightLeg.rotation.x = -Math.sin(this.animTimer) * 0.7;
        return;
      }
    }

    // Story NPCs stay stationary to talk
    if (this.data.isStoryNPC) {
      return;
    }

    // Ambient Sidewalk Pedestrian Patrol (scaled by daily schedule)
    this.animTimer += deltaTime * 5.5 * this.scheduleSpeedMult;
    const walkSpeed = 1.35 * this.scheduleSpeedMult; // ~3 mph walking speed scaled by schedule
    const forwardX = Math.sin(this.mesh.rotation.y) * walkSpeed * deltaTime;
    const forwardZ = Math.cos(this.mesh.rotation.y) * walkSpeed * deltaTime;

    this.position.x += forwardX;
    this.position.z += forwardZ;
    this.mesh.position.copy(this.position);

    // Leg swinging animation
    this.leftLeg.rotation.x = Math.sin(this.animTimer) * 0.45;
    this.rightLeg.rotation.x = -Math.sin(this.animTimer) * 0.45;

    // Turn around at patrol limits
    this.patrolDistance += walkSpeed * deltaTime;
    if (this.patrolDistance > 24.0) {
      this.patrolDistance = 0;
      this.mesh.rotation.y += Math.PI; // Turn around 180 degrees
    }
  }

  private patrolDistance: number = 0;

  public scare(fromPos: THREE.Vector3): void {
    if (this.data.isStoryNPC) return;
    this.isFleeing = true;
    this.fleeTimer = 5.0; // Flee for 5s
    const fleeDir = this.position.clone().sub(fromPos);
    fleeDir.y = 0;
    fleeDir.normalize().multiplyScalar(4.5); // Run speed
    this.velocity.copy(fleeDir);
  }
}

export class NPCManager {
  public npcs: NPC[] = [];
  public nearbyNPC: NPC | null = null;
  private scene: THREE.Scene;
  private eventBus: EventBus;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.eventBus = EventBus.getInstance();
    this.spawnNPCs();

    // Listen for gunfire to scare pedestrians
    this.eventBus.on('player:weaponFire', (data) => {
      const source = data?.position;
      this.handleGunfireScare(source instanceof THREE.Vector3 ? source : null);
    });
  }

  private spawnNPCs(): void {
    // 1. Story NPC: Mrs. Gable outside Lena's Apartment
    const mrsGable = new NPC(this.scene, {
      id: 'mrs_gable',
      name: 'Mrs. Gable',
      isStoryNPC: true,
      position: new THREE.Vector3(26, 0, -28), // Standing on sidewalk near entrance
      heading: Math.PI / 4,
      dialogue: [
        {
          speaker: 'MRS. GABLE',
          text: "Kaleb? Good heavens, child... I almost didn't recognize you. You look so much like Adrian."
        },
        {
          speaker: 'KALEB',
          text: "Mrs. Gable. I came as soon as I heard. Where is Lena? Her phone's been dead for days."
        },
        {
          speaker: 'MRS. GABLE',
          text: "Three nights ago, there was shouting in the hallway. A tall man in a dark coat was pounding on her door, demanding 'the ledger files'. Lena slipped out through the back alley."
        },
        {
          speaker: 'MRS. GABLE',
          text: "Her apartment door was left unlocked. Someone tore her place apart looking for something. Go inside and look for yourself, Kaleb. Be careful."
        }
      ]
    });
    this.npcs.push(mrsGable);

    // 2. Story NPC: Jonah Reyes at Adrian's Auto Repair garage forecourt
    const jonahReyes = new NPC(this.scene, {
      id: 'jonah_reyes',
      name: 'Jonah Reyes',
      isStoryNPC: true,
      position: new THREE.Vector3(-56, 0, 67),
      heading: Math.PI, // Facing South towards driveway
      dialogue: [
        {
          speaker: 'JONAH REYES',
          text: "Kaleb! Man, look at you... Two years in the outer counties and you still walk like you're carrying the weight of Vespera."
        },
        {
          speaker: 'KALEB',
          text: "Good to see you, Jonah. Someone tore Lena's place apart. She left a note pointing to Adrian's old safe in the shop."
        },
        {
          speaker: 'JONAH REYES',
          text: "Adrian's safe? Your old man kept that workbench locked down. But listen, Kaleb... Lena was here three nights ago asking about Adrian's old shipping clients. Some Marrow Syndicate muscle has been watching this garage ever since."
        },
        {
          speaker: 'JONAH REYES',
          text: "Hit the wall switch [E] to raise the workshop shutter. Safe's behind the Aurelia license plates on the back wall. But watch yourself."
        }
      ]
    });
    this.npcs.push(jonahReyes);

    // 3. Story NPC: Mara Vale at Southside Diner Patio
    const maraVale = new NPC(this.scene, {
      id: 'mara_vale',
      name: 'Mara Vale',
      isStoryNPC: true,
      position: new THREE.Vector3(50, 0, 34.8), // On Southside Diner patio under awning
      heading: -Math.PI / 3,
      dialogue: [
        {
          speaker: 'MARA VALE',
          text: "You're Kaleb Voss. Adrian's son. You carry yourself like him... cautious, calculating, and looking for answers."
        },
        {
          speaker: 'KALEB',
          text: "You're Mara Vale. The investigative journalist Lena trusted. What happened to my sister, Mara?"
        },
        {
          speaker: 'MARA VALE',
          text: "Lena uncovered a web of corruption. Meridian Properties isn't just redeveloping Eastline—they're executing violent forced evictions using Marrow Syndicate muscle, signed off by Councilman Vance Albright."
        },
        {
          speaker: 'MARA VALE',
          text: "Lena hid her evidence before vanishing. The crucial link is the secret acquisition agreement stored in Meridian's Central Vesper office."
        },
        {
          speaker: 'MARA VALE',
          text: "Infiltrate Meridian Properties in Central Vesper. Photograph their zoning buyout agreements from their ground-floor archive desk. Bring me the photos, and I'll unlock Lena's encrypted audio journal."
        },
        {
          speaker: 'KALEB',
          text: "Consider it done. Wait here."
        }
      ]
    });
    this.npcs.push(maraVale);

    // 4. Story NPC: Detective Marcus Ward at Eastline Freight Rail Yard
    const detWard = new NPC(this.scene, {
      id: 'detective_ward',
      name: 'Det. Marcus Ward',
      isStoryNPC: true,
      position: new THREE.Vector3(78, 0, 88),
      heading: 0,
      dialogue: [
        {
          speaker: 'DET. MARCUS WARD',
          text: "Hold it right there, Voss. Internal Affairs. Keep your hands where I can see them."
        },
        {
          speaker: 'KALEB',
          text: "Internal Affairs? The city's burning from Albright's kickbacks and you're tracking me?"
        },
        {
          speaker: 'DET. MARCUS WARD',
          text: "I've been trying to bring Albright and Drake down for two years. Adrian was my key operative on the inside."
        }
      ]
    });
    this.npcs.push(detWard);

    // 5. Story NPC: Lena Voss at Coastal Pier Overlook (Act IV — M13 The Meeting)
    const lenaVoss = new NPC(this.scene, {
      id: 'lena_voss',
      name: 'Lena Voss',
      isStoryNPC: true,
      position: new THREE.Vector3(115, 0, -158),
      heading: 0,
      dialogue: [
        {
          speaker: 'LENA VOSS',
          text: "Kaleb... I told myself you wouldn't chase me all the way back to Vespera."
        },
        {
          speaker: 'KALEB',
          text: "You vanished without a word. I tore half this city apart looking for you."
        },
        {
          speaker: 'LENA VOSS',
          text: "I had to stay off the grid to protect what Adrian left behind."
        }
      ]
    });
    this.npcs.push(lenaVoss);

    // 6. Story NPC: Damien Cross at Silver Coast Docks Hangar (Act V — M19)
    const damienCross = new NPC(this.scene, {
      id: 'damien_cross',
      name: 'Damien Cross',
      isStoryNPC: true,
      position: new THREE.Vector3(118, 0, 140),
      heading: Math.PI / 2,
      dialogue: [
        {
          speaker: 'DAMIEN CROSS',
          text: "Impressive, Voss. Most people don't make it past my Redwater cleanup crews."
        },
        {
          speaker: 'KALEB',
          text: "You signed off on my father's murder. Hand over the master keycard."
        }
      ]
    });
    this.npcs.push(damienCross);

    // 7. Story NPC: Chief M. Harlan at Vespera City Hall Plaza (Act V Grand Finale — M30)
    const chiefHarlan = new NPC(this.scene, {
      id: 'chief_harlan',
      name: 'Chief M. Harlan',
      isStoryNPC: true,
      position: new THREE.Vector3(1.8, 0, -91.2),
      heading: 0,
      dialogue: [
        {
          speaker: 'CHIEF HARLAN',
          text: "Every camera in Aurelia is pointed at these steps, Voss. Choose your next move carefully."
        },
        {
          speaker: 'KALEB',
          text: "I didn't come here to cut a deal. I came here to finish what Adrian started."
        }
      ]
    });
    this.npcs.push(chiefHarlan);

    // 8. Story NPC: Nora Kess at Kess Signal Loft (Side Arc N01)
    const noraKess = new NPC(this.scene, {
      id: 'nora_kess',
      name: 'Nora Kess',
      isStoryNPC: true,
      position: new THREE.Vector3(-125, 0, 14),
      heading: Math.PI / 2,
      dialogue: [
        {
          speaker: 'NORA KESS',
          text: "You're late, Voss. Keep your voice down — half of VSS's relays still route through this block."
        },
        {
          speaker: 'NORA KESS',
          text: "I joined Vespera Strategic Security to build clean systems. Someone high up turned them into a leash."
        }
      ]
    });
    this.npcs.push(noraKess);

    // 9. Story NPC: Vincent Drake at Drake's Waterfront Compound (M23 Broken Alliances)
    const vincentDrake = new NPC(this.scene, {
      id: 'vincent_drake',
      name: 'Vincent Drake',
      isStoryNPC: true,
      position: new THREE.Vector3(-68.2, 0, -176),
      heading: 0,
      dialogue: [
        {
          speaker: 'VINCENT DRAKE',
          text: "Everyone has a price, Mr. Voss. Most people just call theirs a principle."
        },
        {
          speaker: 'VINCENT DRAKE',
          text: "Cross wants to burn this harbor down to keep it quiet. I prefer quieter arrangements."
        }
      ]
    });
    this.npcs.push(vincentDrake);

    // 3. Ambient Pedestrians around Eastline sidewalks
    const pedestrianSpawns = [
      { pos: new THREE.Vector3(38, 0, -15), heading: 0 },
      { pos: new THREE.Vector3(22, 0, 10), heading: Math.PI },
      { pos: new THREE.Vector3(-42, 0, -30), heading: Math.PI / 2 },
      { pos: new THREE.Vector3(-42, 0, 20), heading: -Math.PI / 2 },
      { pos: new THREE.Vector3(8, 0, -80), heading: 0 },
      { pos: new THREE.Vector3(-35, 0, 85), heading: 0 }
    ];

    pedestrianSpawns.forEach((spawn, idx) => {
      const npc = new NPC(this.scene, {
        id: `ped_${idx}`,
        name: 'Citizen',
        isStoryNPC: false,
        position: spawn.pos,
        heading: spawn.heading
      });
      this.npcs.push(npc);
    });
  }

  public update(deltaTime: number, player: Player, _input: InputManager, timeOfDay: number = 19.0): void {
    this.nearbyNPC = null;
    let closestDist = 999;

    for (const npc of this.npcs) {
      npc.applySchedule(timeOfDay);
      npc.update(deltaTime);

      if (!player.isInVehicle) {
        const dist = player.position.distanceTo(npc.position);
        const maxDist = npc.data.isStoryNPC ? 3.8 : 2.5;
        if (dist < maxDist && dist < closestDist) {
          closestDist = dist;
          this.nearbyNPC = npc;
        }
      }
    }
  }

  private handleGunfireScare(source: THREE.Vector3 | null): void {
    this.npcs.forEach(npc => {
      if (!npc.data.isStoryNPC) {
        npc.scare(source || npc.position.clone().add(new THREE.Vector3(0, 0, 1)));
      }
    });
  }
}
