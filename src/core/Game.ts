import * as THREE from 'three';
import { EngineRenderer } from '../rendering/Renderer.ts';
import { ThirdPersonCamera } from '../rendering/Camera.ts';
import { CityLighting } from '../rendering/Lighting.ts';
import { SkyDome } from '../rendering/SkyDome.ts';
import { WeatherSystem } from '../rendering/WeatherSystem.ts';
import { World } from '../world/World.ts';
import { Player } from '../player/Player.ts';
import { VehicleManager } from '../vehicles/VehicleManager.ts';
import { NPCManager } from '../ai/NPCManager.ts';
import { MissionManager } from '../missions/MissionManager.ts';
import { RandomEventManager } from '../events/RandomEventManager.ts';
import { DialogueManager } from '../dialogue/DialogueManager.ts';
import { HUD } from '../ui/HUD.ts';
import { InputManager } from './InputManager.ts';
import { AudioManager } from '../audio/AudioManager.ts';
import { GameStateManager, GameMode } from './GameState.ts';
import { SaveSystem, SaveSlotData } from './SaveSystem.ts';
import { MissionData, ObjectiveType } from '../missions/Mission.ts';
import { EventBus } from './EventBus.ts';
import { EnemyManager } from '../ai/EnemyAI.ts';
import { createMission01Data } from '../missions/data/M01_HomeAgain.ts';
import { createMission02Data } from '../missions/data/M02_OldDebts.ts';
import { createMission03Data } from '../missions/data/M03_TheHarbor.ts';
import { createMission04Data } from '../missions/data/M04_ColdStorage.ts';
import { createMission05Data } from '../missions/data/M05_TheJournalist.ts';
import { createMission06Data } from '../missions/data/M06_BadBusiness.ts';
import { createMission07Data } from '../missions/data/M07_OldFriends.ts';
import { createMission08Data } from '../missions/data/M08_PaperTrail.ts';
import { createMission09Data } from '../missions/data/M09_NightShift.ts';
import { createMission10Data } from '../missions/data/M10_Ward.ts';
import { createMission11Data } from '../missions/data/M11_Broadcast.ts';
import { createMission12Data } from '../missions/data/M12_Showdown.ts';
import { createSideMissionJ01Data } from '../missions/data/J01_RunningOnEmpty.ts';
import { createMission13Data } from '../missions/data/M13_TheMeeting.ts';
import { createMission14Data } from '../missions/data/M14_RedwaterVault.ts';
import { createMission15Data } from '../missions/data/M15_NorthHeights.ts';
import { createMission16Data } from '../missions/data/M16_Blackout.ts';
import { createMission17Data } from '../missions/data/M17_Precinct09.ts';
import { createMission18Data } from '../missions/data/M18_LastStand.ts';
import { createMission19Data } from '../missions/data/M19_CrossingTheLine.ts';
import { createMission20Data } from '../missions/data/M20_LastLight.ts';
import { createMission21Data } from '../missions/data/M21_FamilyBusiness.ts';
import { createMission22Data } from '../missions/data/M22_TheCleanup.ts';
import { createMission23Data } from '../missions/data/M23_BrokenAlliances.ts';
import { createMission24Data } from '../missions/data/M24_TheFall.ts';
import { createMission25Data } from '../missions/data/M25_Ashes.ts';
import { createMission26Data } from '../missions/data/M26_TheArchive.ts';
import { createMission27Data } from '../missions/data/M27_CityOfSecrets.ts';
import { createMission28Data } from '../missions/data/M28_CrossingTheLine.ts';
import { createMission29Data } from '../missions/data/M29_TheLedger.ts';
import { createMission30Data } from '../missions/data/M30_LastLight.ts';
import { createSideMissionJ02Data } from '../missions/data/J02_TheDebt.ts';
import { createSideMissionMA01Data } from '../missions/data/MA01_ProtectTheSource.ts';
import { createSideMissionMA02Data } from '../missions/data/MA02_OffTheRecord.ts';
import { createSideMissionMA03Data } from '../missions/data/MA03_DeadAir.ts';
import { createSideMissionMA04Data } from '../missions/data/MA04_MorningEdition.ts';
import { createSideMissionW01Data } from '../missions/data/W01_DeadDrop.ts';
import { createSideMissionW02Data } from '../missions/data/W02_InternalAffairs.ts';
import { createSideMissionW03Data } from '../missions/data/W03_ThinBlueLine.ts';
import { createSideMissionW04Data } from '../missions/data/W04_BadgeAndOath.ts';
import { createCityStoryC01Data } from '../missions/data/C01_Slumlord.ts';
import { createCityStoryC02Data } from '../missions/data/C02_NightRun.ts';
import { createCityStoryC03Data } from '../missions/data/C03_NightPermit.ts';
import { createCityStoryC04Data } from '../missions/data/C04_ClosingTime.ts';
import { createSideMissionJ03Data } from '../missions/data/J03_BadCustomers.ts';
import { createSideMissionJ04Data } from '../missions/data/J04_Family.ts';
import { createSideMissionN01Data } from '../missions/data/N01_GhostHardware.ts';
import { createSideMissionN02Data } from '../missions/data/N02_DeadCredentials.ts';
import { createSideMissionN03Data } from '../missions/data/N03_BlackBox.ts';
import { createSideMissionN04Data } from '../missions/data/N04_ZeroTrace.ts';
import { PoliceManager } from '../police/PoliceAI.ts';
import { DestinationMarker } from '../world/DestinationMarker.ts';
import { NarrationManager } from '../audio/NarrationManager.ts';
import { PauseMenu } from '../ui/PauseMenu.ts';
import { DebugMenu } from '../ui/DebugMenu.ts';
import { EconomyManager } from '../economy/EconomyManager.ts';
import { ShopModal } from '../ui/ShopModal.ts';

export class Game {
  public scene: THREE.Scene;
  public renderer: EngineRenderer;
  public camera: ThirdPersonCamera;
  public lighting: CityLighting;
  public skyDome: SkyDome;
  public weather: WeatherSystem;
  public world: World;
  public player: Player;
  public vehicleMgr: VehicleManager;
  public npcMgr: NPCManager;
  public missionMgr: MissionManager;
  public dialogueMgr: DialogueManager;
  public narrationMgr: NarrationManager;
  public pauseMenu: PauseMenu;
  public debugMenu: DebugMenu;
  public economyMgr: EconomyManager;
  public shopModal: ShopModal;
  private lastTimeOfDay: number = 19.0;
  public hud: HUD;
  public input: InputManager;
  public audio: AudioManager;
  public state: GameStateManager;
  public eventBus: EventBus;
  public enemyMgr: EnemyManager;
  public randomEventMgr: RandomEventManager;
  public destinationMarker: DestinationMarker;
  public canvas: HTMLCanvasElement;
  public policeMgr: PoliceManager;

  // Interior apartment state for M01
  public isInApartmentInterior: boolean = false;
  private apartmentDoorPos: THREE.Vector3 = new THREE.Vector3(30, 0, -28);
  private apartmentDeskPos: THREE.Vector3 = new THREE.Vector3(297.2, 0, -302.2);
  private apartmentExitDoorPos: THREE.Vector3 = new THREE.Vector3(300, 0, -296.8);

  // Garage safe state for M02
  private garageShutterPos: THREE.Vector3 = new THREE.Vector3(-60, 0, 64);
  private garageSafePos: THREE.Vector3 = new THREE.Vector3(-64, 0, 39);

  // Mission M06: BAD BUSINESS World-State Flags
  public shellCompanyExposed: boolean = false;
  public alvarezIdentified: boolean = false;

  // Mission M07: OLD FRIENDS World-State Flags
  public jonahTrustsKaleb: boolean = false;
  public marrowHostile: boolean = false;
  public creditorKilled: boolean = false;
  public drakeAlliance: boolean = false;
  public m07Choice: 'A' | 'B' | 'C' | null = null;
  public m07DebtAmount: number = 2000;

  // Mission M09: NIGHT SHIFT World-State Flags
  public cctvSecured: boolean = false;

  // Mission M10: WARD World-State Flags
  public wardAlliance: boolean = false;
  public vigilantePath: boolean = false;
  public m10Choice: 'A' | 'B' | null = null;

  // Mission M11: BROADCAST World-State Flags
  public broadcastLive: boolean = false;
  public m11SquadSpawned: boolean = false;

  // Mission M12: ENDGAME // SHOWDOWN World-State Flags
  public m12SquadSpawned: boolean = false;
  public finalVerdict: 'justice' | 'exposure' | 'shadow' | null = null;

  // Side Mission J01: RUNNING ON EMPTY Flags
  public j01ThievesSpawned: boolean = false;
  public j01CoupeSpawned: boolean = false;

  // Mission M13: THE MEETING (Act IV) Flags
  public lenaReunited: boolean = false;

  // Mission M14: REDWATER VAULT (Act IV) Flags
  public m14GuardsSpawned: boolean = false;
  public redwaterRegistrySecured: boolean = false;

  // Mission M15: NORTH HEIGHTS (Act IV) Flags
  public m15GuardsSpawned: boolean = false;
  public harlanExposed: boolean = false;

  // Missions M16-M30 Canonical Story Flags (Acts III, IV, V)
  public m16GuardsSpawned: boolean = false;
  public m18GuardsSpawned: boolean = false;
  public m19GuardsSpawned: boolean = false;
  public highSecurityAlert: boolean = false;
  public m22GuardsSpawned: boolean = false;
  public m22ProtectedAlly: 'Mara' | 'Ward' | 'Nora' | 'Jonah' = 'Mara';
  public m23DrakeDeal: 'help' | 'refuse' | 'betray' | null = null;
  public m24GuardsSpawned: boolean = false;
  public m24Traitor: 'Jonah' | 'Nora' | 'Ward' | 'Mara' = 'Jonah';
  public m26PrepApproach: 'hack' | 'ward' | 'assault' | null = null;
  public m27GuardsSpawned: boolean = false;
  public m28GuardsSpawned: boolean = false;
  public m28CrossFate: 'kill' | 'expose' | 'leverage' | null = null;
  public crossAlive: boolean = true;
  public m29LedgerChoice: 'release_all' | 'selected' | 'authorities' | 'sell' | 'destroy' | null = null;
  public ledgerIntegrity: 'intact' | 'filtered' | 'sold' | 'destroyed' = 'intact';
  public m20EndingChoice: 'tribunal' | 'leak' | 'walkaway' | null = null;
  public campaignComplete: boolean = false;

  // Side Mission Arc Flags (J02, MA01, W01)
  public j02CollectorsSpawned: boolean = false;
  public ma01SweepersSpawned: boolean = false;
  public ma02ProofsSecured: boolean = false;
  public ma02FixersSpawned: boolean = false;
  public ma03CrewSpawned: boolean = false;
  public ma03EthicsChoice: 'anonymous' | 'named' | null = null;
  public ma04SecuritySpawned: boolean = false;
  public maraArcComplete: boolean = false;
  public w02CopsSpawned: boolean = false;
  public w02LedgerPulled: boolean = false;
  public w03EnforcersSpawned: boolean = false;
  public w03AffidavitSecured: boolean = false;
  public w04CrewSpawned: boolean = false;
  public w04Choice: 'federal' | 'mercy' | null = null;
  public wardArcComplete: boolean = false;
  public c01MuscleSpawned: boolean = false;
  public c03GuardsSpawned: boolean = false;
  public c04HijackersSpawned: boolean = false;

