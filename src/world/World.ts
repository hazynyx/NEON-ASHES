import * as THREE from 'three';
import { ApartmentInterior } from './ApartmentInterior.ts';
import {
  createSignTexture,
  getBuildingFacadeTextures,
  getGroundGlowTexture,
  getProceduralTextures,
  getWaterRippleTexture
} from '../rendering/ProceduralTextures.ts';

export interface WorldPOI {
  id: string;
  name: string;
  position: THREE.Vector3;
  type: 'apartment' | 'garage' | 'docks' | 'store' | 'diner' | 'office';
}

export class World {
  public scene: THREE.Scene;
  public colliders: THREE.Box3[] = [];
  public pois: WorldPOI[] = [];
  public apartmentInterior: ApartmentInterior;
  
  // Roads and buildings data for minimap
  public roads: Array<{ x1: number; z1: number; x2: number; z2: number; width: number }> = [];
  public buildingRects: Array<{ x: number; z: number; w: number; d: number }> = [];

  // Key story building positions
  public lenaApartmentPos: THREE.Vector3 = new THREE.Vector3(30, 0, -45);
  public adrianGaragePos: THREE.Vector3 = new THREE.Vector3(-60, 0, 50);
  public pier19Pos: THREE.Vector3 = new THREE.Vector3(65, 0, -180);
  public warehouseEntrancePos: THREE.Vector3 = new THREE.Vector3(85, 0, -156);
  public warehouseDeskPos: THREE.Vector3 = new THREE.Vector3(92, 0, -178);
  public warehouseLockerPos: THREE.Vector3 = new THREE.Vector3(78, 0, -180);

  // Southside Diner (Mara Vale meeting location) & Meridian Properties HQ
  // southsideDinerPos is the walkable patio/story trigger; the diner building
  // itself is centered 11m north of it.
  public southsideDinerPos: THREE.Vector3 = new THREE.Vector3(50, 0, 34.8);
  public southsideDinerBuildingPos: THREE.Vector3 = new THREE.Vector3(50, 0, 46);
  public meridianOfficePos: THREE.Vector3 = new THREE.Vector3(0, 0, -160);
  public meridianDeskPos: THREE.Vector3 = new THREE.Vector3(0, 0, -164);

  // Mission M06: BAD BUSINESS locations
  public redevelopmentSitePos: THREE.Vector3 = new THREE.Vector3(45, 0, -100);
  public contractorMeetingPos: THREE.Vector3 = new THREE.Vector3(72, 0, -118);
  public shellOfficePos: THREE.Vector3 = new THREE.Vector3(-25, 0, -140);

  // Mission M07: OLD FRIENDS location
  public harborDepotPos: THREE.Vector3 = new THREE.Vector3(30, 0, -145);

  // Mission M08: PAPER TRAIL locations
  public financeOfficePos: THREE.Vector3 = new THREE.Vector3(-35, 0, -135);
  public financeArchivePos: THREE.Vector3 = new THREE.Vector3(-38, 0, -140);
  public financeTerminalPos: THREE.Vector3 = new THREE.Vector3(-33, 0, -142);

  // Mission M09: NIGHT SHIFT locations
  public vssFacilityPos: THREE.Vector3 = new THREE.Vector3(-120, 0, -80);
  public vssTerminalPos: THREE.Vector3 = new THREE.Vector3(-125, 0, -95);
  public vssCCTVPos: THREE.Vector3 = new THREE.Vector3(-122, 0, -98);

  // Mission M10: WARD locations
  public railYardPos: THREE.Vector3 = new THREE.Vector3(75, 0, 85);
  public detectiveWardPos: THREE.Vector3 = new THREE.Vector3(78, 0, 88);

  // Mission M11: BROADCAST locations (VBN Broadcast Relay Station on East Ridge)
  public vbnStationPos: THREE.Vector3 = new THREE.Vector3(128, 0, -25);
  public vbnUplinkPos: THREE.Vector3 = new THREE.Vector3(128, 0, -22);
  public vbnMonitorPos: THREE.Vector3 = new THREE.Vector3(132, 0, -25);
  private vbnBeaconLight: THREE.PointLight | null = null;
  private vbnBeaconTimer: number = 0;

  // Mission M12: ENDGAME // SHOWDOWN locations (Drake's Waterfront Compound)
  public drakeCompoundPos: THREE.Vector3 = new THREE.Vector3(-70, 0, -175);
  public drakeHelipadPos: THREE.Vector3 = new THREE.Vector3(-70, 0, -175);
  private helipadLights: THREE.PointLight[] = [];

  // Side Mission J01: RUNNING ON EMPTY location
  public chopBayPos: THREE.Vector3 = new THREE.Vector3(-125, 0, 85);

  // Mission M13: THE MEETING locations (Act IV — Coastal Pier Overlook)
  public overlookPos: THREE.Vector3 = new THREE.Vector3(115, 0, -155);
  public lenaMeetingPos: THREE.Vector3 = new THREE.Vector3(115, 0, -158);

  // Mission M14: REDWATER VAULT locations (Act IV — South Waterfront)
  public redwaterPos: THREE.Vector3 = new THREE.Vector3(0, 0, 145);
  public redwaterTerminalPos: THREE.Vector3 = new THREE.Vector3(0, 0, 148);

  // Mission M15: NORTH HEIGHTS locations (Act IV — Directorate HQ)
  public northHeightsPos: THREE.Vector3 = new THREE.Vector3(-100, 0, -150);
  public crossTerminalPos: THREE.Vector3 = new THREE.Vector3(-100, 0, -153);

  // Mission M16: BLACKOUT locations (Silver Coast Relay Substation)
  public substationPos: THREE.Vector3 = new THREE.Vector3(130, 0, 55);
  public commsConsolePos: THREE.Vector3 = new THREE.Vector3(130, 0, 55);

  // Mission M17: PRECINCT 09 locations (VCPD Evidence Annex)
  public precinctPos: THREE.Vector3 = new THREE.Vector3(-55, 0, -90);
  public evidenceVaultPos: THREE.Vector3 = new THREE.Vector3(-55, 0, -92);

  // Mission M19: CROSSING THE LINE locations (Silver Coast Hangar)
  public hangarPos: THREE.Vector3 = new THREE.Vector3(115, 0, 140);
  public crossDeskPos: THREE.Vector3 = new THREE.Vector3(118, 0, 140);

  // Mission M20: LAST LIGHT locations (Vespera City Hall Memorial Plaza)
  public cityHallPos: THREE.Vector3 = new THREE.Vector3(0, 0, -95);
  public cityHallPodiumPos: THREE.Vector3 = new THREE.Vector3(0, 0, -92);

  // Side Mission N01: GHOST HARDWARE locations (Nora Kess Signal Loft & VSS Dead-Drop)
  public noraLoftPos: THREE.Vector3 = new THREE.Vector3(-125, 0, 15);
  public noraPos: THREE.Vector3 = new THREE.Vector3(-125, 0, 14);
  public vssDropPos: THREE.Vector3 = new THREE.Vector3(-120, 0, -64);

  // Warehouse 19 Shutter & Interior
  public warehouseShutterMesh!: THREE.Mesh;
  public warehouseShutterCollider!: THREE.Box3;
  public isWarehouseShutterOpen: boolean = false;

  // Adrian's Garage Workshop & Shutter
  public garageShutterMesh!: THREE.Mesh;
  public garageShutterCollider!: THREE.Box3;
  public isGarageShutterOpen: boolean = false;
  public garageBeaconGroup!: THREE.Group;

  // Streetlights & emissive pools
  private streetlightPoints: THREE.PointLight[] = [];
  private glowPoolMats: THREE.MeshBasicMaterial[] = [];
  private facadeMats: THREE.MeshStandardMaterial[] = [];
  private lastIsDuskOrNight: boolean | null = null;
  private waterTex: THREE.CanvasTexture | null = null;
  private harborBuoys: THREE.Group[] = [];
  private precinctRedBeacon: THREE.MeshBasicMaterial | null = null;
  private precinctBlueBeacon: THREE.MeshBasicMaterial | null = null;

  public static getDistrictName(x: number, z: number): string {
    if (x > 250 && z < -250) return '128 EASTLINE // UNIT 102';
    if (x > 80 && z > 20) return 'SILVER COAST';
    if (z > 110 && x >= -80 && x <= 80) return 'REDWATER';
    if (z > 30 && x >= -80 && x <= 80) return 'SOUTHSIDE';
    if (x < -75 && z < -110) return 'NORTH HEIGHTS';
    if (z < -120 && x >= -95) return 'OLD HARBOR';
    if (x < -80 && z >= -110) return 'WEST INDUSTRIAL';
    if (x >= -80 && x <= 20 && z >= -120 && z <= 30) return 'CENTRAL VESPER';
    return 'EASTLINE';
  }
  private craneTipMat: THREE.MeshBasicMaterial | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.apartmentInterior = new ApartmentInterior(this.scene);
    this.colliders.push(...this.apartmentInterior.colliders);
    this.buildCity();
  }

  private buildCity(): void {
    // 1. Ground Plane (City base: ends at z = -200 so Vespera Sound harbor water is visible north of Pier 19)
    const groundGeo = new THREE.PlaneGeometry(800, 610);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x181c22,
      roughness: 0.9,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, 105);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Build Road Grid (Eastline / Southside District)
    this.createRoadGrid();

    // 3. Build City Blocks & Buildings
    this.createCityBuildings();

    // 4. Build Lena's Apartment Complex (Special Story Building)
    this.createLenaApartment();

    // 5. Build Adrian's Garage
    this.createAdrianGarage();

    // 6. Build Old Harbor & Pier 19
    this.createOldHarborPier();

    // 7. Build Southside Diner (Mara Vale Story Location)
    this.createSouthsideDiner();

    // 8. Build Meridian Properties Corporate Office (Infiltration Location)
    this.createMeridianOffice();

    // 9. Build Eastline Redevelopment Zone & Meeting Spot (M06)
    this.createRedevelopmentZone();

    // 10. Build Apex Land Holdings Shell Office (M06)
    this.createShellOffice();

    // 11. Build Harbor Depot Contraband Cache (M07)
    this.createHarborDepotCache();

    // 12. Build Vespera Municipal Trust Finance Office (M08)
    this.createFinanceOffice();

    // 13. Build VSS Strategic Security Facility (M09)
    this.createVSSFacility();

    // 14. Build Eastline Freight Rail Yard (M10)
    this.createEastlineRailYard();

    // 15. Build VBN Broadcast Relay Station (M11)
    this.createVBNBroadcastStation();

    // 16. Build Drake's Waterfront Compound & Helipad (M12)
    this.createDrakeCompound();

    // 17. Build South-West Industrial Chop-Bay (Side J01)
    this.createChopBay();

    // 18. Build Coastal Pier Overlook (Act IV M13)
    this.createCoastalOverlook();

    // 19. Build Redwater Dockyard Archive Vault (Act IV M14)
    this.createRedwaterVault();

    // 20. Build North Heights Capital Tower (Act IV M15)
    this.createNorthHeightsTower();

    // 21. Build M16-M20 Campaign Landmarks
    this.createSilverCoastSubstation();
    this.createPrecinct09Annex();
    this.createSilverCoastHangar();
    this.createCityHallPlaza();

    // 22. Build Nora Kess Signal Loft & VSS Dead-Drop (Side N01)
    this.createNoraSignalLoft();

    // 23. Add Street Furniture & Props (Streetlights, Dumpsters, Hydrants)
    this.createStreetProps();

    // 24. Add Instanced District Vegetation (Street Trees, Harbor Palms, City Hall Cypresses)
    this.createInstancedVegetation();

    // 25. Add Crisp Canvas2D Signage Across Iconic Landmarks
    this.createLandmarkSignage();

    // 26. Add Phase 8 Polish Pass #2: Construction Crane, Traffic Signals, Hydrants & Precinct Beacons
    this.createPolishLandmarksAndFurniture();
  }

  private createPolishLandmarksAndFurniture(): void {
    // A. Towering yellow construction crane overlooking Eastline Redevelopment / Redwater approach
    const craneX = this.redevelopmentSitePos.x + 12;
    const craneZ = this.redevelopmentSitePos.z - 8;
    const craneYellow = new THREE.MeshStandardMaterial({ color: 0xd99b18, roughness: 0.45, metalness: 0.45 });
    const craneDark = new THREE.MeshStandardMaterial({ color: 0x27303f, roughness: 0.6, metalness: 0.6 });
    const mast = new THREE.Mesh(new THREE.BoxGeometry(2.0, 42, 2.0), craneYellow);
    mast.position.set(craneX, 21, craneZ);
    this.scene.add(mast);
    const jib = new THREE.Mesh(new THREE.BoxGeometry(30, 1.3, 1.4), craneYellow);
    jib.position.set(craneX - 9, 41.5, craneZ);
    this.scene.add(jib);
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.2, 2.2), craneDark);
    counter.position.set(craneX + 5.5, 41.2, craneZ);
    this.scene.add(counter);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.4), craneDark);
    cab.position.set(craneX - 1.5, 39.2, craneZ + 1.4);
    this.scene.add(cab);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 16, 4), craneDark);
    cable.position.set(craneX - 20, 33, craneZ);
    this.scene.add(cable);
    this.craneTipMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), this.craneTipMat);
    tip.position.set(craneX - 23.5, 42.6, craneZ);
    this.scene.add(tip);

    // B. Precinct 09 Annex animated red/blue roof beacon lenses (zero extra PointLights!)
    this.precinctRedBeacon = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.precinctBlueBeacon = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const pRed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.5), this.precinctRedBeacon);
    pRed.position.set(this.precinctPos.x - 0.5, 8.2, this.precinctPos.z + 4.5);
    const pBlue = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 0.5), this.precinctBlueBeacon);
    pBlue.position.set(this.precinctPos.x + 0.5, 8.2, this.precinctPos.z + 4.5);
    this.scene.add(pRed, pBlue);

    // C. Instanced traffic signal poles & fire hydrants at central intersections (zero colliders)
    const sigCoords: Array<[number, number]> = [];
    for (const ax of [-50, 0, 50]) {
      for (const sz of [-60, 0, 60]) {
        sigCoords.push([ax + 8.6, sz + 8.6]);
      }
    }
    const sigPoleGeo = new THREE.CylinderGeometry(0.1, 0.12, 5.2, 6);
    const sigHeadGeo = new THREE.BoxGeometry(0.42, 1.1, 0.42);
    const sigMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.5 });
    const greenLens = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const redLens = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const dummy = new THREE.Object3D();

    const sigPoles = new THREE.InstancedMesh(sigPoleGeo, sigMat, sigCoords.length);
    const sigHeads = new THREE.InstancedMesh(sigHeadGeo, sigMat, sigCoords.length);
    const hydrants = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 }),
      sigCoords.length
    );

    sigCoords.forEach(([x, z], i) => {
      dummy.position.set(x, 2.6, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sigPoles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 5.1, z);
      dummy.updateMatrix();
      sigHeads.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x - 0.8, 0.42, z - 0.8);
      dummy.updateMatrix();
      hydrants.setMatrixAt(i, dummy.matrix);

      const lens = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        i % 2 === 0 ? greenLens : redLens
      );
      lens.position.set(x, 5.1, z + 0.23);
      this.scene.add(lens);
    });
    sigPoles.instanceMatrix.needsUpdate = true;
    sigHeads.instanceMatrix.needsUpdate = true;
    hydrants.instanceMatrix.needsUpdate = true;
    this.scene.add(sigPoles, sigHeads, hydrants);
  }

  private createLandmarkSignage(): void {
    const signs: Array<{
      text: string;
      pos: [number, number, number];
      rotY: number;
      w: number;
      h: number;
      bg?: string;
      fg?: string;
      accent?: string;
    }> = [
      { text: 'VESPERA CITY HALL', pos: [0, 8.8, -94.2], rotY: 0, w: 12, h: 2.2, bg: '#1e293b', fg: '#f8fafc', accent: '#f59e0b' },
      { text: "ADRIAN'S AUTO REPAIR", pos: [-60, 7.2, 64.95], rotY: 0, w: 10.6, h: 1.5, bg: '#0f172a', fg: '#fef3c7', accent: '#f59e0b' },
      { text: 'SOUTHSIDE DINER', pos: [50, 5.8, 39.2], rotY: Math.PI, w: 9, h: 1.8, bg: '#3f1218', fg: '#ffe4e6', accent: '#fb7185' },
      { text: 'PRECINCT 09 ANNEX', pos: [-55, 7.2, -83.8], rotY: 0, w: 9.5, h: 1.8, bg: '#0c192c', fg: '#e2e8f0', accent: '#3b82f6' },
      { text: 'VSS SECURITY', pos: [-120, 7.5, -72.8], rotY: 0, w: 9, h: 1.8, bg: '#042f2e', fg: '#ccfbf1', accent: '#14b8a6' },
      { text: 'KESS SIGNAL LOFT', pos: [-125, 6.2, 19.6], rotY: Math.PI, w: 7.5, h: 1.5, bg: '#081e22', fg: '#99f6e4', accent: '#2dd4bf' },
      { text: 'PIER 19 // HARBOR', pos: [65, 6.8, -172], rotY: 0, w: 9, h: 1.8, bg: '#17202a', fg: '#e2e8f0', accent: '#38bdf8' },
      { text: 'REDWATER VAULT', pos: [0, 7.2, 138], rotY: Math.PI, w: 9, h: 1.8, bg: '#201015', fg: '#fee2e2', accent: '#ef4444' },
      { text: 'NORTH HEIGHTS TOWER', pos: [-100, 9.2, -142], rotY: 0, w: 11, h: 2.0, bg: '#111827', fg: '#f8fafc', accent: '#eab308' },
      { text: 'SILVER COAST HANGAR', pos: [115, 7.8, 130], rotY: Math.PI, w: 11, h: 2.0, bg: '#1f1b16', fg: '#fef3c7', accent: '#f59e0b' }
    ];

    signs.forEach(s => {
      const tex = createSignTexture(s.text, s.bg, s.fg, s.accent);
      const geo = new THREE.PlaneGeometry(s.w, s.h);
      const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(s.pos[0], s.pos[1], s.pos[2]);
      mesh.rotation.y = s.rotY;
      this.scene.add(mesh);
    });
  }

  private createRoadGrid(): void {
    const tex = getProceduralTextures();
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.asphalt,
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.72,
      metalness: 0.2
    });

    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.sidewalk,
      roughness: 0.88,
      metalness: 0.05
    });

    const lineMat = new THREE.MeshBasicMaterial({ color: 0xf1c40f }); // Yellow divider
    const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xecf0f1 });

    // Define main avenues (Z-axis) and cross streets (X-axis)
    const avenuePositions = [-100, -50, 0, 50, 100];
    const streetPositions = [-120, -60, 0, 60, 120];

    const roadWidth = 14;
    const sidewalkWidth = 3.5;
    const sidewalkHeight = 0.2;

    // Create longitudinal avenues
    avenuePositions.forEach(x => {
      const roadGeo = new THREE.PlaneGeometry(roadWidth, 360);
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(x, 0.02, 0);
      road.receiveShadow = true;
      this.scene.add(road);

      this.roads.push({ x1: x, z1: -180, x2: x, z2: 180, width: roadWidth });

      // Yellow centerline
      const lineGeo = new THREE.PlaneGeometry(0.3, 350);
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(x, 0.03, 0);
      this.scene.add(line);

      // Sidewalks on left and right
      [-1, 1].forEach(side => {
        const swGeo = new THREE.BoxGeometry(sidewalkWidth, sidewalkHeight, 360);
        const sw = new THREE.Mesh(swGeo, sidewalkMat);
        const swX = x + side * (roadWidth / 2 + sidewalkWidth / 2);
        sw.position.set(swX, sidewalkHeight / 2, 0);
        sw.receiveShadow = true;
        this.scene.add(sw);
      });
    });

    // Create cross streets
    streetPositions.forEach(z => {
      const roadGeo = new THREE.PlaneGeometry(360, roadWidth);
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.rotation.x = -Math.PI / 2;
      road.position.set(0, 0.025, z);
      road.receiveShadow = true;
      this.scene.add(road);

      this.roads.push({ x1: -180, z1: z, x2: 180, z2: z, width: roadWidth });

      // Yellow centerline
      const lineGeo = new THREE.PlaneGeometry(350, 0.3);
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.035, z);
      this.scene.add(line);
    });

    // Crisp zebra crosswalks at all 25 intersections via 2 InstancedMeshes (2 draw calls total vs 600)
    const stripeGeoNS = new THREE.PlaneGeometry(0.95, 3.0);
    const stripeGeoEW = new THREE.PlaneGeometry(3.0, 0.95);
    const stripeOffsets = [-5.0, -3.0, -1.0, 1.0, 3.0, 5.0];
    const countPerAxis = avenuePositions.length * streetPositions.length * stripeOffsets.length * 2;
    const nsInst = new THREE.InstancedMesh(stripeGeoNS, whiteLineMat, countPerAxis);
    const ewInst = new THREE.InstancedMesh(stripeGeoEW, whiteLineMat, countPerAxis);
    const dummy = new THREE.Object3D();
    let nsIdx = 0;
    let ewIdx = 0;
    avenuePositions.forEach(ax => {
      streetPositions.forEach(sz => {
        for (const off of stripeOffsets) {
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.position.set(ax + off, 0.04, sz - 9.0);
          dummy.updateMatrix();
          nsInst.setMatrixAt(nsIdx++, dummy.matrix);

          dummy.position.set(ax + off, 0.04, sz + 9.0);
          dummy.updateMatrix();
          nsInst.setMatrixAt(nsIdx++, dummy.matrix);

          dummy.position.set(ax - 9.0, 0.04, sz + off);
          dummy.updateMatrix();
          ewInst.setMatrixAt(ewIdx++, dummy.matrix);

          dummy.position.set(ax + 9.0, 0.04, sz + off);
          dummy.updateMatrix();
          ewInst.setMatrixAt(ewIdx++, dummy.matrix);
        }
      });
    });
    nsInst.instanceMatrix.needsUpdate = true;
    ewInst.instanceMatrix.needsUpdate = true;
    this.scene.add(nsInst, ewInst);
  }

  private createCityBuildings(): void {
    const facade = getBuildingFacadeTextures();
    const buildingTints = [0xcbd5e1, 0x94a3b8, 0xb8c2cc, 0xa8b5c2, 0xd6d3d1];
    const sharedAcGeo = new THREE.BoxGeometry(4, 2, 4);
    const sharedAcMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, metalness: 0.5, roughness: 0.6 });
    const sharedSignGeo = new THREE.BoxGeometry(6, 1.2, 0.4);
    const signMats = [0xe74c3c, 0x3498db, 0xe67e22, 0x9b59b6].map(
      c => new THREE.MeshBasicMaterial({ color: c })
    );

    // Deterministic pseudo-random per block so city skyline is stable
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const blockXCoords = [-75, -25, 25, 75];
    const blockZCoords = [-90, -30, 30, 90];

    blockXCoords.forEach(bx => {
      blockZCoords.forEach(bz => {
        if (Math.abs(bx - 25) < 15 && Math.abs(bz - (-30)) < 15) return;
        if (Math.abs(bx - (-75)) < 15 && Math.abs(bz - 30) < 15) return;

        const bWidth = 24;
        const bDepth = 32;
        const bHeight = 16 + rand() * 34;

        const bGeo = new THREE.BoxGeometry(bWidth, bHeight, bDepth);
        const tint = buildingTints[Math.floor(rand() * buildingTints.length)];
        const bMat = new THREE.MeshStandardMaterial({
          color: tint,
          map: facade.map,
          emissive: 0xffd9a0,
          emissiveMap: facade.emissiveMap,
          emissiveIntensity: 0.85,
          roughness: 0.65,
          metalness: 0.25
        });
        this.facadeMats.push(bMat);

        const building = new THREE.Mesh(bGeo, bMat);
        building.position.set(bx, bHeight / 2, bz);
        building.castShadow = true;
        building.receiveShadow = true;
        this.scene.add(building);

        const bbox = new THREE.Box3().setFromObject(building);
        this.colliders.push(bbox);
        this.buildingRects.push({ x: bx, z: bz, w: bWidth, d: bDepth });

        // Cornice parapet trim
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(bWidth + 0.8, 0.8, bDepth + 0.8), sharedAcMat);
        cornice.position.set(bx, bHeight + 0.4, bz);
        this.scene.add(cornice);

        // Rooftop AC unit
        const ac = new THREE.Mesh(sharedAcGeo, sharedAcMat);
        ac.position.set(bx + (rand() * 4 - 2), bHeight + 1.4, bz + (rand() * 4 - 2));
        this.scene.add(ac);

        if (rand() > 0.4) {
          const signMat = signMats[Math.floor(rand() * signMats.length)];
          const sign = new THREE.Mesh(sharedSignGeo, signMat);
          sign.position.set(bx, 4, bz + bDepth / 2 + 0.3);
          this.scene.add(sign);
        }
      });
    });
  }

  private createLenaApartment(): void {
    const pos = this.lenaApartmentPos;
    const width = 28;
    const depth = 32;
    const height = 22; // 4-story residential brick building

    // Main building structure
    const bGeo = new THREE.BoxGeometry(width, height, depth);
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21, // Red-brown brick tone
      roughness: 0.85,
      metalness: 0.1
    });

    const building = new THREE.Mesh(bGeo, bMat);
    building.position.set(pos.x, height / 2, pos.z);
    building.castShadow = true;
    building.receiveShadow = true;
    this.scene.add(building);

    // Collider
    const bbox = new THREE.Box3().setFromObject(building);
    this.colliders.push(bbox);
    this.buildingRects.push({ x: pos.x, z: pos.z, w: width, d: depth });

    // Lena's Entrance Canopy & Sign
    const canopyGeo = new THREE.BoxGeometry(8, 0.4, 4);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1f2937 });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(pos.x, 3.8, pos.z + depth / 2 + 2);
    this.scene.add(canopy);

    // Neon Address / Building Sign: "128 EASTLINE APARTMENTS"
    const signGeo = new THREE.BoxGeometry(7, 0.8, 0.2);
    const signMat = new THREE.MeshBasicMaterial({ color: 0xe58e26 }); // Amber neon
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(pos.x, 4.8, pos.z + depth / 2 + 0.2);
    this.scene.add(sign);

    // Warm entrance porch light
    const porchLight = new THREE.PointLight(0xffa726, 1.5, 12);
    porchLight.position.set(pos.x, 3.4, pos.z + depth / 2 + 2);
    this.scene.add(porchLight);

    // Entrance Doorway on Front Facade (Unit 102 Main Entry)
    const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.4), doorFrameMat);
    doorFrame.position.set(pos.x, 1.7, pos.z + depth / 2 + 0.1);
    this.scene.add(doorFrame);

    const doorPanelMat = new THREE.MeshStandardMaterial({
      color: 0x3b1d11, // Dark mahogany
      roughness: 0.4,
      metalness: 0.2
    });
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.0, 0.15), doorPanelMat);
    doorPanel.position.set(pos.x, 1.5, pos.z + depth / 2 + 0.2);
    this.scene.add(doorPanel);

    // Brass Kickplate & Handles
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });
    const kickplate = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.35, 0.05), brassMat);
    kickplate.position.set(pos.x, 0.2, pos.z + depth / 2 + 0.28);
    this.scene.add(kickplate);

    [-0.3, 0.3].forEach(hx => {
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), brassMat);
      handle.position.set(pos.x + hx, 1.4, pos.z + depth / 2 + 0.3);
      this.scene.add(handle);
    });

    // Register POI
    this.pois.push({
      id: 'lena_apartment',
      name: "Lena's Apartment (128 Eastline)",
      position: new THREE.Vector3(pos.x, 0, pos.z + depth / 2 + 2.5),
      type: 'apartment'
    });
  }

  private createAdrianGarage(): void {
    const pos = this.adrianGaragePos; // (-60, 0, 50)
    const width = 24;
    const depth = 28;
    const height = 8.5;

    // Materials
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x2e3440, // Weathered industrial steel & charcoal masonry
      roughness: 0.85,
      metalness: 0.25
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x23272e, // Oily concrete slab
      roughness: 0.9,
      metalness: 0.1
    });
    const apronMat = new THREE.MeshStandardMaterial({
      color: 0x333842, // Weathered asphalt driveway apron
      roughness: 0.92,
      metalness: 0.05
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.8
    });
    const shutterMat = new THREE.MeshStandardMaterial({
      color: 0x64748b, // Galvanized corrugated roll-up shutter
      metalness: 0.75,
      roughness: 0.35
    });
    const hazardMat = new THREE.MeshStandardMaterial({
      color: 0xeab308, // Safety yellow warning stripe
      roughness: 0.5
    });

    // 1. Interior Concrete Slab
    const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, depth), floorMat);
    floor.position.set(pos.x, 0.1, pos.z);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Hazard safety stripe around work bays
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.02, 12), hazardMat);
    stripe1.position.set(pos.x + 5, 0.21, pos.z);
    this.scene.add(stripe1);

    // 2. Forecourt Apron (Driveway leading out to street)
    const apron = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 14), apronMat);
    apron.position.set(pos.x, 0.05, pos.z + depth / 2 + 7);
    apron.receiveShadow = true;
    this.scene.add(apron);

    // 3. Hollow Perimeter Walls
    // North Wall (Back)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2, height, 1.2), wallMat);
    backWall.position.set(pos.x, height / 2, pos.z - depth / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.scene.add(backWall);
    this.colliders.push(new THREE.Box3().setFromObject(backWall));

    // West Wall (Left)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, height, depth), wallMat);
    leftWall.position.set(pos.x - width / 2, height / 2, pos.z);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);
    this.colliders.push(new THREE.Box3().setFromObject(leftWall));

    // East Wall (Right)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, height, depth), wallMat);
    rightWall.position.set(pos.x + width / 2, height / 2, pos.z);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);
    this.colliders.push(new THREE.Box3().setFromObject(rightWall));

    // Front Wall Left Segment (Width 7.4m)
    const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(7.4, height, 1.2), wallMat);
    frontWallLeft.position.set(pos.x - 8.3, height / 2, pos.z + depth / 2);
    frontWallLeft.castShadow = true;
    frontWallLeft.receiveShadow = true;
    this.scene.add(frontWallLeft);
    this.colliders.push(new THREE.Box3().setFromObject(frontWallLeft));

    // Front Wall Right Segment (Width 7.4m)
    const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(7.4, height, 1.2), wallMat);
    frontWallRight.position.set(pos.x + 8.3, height / 2, pos.z + depth / 2);
    frontWallRight.castShadow = true;
    frontWallRight.receiveShadow = true;
    this.scene.add(frontWallRight);
    this.colliders.push(new THREE.Box3().setFromObject(frontWallRight));

    // Front Wall Header Beam (above shutter door, y = 5.4m to 8.5m)
    const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.2, 1.2), wallMat);
    frontHeader.position.set(pos.x, 7.0, pos.z + depth / 2);
    frontHeader.castShadow = true;
    this.scene.add(frontHeader);

    // Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 2, 0.5, depth + 2), steelMat);
    roof.position.set(pos.x, height + 0.25, pos.z);
    this.scene.add(roof);

    // 4. Roll-up Shutter Bay Door (8.8m wide, 5.4m tall)
    const shutterGeo = new THREE.BoxGeometry(8.8, 5.4, 0.3);
    this.garageShutterMesh = new THREE.Mesh(shutterGeo, shutterMat);
    this.garageShutterMesh.position.set(pos.x, 2.7, pos.z + depth / 2);
    this.garageShutterMesh.castShadow = true;
    this.scene.add(this.garageShutterMesh);

    this.garageShutterCollider = new THREE.Box3().setFromObject(this.garageShutterMesh);
    this.colliders.push(this.garageShutterCollider);

    // Register building rect for minimap
    this.buildingRects.push({ x: pos.x, z: pos.z, w: width, d: depth });

    // 5. Exterior Neon Sign: "ADRIAN VOSS AUTO REPAIR"
    const signGroup = new THREE.Group();
    signGroup.position.set(pos.x, 7.2, pos.z + depth / 2 + 0.65);

    const signBacking = new THREE.Mesh(
      new THREE.BoxGeometry(11, 1.6, 0.15),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
    );
    signGroup.add(signBacking);

    const signNeon = new THREE.Mesh(
      new THREE.BoxGeometry(10.2, 0.9, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b }) // Amber industrial neon
    );
    signNeon.position.z = 0.1;
    signGroup.add(signNeon);

    const signLight = new THREE.PointLight(0xf59e0b, 2.5, 14);
    signLight.position.set(0, 0, 1.2);
    signGroup.add(signLight);

    this.scene.add(signGroup);

    // 6. Hydraulic Twin-Post Car Lift & Suspended Project Car (East Bay)
    const liftCol1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.5, 0.4), steelMat);
    liftCol1.position.set(pos.x + 5, 2.75, pos.z - 3.5);
    this.scene.add(liftCol1);
    this.colliders.push(new THREE.Box3().setFromObject(liftCol1));

    const liftCol2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.5, 0.4), steelMat);
    liftCol2.position.set(pos.x + 5, 2.75, pos.z + 3.5);
    this.scene.add(liftCol2);
    this.colliders.push(new THREE.Box3().setFromObject(liftCol2));

    // Lift horizontal carriage crossbars
    const liftArm1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 2.4), steelMat);
    liftArm1.position.set(pos.x + 5, 2.0, pos.z - 2.0);
    this.scene.add(liftArm1);

    const liftArm2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 2.4), steelMat);
    liftArm2.position.set(pos.x + 5, 2.0, pos.z + 2.0);
    this.scene.add(liftArm2);

    // Suspended Project Car (Chassis & Body on lift at y = 2.4m)
    const carGroup = new THREE.Group();
    carGroup.position.set(pos.x + 5, 2.4, pos.z);

    const carBody = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.0, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4, metalness: 0.6 }) // Crimson sports body
    );
    carBody.position.y = 0.5;
    carBody.castShadow = true;
    carGroup.add(carBody);

    const carCabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.7, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.8 })
    );
    carCabin.position.set(0, 1.25, -0.3);
    carGroup.add(carCabin);

    this.scene.add(carGroup);

    // Low-angle inspection light under car
    const undercarLight = new THREE.PointLight(0xffedd5, 1.8, 6);
    undercarLight.position.set(pos.x + 5, 0.4, pos.z);
    this.scene.add(undercarLight);

    // 7. Adrian's Heavy-Duty Steel Workbench (West Bay against Back Wall)
    const benchGroup = new THREE.Group();
    benchGroup.position.set(pos.x - 4, 0, pos.z - depth / 2 + 3);

    const benchTable = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.1, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.7 }) // Stained hardwood slab
    );
    benchTable.position.y = 0.55;
    benchTable.castShadow = true;
    benchTable.receiveShadow = true;
    benchGroup.add(benchTable);

    // Workbench steel legs
    const legMat = steelMat;
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), legMat);
    leg1.position.set(-1.9, 0.55, -0.65);
    benchGroup.add(leg1);
    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), legMat);
    leg2.position.set(1.9, 0.55, -0.65);
    benchGroup.add(leg2);
    const leg3 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), legMat);
    leg3.position.set(-1.9, 0.55, 0.65);
    benchGroup.add(leg3);
    const leg4 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), legMat);
    leg4.position.set(1.9, 0.55, 0.65);
    benchGroup.add(leg4);

    // Heavy Cast Iron Bench Vice
    const vice = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.35, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.9, roughness: 0.2 })
    );
    vice.position.set(-1.6, 1.25, 0.4);
    benchGroup.add(vice);

    // Toolboxes, socket set trays, spark plug boxes
    const toolbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.3, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.7, roughness: 0.3 })
    );
    toolbox.position.set(1.2, 1.22, 0.3);
    benchGroup.add(toolbox);

    // Blueprints / documents on desk
    const blueprint = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.02, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.9 })
    );
    blueprint.position.set(-0.2, 1.11, 0.1);
    benchGroup.add(blueprint);

    // Green Banker's Workbench Lamp
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5), steelMat);
    lampArm.position.set(0.6, 1.35, -0.4);
    benchGroup.add(lampArm);

    const lampShade = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.15, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.3 }) // Green enamel shade
    );
    lampShade.position.set(0.6, 1.6, -0.3);
    benchGroup.add(lampShade);

    const benchLight = new THREE.PointLight(0xfff8db, 2.4, 7);
    benchLight.position.set(0.6, 1.5, -0.3);
    benchGroup.add(benchLight);

    this.scene.add(benchGroup);
    this.colliders.push(new THREE.Box3().setFromObject(benchGroup));

    // 8. Tool Pegboard Mounted on North Back Wall behind workbench
    const pegboard = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 2.2, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 })
    );
    pegboard.position.set(pos.x - 4, 2.8, pos.z - depth / 2 + 0.65);
    this.scene.add(pegboard);

    // Hanging tools on pegboard (wrenches, pliers)
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, metalness: 0.9, roughness: 0.15 });
    for (let i = -1.6; i <= 1.6; i += 0.45) {
      const toolHanger = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.35, 0.04), chromeMat);
      toolHanger.position.set(pos.x - 4 + i, 2.8, pos.z - depth / 2 + 0.72);
      this.scene.add(toolHanger);
    }

    // 9. Adrian's Concealed Heavy Steel Wall Safe
    // Positioned in back wall directly behind the workbench: (-64, 1.5, 36.65)
    const safeGroup = new THREE.Group();
    safeGroup.position.set(pos.x - 4, 1.5, pos.z - depth / 2 + 0.65);

    // Reinforced safe frame
    const safeFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.9, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.25 })
    );
    safeGroup.add(safeFrame);

    // Combination lock dial & keypad
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.06),
      chromeMat
    );
    dial.rotation.x = Math.PI / 2;
    dial.position.set(-0.15, 0, 0.12);
    safeGroup.add(dial);

    // Keypad LED
    const keypadLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x10b981 }) // Blinking active green LED
    );
    keypadLed.position.set(0.18, 0.15, 0.11);
    safeGroup.add(keypadLed);

    // Hinged Aurelia license plates swung slightly open (concealment cover)
    const plateCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.35, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7, metalness: 0.4 })
    );
    plateCover.position.set(-0.1, -0.05, 0.14);
    plateCover.rotation.y = -0.35; // Swung open to reveal lock
    safeGroup.add(plateCover);

    this.scene.add(safeGroup);

    // 10. Pulsing Golden Investigation Beacon Ring for "crack_safe"
    this.garageBeaconGroup = new THREE.Group();
    this.garageBeaconGroup.position.set(pos.x - 4, 1.3, pos.z - depth / 2 + 2.5);

    const beaconRingGeo = new THREE.TorusGeometry(0.38, 0.04, 8, 24);
    const beaconRingMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const beaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
    beaconRing.rotation.x = Math.PI / 2;
    this.garageBeaconGroup.add(beaconRing);

    const beaconLight = new THREE.PointLight(0xf59e0b, 2.0, 5);
    beaconLight.position.y = 0.2;
    this.garageBeaconGroup.add(beaconLight);

    this.scene.add(this.garageBeaconGroup);

    // 11. Workshop Shelving, Oil Drums & Gas Cylinders
    // High industrial shelving against West wall
    const shelfRack = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 5.5, 9.0),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 })
    );
    shelfRack.position.set(pos.x - width / 2 + 1.2, 2.75, pos.z + 1);
    shelfRack.castShadow = true;
    this.scene.add(shelfRack);
    this.colliders.push(new THREE.Box3().setFromObject(shelfRack));

    // Stacks of red oil drums in corner
    const drumMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.7, roughness: 0.35 });
    const drumCoords = [
      { x: pos.x - 9.5, z: pos.z - 8 },
      { x: pos.x - 8.4, z: pos.z - 8 },
      { x: pos.x - 8.9, z: pos.z - 7 }
    ];
    drumCoords.forEach(dc => {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 16), drumMat);
      drum.position.set(dc.x, 0.65, dc.z);
      drum.castShadow = true;
      this.scene.add(drum);
      this.colliders.push(new THREE.Box3().setFromObject(drum));
    });

    // Tall gas welding tanks
    const tankGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.8, 16);
    const tankMat1 = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.4 }); // Green Oxygen
    const tankMat2 = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4 }); // Blue Argon
    const tank1 = new THREE.Mesh(tankGeo, tankMat1);
    tank1.position.set(pos.x - 9.8, 1.0, pos.z - 10.5);
    this.scene.add(tank1);
    const tank2 = new THREE.Mesh(tankGeo, tankMat2);
    tank2.position.set(pos.x - 9.2, 1.0, pos.z - 10.5);
    this.scene.add(tank2);

    // 12. Industrial Fluorescent Shop Lights (Suspended from ceiling)
    const shopLight1 = new THREE.PointLight(0xfef08a, 2.6, 20);
    shopLight1.position.set(pos.x - 4, 7.2, pos.z - 3);
    this.scene.add(shopLight1);

    const shopLight2 = new THREE.PointLight(0xfef08a, 2.6, 20);
    shopLight2.position.set(pos.x + 5, 7.2, pos.z + 4);
    this.scene.add(shopLight2);

    // 13. Forecourt Props (Tire Stacks & Work Floodlight near Jonah)
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.95 });
    for (let i = 0; i < 4; i++) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 16), tireMat);
      tire.position.set(pos.x + 6, 0.13 + i * 0.26, pos.z + depth / 2 + 4);
      tire.castShadow = true;
      this.scene.add(tire);
      if (i === 0) {
        this.colliders.push(new THREE.Box3().setFromObject(tire));
      }
    }

    // Forecourt tripod work floodlight
    const floodlightGroup = new THREE.Group();
    floodlightGroup.position.set(pos.x + 6, 0, pos.z + depth / 2 + 6);

    const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8), steelMat);
    tripod.position.y = 0.9;
    floodlightGroup.add(tripod);

    const lampBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.3, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 })
    );
    lampBox.position.set(0, 1.8, 0);
    lampBox.rotation.y = -Math.PI / 4;
    floodlightGroup.add(lampBox);

    const floodlight = new THREE.PointLight(0xffedd5, 3.2, 16);
    floodlight.position.set(0, 1.8, 0.2);
    floodlightGroup.add(floodlight);

    this.scene.add(floodlightGroup);

    // POI Registration
    this.pois.push({
      id: 'adrian_garage',
      name: 'Adrian Voss Auto Repair',
      position: new THREE.Vector3(pos.x, 0, pos.z + depth / 2 + 5),
      type: 'garage'
    });
  }

  private createStreetProps(): void {
    const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 7);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2d3748, metalness: 0.6, roughness: 0.5 });
    const headGeo = new THREE.BoxGeometry(0.6, 0.25, 1.2);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff4d0 });
    const glowGeo = new THREE.PlaneGeometry(14, 14);
    const glowTex = getGroundGlowTexture();
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.glowPoolMats.push(glowMat);

    // Place streetlights along road intersections
    const lightCoords = [
      { x: -58, z: -60 }, { x: -42, z: -60 },
      { x: -8, z: -60 }, { x: 8, z: -60 },
      { x: 42, z: -60 }, { x: 58, z: -60 },
      { x: -58, z: 0 }, { x: -42, z: 0 },
      { x: -8, z: 0 }, { x: 8, z: 0 },
      { x: 42, z: 0 }, { x: 58, z: 0 },
      { x: -58, z: 60 }, { x: -42, z: 60 },
      { x: -8, z: 60 }, { x: 8, z: 60 },
      { x: 42, z: 60 }, { x: 58, z: 60 }
    ];

    lightCoords.forEach((coord, idx) => {
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(coord.x, 3.5, coord.z);
      this.scene.add(pole);

      const head = new THREE.Mesh(headGeo, lampMat);
      head.position.set(coord.x, 7, coord.z);
      this.scene.add(head);

      // Soft additive ground pool (zero real-time light cost)
      const pool = new THREE.Mesh(glowGeo, glowMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(coord.x, 0.045, coord.z);
      this.scene.add(pool);

      // Cap real-time PointLights to 6 strategic fixtures for GPU efficiency
      if (idx % 3 === 0) {
        const pLight = new THREE.PointLight(0xffecd1, 4.2, 42, 1.0);
        pLight.position.set(coord.x, 6.8, coord.z);
        this.scene.add(pLight);
        this.streetlightPoints.push(pLight);
      }
    });

    // Add dumpsters & trash cans
    const dumpsterGeo = new THREE.BoxGeometry(3, 1.8, 1.8);
    const dumpsterMat = new THREE.MeshStandardMaterial({ color: 0x1e3a2f, roughness: 0.7 }); // Dark green
    [-40, 20, -80, 60].forEach((dx, i) => {
      const dumpster = new THREE.Mesh(dumpsterGeo, dumpsterMat);
      const dz = (i % 2 === 0) ? -25 : 35;
      dumpster.position.set(dx, 0.9, dz);
      dumpster.receiveShadow = true;
      this.scene.add(dumpster);

      const dBox = new THREE.Box3().setFromObject(dumpster);
      this.colliders.push(dBox);
    });
  }

  private createInstancedVegetation(): void {
    const dummy = new THREE.Object3D();

    // 1. Street trees (instanced trunks + canopies — 2 draw calls for 32 trees)
    const treePositions: Array<[number, number, number]> = [];
    for (const x of [-41, -9, 9, 41, 59]) {
      for (const z of [-105, -75, -45, -15, 15, 45, 75, 105]) {
        // Keep Lena's apt & diner clear
        if (Math.abs(x - 41) < 12 && Math.abs(z - (-30)) < 20) continue;
        if (Math.abs(x - 41) < 12 && Math.abs(z - 35) < 15) continue;
        treePositions.push([x, 0, z]);
      }
    }

    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 3.2, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3621, roughness: 0.95 });
    const canopyGeo = new THREE.DodecahedronGeometry(1.7, 0);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x2d4f38, roughness: 0.85 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treePositions.length);
    treePositions.forEach(([x, y, z], i) => {
      const s = 0.85 + ((i * 37) % 10) * 0.035;
      dummy.position.set(x, y + 1.6 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, i * 0.8, 0);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 3.8 * s, z);
      dummy.scale.set(s * 1.15, s * 0.95, s * 1.15);
      dummy.updateMatrix();
      canopies.setMatrixAt(i, dummy.matrix);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    this.scene.add(trunks, canopies);

    // 2. Coastal Palms near Harbor, Overlook & Silver Coast
    const palmCoords: Array<[number, number]> = [
      [105, -162], [118, -148], [126, -158],
      [78, -168], [52, -172],
      [102, 132], [128, 128], [134, 148]
    ];
    const pTrunkGeo = new THREE.CylinderGeometry(0.14, 0.24, 5.5, 6);
    const pTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.95 });
    const pLeafGeo = new THREE.ConeGeometry(2.1, 1.3, 6);
    const pLeafMat = new THREE.MeshStandardMaterial({ color: 0x355e3b, roughness: 0.8 });

    const pTrunks = new THREE.InstancedMesh(pTrunkGeo, pTrunkMat, palmCoords.length);
    const pLeaves = new THREE.InstancedMesh(pLeafGeo, pLeafMat, palmCoords.length);
    palmCoords.forEach(([x, z], i) => {
      dummy.position.set(x, 2.75, z);
      dummy.rotation.set(0.06, i * 1.1, 0.04);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + 0.15, 5.6, z + 0.1);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.set(1.1, 0.9, 1.1);
      dummy.updateMatrix();
      pLeaves.setMatrixAt(i, dummy.matrix);
    });
    pTrunks.instanceMatrix.needsUpdate = true;
    pLeaves.instanceMatrix.needsUpdate = true;
    this.scene.add(pTrunks, pLeaves);

    // 3. Trimmed Cypresses framing City Hall Plaza
    const cypressCoords: Array<[number, number]> = [
      [-14, -84], [-14, -92], [14, -84], [14, -92],
      [-12, -104], [12, -104]
    ];
    const cGeo = new THREE.ConeGeometry(0.9, 4.6, 7);
    const cMat = new THREE.MeshStandardMaterial({ color: 0x1f3a2e, roughness: 0.85 });
    const cypresses = new THREE.InstancedMesh(cGeo, cMat, cypressCoords.length);
    cypressCoords.forEach(([x, z], i) => {
      dummy.position.set(x, 2.3, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cypresses.setMatrixAt(i, dummy.matrix);
    });
    cypresses.instanceMatrix.needsUpdate = true;
    this.scene.add(cypresses);
  }

  private createOldHarborPier(): void {
    const dockPos = this.pier19Pos;

    // 1. Water Surface
    const waterGeo = new THREE.PlaneGeometry(700, 340);
    this.waterTex = getWaterRippleTexture();
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.waterTex,
      emissive: 0x103558,
      emissiveMap: this.waterTex,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.35
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.45, -360);
    this.scene.add(water);

    // Bobbing harbor channel buoys with glowing navigation lights
    const buoyCoords: Array<{ x: number; z: number; col: number }> = [
      { x: 40, z: -232, col: 0xef4444 },
      { x: 85, z: -242, col: 0x22c55e },
      { x: 60, z: -255, col: 0xef4444 }
    ];
    buoyCoords.forEach(b => {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.85, 2.2, 8),
        new THREE.MeshStandardMaterial({ color: b.col, roughness: 0.5 })
      );
      body.position.y = 0.6;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 8),
        new THREE.MeshBasicMaterial({ color: b.col })
      );
      bulb.position.y = 1.9;
      grp.add(body, bulb);
      grp.position.set(b.x, -0.35, b.z);
      this.scene.add(grp);
      this.harborBuoys.push(grp);
    });

    // 2. Concrete Pier / Wharf Platform (submerged quay base, deck top at y = 0.08 so characters/cars stand cleanly)
    const pierGeo = new THREE.BoxGeometry(95, 1.2, 90);
    const pierMat = new THREE.MeshStandardMaterial({
      color: 0x333b45,
      roughness: 0.9,
      metalness: 0.1
    });
    const pier = new THREE.Mesh(pierGeo, pierMat);
    pier.position.set(dockPos.x, -0.52, dockPos.z);
    pier.receiveShadow = true;
    this.scene.add(pier);

    // Dock road for minimap
    this.roads.push({ x1: 50, z1: -120, x2: dockPos.x, z2: dockPos.z, width: 12 });

    // 3. Pier 19 Cold Storage Warehouse (Hollow Structure with Accessible Interior)
    const whWallMat = new THREE.MeshStandardMaterial({
      color: 0x222a36,
      roughness: 0.75,
      metalness: 0.3
    });
    const whRoofMat = new THREE.MeshStandardMaterial({
      color: 0x161b22,
      roughness: 0.85,
      metalness: 0.2
    });

    // 3a. Warehouse Walls & Roof
    // Back Wall (Z = -184)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(32, 14, 1.2), whWallMat);
    backWall.position.set(dockPos.x + 20, 7, dockPos.z - 4);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.scene.add(backWall);
    this.colliders.push(new THREE.Box3().setFromObject(backWall));

    // Left Wall (X = 69)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 28), whWallMat);
    leftWall.position.set(dockPos.x + 4, 7, dockPos.z + 10);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);
    this.colliders.push(new THREE.Box3().setFromObject(leftWall));

    // Right Wall (X = 101)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 14, 28), whWallMat);
    rightWall.position.set(dockPos.x + 36, 7, dockPos.z + 10);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);
    this.colliders.push(new THREE.Box3().setFromObject(rightWall));

    // Roof
    const roof = new THREE.Mesh(new THREE.BoxGeometry(33, 1, 29), whRoofMat);
    roof.position.set(dockPos.x + 20, 14.5, dockPos.z + 10);
    this.scene.add(roof);

    // Front Wall Left Segment
    const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(11.5, 14, 1.2), whWallMat);
    frontWallLeft.position.set(dockPos.x + 9.75, 7, dockPos.z + 24);
    this.scene.add(frontWallLeft);
    this.colliders.push(new THREE.Box3().setFromObject(frontWallLeft));

    // Front Wall Right Segment
    const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(11.5, 14, 1.2), whWallMat);
    frontWallRight.position.set(dockPos.x + 30.25, 7, dockPos.z + 24);
    this.scene.add(frontWallRight);
    this.colliders.push(new THREE.Box3().setFromObject(frontWallRight));

    // Front Wall Header Beam (above roll-up door)
    const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(9, 6.5, 1.2), whWallMat);
    frontHeader.position.set(dockPos.x + 20, 10.75, dockPos.z + 24);
    this.scene.add(frontHeader);

    // Roll-up Shutter Door
    const shutterMat = new THREE.MeshStandardMaterial({
      color: 0x3b4252,
      metalness: 0.8,
      roughness: 0.35
    });
    this.warehouseShutterMesh = new THREE.Mesh(new THREE.BoxGeometry(8.6, 7.5, 0.4), shutterMat);
    this.warehouseShutterMesh.position.set(dockPos.x + 20, 3.75, dockPos.z + 24);
    this.warehouseShutterMesh.castShadow = true;
    this.scene.add(this.warehouseShutterMesh);

    this.warehouseShutterCollider = new THREE.Box3().setFromObject(this.warehouseShutterMesh);
    this.colliders.push(this.warehouseShutterCollider);

    this.buildingRects.push({ x: dockPos.x + 20, z: dockPos.z + 10, w: 32, d: 28 });

    // Warehouse Neon Sign
    const signGeo = new THREE.BoxGeometry(16, 1.4, 0.2);
    const signMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 }); // Cyan neon
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(dockPos.x + 20, 12.5, dockPos.z + 24.7);
    this.scene.add(sign);

    // 3b. Warehouse 19 Interior
    // Interior Concrete Floor (sits cleanly on lowered pier deck top y = 0.08)
    const interiorFloor = new THREE.Mesh(
      new THREE.BoxGeometry(31, 0.08, 27),
      new THREE.MeshStandardMaterial({ color: 0x252a32, roughness: 0.95 })
    );
    interiorFloor.position.set(dockPos.x + 20, 0.1, dockPos.z + 10);
    this.scene.add(interiorFloor);

    // Cold Industrial Blue Overhead Lamps
    const lamp1 = new THREE.PointLight(0x93c5fd, 2.5, 22);
    lamp1.position.set(dockPos.x + 20, 9.5, dockPos.z + 16);
    this.scene.add(lamp1);

    const lamp2 = new THREE.PointLight(0x67e8f9, 2.5, 22);
    lamp2.position.set(dockPos.x + 20, 9.5, dockPos.z + 4);
    this.scene.add(lamp2);

    // Industrial Storage Shelving Racks (Left side & Right side)
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 });

    // Left Shelf Rack
    const leftRack = new THREE.Mesh(new THREE.BoxGeometry(3.5, 7, 14), rackMat);
    leftRack.position.set(dockPos.x + 9, 3.5, dockPos.z + 8);
    this.scene.add(leftRack);
    this.colliders.push(new THREE.Box3().setFromObject(leftRack));

    // Right Shelf Rack
    const rightRack = new THREE.Mesh(new THREE.BoxGeometry(3.5, 7, 14), rackMat);
    rightRack.position.set(dockPos.x + 31, 3.5, dockPos.z + 8);
    this.scene.add(rightRack);
    this.colliders.push(new THREE.Box3().setFromObject(rightRack));

    // Office Desk & Manifest Computer Terminal (at warehouseDeskPos: 92, 0, -178)
    const deskMesh = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.2, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 })
    );
    deskMesh.position.set(this.warehouseDeskPos.x, 0.6, this.warehouseDeskPos.z);
    this.scene.add(deskMesh);
    this.colliders.push(new THREE.Box3().setFromObject(deskMesh));

    // Glowing Computer Terminal Screen
    const screenMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.8, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }) // Glowing cyan display
    );
    screenMesh.position.set(this.warehouseDeskPos.x, 1.6, this.warehouseDeskPos.z - 0.5);
    this.scene.add(screenMesh);

    // Cold Storage Locker 4B (at warehouseLockerPos: 78, 0, -180)
    const lockerMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 3.2, 1.6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 })
    );
    lockerMesh.position.set(this.warehouseLockerPos.x, 1.6, this.warehouseLockerPos.z);
    this.scene.add(lockerMesh);
    this.colliders.push(new THREE.Box3().setFromObject(lockerMesh));

    // Electronic Keypad Glow
    const keypadGlow = new THREE.PointLight(0x10b981, 1.5, 4); // Emerald lock glow
    keypadGlow.position.set(this.warehouseLockerPos.x, 2.0, this.warehouseLockerPos.z + 0.9);
    this.scene.add(keypadGlow);

    // 4. Harbor Gantry Crane
    const craneMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.6, roughness: 0.4 });
    const craneTower = new THREE.Mesh(new THREE.BoxGeometry(3.5, 32, 3.5), craneMat);
    craneTower.position.set(dockPos.x - 28, 16, dockPos.z - 20);
    craneTower.castShadow = true;
    this.scene.add(craneTower);

    const craneArm = new THREE.Mesh(new THREE.BoxGeometry(36, 2.5, 2.5), craneMat);
    craneArm.position.set(dockPos.x - 14, 30, dockPos.z - 20);
    craneArm.castShadow = true;
    this.scene.add(craneArm);

    // 5. Stacked Shipping Containers (Red, Blue, Green, Orange)
    const containerColors = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xc2410c];
    const containerCoords = [
      { x: dockPos.x - 15, z: dockPos.z + 15, h: 0, c: 0 },
      { x: dockPos.x - 15, z: dockPos.z + 15, h: 2.8, c: 1 },
      { x: dockPos.x - 15, z: dockPos.z + 8, h: 0, c: 2 },
      { x: dockPos.x - 22, z: dockPos.z + 15, h: 0, c: 3 },
      { x: dockPos.x - 22, z: dockPos.z + 8, h: 0, c: 0 },
      { x: dockPos.x - 22, z: dockPos.z + 8, h: 2.8, c: 2 },
      { x: dockPos.x + 5, z: dockPos.z - 25, h: 0, c: 1 },
      { x: dockPos.x + 5, z: dockPos.z - 25, h: 2.8, c: 3 },
      { x: dockPos.x + 13, z: dockPos.z - 25, h: 0, c: 0 }
    ];

    containerCoords.forEach(cc => {
      const cGeo = new THREE.BoxGeometry(6.2, 2.6, 2.8);
      const cMat = new THREE.MeshStandardMaterial({
        color: containerColors[cc.c],
        roughness: 0.65,
        metalness: 0.4
      });
      const cMesh = new THREE.Mesh(cGeo, cMat);
      cMesh.position.set(cc.x, 1.3 + cc.h, cc.z);
      cMesh.castShadow = true;
      cMesh.receiveShadow = true;
      this.scene.add(cMesh);

      const cBox = new THREE.Box3().setFromObject(cMesh);
      this.colliders.push(cBox);
      this.buildingRects.push({ x: cc.x, z: cc.z, w: 6.2, d: 2.8 });
    });

    this.pois.push({
      id: 'pier_19',
      name: 'Pier 19 Old Harbor',
      position: new THREE.Vector3(dockPos.x, 0, dockPos.z),
      type: 'docks'
    });
  }

  private createSouthsideDiner(): void {
    const pos = this.southsideDinerBuildingPos;
    const patio = this.southsideDinerPos;
    const width = 22;
    const depth = 16;
    const height = 5.5;

    // Main Diner Structure (Retro Brick & Stainless Steel)
    const dMat = new THREE.MeshStandardMaterial({
      color: 0x451a03, // Dark red-brown brick
      roughness: 0.8,
      metalness: 0.2
    });

    const dinerMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), dMat);
    dinerMesh.position.set(pos.x, height / 2, pos.z);
    dinerMesh.castShadow = true;
    dinerMesh.receiveShadow = true;
    this.scene.add(dinerMesh);

    // Collider
    const bbox = new THREE.Box3().setFromObject(dinerMesh);
    this.colliders.push(bbox);
    this.buildingRects.push({ x: pos.x, z: pos.z, w: width, d: depth });

    // Stainless Steel Roof Trim
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      metalness: 0.85,
      roughness: 0.25
    });
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.45, depth + 0.8), trimMat);
    roofTrim.position.set(pos.x, height + 0.2, pos.z);
    this.scene.add(roofTrim);

    // Warm Illuminated Windows
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfef08a,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });
    [-6, 0, 6].forEach(dx => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.2), winMat);
      win.position.set(pos.x + dx, 2.5, pos.z - depth / 2 - 0.1);
      this.scene.add(win);
    });

    // Neon Roof Sign: "SOUTHSIDE DINER // 24H"
    const signGeo = new THREE.BoxGeometry(10, 1.2, 0.3);
    const signMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b }); // Amber neon
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(pos.x, height + 1.2, pos.z - depth / 2 + 0.5);
    this.scene.add(sign);

    // Outdoor Patio Awning & Tables (Where Mara Vale meets Kaleb)
    const awningMat = new THREE.MeshStandardMaterial({ color: 0x991b1b }); // Burgundy red awning
    const awning = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 5), awningMat);
    awning.position.set(patio.x, 3.6, patio.z - 1.2);
    this.scene.add(awning);

    const tableMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
    [-3, 3].forEach(tx => {
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.9, 12), tableMat);
      table.position.set(patio.x + tx, 0.45, patio.z - 1.2);
      this.scene.add(table);
    });

    // Warm Patio Lighting
    const patioLight = new THREE.PointLight(0xf59e0b, 2.8, 16);
    patioLight.position.set(patio.x, 3.2, patio.z);
    this.scene.add(patioLight);

    this.pois.push({
      id: 'southside_diner',
      name: 'Southside Diner (Mara Vale)',
      position: patio.clone(),
      type: 'diner'
    });
  }

  private createMeridianOffice(): void {
    const pos = this.meridianOfficePos;
    const width = 36;
    const depth = 26;
    const height = 28;

    // Corporate Tower Base (Polished Dark Slate & Glass). The ground floor is
    // hollow with a real door opening so the M05 archive desk is reachable by
    // walking in; previously a single solid box made the objective impossible.
    const oMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.3,
      metalness: 0.7
    });

    const wallT = 1.2;
    const doorW = 6.4;
    const doorH = 3.4;
    const frontZ = pos.z + depth / 2 - wallT / 2;

    const addWall = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number
    ): THREE.Mesh => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), oMat);
      wall.position.set(x, y, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.colliders.push(new THREE.Box3().setFromObject(wall));
      return wall;
    };

    // Back / left / right walls
    addWall(width, height, wallT, pos.x, height / 2, pos.z - depth / 2 + wallT / 2);
    addWall(wallT, height, depth, pos.x - width / 2 + wallT / 2, height / 2, pos.z);
    addWall(wallT, height, depth, pos.x + width / 2 - wallT / 2, height / 2, pos.z);

    // Front wall split around the entrance
    const frontSegmentWidth = (width - doorW) / 2;
    addWall(
      frontSegmentWidth,
      height,
      wallT,
      pos.x - (doorW / 2 + frontSegmentWidth / 2),
      height / 2,
      frontZ
    );
    addWall(
      frontSegmentWidth,
      height,
      wallT,
      pos.x + (doorW / 2 + frontSegmentWidth / 2),
      height / 2,
      frontZ
    );
    // Header above the doorway
    addWall(doorW, height - doorH, wallT, pos.x, doorH + (height - doorH) / 2, frontZ);

    // Roof + accessible lobby floor and low ceiling
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width, 0.5, depth), oMat);
    roof.position.set(pos.x, height + 0.25, pos.z);
    roof.castShadow = true;
    this.scene.add(roof);

    const lobbyFloor = new THREE.Mesh(
      new THREE.BoxGeometry(width - wallT * 2, 0.06, depth - wallT * 2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
    );
    lobbyFloor.position.set(pos.x, 0.03, pos.z);
    lobbyFloor.receiveShadow = true;
    this.scene.add(lobbyFloor);

    const lobbyCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(width - wallT * 2, 0.2, depth - wallT * 2),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 })
    );
    lobbyCeiling.position.set(pos.x, 4.4, pos.z);
    this.scene.add(lobbyCeiling);

    const lobbyLightA = new THREE.PointLight(0x93c5fd, 2.4, 18);
    lobbyLightA.position.set(pos.x, 3.9, pos.z + 5);
    this.scene.add(lobbyLightA);
    const lobbyLightB = new THREE.PointLight(0x93c5fd, 2.4, 18);
    lobbyLightB.position.set(pos.x, 3.9, pos.z - 5);
    this.scene.add(lobbyLightB);

    this.buildingRects.push({ x: pos.x, z: pos.z, w: width, d: depth });

    // Office Floor Windows (Cyan / Corporate Blue Glow)
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      roughness: 0.1
    });

    for (let floor = 1; floor < 5; floor++) {
      [-12, -4, 4, 12].forEach(wx => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 0.2), glassMat);
        win.position.set(pos.x + wx, floor * 5.2 + 2, pos.z + depth / 2 + 0.12);
        this.scene.add(win);
      });
    }

    // Entrance Canopy & Cyan Neon Sign: "MERIDIAN PROPERTIES"
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.5, 6), canopyMat);
    canopy.position.set(pos.x, 4.5, pos.z + depth / 2 + 3);
    this.scene.add(canopy);

    const signGeo = new THREE.BoxGeometry(14, 1.0, 0.2);
    const signMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 }); // Cyan neon
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(pos.x, 5.4, pos.z + depth / 2 + 0.2);
    this.scene.add(sign);

    // Front Lobby Archival Desk & Terminal (Evidence Collection Target)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.4 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 1.8), deskMat);
    desk.position.set(this.meridianDeskPos.x, 0.55, this.meridianDeskPos.z);
    this.scene.add(desk);

    // File Archive Cabinet
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 });
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 1.4), cabinetMat);
    cabinet.position.set(this.meridianDeskPos.x + 2.8, 1.3, this.meridianDeskPos.z);
    this.scene.add(cabinet);

    // Terminal Screen (Cyan Glow)
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.2
    });
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.1), screenMat);
    screen.position.set(this.meridianDeskPos.x, 1.4, this.meridianDeskPos.z - 0.2);
    this.scene.add(screen);

    // Entrance illumination
    const officeLight = new THREE.PointLight(0x38bdf8, 3.0, 18);
    officeLight.position.set(pos.x, 4.0, pos.z + depth / 2 + 2);
    this.scene.add(officeLight);

    this.pois.push({
      id: 'meridian_properties',
      name: 'Meridian Properties Corporate Office',
      position: new THREE.Vector3(pos.x, 0, pos.z + depth / 2 + 2),
      type: 'office'
    });
  }

  private createRedevelopmentZone(): void {
    const pos = this.redevelopmentSitePos;
    const meetPos = this.contractorMeetingPos;

    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8 });
    const hazardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });

    // Construction Fence / Barrier perimeter around site
    for (let i = -16; i <= 16; i += 8) {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(6, 1.4, 0.4), hazardMat);
      barrier.position.set(pos.x + i, 0.7, pos.z + 10);
      this.scene.add(barrier);
      this.colliders.push(new THREE.Box3().setFromObject(barrier));
    }

    // Overlook staging platform near pos (45, 0, -100)
    const overlookPlat = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 8), barrierMat);
    overlookPlat.position.set(pos.x, 0.12, pos.z);
    overlookPlat.receiveShadow = true;
    this.scene.add(overlookPlat);

    // Hazard sign: "EASTLINE REDEVELOPMENT // DEMOLITION IN PROGRESS"
    const signGroup = new THREE.Group();
    signGroup.position.set(pos.x, 2.5, pos.z + 9.8);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.2, 0.1), hazardMat);
    signGroup.add(signBoard);
    const signBorder = new THREE.Mesh(new THREE.BoxGeometry(4.7, 1.4, 0.05), steelMat);
    signGroup.add(signBorder);
    this.scene.add(signGroup);

    // Construction Floodlight pole at overlook
    const floodlightPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5), steelMat);
    floodlightPole.position.set(pos.x - 4, 2.5, pos.z - 3);
    this.scene.add(floodlightPole);
    const floodlightLamp = new THREE.PointLight(0xfef08a, 2.8, 22);
    floodlightLamp.position.set(pos.x - 4, 5, pos.z - 3);
    this.scene.add(floodlightLamp);

    // Demolition rubble / stacks in construction yard between pos and meetPos
    const rubbleMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95 });
    const rubble1 = new THREE.Mesh(new THREE.BoxGeometry(5, 2.2, 6), rubbleMat);
    rubble1.position.set(58, 1.1, -108);
    this.scene.add(rubble1);
    this.colliders.push(new THREE.Box3().setFromObject(rubble1));

    // Scaffolding tower near meeting spot
    const scaffold = new THREE.Mesh(new THREE.BoxGeometry(3, 8, 3), steelMat);
    scaffold.position.set(meetPos.x - 5, 4, meetPos.z);
    this.scene.add(scaffold);
    this.colliders.push(new THREE.Box3().setFromObject(scaffold));

    // Shipping container in the alley at meeting spot
    const meetContainer = new THREE.Mesh(
      new THREE.BoxGeometry(3, 2.8, 7),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 })
    );
    meetContainer.position.set(meetPos.x + 3.5, 1.4, meetPos.z);
    this.scene.add(meetContainer);
    this.colliders.push(new THREE.Box3().setFromObject(meetContainer));

    // Wooden cargo pallets at meeting spot
    const palletMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
    const pallet = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 2.2), palletMat);
    pallet.position.set(meetPos.x, 0.2, meetPos.z);
    this.scene.add(pallet);

    // Dim meeting area light
    const alleyLight = new THREE.PointLight(0xf59e0b, 1.5, 12);
    alleyLight.position.set(meetPos.x, 3.5, meetPos.z);
    this.scene.add(alleyLight);

    // POI Registration
    this.pois.push({
      id: 'redevelopment_site',
      name: 'Eastline Redevelopment Zone',
      position: this.redevelopmentSitePos.clone(),
      type: 'office'
    });
  }

  private createShellOffice(): void {
    const pos = this.shellOfficePos;
    const width = 22;
    const depth = 20;
    const height = 18;

    // Commercial Office Building (Dark granite & tinted architectural glass)
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.65
    });
    const officeMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), bMat);
    officeMesh.position.set(pos.x, height / 2, pos.z - depth / 2);
    officeMesh.castShadow = true;
    officeMesh.receiveShadow = true;
    this.scene.add(officeMesh);

    const bbox = new THREE.Box3().setFromObject(officeMesh);
    this.colliders.push(bbox);
    this.buildingRects.push({ x: pos.x, z: pos.z - depth / 2, w: width, d: depth });

    // Entrance Canopy
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 4), canopyMat);
    canopy.position.set(pos.x, 3.8, pos.z + 1);
    this.scene.add(canopy);

    // Glass Double Entrance Doors
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.1
    });
    const doors = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.0, 0.15), glassMat);
    doors.position.set(pos.x, 1.5, pos.z + 0.05);
    this.scene.add(doors);

    // Directory Plaque on exterior wall (Right of door, target for identify_shell_company)
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.6, 0.12), brassMat);
    plaque.position.set(pos.x + 2.8, 1.8, pos.z + 0.1);
    this.scene.add(plaque);

    // Corporate Name Neon Sign: "APEX LAND HOLDINGS LLC"
    const signGeo = new THREE.BoxGeometry(11, 1.0, 0.2);
    const signMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(pos.x, 4.8, pos.z + 0.2);
    this.scene.add(sign);

    // Entrance illumination
    const porchLight = new THREE.PointLight(0x38bdf8, 2.2, 14);
    porchLight.position.set(pos.x, 3.5, pos.z + 1.2);
    this.scene.add(porchLight);

    // Register POI
    this.pois.push({
      id: 'apex_land_holdings',
      name: 'Apex Land Holdings (Shell Office)',
      position: this.shellOfficePos.clone(),
      type: 'office'
    });
  }

  private createHarborDepotCache(): void {
    const pos = this.harborDepotPos;

    // Security Chainlink / Steel Fence Enclosure (approx 6m x 6m around cache)
    const fenceMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.85,
      roughness: 0.35,
      wireframe: true
    });
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.2
    });

    // Fence Posts
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5);
    const postOffsets = [
      { x: -3, z: -3 },
      { x: 3, z: -3 },
      { x: -3, z: 3 },
      { x: 1, z: 3 } // Leave gap between 1 and 3 for gate entrance
    ];

    postOffsets.forEach(offset => {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(pos.x + offset.x, 1.25, pos.z + offset.z);
      this.scene.add(post);
    });

    // Fence Panels (North, West, South partial, East)
    // North wall (Z = -3)
    const northFence = new THREE.Mesh(new THREE.BoxGeometry(6, 2.2, 0.1), fenceMat);
    northFence.position.set(pos.x, 1.1, pos.z - 3);
    this.scene.add(northFence);
    this.colliders.push(new THREE.Box3().setFromObject(northFence));

    // West wall (X = -3)
    const westFence = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 6), fenceMat);
    westFence.position.set(pos.x - 3, 1.1, pos.z);
    this.scene.add(westFence);
    this.colliders.push(new THREE.Box3().setFromObject(westFence));

    // East wall (X = 3)
    const eastFence = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 6), fenceMat);
    eastFence.position.set(pos.x + 3, 1.1, pos.z);
    this.scene.add(eastFence);
    this.colliders.push(new THREE.Box3().setFromObject(eastFence));

    // South wall (partial: left side from -3 to 0, open from 0 to 3)
    const southFence = new THREE.Mesh(new THREE.BoxGeometry(3, 2.2, 0.1), fenceMat);
    southFence.position.set(pos.x - 1.5, 1.1, pos.z + 3);
    this.scene.add(southFence);
    this.colliders.push(new THREE.Box3().setFromObject(southFence));

    // Concrete pad foundation
    const padMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.2, 5.8), padMat);
    pad.position.set(pos.x, 0.1, pos.z);
    this.scene.add(pad);

    // Contraband Cache Tactical Locker Mesh
    const lockerMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.75,
      roughness: 0.3
    });
    const locker = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 1.1), lockerMat);
    locker.position.set(pos.x, 0.525, pos.z);
    locker.castShadow = true;
    locker.receiveShadow = true;
    this.scene.add(locker);

    // Add locker collider
    const lockerBox = new THREE.Box3().setFromObject(locker);
    this.colliders.push(lockerBox);

    // Glowing electronic keypad / indicator
    const keypadMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.2, 0.05), keypadMat);
    keypad.position.set(pos.x, 0.7, pos.z + 0.56);
    this.scene.add(keypad);

    // Keypad indicator light & depot floodlight
    const cacheLight = new THREE.PointLight(0x06b6d4, 2.2, 8);
    cacheLight.position.set(pos.x, 1.2, pos.z + 0.6);
    this.scene.add(cacheLight);

    const depotFloodlight = new THREE.PointLight(0x38bdf8, 1.8, 16);
    depotFloodlight.position.set(pos.x - 2.8, 2.6, pos.z - 2.8);
    this.scene.add(depotFloodlight);

    // Register POI
    this.pois.push({
      id: 'harbor_depot_cache',
      name: 'Harbor Depot Cache',
      position: this.harborDepotPos.clone(),
      type: 'docks'
    });
  }

  private createFinanceOffice(): void {
    const pos = this.financeOfficePos;
    const width = 28;
    const height = 26;
    const depth = 22;

    // Corporate Headquarters Shell (Emerald obsidian granite). Hollow ground
    // floor with an open entrance so the M08 archive and executive terminal
    // can actually be reached on foot.
    const officeMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      roughness: 0.25,
      metalness: 0.75
    });

    const centerZ = pos.z - depth / 2;
    const wallT = 1.2;
    const doorW = 5.6;
    const doorH = 3.4;
    const frontZ = pos.z - wallT / 2;

    const addWall = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number
    ): THREE.Mesh => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), officeMat);
      wall.position.set(x, y, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.colliders.push(new THREE.Box3().setFromObject(wall));
      return wall;
    };

    addWall(width, height, wallT, pos.x, height / 2, centerZ - depth / 2 + wallT / 2);
    addWall(wallT, height, depth, pos.x - width / 2 + wallT / 2, height / 2, centerZ);
    addWall(wallT, height, depth, pos.x + width / 2 - wallT / 2, height / 2, centerZ);

    const frontSegmentWidth = (width - doorW) / 2;
    addWall(
      frontSegmentWidth,
      height,
      wallT,
      pos.x - (doorW / 2 + frontSegmentWidth / 2),
      height / 2,
      frontZ
    );
    addWall(
      frontSegmentWidth,
      height,
      wallT,
      pos.x + (doorW / 2 + frontSegmentWidth / 2),
      height / 2,
      frontZ
    );
    addWall(doorW, height - doorH, wallT, pos.x, doorH + (height - doorH) / 2, frontZ);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(width, 0.5, depth), officeMat);
    roof.position.set(pos.x, height + 0.25, centerZ);
    roof.castShadow = true;
    this.scene.add(roof);

    const officeFloor = new THREE.Mesh(
      new THREE.BoxGeometry(width - wallT * 2, 0.06, depth - wallT * 2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
    );
    officeFloor.position.set(pos.x, 0.03, centerZ);
    officeFloor.receiveShadow = true;
    this.scene.add(officeFloor);

    const officeCeiling = new THREE.Mesh(
      new THREE.BoxGeometry(width - wallT * 2, 0.2, depth - wallT * 2),
      new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.9 })
    );
    officeCeiling.position.set(pos.x, 4.4, centerZ);
    this.scene.add(officeCeiling);

    const lobbyLightA = new THREE.PointLight(0x6ee7b7, 2.2, 16);
    lobbyLightA.position.set(pos.x, 3.9, centerZ + 5);
    this.scene.add(lobbyLightA);
    const lobbyLightB = new THREE.PointLight(0x6ee7b7, 2.2, 16);
    lobbyLightB.position.set(pos.x, 3.9, centerZ - 5);
    this.scene.add(lobbyLightB);

    this.buildingRects.push({ x: pos.x, z: centerZ, w: width, d: depth });

    // Architectural floor window strips
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.6,
      roughness: 0.1,
      metalness: 0.9
    });
    for (let floor = 1; floor <= 4; floor++) {
      [-10, -3, 3, 10].forEach(wx => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.6, 0.2), windowMat);
        win.position.set(pos.x + wx, floor * 5.2 + 2, pos.z + 0.12);
        this.scene.add(win);
      });
    }

    // Side Service / Main Infiltration Entrance Canopy
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 4), canopyMat);
    canopy.position.set(pos.x, 3.8, pos.z + 1);
    this.scene.add(canopy);

    // Glass Entrance Doors (held open on either side of the doorway)
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.5,
      roughness: 0.1
    });
    [-1, 1].forEach(side => {
      const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.0, 0.12), glassMat);
      doorPanel.position.set(pos.x + side * (doorW / 2 - 0.9), 1.5, pos.z + 0.7);
      doorPanel.rotation.y = side * 0.9;
      this.scene.add(doorPanel);
    });

    // Emerald Neon Sign: "VESPERA MUNICIPAL TRUST"
    const signGeo = new THREE.BoxGeometry(14, 1.1, 0.2);
    const signMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(pos.x, 4.8, pos.z + 0.2);
    this.scene.add(sign);

    // Entrance Porch Light (Emerald Neon Glow)
    const porchLight = new THREE.PointLight(0x10b981, 2.8, 16);
    porchLight.position.set(pos.x, 3.5, pos.z + 1.5);
    this.scene.add(porchLight);

    // Archive Filing Cabinets Props at financeArchivePos (-38, 0, -140)
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 1.2), cabinetMat);
    cabinet.position.set(this.financeArchivePos.x, 1.4, this.financeArchivePos.z);
    this.scene.add(cabinet);

    // Document Archival Stacks / Boxes
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.7 });
    const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.6), boxMat);
    box1.position.set(this.financeArchivePos.x + 1.2, 0.25, this.financeArchivePos.z);
    this.scene.add(box1);
    const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.55), boxMat);
    box2.position.set(this.financeArchivePos.x + 1.2, 0.7, this.financeArchivePos.z);
    this.scene.add(box2);

    // Executive Terminal Desk Props at financeTerminalPos (-33, 0, -142)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x291810, roughness: 0.4 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 1.8), deskMat);
    desk.position.set(this.financeTerminalPos.x, 0.55, this.financeTerminalPos.z);
    this.scene.add(desk);

    // Glowing Terminal Screen (Emerald Green Glow)
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 2.5
    });
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.1), screenMat);
    screen.position.set(this.financeTerminalPos.x, 1.4, this.financeTerminalPos.z - 0.2);
    this.scene.add(screen);

    // Workstation ambient spotlight
    const termLight = new THREE.PointLight(0x10b981, 2.0, 8);
    termLight.position.set(this.financeTerminalPos.x, 1.8, this.financeTerminalPos.z);
    this.scene.add(termLight);

    // Register POI
    this.pois.push({
      id: 'vespera_municipal_trust',
      name: 'Vespera Municipal Trust',
      position: this.financeOfficePos.clone(),
      type: 'office'
    });
  }

  private createVSSFacility(): void {
    const pos = this.vssFacilityPos;
    const width = 32;
    const height = 14;
    const depth = 28;

    // Heavy Industrial Reinforced Concrete & Dark Steel
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x181e26,
      roughness: 0.85,
      metalness: 0.4
    });

    // Main compound structure
    const facilityMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
    facilityMesh.position.set(pos.x, height / 2, pos.z);
    facilityMesh.castShadow = true;
    facilityMesh.receiveShadow = true;
    this.scene.add(facilityMesh);

    const box = new THREE.Box3().setFromObject(facilityMesh);
    this.colliders.push(box);
    this.buildingRects.push({ x: pos.x, z: pos.z, w: width, d: depth });

    // VSS Corporate Header Sign
    const signMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.8,
      roughness: 0.2
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(16, 1.8, 0.4), signMat);
    sign.position.set(pos.x, height - 1.5, pos.z + depth / 2 + 0.25);
    this.scene.add(sign);

    // Red warning accent beacon
    const beacon = new THREE.PointLight(0xef4444, 2.5, 18);
    beacon.position.set(pos.x + width / 2 - 2, height + 1, pos.z + depth / 2 - 2);
    this.scene.add(beacon);

    // Server Terminal inside control hub
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x09090b, metalness: 0.9, roughness: 0.3 });
    [-1.8, 0, 1.8].forEach(offset => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.2, 0.9), rackMat);
      rack.position.set(this.vssTerminalPos.x + offset, 1.6, this.vssTerminalPos.z - 2);
      this.scene.add(rack);
    });

    // Central terminal console desk
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.2), deskMat);
    desk.position.set(this.vssTerminalPos.x, 0.45, this.vssTerminalPos.z);
    this.scene.add(desk);

    // CCTV Surveillance Monitor Screen
    const screenMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.2,
      roughness: 0.2
    });
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.1), screenMat);
    monitor.position.set(this.vssCCTVPos.x, 1.5, this.vssCCTVPos.z);
    this.scene.add(monitor);

    const termLight = new THREE.PointLight(0x38bdf8, 2.2, 10);
    termLight.position.set(this.vssTerminalPos.x, 2.0, this.vssTerminalPos.z);
    this.scene.add(termLight);

    // Register POI
    this.pois.push({
      id: 'vss_strategic_security',
      name: 'VSS Strategic Security',
      position: this.vssFacilityPos.clone(),
      type: 'office'
    });
  }

  private createEastlineRailYard(): void {
    const pos = this.railYardPos;

    // Gravel Ground Deck
    const ballastMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.95
    });
    const ground = new THREE.Mesh(new THREE.BoxGeometry(38, 0.1, 40), ballastMat);
    ground.position.set(pos.x, 0.05, pos.z);
    this.scene.add(ground);

    // Freight Shipping Containers (Stacked)
    const containerColors = [0x991b1b, 0x1e3a8a, 0x334155, 0xd97706];
    const cWidth = 3.2;
    const cHeight = 3.2;
    const cLength = 8.5;

    [
      { x: pos.x - 12, y: 1.6, z: pos.z - 8, c: containerColors[0] },
      { x: pos.x - 12, y: 4.8, z: pos.z - 8, c: containerColors[1] },
      { x: pos.x - 12, y: 1.6, z: pos.z + 2, c: containerColors[2] },
      { x: pos.x + 12, y: 1.6, z: pos.z - 5, c: containerColors[3] },
      { x: pos.x + 12, y: 1.6, z: pos.z + 5, c: containerColors[0] }
    ].forEach(c => {
      const cMesh = new THREE.Mesh(
        new THREE.BoxGeometry(cWidth, cHeight, cLength),
        new THREE.MeshStandardMaterial({ color: c.c, roughness: 0.7, metalness: 0.3 })
      );
      cMesh.position.set(c.x, c.y, c.z);
      this.scene.add(cMesh);
      const cBox = new THREE.Box3().setFromObject(cMesh);
      this.colliders.push(cBox);
      this.buildingRects.push({ x: c.x, z: c.z, w: cWidth, d: cLength });
    });

    // Sodium Overpass Worklight
    const floodlight = new THREE.PointLight(0xfef08a, 3.5, 30);
    floodlight.position.set(pos.x, 8.5, pos.z);
    this.scene.add(floodlight);

    // Register POI
    this.pois.push({
      id: 'eastline_railyard',
      name: 'Eastline Freight Rail Yard',
      position: this.railYardPos.clone(),
      type: 'docks'
    });
  }

  private createVBNBroadcastStation(): void {
    const pos = this.vbnStationPos;
    const width = 18;
    const depth = 16;
    const height = 7.5;
    const wallThick = 0.8;
    const doorHalf = 3.2; // 6.4m wide west entrance facing East Avenue

    // Concrete plaza apron connecting East Avenue to station front
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.92 })
    );
    plaza.position.set(pos.x - 4, 0.07, pos.z);
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    // Interior control room floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.8, 0.16, depth - 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.75, metalness: 0.2 })
    );
    floor.position.set(pos.x, 0.12, pos.z);
    floor.receiveShadow = true;
    this.scene.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x1f2733,
      roughness: 0.65,
      metalness: 0.35
    });

    // East back wall
    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, height, depth), wallMat);
    eastWall.position.set(pos.x + width / 2, height / 2, pos.z);
    eastWall.castShadow = true;
    eastWall.receiveShadow = true;
    this.scene.add(eastWall);
    this.colliders.push(new THREE.Box3().setFromObject(eastWall));

    // North wall
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, wallThick), wallMat);
    northWall.position.set(pos.x, height / 2, pos.z - depth / 2);
    northWall.castShadow = true;
    northWall.receiveShadow = true;
    this.scene.add(northWall);
    this.colliders.push(new THREE.Box3().setFromObject(northWall));

    // South wall
    const southWall = new THREE.Mesh(new THREE.BoxGeometry(width, height, wallThick), wallMat);
    southWall.position.set(pos.x, height / 2, pos.z + depth / 2);
    southWall.castShadow = true;
    southWall.receiveShadow = true;
    this.scene.add(southWall);
    this.colliders.push(new THREE.Box3().setFromObject(southWall));

    // West front wall (split around wide entrance doorway)
    const segDepth = (depth - doorHalf * 2) / 2;
    const westNorth = new THREE.Mesh(new THREE.BoxGeometry(wallThick, height, segDepth), wallMat);
    westNorth.position.set(pos.x - width / 2, height / 2, pos.z - doorHalf - segDepth / 2);
    westNorth.castShadow = true;
    this.scene.add(westNorth);
    this.colliders.push(new THREE.Box3().setFromObject(westNorth));

    const westSouth = new THREE.Mesh(new THREE.BoxGeometry(wallThick, height, segDepth), wallMat);
    westSouth.position.set(pos.x - width / 2, height / 2, pos.z + doorHalf + segDepth / 2);
    westSouth.castShadow = true;
    this.scene.add(westSouth);
    this.colliders.push(new THREE.Box3().setFromObject(westSouth));

    // Header lintel above doorway
    const header = new THREE.Mesh(new THREE.BoxGeometry(wallThick, 2.2, doorHalf * 2), wallMat);
    header.position.set(pos.x - width / 2, height - 1.1, pos.z);
    this.scene.add(header);

    // Roof slab
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.8, 0.7, depth + 0.8),
      new THREE.MeshStandardMaterial({ color: 0x11161d, roughness: 0.85, metalness: 0.25 })
    );
    roof.position.set(pos.x, height + 0.35, pos.z);
    this.scene.add(roof);

    this.buildingRects.push({ x: pos.x, z: pos.z, w: width, d: depth });

    // Corporate Broadcast Sign facing West toward East Avenue
    const signMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xe58e26,
      emissiveIntensity: 1.0,
      roughness: 0.25
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 10.5), signMat);
    sign.position.set(pos.x - width / 2 - 0.35, height - 0.9, pos.z);
    this.scene.add(sign);

    // Transmitter Server Racks lining North interior wall
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x0b0f14, metalness: 0.85, roughness: 0.3 });
    [-4.5, -1.8, 0.9, 3.6].forEach(offset => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.6, 1.0), rackMat);
      rack.position.set(pos.x + offset, 1.8, pos.z - depth / 2 + 1.4);
      this.scene.add(rack);
      this.colliders.push(new THREE.Box3().setFromObject(rack));

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.14, 0.08),
        new THREE.MeshBasicMaterial({ color: offset < 0 ? 0x38bdf8 : 0xe58e26 })
      );
      led.position.set(pos.x + offset, 2.7, pos.z - depth / 2 + 1.92);
      this.scene.add(led);
    });

    // Uplink Console Desk (vbnUplinkPos)
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.0, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x2c3540, roughness: 0.65, metalness: 0.3 })
    );
    desk.position.set(this.vbnUplinkPos.x, 0.5, this.vbnUplinkPos.z);
    this.scene.add(desk);
    this.colliders.push(new THREE.Box3().setFromObject(desk));

    const uplinkScreen = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.75, 0.1),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    uplinkScreen.position.set(this.vbnUplinkPos.x, 1.45, this.vbnUplinkPos.z + 0.3);
    this.scene.add(uplinkScreen);

    // Broadcast Signal Monitor Wall & Telemetry Terminal (vbnMonitorPos)
    const monitorStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.1, 2.8),
      new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.7, metalness: 0.4 })
    );
    monitorStand.position.set(this.vbnMonitorPos.x + 1.5, 0.55, this.vbnMonitorPos.z);
    this.scene.add(monitorStand);
    this.colliders.push(new THREE.Box3().setFromObject(monitorStand));

    const broadcastScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.8, 3.2),
      new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        emissive: 0xe58e26,
        emissiveIntensity: 1.4,
        roughness: 0.2
      })
    );
    broadcastScreen.position.set(this.vbnMonitorPos.x + 2.2, 2.2, this.vbnMonitorPos.z);
    this.scene.add(broadcastScreen);

    // Interior control room lighting
    const roomLight = new THREE.PointLight(0x93c5fd, 3.2, 18);
    roomLight.position.set(pos.x, 5.2, pos.z);
    this.scene.add(roomLight);

    const monitorGlow = new THREE.PointLight(0xe58e26, 2.8, 12);
    monitorGlow.position.set(this.vbnMonitorPos.x, 2.4, this.vbnMonitorPos.z);
    this.scene.add(monitorGlow);

    // Tall Steel Lattice Broadcast Antenna Mast on roof (landmark silhouette)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.35 });
    const towerBaseY = height + 0.7;
    const towerHeight = 36;
    const legOffsets = [
      { x: -1.8, z: -1.8 }, { x: 1.8, z: -1.8 },
      { x: -1.8, z: 1.8 }, { x: 1.8, z: 1.8 }
    ];
    legOffsets.forEach(off => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, towerHeight, 0.35), steelMat);
      leg.position.set(pos.x + off.x, towerBaseY + towerHeight / 2, pos.z + off.z);
      this.scene.add(leg);
    });

    // Horizontal cross-bracing rings
    for (let y = 6; y <= towerHeight; y += 6) {
      const ring = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.28, 4.0), steelMat);
      ring.position.set(pos.x, towerBaseY + y, pos.z);
      this.scene.add(ring);
    }

    // Upper spire mast
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.4, 10, 8), steelMat);
    spire.position.set(pos.x, towerBaseY + towerHeight + 5, pos.z);
    this.scene.add(spire);

    // Blinking red aviation beacon on top of tower
    const beaconBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff2a2a })
    );
    beaconBulb.position.set(pos.x, towerBaseY + towerHeight + 10.2, pos.z);
    this.scene.add(beaconBulb);

    this.vbnBeaconLight = new THREE.PointLight(0xff2a2a, 6.0, 45);
    this.vbnBeaconLight.position.set(pos.x, towerBaseY + towerHeight + 10.2, pos.z);
    this.scene.add(this.vbnBeaconLight);

    // Satellite dish mounted on south roof corner
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 0.35, 0.9, 12),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.5 })
    );
    dish.rotation.z = Math.PI / 3;
    dish.position.set(pos.x - 4.5, towerBaseY + 1.8, pos.z + 4.5);
    this.scene.add(dish);

    // Exterior front entrance floodlight
    const entryLight = new THREE.PointLight(0xfef08a, 3.8, 22);
    entryLight.position.set(pos.x - width / 2 - 3.5, 5.5, pos.z);
    this.scene.add(entryLight);

    // Register POI
    this.pois.push({
      id: 'vbn_broadcast_station',
      name: 'VBN Broadcast Relay Station',
      position: this.vbnStationPos.clone(),
      type: 'office'
    });
  }

  private createDrakeCompound(): void {
    const pos = this.drakeCompoundPos;
    const deckW = 50;
    const deckD = 44;

    // Concrete waterfront dock deck
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(deckW, 0.8, deckD),
      new THREE.MeshStandardMaterial({ color: 0x242a33, roughness: 0.9, metalness: 0.12 })
    );
    deck.position.set(pos.x, 0.0, pos.z);
    deck.receiveShadow = true;
    this.scene.add(deck);

    // Connector road on minimap from Z=-120 to compound gate
    this.roads.push({ x1: pos.x, z1: -120, x2: pos.x, z2: pos.z + 20, width: 12 });

    // Perimeter security walls (West, East, North) with open South courtyard gate
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1a2029, roughness: 0.78, metalness: 0.35 });
    const wallH = 4.2;

    const northWall = new THREE.Mesh(new THREE.BoxGeometry(deckW, wallH, 1.0), wallMat);
    northWall.position.set(pos.x, wallH / 2, pos.z - deckD / 2 + 0.5);
    northWall.castShadow = true;
    this.scene.add(northWall);
    this.colliders.push(new THREE.Box3().setFromObject(northWall));

    const westWall = new THREE.Mesh(new THREE.BoxGeometry(1.0, wallH, deckD), wallMat);
    westWall.position.set(pos.x - deckW / 2 + 0.5, wallH / 2, pos.z);
    westWall.castShadow = true;
    this.scene.add(westWall);
    this.colliders.push(new THREE.Box3().setFromObject(westWall));

    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(1.0, wallH, deckD), wallMat);
    eastWall.position.set(pos.x + deckW / 2 - 0.5, wallH / 2, pos.z);
    eastWall.castShadow = true;
    this.scene.add(eastWall);
    this.colliders.push(new THREE.Box3().setFromObject(eastWall));

    // Split South wall leaving wide 12m courtyard gate
    const southSegW = (deckW - 12) / 2;
    const southLeft = new THREE.Mesh(new THREE.BoxGeometry(southSegW, wallH, 1.0), wallMat);
    southLeft.position.set(pos.x - 6 - southSegW / 2, wallH / 2, pos.z + deckD / 2 - 0.5);
    this.scene.add(southLeft);
    this.colliders.push(new THREE.Box3().setFromObject(southLeft));

    const southRight = new THREE.Mesh(new THREE.BoxGeometry(southSegW, wallH, 1.0), wallMat);
    southRight.position.set(pos.x + 6 + southSegW / 2, wallH / 2, pos.z + deckD / 2 - 0.5);
    this.scene.add(southRight);
    this.colliders.push(new THREE.Box3().setFromObject(southRight));

    // Gate overhead banner
    const gateSign = new THREE.Mesh(
      new THREE.BoxGeometry(12.8, 1.1, 0.4),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0xef4444,
        emissiveIntensity: 0.9,
        roughness: 0.25
      })
    );
    gateSign.position.set(pos.x, wallH + 0.55, pos.z + deckD / 2 - 0.5);
    this.scene.add(gateSign);

    // Central raised helipad pad with amber 'H' markings
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11.5, 0.3, 28),
      new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.85, metalness: 0.2 })
    );
    pad.position.set(pos.x, 0.28, pos.z);
    pad.receiveShadow = true;
    this.scene.add(pad);

    const hMat = new THREE.MeshBasicMaterial({ color: 0xe58e26 });
    const hLeft = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 7.2), hMat);
    hLeft.position.set(pos.x - 2.6, 0.46, pos.z);
    this.scene.add(hLeft);
    const hRight = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 7.2), hMat);
    hRight.position.set(pos.x + 2.6, 0.46, pos.z);
    this.scene.add(hRight);
    const hMid = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 0.9), hMat);
    hMid.position.set(pos.x, 0.46, pos.z);
    this.scene.add(hMid);

    // Corner pulsing helipad beacons
    const beaconOffsets = [
      { x: -10.5, z: -10.5 }, { x: 10.5, z: -10.5 },
      { x: -10.5, z: 10.5 }, { x: 10.5, z: 10.5 }
    ];
    beaconOffsets.forEach(off => {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      bulb.position.set(pos.x + off.x, 0.65, pos.z + off.z);
      this.scene.add(bulb);

      const pLight = new THREE.PointLight(0xf59e0b, 2.2, 16);
      pLight.position.set(pos.x + off.x, 1.1, pos.z + off.z);
      this.scene.add(pLight);
      this.helipadLights.push(pLight);
    });

    // Syndicate ledger crate / confrontation focal prop
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.1, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.3 })
    );
    crate.position.set(pos.x, 0.85, pos.z - 4.2);
    this.scene.add(crate);
    this.colliders.push(new THREE.Box3().setFromObject(crate));

    const crateSpot = new THREE.PointLight(0x38bdf8, 3.0, 12);
    crateSpot.position.set(pos.x, 2.8, pos.z - 4.2);
    this.scene.add(crateSpot);

    // Flanking shipping containers for cover inside compound
    const contMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.35 });
    [
      { x: pos.x - 16, z: pos.z + 6, w: 3.4, d: 8.2 },
      { x: pos.x + 16, z: pos.z + 6, w: 3.4, d: 8.2 }
    ].forEach(c => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(c.w, 3.0, c.d), contMat);
      m.position.set(c.x, 1.5, c.z);
      m.castShadow = true;
      this.scene.add(m);
      this.colliders.push(new THREE.Box3().setFromObject(m));
      this.buildingRects.push({ x: c.x, z: c.z, w: c.w, d: c.d });
    });

    // Gate spotlight
    const gateLight = new THREE.PointLight(0xfef08a, 4.0, 26);
    gateLight.position.set(pos.x, 6.2, pos.z + deckD / 2 + 2.5);
    this.scene.add(gateLight);

    // Register POI
    this.pois.push({
      id: 'drake_compound',
      name: "Drake's Waterfront Compound",
      position: this.drakeCompoundPos.clone(),
      type: 'docks'
    });
  }

  private createChopBay(): void {
    const pos = this.chopBayPos;
    const bayW = 28;
    const bayD = 26;

    // Concrete slab
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(bayW, 0.18, bayD),
      new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.92 })
    );
    slab.position.set(pos.x, 0.08, pos.z);
    slab.receiveShadow = true;
    this.scene.add(slab);

    // Connector road on minimap from West Avenue (x = -100)
    this.roads.push({ x1: -100, z1: pos.z, x2: pos.x, z2: pos.z, width: 10 });

    // Open-air steel canopy with 4 corner pillars
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.4 });
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.85, metalness: 0.25 })
    );
    canopy.position.set(pos.x, 6.2, pos.z);
    this.scene.add(canopy);

    [
      { x: -8.5, z: -7.5 }, { x: 8.5, z: -7.5 },
      { x: -8.5, z: 7.5 }, { x: 8.5, z: 7.5 }
    ].forEach(off => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.2, 0.6), steelMat);
      pillar.position.set(pos.x + off.x, 3.1, pos.z + off.z);
      pillar.castShadow = true;
      this.scene.add(pillar);
      this.colliders.push(new THREE.Box3().setFromObject(pillar));
    });

    // Overhead amber work light
    const workLight = new THREE.PointLight(0xf59e0b, 3.8, 24);
    workLight.position.set(pos.x, 5.4, pos.z);
    this.scene.add(workLight);

    // Side tool cabinet & tire stacks
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.55, metalness: 0.45 })
    );
    cab.position.set(pos.x - 10, 0.9, pos.z - 8);
    this.scene.add(cab);
    this.colliders.push(new THREE.Box3().setFromObject(cab));

    this.pois.push({
      id: 'sw_chop_bay',
      name: 'South-West Chop-Bay',
      position: this.chopBayPos.clone(),
      type: 'garage'
    });
  }

  private createCoastalOverlook(): void {
    const pos = this.overlookPos;
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.9, metalness: 0.05 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.7, metalness: 0.45 });

    // Timber boardwalk deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 36), deckMat);
    deck.position.set(pos.x, 0.2, pos.z + 8);
    deck.receiveShadow = true;
    this.scene.add(deck);

    // Connector road on minimap from East Avenue (100, -120)
    this.roads.push({ x1: 100, z1: -120, x2: pos.x, z2: pos.z + 18, width: 10 });

    // Subtle guard rails (north & east sides)
    const northRail = new THREE.Mesh(new THREE.BoxGeometry(20, 1.1, 0.3), railMat);
    northRail.position.set(pos.x, 0.95, pos.z - 9.8);
    this.scene.add(northRail);
    this.colliders.push(new THREE.Box3().setFromObject(northRail));

    const eastRail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 36), railMat);
    eastRail.position.set(pos.x + 9.8, 0.95, pos.z + 8);
    this.scene.add(eastRail);
    this.colliders.push(new THREE.Box3().setFromObject(eastRail));

    // Wooden bench facing the harbor
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 0.9), deckMat);
    bench.position.set(pos.x + 4.5, 0.6, pos.z - 2.5);
    this.scene.add(bench);
    this.colliders.push(new THREE.Box3().setFromObject(bench));

    // Warm amber pier lantern lamp
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.2, 0.28), railMat);
    post.position.set(pos.x - 4.5, 3.1, pos.z - 6.0);
    this.scene.add(post);

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    bulb.position.set(pos.x - 4.5, 6.3, pos.z - 6.0);
    this.scene.add(bulb);

    const lantern = new THREE.PointLight(0xf59e0b, 4.5, 28);
    lantern.position.set(pos.x - 4.5, 6.0, pos.z - 6.0);
    this.scene.add(lantern);

    this.pois.push({
      id: 'coastal_overlook',
      name: 'Coastal Pier Overlook',
      position: this.overlookPos.clone(),
      type: 'docks'
    });
  }

  private createRedwaterVault(): void {
    const pos = this.redwaterPos;
    const w = 26;
    const d = 22;
    const h = 7.0;
    const thick = 0.9;
    const doorHalf = 4.2;

    // Exterior concrete dock apron
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.2, 34),
      new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.92 })
    );
    apron.position.set(pos.x, 0.08, pos.z);
    apron.receiveShadow = true;
    this.scene.add(apron);

    // Minimap road connector from South Cross Street (z=120)
    this.roads.push({ x1: 0, z1: 120, x2: pos.x, z2: pos.z - 12, width: 12 });

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.72, metalness: 0.45 });

    // South back wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, thick), wallMat);
    backWall.position.set(pos.x, h / 2, pos.z + d / 2);
    backWall.castShadow = true;
    this.scene.add(backWall);
    this.colliders.push(new THREE.Box3().setFromObject(backWall));

    // West & East walls
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(thick, h, d), wallMat);
    westWall.position.set(pos.x - w / 2, h / 2, pos.z);
    this.scene.add(westWall);
    this.colliders.push(new THREE.Box3().setFromObject(westWall));

    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(thick, h, d), wallMat);
    eastWall.position.set(pos.x + w / 2, h / 2, pos.z);
    this.scene.add(eastWall);
    this.colliders.push(new THREE.Box3().setFromObject(eastWall));

    // Split North front wall (wide entrance facing Central Avenue)
    const segW = (w - doorHalf * 2) / 2;
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(segW, h, thick), wallMat);
    frontLeft.position.set(pos.x - doorHalf - segW / 2, h / 2, pos.z - d / 2);
    this.scene.add(frontLeft);
    this.colliders.push(new THREE.Box3().setFromObject(frontLeft));

    const frontRight = new THREE.Mesh(new THREE.BoxGeometry(segW, h, thick), wallMat);
    frontRight.position.set(pos.x + doorHalf + segW / 2, h / 2, pos.z - d / 2);
    this.scene.add(frontRight);
    this.colliders.push(new THREE.Box3().setFromObject(frontRight));

    // Header lintel + Roof
    const header = new THREE.Mesh(new THREE.BoxGeometry(doorHalf * 2, 2.0, thick), wallMat);
    header.position.set(pos.x, h - 1.0, pos.z - d / 2);
    this.scene.add(header);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 1, 0.7, d + 1),
      new THREE.MeshStandardMaterial({ color: 0x0f1318, roughness: 0.88 })
    );
    roof.position.set(pos.x, h + 0.35, pos.z);
    this.scene.add(roof);

    this.buildingRects.push({ x: pos.x, z: pos.z, w, d });

    // Glowing crimson Redwater signage
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(11, 1.3, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0xdc2626,
        emissiveIntensity: 1.2,
        roughness: 0.25
      })
    );
    sign.position.set(pos.x, h - 0.8, pos.z - d / 2 - 0.45);
    this.scene.add(sign);

    // Master Registry Terminal inside vault
    const termDesk = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.1, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x272e3a, metalness: 0.5, roughness: 0.5 })
    );
    termDesk.position.set(this.redwaterTerminalPos.x, 0.55, this.redwaterTerminalPos.z);
    this.scene.add(termDesk);
    this.colliders.push(new THREE.Box3().setFromObject(termDesk));

    const termScreen = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.1, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    termScreen.position.set(this.redwaterTerminalPos.x, 1.65, this.redwaterTerminalPos.z + 0.4);
    this.scene.add(termScreen);

    const vaultLight = new THREE.PointLight(0xef4444, 3.6, 22);
    vaultLight.position.set(pos.x, 4.8, pos.z);
    this.scene.add(vaultLight);

    const entryLight = new THREE.PointLight(0xfef08a, 3.5, 22);
    entryLight.position.set(pos.x, 5.2, pos.z - d / 2 - 3);
    this.scene.add(entryLight);

    this.pois.push({
      id: 'redwater_vault',
      name: 'Redwater Dockyard Vault',
      position: this.redwaterPos.clone(),
      type: 'docks'
    });
  }

  private createNorthHeightsTower(): void {
    const pos = this.northHeightsPos;
    const w = 24;
    const d = 20;
    const lobbyH = 7.5;
    const thick = 0.85;
    const doorHalf = 4.0;

    // Marble plaza apron
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(34, 0.2, 30),
      new THREE.MeshStandardMaterial({ color: 0x262f3d, roughness: 0.55, metalness: 0.25 })
    );
    plaza.position.set(pos.x, 0.08, pos.z);
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    this.roads.push({ x1: -100, z1: -120, x2: pos.x, z2: pos.z + 12, width: 12 });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f1c2e,
      roughness: 0.25,
      metalness: 0.75
    });

    // North back wall
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, lobbyH, thick), glassMat);
    back.position.set(pos.x, lobbyH / 2, pos.z - d / 2);
    this.scene.add(back);
    this.colliders.push(new THREE.Box3().setFromObject(back));

    // West & East walls
    const west = new THREE.Mesh(new THREE.BoxGeometry(thick, lobbyH, d), glassMat);
    west.position.set(pos.x - w / 2, lobbyH / 2, pos.z);
    this.scene.add(west);
    this.colliders.push(new THREE.Box3().setFromObject(west));

    const east = new THREE.Mesh(new THREE.BoxGeometry(thick, lobbyH, d), glassMat);
    east.position.set(pos.x + w / 2, lobbyH / 2, pos.z);
    this.scene.add(east);
    this.colliders.push(new THREE.Box3().setFromObject(east));

    // Split South wall leaving 8m lobby entrance
    const segW = (w - doorHalf * 2) / 2;
    const southL = new THREE.Mesh(new THREE.BoxGeometry(segW, lobbyH, thick), glassMat);
    southL.position.set(pos.x - doorHalf - segW / 2, lobbyH / 2, pos.z + d / 2);
    this.scene.add(southL);
    this.colliders.push(new THREE.Box3().setFromObject(southL));

    const southR = new THREE.Mesh(new THREE.BoxGeometry(segW, lobbyH, thick), glassMat);
    southR.position.set(pos.x + doorHalf + segW / 2, lobbyH / 2, pos.z + d / 2);
    this.scene.add(southR);
    this.colliders.push(new THREE.Box3().setFromObject(southR));

    // Upper tower rising above lobby
    const upperShaft = new THREE.Mesh(new THREE.BoxGeometry(w - 2, 26, d - 2), glassMat);
    upperShaft.position.set(pos.x, lobbyH + 13, pos.z);
    upperShaft.castShadow = true;
    this.scene.add(upperShaft);

    const bandMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    [12, 20, 28, 33.5].forEach(y => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w - 1.6, 0.35, d - 1.6), bandMat);
      band.position.set(pos.x, y, pos.z);
      this.scene.add(band);
    });

    this.buildingRects.push({ x: pos.x, z: pos.z, w, d });

    // Executive Lobby Signage
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 1.2, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.2
      })
    );
    sign.position.set(pos.x, lobbyH - 0.8, pos.z + d / 2 + 0.45);
    this.scene.add(sign);

    // D. Cross executive terminal
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.1, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.4 })
    );
    desk.position.set(this.crossTerminalPos.x, 0.55, this.crossTerminalPos.z);
    this.scene.add(desk);
    this.colliders.push(new THREE.Box3().setFromObject(desk));

    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.0, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    screen.position.set(this.crossTerminalPos.x, 1.6, this.crossTerminalPos.z - 0.4);
    this.scene.add(screen);

    const lobbyLight = new THREE.PointLight(0x38bdf8, 4.0, 24);
    lobbyLight.position.set(pos.x, 5.2, pos.z);
    this.scene.add(lobbyLight);

    this.pois.push({
      id: 'north_heights_tower',
      name: 'North Heights Capital Tower',
      position: this.northHeightsPos.clone(),
      type: 'office'
    });
  }

  private createSilverCoastSubstation(): void {
    const pos = this.substationPos;
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.2, 22),
      new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.9 })
    );
    pad.position.set(pos.x, 0.08, pos.z);
    this.scene.add(pad);
    this.roads.push({ x1: 100, z1: pos.z, x2: pos.x, z2: pos.z, width: 10 });

    const xfmrMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.4 });
    [-6, 6].forEach(ox => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.2, 4.5), xfmrMat);
      box.position.set(pos.x + ox, 2.1, pos.z - 5);
      this.scene.add(box);
      this.colliders.push(new THREE.Box3().setFromObject(box));
    });

    const breaker = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.2, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0xe58e26, emissiveIntensity: 0.7 })
    );
    breaker.position.set(pos.x, 1.1, pos.z);
    this.scene.add(breaker);
    this.colliders.push(new THREE.Box3().setFromObject(breaker));

    const glow = new THREE.PointLight(0xf59e0b, 3.8, 22);
    glow.position.set(pos.x, 4.2, pos.z);
    this.scene.add(glow);

    // High-voltage ceramic insulator spires & corner bollards
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.2 });
    [-7.5, -4.5, 4.5, 7.5].forEach(ox => {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 6.2, 8), ceramicMat);
      spire.position.set(pos.x + ox, 3.1, pos.z - 5);
      this.scene.add(spire);
    });
    const hazardMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 });
    [
      { x: -10.5, z: 9.5 }, { x: 10.5, z: 9.5 },
      { x: -10.5, z: -9.5 }, { x: 10.5, z: -9.5 }
    ].forEach(off => {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 8), hazardMat);
      bollard.position.set(pos.x + off.x, 0.65, pos.z + off.z);
      this.scene.add(bollard);
    });
    const redBeacon = new THREE.PointLight(0xef4444, 2.2, 16);
    redBeacon.position.set(pos.x, 6.5, pos.z - 5);
    this.scene.add(redBeacon);

    this.pois.push({
      id: 'silver_coast_substation',
      name: 'Silver Coast Relay Substation',
      position: this.substationPos.clone(),
      type: 'office'
    });
  }

  private createPrecinct09Annex(): void {
    const pos = this.precinctPos;
    const w = 22;
    const d = 18;
    const h = 6.5;
    const thick = 0.8;
    const doorHalf = 3.8;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1c2536, roughness: 0.7, metalness: 0.35 });

    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0x202630, roughness: 0.9 })
    );
    pad.position.set(pos.x, 0.08, pos.z);
    this.scene.add(pad);

    const north = new THREE.Mesh(new THREE.BoxGeometry(w, h, thick), wallMat);
    north.position.set(pos.x, h / 2, pos.z - d / 2);
    this.scene.add(north);
    this.colliders.push(new THREE.Box3().setFromObject(north));

    const west = new THREE.Mesh(new THREE.BoxGeometry(thick, h, d), wallMat);
    west.position.set(pos.x - w / 2, h / 2, pos.z);
    this.scene.add(west);
    this.colliders.push(new THREE.Box3().setFromObject(west));

    const east = new THREE.Mesh(new THREE.BoxGeometry(thick, h, d), wallMat);
    east.position.set(pos.x + w / 2, h / 2, pos.z);
    this.scene.add(east);
    this.colliders.push(new THREE.Box3().setFromObject(east));

    const segW = (w - doorHalf * 2) / 2;
    const sL = new THREE.Mesh(new THREE.BoxGeometry(segW, h, thick), wallMat);
    sL.position.set(pos.x - doorHalf - segW / 2, h / 2, pos.z + d / 2);
    this.scene.add(sL);
    this.colliders.push(new THREE.Box3().setFromObject(sL));
    const sR = new THREE.Mesh(new THREE.BoxGeometry(segW, h, thick), wallMat);
    sR.position.set(pos.x + doorHalf + segW / 2, h / 2, pos.z + d / 2);
    this.scene.add(sR);
    this.colliders.push(new THREE.Box3().setFromObject(sR));

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.6, d + 0.8), new THREE.MeshStandardMaterial({ color: 0x101622 }));
    roof.position.set(pos.x, h + 0.3, pos.z);
    this.scene.add(roof);

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(9.5, 1.1, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    sign.position.set(pos.x, h - 0.7, pos.z + d / 2 + 0.4);
    this.scene.add(sign);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 1.2), wallMat);
    desk.position.set(this.evidenceVaultPos.x, 0.5, this.evidenceVaultPos.z);
    this.scene.add(desk);
    this.colliders.push(new THREE.Box3().setFromObject(desk));

    const light = new THREE.PointLight(0x60a5fa, 3.6, 20);
    light.position.set(pos.x, 4.5, pos.z);
    this.scene.add(light);

    // Concrete jersey barricades flanking rear annex entrance
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    [-6.5, 6.5].forEach(ox => {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.15, 0.85), barrierMat);
      barrier.position.set(pos.x + ox, 0.58, pos.z + d / 2 + 2.8);
      this.scene.add(barrier);
      this.colliders.push(new THREE.Box3().setFromObject(barrier));
    });

    // Interior evidence shelving racks
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
    [-7.5, 7.5].forEach(ox => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 4.2, 7.5), rackMat);
      rack.position.set(pos.x + ox, 2.1, pos.z - 2.5);
      this.scene.add(rack);
      this.colliders.push(new THREE.Box3().setFromObject(rack));
    });

    // Blue VCPD exterior beacon light
    const policeBeacon = new THREE.PointLight(0x3b82f6, 3.2, 18);
    policeBeacon.position.set(pos.x, 7.2, pos.z + d / 2 + 0.8);
    this.scene.add(policeBeacon);

    this.buildingRects.push({ x: pos.x, z: pos.z, w, d });
    this.pois.push({
      id: 'precinct_09',
      name: 'VCPD Precinct 09 Annex',
      position: this.precinctPos.clone(),
      type: 'office'
    });
  }

  private createSilverCoastHangar(): void {
    const pos = this.hangarPos;
    const w = 24;
    const d = 22;
    const h = 8.5;
    const thick = 0.85;
    const doorHalf = 5.0;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.75, metalness: 0.5 });

    const slab = new THREE.Mesh(new THREE.BoxGeometry(34, 0.2, 30), new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.9 }));
    slab.position.set(pos.x, 0.08, pos.z);
    this.scene.add(slab);
    this.roads.push({ x1: 100, z1: 120, x2: pos.x, z2: pos.z, width: 12 });

    const east = new THREE.Mesh(new THREE.BoxGeometry(thick, h, d), wallMat);
    east.position.set(pos.x + w / 2, h / 2, pos.z);
    this.scene.add(east);
    this.colliders.push(new THREE.Box3().setFromObject(east));

    const north = new THREE.Mesh(new THREE.BoxGeometry(w, h, thick), wallMat);
    north.position.set(pos.x, h / 2, pos.z - d / 2);
    this.scene.add(north);
    this.colliders.push(new THREE.Box3().setFromObject(north));

    const south = new THREE.Mesh(new THREE.BoxGeometry(w, h, thick), wallMat);
    south.position.set(pos.x, h / 2, pos.z + d / 2);
    this.scene.add(south);
    this.colliders.push(new THREE.Box3().setFromObject(south));

    const segD = (d - doorHalf * 2) / 2;
    const wN = new THREE.Mesh(new THREE.BoxGeometry(thick, h, segD), wallMat);
    wN.position.set(pos.x - w / 2, h / 2, pos.z - doorHalf - segD / 2);
    this.scene.add(wN);
    this.colliders.push(new THREE.Box3().setFromObject(wN));
    const wS = new THREE.Mesh(new THREE.BoxGeometry(thick, h, segD), wallMat);
    wS.position.set(pos.x - w / 2, h / 2, pos.z + doorHalf + segD / 2);
    this.scene.add(wS);
    this.colliders.push(new THREE.Box3().setFromObject(wS));

    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1, 0.7, d + 1), new THREE.MeshStandardMaterial({ color: 0x13171e }));
    roof.position.set(pos.x, h + 0.35, pos.z);
    this.scene.add(roof);

    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, 10), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    sign.position.set(pos.x - w / 2 - 0.35, h - 0.9, pos.z);
    this.scene.add(sign);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.5), wallMat);
    desk.position.set(this.crossDeskPos.x, 0.55, this.crossDeskPos.z);
    this.scene.add(desk);
    this.colliders.push(new THREE.Box3().setFromObject(desk));

    const light = new THREE.PointLight(0xef4444, 4.0, 24);
    light.position.set(pos.x, 5.5, pos.z);
    this.scene.add(light);

    // Overhead steel gantry beam & cargo crate stacks inside hangar
    const gantry = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.8, d - 1.5),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.35 })
    );
    gantry.position.set(pos.x, 6.8, pos.z);
    this.scene.add(gantry);

    const crateMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.75, metalness: 0.25 });
    [
      { x: pos.x + 6.5, z: pos.z - 6.5 },
      { x: pos.x + 6.5, z: pos.z + 6.5 }
    ].forEach(c => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 3.0), crateMat);
      crate.position.set(c.x, 1.4, c.z);
      this.scene.add(crate);
      this.colliders.push(new THREE.Box3().setFromObject(crate));
    });

    // Tarmac yellow center guide stripes leading into hangar
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    [-16, -12].forEach(ox => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.35), stripeMat);
      stripe.position.set(pos.x + ox, 0.2, pos.z);
      this.scene.add(stripe);
    });

    this.buildingRects.push({ x: pos.x, z: pos.z, w, d });
    this.pois.push({
      id: 'silver_coast_hangar',
      name: 'Silver Coast Docks Hangar',
      position: this.hangarPos.clone(),
      type: 'docks'
    });
  }

  private createCityHallPlaza(): void {
    const pos = this.cityHallPos;
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.75, metalness: 0.15 });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55, metalness: 0.1 });

    // Memorial plaza terrace
    const terrace = new THREE.Mesh(new THREE.BoxGeometry(36, 0.25, 28), stoneMat);
    terrace.position.set(pos.x, 0.1, pos.z);
    terrace.receiveShadow = true;
    this.scene.add(terrace);

    // Classical facade behind podium
    const facade = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 8), marbleMat);
    facade.position.set(pos.x, 6, pos.z - 10);
    facade.castShadow = true;
    this.scene.add(facade);
    this.colliders.push(new THREE.Box3().setFromObject(facade));

    // Four monumental front columns
    [-9, -3, 3, 9].forEach(ox => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 11.5, 12), marbleMat);
      col.position.set(pos.x + ox, 5.75, pos.z - 4.5);
      this.scene.add(col);
      this.colliders.push(new THREE.Box3().setFromObject(col));
    });

    // Golden-lit press podium
    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.3, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    podium.position.set(this.cityHallPodiumPos.x, 0.65, this.cityHallPodiumPos.z);
    this.scene.add(podium);
    this.colliders.push(new THREE.Box3().setFromObject(podium));

    const spot = new THREE.PointLight(0xfde68a, 5.5, 34);
    spot.position.set(pos.x, 8.5, pos.z + 2);
    this.scene.add(spot);

    // Grand marble steps leading up to the press podium
    const stepMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 });
    [0, 1].forEach(idx => {
      const step = new THREE.Mesh(new THREE.BoxGeometry(24 - idx * 3, 0.28, 1.8), stepMat);
      step.position.set(pos.x, 0.28 + idx * 0.22, pos.z - 6.0 - idx * 1.4);
      this.scene.add(step);
    });

    // Twin flagpoles with Aurelia indigo/gold banners
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });
    const bannerMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, emissive: 0x1e3a8a, emissiveIntensity: 0.35 });
    [-12.5, 12.5].forEach(ox => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 13, 8), poleMat);
      pole.position.set(pos.x + ox, 6.5, pos.z + 1.5);
      this.scene.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 0.08), bannerMat);
      flag.position.set(pos.x + ox + (ox < 0 ? 1.6 : -1.6), 11.4, pos.z + 1.5);
      this.scene.add(flag);
    });

    // Row of 4 press camera tripods aimed at the podium
    const camMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 });
    [-6.5, -2.5, 2.5, 6.5].forEach(ox => {
      const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 1.6, 6), camMat);
      tripod.position.set(pos.x + ox, 0.9, pos.z + 6.5);
      this.scene.add(tripod);
      const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.9), camMat);
      camBody.position.set(pos.x + ox, 1.85, pos.z + 6.5);
      this.scene.add(camBody);
    });

    // Twin warm facade uplights
    [-8, 8].forEach(ox => {
      const uplight = new THREE.PointLight(0xf59e0b, 3.0, 18);
      uplight.position.set(pos.x + ox, 2.0, pos.z - 5.2);
      this.scene.add(uplight);
    });

    this.buildingRects.push({ x: pos.x, z: pos.z - 10, w: 28, d: 8 });
    this.pois.push({
      id: 'vespera_city_hall',
      name: 'Vespera City Hall Plaza',
      position: this.cityHallPos.clone(),
      type: 'office'
    });
  }

  private createNoraSignalLoft(): void {
    const pos = this.noraLoftPos;
    const w = 16;
    const d = 14;
    const h = 6.2;
    const thick = 0.75;
    const doorHalf = 3.0; // Wide east entrance facing West Avenue (x=-100)

    // Concrete apron connecting West Avenue
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: 0x1d242d, roughness: 0.9 })
    );
    apron.position.set(pos.x + 2, 0.08, pos.z);
    apron.receiveShadow = true;
    this.scene.add(apron);
    this.roads.push({ x1: -100, z1: pos.z, x2: pos.x + 8, z2: pos.z, width: 10 });

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x18222e, roughness: 0.68, metalness: 0.4 });

    // West back wall
    const west = new THREE.Mesh(new THREE.BoxGeometry(thick, h, d), wallMat);
    west.position.set(pos.x - w / 2, h / 2, pos.z);
    west.castShadow = true;
    this.scene.add(west);
    this.colliders.push(new THREE.Box3().setFromObject(west));

    // North & South walls
    const north = new THREE.Mesh(new THREE.BoxGeometry(w, h, thick), wallMat);
    north.position.set(pos.x, h / 2, pos.z - d / 2);
    this.scene.add(north);
    this.colliders.push(new THREE.Box3().setFromObject(north));

    const south = new THREE.Mesh(new THREE.BoxGeometry(w, h, thick), wallMat);
    south.position.set(pos.x, h / 2, pos.z + d / 2);
    this.scene.add(south);
    this.colliders.push(new THREE.Box3().setFromObject(south));

    // Split East wall leaving wide 6m doorway
    const segD = (d - doorHalf * 2) / 2;
    const eastN = new THREE.Mesh(new THREE.BoxGeometry(thick, h, segD), wallMat);
    eastN.position.set(pos.x + w / 2, h / 2, pos.z - doorHalf - segD / 2);
    this.scene.add(eastN);
    this.colliders.push(new THREE.Box3().setFromObject(eastN));

    const eastS = new THREE.Mesh(new THREE.BoxGeometry(thick, h, segD), wallMat);
    eastS.position.set(pos.x + w / 2, h / 2, pos.z + doorHalf + segD / 2);
    this.scene.add(eastS);
    this.colliders.push(new THREE.Box3().setFromObject(eastS));

    const header = new THREE.Mesh(new THREE.BoxGeometry(thick, 1.8, doorHalf * 2), wallMat);
    header.position.set(pos.x + w / 2, h - 0.9, pos.z);
    this.scene.add(header);

    // Roof + teal relay array
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.8, 0.55, d + 0.8),
      new THREE.MeshStandardMaterial({ color: 0x0f161f, roughness: 0.85 })
    );
    roof.position.set(pos.x, h + 0.28, pos.z);
    this.scene.add(roof);

    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.24, 9.5, 8),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 })
    );
    mast.position.set(pos.x - 3, h + 5.0, pos.z - 2);
    this.scene.add(mast);

    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 0.3, 0.7, 10),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.35 })
    );
    dish.rotation.z = -Math.PI / 3;
    dish.position.set(pos.x + 2, h + 1.4, pos.z + 2.5);
    this.scene.add(dish);

    // Teal beacon above entrance
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 1.0, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x14b8a6, emissiveIntensity: 1.2 })
    );
    sign.position.set(pos.x + w / 2 + 0.35, h - 0.8, pos.z);
    this.scene.add(sign);

    // Interior server rack & multi-monitor security desk
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x0b1016, metalness: 0.85, roughness: 0.3 });
    [-4.2, -1.6].forEach(ox => {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.2, 0.9), rackMat);
      rack.position.set(pos.x + ox, 1.6, pos.z - d / 2 + 1.3);
      this.scene.add(rack);
      this.colliders.push(new THREE.Box3().setFromObject(rack));

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.12, 0.08),
        new THREE.MeshBasicMaterial({ color: 0x14b8a6 })
      );
      led.position.set(pos.x + ox, 2.5, pos.z - d / 2 + 1.8);
      this.scene.add(led);
    });

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.0, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x24303e, roughness: 0.6 })
    );
    desk.position.set(pos.x - 4.2, 0.5, pos.z + 2.0);
    this.scene.add(desk);
    this.colliders.push(new THREE.Box3().setFromObject(desk));

    const screenL = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.6, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
    );
    screenL.position.set(pos.x - 4.7, 1.35, pos.z + 2.2);
    this.scene.add(screenL);
    const screenR = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.6, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    screenR.position.set(pos.x - 3.6, 1.35, pos.z + 2.2);
    this.scene.add(screenR);

    const loftLight = new THREE.PointLight(0x2dd4bf, 3.8, 18);
    loftLight.position.set(pos.x, 4.6, pos.z);
    this.scene.add(loftLight);

    const entryLight = new THREE.PointLight(0x5eead4, 2.8, 16);
    entryLight.position.set(pos.x + w / 2 + 3.0, 4.2, pos.z);
    this.scene.add(entryLight);

    this.buildingRects.push({ x: pos.x, z: pos.z, w, d });
    this.pois.push({
      id: 'nora_signal_loft',
      name: 'Kess Signal Loft (Nora)',
      position: this.noraLoftPos.clone(),
      type: 'office'
    });

    // VSS Hardware Dead-Drop Crate in West Industrial (N01 objective)
    const drop = this.vssDropPos;
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 1.15, 1.3),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.35 })
    );
    crate.position.set(drop.x, 0.58, drop.z);
    this.scene.add(crate);
    this.colliders.push(new THREE.Box3().setFromObject(crate));

    const beacon = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.12, 0.45),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
    );
    beacon.position.set(drop.x, 1.22, drop.z);
    this.scene.add(beacon);

    const dropGlow = new THREE.PointLight(0x2dd4bf, 2.6, 12);
    dropGlow.position.set(drop.x, 2.4, drop.z);
    this.scene.add(dropGlow);
  }

  public openWarehouseShutter(): void {
    this.isWarehouseShutterOpen = true;
    const idx = this.colliders.indexOf(this.warehouseShutterCollider);
    if (idx !== -1) {
      this.colliders.splice(idx, 1);
    }
  }

  public openGarageShutter(): void {
    if (this.isGarageShutterOpen) return;
    this.isGarageShutterOpen = true;
    const idx = this.colliders.indexOf(this.garageShutterCollider);
    if (idx !== -1) {
      this.colliders.splice(idx, 1);
    }
  }

  public update(deltaTime: number): void {
    if (this.isWarehouseShutterOpen && this.warehouseShutterMesh && this.warehouseShutterMesh.position.y < 9.5) {
      this.warehouseShutterMesh.position.y += deltaTime * 3.5;
    }
    if (this.isGarageShutterOpen && this.garageShutterMesh && this.garageShutterMesh.position.y < 7.8) {
      this.garageShutterMesh.position.y += deltaTime * 4.5;
    }
    if (this.garageBeaconGroup) {
      this.garageBeaconGroup.rotation.y += deltaTime * 2.5;
    }
    if (this.vbnBeaconLight) {
      this.vbnBeaconTimer += deltaTime;
      this.vbnBeaconLight.intensity = Math.sin(this.vbnBeaconTimer * 4.2) > 0 ? 7.5 : 0.8;
    } else {
      this.vbnBeaconTimer += deltaTime;
    }
    if (this.waterTex) {
      this.waterTex.offset.x = (this.waterTex.offset.x + deltaTime * 0.018) % 1;
      this.waterTex.offset.y = (this.waterTex.offset.y + deltaTime * 0.008) % 1;
    }
    if (this.harborBuoys.length > 0) {
      this.harborBuoys.forEach((buoy, i) => {
        buoy.position.y = -0.35 + Math.sin(this.vbnBeaconTimer * 1.8 + i * 2.1) * 0.22;
      });
    }
    if (this.precinctRedBeacon && this.precinctBlueBeacon) {
      const flash = Math.sin(this.vbnBeaconTimer * 8.0) > 0;
      this.precinctRedBeacon.color.setHex(flash ? 0xff3b3b : 0x450a0a);
      this.precinctBlueBeacon.color.setHex(flash ? 0x172554 : 0x60a5fa);
    }
    if (this.craneTipMat) {
      this.craneTipMat.color.setHex(Math.sin(this.vbnBeaconTimer * 3.0) > 0.2 ? 0xff3b3b : 0x450a0a);
    }
    if (this.helipadLights.length > 0) {
      const pulse = 1.2 + (Math.sin(this.vbnBeaconTimer * 5.0) * 0.5 + 0.5) * 2.4;
      this.helipadLights.forEach(l => {
        l.intensity = pulse;
      });
    }
    if (this.apartmentInterior) {
      this.apartmentInterior.update(deltaTime);
    }
  }

  public updateStreetlights(timeOfDay: number): void {
    const isDuskOrNight = timeOfDay < 6.5 || timeOfDay > 18.0;
    if (this.lastIsDuskOrNight === isDuskOrNight) return;
    this.lastIsDuskOrNight = isDuskOrNight;
    const intensity = isDuskOrNight ? 1.0 : 0.25;
    this.streetlightPoints.forEach(light => {
      light.intensity = 4.2 * intensity;
    });
    this.glowPoolMats.forEach(mat => {
      mat.opacity = isDuskOrNight ? 0.34 : 0.04;
    });
    this.facadeMats.forEach(mat => {
      mat.emissiveIntensity = isDuskOrNight ? 0.95 : 0.12;
    });
  }
}