  // Jonah Arc Finale & Nora Kess Arc Flags (J03, J04, N01)
  public j03ExtortionistsSpawned: boolean = false;
  public jonahLeaves: boolean = false;
  public jonahArcComplete: boolean = false;
  public n01SweepersSpawned: boolean = false;
  public n02AuditPulled: boolean = false;
  public n03OpsSpawned: boolean = false;
  public n03BoxRecovered: boolean = false;
  public n04WipeTeamSpawned: boolean = false;
  public n04Choice: 'ghost' | 'record' | null = null;
  public noraArcComplete: boolean = false;
  public noraTrustsKaleb: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x131a26);
    this.scene.fog = new THREE.FogExp2(0x131a26, 0.0022); // Atmospheric visibility up to 450m

    this.input = new InputManager();
    this.input.attachCanvas(canvas);

    this.audio = new AudioManager();
    this.state = new GameStateManager();
    this.eventBus = EventBus.getInstance();

    this.renderer = new EngineRenderer(canvas);
    this.camera = new ThirdPersonCamera();
    this.lighting = new CityLighting(this.scene);
    this.skyDome = new SkyDome(this.scene);
    this.weather = new WeatherSystem(this.scene);
    this.skyDome.update(this.lighting.timeOfDay, new THREE.Vector3(0, 0, 0));
    this.world = new World(this.scene);

    this.player = new Player(this.scene, this.audio);
    this.vehicleMgr = new VehicleManager(this.scene, this.audio);
    this.npcMgr = new NPCManager(this.scene);
    this.enemyMgr = new EnemyManager(this.scene, this.audio);
    this.hud = new HUD();
    this.randomEventMgr = new RandomEventManager(this.enemyMgr, this.hud, this.audio);
    this.narrationMgr = new NarrationManager(this.audio, this.hud);
    this.dialogueMgr = new DialogueManager(this.hud, this.audio, this.narrationMgr);

    this.hud.onVoiceToggle = (enabled: boolean) => {
      this.narrationMgr.isVoiceEnabled = enabled;
    };

    this.missionMgr = new MissionManager(this.audio, this.world.lenaApartmentPos);
    this.destinationMarker = new DestinationMarker(this.scene);
    this.policeMgr = new PoliceManager(this.scene, this.audio, this.hud, this.vehicleMgr);
    this.policeMgr.ensureAmbientPatrol();

    this.pauseMenu = new PauseMenu(
      this.player,
      this.missionMgr,
      this.renderer,
      this.camera,
      this.audio,
      this.narrationMgr,
      this.lighting,
      this.world,
      () => this.vehicleMgr.activeVehicle,
      () => this.scene.fog as THREE.FogExp2,
      () => {
        this.state.setState(
          this.missionMgr.isMissionActive ? GameMode.MISSION_ACTIVE : GameMode.FREE_ROAM
        );
        this.input.requestPointerLock();
      },
      (data) => this.restoreFromSave(data)
    );

    this.debugMenu = new DebugMenu(this);
    this.economyMgr = new EconomyManager();
    this.pauseMenu.setSaveContext(this.economyMgr, () => this.getStoryFlagsSnapshot());
    this.shopModal = new ShopModal(this);
    this.lastTimeOfDay = this.lighting.timeOfDay;

    this.setupEventListeners();
    this.setupStartScreen();
    (window as any).createMission02Data = createMission02Data;
    (window as any).createMission07Data = createMission07Data;
    (window as any).createMission08Data = createMission08Data;
    (window as any).createMission09Data = createMission09Data;
    (window as any).createMission10Data = createMission10Data;
    (window as any).startMission07 = () => this.startMission07();
    (window as any).debugMenu = this.debugMenu;
  }

  private setupEventListeners(): void {
    // Click on canvas to lock mouse whenever no menu/modal is open
    this.canvas.addEventListener('click', () => {
      if (
        this.pauseMenu.isOpen() ||
        this.debugMenu.isOpen() ||
        this.shopModal.isOpen() ||
        this.dialogueMgr.isActive ||
        this.hud.isEvidenceOpen ||
        this.hud.isWastedOpen ||
        this.hud.isMissionResultOpen ||
        this.player.isDead
      ) {
        return;
      }
      const startScreen = document.getElementById('start-screen');
      if (startScreen && !startScreen.classList.contains('hidden')) {
        return;
      }
      if (!this.input.isPointerLocked) {
        this.input.requestPointerLock();
      }
    });

    // Pointer lock toggle: unlock triggers pause menu
    this.input.setPointerLockCallback((isLocked) => {
      if (
        !isLocked &&
        !this.player.isDead &&
        (this.state.getState() === GameMode.FREE_ROAM ||
          this.state.getState() === GameMode.MISSION_ACTIVE ||
          this.state.getState() === GameMode.IN_VEHICLE)
      ) {
        if (
          !this.dialogueMgr.isActive &&
          !this.pauseMenu.isOpen() &&
        !this.shopModal.isOpen() &&
          !this.hud.isEvidenceOpen &&
          !this.hud.isWastedOpen &&
          !this.hud.isMissionResultOpen &&
          !this.debugMenu.isOpen()
        ) {
          this.state.setState(GameMode.PAUSED);
          this.pauseMenu.open('map');
        }
      }
    });

    // Handle Player Death (WASTED & Mission Failure)
    this.eventBus.on('player:death', () => {
      // 1. Play WASTED flatline/impact audio
      this.audio.playWastedSound();

      // 2. If inside vehicle, exit vehicle
      if (this.player.isInVehicle && this.vehicleMgr.activeVehicle) {
        this.vehicleMgr.exitVehicle(this.player);
      }

      // 3. Close pause menu, debug menu, shop modal & evidence overlay if open
      if (this.pauseMenu.isOpen()) {
        this.pauseMenu.close(false);
      }
      if (this.debugMenu.isOpen()) {
        this.debugMenu.close();
      }
      if (this.shopModal.isOpen()) {
        this.shopModal.close(false);
      }
      if (this.hud.isEvidenceOpen) {
        this.hud.hideEvidence();
      }
      this.policeMgr.clearWanted();

      // 4. Deduct medical fee ($100 or current cash)
      const medicalFee = Math.min(this.player.cash, 100);
      this.player.cash = Math.max(0, this.player.cash - medicalFee);

      // 5. If mission was active, fail it immediately and clear hostile combatants
      const activeMission = this.missionMgr.currentMission;
      const wasMissionActive = this.missionMgr.isMissionActive;
      if (wasMissionActive && activeMission) {
        this.missionMgr.failMission('Kaleb Voss was killed in action');
        this.enemyMgr.clear();
      }

      // 6. Show WASTED overlay with medical invoice and respawn countdown
      this.hud.showWasted(medicalFee, () => {
        // Respawn outside Lena's Apartment Safehouse / Central Metro Clinic
        this.isInApartmentInterior = false;
        this.camera.isInteriorMode = false;
        const respawnPos = new THREE.Vector3(30, 0, -22);
        this.player.respawn(respawnPos, 0);
        this.camera.snap(this.player.position, 0, 0.1, this.world.colliders);

        if (wasMissionActive && activeMission) {
          this.state.setState(GameMode.MISSION_RESULT);
          this.hud.showMissionFailed(
            activeMission.title,
            'KALEB WAS CRITICALLY INJURED • MISSION TERMINATED',
            () => {
              // Retry mission from start
              this.debugMenu.warpToMission(activeMission.id, 0);
              this.hud.showNotification(`Restarting ${activeMission.title}...`);
            },
            () => {
              // Abandon mission, return to free roam
              this.state.setState(GameMode.FREE_ROAM);
              this.hud.showNarration(
                'METRO CLINIC',
                `Patient Kaleb discharged. Medical expenses: -$${medicalFee}`
              );
            }
          );
        } else {
          this.hud.showNarration(
            'METRO CLINIC',
            `Patient Kaleb discharged. Medical expenses: -$${medicalFee}`
          );
        }
      });
    });

    // Handle Mission Complete Event
    this.eventBus.on('mission:complete', ({ mission }) => {
      this.state.setState(GameMode.MISSION_RESULT);
      this.input.exitPointerLock();

      // Award player rewards
      this.player.cash += mission.rewards.cash;
      this.player.ammoReserve += 24;

      // Save game with Economy, Factions & Story Flags (v3)
      SaveSystem.saveGame(
        this.player,
        this.missionMgr,
        this.lighting,
        'autosave',
        'Autosave',
        this.economyMgr,
        this.getStoryFlagsSnapshot()
      );

      this.hud.showMissionPassed(mission.title, mission.rewards.description, () => {
        this.state.setState(GameMode.FREE_ROAM);
        this.input.requestPointerLock();

        // Chain next canonical mission after the banner delay. The guard in
        // scheduleMissionChain prevents a stale timer from clobbering a debug
        // warp or save load that started a different mission in the meantime.
        this.scheduleMissionChain(mission, () => {
          if (mission.id === 'M01') {
            this.missionMgr.startMission(createMission02Data(this.world.adrianGaragePos));
          } else if (mission.id === 'M02') {
            this.missionMgr.startMission(createMission03Data(this.world.pier19Pos));
          } else if (mission.id === 'M03') {
            this.missionMgr.startMission(
              createMission04Data(
                this.world.warehouseEntrancePos,
                this.world.warehouseDeskPos,
                this.world.warehouseLockerPos
              )
            );
          } else if (mission.id === 'M04') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "The encrypted drive has financial ledgers tied to an investigative journalist named Mara Vale.",
                delayAfter: 600
              },
              {
                speaker: 'KALEB (INTERNAL)',
                text: "She's meeting contacts at Southside Diner on Central & 4th. Time to see what she knows.",
                delayAfter: 500
              }
            ]);
            this.missionMgr.startMission(
              createMission05Data(
                this.world.southsideDinerPos,
                this.world.meridianOfficePos,
                this.world.meridianDeskPos
              )
            );
          } else if (mission.id === 'M05') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Albright and Meridian are running an eviction racket in Eastline.",
                delayAfter: 600
              },
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Dominic Alvarez is managing the demolition crews on the ground. Time to pay the redevelopment zone a visit.",
                delayAfter: 500
              }
            ]);
            this.missionMgr.startMission(
              createMission06Data(
                this.world.redevelopmentSitePos,
                this.world.contractorMeetingPos,
                this.world.shellOfficePos
              )
            );
          } else if (mission.id === 'M06') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Apex Land Holdings is the corporate shell behind the Eastline demolition.",
                delayAfter: 600
              },
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Incoming distress call from Jonah... Syndicate enforcers are tearing through Adrian's garage.",
                delayAfter: 500
              }
            ]);
            this.startMission07();
          } else if (mission.id === 'M07') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Jonah's debt is handled. Mara called in new intel on Apex Land Holdings' bank routing.",
                delayAfter: 600
              },
              {
                speaker: 'KALEB (INTERNAL)',
                text: "She's waiting at the Southside Diner patio with the financial filings. Time to trace the money.",
                delayAfter: 500
              }
            ]);
            this.missionMgr.startMission(
              createMission08Data(
                this.world.southsideDinerPos,
                this.world.financeOfficePos,
                this.world.financeArchivePos,
                this.world.financeTerminalPos
              )
            );
          } else if (mission.id === 'M08') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Four point two million dollars... Albright and Drake bought half the city with stolen tax funds.",
                delayAfter: 600
              },
              {
                speaker: 'MARA VALE (RADIO)',
                text: "Kaleb! Albright's private security contractor (VSS) holds the master surveillance archives. We need the CCTV tapes from their West Industrial compound.",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(
                createMission09Data(
                  this.world.vssFacilityPos,
                  this.world.vssTerminalPos,
                  this.world.vssCCTVPos
                )
              );
            }, 800);
          } else if (mission.id === 'M09') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "I got the CCTV recording of Albright and Drake. The alarms are blaring across the industrial sector.",
                delayAfter: 600
              },
              {
                speaker: 'DETECTIVE WARD (PAGER)',
                text: "Kaleb Voss. Detective Marcus Ward, Internal Affairs. Stop running. Meet me under the Eastline rail overpass.",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(
                createMission10Data(
                  this.world.railYardPos,
                  this.world.detectiveWardPos
                )
              );
            }, 800);
          } else if (mission.id === 'M10') {
            const m10Brief = this.wardAlliance
              ? "Ward is clearing a corridor with IA units, but Drake locked down VBN downtown. Hit the East Ridge relay tower and go live!"
              : "You're off the grid with VCPD on your tail, Kaleb. Drake blacked out VBN downtown — hijack the East Ridge relay tower before they bury the files!";
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Adrian died keeping Lena safe. Now the whole city needs to hear it.",
                delayAfter: 600
              },
              {
                speaker: 'MARA VALE (RADIO)',
                text: m10Brief,
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.m11SquadSpawned = false;
              this.missionMgr.startMission(
                createMission11Data(
                  this.world.vbnStationPos,
                  this.world.vbnUplinkPos,
                  this.world.vbnMonitorPos
                )
              );
            }, 800);
          } else if (mission.id === 'M11') {
            this.broadcastLive = true;
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Every screen in Vespera just lit up. Albright and Drake can't buy their way out of this.",
                delayAfter: 700
              },
              {
                speaker: 'MARA VALE (RADIO)',
                text: "Drake's convoy is fleeing to his waterfront helipad at Old Harbor West! End this tonight, Kaleb!",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.m12SquadSpawned = false;
              this.missionMgr.startMission(
                createMission12Data(
                  this.world.drakeCompoundPos,
                  this.world.drakeHelipadPos
                )
              );
            }, 800);
          } else if (mission.id === 'M12') {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Vespera City is quiet for the first time in years. Just one voice left to hear.",
                delayAfter: 600
              },
              {
                speaker: 'LENA VOSS (SMS)',
                text: "Kaleb. Meet me at the Coastal Pier Overlook east of Old Harbor. Come alone. No guns.",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(
                createMission13Data(
                  this.world.overlookPos,
                  this.world.lenaMeetingPos
                )
              );
            }, 800);
          } else if (mission.id === 'M13') {
            this.lenaReunited = true;
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "A second vault under Redwater Dockyard. Adrian never told us the whole truth.",
                delayAfter: 600
              },
              {
                speaker: 'LENA VOSS (RADIO)',
                text: "Head south down Central Avenue to Redwater Vault 02. Be careful — it won't be empty.",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.m14GuardsSpawned = false;
              this.missionMgr.startMission(
                createMission14Data(
                  this.world.redwaterPos,
                  this.world.redwaterTerminalPos
                )
              );
            }, 800);
          } else if (mission.id === 'M14') {
            this.redwaterRegistrySecured = true;
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Chief Harlan. The Aurelia Directorate. D. Cross. This goes all the way to the top.",
                delayAfter: 600
              },
              {
                speaker: 'MARA VALE (RADIO)',
                text: "Trace hit North Heights Capital Tower on the NW ridge. Move fast before Cross wipes the servers!",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.m15GuardsSpawned = false;
              this.missionMgr.startMission(
                createMission15Data(
                  this.world.northHeightsPos,
                  this.world.crossTerminalPos
                )
              );
            }, 800);
          } else if (mission.id === 'M15') {
            this.harlanExposed = true;
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Burn order #449 signed by Chief Harlan himself. Next, we cut his police comms at Silver Coast.",
                delayAfter: 600
              }
            ]);
            setTimeout(() => {
              this.m16GuardsSpawned = false;
              this.missionMgr.startMission(createMission16Data(this.world.substationPos, this.world.commsConsolePos));
            }, 800);
          } else if (mission.id === 'M16') {
            this.narrationMgr.queueNarrations([
              { speaker: 'KALEB (INTERNAL)', text: "The VSS feed proves it — Lena's alive. Wait... a new text just hit my phone: 'Stop looking for me.'", delayAfter: 600 }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(createMission17Data(this.world.noraPos, this.world.substationPos));
            }, 800);
          } else if (mission.id === 'M17') {
            this.narrationMgr.queueNarrations([
              { speaker: 'NORA KESS (RADIO)', text: "Lena didn't send that willingly. Check Precinct 09's rear annex for Adrian's sealed police file.", delayAfter: 600 }
            ]);
            setTimeout(() => {
              this.m18GuardsSpawned = false;
              this.missionMgr.startMission(createMission18Data(this.world.precinctPos, this.world.evidenceVaultPos));
            }, 800);
          } else if (mission.id === 'M18') {
            this.narrationMgr.queueNarrations([
              { speaker: 'JONAH REYES (RADIO)', text: "Kaleb! Cross burned our cover — armed vans are pulling up to the garage right now!", delayAfter: 600 }
            ]);
            setTimeout(() => {
              this.m19GuardsSpawned = false;
              this.missionMgr.startMission(createMission19Data(this.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67)));
            }, 800);
          } else if (mission.id === 'M19') {
            this.highSecurityAlert = true;
            this.narrationMgr.queueNarrations([
              { speaker: 'LENA VOSS (SMS)', text: "Kaleb. No guns, no chases. Meet me at the Coastal Pier Overlook tonight.", delayAfter: 600 }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(createMission20Data(this.world.overlookPos, this.world.lenaMeetingPos));
            }, 800);
          } else if (mission.id === 'M20') {
            // Canonical Act IV opening — NOT the campaign ending!
            this.lenaReunited = true;
            this.narrationMgr.queueNarrations([
              { speaker: 'KALEB (INTERNAL)', text: "She's really here. Now I need the truth about Adrian's final investigation.", delayAfter: 600 }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(createMission21Data(this.world.overlookPos, this.world.lenaMeetingPos));
            }, 800);
          } else if (mission.id === 'M21') {
            this.m22ProtectedAlly = this.noraTrustsKaleb ? 'Nora' : this.wardAlliance ? 'Ward' : this.jonahTrustsKaleb ? 'Jonah' : 'Mara';
            setTimeout(() => {
              this.m22GuardsSpawned = false;
              const allyPos = this.getM22AllyPos();
              this.missionMgr.startMission(createMission22Data(allyPos, this.m22ProtectedAlly));
            }, 800);
          } else if (mission.id === 'M22') {
            setTimeout(() => {
              this.missionMgr.startMission(createMission23Data(this.world.drakeCompoundPos, this.world.drakeHelipadPos));
            }, 800);
          } else if (mission.id === 'M23') {
            this.m24Traitor = this.m23DrakeDeal === 'help' ? 'Ward' : this.jonahLeaves ? 'Nora' : 'Jonah';
            setTimeout(() => {
              this.m24GuardsSpawned = false;
              this.missionMgr.startMission(createMission24Data(this.world.redwaterPos, this.world.redwaterTerminalPos));
            }, 800);
          } else if (mission.id === 'M24') {
            this.narrationMgr.queueNarrations([
              { speaker: 'KALEB (INTERNAL)', text: `${this.m24Traitor} sold us out. Lena's gone again. Going back to Adrian's garage.`, delayAfter: 600 }
            ]);
            setTimeout(() => {
              this.missionMgr.startMission(createMission25Data(this.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67)));
            }, 800);
          } else if (mission.id === 'M25') {
            this.stageM26Team(true);
            setTimeout(() => {
              this.missionMgr.startMission(createMission26Data(this.world.noraLoftPos, this.world.noraPos));
            }, 800);
          } else if (mission.id === 'M26') {
            this.stageM26Team(false);
            setTimeout(() => {
              this.m27GuardsSpawned = false;
              this.missionMgr.startMission(createMission27Data(this.world.northHeightsPos, this.world.crossTerminalPos));
            }, 800);
          } else if (mission.id === 'M27') {
            setTimeout(() => {
              this.m28GuardsSpawned = false;
              this.missionMgr.startMission(createMission28Data(this.world.hangarPos, this.world.crossDeskPos));
            }, 800);
          } else if (mission.id === 'M28') {
            this.stageFinalePlazaTeam(true);
            setTimeout(() => {
              this.missionMgr.startMission(createMission29Data(this.world.cityHallPos, this.world.cityHallPodiumPos));
            }, 800);
          } else if (mission.id === 'M29') {
            this.stageFinalePlazaTeam(true);
            setTimeout(() => {
              this.missionMgr.startMission(createMission30Data(this.world.cityHallPos, this.world.cityHallPodiumPos));
            }, 800);
          } else if (mission.id === 'M30') {
            this.campaignComplete = true;
            this.hud.showNotification('NEON ASHES — FULL 30-MISSION CAMPAIGN COMPLETE (M01–M30)');
            this.narrationMgr.queueNarrations([
              { speaker: 'KALEB (INTERNAL)', text: "Dawn finally reached Vespera City. For Adrian. For Lena. It's over.", delayAfter: 900 }
            ]);
          }
        });
      });
    });

    // Pause menu button: make sure the simulation actually pauses when the
    // HUD button is used instead of the Escape key.
    const menuBtn = document.getElementById('pause-menu-btn');
    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        if (!this.pauseMenu.isOpen()) {
          this.state.setState(GameMode.PAUSED);
          this.input.exitPointerLock();
        }
      });
    }
  }

  private setupStartScreen(): void {
    const startScreen = document.getElementById('start-screen');
    const startBtn = document.getElementById('start-game-btn');
    const instructionsBtn = document.getElementById('instructions-btn');

    if (startBtn && startScreen) {
      startBtn.addEventListener('click', () => {
        this.audio.init();
        startScreen.classList.add('hidden');
        this.state.setState(GameMode.MISSION_ACTIVE);

        // Seat Kaleb in his Vesper Sedan for the prologue arrival drive
        if (this.vehicleMgr.vehicles.length > 0) {
          this.vehicleMgr.enterVehicle(this.player, this.vehicleMgr.vehicles[0]);
          this.camera.isVehicleMode = true;
          this.camera.yaw = this.vehicleMgr.vehicles[0].heading;
        }

        this.input.requestPointerLock();

        // Trigger Kaleb's Prologue Monologue Narration
        setTimeout(() => {
          this.narrationMgr.queueNarrations([
            {
              speaker: 'KALEB (INTERNAL)',
              text: "Six years away from Vespera. The air still smells like salt, sulfur, and burnt gasoline.",
              delayAfter: 600
            },
            {
              speaker: 'KALEB (INTERNAL)',
              text: "Lena's letters stopped two weeks ago. She told me to stay away... but she's the only family I have left.",
              delayAfter: 600
            },
            {
              speaker: 'KALEB (INTERNAL)',
              text: "I need to take Eastline Avenue up to 128 Eastline. Check her apartment.",
              delayAfter: 400
            }
          ]);
        }, 1200);
      });
    }

    if (instructionsBtn) {
      instructionsBtn.addEventListener('click', () => {
        this.hud.showControls();
      });
    }
  }

  private scheduleMissionChain(completedMission: MissionData, action: () => void): void {
    setTimeout(() => {
      // If a debug warp, retry, or save load started another mission while the
      // 800ms banner delay was running, the old chain must not fire.
      if (this.missionMgr.currentMission !== completedMission || this.missionMgr.isMissionActive) {
        return;
      }
      action();
    }, 800);
  }

  public startMission07(): void {
    const jonahPos = new THREE.Vector3(-56, 0, 67);
    this.missionMgr.startMission(
      createMission07Data(
        this.world.adrianGaragePos,
        jonahPos,
        this.world.harborDepotPos
      )
    );
  }

  /**
   * Recreates the canonical mission data for a mission id. Used when loading a
   * save so the game resumes the saved mission instead of leaving a stale or
   * null mission object attached to the restored objective index.
   */
  private createMissionDataById(id: string): MissionData | null {
    switch (id) {
      case 'M01':
        return createMission01Data(this.world.lenaApartmentPos);
      case 'M02':
        return createMission02Data(this.world.adrianGaragePos);
      case 'M03':
        return createMission03Data(this.world.pier19Pos);
      case 'M04':
        return createMission04Data(
          this.world.warehouseEntrancePos,
          this.world.warehouseDeskPos,
          this.world.warehouseLockerPos
        );
      case 'M05':
        return createMission05Data(
          this.world.southsideDinerPos,
          this.world.meridianOfficePos,
          this.world.meridianDeskPos
        );
      case 'M06':
        return createMission06Data(
          this.world.redevelopmentSitePos,
          this.world.contractorMeetingPos,
          this.world.shellOfficePos
        );
      case 'M07':
        return createMission07Data(
          this.world.adrianGaragePos,
          new THREE.Vector3(-56, 0, 67),
          this.world.harborDepotPos
        );
      case 'M08':
        return createMission08Data(
          this.world.southsideDinerPos,
          this.world.financeOfficePos,
          this.world.financeArchivePos,
          this.world.financeTerminalPos
        );
      case 'M09':
        return createMission09Data(
          this.world.vssFacilityPos,
          this.world.vssTerminalPos,
          this.world.vssCCTVPos
        );
      case 'M10':
        return createMission10Data(
          this.world.railYardPos,
          this.world.detectiveWardPos
        );
      case 'M11':
        return createMission11Data(
          this.world.vbnStationPos,
          this.world.vbnUplinkPos,
          this.world.vbnMonitorPos
        );
      case 'M12':
        return createMission12Data(
          this.world.drakeCompoundPos,
          this.world.drakeHelipadPos
        );
      case 'J01':
        return createSideMissionJ01Data(
          new THREE.Vector3(-56, 0, 67),
          this.world.chopBayPos,
          new THREE.Vector3(-60, 0, 66)
        );
      case 'M13':
        return createMission13Data(
          this.world.overlookPos,
          this.world.lenaMeetingPos
        );
      case 'M14':
        return createMission14Data(
          this.world.redwaterPos,
          this.world.redwaterTerminalPos
        );
      case 'M15':
        return createMission15Data(
          this.world.northHeightsPos,
          this.world.crossTerminalPos
        );
      case 'M16':
        return createMission16Data(this.world.substationPos, this.world.commsConsolePos);
      case 'M17':
        return createMission17Data(this.world.noraPos, this.world.substationPos);
      case 'M18':
        return createMission18Data(this.world.precinctPos, this.world.evidenceVaultPos);
      case 'M19':
        return createMission19Data(this.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67));
      case 'M20':
        return createMission20Data(this.world.overlookPos, this.world.lenaMeetingPos);
      case 'M21':
        return createMission21Data(this.world.overlookPos, this.world.lenaMeetingPos);
      case 'M22':
        return createMission22Data(this.getM22AllyPos(), this.m22ProtectedAlly);
      case 'M23':
        return createMission23Data(this.world.drakeCompoundPos, this.world.drakeHelipadPos);
      case 'M24':
        return createMission24Data(this.world.redwaterPos, this.world.redwaterTerminalPos);
      case 'M25':
        return createMission25Data(this.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67));
      case 'M26':
        return createMission26Data(this.world.noraLoftPos, this.world.noraPos);
      case 'M27':
        return createMission27Data(this.world.northHeightsPos, this.world.crossTerminalPos);
      case 'M28':
        return createMission28Data(this.world.hangarPos, this.world.crossDeskPos);
      case 'M29':
        return createMission29Data(this.world.cityHallPos, this.world.cityHallPodiumPos);
      case 'M30':
        return createMission30Data(this.world.cityHallPos, this.world.cityHallPodiumPos);
      case 'J02':
        return createSideMissionJ02Data(
          new THREE.Vector3(-56, 0, 67),
          new THREE.Vector3(50, 0, 62)
        );
      case 'MA01':
        return createSideMissionMA01Data(
          this.world.southsideDinerPos,
          this.world.railYardPos
        );
      case 'MA02':
        return createSideMissionMA02Data(
          this.world.southsideDinerPos,
          this.world.meridianDeskPos,
          this.world.vbnStationPos
        );
      case 'MA03':
        return createSideMissionMA03Data(
          this.world.southsideDinerPos,
          this.world.substationPos
        );
      case 'MA04':
        return createSideMissionMA04Data(
          this.world.southsideDinerPos,
          this.world.cityHallPos,
          this.world.cityHallPodiumPos
        );
      case 'W01':
        return createSideMissionW01Data(
          this.world.detectiveWardPos,
          this.world.pier19Pos
        );
      case 'W02':
        return createSideMissionW02Data(
          this.world.detectiveWardPos,
          this.world.precinctPos
        );
      case 'W03':
        return createSideMissionW03Data(
          this.world.detectiveWardPos,
          this.world.chopBayPos
        );
      case 'W04':
        return createSideMissionW04Data(
          this.world.detectiveWardPos,
          this.world.cityHallPos,
          this.world.cityHallPodiumPos
        );
      case 'C01':
        return createCityStoryC01Data(
          new THREE.Vector3(26, 0, -28),
          new THREE.Vector3(44, 0, -52)
        );
      case 'C02':
        return createCityStoryC02Data(
          new THREE.Vector3(-56, 0, 67),
          this.world.pier19Pos,
          new THREE.Vector3(30, 0, -25),
          this.world.southsideDinerPos
        );
      case 'C03':
        return createCityStoryC03Data(
          this.world.southsideDinerPos,
          this.world.redevelopmentSitePos
        );
      case 'C04':
        return createCityStoryC04Data(
          new THREE.Vector3(-56, 0, 67),
          this.world.harborDepotPos
        );
      case 'J03':
        return createSideMissionJ03Data(
          this.world.adrianGaragePos,
          new THREE.Vector3(-56, 0, 67)
        );
      case 'J04':
        return createSideMissionJ04Data(
          this.world.overlookPos,
          new THREE.Vector3(-56, 0, 67)
        );
      case 'N01':
        return createSideMissionN01Data(
          this.world.noraLoftPos,
          this.world.noraPos,
          this.world.vssDropPos
        );
      case 'N02':
        return createSideMissionN02Data(
          this.world.noraPos,
          this.world.vssFacilityPos,
          this.world.vssTerminalPos
        );
      case 'N03':
        return createSideMissionN03Data(
          this.world.noraPos,
          this.world.redwaterPos
        );
      case 'N04':
        return createSideMissionN04Data(
          this.world.noraLoftPos,
          this.world.noraPos
        );
      default:
        return null;
    }
  }

  private getStoryFlagsSnapshot(): Record<string, string | number | boolean | null> {
    return {
      shellCompanyExposed: this.shellCompanyExposed,
      alvarezIdentified: this.alvarezIdentified,
      jonahTrustsKaleb: this.jonahTrustsKaleb,
      marrowHostile: this.marrowHostile,
      creditorKilled: this.creditorKilled,
      drakeAlliance: this.drakeAlliance,
      m07Choice: this.m07Choice,
      cctvSecured: this.cctvSecured,
      wardAlliance: this.wardAlliance,
      vigilantePath: this.vigilantePath,
      m10Choice: this.m10Choice,
      broadcastLive: this.broadcastLive,
      finalVerdict: this.finalVerdict,
      lenaReunited: this.lenaReunited,
      redwaterRegistrySecured: this.redwaterRegistrySecured,
      harlanExposed: this.harlanExposed,
      highSecurityAlert: this.highSecurityAlert,
      m22ProtectedAlly: this.m22ProtectedAlly,
      m23DrakeDeal: this.m23DrakeDeal,
      m24Traitor: this.m24Traitor,
      m26PrepApproach: this.m26PrepApproach,
      m28CrossFate: this.m28CrossFate,
      crossAlive: this.crossAlive,
      m29LedgerChoice: this.m29LedgerChoice,
      ledgerIntegrity: this.ledgerIntegrity,
      campaignComplete: this.campaignComplete,
      jonahLeaves: this.jonahLeaves,
      jonahArcComplete: this.jonahArcComplete,
      ma02ProofsSecured: this.ma02ProofsSecured,
      ma03EthicsChoice: this.ma03EthicsChoice,
      maraArcComplete: this.maraArcComplete,
      n02AuditPulled: this.n02AuditPulled,
      n03BoxRecovered: this.n03BoxRecovered,
      n04Choice: this.n04Choice,
      noraArcComplete: this.noraArcComplete,
      noraTrustsKaleb: this.noraTrustsKaleb,
      w02LedgerPulled: this.w02LedgerPulled,
      w03AffidavitSecured: this.w03AffidavitSecured,
      w04Choice: this.w04Choice,
      wardArcComplete: this.wardArcComplete
    };
  }

  private applyStoryFlagsSnapshot(flags: Record<string, string | number | boolean | null>): void {
    const keys = Object.keys(this.getStoryFlagsSnapshot());
    for (const k of keys) {
      if (k in flags) {
        (this as any)[k] = flags[k];
      }
    }
  }

  private resetMissionSpawnFlags(): void {
    this.m11SquadSpawned = false;
    this.m12SquadSpawned = false;
    this.m14GuardsSpawned = false;
    this.m15GuardsSpawned = false;
    this.m16GuardsSpawned = false;
    this.m18GuardsSpawned = false;
    this.m19GuardsSpawned = false;
    this.m22GuardsSpawned = false;
    this.m24GuardsSpawned = false;
    this.m27GuardsSpawned = false;
    this.m28GuardsSpawned = false;
    this.j01ThievesSpawned = false;
    this.j02CollectorsSpawned = false;
    this.j03ExtortionistsSpawned = false;
    this.ma01SweepersSpawned = false;
    this.ma02FixersSpawned = false;
    this.ma03CrewSpawned = false;
    this.ma04SecuritySpawned = false;
    this.n01SweepersSpawned = false;
    this.n03OpsSpawned = false;
    this.n04WipeTeamSpawned = false;
    this.w02CopsSpawned = false;
    this.w03EnforcersSpawned = false;
    this.w04CrewSpawned = false;
    this.c01MuscleSpawned = false;
    this.c03GuardsSpawned = false;
    this.c04HijackersSpawned = false;
  }

  /**
   * Restores the world state that SaveSystem cannot know about on its own:
   * active mission data, interiors, vehicles, and camera.
   */
  private restoreFromSave(data: SaveSlotData): void {
    this.hud.dismissMissionResult();
    if (this.hud.isEvidenceOpen) {
      this.hud.hideEvidence();
    }
    // Never resume while the player is dead / seated in a vehicle that was not
    // persisted. Clear transient combat and vehicle state first.
    if (this.vehicleMgr.activeVehicle) {
      this.vehicleMgr.activeVehicle.isOccupied = false;
    }
    this.vehicleMgr.vehicles.forEach(v => { v.isOccupied = false; });
    this.vehicleMgr.activeVehicle = null;
    this.player.isInVehicle = false;
    this.player.isDead = false;
    this.player.resetCombatState();
    this.player.mesh.visible = true;
    this.player.mesh.rotation.set(0, this.player.heading, 0);
    this.audio.stopEngine();
    this.enemyMgr.clear();
    this.policeMgr.clearWanted();
    this.resetMissionSpawnFlags();

    // Restore Economy, Faction Standing, and Story Flags (v3 saves)
    if (data.economy) {
      SaveSystem.loadGame(this.player, this.missionMgr, this.lighting, data.slotId, this.economyMgr);
    }
    if (data.storyFlags) {
      this.applyStoryFlagsSnapshot(data.storyFlags);
    }

    const px = this.player.position.x;
    const pz = this.player.position.z;

    // Apartment interior is a detached room cell, so infer the mode from the
    // saved coordinates and avoid leaving the player stranded in the void.
    const savedInsideApartment = px > 250 && pz < -250;
    this.isInApartmentInterior = savedInsideApartment;
    this.camera.isInteriorMode = savedInsideApartment;

    // If a save was made inside a shutter-bound interior, make sure the exit
    // is open after loading.
    if (px > -73 && px < -47 && pz > 35 && pz < 65) {
      this.world.openGarageShutter();
    }
    if (px > 68 && px < 102 && pz > -185 && pz < -155) {
      this.world.openWarehouseShutter();
    }

    // M02 unlocks the shotgun permanently for the campaign.
    if (this.missionMgr.completedMissions.has('M02')) {
      this.player.hasShotgun = true;
    }

    const missionId = data.missions?.currentMissionId ?? null;
    const missionData = missionId ? this.createMissionDataById(missionId) : null;
    if (missionData) {
      this.missionMgr.startMission(missionData);
      this.missionMgr.jumpToObjective(data.missions.currentObjectiveIndex || 0);
      this.state.setState(GameMode.MISSION_ACTIVE);
    } else {
      this.missionMgr.currentMission = null;
      this.missionMgr.isMissionActive = false;
      this.missionMgr.currentObjectiveIndex = 0;
      this.state.setState(GameMode.FREE_ROAM);
    }

    this.camera.snap(this.player.position, this.player.heading + Math.PI, 0.12, this.world.colliders);
    this.hud.showNarration('GAME LOADED', `${data.slotName} restored successfully`);
  }

  public update(deltaTime: number): void {
    // 0. Check Developer Debug Menu hotkeys (F2 / Backquote)
    if (this.input.isKeyPressed('F2') || this.input.isKeyPressed('Backquote')) {
      this.input.consumeKey('F2');
      this.input.consumeKey('Backquote');
      if (this.pauseMenu.isOpen()) {
        this.pauseMenu.close(false);
      }
      this.debugMenu.toggle();
      return;
    }

    if (this.debugMenu.isOpen()) {
      if (this.input.isKeyPressed('Escape')) {
        this.input.consumeKey('Escape');
        this.debugMenu.close();
        return;
      }
      this.debugMenu.updateLiveCoords(this.player.position, this.player.heading);
      this.input.update();
      return;
    }

    // Do not simulate the world behind the title screen. M01 is created before
    // the player presses START, so running the mission update here would
    // auto-complete its first objective while the menu is still visible.
    const startScreenEl = document.getElementById('start-screen');
    if (startScreenEl && !startScreenEl.classList.contains('hidden')) {
      this.input.update();
      return;
    }

    if (this.input.isKeyPressed('KeyB') && !this.dialogueMgr.isActive && !this.hud.isEvidenceOpen && !this.hud.isMissionResultOpen && !this.hud.isWastedOpen && !this.player.isDead && !this.pauseMenu.isOpen()) {
      this.input.consumeKey('KeyB');
      this.shopModal.toggle();
      this.input.update();
      return;
    }

    if (this.shopModal.isOpen()) {
      if (this.input.isKeyPressed('Escape')) {
        this.input.consumeKey('Escape');
        this.shopModal.close();
      }
      this.input.update();
      return;
    }

    // 1. Check Pause / Map / Controls hotkeys
    if (this.input.isKeyPressed('Escape') || this.input.isKeyPressed('KeyP')) {
      if (this.hud.isEvidenceOpen) {
        this.hud.hideEvidence();
        this.input.requestPointerLock();
      } else if (this.hud.isMissionResultOpen) {
        // Mission Passed / Failed banner handles its own resolution
      } else if (this.pauseMenu.isOpen()) {
        this.pauseMenu.close();
      } else if (
        this.state.getState() !== GameMode.MAIN_MENU &&
        !this.hud.isWastedOpen &&
        !this.player.isDead
      ) {
        this.state.setState(GameMode.PAUSED);
        this.input.exitPointerLock();
        this.pauseMenu.open('map');
      }
    } else if (this.input.isKeyPressed('KeyM')) {
      if (this.pauseMenu.isOpen()) {
        this.pauseMenu.close();
      } else if (
        !this.dialogueMgr.isActive &&
        !this.shopModal.isOpen() &&
        !this.hud.isEvidenceOpen &&
        !this.hud.isMissionResultOpen &&
        !this.hud.isWastedOpen &&
        !this.player.isDead &&
        this.state.getState() !== GameMode.MAIN_MENU
      ) {
        this.state.setState(GameMode.PAUSED);
        this.input.exitPointerLock();
        this.pauseMenu.open('map');
      }
    } else if (this.input.isKeyPressed('F1')) {
      if (this.pauseMenu.isOpen()) {
        this.pauseMenu.close();
      } else if (
        !this.dialogueMgr.isActive &&
        !this.shopModal.isOpen() &&
        !this.hud.isEvidenceOpen &&
        !this.hud.isMissionResultOpen &&
        !this.hud.isWastedOpen &&
        !this.player.isDead &&
        this.state.getState() !== GameMode.MAIN_MENU
      ) {
        this.state.setState(GameMode.PAUSED);
        this.input.exitPointerLock();
        this.pauseMenu.open('controls');
      }
    }

    if (this.state.getState() === GameMode.PAUSED) {
      this.input.update();
      return;
    }

    // Modal UI must fully freeze gameplay. Otherwise clicks on modal buttons
    // are read as gunfire and WASD keeps moving Kaleb behind the overlay.
    if (this.hud.isEvidenceOpen || this.hud.isWastedOpen || this.hud.isMissionResultOpen) {
      this.input.update();
      return;
    }

    // 1. Process Input updates
    const mouseDelta = this.input.consumeMouseDelta();

    // If dialogue is active, route input to dialogue
    if (this.dialogueMgr.isActive) {
      this.dialogueMgr.update(this.input);
      this.input.update();
      return;
    }

    // Camera View Mode cycling (GTA 5 style 'V' key)
    if (this.input.isKeyPressed('KeyV')) {
      const modeText = this.camera.cycleViewMode();
      this.audio.playUIClick();
      this.hud.showViewModeBadge(modeText);
    }

    // Camera look
    if (this.input.isPointerLocked) {
      this.camera.handleMouseLook(mouseDelta.x, mouseDelta.y);
    }

    // 2. Update Environment & Lighting (+ midnight passive property income tick)
    const prevTod = this.lastTimeOfDay;
    this.lighting.update(deltaTime, this.player.position);
    this.lastTimeOfDay = this.lighting.timeOfDay;
    if (prevTod > this.lighting.timeOfDay && prevTod >= 12 && this.lighting.timeOfDay < 8) {
      const gained = this.economyMgr.advanceGameDay();
      if (gained > 0) {
        this.hud.showNotification(`PROPERTY INCOME ACCRUED: +$${gained} (Press [B] to collect)`);
      }
    }
    this.world.update(deltaTime);
    this.skyDome.update(this.lighting.timeOfDay, this.player.position);
    this.weather.update(deltaTime, this.player.position, this.isInApartmentInterior);
    this.world.updateStreetlights(this.lighting.timeOfDay);

    // Cache interaction prompt once per frame (avoid duplicate determineInteraction calls)
    const priorityInteraction = this.determineInteraction();
    const blockVehicleEntry = !!priorityInteraction && priorityInteraction.priority !== 'vehicle';

    // 3. Update Vehicle Manager
    this.vehicleMgr.update(
      deltaTime,
      this.player,
      this.input,
      this.world.colliders,
      blockVehicleEntry,
      this.lighting.timeOfDay
    );

    // 4. Update Player
    this.player.update(deltaTime, this.input, this.camera, this.world.colliders, this.scene);

    // 5. Update NPCs, Enemies & Police Pursuit AI
    this.npcMgr.update(deltaTime, this.player, this.input, this.lighting.timeOfDay);
    this.enemyMgr.update(deltaTime, this.player);
    this.policeMgr.update(
      deltaTime,
      this.player,
      this.vehicleMgr.activeVehicle,
      this.world.colliders
    );
    const evInteract = this.input.isKeyPressed('KeyE');
    this.randomEventMgr.update(
      deltaTime,
      this.missionMgr.isMissionActive,
      this.player.position,
      evInteract,
      (amount, label) => {
        this.player.cash += amount;
        this.economyMgr.adjustReputation('civilians', 5);
        this.hud.showNotification(`EVENT CLEARED: ${label} (+$${amount})`);
      }
    );

    // 6. Update Camera
    const isDriving = !!this.vehicleMgr.activeVehicle;
    this.camera.isVehicleMode = isDriving;
    this.camera.isInteriorMode = this.isInApartmentInterior;
    const targetPos = isDriving ? this.vehicleMgr.activeVehicle!.position : this.player.position;
    const targetHeading = isDriving ? this.vehicleMgr.activeVehicle!.heading : this.player.heading;

    this.camera.update(targetPos, targetHeading, deltaTime, this.world.colliders);

    // 7. Update Mission Logic & Interactions
    this.updateMissionAndInteractions();

    // Destination Beacon Update
    const currentObj = this.missionMgr.getCurrentObjective();
    this.destinationMarker.setPosition(currentObj?.targetPosition || null);
    this.destinationMarker.update(deltaTime);

    // 8. Update HUD (reusing cached frame interaction)
    this.hud.update(
      this.player,
      this.vehicleMgr.activeVehicle,
      this.missionMgr,
      this.world,
      this.lighting,
      priorityInteraction ? priorityInteraction.text : null,
      priorityInteraction ? priorityInteraction.key : 'E',
      this.camera.yaw
    );

    // 9. Clear edge-triggered input
    this.input.update();
  }

  private determineInteraction(): { text: string; key: string; priority?: 'mission' | 'vehicle' } | null {
    if (this.player.isInVehicle) {
      return { text: 'Exit Vehicle', key: 'E' };
    }

    const currentObj = this.missionMgr.getCurrentObjective();

    // Mission M08 meet_mara prompt
    if (currentObj && currentObj.id === 'meet_mara') {
      const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
      if (dist < 5.0) {
        return { text: "Speak with Mara Vale", key: 'F' };
      }
    }

    // NPC conversation (yield to M28/M30 bespoke [E] confrontation prompts)
    const evPrompt = !this.missionMgr.isMissionActive ? this.randomEventMgr.getPrompt(this.player.position) : null;
    if (evPrompt) {
      return evPrompt;
    }
    const activeMid = this.missionMgr.currentMission?.id;
    const nearbyId = this.npcMgr.nearbyNPC?.data.id;
    if (
      this.npcMgr.nearbyNPC &&
      this.npcMgr.nearbyNPC.data.isStoryNPC &&
      !(activeMid === 'M30' && nearbyId === 'chief_harlan') &&
      !(activeMid === 'M28' && nearbyId === 'damien_cross')
    ) {
      return { text: `Talk to ${this.npcMgr.nearbyNPC.data.name}`, key: 'F' };
    }

    // Inside Lena's Apartment (Unit 102)
    if (this.isInApartmentInterior) {
      const distToDesk = this.player.position.distanceTo(this.apartmentDeskPos);
      if (distToDesk < 3.8 && currentObj && currentObj.id === 'search_room') {
        return { text: 'Search Desk & Loose Floorboard', key: 'E' };
      }

      const distToExit = this.player.position.distanceTo(this.apartmentExitDoorPos);
      if (distToExit < 3.2) {
        return { text: 'Leave Unit 102', key: 'E' };
      }
    }

    // Outside Apartment Door
    if (!this.isInApartmentInterior) {
      const distToDoor = this.player.position.distanceTo(this.apartmentDoorPos);
      if (distToDoor < 4.0) {
        if (currentObj && (currentObj.id === 'enter_apartment' || currentObj.id === 'search_room' || currentObj.id === 'inspect_photo')) {
          return { text: "Enter Lena's Apartment (Unit 102)", key: 'E' };
        } else if (this.missionMgr.completedMissions.has('M01')) {
          return { text: "Enter Safehouse (Unit 102)", key: 'E' };
        }
      }
    }

    // Mission M01 specific interaction prompts
    if (currentObj) {

      // Mission M02 specific interaction prompts
      if (currentObj.id === 'enter_garage') {
        const dist = this.player.position.distanceTo(this.garageShutterPos);
        if (dist < 4.5) {
          return { text: "Open Garage Shutter", key: 'E' };
        }
      } else if (currentObj.id === 'crack_safe') {
        const dist = this.player.position.distanceTo(this.garageSafePos);
        if (dist < 4.5) {
          return { text: "Search Workbench & Safe", key: 'E' };
        }
      }

      // Mission M03 specific interaction prompts
      if (currentObj.id === 'observe_handoff') {
        const vantagePos = new THREE.Vector3(this.world.pier19Pos.x - 15, 0, this.world.pier19Pos.z + 15);
        const dist = this.player.position.distanceTo(vantagePos);
        if (dist < 6.0) {
          return { text: "Stake Out Crane with Binoculars", key: 'E' };
        }
      } else if (currentObj.id === 'retrieve_key') {
        const targetPos = new THREE.Vector3(20, 0, -110);
        const dist = this.player.position.distanceTo(targetPos);
        if (dist < 5.0) {
          return { text: "Search Courier Car & Take Storage Key", key: 'E' };
        }
      }

      // Mission M04 specific interaction prompts
      if (currentObj.id === 'unlock_gate') {
        const dist = this.player.position.distanceTo(this.world.warehouseEntrancePos);
        if (dist < 5.0) {
          return { text: "Unlock Roll-Up Shutter [Pier 19 Key]", key: 'E' };
        }
      } else if (currentObj.id === 'search_manifest') {
        const dist = this.player.position.distanceTo(this.world.warehouseDeskPos);
        if (dist < 4.2) {
          return { text: "Inspect Meridian Shipping Manifest", key: 'E' };
        }
      } else if (currentObj.id === 'retrieve_drive') {
        const dist = this.player.position.distanceTo(this.world.warehouseLockerPos);
        if (dist < 4.2) {
          return { text: "Extract Military Encrypted Drive", key: 'E' };
        }
      }

      // Mission M05 specific interaction prompts
      if (currentObj.id === 'talk_mara' || (currentObj.id === 'debrief_mara' && this.missionMgr.currentMission?.id === 'M05')) {
        const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
        if (dist < 5.0) {
          return { text: "Talk to Mara Vale", key: 'F' };
        }
      } else if (currentObj.id === 'infiltrate_office' && this.missionMgr.currentMission?.id === 'M05') {
        const dist = this.player.position.distanceTo(this.world.meridianDeskPos);
        if (dist < 4.5) {
          return { text: "Search Archive Terminal", key: 'E' };
        }
      } else if (currentObj.id === 'photograph_evidence') {
        const dist = this.player.position.distanceTo(this.world.meridianDeskPos);
        if (dist < 4.5) {
          return { text: "Photograph Zoning Buyout Accord", key: 'E' };
        }
      }

      // Mission M06 specific interaction prompts
      if (currentObj.id === 'photograph_meeting') {
        const dist = this.player.position.distanceTo(this.world.contractorMeetingPos);
        if (dist < 4.5) {
          return { text: 'Photograph Payoff', key: 'E' };
        }
      } else if (currentObj.id === 'identify_shell_company') {
        const dist = this.player.position.distanceTo(this.world.shellOfficePos);
        if (dist < 3.5) {
          return { text: 'Inspect Directory Plaque', key: 'E' };
        }
      }

      // Mission M07 specific interaction prompts
      if (currentObj.id === 'talk_to_jonah' && this.missionMgr.currentMission?.id === 'M07') {
        const jonahPos = currentObj.targetPosition || new THREE.Vector3(-56, 0, 67);
        if (this.player.position.distanceTo(jonahPos) < 5.0) {
          return { text: 'Talk to Jonah Reyes', key: 'E' };
        }
      } else if (currentObj.id === 'resolve_debt_choice') {
        const jonahPos = currentObj.targetPosition || new THREE.Vector3(-56, 0, 67);
        if (this.player.position.distanceTo(jonahPos) < 6.0) {
          return { text: '[1] Pay Debt  [2] Threaten  [3] Drake Job', key: '1-3' };
        }
      } else if (currentObj.id === 'retrieve_drake_package') {
        const depotPos = currentObj.targetPosition || this.world.harborDepotPos;
        if (this.player.position.distanceTo(depotPos) < 5.0) {
          return { text: 'Collect Contraband Package', key: 'E' };
        }
      } else if (currentObj.id === 'debrief_jonah') {
        const debriefPos = currentObj.targetPosition || new THREE.Vector3(-56, 0, 67);
        const workshopInsidePos = new THREE.Vector3(-58, 0, 52);
        const forecourtPos = new THREE.Vector3(-60, 0, 65);
        const dist = Math.min(
          this.player.position.distanceTo(debriefPos),
          this.player.position.distanceTo(workshopInsidePos),
          this.player.position.distanceTo(forecourtPos)
        );
        if (dist < 10.0) {
          return { text: 'Speak with Jonah', key: 'E' };
        }
      }

      // Mission M08 specific interaction prompts
      if (currentObj.id === 'meet_mara') {
        const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
        if (dist < 5.0) {
          return { text: "Speak with Mara Vale", key: 'F' };
        }
      } else if (currentObj.id === 'infiltrate_office' && this.missionMgr.currentMission?.id === 'M08') {
        const dist = this.player.position.distanceTo(this.world.financeOfficePos);
        if (dist < 5.0) {
          return { text: "Infiltrate Office Suite", key: 'E' };
        }
      } else if (currentObj.id === 'inspect_documents') {
        const dist = this.player.position.distanceTo(this.world.financeArchivePos);
        if (dist < 4.5) {
          return { text: "Search Filing Cabinets", key: 'E' };
        }
      } else if (currentObj.id === 'obtain_records') {
        const dist = this.player.position.distanceTo(this.world.financeTerminalPos);
        if (dist < 4.5) {
          return { text: "Download Wire Transfer Ledger", key: 'E' };
        }
      }

      // Mission M09 specific interaction prompts
      if (currentObj.id === 'infiltrate_facility') {
        const sideDockPos = new THREE.Vector3(this.world.vssFacilityPos.x - 4, 0, this.world.vssFacilityPos.z - 8);
        if (this.player.position.distanceTo(sideDockPos) < 5.0) {
          return { text: "Infiltrate VSS Side Dock", key: 'E' };
        }
      } else if (currentObj.id === 'access_terminal' && this.missionMgr.currentMission?.id === 'M09') {
        if (this.player.position.distanceTo(this.world.vssTerminalPos) < 5.0) {
          return { text: "Access Security Server Console", key: 'E' };
        }
      } else if (currentObj.id === 'photograph_cctv') {
        if (this.player.position.distanceTo(this.world.vssCCTVPos) < 5.0) {
          return { text: "Photograph Surveillance Monitor", key: 'E' };
        }
      } else if (currentObj.id === 'download_security_logs') {
        if (this.player.position.distanceTo(this.world.vssTerminalPos) < 5.0) {
          return { text: "Download Access Records", key: 'E' };
        }
      }

      // Mission M10 specific interaction prompts
      if (currentObj.id === 'confront_ward') {
        if (this.player.position.distanceTo(this.world.detectiveWardPos) < 5.0) {
          return { text: "Speak with Detective Ward", key: 'F' };
        }
      } else if (currentObj.id === 'inspect_adrian_file') {
        if (this.player.position.distanceTo(this.world.detectiveWardPos) < 5.0) {
          return { text: "Inspect Adrian's IA Dossier", key: 'E' };
        }
      } else if (currentObj.id === 'decide_cooperation') {
        if (this.player.position.distanceTo(this.world.detectiveWardPos) < 6.0) {
          return { text: "[1] Police IA Support | [2] Rogue Vigilante", key: '1-2' };
        }
      } else if (currentObj.id === 'debrief_mara' && this.missionMgr.currentMission?.id === 'M10') {
        if (this.player.position.distanceTo(this.world.southsideDinerPos) < 6.0) {
          return { text: "Debrief with Mara Vale", key: 'F' };
        }
      }

      // Mission M11 specific interaction prompts
      if (this.missionMgr.currentMission?.id === 'M11') {
        if (currentObj.id === 'breach_relay_station') {
          const entryPos = new THREE.Vector3(this.world.vbnStationPos.x - 10, 0, this.world.vbnStationPos.z);
          if (this.player.position.distanceTo(entryPos) < 5.5) {
            return { text: "Breach VBN Relay Entrance", key: 'E' };
          }
        } else if (currentObj.id === 'patch_uplink_console') {
          if (this.player.position.distanceTo(this.world.vbnUplinkPos) < 4.5) {
            return { text: "Patch Mara's Drive into Uplink", key: 'E' };
          }
        } else if (currentObj.id === 'inspect_broadcast_signal') {
          if (this.player.position.distanceTo(this.world.vbnMonitorPos) < 4.5) {
            return { text: "Verify Broadcast Signal Monitor", key: 'E' };
          }
        }
      }

      // Mission M12 specific interaction prompts
      if (this.missionMgr.currentMission?.id === 'M12') {
        if (currentObj.id === 'breach_compound_gate') {
          const gatePos = new THREE.Vector3(this.world.drakeCompoundPos.x, 0, this.world.drakeCompoundPos.z + 18);
          if (this.player.position.distanceTo(gatePos) < 6.0) {
            return { text: "Breach Drake's Compound Gate", key: 'E' };
          }
        } else if (currentObj.id === 'confront_albright_drake') {
          if (this.player.position.distanceTo(this.world.drakeHelipadPos) < 6.0) {
            return { text: "Confront Albright & Drake", key: 'E' };
          }
        } else if (currentObj.id === 'final_verdict') {
          if (this.player.position.distanceTo(this.world.drakeHelipadPos) < 6.5) {
            return { text: "[1] Arrest | [2] Expose | [3] Shadow", key: '1-3' };
          }
        } else if (currentObj.id === 'inspect_epilogue_dossier') {
          if (this.player.position.distanceTo(this.world.drakeHelipadPos) < 6.5) {
            return { text: "Open Case Closed Dossier", key: 'E' };
          }
        }
      }

      // Side Mission J01 interaction prompts
      if (this.missionMgr.currentMission?.id === 'J01') {
        if (currentObj.id === 'j01_talk_jonah') {
          if (this.player.position.distanceTo(new THREE.Vector3(-56, 0, 67)) < 5.5) {
            return { text: "Talk to Jonah Reyes", key: 'F' };
          }
        } else if (currentObj.id === 'j01_recover_coupe') {
          if (this.player.position.distanceTo(this.world.chopBayPos) < 6.5) {
            return { text: "Hotwire & Secure Jonah's Coupe", key: 'E' };
          }
        }
      }

      // Mission M13 (Act IV: THE MEETING) interaction prompts
      if (this.missionMgr.currentMission?.id === 'M13') {
        if (currentObj.id === 'm13_approach_lena') {
          if (this.player.position.distanceTo(this.world.lenaMeetingPos) < 5.8) {
            return { text: "Meet Lena Voss", key: 'F' };
          }
        } else if (currentObj.id === 'm13_lena_confession') {
          if (this.player.position.distanceTo(this.world.lenaMeetingPos) < 5.5) {
            return { text: "Talk to Lena", key: 'E' };
          }
        } else if (currentObj.id === 'm13_inspect_lena_letter') {
          if (this.player.position.distanceTo(this.world.lenaMeetingPos) < 5.5) {
            return { text: "Read Adrian's Letter", key: 'E' };
          }
        }
      }

      // Mission M14 (Act IV: REDWATER VAULT) interaction prompts
      if (this.missionMgr.currentMission?.id === 'M14') {
        if (currentObj.id === 'm14_breach_vault_door') {
          const gatePos = new THREE.Vector3(this.world.redwaterPos.x, 0, this.world.redwaterPos.z - 11);
          if (this.player.position.distanceTo(gatePos) < 6.0) {
            return { text: "Unlock Redwater Vault Gate", key: 'E' };
          }
        } else if (currentObj.id === 'm14_access_second_archive') {
          if (this.player.position.distanceTo(this.world.redwaterTerminalPos) < 5.5) {
            return { text: "Decrypt Master Registry Terminal", key: 'E' };
          }
        } else if (currentObj.id === 'm14_inspect_redwater_ledger') {
          if (this.player.position.distanceTo(this.world.redwaterTerminalPos) < 5.5) {
            return { text: "Inspect Redwater Shadow Registry", key: 'E' };
          }
        }
      }

      // Mission M15 (Act IV: NORTH HEIGHTS) interaction prompts
      if (this.missionMgr.currentMission?.id === 'M15') {
        if (currentObj.id === 'm15_enter_lobby') {
          const entryPos = new THREE.Vector3(this.world.northHeightsPos.x, 0, this.world.northHeightsPos.z + 12);
          if (this.player.position.distanceTo(entryPos) < 6.0) {
            return { text: "Breach North Heights Lobby", key: 'E' };
          }
        } else if (currentObj.id === 'm15_confront_cross_terminal') {
          if (this.player.position.distanceTo(this.world.crossTerminalPos) < 5.5) {
            return { text: "Access D. Cross's Executive Terminal", key: 'E' };
          }
        } else if (currentObj.id === 'm15_inspect_directorate_file') {
          if (this.player.position.distanceTo(this.world.crossTerminalPos) < 5.5) {
            return { text: "Inspect Directorate Burn Order", key: 'E' };
          }
        }
      }

      // Missions M16-M30 interaction prompts (canonical M01-M30 storyline)
      const mId = this.missionMgr.currentMission?.id;
      const jonahBench = new THREE.Vector3(-56, 0, 67);
      if (mId === 'M16') {
        if (currentObj.id === 'm16_sabotage_comms' && this.player.position.distanceTo(this.world.commsConsolePos) < 5.5) {
          return { text: "Tap VSS Relay Console", key: 'E' };
        } else if (currentObj.id === 'm16_inspect_comms_log' && this.player.position.distanceTo(this.world.commsConsolePos) < 5.5) {
          return { text: "Inspect VSS Footage (Lena Alive)", key: 'E' };
        }
      } else if (mId === 'M17') {
        if ((currentObj.id === 'm17_talk_nora' || currentObj.id === 'm17_return_nora') && this.player.position.distanceTo(this.world.noraPos) < 6.5) {
          return { text: "Talk to Nora Kess", key: 'F' };
        } else if (currentObj.id === 'm17_inspect_trace' && this.player.position.distanceTo(this.world.substationPos) < 6.0) {
          return { text: "Pull Carrier Metadata", key: 'E' };
        }
      } else if (mId === 'M18') {
        const annexGate = new THREE.Vector3(this.world.precinctPos.x, 0, this.world.precinctPos.z + 10);
        if (currentObj.id === 'm18_breach_annex' && this.player.position.distanceTo(annexGate) < 6.0) {
          return { text: "Breach Precinct 09 Annex Gate", key: 'E' };
        } else if (currentObj.id === 'm18_recover_adrian_file' && this.player.position.distanceTo(this.world.evidenceVaultPos) < 5.5) {
          return { text: "Recover Adrian's Sealed Police File", key: 'E' };
        }
      } else if (mId === 'M19') {
        if (currentObj.id === 'm19_check_jonah' && this.player.position.distanceTo(jonahBench) < 6.0) {
          return { text: "Warn Jonah Reyes", key: 'F' };
        } else if (currentObj.id === 'm19_inspect_burn_transponder' && this.player.position.distanceTo(jonahBench) < 6.0) {
          return { text: "Inspect Cross Burn Alert", key: 'E' };
        }
      } else if (mId === 'M20') {
        if (currentObj.id === 'm20_talk_lena' && this.player.position.distanceTo(this.world.lenaMeetingPos) < 6.0) {
          return { text: "Reunite With Lena Voss", key: 'F' };
        } else if (currentObj.id === 'm20_discuss_ledger' && this.player.position.distanceTo(this.world.lenaMeetingPos) < 6.5) {
          return { text: "Discuss Adrian & The Black Ledger", key: 'E' };
        }
      } else if (mId === 'M21') {
        if (currentObj.id === 'm21_talk_lena' && this.player.position.distanceTo(this.world.lenaMeetingPos) < 6.5) {
          return { text: "Talk to Lena Voss", key: 'F' };
        } else if (currentObj.id === 'm21_inspect_letter' && this.player.position.distanceTo(this.world.lenaMeetingPos) < 6.5) {
          return { text: "Read Adrian's Letter", key: 'E' };
        }
      } else if (mId === 'M22' && currentObj.id === 'm22_check_ally') {
        if (this.player.position.distanceTo(this.getM22AllyPos()) < 7.0) {
          return { text: `Check on ${this.m22ProtectedAlly}`, key: 'E' };
        }
      } else if (mId === 'M23') {
        if (currentObj.id === 'm23_hear_offer' && this.player.position.distanceTo(this.world.drakeHelipadPos) < 7.0) {
          return { text: "Hear Drake's Deal", key: 'E' };
        } else if (currentObj.id === 'm23_drake_choice' && this.player.position.distanceTo(this.world.drakeHelipadPos) < 8.0) {
          return { text: "[1] Help | [2] Refuse | [3] Betray", key: '1-3' };
        }
      } else if (mId === 'M24') {
        if (currentObj.id === 'm24_trigger_ambush' && this.player.position.distanceTo(this.world.redwaterTerminalPos) < 6.0) {
          return { text: "Access Vault Relay", key: 'E' };
        } else if (currentObj.id === 'm24_inspect_leak_log' && this.player.position.distanceTo(this.world.redwaterTerminalPos) < 6.5) {
          return { text: "Inspect Relay Log & Lena's Tracker", key: 'E' };
        }
      } else if (mId === 'M25') {
        if ((currentObj.id === 'm25_search_workbench' || currentObj.id === 'm25_listen_recording') && this.player.position.distanceTo(jonahBench) < 7.5) {
          return { text: "Play Adrian's Hidden Recording", key: 'E' };
        }
      } else if (mId === 'M26') {
        if (currentObj.id === 'm26_talk_team' && this.player.position.distanceTo(this.world.noraPos) < 7.0) {
          return { text: "Brief Team", key: 'F' };
        } else if (currentObj.id === 'm26_inspect_blueprint' && this.player.position.distanceTo(this.world.noraPos) < 7.5) {
          return { text: "Inspect Heist Blueprint", key: 'E' };
        } else if (currentObj.id === 'm26_choose_prep' && this.player.position.distanceTo(this.world.noraPos) < 8.0) {
          return { text: "[1] Nora Hack | [2] Ward | [3] Assault", key: '1-3' };
        }
      } else if (mId === 'M27') {
        const towerEntry = new THREE.Vector3(this.world.northHeightsPos.x, 0, this.world.northHeightsPos.z + 12);
        if (currentObj.id === 'm27_execute_entry' && this.player.position.distanceTo(towerEntry) < 6.5) {
          const label = this.m26PrepApproach === 'hack' ? "Run Nora's Silent Bypass" : this.m26PrepApproach === 'ward' ? "Use Ward's IA Clearance" : "Breach Lobby Doors";
          return { text: label, key: 'E' };
        } else if (currentObj.id === 'm27_pull_final_evidence' && this.player.position.distanceTo(this.world.crossTerminalPos) < 6.0) {
          return { text: "Extract Final Evidence Package", key: 'E' };
        }
      } else if (mId === 'M28') {
        const hGate = new THREE.Vector3(this.world.hangarPos.x - 12, 0, this.world.hangarPos.z);
        if (currentObj.id === 'm28_breach_hangar' && this.player.position.distanceTo(hGate) < 6.0) {
          return { text: "Breach Silver Coast Hangar", key: 'E' };
        } else if (currentObj.id === 'm28_confront_cross' && this.player.position.distanceTo(this.world.crossDeskPos) < 6.5) {
          return { text: "Confront Damien Cross", key: 'E' };
        } else if (currentObj.id === 'm28_cross_choice' && this.player.position.distanceTo(this.world.crossDeskPos) < 7.0) {
          return { text: "[1] Kill | [2] Expose | [3] Leverage", key: '1-3' };
        } else if (currentObj.id === 'm28_take_keycard' && this.player.position.distanceTo(this.world.crossDeskPos) < 7.0) {
          return { text: "Claim Master Archive Keycard", key: 'E' };
        }
      } else if (mId === 'M29') {
        if (currentObj.id === 'm29_open_ledger_choice' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 7.0) {
          return { text: "Unlock Black Ledger Archive", key: 'E' };
        } else if (currentObj.id === 'm29_decide_ledger' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 8.0) {
          return { text: "[1]All [2]Sel [3]IA [4]Sell [5]Burn", key: '1-5' };
        }
      } else if (mId === 'M30') {
        if (currentObj.id === 'm30_confront_harlan' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 7.0) {
          return { text: "Face Chief Harlan", key: 'E' };
        } else if (currentObj.id === 'm30_inspect_epilogue' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 7.5) {
          return { text: "Read Vespera Chronicle Epilogue", key: 'E' };
        }
      } else if (mId === 'J02') {
        const jonahPos = new THREE.Vector3(-56, 0, 67);
        if ((currentObj.id === 'j02_talk_jonah' || currentObj.id === 'j02_return_jonah') && this.player.position.distanceTo(jonahPos) < 6.0) {
          return { text: "Talk to Jonah Reyes", key: 'F' };
        }
      } else if (mId === 'MA01') {
        if ((currentObj.id === 'ma01_talk_mara' || currentObj.id === 'ma01_return_mara') && this.player.position.distanceTo(this.world.southsideDinerPos) < 6.0) {
          return { text: "Talk to Mara Vale", key: 'F' };
        }
      } else if (mId === 'MA02') {
        if ((currentObj.id === 'ma02_talk_mara' || currentObj.id === 'ma02_return_mara') && this.player.position.distanceTo(this.world.southsideDinerPos) < 6.0) {
          return { text: "Talk to Mara Vale", key: 'F' };
        } else if (currentObj.id === 'ma02_recover_proofs' && this.player.position.distanceTo(this.world.meridianDeskPos) < 6.0) {
          return { text: "Pull Killed Galley Proofs", key: 'E' };
        }
      } else if (mId === 'MA03') {
        if ((currentObj.id === 'ma03_talk_mara' || currentObj.id === 'ma03_return_mara') && this.player.position.distanceTo(this.world.southsideDinerPos) < 6.0) {
          return { text: "Talk to Mara Vale", key: 'F' };
        } else if (currentObj.id === 'ma03_inspect_calllist' && this.player.position.distanceTo(this.world.substationPos) < 8.0) {
          return { text: "Inspect Burner Threat Log", key: 'E' };
        } else if (currentObj.id === 'ma03_ethics_choice' && this.player.position.distanceTo(this.world.southsideDinerPos) < 12.0) {
          return { text: "[1] Shield Names  |  [2] Full Attribution", key: '1-2' };
        }
      } else if (mId === 'MA04') {
        if ((currentObj.id === 'ma04_talk_mara' || currentObj.id === 'ma04_return_mara') && this.player.position.distanceTo(this.world.southsideDinerPos) < 6.0) {
          return { text: "Talk to Mara Vale", key: 'F' };
        } else if (currentObj.id === 'ma04_publish_edition' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 7.5) {
          return { text: "Publish Morning Edition", key: 'E' };
        }
      } else if (mId === 'W01') {
        if (currentObj.id === 'w01_talk_ward' && this.player.position.distanceTo(this.world.detectiveWardPos) < 6.0) {
          return { text: "Talk to Detective Ward", key: 'F' };
        } else if (currentObj.id === 'w01_collect_drop' && this.player.position.distanceTo(this.world.pier19Pos) < 6.5) {
          return { text: "Recover IA Dead-Drop Briefcase", key: 'E' };
        }
      } else if (mId === 'W02') {
        if ((currentObj.id === 'w02_talk_ward' || currentObj.id === 'w02_return_ward') && this.player.position.distanceTo(this.world.detectiveWardPos) < 7.0) {
          return { text: "Talk to Detective Ward", key: 'F' };
        } else if (currentObj.id === 'w02_pull_ledger' && this.player.position.distanceTo(this.world.precinctPos) < 8.5) {
          return { text: "Pull Evidence Chain Ledger", key: 'E' };
        }
      } else if (mId === 'W03') {
        if ((currentObj.id === 'w03_talk_ward' || currentObj.id === 'w03_return_ward') && this.player.position.distanceTo(this.world.detectiveWardPos) < 7.0) {
          return { text: "Talk to Detective Ward", key: 'F' };
        } else if (currentObj.id === 'w03_inspect_affidavit' && this.player.position.distanceTo(this.world.chopBayPos) < 8.5) {
          return { text: "Secure Sworn Affidavit", key: 'E' };
        }
      } else if (mId === 'W04') {
        if (currentObj.id === 'w04_talk_ward' && this.player.position.distanceTo(this.world.detectiveWardPos) < 6.5) {
          return { text: "Talk to Detective Ward", key: 'F' };
        } else if (currentObj.id === 'w04_open_subpoena' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 7.5) {
          return { text: "Open Federal IA Subpoena", key: 'E' };
        } else if (currentObj.id === 'w04_justice_choice' && this.player.position.distanceTo(this.world.cityHallPodiumPos) < 10.0) {
          return { text: "[1] Full Indictment  |  [2] Shield Rookies", key: '1-2' };
        }
      } else if (mId === 'C01') {
        const gablePos = new THREE.Vector3(26, 0, -28);
        const alleyPos = new THREE.Vector3(44, 0, -52);
        if ((currentObj.id === 'c01_talk_gable' || currentObj.id === 'c01_return_gable') && this.player.position.distanceTo(gablePos) < 6.5) {
          return { text: "Speak with Mrs. Gable", key: 'F' };
        } else if (currentObj.id === 'c01_inspect_notice' && this.player.position.distanceTo(alleyPos) < 8.5) {
          return { text: "Inspect Forged Eviction Notice", key: 'E' };
        }
      } else if (mId === 'C02') {
        if (currentObj.id === 'c02_talk_jonah' && this.player.position.distanceTo(new THREE.Vector3(-56, 0, 67)) < 6.5) {
          return { text: "Talk to Jonah Reyes", key: 'F' };
        }
      } else if (mId === 'C03') {
        if ((currentObj.id === 'c03_talk_mara' || currentObj.id === 'c03_return_mara') && this.player.position.distanceTo(this.world.southsideDinerPos) < 6.5) {
          return { text: "Talk to Mara Vale", key: 'F' };
        } else if (currentObj.id === 'c03_inspect_permit' && this.player.position.distanceTo(this.world.redevelopmentSitePos) < 8.5) {
          return { text: "Inspect Forged Permit", key: 'E' };
        }
      } else if (mId === 'C04') {
        if ((currentObj.id === 'c04_talk_jonah' || currentObj.id === 'c04_return_jonah') && this.player.position.distanceTo(new THREE.Vector3(-56, 0, 67)) < 6.5) {
          return { text: "Talk to Jonah Reyes", key: 'F' };
        } else if (currentObj.id === 'c04_recover_crates' && this.player.position.distanceTo(this.world.harborDepotPos) < 8.5) {
          return { text: "Secure Parts Manifest", key: 'E' };
        }
      } else if (mId === 'J03') {
        const jonahPos = new THREE.Vector3(-56, 0, 67);
        if ((currentObj.id === 'j03_talk_jonah' || currentObj.id === 'j03_debrief_jonah') && this.player.position.distanceTo(jonahPos) < 6.0) {
          return { text: "Talk to Jonah Reyes", key: 'F' };
        } else if (currentObj.id === 'j03_inspect_invoice' && this.player.position.distanceTo(jonahPos) < 6.5) {
          return { text: "Inspect Extortion Invoice", key: 'E' };
        }
      } else if (mId === 'J04') {
        const jonahPos = new THREE.Vector3(-56, 0, 67);
        if (currentObj.id === 'j04_talk_jonah' && this.player.position.distanceTo(jonahPos) < 6.0) {
          return { text: "Talk to Jonah Reyes", key: 'F' };
        } else if (currentObj.id === 'j04_decide_jonah' && this.player.position.distanceTo(this.world.overlookPos) < 12.0) {
          return { text: "[1] Stay & Rebuild | [2] Leave Vespera", key: '1-2' };
        }
      } else if (mId === 'N01') {
        if ((currentObj.id === 'n01_talk_nora' || currentObj.id === 'n01_return_nora') && this.player.position.distanceTo(this.world.noraPos) < 6.5) {
          return { text: "Talk to Nora Kess", key: 'F' };
        } else if (currentObj.id === 'n01_recover_transceiver' && this.player.position.distanceTo(this.world.vssDropPos) < 6.0) {
          return { text: "Recover Encrypted Transceiver", key: 'E' };
        } else if (currentObj.id === 'n01_inspect_manifest' && this.player.position.distanceTo(this.world.noraPos) < 6.5) {
          return { text: "Inspect VSS Node Manifest", key: 'E' };
        }
      } else if (mId === 'N02') {
        if ((currentObj.id === 'n02_talk_nora' || currentObj.id === 'n02_return_nora') && this.player.position.distanceTo(this.world.noraPos) < 7.5) {
          return { text: "Talk to Nora Kess", key: 'F' };
        } else if (currentObj.id === 'n02_pull_audit' && this.player.position.distanceTo(this.world.vssTerminalPos) < 6.5) {
          return { text: "Pull Cloned Badge Audit", key: 'E' };
        }
      } else if (mId === 'N03') {
        if ((currentObj.id === 'n03_talk_nora' || currentObj.id === 'n03_return_nora') && this.player.position.distanceTo(this.world.noraPos) < 7.5) {
          return { text: "Talk to Nora Kess", key: 'F' };
        } else if (currentObj.id === 'n03_recover_box' && this.player.position.distanceTo(this.world.redwaterPos) < 8.5) {
          return { text: "Extract Dragnet Black Box", key: 'E' };
        }
      } else if (mId === 'N04') {
        if (currentObj.id === 'n04_talk_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5) {
          return { text: "Talk to Nora Kess", key: 'F' };
        } else if (currentObj.id === 'n04_open_purge' && this.player.position.distanceTo(this.world.noraPos) < 7.0) {
          return { text: "Boot Dragnet Purge Console", key: 'E' };
        } else if (currentObj.id === 'n04_purge_choice' && this.player.position.distanceTo(this.world.noraPos) < 10.0) {
          return { text: "[1] Ghost Nora  |  [2] Mirror to IA", key: '1-2' };
        }
      }
    }

    // Vehicle entrance is the fallback prompt so a mission interaction or
    // story NPC standing next to a parked car is not masked by "Enter ...".
    if (this.vehicleMgr.nearbyVehicle) {
      return {
        text: `Enter ${this.vehicleMgr.nearbyVehicle.config.name}`,
        key: 'E',
        priority: 'vehicle'
      };
    }

    return null;
  }

  private updateMissionAndInteractions(): void {
    this.missionMgr.update(this.player);

    const currentObj = this.missionMgr.getCurrentObjective();
    if (!currentObj) return;

    // --- M01 Handlers ---
    // Objective: talk_to_neighbor
    if (currentObj.id === 'talk_to_neighbor') {
      if (this.npcMgr.nearbyNPC && this.npcMgr.nearbyNPC.data.id === 'mrs_gable') {
        if (this.input.isKeyPressed('KeyF')) {
          this.dialogueMgr.startDialogue(this.npcMgr.nearbyNPC.data.dialogue || [], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }
    }

    // Objective: enter_apartment (or re-entry during M01 investigation)
    if (currentObj.id === 'enter_apartment' || (!this.isInApartmentInterior && (currentObj.id === 'search_room' || currentObj.id === 'inspect_photo'))) {
      const dist = this.player.position.distanceTo(this.apartmentDoorPos);
      if (dist < 4.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        if (this.player.isInVehicle) {
          this.vehicleMgr.exitVehicle(this.player);
        }
        this.audio.playDoorSlam();
        this.isInApartmentInterior = true;
        this.camera.isInteriorMode = true;
        this.player.teleport(this.world.apartmentInterior.spawnPos, Math.PI); // Face North (Math.PI) into the room
        this.camera.snap(this.player.position, 0, 0.10, this.world.colliders); // Camera behind Kaleb looking North

        if (currentObj.id === 'enter_apartment') {
          this.missionMgr.advanceObjective(); // Advances to search_room
        }

        // Kaleb's interior monologue
        setTimeout(() => {
          this.narrationMgr.queueNarrations([
            {
              speaker: 'KALEB (INTERNAL)',
              text: "Place is completely torn apart... Lena wouldn't leave her notes scattered like this unless she was forced out in a hurry.",
              delayAfter: 600
            },
            {
              speaker: 'KALEB (INTERNAL)',
              text: "She always had a backup stash. Check behind the desk.",
              delayAfter: 500
            }
          ]);
        }, 500);

        return; // Prevent evaluating exit in the same frame!
      }
    }

    // Free-roam entry into Safehouse after M01
    if (!this.isInApartmentInterior && this.missionMgr.completedMissions.has('M01')) {
      const dist = this.player.position.distanceTo(this.apartmentDoorPos);
      if (dist < 3.8 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        if (this.player.isInVehicle) {
          this.vehicleMgr.exitVehicle(this.player);
        }
        this.audio.playDoorSlam();
        this.isInApartmentInterior = true;
        this.camera.isInteriorMode = true;
        this.player.teleport(this.world.apartmentInterior.spawnPos, Math.PI);
        this.camera.snap(this.player.position, 0, 0.10, this.world.colliders);
        return;
      }
    }

    // Objective: search_room
    if (currentObj.id === 'search_room') {
      const dist = this.player.position.distanceTo(this.apartmentDeskPos);
      if (dist < 3.8 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.world.apartmentInterior.setFloorboardBeaconVisible(false);
        this.missionMgr.advanceObjective(); // Advances to inspect_photo

        // Show harbor evidence photograph modal
        this.input.exitPointerLock();
        this.hud.showEvidence(() => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective(); // Advances to exit_apartment!

          this.narrationMgr.queueNarrations([
            {
              speaker: 'KALEB (INTERNAL)',
              text: "Pier 19... And Adrian's old safehouse. I need to get out to Adrian's garage in Southside.",
              delayAfter: 500
            }
          ]);
        });
        return;
      }
    }

    // Objective: exit_apartment (or general exit when in interior)
    if (this.isInApartmentInterior) {
      const dist = this.player.position.distanceTo(this.apartmentExitDoorPos);
      if (dist < 2.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playDoorSlam();
        this.isInApartmentInterior = false;
        this.camera.isInteriorMode = false;
        const porchPos = new THREE.Vector3(30, 0, -23.5);
        this.player.teleport(porchPos, 0); // Face street (South)
        this.camera.snap(porchPos, Math.PI, 0.15, this.world.colliders); // Camera behind Kaleb looking South

        if (currentObj.id === 'exit_apartment') {
          this.missionMgr.advanceObjective(); // Completes M01!
        }
        return;
      }
    }

    // --- M02 Handlers ---
    // Objective: talk_to_jonah
    if (currentObj.id === 'talk_to_jonah') {
      if (this.npcMgr.nearbyNPC && this.npcMgr.nearbyNPC.data.id === 'jonah_reyes') {
        if (this.input.isKeyPressed('KeyF')) {
          this.dialogueMgr.startDialogue(this.npcMgr.nearbyNPC.data.dialogue || [], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }
    }

    // Objective: enter_garage
    if (currentObj.id === 'enter_garage') {
      const dist = this.player.position.distanceTo(this.garageShutterPos);
      if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
        this.world.openGarageShutter();
        this.audio.playDoorSlam();
        this.hud.showNarration('WORKSHOP', "Workshop shutter raised. Adrian's workbench and safe are in the back bay.");
        this.missionMgr.advanceObjective();
      }
    }

    // Objective: crack_safe
    if (currentObj.id === 'crack_safe') {
      const dist = this.player.position.distanceTo(this.garageSafePos);
      if (dist < 4.0 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.audio.playReload();

        // Hide investigation beacon
        if (this.world.garageBeaconGroup) {
          this.world.garageBeaconGroup.visible = false;
        }

        // Unlock shotgun and ammo
        this.player.hasShotgun = true;
        this.player.shotgunReserve += 18;

        this.hud.showNarration('KALEB', "Adrian's wall safe... Lena's journal is here, along with shipping manifests from Old Harbor Pier 19. Also found a 12G tactical shotgun!");

        // Trigger Syndicate Ambush
        this.enemyMgr.spawnSyndicateAmbush(
          new THREE.Vector3(-58, 0, 61),
          new THREE.Vector3(-62, 0, 61)
        );

        this.missionMgr.advanceObjective();
      }
    }

    // Objective: eliminate_syndicate
    if (currentObj.id === 'eliminate_syndicate') {
      if (this.enemyMgr.areAllDead()) {
        this.missionMgr.advanceObjective();
      }
    }

    // Objective: escape_area
    if (currentObj.id === 'escape_area') {
      const distFromGarage = this.player.position.distanceTo(this.world.adrianGaragePos);
      if (this.player.isInVehicle && distFromGarage > 65.0) {
        this.missionMgr.advanceObjective(); // Completes M02!
      }
    }

    // --- M03 Handlers ---
    // Objective: vantage_point
    if (currentObj.id === 'vantage_point') {
      const vantagePos = new THREE.Vector3(this.world.pier19Pos.x - 15, 0, this.world.pier19Pos.z + 15);
      if (this.player.position.distanceTo(vantagePos) < 4.5) {
        this.missionMgr.advanceObjective();
      }
    }

    // Objective: observe_handoff
    if (currentObj.id === 'observe_handoff') {
      const vantagePos = new THREE.Vector3(this.world.pier19Pos.x - 15, 0, this.world.pier19Pos.z + 15);
      if (this.player.position.distanceTo(vantagePos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.dialogueMgr.startDialogue([
          {
            speaker: 'KALEB',
            text: "There he is... The man from Lena's photograph in the dark trench coat."
          },
          {
            speaker: 'KALEB',
            text: "He just handed a heavy steel case and keycard to the courier in the black coupe! They're taking off!"
          }
        ], () => {
          this.missionMgr.advanceObjective(); // Proceeds to chase_courier!
        });
      }
    }

    // Objective: chase_courier
    if (currentObj.id === 'chase_courier') {
      const targetPos = new THREE.Vector3(20, 0, -110);
      if (this.player.position.distanceTo(targetPos) < 16.0) {
        this.audio.playCollision(1.0);
        this.audio.playTireScreech();
        this.missionMgr.advanceObjective(); // Courier disabled, proceed to retrieve_key!
      }
    }

    // Objective: retrieve_key
    if (currentObj.id === 'retrieve_key') {
      const targetPos = new THREE.Vector3(20, 0, -110);
      if (this.player.position.distanceTo(targetPos) < 5.0 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.missionMgr.advanceObjective(); // Key secured, proceed to escape_harbor!
      }
    }

    // Objective: escape_harbor
    if (currentObj.id === 'escape_harbor') {
      const distFromPier = this.player.position.distanceTo(this.world.pier19Pos);
      if (this.player.isInVehicle && distFromPier > 85.0) {
        this.missionMgr.advanceObjective(); // Completes M03!
      }
    }

    // --- M04 Handlers ---
    // Objective: goto_warehouse
    if (currentObj.id === 'goto_warehouse') {
      const dist = this.player.position.distanceTo(this.world.warehouseEntrancePos);
      if (dist < 5.5) {
        this.missionMgr.advanceObjective(); // Proceed to unlock_gate
      }
    }

    // Objective: unlock_gate
    if (currentObj.id === 'unlock_gate') {
      const dist = this.player.position.distanceTo(this.world.warehouseEntrancePos);
      if (dist < 5.0 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.audio.playDoorSlam();
        this.world.openWarehouseShutter();
        this.missionMgr.advanceObjective(); // Gate opened, proceed to search_manifest!
      }
    }

    // Objective: search_manifest
    if (currentObj.id === 'search_manifest') {
      const dist = this.player.position.distanceTo(this.world.warehouseDeskPos);
      if (dist < 4.2 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('manifest', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective(); // Manifest photographed, proceed to retrieve_drive!
        });
      }
    }

    // Objective: retrieve_drive
    if (currentObj.id === 'retrieve_drive') {
      const dist = this.player.position.distanceTo(this.world.warehouseLockerPos);
      if (dist < 4.2 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.audio.playReload();

        // Syndicate Heavy Guards pull up outside and ambush!
        this.enemyMgr.clear();
        this.enemyMgr.spawnEnemies([
          new THREE.Vector3(85, 0, -150),
          new THREE.Vector3(78, 0, -147),
          new THREE.Vector3(92, 0, -147)
        ]);

        // Dialogue callout
        this.dialogueMgr.startDialogue([
          {
            speaker: 'SYNDICATE HITMAN',
            text: "Someone breached Warehouse 19! Lock down the dock and eliminate the intruder!"
          },
          {
            speaker: 'KALEB',
            text: "Syndicate clean-up crew. Time to break out this 12-gauge."
          }
        ], () => {
          this.missionMgr.advanceObjective(); // Ambush active, eliminate guards!
        });
      }
    }

    // Objective: eliminate_guards
    if (currentObj.id === 'eliminate_guards') {
      if (this.enemyMgr.areAllDead()) {
        this.missionMgr.advanceObjective(); // Proceed to escape_perimeter!
      }
    }

    // Objective: escape_perimeter (M04)
    if (currentObj.id === 'escape_perimeter' && this.missionMgr.currentMission?.id === 'M04') {
      const distFromPier = this.player.position.distanceTo(this.world.pier19Pos);
      if (this.player.isInVehicle && distFromPier > 95.0) {
        this.missionMgr.advanceObjective(); // Completes M04!
      }
    }

    // --- M05 Handlers ---
    // Objective: goto_diner
    if (currentObj.id === 'goto_diner') {
      const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
      if (dist < 7.5) {
        this.missionMgr.advanceObjective(); // Proceed to talk_mara
      }
    }

    // Objective: talk_mara
    if (currentObj.id === 'talk_mara') {
      if (this.npcMgr.nearbyNPC && this.npcMgr.nearbyNPC.data.id === 'mara_vale') {
        if (this.input.isKeyPressed('KeyF')) {
          this.dialogueMgr.startDialogue(this.npcMgr.nearbyNPC.data.dialogue || [], () => {
            this.missionMgr.advanceObjective(); // Proceed to goto_meridian
          });
        }
      }
    }

    // Objective: goto_meridian
    if (currentObj.id === 'goto_meridian') {
      const dist = this.player.position.distanceTo(this.world.meridianOfficePos);
      if (dist < 9.5) {
        this.missionMgr.advanceObjective(); // Proceed to infiltrate_office
      }
    }

    // Objective: infiltrate_office (M05)
    if (currentObj.id === 'infiltrate_office' && this.missionMgr.currentMission?.id === 'M05') {
      const dist = this.player.position.distanceTo(this.world.meridianDeskPos);
      if (dist < 4.2 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.missionMgr.advanceObjective(); // Proceed to photograph_evidence
      }
    }

    // Objective: photograph_evidence
    if (currentObj.id === 'photograph_evidence') {
      const dist = this.player.position.distanceTo(this.world.meridianDeskPos);
      if (dist < 4.2 && this.input.isKeyPressed('KeyE')) {
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('meridian_zoning', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective(); // Proceed to return_to_mara
        });
      }
    }

    // Objective: return_to_mara
    if (currentObj.id === 'return_to_mara') {
      const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
      if (dist < 7.5) {
        this.missionMgr.advanceObjective(); // Proceed to debrief_mara
      }
    }

    // Objective: debrief_mara (M05 only — avoid colliding with M10's debrief_mara)
    if (this.missionMgr.currentMission?.id === 'M05' && currentObj.id === 'debrief_mara') {
      if (this.npcMgr.nearbyNPC && this.npcMgr.nearbyNPC.data.id === 'mara_vale') {
        if (this.input.isKeyPressed('KeyF')) {
          this.input.consumeKey('KeyF');
          this.dialogueMgr.startDialogue([
            {
              speaker: 'MARA VALE',
              text: "Councilman Albright signed off on the eviction sweeps himself?! And the Marrow Syndicate gets 30% kickbacks?!"
            },
            {
              speaker: 'KALEB',
              text: "Black on white. Lena had the same shipping manifests Albright rubber-stamped. They wanted her silenced."
            },
            {
              speaker: 'MARA VALE',
              text: "This blows City Hall wide open. Kaleb, here is your fee, and Lena's personal audio tape from her safehouse lockbox. You earned this."
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Completes M05!
          });
        }
      }
    }

    // --- M06 Handlers (BAD BUSINESS) ---
    // Objective 1: observe_redevelopment
    if (currentObj.id === 'observe_redevelopment') {
      const dist = this.player.position.distanceTo(this.world.redevelopmentSitePos);
      if (dist < 8.0) {
        this.narrationMgr.queueNarrations([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "Mara wasn't exaggerating. Half the block is boarded up, and Alvarez's crews are tearing down the rest.",
            delayAfter: 500
          }
        ]);
        this.missionMgr.advanceObjective(); // Proceed to follow_contractor
      }
    }

    // Objective 2: follow_contractor
    if (currentObj.id === 'follow_contractor') {
      const dist = this.player.position.distanceTo(this.world.contractorMeetingPos);
      if (dist < 5.0) {
        this.missionMgr.advanceObjective(); // Proceed to photograph_meeting
      }
    }

    // Objective 3: photograph_meeting
    if (currentObj.id === 'photograph_meeting') {
      const dist = this.player.position.distanceTo(this.world.contractorMeetingPos);
      if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('contractor_payoff', () => {
          this.input.requestPointerLock();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'DOMINIC ALVAREZ',
              text: "The tenants in 402 and 404 refused the buyout. We had to cut their water lines."
            },
            {
              speaker: 'SYNDICATE OPERATIVE',
              text: "Councilman Albright wants that building cleared by Friday. Here's your bonus. Report back to the Apex office."
            }
          ], () => {
            this.narrationMgr.queueNarrations([
              {
                speaker: 'KALEB (INTERNAL)',
                text: "Apex office... Alvarez is heading to his truck. Don't lose him.",
                delayAfter: 500
              }
            ]);
            this.missionMgr.advanceObjective(); // Proceed to follow_vehicle
          });
        });
      }
    }

    // Objective 4: follow_vehicle
    if (currentObj.id === 'follow_vehicle') {
      const dist = this.player.position.distanceTo(this.world.shellOfficePos);
      if (dist < 14.0) {
        this.narrationMgr.queueNarrations([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "Alvarez pulled up outside this corporate front. Let's see what company name is on the directory plaque.",
            delayAfter: 500
          }
        ]);
        this.missionMgr.advanceObjective(); // Proceed to identify_shell_company
      }
    }

    // Objective 5: identify_shell_company
    if (currentObj.id === 'identify_shell_company') {
      const dist = this.player.position.distanceTo(this.world.shellOfficePos);
      if (dist < 3.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.dialogueMgr.startDialogue([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "'Apex Land Holdings LLC'. Registered three months ago. Same corporate address as Meridian Properties."
          },
          {
            speaker: 'MARA VALE (RADIO)',
            text: "Kaleb! Syndicate lookouts just spotted your vehicle! Clear the area immediately!"
          }
        ], () => {
          this.missionMgr.advanceObjective(); // Proceed to escape_surveillance
        });
      }
    }

    // Objective 6: escape_surveillance
    if (currentObj.id === 'escape_surveillance') {
      const distFromOffice = this.player.position.distanceTo(this.world.shellOfficePos);
      if (distFromOffice > 70.0) {
        this.shellCompanyExposed = true;
        this.alvarezIdentified = true;
        this.missionMgr.advanceObjective(); // Completes M06!
      }
    }

    // --- M07 Handlers (OLD FRIENDS) ---
    // Objective 1: talk_to_jonah
    if (currentObj.id === 'talk_to_jonah' && this.missionMgr.currentMission?.id === 'M07') {
      const jonahPos = currentObj.targetPosition || new THREE.Vector3(-56, 0, 67);
      const dist = this.player.position.distanceTo(jonahPos);
      if (dist < 5.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.dialogueMgr.startDialogue([
          {
            speaker: 'JONAH REYES',
            text: "Kaleb! Thank god you made it. Sal and his Marrow Syndicate enforcers are here to shake down the garage."
          },
          {
            speaker: 'JONAH REYES',
            text: `They claim I owe $${this.m07DebtAmount} for black-market parts from Pier 19. If I don't pay up today, they're burning Adrian's shop to the ground.`
          },
          {
            speaker: 'KALEB VOSS',
            text: "We have options, Jonah. I can pay Sal off, settle this in lead, or Vincent Drake offered a contraband job at Harbor Depot that clears your debt."
          }
        ], () => {
          this.missionMgr.advanceObjective(); // Advance to resolve_debt_choice
        });
      }
    }

    // Objective 2: resolve_debt_choice
    if (currentObj.id === 'resolve_debt_choice') {
      const isChoiceA = this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1');
      const isChoiceB = this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2');
      const isChoiceC = this.input.isKeyPressed('Digit3') || this.input.isKeyPressed('Numpad3');

      if (isChoiceA) {
        this.audio.playUIClick();

        if (this.player.cash >= this.m07DebtAmount) {
          this.player.cash -= this.m07DebtAmount;
          this.jonahTrustsKaleb = true;
          this.m07Choice = 'A';
          this.hud.showNotification(`Paid Jonah's Debt: -$${this.m07DebtAmount}`);
          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB VOSS',
              text: `Here's your money, Sal. All $${this.m07DebtAmount}. Take it and walk away from Adrian's shop.`
            },
            {
              speaker: 'SAL (MARROW ENFORCER)',
              text: "Smart move, Voss. The debt is settled. Jonah, you're off the hook... for now."
            },
            {
              speaker: 'JONAH REYES',
              text: "Kaleb... you didn't have to spend your own money on my mistake. Come inside the workshop, let's talk."
            }
          ], () => {
            this.world.openGarageShutter();
            this.missionMgr.jumpToObjective(6); // Jump to debrief_jonah
          });
        } else {
          this.hud.showNotification(`INSUFFICIENT FUNDS: $${this.m07DebtAmount} required!`);
          this.narrationMgr.queueNarrations([
            {
              speaker: 'KALEB (INTERNAL)',
              text: `I don't have enough cash. I need $${this.m07DebtAmount} to pay off Sal. Threaten him or take Drake's job instead.`,
              delayAfter: 500
            }
          ]);
        }
      } else if (isChoiceB) {
        this.audio.playUIClick();

        this.m07Choice = 'B';
        this.enemyMgr.spawnEnemies([
          new THREE.Vector3(-54, 0, 72),
          new THREE.Vector3(-58, 0, 74),
          new THREE.Vector3(-62, 0, 71)
        ]);
        this.dialogueMgr.startDialogue([
          {
            speaker: 'KALEB VOSS',
            text: "You take one more step toward this garage, Sal, and you leave in a body bag."
          },
          {
            speaker: 'SAL (MARROW ENFORCER)',
            text: "Tough guy, huh? Gun them both down and trash the place!"
          }
        ], () => {
          this.missionMgr.jumpToObjective(3); // Jump to eliminate_enforcers
        });
      } else if (isChoiceC) {
        this.audio.playUIClick();

        this.m07Choice = 'C';
        this.dialogueMgr.startDialogue([
          {
            speaker: 'KALEB VOSS',
            text: "Hold on, Sal. Vincent Drake has a locked contraband cache at the Harbor Depot. I retrieve it for Drake, Drake settles Jonah's tab."
          },
          {
            speaker: 'SAL (MARROW ENFORCER)',
            text: "Drake's word is good with the boss. Retrieve the package from the Harbor Depot fenced cache and bring it back here. We'll be waiting."
          }
        ], () => {
          this.missionMgr.jumpToObjective(4); // Jump to retrieve_drake_package
        });
      }
    }

    // Objective 3: eliminate_enforcers (Branch B)
    if (currentObj.id === 'eliminate_enforcers') {
      if (this.enemyMgr.areAllDead()) {
        this.marrowHostile = true;
        this.creditorKilled = true;
        this.world.openGarageShutter();
        this.narrationMgr.queueNarrations([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "Sal and his enforcers are neutralized. Marrow will want revenge, but the garage is safe. Time to check on Jonah inside.",
            delayAfter: 500
          }
        ]);
        this.missionMgr.jumpToObjective(6); // Jump to debrief_jonah
      }
    }

    // Objective 4: retrieve_drake_package (Branch C)
    if (currentObj.id === 'retrieve_drake_package') {
      const dist = this.player.position.distanceTo(this.world.harborDepotPos);
      if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.drakeAlliance = true;
        this.hud.showNotification("Contraband Package Collected!");
        this.narrationMgr.queueNarrations([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "Got Drake's contraband locker. Heavy crate with Marrow shipping stamps. Back to Adrian's garage.",
            delayAfter: 500
          }
        ]);
        this.missionMgr.advanceObjective(); // Advance to return_to_garage (Objective 5)
      }
    }

    // Objective 5: return_to_garage (Branch C)
    if (currentObj.id === 'return_to_garage') {
      this.drakeAlliance = true;
      const dist = this.player.position.distanceTo(this.world.adrianGaragePos);
      if (dist < 15.0) {
        this.world.openGarageShutter();
        this.missionMgr.advanceObjective(); // Advance to debrief_jonah (Objective 6)
      }
    }

    // Objective 6: debrief_jonah
    if (currentObj.id === 'debrief_jonah') {
      if (this.m07Choice === 'C') {
        this.drakeAlliance = true;
      }
      const debriefPos = currentObj.targetPosition || new THREE.Vector3(-56, 0, 67);
      const workshopInsidePos = new THREE.Vector3(-58, 0, 52);
      const forecourtPos = new THREE.Vector3(-60, 0, 65);
      const dist = Math.min(
        this.player.position.distanceTo(debriefPos),
        this.player.position.distanceTo(workshopInsidePos),
        this.player.position.distanceTo(forecourtPos)
      );

      if (dist < 10.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.world.openGarageShutter();

        let debriefText = "Thanks for having my back, Kaleb. Adrian would be proud of you. Here's your share of workshop reserves.";
        if (this.jonahTrustsKaleb) {
          debriefText = "You paid off my debt out of your own pocket... I won't forget that, Kaleb. Take Adrian's custom shotgun ammo from the workbench.";
        } else if (this.marrowHostile) {
          debriefText = "Sal and his goons are dead. Marrow will be out for blood, but the garage is safe. Take whatever ammunition we have in the back.";
        } else if (this.drakeAlliance) {
          debriefText = "Drake's package cleared the debt completely. Vincent Drake says you've got standing respect at his docks. Take the gear in the back.";
        }

        this.dialogueMgr.startDialogue([
          {
            speaker: 'JONAH REYES',
            text: debriefText
          },
          {
            speaker: 'KALEB VOSS',
            text: "Take care of the shop, Jonah. We're going to finish what Adrian started."
          }
        ], () => {
          this.missionMgr.completeMission();
        });
      }
    }

    // --- M08 Handlers (PAPER TRAIL) ---
    // Objective 1: meet_mara
    if (currentObj.id === 'meet_mara') {
      const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
      if (dist < 5.0 && this.input.isKeyPressed('KeyF')) {
        this.input.consumeKey('KeyF');
        this.dialogueMgr.startDialogue([
          {
            speaker: 'MARA VALE',
            text: "I cross-referenced the corporate registration for Apex Land Holdings. It leads directly to Vespera Municipal Trust on 5th Avenue."
          },
          {
            speaker: 'KALEB',
            text: "A trust fund holding real estate?"
          },
          {
            speaker: 'MARA VALE',
            text: "It's an offshore clearinghouse. Councilman Albright and Marrow Syndicate front corporations wire millions through their executive terminal every month. If you can get into that office and copy their transaction ledger, we can prove the whole conspiracy."
          },
          {
            speaker: 'KALEB',
            text: "I'll infiltrate their archive and download the wire transfers. Stay on the radio."
          }
        ], () => {
          this.missionMgr.advanceObjective(); // Proceeds to drive_to_finance_office
        });
      }
    }

    // Objective 2: drive_to_finance_office
    if (currentObj.id === 'drive_to_finance_office') {
      const dist = this.player.position.distanceTo(this.world.financeOfficePos);
      if (dist <= 8.0) {
        this.missionMgr.advanceObjective(); // Proceeds to infiltrate_office
      }
    }

    // Objective 3: infiltrate_office
    if (currentObj.id === 'infiltrate_office' && this.missionMgr.currentMission?.id === 'M08') {
      const dist = this.player.position.distanceTo(this.world.financeOfficePos);
      if (dist < 5.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playDoorSlam();

        // Shift lighting to security night mode
        this.lighting.timeOfDay = 23.5;

        this.narrationMgr.queueNarrations([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "Inside. The office is locked down in night security mode. Filing archives are down the corridor.",
            delayAfter: 500
          }
        ]);

        this.missionMgr.advanceObjective(); // Proceeds to inspect_documents
      }
    }

    // Objective 4: inspect_documents
    if (currentObj.id === 'inspect_documents') {
      const dist = this.player.position.distanceTo(this.world.financeArchivePos);
      if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();

        this.narrationMgr.queueNarrations([
          {
            speaker: 'KALEB (INTERNAL)',
            text: "Apex Land Holdings, Redwater Development Corp, Harbor Wharfage Ltd... All registered to the same offshore trust account: 'Black Ledger Fund #4'.",
            delayAfter: 500
          },
          {
            speaker: 'KALEB (INTERNAL)',
            text: "The executive terminal on the desk has the complete routing logs. That's our target.",
            delayAfter: 500
          }
        ]);

        this.missionMgr.advanceObjective(); // Proceeds to obtain_records
      }
    }

    // Objective 5: obtain_records
    if (currentObj.id === 'obtain_records') {
      const dist = this.player.position.distanceTo(this.world.financeTerminalPos);
      if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.audio.playRadioClick();

        // Spawn arriving Vespera Security Patrol
        this.enemyMgr.clear();
        this.enemyMgr.spawnEnemies([
          new THREE.Vector3(-30, 0, -125),
          new THREE.Vector3(-40, 0, -125)
        ]);

        // Show Evidence Modal
        this.input.exitPointerLock();
        this.hud.showEvidence('black_ledger_wire', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective(); // Proceeds to escape_perimeter

          this.dialogueMgr.startDialogue([
            {
              speaker: 'VESPERA SECURITY',
              text: "Terminal breach detected in executive archives! Lockdown the block and search all exits!"
            },
            {
              speaker: 'KALEB',
              text: "The data download triggered their alarms. Time to clear the district."
            }
          ]);
        });
      }
    }

    // Objective 6: escape_perimeter
    if (currentObj.id === 'escape_perimeter' && this.missionMgr.currentMission?.id === 'M08') {
      const distFromOffice = this.player.position.distanceTo(this.world.financeOfficePos);
      if (distFromOffice > 75.0) {
        this.missionMgr.advanceObjective(); // Completes M08!
      }
    }

    // ==========================================
    // Mission M09: NIGHT SHIFT (VSS Facility Infiltration)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M09') {
      // Stage 1: infiltrate_facility
      if (currentObj.id === 'infiltrate_facility') {
        const sideDockPos = new THREE.Vector3(this.world.vssFacilityPos.x - 4, 0, this.world.vssFacilityPos.z - 8);
        if (this.player.position.distanceTo(sideDockPos) < 5.0 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playDoorSlam();
          this.lighting.timeOfDay = 2.5; // Security night lighting
          this.lighting.update(0, this.player.position);

          this.narrationMgr.queueNarrations([
            {
              speaker: 'KALEB (INTERNAL)',
              text: "Inside the VSS compound. Heavy surveillance grid active. The server hub is down the eastern corridor.",
              delayAfter: 500
            }
          ]);
          this.missionMgr.advanceObjective(); // Proceeds to access_terminal
        }
      }

      // Stage 2: access_terminal
      if (currentObj.id === 'access_terminal') {
        const dist = this.player.position.distanceTo(this.world.vssTerminalPos);
        if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.audio.playRadioClick();

          this.narrationMgr.queueNarrations([
            {
              speaker: 'KALEB (INTERNAL)',
              text: "Terminal unlocked. Look at the live CCTV monitor feed on the adjacent console...",
              delayAfter: 500
            }
          ]);
          this.missionMgr.advanceObjective(); // Proceeds to photograph_cctv
        }
      }

      // Stage 3: photograph_cctv
      if (currentObj.id === 'photograph_cctv') {
        const dist = this.player.position.distanceTo(this.world.vssCCTVPos);
        if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();

          this.input.exitPointerLock();
          this.hud.showEvidence('albright_drake_cctv', () => {
            this.input.requestPointerLock();
            this.cctvSecured = true;
            this.missionMgr.advanceObjective(); // Proceeds to download_security_logs
          });
        }
      }

      // Stage 4: download_security_logs
      if (currentObj.id === 'download_security_logs') {
        const dist = this.player.position.distanceTo(this.world.vssTerminalPos);
        if (dist < 4.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playRadioClick();

          // Trigger compound security alarm and dispatch police pursuit!
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(-115, 0, -70),
            new THREE.Vector3(-128, 0, -70)
          ]);

          this.policeMgr.setWantedLevel(2); // Activates sirens and patrol cruisers

          this.dialogueMgr.startDialogue([
            {
              speaker: 'VSS AUTOMATED ALARM',
              text: "SECURITY CODE RED: Unauthorized archive extraction! Police tactical dispatch notified!"
            },
            {
              speaker: 'KALEB',
              text: "Logs downloaded! The entire compound is locked down. Evacuate through the outer gates!"
            }
          ]);

          this.missionMgr.advanceObjective(); // Proceeds to escape_vss_cordon
        }
      }

      // Stage 5: escape_vss_cordon
      if (currentObj.id === 'escape_vss_cordon') {
        const dist = this.player.position.distanceTo(this.world.vssFacilityPos);
        if (dist > 80.0) {
          this.missionMgr.advanceObjective(); // Completes M09!
        }
      }
    }

    // ==========================================
    // Mission M10: WARD (Internal Affairs Encounter & Adrian's Dossier)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M10') {
      // Stage 1: confront_ward
      if (currentObj.id === 'confront_ward') {
        const dist = this.player.position.distanceTo(this.world.detectiveWardPos);
        if (dist < 5.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
          this.input.consumeKey('KeyF');
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();

          this.dialogueMgr.startDialogue([
            {
              speaker: 'DET. MARCUS WARD',
              text: "Easy, Kaleb. Keep both hands where I can see them. I'm Marcus Ward, VCPD Internal Affairs."
            },
            {
              speaker: 'KALEB',
              text: "Internal Affairs? My sister uncovered a $4.2M embezzlement scheme tying Albright to Drake, and you people did nothing."
            },
            {
              speaker: 'DET. MARCUS WARD',
              text: "Because Drake owns Chief Harlan and half the commissioners. Adrian wasn't a crooked mechanic, Kaleb. He was my confidential informant."
            },
            {
              speaker: 'KALEB',
              text: "Adrian was working with the police?!"
            },
            {
              speaker: 'DET. MARCUS WARD',
              text: "He kept detailed logs on Albright's shell companies to keep Lena safe. Here's his sealed IA dossier. Read it."
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to inspect_adrian_file
          });
        }
      }

      // Stage 2: inspect_adrian_file
      if (currentObj.id === 'inspect_adrian_file') {
        const dist = this.player.position.distanceTo(this.world.detectiveWardPos);
        if (dist < 5.0 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();

          this.input.exitPointerLock();
          this.hud.showEvidence('adrian_informant_file', () => {
            this.input.requestPointerLock();
            this.missionMgr.advanceObjective(); // Proceeds to decide_cooperation
          });
        }
      }

      // Stage 3: decide_cooperation
      if (currentObj.id === 'decide_cooperation') {
        const dist = this.player.position.distanceTo(this.world.detectiveWardPos);
        if (dist < 6.0) {
          const chose1 = this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1');
          const chose2 = this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2');

          if (chose1) {
            this.input.consumeKey('Digit1');
            this.input.consumeKey('Numpad1');
            this.audio.playUIClick();
            this.wardAlliance = true;
            this.m10Choice = 'A';

            this.dialogueMgr.startDialogue([
              {
                speaker: 'KALEB',
                text: "Here's the wire transfer ledger and the CCTV video of Albright handing off the bonds. Let's take them down together."
              },
              {
                speaker: 'DET. MARCUS WARD',
                text: "Good man. With this proof, I'm issuing federal arrest warrants and mobilizing a clean tactical unit. Meet Mara, prepare for the broadcast."
              }
            ], () => {
              this.missionMgr.advanceObjective(); // Proceeds to debrief_mara
            });
          } else if (chose2) {
            this.input.consumeKey('Digit2');
            this.input.consumeKey('Numpad2');
            this.audio.playUIClick();
            this.vigilantePath = true;
            this.m10Choice = 'B';

            this.dialogueMgr.startDialogue([
              {
                speaker: 'KALEB',
                text: "I'm keeping the original files. Albright and Drake don't belong in a courtroom — they belong in the ground."
              },
              {
                speaker: 'DET. MARCUS WARD',
                text: "Going rogue? If you do this alone, I can't protect you from VCPD. Watch your back out there, Voss."
              }
            ], () => {
              this.missionMgr.advanceObjective(); // Proceeds to debrief_mara
            });
          }
        }
      }

      // Stage 4: debrief_mara
      if (currentObj.id === 'debrief_mara') {
        const dist = this.player.position.distanceTo(this.world.southsideDinerPos);
        if (dist < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
          this.input.consumeKey('KeyF');
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();

          this.dialogueMgr.startDialogue([
            {
              speaker: 'MARA VALE',
              text: "Kaleb! You talked to Ward... Adrian was Internal Affairs all along?"
            },
            {
              speaker: 'KALEB',
              text: "Everything connects. Adrian sacrificed himself to buy Lena time. Now we finish what they started."
            },
            {
              speaker: 'MARA VALE',
              text: "The special report is uploaded to the transmission towers. Tonight, Albright and Drake's empire falls!"
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Completes M10!
          });
        }
      }
    }

    // ==========================================
    // Mission M11: BROADCAST (VBN East Ridge Relay Takeover)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M11') {
      const entryPos = new THREE.Vector3(this.world.vbnStationPos.x - 10, 0, this.world.vbnStationPos.z);

      // Stage 1: breach_relay_station
      if (currentObj.id === 'breach_relay_station') {
        if (this.player.position.distanceTo(entryPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playDoorSlam();
          this.m11SquadSpawned = false;
          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB',
              text: "Relay door's unlocked. The main uplink console is dead ahead."
            },
            {
              speaker: 'MARA VALE (RADIO)',
              text: "Watch yourself — Drake has jammed downtown feeds, so this East Ridge node is our last shot!"
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to patch_uplink_console
          });
        }
      }

      // Stage 2: patch_uplink_console
      if (currentObj.id === 'patch_uplink_console') {
        if (this.player.position.distanceTo(this.world.vbnUplinkPos) < 4.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.audio.playRadioClick();

          const supportLine = this.wardAlliance
            ? "Det. Ward here — I've queued the IA warrant overlay onto your carrier frequency. Fewer thugs, stay sharp."
            : "You're running blind on a pirate carrier, Kaleb! Drake's interceptors just triangulated East Ridge!";

          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB',
              text: "Encrypted drive plugged in. Bypassing VBN corporate lockout now..."
            },
            {
              speaker: this.wardAlliance ? 'DET. MARCUS WARD (RADIO)' : 'MARA VALE (RADIO)',
              text: supportLine
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to inspect_broadcast_signal
          });
        }
      }

      // Stage 3: inspect_broadcast_signal
      if (currentObj.id === 'inspect_broadcast_signal') {
        if (this.player.position.distanceTo(this.world.vbnMonitorPos) < 4.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.audio.playRadioClick();

          this.input.exitPointerLock();
          this.hud.showEvidence('vbn_broadcast_signal', () => {
            this.input.requestPointerLock();
            this.broadcastLive = true;

            // Spawn Drake's hit squad outside the relay entrance
            this.spawnM11HitSquad();

            // Escalate wanted level based on M10 cooperation choice
            const stars = this.wardAlliance ? 1 : 2;
            this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, stars));

            this.missionMgr.advanceObjective(); // Proceeds to defend_transmission

            this.dialogueMgr.startDialogue([
              {
                speaker: 'SYNDICATE ENFORCER',
                text: "Cut the transmitter! Drake wants everyone inside that relay station dead!"
              },
              {
                speaker: 'KALEB',
                text: "Signal's locked on air. Just have to keep them off the console!"
              }
            ]);
          });
        }
      }

      // Stage 4: defend_transmission
      if (currentObj.id === 'defend_transmission') {
        if (!this.m11SquadSpawned) {
          this.spawnM11HitSquad();
        }
        if (this.enemyMgr.areAllDead()) {
          this.audio.playRadioClick();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'MARA VALE (RADIO)',
              text: "Upload hit 100%! Every newsroom in Vespera just grabbed the feed — get clear of East Ridge!"
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to escape_broadcast_zone
          });
        }
      }

      // Stage 5: escape_broadcast_zone
      if (currentObj.id === 'escape_broadcast_zone') {
        const distFromStation = this.player.position.distanceTo(this.world.vbnStationPos);
        if (distFromStation > 85.0) {
          this.missionMgr.advanceObjective(); // Completes M11!
        }
      }
    }

    // ==========================================
    // Mission M12: ENDGAME // SHOWDOWN (Drake's Waterfront Compound)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M12') {
      const gatePos = new THREE.Vector3(this.world.drakeCompoundPos.x, 0, this.world.drakeCompoundPos.z + 18);

      // Stage 1: breach_compound_gate
      if (currentObj.id === 'breach_compound_gate') {
        if (this.player.position.distanceTo(gatePos) < 6.0 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playDoorSlam();
          this.spawnM12CompoundGuards();
          if (!this.wardAlliance) {
            this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 2));
          }
          this.dialogueMgr.startDialogue([
            {
              speaker: 'VINCENT DRAKE',
              text: "Voss! You actually came to my dock? Finish him before the chopper touches down!"
            },
            {
              speaker: this.wardAlliance ? 'DET. MARCUS WARD (RADIO)' : 'KALEB',
              text: this.wardAlliance
                ? "Federal Marshals are two minutes out! Clear the courtyard and hold Albright!"
                : "No backup, no deals. I'm ending this myself."
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to neutralize_compound_guards
          });
        }
      }

      // Stage 2: neutralize_compound_guards
      if (currentObj.id === 'neutralize_compound_guards') {
        if (!this.m12SquadSpawned) {
          this.spawnM12CompoundGuards();
        }
        if (this.enemyMgr.areAllDead()) {
          this.audio.playRadioClick();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB',
              text: "Courtyard's clear. Nowhere left to fly, Albright."
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to confront_albright_drake
          });
        }
      }

      // Stage 3: confront_albright_drake
      if (currentObj.id === 'confront_albright_drake') {
        if (this.player.position.distanceTo(this.world.drakeHelipadPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'COUNCILMAN ALBRIGHT',
              text: "Wait — Voss! The broadcast ruined us! There's still cash in the case. Walk away with your sister and nobody else dies."
            },
            {
              speaker: 'VINCENT DRAKE',
              text: "Your father played hero and ended up in a pine box. You really want the same ending?"
            },
            {
              speaker: 'KALEB',
              text: "This ends right now. My call."
            }
          ], () => {
            this.missionMgr.advanceObjective(); // Proceeds to final_verdict
          });
        }
      }

      // Stage 4: final_verdict ([1] Arrest | [2] Expose | [3] Shadow)
      if (currentObj.id === 'final_verdict') {
        if (this.player.position.distanceTo(this.world.drakeHelipadPos) < 6.5) {
          const chose1 = this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1');
          const chose2 = this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2');
          const chose3 = this.input.isKeyPressed('Digit3') || this.input.isKeyPressed('Numpad3');

          if (chose1) {
            this.input.consumeKey('Digit1');
            this.input.consumeKey('Numpad1');
            this.audio.playUIClick();
            this.finalVerdict = 'justice';
            this.policeMgr.setWantedLevel(0);
            this.dialogueMgr.startDialogue([
              {
                speaker: 'KALEB',
                text: "Marshals are pulling through the gate right now. Face a real courtroom for once."
              },
              {
                speaker: 'DET. MARCUS WARD',
                text: "Albright, Drake — you're under federal arrest. Adrian Voss's name is officially cleared."
              }
            ], () => {
              this.missionMgr.advanceObjective(); // Proceeds to inspect_epilogue_dossier
            });
          } else if (chose2) {
            this.input.consumeKey('Digit2');
            this.input.consumeKey('Numpad2');
            this.audio.playUIClick();
            this.finalVerdict = 'exposure';
            this.policeMgr.setWantedLevel(0);
            this.dialogueMgr.startDialogue([
              {
                speaker: 'KALEB',
                text: "Mara already has the unredacted vault key. Every name, every offshore account — gone live."
              },
              {
                speaker: 'MARA VALE (RADIO)',
                text: "It's out everywhere, Kaleb. The council just dissolved in emergency session!"
              }
            ], () => {
              this.missionMgr.advanceObjective(); // Proceeds to inspect_epilogue_dossier
            });
          } else if (chose3) {
            this.input.consumeKey('Digit3');
            this.input.consumeKey('Numpad3');
            this.audio.playUIClick();
            this.finalVerdict = 'shadow';
            this.policeMgr.setWantedLevel(0);
            this.dialogueMgr.startDialogue([
              {
                speaker: 'KALEB',
                text: "I keep the master ledger as insurance. You ever come near Lena or me again, I burn you both."
              },
              {
                speaker: 'VINCENT DRAKE',
                text: "Take it. We're done here, Voss."
              }
            ], () => {
              this.missionMgr.advanceObjective(); // Proceeds to inspect_epilogue_dossier
            });
          }
        }
      }

      // Stage 5: inspect_epilogue_dossier
      if (currentObj.id === 'inspect_epilogue_dossier') {
        if (this.player.position.distanceTo(this.world.drakeHelipadPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();

          const modalType =
            this.finalVerdict === 'exposure'
              ? 'act3_epilogue_exposure'
              : this.finalVerdict === 'shadow'
              ? 'act3_epilogue_shadow'
              : 'act3_epilogue_justice';

          this.input.exitPointerLock();
          this.hud.showEvidence(modalType, () => {
            this.input.requestPointerLock();
            this.missionMgr.advanceObjective(); // Completes M12 Finale!
          });
        }
      }
    }

    // ==========================================
    // Side Mission J01: RUNNING ON EMPTY (Jonah Arc)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'J01') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);

      if (currentObj.id === 'j01_talk_jonah') {
        if (this.player.position.distanceTo(jonahPos) < 5.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
          this.input.consumeKey('KeyF');
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.j01ThievesSpawned = false;
          this.j01CoupeSpawned = false;
          this.dialogueMgr.startDialogue([
            {
              speaker: 'JONAH REYES',
              text: "Kaleb! Runners lifted a client's Metro Sport Coupe right off the apron last night."
            },
            {
              speaker: 'JONAH REYES',
              text: "GPS pinged it at the South-West Industrial Chop-Bay. Bring it back in one piece and I'll split the payout."
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'j01_clear_thieves') {
        if (!this.j01CoupeSpawned) {
          this.j01CoupeSpawned = true;
          this.vehicleMgr.spawnVehicleAt('metro_coupe', this.world.chopBayPos.clone(), -Math.PI / 2);
        }
        if (!this.j01ThievesSpawned) {
          this.j01ThievesSpawned = true;
          this.enemyMgr.clear();
          const b = this.world.chopBayPos;
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(b.x + 5, 0, b.z - 4),
            new THREE.Vector3(b.x + 5, 0, b.z + 4)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      }

      if (currentObj.id === 'j01_recover_coupe') {
        if (!this.j01CoupeSpawned) {
          this.j01CoupeSpawned = true;
          this.vehicleMgr.spawnVehicleAt('metro_coupe', this.world.chopBayPos.clone(), -Math.PI / 2);
        }
        if (this.player.position.distanceTo(this.world.chopBayPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.jonahTrustsKaleb = true;
          this.hud.showNotification('COUPE SECURED — RETURN TO ADRIAN\'S GARAGE');
          this.missionMgr.advanceObjective();
        }
      }
    }

    // ==========================================
    // Mission M13: THE MEETING (Act IV — Dialogue & Reunion)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M13') {
      const lenaPos = this.world.lenaMeetingPos;

      if (currentObj.id === 'm13_approach_lena') {
        if (this.player.position.distanceTo(lenaPos) < 5.8 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
          this.input.consumeKey('KeyF');
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          const verdictReaction =
            this.finalVerdict === 'exposure'
              ? "I saw the broadcast dump from the safehouse. You burned the whole council down."
              : this.finalVerdict === 'shadow'
              ? "So you kept the ledger as leverage... I just hope it keeps us breathing."
              : "Ward told me you brought the marshals in clean. Dad would've been proud.";
          this.dialogueMgr.startDialogue([
            {
              speaker: 'LENA VOSS',
              text: "Kaleb... you actually came alone."
            },
            {
              speaker: 'KALEB',
              text: "Lena. You're alive. Do you have any idea what I went through to find you?"
            },
            {
              speaker: 'LENA VOSS',
              text: verdictReaction
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'm13_lena_confession') {
        if (this.player.position.distanceTo(lenaPos) < 5.5 && (this.input.isKeyPressed('KeyE') || this.input.isKeyPressed('KeyF'))) {
          this.input.consumeKey('KeyE');
          this.input.consumeKey('KeyF');
          this.audio.playUIClick();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'LENA VOSS',
              text: "I didn't run because I wanted to disappear. Drake's people traced my laptop the night I pulled the Harbor manifests."
            },
            {
              speaker: 'LENA VOSS',
              text: "Before he died, Dad slipped me a letter. There's a second archive still buried beneath Redwater Dockyard — the people sitting above Albright."
            },
            {
              speaker: 'KALEB',
              text: "Let me read it."
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'm13_inspect_lena_letter') {
        if (this.player.position.distanceTo(lenaPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.input.exitPointerLock();
          this.hud.showEvidence('adrian_last_letter', () => {
            this.input.requestPointerLock();
            this.lenaReunited = true;
            this.missionMgr.advanceObjective(); // Proceeds to m13_walk_back
          });
        }
      }
    }

    // ==========================================
    // Mission M14: REDWATER VAULT (Act IV — Deeper Archive)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M14') {
      const gatePos = new THREE.Vector3(this.world.redwaterPos.x, 0, this.world.redwaterPos.z - 11);

      if (currentObj.id === 'm14_breach_vault_door') {
        if (this.player.position.distanceTo(gatePos) < 6.0 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playDoorSlam();
          this.spawnM14VaultGuards();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB',
              text: "Adrian's key unlocked the blast seal. Vault's still guarded!"
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'm14_clear_vault_guards') {
        if (!this.m14GuardsSpawned) {
          this.spawnM14VaultGuards();
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      }

      if (currentObj.id === 'm14_access_second_archive') {
        if (this.player.position.distanceTo(this.world.redwaterTerminalPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playRadioClick();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB',
              text: "Master registry decrypted. Pulling the Tier-0 files now."
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'm14_inspect_redwater_ledger') {
        if (this.player.position.distanceTo(this.world.redwaterTerminalPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.input.exitPointerLock();
          this.hud.showEvidence('redwater_shadow_registry', () => {
            this.input.requestPointerLock();
            this.redwaterRegistrySecured = true;
            this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 2));
            this.missionMgr.advanceObjective(); // Proceeds to m14_escape_redwater
          });
        }
      }

      if (currentObj.id === 'm14_escape_redwater') {
        if (this.player.position.distanceTo(this.world.redwaterPos) > 80.0) {
          this.missionMgr.advanceObjective(); // Completes M14!
        }
      }
    }

    // ==========================================
    // Mission M15: NORTH HEIGHTS (Act IV — Directorate HQ)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M15') {
      const entryPos = new THREE.Vector3(this.world.northHeightsPos.x, 0, this.world.northHeightsPos.z + 12);

      if (currentObj.id === 'm15_enter_lobby') {
        if (this.player.position.distanceTo(entryPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playDoorSlam();
          this.spawnM15DirectorateGuards();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'DAMIEN CROSS (INTERCOM)',
              text: "Security — Voss just breached the lobby. Lock down North Heights and bury him!"
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'm15_clear_directorate') {
        if (!this.m15GuardsSpawned) {
          this.spawnM15DirectorateGuards();
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      }

      if (currentObj.id === 'm15_confront_cross_terminal') {
        if (this.player.position.distanceTo(this.world.crossTerminalPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playRadioClick();
          this.dialogueMgr.startDialogue([
            {
              speaker: 'KALEB',
              text: "Cross ran, but his terminal is still live. Pulling the burn order now."
            }
          ], () => {
            this.missionMgr.advanceObjective();
          });
        }
      }

      if (currentObj.id === 'm15_inspect_directorate_file') {
        if (this.player.position.distanceTo(this.world.crossTerminalPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
          this.input.consumeKey('KeyE');
          this.audio.playUIClick();
          this.input.exitPointerLock();
          this.hud.showEvidence('directorate_kill_order', () => {
            this.input.requestPointerLock();
            this.harlanExposed = true;
            this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 3));
            this.missionMgr.advanceObjective(); // Proceeds to m15_escape_north_heights
          });
        }
      }

      if (currentObj.id === 'm15_escape_north_heights') {
        if (this.player.position.distanceTo(this.world.northHeightsPos) > 85.0) {
          this.missionMgr.advanceObjective(); // Completes M15!
        }
      }
    }

    // ==========================================
    // Mission M16: SECURITY BREACH (Act III — Lena Confirmed Alive)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M16') {
      if (currentObj.id === 'm16_clear_vcpd_detail') {
        if (!this.m16GuardsSpawned) {
          this.m16GuardsSpawned = true;
          this.enemyMgr.clear();
          const b = this.world.substationPos;
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(b.x - 6, 0, b.z + 4),
            new THREE.Vector3(b.x + 6, 0, b.z + 4),
            new THREE.Vector3(b.x, 0, b.z + 7)
          ]);
        }
        if (this.enemyMgr.areAllDead()) this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm16_sabotage_comms' && this.player.position.distanceTo(this.world.commsConsolePos) < 5.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.dialogueMgr.startDialogue([
          { speaker: 'KALEB', text: "Inside the VSS relay feed. Pulling encrypted corridor recordings..." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm16_inspect_comms_log' && this.player.position.distanceTo(this.world.commsConsolePos) < 5.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.input.exitPointerLock();
        this.hud.showEvidence('m16_comms_intercept', () => {
          this.input.requestPointerLock();
          this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 2));
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'm16_escape_substation' && this.player.position.distanceTo(this.world.substationPos) > 80.0) {
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Mission M17: THE MESSAGE (Act III — Coerced SMS Trace)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M17') {
      if (currentObj.id === 'm17_talk_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'KALEB', text: "I got a text from Lena's burner: 'Stop looking for me.'" },
          { speaker: 'NORA KESS', text: "Spoofed header. Trace the carrier hop at Silver Coast Relay before they rotate the node." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm17_inspect_trace' && this.player.position.distanceTo(this.world.substationPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.input.exitPointerLock();
        this.hud.showEvidence('m17_traced_message', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'm17_return_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "VSS duress ping on the packet. She was forced to send that warning." },
          { speaker: 'KALEB', text: "Then she's still fighting. Next stop: Adrian's sealed file at Precinct 09." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Mission M18: FATHER'S FILE (Act III — Precinct 09 Annex)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M18') {
      const annexGate = new THREE.Vector3(this.world.precinctPos.x, 0, this.world.precinctPos.z + 10);
      if (currentObj.id === 'm18_breach_annex' && this.player.position.distanceTo(annexGate) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playDoorSlam();
        this.spawnM18AnnexGuards();
        this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm18_clear_corrupt_officers') {
        if (!this.m18GuardsSpawned) this.spawnM18AnnexGuards();
        if (this.enemyMgr.areAllDead()) this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm18_recover_adrian_file' && this.player.position.distanceTo(this.world.evidenceVaultPos) < 5.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.input.exitPointerLock();
        this.hud.showEvidence('m17_harlan_wiretap', () => {
          this.input.requestPointerLock();
          this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 4));
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'm18_escape_precinct' && this.player.position.distanceTo(this.world.precinctPos) > 85.0) {
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Mission M19: BURN NOTICE (Act III Finale — Escape & Alert)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M19') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);
      if (currentObj.id === 'm19_defend_garage') {
        if (!this.m19GuardsSpawned) {
          this.m19GuardsSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(-68, 0, 66),
            new THREE.Vector3(-52, 0, 66),
            new THREE.Vector3(-64, 0, 74),
            new THREE.Vector3(-56, 0, 74)
          ]);
        }
        if (this.enemyMgr.areAllDead()) this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm19_check_jonah' && this.player.position.distanceTo(jonahPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Cross burned your face across every district. Security presence is doubling everywhere!" },
          { speaker: 'KALEB', text: "Grab their transponder — I'm clearing the block." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm19_inspect_burn_transponder' && this.player.position.distanceTo(jonahPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.input.exitPointerLock();
        this.hud.showEvidence('m18_cross_coordinates', () => {
          this.input.requestPointerLock();
          this.highSecurityAlert = true;
          this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 3));
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'm19_escape_city_sweep' && this.player.position.distanceTo(this.world.adrianGaragePos) > 90.0) {
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Mission M20: THE MEETING (Act IV Opening — No Combat, No Chase)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M20') {
      const lenaPos = this.world.lenaMeetingPos;
      if (currentObj.id === 'm20_talk_lena' && this.player.position.distanceTo(lenaPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.policeMgr.clearWanted();
        this.dialogueMgr.startDialogue([
          { speaker: 'LENA VOSS', text: "Kaleb... I told myself you wouldn't chase me through half of Vespera." },
          { speaker: 'KALEB', text: "I wasn't going to stop until I knew you were alive." },
          { speaker: 'LENA VOSS', text: "I disappeared because Cross traced my laptop straight to the Black Ledger." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm20_discuss_ledger' && this.player.position.distanceTo(lenaPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'LENA VOSS', text: "You did what you had to do, Kaleb. Just promise me we finish Dad's work without losing ourselves." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Mission M21: FAMILY BUSINESS (Act IV)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M21') {
      const lenaPos = this.world.lenaMeetingPos;
      if (currentObj.id === 'm21_talk_lena' && this.player.position.distanceTo(lenaPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'LENA VOSS', text: "Adrian wasn't running jobs for the Syndicate. He was building a file to expose the entire Black Ledger." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm21_inspect_letter' && this.player.position.distanceTo(lenaPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.input.exitPointerLock();
        this.hud.showEvidence('adrian_last_letter', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      }
    }

    // ==========================================
    // Mission M22: THE CLEANUP (Act IV — Protect Dynamic Ally)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M22') {
      const allyPos = this.getM22AllyPos();
      if (currentObj.id === 'm22_eliminate_cleaners') {
        if (!this.m22GuardsSpawned) {
          this.m22GuardsSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(allyPos.x - 5, 0, allyPos.z + 5),
            new THREE.Vector3(allyPos.x + 5, 0, allyPos.z + 5),
            new THREE.Vector3(allyPos.x, 0, allyPos.z + 8)
          ]);
        }
        if (this.enemyMgr.areAllDead()) this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm22_check_ally' && this.player.position.distanceTo(allyPos) < 7.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: this.m22ProtectedAlly.toUpperCase(), text: "Cross's cleanup crew came out of nowhere. Thanks for getting here first, Kaleb." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Mission M23: BROKEN ALLIANCES (Act IV — Drake 3-Way Deal)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M23') {
      const pad = this.world.drakeHelipadPos;
      if (currentObj.id === 'm23_hear_offer' && this.player.position.distanceTo(pad) < 7.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'VINCENT DRAKE', text: "Relax, Mr. Voss. If I wanted you dead, you wouldn't have walked past the south bollards." },
          { speaker: 'KALEB', text: "I'm done listening to men in expensive coats explain why my father had to die." },
          { speaker: 'VINCENT DRAKE', text: "Adrian made a mistake thinking I built the Black Ledger. I merely profit from it. Damien Cross is the architect's blade — and he's cutting loose ends, starting with me." },
          { speaker: 'VINCENT DRAKE', text: "Everyone has a price, Kaleb. Most people just call theirs a principle. Bring me the archive, and I hand you Cross before dawn." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm23_drake_choice' && this.player.position.distanceTo(pad) < 8.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.m23DrakeDeal = 'help'; this.drakeAlliance = true;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Give me Cross's real staging manifest and you get first crack at keeping the harbor quiet." },
            { speaker: 'VINCENT DRAKE', text: "Pragmatic. I've always respected a man who understands stability. Don't mistake this for friendship — just aligned interests." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.m23DrakeDeal = 'refuse'; this.drakeAlliance = false; this.marrowHostile = true;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "You and Cross can choke on each other's smoke. I'm taking the whole Ledger down." },
            { speaker: 'VINCENT DRAKE', text: "A pity. I hoped you'd outgrown your father's idealism. Watch the shadows leaving this dock, Voss." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit3') || this.input.isKeyPressed('Numpad3')) {
          this.input.consumeKey('Digit3'); this.input.consumeKey('Numpad3');
          this.m23DrakeDeal = 'betray'; this.drakeAlliance = false;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Fine. Leave the dead-drop key on the crate. You'll get your copy after Redwater." },
            { speaker: 'VINCENT DRAKE', text: "Clever arrangement. See that you don't slip — betrayal costs more in this city than honesty." },
            { speaker: 'KALEB (INTERNAL)', text: "He thinks I'm playing his game. When Redwater opens, I burn his side of the table too." }
          ], () => this.missionMgr.advanceObjective());
        }
      } else if (currentObj.id === 'm23_leave_compound' && this.player.position.distanceTo(this.world.drakeCompoundPos) > 75.0) {
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Mission M24: THE FALL (Act IV — Betrayal & Lena Vanishes)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M24') {
      if (currentObj.id === 'm24_trigger_ambush' && this.player.position.distanceTo(this.world.redwaterTerminalPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playDoorSlam();
        this.audio.playRadioClick();
        this.spawnM24AmbushSquad();
        this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 2));
        this.dialogueMgr.startDialogue(this.getM24TraitorDialogue(), () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm24_survive_betrayal') {
        if (!this.m24GuardsSpawned) {
          this.spawnM24AmbushSquad();
        }
        if (this.enemyMgr.areAllDead()) {
          this.audio.playRadioClick();
          this.hud.showNotification("VAULT CLEARED — LENA'S TRACKER IS DEAD ON THE CONSOLE");
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'm24_inspect_leak_log' && this.player.position.distanceTo(this.world.redwaterTerminalPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        const modalType = `m24_betrayal_${this.m24Traitor.toLowerCase()}`;
        this.input.exitPointerLock();
        this.hud.showEvidence(modalType, () => {
          this.input.requestPointerLock();
          this.setLenaVisible(false);
          this.lenaReunited = false;
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'm24_escape_fall' && this.player.position.distanceTo(this.world.redwaterPos) > 85.0) {
        this.setLenaVisible(false);
        this.lenaReunited = false;
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Mission M25: ASHES (Act IV Finale — Adrian's Recording)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M25') {
      const bench = new THREE.Vector3(-56, 0, 67);
      if (currentObj.id === 'm25_search_workbench' && this.player.position.distanceTo(bench) < 7.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.policeMgr.clearWanted();
        this.lighting.timeOfDay = 22.5;
        this.world.openGarageShutter();
        this.audio.playUIClick();
        this.dialogueMgr.startDialogue([
          { speaker: 'KALEB (INTERNAL)', text: `The shop's quiet for the first time since Redwater. ${this.m24Traitor} broke the circle. Lena's gone.` },
          { speaker: 'KALEB', text: "Wait — Dad kept his spare blueprints under the oil tray. There's something taped underneath." },
          { speaker: 'KALEB', text: "A magnetic cassette... labeled 'AV-LAST-00 — FOR KALEB ONLY'." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm25_listen_recording' && this.player.position.distanceTo(bench) < 7.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('m25_adrian_recording', () => {
          this.input.requestPointerLock();
          this.dialogueMgr.startDialogue([
            { speaker: 'ADRIAN VOSS (TAPE)', text: "Kaleb, if you're hearing this, you dug deeper than I ever wanted you to. I chased the Black Ledger until it owned every breath I took." },
            { speaker: 'ADRIAN VOSS (TAPE)', text: "Do not become me. Burn the darkness out of Vespera — or walk away before it takes your sister too." },
            { speaker: 'KALEB (INTERNAL)', text: "I hear you, Dad. No more running on rage. One last move — and we end this cleanly." }
          ], () => this.missionMgr.advanceObjective());
        });
      }
    }

    // ==========================================
    // Mission M26: THE ARCHIVE (Act V Opening — Heist Prep)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M26') {
      if (currentObj.id === 'm26_talk_team' && this.player.position.distanceTo(this.world.noraPos) < 7.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF'); this.input.consumeKey('KeyE');
        this.stageM26Team(true);
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: `Good — everyone's inside. After ${this.m24Traitor} burned Redwater, we stay off public bands.` },
          { speaker: 'MARA VALE', text: "The complete archive core sits inside North Heights Capital Tower. Once it hits daylight, Chief Harlan loses his shield overnight." },
          { speaker: 'LENA VOSS', text: "Pull up the blueprint, Kaleb. Don't forget what Dad's tape told us." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm26_inspect_blueprint' && this.player.position.distanceTo(this.world.noraPos) < 7.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('m26_heist_blueprint', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'm26_choose_prep' && this.player.position.distanceTo(this.world.noraPos) < 8.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.m26PrepApproach = 'hack';
          this.policeMgr.clearWanted();
          this.hud.showNotification('PREP LOCKED: NORA HACK (SILENT BYPASS)');
          this.dialogueMgr.startDialogue([
            { speaker: 'NORA KESS', text: "Clean choice. I'll cycle their lobby locks and keep the alarm silent for ninety seconds." },
            { speaker: 'KALEB', text: "Just give me the green light." }
          ], () => { this.stageM26Team(false); this.missionMgr.advanceObjective(); });
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.m26PrepApproach = 'ward';
          this.player.health = 100;
          this.player.ammoReserve += 12;
          this.hud.showNotification('PREP LOCKED: WARD SUPPORT (HP FULL • +12 PISTOL AMMO)');
          this.dialogueMgr.startDialogue([
            { speaker: 'DET. MARCUS WARD (RADIO)', text: "Internal Affairs warrants are queued. Dropped clean vest plates and ammo in your trunk." },
            { speaker: 'KALEB', text: "See you on the other side, Ward." }
          ], () => { this.stageM26Team(false); this.missionMgr.advanceObjective(); });
        } else if (this.input.isKeyPressed('Digit3') || this.input.isKeyPressed('Numpad3')) {
          this.input.consumeKey('Digit3'); this.input.consumeKey('Numpad3');
          this.m26PrepApproach = 'assault';
          this.player.hasShotgun = true;
          this.player.shotgunReserve += 12;
          this.hud.showNotification('PREP LOCKED: DIRECT ASSAULT (12G SHOTGUN + 12 SHELLS)');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "No tricks left. We hit the front doors hard before Cross moves the drives." },
            { speaker: 'NORA KESS', text: "Inefficient. Predictable. Take the 12G from the rack." }
          ], () => { this.stageM26Team(false); this.missionMgr.advanceObjective(); });
        }
      }
    }

    // ==========================================
    // Mission M27: CITY OF SECRETS (Act V — Final Evidence)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M27') {
      const towerEntry = new THREE.Vector3(this.world.northHeightsPos.x, 0, this.world.northHeightsPos.z + 12);
      if (currentObj.id === 'm27_execute_entry' && this.player.position.distanceTo(towerEntry) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.spawnM27Security();
        if (this.m26PrepApproach === 'hack') {
          this.audio.playRadioClick();
          this.dialogueMgr.startDialogue([
            { speaker: 'NORA KESS (RADIO)', text: "Lobby locks cycled. Cameras looped for ninety seconds — only one night guard inside." },
            { speaker: 'KALEB', text: "Ghost in, ghost out. Moving." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.m26PrepApproach === 'ward') {
          this.audio.playUIClick();
          this.dialogueMgr.startDialogue([
            { speaker: 'DET. MARCUS WARD (RADIO)', text: "VCPD units diverted south on my order. You've got two Directorate contractors left inside." },
            { speaker: 'KALEB', text: "Appreciate the breathing room, Ward." }
          ], () => this.missionMgr.advanceObjective());
        } else {
          this.audio.playDoorSlam();
          this.dialogueMgr.startDialogue([
            { speaker: 'DIRECTORATE INTERCOM', text: "Perimeter breach at South Lobby! All floor teams converge — hold the archive core!" },
            { speaker: 'KALEB', text: "Guess subtlety's off the table." }
          ], () => this.missionMgr.advanceObjective());
        }
      } else if (currentObj.id === 'm27_clear_security') {
        if (!this.m27GuardsSpawned) {
          this.spawnM27Security();
        }
        if (this.enemyMgr.areAllDead()) this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm27_pull_final_evidence' && this.player.position.distanceTo(this.world.crossTerminalPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('m27_archive_core', () => {
          this.input.requestPointerLock();
          if (this.m26PrepApproach === 'ward') {
            this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 1));
          } else if (this.m26PrepApproach !== 'hack') {
            this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 3));
          }
          this.dialogueMgr.startDialogue([
            { speaker: 'NORA KESS (RADIO)', text: "Core index hit 94%. Final decryption key is hardware-locked — only Damien Cross holds it." },
            { speaker: 'KALEB', text: "Silver Coast Docks Hangar. Time to end Cross's run." }
          ], () => this.missionMgr.advanceObjective());
        });
      } else if (currentObj.id === 'm27_escape_tower' && this.player.position.distanceTo(this.world.northHeightsPos) > 80.0) {
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Mission M28: CROSSING THE LINE (Act V — Damien Cross Verdict)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M28') {
      const hGate = new THREE.Vector3(this.world.hangarPos.x - 12, 0, this.world.hangarPos.z);
      if (currentObj.id === 'm28_breach_hangar' && this.player.position.distanceTo(hGate) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playDoorSlam();
        this.spawnM28HangarGuards();
        this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm28_clear_elite_guard') {
        if (!this.m28GuardsSpawned) this.spawnM28HangarGuards();
        if (this.enemyMgr.areAllDead()) this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'm28_confront_cross' && this.player.position.distanceTo(this.world.crossDeskPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'DAMIEN CROSS', text: "You think tearing down the system fixes Vespera? We built stability out of wreckage." },
          { speaker: 'KALEB', text: "You built a cage and called it order. Adrian didn't buy it, and neither do I." },
          { speaker: 'DAMIEN CROSS', text: "Then prove you're different, Voss. Pull the trigger, leak the name, or use me. Either way, the key is on the desk." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm28_cross_choice' && this.player.position.distanceTo(this.world.crossDeskPos) < 7.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.m28CrossFate = 'kill'; this.crossAlive = false;
          this.audio.playGunshot();
          this.setCrossVisible(false);
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "You don't walk away from burn orders." },
            { speaker: 'KALEB (INTERNAL)', text: "Silence fills the hangar. One more ghost I'll have to live with." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.m28CrossFate = 'expose'; this.crossAlive = true;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "No martyrdom. Every contract, every wire, every signature goes public under your real name." },
            { speaker: 'DAMIEN CROSS', text: "Cold, Voss. You learned something after all." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit3') || this.input.isKeyPressed('Numpad3')) {
          this.input.consumeKey('Digit3'); this.input.consumeKey('Numpad3');
          this.m28CrossFate = 'leverage'; this.crossAlive = true;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "You testify against Harlan and the Directorate board — or every dead-man file drops tonight." },
            { speaker: 'DAMIEN CROSS', text: "Fine. You've got your leash. Don't expect gratitude." }
          ], () => this.missionMgr.advanceObjective());
        }
      } else if (currentObj.id === 'm28_take_keycard' && this.player.position.distanceTo(this.world.crossDeskPos) < 7.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.input.exitPointerLock();
        const modalType =
          this.m28CrossFate === 'kill' ? 'm28_keycard_kill'
          : this.m28CrossFate === 'leverage' ? 'm28_keycard_leverage'
          : 'm28_keycard_expose';
        this.hud.showEvidence(modalType, () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      }
    }

    // ==========================================
    // Mission M29: THE LEDGER (Act V — 5-Way Archive Decision)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M29') {
      const pod = this.world.cityHallPodiumPos;
      if (currentObj.id === 'm29_open_ledger_choice' && this.player.position.distanceTo(pod) < 7.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.stageFinalePlazaTeam(true);
        const crossNote =
          this.m28CrossFate === 'kill'
            ? "Cross is gone. Nothing stands between you and the final upload."
            : this.m28CrossFate === 'leverage'
            ? "Cross is waiting on our call to flip on Harlan."
            : "Cross's name is already burning across every wire in Aurelia.";
        this.input.exitPointerLock();
        this.hud.showEvidence('m29_ledger_terminal', () => {
          this.input.requestPointerLock();
          this.dialogueMgr.startDialogue([
            { speaker: 'MARA VALE', text: `${crossNote} Every page of the Black Ledger is unlocked.` },
            { speaker: 'LENA VOSS', text: "Whatever you choose, Kaleb — choose it as yourself, not as revenge." }
          ], () => this.missionMgr.advanceObjective());
        });
      } else if (currentObj.id === 'm29_decide_ledger' && this.player.position.distanceTo(pod) < 8.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.audio.playUIClick();
          this.m29LedgerChoice = 'release_all'; this.ledgerIntegrity = 'intact';
          this.hud.showNotification('LEDGER RELEASED — FULL PUBLIC DISCLOSURE');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Send everything. No edits, no quiet bargains. Let Vespera see the whole truth." },
            { speaker: 'MARA VALE', text: "Pushing live to every outlet in Aurelia now." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.audio.playUIClick();
          this.m29LedgerChoice = 'selected'; this.ledgerIntegrity = 'filtered';
          this.hud.showNotification('LEDGER FILTERED — INNOCENT NAMES SHIELDED');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Pull the innocent bystanders out. The guilty get every page that belongs to them." },
            { speaker: 'NORA KESS', text: "Filtered cleanly. Collateral shielded." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit3') || this.input.isKeyPressed('Numpad3')) {
          this.input.consumeKey('Digit3'); this.input.consumeKey('Numpad3');
          this.audio.playUIClick();
          this.m29LedgerChoice = 'authorities'; this.ledgerIntegrity = 'intact';
          this.wardAlliance = true;
          this.policeMgr.clearWanted();
          this.hud.showNotification('LEDGER SEALED — HANDED TO FEDERAL AUTHORITIES');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Ward — seal the chain of custody. Put them in front of a courtroom." },
            { speaker: 'DET. MARCUS WARD (RADIO)', text: "Federal indictments are signed. Adrian's name goes into the record clean." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit4') || this.input.isKeyPressed('Numpad4')) {
          this.input.consumeKey('Digit4'); this.input.consumeKey('Numpad4');
          this.audio.playUIClick();
          this.m29LedgerChoice = 'sell'; this.ledgerIntegrity = 'sold';
          this.player.cash += 50000;
          this.hud.showNotification('LEDGER SOLD — +$50,000 BUYOUT SECURED');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Wire the buyout and lock Lena's new identity. Nobody touches her again." },
            { speaker: 'LENA VOSS', text: "Kaleb... I don't know if I recognize the price we just paid." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit5') || this.input.isKeyPressed('Numpad5')) {
          this.input.consumeKey('Digit5'); this.input.consumeKey('Numpad5');
          this.audio.playRadioClick();
          this.m29LedgerChoice = 'destroy'; this.ledgerIntegrity = 'destroyed';
          this.hud.showNotification('LEDGER DESTROYED — ARCHIVE WIPED PERMANENTLY');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "As long as this ledger exists, someone will kill to hold it. Wipe it." },
            { speaker: 'LENA VOSS', text: "Dad asked us not to become him. Maybe this is how we finally stop." }
          ], () => this.missionMgr.advanceObjective());
        }
      }
    }

    // ==========================================
    // Mission M30: LAST LIGHT (GRAND 30-MISSION FINALE)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'M30') {
      const pod = this.world.cityHallPodiumPos;
      if (currentObj.id === 'm30_confront_harlan' && this.player.position.distanceTo(pod) < 7.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.policeMgr.clearWanted();
        this.dialogueMgr.startDialogue(this.buildM30HarlanDialogue(), () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'm30_inspect_epilogue' && this.player.position.distanceTo(pod) < 7.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        const modal =
          this.m29LedgerChoice === 'selected' ? 'm30_epilogue_selected'
          : this.m29LedgerChoice === 'authorities' ? 'm30_epilogue_authorities'
          : this.m29LedgerChoice === 'sell' ? 'm30_epilogue_sell'
          : this.m29LedgerChoice === 'destroy' ? 'm30_epilogue_destroy'
          : 'm30_epilogue_release_all';
        this.input.exitPointerLock();
        this.hud.showEvidence(modal, () => {
          this.input.requestPointerLock();
          this.lighting.timeOfDay = 6.75; // Dawn breaks over Vespera City
          this.lighting.update(0, this.player.position);
          this.world.updateStreetlights(this.lighting.timeOfDay);
          this.audio.playRadioClick();
          this.hud.showNotification('DAWN OVER VESPERA — WALK DOWN CENTRAL AVENUE');
          this.campaignComplete = true;
          this.missionMgr.advanceObjective();
        });
      }
    }

    // ==========================================
    // Side Mission J02: THE DEBT (Jonah Arc)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'J02') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);
      const alleyPos = new THREE.Vector3(50, 0, 62);
      if (currentObj.id === 'j02_talk_jonah' && this.player.position.distanceTo(jonahPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.j02CollectorsSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Same loan collector's hanging behind Southside Diner. Says I still owe vigorish on Adrian's lifts." },
          { speaker: 'KALEB', text: "Stay by the bay. I'll clear the ledger permanently." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'j02_clear_collectors') {
        if (!this.j02CollectorsSpawned) {
          this.j02CollectorsSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(alleyPos.x - 4, 0, alleyPos.z + 2),
            new THREE.Vector3(alleyPos.x + 4, 0, alleyPos.z + 2)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'j02_return_jonah' && this.player.position.distanceTo(jonahPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Debt's done. You've always got a lift and a safehouse here, Kaleb." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission MA01: PROTECT THE SOURCE (Mara Arc)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'MA01') {
      const maraPos = this.world.southsideDinerPos;
      if (currentObj.id === 'ma01_talk_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.ma01SweepersSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "A port auditor is pinned down at the Eastline Rail Yard. Clear the sweepers before they silence her." },
          { speaker: 'KALEB', text: "On my way." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'ma01_clear_sweepers') {
        if (!this.ma01SweepersSpawned) {
          this.ma01SweepersSpawned = true;
          this.enemyMgr.clear();
          const ry = this.world.railYardPos;
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(ry.x - 5, 0, ry.z - 4),
            new THREE.Vector3(ry.x + 5, 0, ry.z - 4),
            new THREE.Vector3(ry.x, 0, ry.z + 5)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'ma01_return_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "She made it out safe with the shipping logs. Thank you, Kaleb." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission MA02: OFF THE RECORD (Mara Arc 02)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'MA02') {
      const maraPos = this.world.southsideDinerPos;
      const deskPos = this.world.meridianDeskPos;
      const vbnPos = this.world.vbnStationPos;
      if (currentObj.id === 'ma02_talk_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.ma02ProofsSecured = false;
        this.ma02FixersSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "Night desk killed my Southside housing piece before ink hit the press. My editor took an Apex retainer." },
          { speaker: 'MARA VALE', text: "The stamped galley proofs are still sitting on Meridian's archive desk. Grab them and back them up through VBN." },
          { speaker: 'KALEB', text: "Nobody gets to erase fourteen blocks with a rubber stamp. I'm on it." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'ma02_recover_proofs' && this.player.position.distanceTo(deskPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.ma02ProofsSecured = true;
        this.input.exitPointerLock();
        this.hud.showEvidence('ma02_spiked_proof', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'ma02_clear_fixers') {
        if (!this.ma02FixersSpawned) {
          this.ma02FixersSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(vbnPos.x - 4, 0, vbnPos.z + 6),
            new THREE.Vector3(vbnPos.x + 4, 0, vbnPos.z + 6)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.audio.playRadioClick();
          this.hud.showNotification('BACKUP UPLOADED TO VBN MIRROR — RETURN TO MARA');
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'ma02_return_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "Thorne's initials right next to the Apex retainer code. Even he can't bury a VBN mirror." },
          { speaker: 'KALEB', text: "Keep it off the main desk until the morning edition runs." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission MA03: DEAD AIR (Mara Arc 03)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'MA03') {
      const maraPos = this.world.southsideDinerPos;
      const subPos = this.world.substationPos;
      if (currentObj.id === 'ma03_talk_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.ma03CrewSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "Four residents who spoke to me are getting burner calls threatening their families. Trace pinged Silver Coast Substation." },
          { speaker: 'KALEB', text: "Shutting down their relay tonight." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'ma03_clear_crew') {
        if (!this.ma03CrewSpawned) {
          this.ma03CrewSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(subPos.x - 5, 0, subPos.z + 5),
            new THREE.Vector3(subPos.x + 5, 0, subPos.z + 5),
            new THREE.Vector3(subPos.x, 0, subPos.z - 6)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'ma03_inspect_calllist' && this.player.position.distanceTo(subPos) < 8.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('ma03_burner_list', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'ma03_return_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "Every threat billed straight to APEX-PR-077. Now I have a call to make before print." },
          { speaker: 'MARA VALE', text: "[1] Keep their names anonymous to protect them — or [2] print full attribution so the DA can't shrug it off." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'ma03_ethics_choice' && this.player.position.distanceTo(maraPos) < 12.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.ma03EthicsChoice = 'anonymous';
          this.hud.showNotification('ETHICS CALL: WITNESS NAMES SHIELDED');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Protect the witnesses first. The billing codes speak loud enough." },
            { speaker: 'MARA VALE', text: "You're right. Truth shouldn't cost regular people their homes." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.ma03EthicsChoice = 'named';
          this.hud.showNotification('ETHICS CALL: FULL ATTRIBUTION PRINTED');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Print the names. Anonymous quotes vanish inside a week." },
            { speaker: 'MARA VALE', text: "Then I'm putting my own name beside theirs on page one." }
          ], () => this.missionMgr.advanceObjective());
        }
      }
    }

    // ==========================================
    // Side Mission MA04: MORNING EDITION (Mara Arc Finale)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'MA04') {
      const maraPos = this.world.southsideDinerPos;
      const podPos = this.world.cityHallPodiumPos;
      if (currentObj.id === 'ma04_talk_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.ma04SecuritySpawned = false;
        const choiceNote = this.ma03EthicsChoice === 'named'
          ? "Thorne saw the named witness draft and locked the press room."
          : "Even with anonymous sources, Thorne sent contractors to kill the feed.";
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: `${choiceNote} Get the backup packet to the City Hall press feed before 6 AM.` },
          { speaker: 'KALEB', text: "Vespera reads the truth with its morning coffee." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'ma04_clear_security') {
        if (!this.ma04SecuritySpawned) {
          this.ma04SecuritySpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(podPos.x - 5, 0, podPos.z + 8),
            new THREE.Vector3(podPos.x + 5, 0, podPos.z + 8)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'ma04_publish_edition' && this.player.position.distanceTo(podPos) < 7.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        const modal = this.ma03EthicsChoice === 'named' ? 'ma04_morning_edition_named' : 'ma04_morning_edition_anonymous';
        this.input.exitPointerLock();
        this.hud.showEvidence(modal, () => {
          this.input.requestPointerLock();
          this.hud.showNotification('MORNING EDITION LIVE — RETURN TO MARA');
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'ma04_return_mara' && this.player.position.distanceTo(maraPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.maraArcComplete = true;
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "Thorne cleared out his desk twenty minutes ago. Every newsstand on Eastline just sold out." },
          { speaker: 'KALEB', text: "Keep digging, Mara. You earned the front page." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission W01: DEAD DROP (Ward Arc)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'W01') {
      const wardPos = this.world.detectiveWardPos;
      if (currentObj.id === 'w01_talk_ward' && this.player.position.distanceTo(wardPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'DET. MARCUS WARD', text: "An Internal Affairs courier left a clean case file at Pier 19. Grab it and shake any patrol that clocks you." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'w01_collect_drop' && this.player.position.distanceTo(this.world.pier19Pos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.wardAlliance = true;
        this.policeMgr.setWantedLevel(Math.max(this.policeMgr.wantedLevel, 2));
        this.hud.showNotification('IA BRIEFCASE SECURED — CLEAR OLD HARBOR');
        this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'w01_escape_harbor' && this.player.position.distanceTo(this.world.pier19Pos) > 80.0) {
        this.missionMgr.advanceObjective();
      }
    }

    // ==========================================
    // Side Mission W02: INTERNAL AFFAIRS (Ward Arc 02)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'W02') {
      const wardPos = this.world.detectiveWardPos;
      const pct = this.world.precinctPos;
      if (currentObj.id === 'w02_talk_ward' && this.player.position.distanceTo(wardPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.w02CopsSpawned = false;
        this.w02LedgerPulled = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'DET. MARCUS WARD', text: "Sgt. R. Bell signed out four sealed evidence bags from Precinct 09 Annex — including your father's tape." },
          { speaker: 'DET. MARCUS WARD', text: "I can't walk inside without tipping Harlan's desk sergeant. Pull the tampered ledger and bring it to me." },
          { speaker: 'KALEB', text: "Consider it audited." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'w02_clear_dirty_cops') {
        if (!this.w02CopsSpawned) {
          this.w02CopsSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(pct.x - 5, 0, pct.z + 7),
            new THREE.Vector3(pct.x + 5, 0, pct.z + 7)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'w02_pull_ledger' && this.player.position.distanceTo(pct) < 8.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.w02LedgerPulled = true;
        this.input.exitPointerLock();
        this.hud.showEvidence('w02_chain_ledger', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'w02_return_ward' && this.player.position.distanceTo(wardPos) < 7.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'DET. MARCUS WARD', text: "Harlan's override code right beneath Bell's signature. That puts the badge itself on the docket." },
          { speaker: 'KALEB', text: "What happens if he realizes you're building a file?" },
          { speaker: 'DET. MARCUS WARD', text: "Then I find out who in this department still remembers what the oath means." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission W03: THIN BLUE LINE (Ward Arc 03)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'W03') {
      const wardPos = this.world.detectiveWardPos;
      const bay = this.world.chopBayPos;
      if (currentObj.id === 'w03_talk_ward' && this.player.position.distanceTo(wardPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.w03EnforcersSpawned = false;
        this.w03AffidavitSecured = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'DET. MARCUS WARD', text: "Former night dispatcher E. Navarro agreed to sign against Harlan. Three hitters just cornered her near the Chop-Bay." },
          { speaker: 'KALEB', text: "Keep a cruiser ready. I'll get her statement out intact." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'w03_clear_enforcers') {
        if (!this.w03EnforcersSpawned) {
          this.w03EnforcersSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(bay.x - 5, 0, bay.z + 5),
            new THREE.Vector3(bay.x + 5, 0, bay.z + 5),
            new THREE.Vector3(bay.x, 0, bay.z - 6)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'w03_inspect_affidavit' && this.player.position.distanceTo(bay) < 8.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.w03AffidavitSecured = true;
        this.policeMgr.setWantedLevel(2);
        this.hud.showNotification('AFFIDAVIT SECURED — 2★ PATROL SWEEP INBOUND');
        this.input.exitPointerLock();
        this.hud.showEvidence('w03_informant_affidavit', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'w03_escape_sweep') {
        if (this.player.position.distanceTo(bay) > 80.0) {
          this.policeMgr.clearWanted();
          this.hud.showNotification('SWEEP EVADED — RETURN TO DET. WARD');
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'w03_return_ward' && this.player.position.distanceTo(wardPos) < 7.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.policeMgr.clearWanted();
        this.dialogueMgr.startDialogue([
          { speaker: 'DET. MARCUS WARD', text: "Navarro's signature just put teeth in our subpoena. Next stop is City Hall Plaza — no turning back." },
          { speaker: 'KALEB', text: "Then let's finish cleaning house." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission W04: BADGE AND OATH (Ward Arc Finale)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'W04') {
      const wardPos = this.world.detectiveWardPos;
      const pod = this.world.cityHallPodiumPos;
      if (currentObj.id === 'w04_talk_ward' && this.player.position.distanceTo(wardPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.w04CrewSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'DET. MARCUS WARD', text: "The ledger, the affidavit, the pier drop — all sealed in one federal subpoena." },
          { speaker: 'DET. MARCUS WARD', text: "Harlan knows it's moving tonight. Get it to the City Hall filing desk before his crew burns it." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'w04_clear_hitcrew') {
        if (!this.w04CrewSpawned) {
          this.w04CrewSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(pod.x - 6, 0, pod.z + 8),
            new THREE.Vector3(pod.x + 6, 0, pod.z + 8),
            new THREE.Vector3(pod.x, 0, pod.z + 11)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.hud.showNotification('FILING AREA CLEAR — OPEN FEDERAL IA SUBPOENA [E]');
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'w04_open_subpoena' && this.player.position.distanceTo(pod) < 7.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('w04_ia_subpoena', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'w04_justice_choice' && this.player.position.distanceTo(pod) < 10.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.audio.playRadioClick();
          this.w04Choice = 'federal';
          this.wardArcComplete = true;
          this.wardAlliance = true;
          this.hud.showNotification('SUBPOENA FILED: FULL FEDERAL INDICTMENT');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Every name stays on the page. If we start carving exceptions, we're just building the next cover-up." },
            { speaker: 'DET. MARCUS WARD (RADIO)', text: "By the book. Your father would've respected that, Voss." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.audio.playRadioClick();
          this.w04Choice = 'mercy';
          this.wardArcComplete = true;
          this.wardAlliance = true;
          this.hud.showNotification('SUBPOENA FILED: COMMAND INDICTED, ROOKIES SHIELDED');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Go after Harlan and Bell. The rookies who were threatened into signing deserve a second chance." },
            { speaker: 'DET. MARCUS WARD (RADIO)', text: "Mercy's rare in this city. I'll keep their names in my safe — the top still burns." }
          ], () => this.missionMgr.advanceObjective());
        }
      }
    }

    // ==========================================
    // City Story C01: SLUMLORD (Corrupt Landlord)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'C01') {
      const gablePos = new THREE.Vector3(26, 0, -28);
      const alleyPos = new THREE.Vector3(44, 0, -52);
      if (currentObj.id === 'c01_talk_gable' && this.player.position.distanceTo(gablePos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.c01MuscleSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'MRS. GABLE', text: "Arthur Vane's men are slapping red 72-hour notices on every door down the block. People are terrified, Kaleb." },
          { speaker: 'KALEB', text: "Nobody's throwing this block onto the curb tonight. Wait inside, Mrs. Gable." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'c01_clear_muscle') {
        if (!this.c01MuscleSpawned) {
          this.c01MuscleSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(alleyPos.x - 4, 0, alleyPos.z + 3),
            new THREE.Vector3(alleyPos.x + 4, 0, alleyPos.z + 3)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'c01_inspect_notice' && this.player.position.distanceTo(alleyPos) < 8.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('c01_eviction_notice', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'c01_return_gable' && this.player.position.distanceTo(gablePos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'MRS. GABLE', text: "An expired seal and a blank docket! Bless you, Kaleb — I'll pass these straight to the tenants' union." },
          { speaker: 'KALEB', text: "Tell them Adrian's family still keeps an eye on Eastline." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // City Story C02: NIGHT RUN (Harbor Street Circuit)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'C02') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);
      if (currentObj.id === 'c02_talk_jonah' && this.player.position.distanceTo(jonahPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Harbor night crew bet me you couldn't clear the Pier 19 → Eastline → Diner loop in one piece." },
          { speaker: 'KALEB', text: "I'm a mechanic, Jonah. Tell them to hold the stopwatch." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // City Story C03: NIGHT PERMIT (§29 Construction)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'C03') {
      const maraPos = this.world.southsideDinerPos;
      const site = this.world.redevelopmentSitePos;
      if (currentObj.id === 'c03_talk_mara' && this.player.position.distanceTo(maraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.c03GuardsSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "Residents near the Eastline redevelopment lot say bulldozers are running past midnight with no city lights." },
          { speaker: 'KALEB', text: "I'll pull the permit off their clipboard." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'c03_clear_guards') {
        if (!this.c03GuardsSpawned) {
          this.c03GuardsSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(site.x - 5, 0, site.z + 4),
            new THREE.Vector3(site.x + 5, 0, site.z + 4)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'c03_inspect_permit' && this.player.position.distanceTo(site) < 8.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('c03_work_permit', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'c03_return_mara' && this.player.position.distanceTo(maraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'MARA VALE', text: "DPW-VOID-2024. The city will have a stop-work order taped to that fence by sunrise." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // City Story C04: CLOSING TIME (§29 Struggling Business)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'C04') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);
      const depot = this.world.harborDepotPos;
      if (currentObj.id === 'c04_talk_jonah' && this.player.position.distanceTo(jonahPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.c04HijackersSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "A neighbor's family brake shop is about to fold — someone hijacked their whole parts delivery at Harbor Depot." },
          { speaker: 'KALEB', text: "Small shops don't get bailouts. I'll get their crates back." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'c04_clear_hijackers') {
        if (!this.c04HijackersSpawned) {
          this.c04HijackersSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(depot.x - 4, 0, depot.z + 4),
            new THREE.Vector3(depot.x + 4, 0, depot.z + 4)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'c04_recover_crates' && this.player.position.distanceTo(depot) < 8.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.hud.showNotification('PARTS MANIFEST SECURED — RETURN TO JONAH');
        this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'c04_return_jonah' && this.player.position.distanceTo(jonahPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "That keeps their doors open another year, Kaleb. Good looking out." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission J03: BAD CUSTOMERS (Jonah Arc)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'J03') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);
      if (currentObj.id === 'j03_talk_jonah' && this.player.position.distanceTo(jonahPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.j03ExtortionistsSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Three guys in tow-truck jackets just pulled up with crowbars saying I missed a 'bay retainer'." },
          { speaker: 'KALEB', text: "Nobody's shaking down Adrian's shop. Get behind the bench." }
        ], () => {
          this.spawnJ03Extortionists();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'j03_clear_extortionists') {
        if (!this.j03ExtortionistsSpawned) {
          this.spawnJ03Extortionists();
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'j03_inspect_invoice' && this.player.position.distanceTo(jonahPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('j03_extortion_invoice', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'j03_debrief_jonah' && this.player.position.distanceTo(jonahPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Harborline Towing... same shell outfit Adrian warned me about two years ago." },
          { speaker: 'JONAH REYES', text: "Maybe it's time I stop pretending this garage is still safe. Meet me at the pier overlook when you have a minute." }
        ], () => this.missionMgr.advanceObjective());
      }
    }

    // ==========================================
    // Side Mission J04: FAMILY (Jonah Arc Finale)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'J04') {
      const jonahPos = new THREE.Vector3(-56, 0, 67);
      if (currentObj.id === 'j04_talk_jonah' && this.player.position.distanceTo(jonahPos) < 6.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'JONAH REYES', text: "Got a bag packed in the trunk. Meet me up at the Coastal Pier Overlook — I need to talk this through." },
          { speaker: 'KALEB', text: "Right behind you." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'j04_decide_jonah' && this.player.position.distanceTo(this.world.overlookPos) < 12.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1');
          this.input.consumeKey('Numpad1');
          this.audio.playUIClick();
          this.jonahLeaves = false;
          this.jonahTrustsKaleb = true;
          this.jonahArcComplete = true;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Vespera's finally turning around, Jonah. Stay — Adrian's shop deserves a second chapter." },
            { speaker: 'JONAH REYES', text: "Alright, brother. Somebody's got to keep your brakes honest." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2');
          this.input.consumeKey('Numpad2');
          this.audio.playUIClick();
          this.jonahLeaves = true;
          this.jonahTrustsKaleb = true;
          this.jonahArcComplete = true;
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "You already paid enough for my family's ghosts. Take the coastal highway and don't look back." },
            { speaker: 'JONAH REYES', text: "Save me a coffee out west, Kaleb. Don't burn yourself out here." }
          ], () => this.missionMgr.advanceObjective());
        }
      }
    }

    // ==========================================
    // Side Mission N01: GHOST HARDWARE (Nora Kess Arc)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'N01') {
      if (currentObj.id === 'n01_talk_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.n01SweepersSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "A hardware courier ditched my diagnostic transceiver outside the West Industrial VSS compound." },
          { speaker: 'NORA KESS', text: "Recover it intact. Do not broadcast on open channels." },
          { speaker: 'KALEB', text: "You always talk like a wiretap's listening?" },
          { speaker: 'NORA KESS', text: "One always is." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'n01_recover_transceiver' && this.player.position.distanceTo(this.world.vssDropPos) < 6.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.spawnN01Sweepers();
        this.hud.showNotification('TRANSCEIVER ACQUIRED — VSS SWEEPERS INBOUND');
        this.missionMgr.advanceObjective();
      } else if (currentObj.id === 'n01_clear_sweepers') {
        if (!this.n01SweepersSpawned) {
          this.spawnN01Sweepers();
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'n01_inspect_manifest' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playUIClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('n01_vss_manifest', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'n01_return_nora' && this.player.position.distanceTo(this.world.noraPos) < 8.0 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.noraTrustsKaleb = true;
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "Clean recovery. These node maps confirm North Heights rerouted every harbor feed without board approval." },
          { speaker: 'NORA KESS', text: "You're either very capable or very reckless, Voss. Either way — I'll decrypt what you bring me." }
        ], () => this.missionMgr.advanceObjective());
      }
    }
    // ==========================================
    // Side Mission N02: DEAD CREDENTIALS (Nora Kess Arc 02)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'N02') {
      if (currentObj.id === 'n02_talk_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.n02AuditPulled = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "Someone signed off on four midnight breaches using my badge cipher: KESS-N-0419." },
          { speaker: 'NORA KESS', text: "My physical key never left this desk. Pull the raw audit log from the West Industrial server bay." },
          { speaker: 'KALEB', text: "I'm walking into their tripwire." },
          { speaker: 'NORA KESS', text: "Yes. Don't stay after the alarm trips." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'n02_pull_audit' && this.player.position.distanceTo(this.world.vssTerminalPos) < 6.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.n02AuditPulled = true;
        this.policeMgr.setWantedLevel(2);
        this.hud.showNotification('SILENT ALARM TRIPPED — 2★ CORDON DISPATCHED');
        this.input.exitPointerLock();
        this.hud.showEvidence('n02_cloned_badge', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'n02_escape_cordon') {
        if (this.player.position.distanceTo(this.world.vssFacilityPos) > 85.0) {
          this.policeMgr.clearWanted();
          this.hud.showNotification('CORDON EVADED — RETURN TO KESS SIGNAL LOFT');
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'n02_return_nora' && this.player.position.distanceTo(this.world.noraPos) < 7.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.policeMgr.clearWanted();
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "North Heights proxy. Signed by Damien Cross. They're framing me before I even ask questions." },
          { speaker: 'KALEB', text: "Why build a system you can't lock down?" },
          { speaker: 'NORA KESS', text: "Because I believed them when they said it kept Vespera safe." }
        ], () => this.missionMgr.advanceObjective());
      }
    }
    // ==========================================
    // Side Mission N03: BLACK BOX (Nora Kess Arc 03)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'N03') {
      const rw = this.world.redwaterPos;
      if (currentObj.id === 'n03_talk_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.n03OpsSpawned = false;
        this.n03BoxRecovered = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "There's something I didn't put in the report. I wrote the dragnet firmware VSS used to track your family." },
          { speaker: 'KALEB', text: "...Say that again." },
          { speaker: 'NORA KESS', text: "NK-DRAGNET-v2.4. Designed for port theft. Repurposed for people. The cold-storage black box is locked at Redwater." },
          { speaker: 'NORA KESS', text: "Bring it back so I can face what my code actually did." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'n03_clear_ops') {
        if (!this.n03OpsSpawned) {
          this.n03OpsSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(rw.x - 6, 0, rw.z - 6),
            new THREE.Vector3(rw.x + 6, 0, rw.z - 6),
            new THREE.Vector3(rw.x, 0, rw.z + 6)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'n03_recover_box' && this.player.position.distanceTo(rw) < 8.5 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.n03BoxRecovered = true;
        this.input.exitPointerLock();
        this.hud.showEvidence('n03_dragnet_blackbox', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'n03_return_nora' && this.player.position.distanceTo(this.world.noraPos) < 7.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "Adrian Voss. Lena Voss. Both flagged by an algorithm with my initials in the header." },
          { speaker: 'KALEB', text: "You didn't pull the trigger, Nora. Cross did." },
          { speaker: 'NORA KESS', text: "No. I just built the headlights so they didn't have to hunt in the dark." }
        ], () => this.missionMgr.advanceObjective());
      }
    }
    // ==========================================
    // Side Mission N04: ZERO TRACE (Nora Kess Arc Finale)
    // ==========================================
    if (this.missionMgr.currentMission?.id === 'N04') {
      const loft = this.world.noraLoftPos;
      if (currentObj.id === 'n04_talk_nora' && this.player.position.distanceTo(this.world.noraPos) < 6.5 && (this.input.isKeyPressed('KeyF') || this.input.isKeyPressed('KeyE'))) {
        this.input.consumeKey('KeyF');
        this.input.consumeKey('KeyE');
        this.setNoraVisible(true);
        this.n04WipeTeamSpawned = false;
        this.dialogueMgr.startDialogue([
          { speaker: 'NORA KESS', text: "They pinged the black box during cold boot. VSS wipe team is already turning onto the block." },
          { speaker: 'KALEB', text: "Keep the purge rig warm. I'll hold the alley." }
        ], () => this.missionMgr.advanceObjective());
      } else if (currentObj.id === 'n04_defend_loft') {
        if (!this.n04WipeTeamSpawned) {
          this.n04WipeTeamSpawned = true;
          this.enemyMgr.clear();
          this.enemyMgr.spawnEnemies([
            new THREE.Vector3(loft.x + 8, 0, loft.z - 5),
            new THREE.Vector3(loft.x + 10, 0, loft.z + 2),
            new THREE.Vector3(loft.x + 7, 0, loft.z + 7)
          ]);
        }
        if (this.enemyMgr.areAllDead()) {
          this.hud.showNotification('WIPE TEAM DOWN — BOOT THE PURGE CONSOLE [E]');
          this.missionMgr.advanceObjective();
        }
      } else if (currentObj.id === 'n04_open_purge' && this.player.position.distanceTo(this.world.noraPos) < 7.0 && this.input.isKeyPressed('KeyE')) {
        this.input.consumeKey('KeyE');
        this.audio.playRadioClick();
        this.input.exitPointerLock();
        this.hud.showEvidence('n04_purge_console', () => {
          this.input.requestPointerLock();
          this.missionMgr.advanceObjective();
        });
      } else if (currentObj.id === 'n04_purge_choice' && this.player.position.distanceTo(this.world.noraPos) < 10.0) {
        if (this.input.isKeyPressed('Digit1') || this.input.isKeyPressed('Numpad1')) {
          this.input.consumeKey('Digit1'); this.input.consumeKey('Numpad1');
          this.audio.playRadioClick();
          this.n04Choice = 'ghost';
          this.noraArcComplete = true;
          this.noraTrustsKaleb = true;
          this.setNoraVisible(false);
          this.hud.showNotification('ZERO TRACE: NORA KESS ERASED — CORE WIPED');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "Ghost Protocol. Your name leaves the grid first, then the core burns." },
            { speaker: 'NORA KESS', text: "Thank you, Voss. If you ever need an engineer who doesn't exist — you won't find me." }
          ], () => this.missionMgr.advanceObjective());
        } else if (this.input.isKeyPressed('Digit2') || this.input.isKeyPressed('Numpad2')) {
          this.input.consumeKey('Digit2'); this.input.consumeKey('Numpad2');
          this.audio.playRadioClick();
          this.n04Choice = 'record';
          this.noraArcComplete = true;
          this.noraTrustsKaleb = true;
          this.hud.showNotification('FULL RECORD: SIGNED CORE MIRRORED TO IA');
          this.dialogueMgr.startDialogue([
            { speaker: 'KALEB', text: "If Cross sees an unsigned dump, he'll call it forged. Put your name on the warrant." },
            { speaker: 'NORA KESS', text: "Fair. I built the engine. I can survive the testimony." }
          ], () => this.missionMgr.advanceObjective());
        }
      }
    }
  }

  public setNoraVisible(visible: boolean): void {
    const nora = this.npcMgr.npcs.find(n => n.data.id === 'nora_kess');
    if (nora) {
      nora.mesh.visible = visible;
    }
  }

  private spawnJ03Extortionists(): void {
    this.j03ExtortionistsSpawned = true;
    this.enemyMgr.clear();
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(-67, 0, 68),
      new THREE.Vector3(-59, 0, 74),
      new THREE.Vector3(-51, 0, 69)
    ]);
  }

  private spawnN01Sweepers(): void {
    this.n01SweepersSpawned = true;
    this.enemyMgr.clear();
    const d = this.world.vssDropPos;
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(d.x - 5, 0, d.z + 5),
      new THREE.Vector3(d.x + 5, 0, d.z + 5)
    ]);
  }

  private spawnM15DirectorateGuards(): void {
    this.m15GuardsSpawned = true;
    this.enemyMgr.clear();
    const base = this.world.northHeightsPos;
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(base.x - 6, 0, base.z + 2),
      new THREE.Vector3(base.x + 6, 0, base.z + 2),
      new THREE.Vector3(base.x, 0, base.z - 2)
    ]);
  }

  private spawnM14VaultGuards(): void {
    this.m14GuardsSpawned = true;
    this.enemyMgr.clear();
    const base = this.world.redwaterPos;
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(base.x - 6, 0, base.z - 2),
      new THREE.Vector3(base.x + 6, 0, base.z - 2),
      new THREE.Vector3(base.x, 0, base.z + 2)
    ]);
  }

  private spawnM12CompoundGuards(): void {
    this.m12SquadSpawned = true;
    this.enemyMgr.clear();
    const base = this.world.drakeHelipadPos;
    const positions: THREE.Vector3[] = [
      new THREE.Vector3(base.x - 10, 0, base.z + 10),
      new THREE.Vector3(base.x + 10, 0, base.z + 10),
      new THREE.Vector3(base.x, 0, base.z + 4)
    ];
    if (!this.wardAlliance) {
      positions.push(new THREE.Vector3(base.x - 6, 0, base.z - 2));
    }
    this.enemyMgr.spawnEnemies(positions);
  }

  private spawnM11HitSquad(): void {
    this.m11SquadSpawned = true;
    this.enemyMgr.clear();
    const base = this.world.vbnStationPos;
    const positions: THREE.Vector3[] = [
      new THREE.Vector3(base.x - 14, 0, base.z - 4),
      new THREE.Vector3(base.x - 14, 0, base.z + 4)
    ];
    // Rogue vigilante path draws an extra Syndicate mercenary
    if (!this.wardAlliance) {
      positions.push(new THREE.Vector3(base.x - 18, 0, base.z));
    }
    this.enemyMgr.spawnEnemies(positions);
  }

  private getM24TraitorDialogue(): Array<{ speaker: string; text: string }> {
    if (this.m24Traitor === 'Nora') {
      return [
        { speaker: 'KALEB', text: "Wait — the blast seals dropped on their own! Nora, what did you do?" },
        { speaker: 'NORA KESS (RADIO)', text: "I calculated every exit, Voss. Cross had my sister's medical registry. I traded the ping to keep her breathing." },
        { speaker: 'KALEB', text: "Lena was in the south corridor!" },
        { speaker: 'NORA KESS (RADIO)', text: "I know. I'm sorry. Clear the north doorway before the second team seals it." }
      ];
    }
    if (this.m24Traitor === 'Ward') {
      return [
        { speaker: 'KALEB', text: "Redwater's flooded with tactical units! Ward — my frequency was only shared with you!" },
        { speaker: 'DET. MARCUS WARD (RADIO)', text: "Harlan mirrored my badge cipher two days ago, Kaleb. I gave him your staging window to keep Internal Affairs off my back." },
        { speaker: 'KALEB', text: "You turned into the exact thing Adrian warned me about." },
        { speaker: 'DET. MARCUS WARD (RADIO)', text: "Fight your way out. They took Lena out the south hatch — I can't stop them." }
      ];
    }
    if (this.m24Traitor === 'Mara') {
      return [
        { speaker: 'KALEB', text: "Redwater's burned! Mara, you're the only one who had the updated vault timestamps!" },
        { speaker: 'MARA VALE (RADIO)', text: "Cross swore he only wanted the raw drives — he was going to shut down the Chronicle and bury my sources!" },
        { speaker: 'KALEB', text: "He didn't come for drives, Mara. He came for Lena." },
        { speaker: 'MARA VALE (RADIO)', text: "God... Kaleb, I'm sorry. Get through the ambush and check the console!" }
      ];
    }
    return [
      { speaker: 'KALEB', text: "The relay's dead and four guns just boxed me in! Jonah — tell me this wasn't you!" },
      { speaker: 'JONAH REYES (RADIO)', text: "Kaleb... I swear I didn't know they'd touch Lena. They parked outside my aunt's place and put the invoice on the hood." },
      { speaker: 'KALEB', text: "After everything we cleared together?" },
      { speaker: 'JONAH REYES (RADIO)', text: "I couldn't lose the last person I had left! I'm sorry, brother — break north, now!" }
    ];
  }

  private spawnM24AmbushSquad(): void {
    this.m24GuardsSpawned = true;
    this.enemyMgr.clear();
    const b = this.world.redwaterPos;
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(b.x - 6, 0, b.z - 2),
      new THREE.Vector3(b.x + 6, 0, b.z - 2),
      new THREE.Vector3(b.x - 3, 0, b.z - 9),
      new THREE.Vector3(b.x + 3, 0, b.z - 9)
    ]);
  }

  public setCrossVisible(visible: boolean): void {
    const cross = this.npcMgr.npcs.find(n => n.data.id === 'damien_cross');
    if (cross) {
      cross.mesh.visible = visible;
    }
  }

  public setLenaVisible(visible: boolean): void {
    const lena = this.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    if (lena) {
      lena.mesh.visible = visible;
    }
  }

  private buildM30HarlanDialogue(): { speaker: string; text: string }[] {
    const harlanOpen =
      this.m29LedgerChoice === 'selected'
        ? "You carved the list like a surgeon. Spared the clerks, spared the witnesses — and left my badge hanging in the spotlight."
        : this.m29LedgerChoice === 'authorities'
        ? "Internal Affairs and the feds already froze half my staff. You really brought the whole Black Ledger through the front door."
        : this.m29LedgerChoice === 'sell'
        ? "Smartest move you ever made, Voss. You took the money, walked away with your sister, and left Vespera to someone else's conscience."
        : this.m29LedgerChoice === 'destroy'
        ? "Nothing left on the drives but ash. No trial, no headlines, no smoking gun. Just two men standing in front of empty cameras."
        : "You dumped everything on live feeds, Voss. Every name, every bank line, every dirty precinct captain in Aurelia.";

    const crossBeat =
      this.m28CrossFate === 'kill'
        ? { speaker: 'KALEB', text: "Damien Cross didn't make it out of the Silver Coast hangar. His master keycard opened everything you tried to bury." }
        : this.m28CrossFate === 'leverage'
        ? { speaker: 'DET. MARCUS WARD', text: "And Cross already flipped, Chief. His signed statement names you, the Directorate board, and burn order 449." }
        : { speaker: 'MARA VALE', text: "Damien Cross's keycard unlocked the Aurelia feed. Every network saw his signature right next to yours." };

    const harlanClose =
      this.m29LedgerChoice === 'sell'
        ? "The cameras still roll, Voss. Take your blood money and pray the next buyer has a shorter memory than me."
        : this.m29LedgerChoice === 'destroy'
        ? "Maybe your father was right about this city. It eats anyone who keeps receipts. Walk away while you still can."
        : "Thirty years wearing this shield to keep Vespera upright... and one mechanic's kid tore the whole roof off. Cuff me, Ward.";

    const lenaLine =
      this.m29LedgerChoice === 'sell'
        ? "We survived, Kaleb. I just hope the price wasn't who we were."
        : "It's over, Kaleb. The city gets to wake up without looking over its shoulder.";

    return [
      { speaker: 'CHIEF HARLAN', text: harlanOpen },
      crossBeat,
      { speaker: 'CHIEF HARLAN', text: harlanClose },
      { speaker: 'LENA VOSS', text: lenaLine },
      { speaker: 'KALEB', text: "For Adrian. For every name in that ledger. Let dawn hit Vespera." }
    ];
  }

  public stageFinalePlazaTeam(active: boolean): void {
    const lena = this.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    const mara = this.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    const ward = this.npcMgr.npcs.find(n => n.data.id === 'detective_ward');
    if (lena) {
      lena.mesh.visible = true;
      const p = active ? new THREE.Vector3(-4.5, 0, -90) : this.world.lenaMeetingPos;
      lena.mesh.position.set(p.x, p.y, p.z);
    }
    if (mara) {
      const p = active ? new THREE.Vector3(4.5, 0, -90) : this.world.southsideDinerPos;
      mara.mesh.position.set(p.x, p.y, p.z);
    }
    if (ward) {
      const p = active ? new THREE.Vector3(-7.5, 0, -88) : this.world.detectiveWardPos;
      ward.mesh.position.set(p.x, p.y, p.z);
    }
  }

  public stageM26Team(insideLoft: boolean): void {
    const lena = this.npcMgr.npcs.find(n => n.data.id === 'lena_voss');
    const mara = this.npcMgr.npcs.find(n => n.data.id === 'mara_vale');
    if (lena) {
      lena.mesh.visible = true;
      const p = insideLoft ? new THREE.Vector3(-127, 0, 12.2) : this.world.lenaMeetingPos;
      lena.mesh.position.set(p.x, p.y, p.z);
    }
    if (mara) {
      const p = insideLoft ? new THREE.Vector3(-123, 0, 12.2) : this.world.southsideDinerPos;
      mara.mesh.position.set(p.x, p.y, p.z);
    }
  }

  private getM22AllyPos(): THREE.Vector3 {
    if (this.m22ProtectedAlly === 'Nora') return this.world.noraPos.clone();
    if (this.m22ProtectedAlly === 'Ward') return this.world.detectiveWardPos.clone();
    if (this.m22ProtectedAlly === 'Jonah') return new THREE.Vector3(-56, 0, 67);
    return this.world.southsideDinerPos.clone();
  }

  private spawnM18AnnexGuards(): void {
    this.m18GuardsSpawned = true;
    this.enemyMgr.clear();
    const b = this.world.precinctPos;
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(b.x - 5, 0, b.z + 2),
      new THREE.Vector3(b.x + 5, 0, b.z + 2),
      new THREE.Vector3(b.x, 0, b.z - 2)
    ]);
  }

  private spawnM27Security(): void {
    this.m27GuardsSpawned = true;
    this.enemyMgr.clear();
    const b = this.world.northHeightsPos;
    if (this.m26PrepApproach === 'hack') {
      this.enemyMgr.spawnEnemies([new THREE.Vector3(b.x, 0, b.z - 1)]);
    } else if (this.m26PrepApproach === 'ward') {
      this.enemyMgr.spawnEnemies([
        new THREE.Vector3(b.x - 6, 0, b.z + 2),
        new THREE.Vector3(b.x + 6, 0, b.z + 2)
      ]);
    } else {
      this.enemyMgr.spawnEnemies([
        new THREE.Vector3(b.x - 7, 0, b.z + 3),
        new THREE.Vector3(b.x + 7, 0, b.z + 3),
        new THREE.Vector3(b.x - 4, 0, b.z - 3),
        new THREE.Vector3(b.x + 4, 0, b.z - 3)
      ]);
    }
  }

  private spawnM28HangarGuards(): void {
    this.m28GuardsSpawned = true;
    this.enemyMgr.clear();
    const b = this.world.hangarPos;
    this.enemyMgr.spawnEnemies([
      new THREE.Vector3(b.x - 4, 0, b.z - 5),
      new THREE.Vector3(b.x - 4, 0, b.z + 5),
      new THREE.Vector3(b.x + 4, 0, b.z - 4),
      new THREE.Vector3(b.x + 4, 0, b.z + 4)
    ]);
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera.camera);
  }
}
