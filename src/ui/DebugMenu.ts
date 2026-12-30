import * as THREE from 'three';
import { Game } from '../core/Game.ts';
import { GameMode } from '../core/GameState.ts';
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

interface MissionDef {
  id: string;
  name: string;
  createData: (game: Game) => any;
  stages: Array<{
    id: string;
    label: string;
    warpPos: THREE.Vector3;
    heading: number;
    setup?: (game: Game) => void;
  }>;
}

interface TeleportLoc {
  name: string;
  category: string;
  pos: THREE.Vector3;
  heading: number;
  setup?: (game: Game) => void;
}

export class DebugMenu {
  private game: Game;
  private isMenuOpen: boolean = false;

  // DOM Elements
  private menuEl!: HTMLElement;
  private missionSelectEl!: HTMLSelectElement;
  private objectiveSelectEl!: HTMLSelectElement;
  private missionInfoEl!: HTMLElement;
  private coordsDisplayEl!: HTMLElement;
  private godModeBtn!: HTMLButtonElement;
  private teleportGridEl!: HTMLElement;

  private missions: Record<string, MissionDef> = {};
  private teleportLocations: TeleportLoc[] = [];

  constructor(game: Game) {
    this.game = game;
    this.initMissionsData();
    this.initTeleportData();
    this.bindDOM();
  }

  public isOpen(): boolean {
    return this.isMenuOpen;
  }

  private initMissionsData(): void {
    this.missions = {
      M01: {
        id: 'M01',
        name: 'HOME AGAIN (Prologue // Eastline)',
        createData: (g) => createMission01Data(g.world.lenaApartmentPos),
        stages: [
          {
            id: 'drive_to_apartment',
            label: "1. Drive to Lena's Apartment",
            warpPos: new THREE.Vector3(0, 0, 95),
            heading: 0
          },
          {
            id: 'talk_to_neighbor',
            label: '2. Speak with Mrs. Gable outside',
            warpPos: new THREE.Vector3(26, 0, -26),
            heading: Math.PI
          },
          {
            id: 'enter_apartment',
            label: "3. Enter Lena's Apartment (Unit 102)",
            warpPos: new THREE.Vector3(30, 0, -27),
            heading: 0
          },
          {
            id: 'search_room',
            label: '4. Search Room & Loose Floorboard',
            warpPos: new THREE.Vector3(298, 0, -301),
            heading: -Math.PI / 2,
            setup: (g) => {
              g.isInApartmentInterior = true;
              g.camera.isInteriorMode = true;
            }
          },
          {
            id: 'inspect_photo',
            label: '5. Examine Harbor Photograph',
            warpPos: new THREE.Vector3(297.5, 0, -301.8),
            heading: -Math.PI / 2,
            setup: (g) => {
              g.isInApartmentInterior = true;
              g.camera.isInteriorMode = true;
            }
          },
          {
            id: 'exit_apartment',
            label: '6. Exit Apartment with Evidence',
            warpPos: new THREE.Vector3(300, 0, -297.5),
            heading: 0,
            setup: (g) => {
              g.isInApartmentInterior = true;
              g.camera.isInteriorMode = true;
            }
          }
        ]
      },
      M02: {
        id: 'M02',
        name: "OLD DEBTS (Act I // Adrian's Garage)",
        createData: (g) => createMission02Data(g.world.adrianGaragePos),
        stages: [
          {
            id: 'drive_to_garage',
            label: "1. Drive to Adrian's Auto Repair",
            warpPos: new THREE.Vector3(-60, 0, 90),
            heading: 0
          },
          {
            id: 'talk_to_jonah',
            label: '2. Talk to Jonah Reyes outside',
            warpPos: new THREE.Vector3(-56, 0, 69.2),
            heading: 0
          },
          {
            id: 'enter_garage',
            label: "3. Open Workshop Shutter",
            warpPos: new THREE.Vector3(-60, 0, 66),
            heading: 0
          },
          {
            id: 'crack_safe',
            label: "4. Search Workbench & Adrian's Safe",
            warpPos: new THREE.Vector3(-64, 0, 40.2),
            heading: 0,
            setup: (g) => {
              g.world.openGarageShutter();
            }
          },
          {
            id: 'eliminate_syndicate',
            label: '5. Neutralize Syndicate Ambushers',
            warpPos: new THREE.Vector3(-64, 0, 40.2),
            heading: 0,
            setup: (g) => {
              g.world.openGarageShutter();
              if (g.world.garageBeaconGroup) g.world.garageBeaconGroup.visible = false;
              g.player.hasShotgun = true;
              g.enemyMgr.spawnSyndicateAmbush(
                new THREE.Vector3(-58, 0, 61),
                new THREE.Vector3(-62, 0, 61)
              );
            }
          },
          {
            id: 'escape_area',
            label: '6. Escape Industrial Block in Car',
            warpPos: new THREE.Vector3(-60, 0, 72),
            heading: Math.PI,
            setup: (g) => {
              g.world.openGarageShutter();
            }
          }
        ]
      },
      M03: {
        id: 'M03',
        name: 'THE HARBOR (Act I // Pier 19 Stakeout)',
        createData: (g) => createMission03Data(g.world.pier19Pos),
        stages: [
          {
            id: 'drive_to_harbor',
            label: '1. Drive to Pier 19 Old Harbor',
            warpPos: new THREE.Vector3(65, 0, -120),
            heading: 0
          },
          {
            id: 'vantage_point',
            label: '2. Container Stack Vantage Point',
            warpPos: new THREE.Vector3(50, 0, -165),
            heading: -Math.PI / 4
          },
          {
            id: 'observe_handoff',
            label: '3. Observe Syndicate Handoff',
            warpPos: new THREE.Vector3(50, 0, -165),
            heading: -Math.PI / 4
          },
          {
            id: 'chase_courier',
            label: '4. Intercept Syndicate Courier',
            warpPos: new THREE.Vector3(20, 0, -105),
            heading: 0
          },
          {
            id: 'retrieve_key',
            label: '5. Recover Pier 19 Cold Storage Key',
            warpPos: new THREE.Vector3(20, 0, -105),
            heading: 0
          },
          {
            id: 'escape_harbor',
            label: '6. Escape Harbor Perimeter',
            warpPos: new THREE.Vector3(65, 0, -150),
            heading: Math.PI
          }
        ]
      },
      M04: {
        id: 'M04',
        name: 'COLD STORAGE (Act I Finale // Warehouse 19)',
        createData: (g) =>
          createMission04Data(
            g.world.warehouseEntrancePos,
            g.world.warehouseDeskPos,
            g.world.warehouseLockerPos
          ),
        stages: [
          {
            id: 'goto_warehouse',
            label: '1. Pier 19 Warehouse 19 Security Gate',
            warpPos: new THREE.Vector3(85, 0, -153),
            heading: 0
          },
          {
            id: 'unlock_gate',
            label: '2. Unlock the Cold Storage Roll-Up Gate',
            warpPos: new THREE.Vector3(85, 0, -153),
            heading: 0
          },
          {
            id: 'search_manifest',
            label: '3. Search Manifest Terminal Desk',
            warpPos: new THREE.Vector3(92, 0, -176),
            heading: 0,
            setup: (g) => {
              g.world.openWarehouseShutter();
            }
          },
          {
            id: 'retrieve_drive',
            label: '4. Retrieve Encrypted Drive (Locker 4B)',
            warpPos: new THREE.Vector3(78, 0, -178),
            heading: 0,
            setup: (g) => {
              g.world.openWarehouseShutter();
            }
          },
          {
            id: 'eliminate_guards',
            label: '5. Eliminate Arriving Syndicate Heavies',
            warpPos: new THREE.Vector3(85, 0, -165),
            heading: Math.PI,
            setup: (g) => {
              g.world.openWarehouseShutter();
              g.enemyMgr.spawnEnemies([
                new THREE.Vector3(85, 0, -156),
                new THREE.Vector3(88, 0, -156)
              ]);
            }
          },
          {
            id: 'escape_perimeter',
            label: '6. Escape Pier 19 Perimeter',
            warpPos: new THREE.Vector3(85, 0, -145),
            heading: Math.PI,
            setup: (g) => {
              g.world.openWarehouseShutter();
            }
          }
        ]
      },
      M05: {
        id: 'M05',
        name: 'THE JOURNALIST (Act II // Mara Vale & Meridian HQ)',
        createData: (g) =>
          createMission05Data(
            g.world.southsideDinerPos,
            g.world.meridianOfficePos,
            g.world.meridianDeskPos
          ),
        stages: [
          {
            id: 'goto_diner',
            label: '1. Drive to Southside Diner',
            warpPos: new THREE.Vector3(50, 0, 55),
            heading: 0
          },
          {
            id: 'talk_mara',
            label: '2. Meet Mara Vale on Diner Patio',
            warpPos: new THREE.Vector3(48, 0, 37),
            heading: Math.PI
          },
          {
            id: 'goto_meridian',
            label: '3. Travel to Meridian Properties Tower',
            warpPos: new THREE.Vector3(0, 0, -140),
            heading: 0
          },
          {
            id: 'infiltrate_office',
            label: '4. Infiltrate the Ground-Floor Archive Desk',
            warpPos: new THREE.Vector3(0, 0, -150),
            heading: 0
          },
          {
            id: 'photograph_evidence',
            label: '5. Photograph Buyout Agreement at Desk',
            warpPos: new THREE.Vector3(0, 0, -162),
            heading: 0
          },
          {
            id: 'return_to_mara',
            label: '6. Return the Photographs to Mara',
            warpPos: new THREE.Vector3(48, 0, 37),
            heading: Math.PI
          },
          {
            id: 'debrief_mara',
            label: '7. Debrief with Mara Vale',
            warpPos: new THREE.Vector3(48, 0, 37),
            heading: Math.PI
          }
        ]
      },
      M06: {
        id: 'M06',
        name: 'BAD BUSINESS (Act II // Eastline Redevelopment Surveillance)',
        createData: (g) =>
          createMission06Data(
            g.world.redevelopmentSitePos,
            g.world.contractorMeetingPos,
            g.world.shellOfficePos
          ),
        stages: [
          {
            id: 'observe_redevelopment',
            label: '1. Observe Redevelopment Overlook',
            warpPos: new THREE.Vector3(45, 0, -65),
            heading: 0
          },
          {
            id: 'follow_contractor',
            label: '2. Follow Contractor through Yard',
            warpPos: new THREE.Vector3(60, 0, -110),
            heading: -Math.PI / 4
          },
          {
            id: 'photograph_meeting',
            label: '3. Photograph Contractor Bribe Payoff',
            warpPos: new THREE.Vector3(71, 0, -116),
            heading: 0
          },
          {
            id: 'follow_vehicle',
            label: '4. Tail Alvarez Vehicle to Shell Office',
            warpPos: new THREE.Vector3(-25, 0, -110),
            heading: Math.PI
          },
          {
            id: 'identify_shell_company',
            label: '5. Inspect Apex Directory Plaque',
            warpPos: new THREE.Vector3(-24, 0, -139),
            heading: 0
          },
          {
            id: 'escape_surveillance',
            label: '6. Escape Surveillance Perimeter',
            warpPos: new THREE.Vector3(-25, 0, -145),
            heading: Math.PI
          }
        ]
      },
      M07: {
        id: 'M07',
        name: 'OLD FRIENDS (Act II // Jonah Reyes Debt & Marrow Syndicate)',
        createData: (g) =>
          createMission07Data(
            g.world.adrianGaragePos,
            new THREE.Vector3(-56, 0, 67),
            g.world.harborDepotPos
          ),
        stages: [
          {
            id: 'drive_to_garage',
            label: '1. Drive to Adrian Voss Auto Repair',
            warpPos: new THREE.Vector3(-60, 0, 85),
            heading: 0
          },
          {
            id: 'talk_to_jonah',
            label: '2. Confront Jonah Outside Workshop',
            warpPos: new THREE.Vector3(-56, 0, 69.2),
            heading: 0
          },
          {
            id: 'resolve_debt_choice',
            label: '3. Debt Resolution Encounter (Choices 1/2/3)',
            warpPos: new THREE.Vector3(-56, 0, 69.2),
            heading: 0
          },
          {
            id: 'eliminate_enforcers',
            label: '4. Branch B: Eliminate Syndicate Enforcers',
            warpPos: new THREE.Vector3(-58, 0, 64),
            heading: 0,
            setup: (g) => {
              g.m07Choice = 'B';
              g.enemyMgr.spawnEnemies([
                new THREE.Vector3(-54, 0, 72),
                new THREE.Vector3(-58, 0, 74),
                new THREE.Vector3(-62, 0, 71)
              ]);
            }
          },
          {
            id: 'retrieve_drake_package',
            label: '5. Branch C: Retrieve Drake Package (Harbor Depot)',
            warpPos: new THREE.Vector3(30, 0, -143),
            heading: 0,
            setup: (g) => {
              g.m07Choice = 'C';
            }
          },
          {
            id: 'return_to_garage',
            label: '6. Branch C: Deliver Package to Adrian Garage',
            warpPos: new THREE.Vector3(-60, 0, 72),
            heading: 0,
            setup: (g) => {
              g.m07Choice = 'C';
            }
          },
          {
            id: 'debrief_jonah',
            label: '7. Debrief Jonah Inside Workshop',
            warpPos: new THREE.Vector3(-58, 0, 52),
            heading: 0,
            setup: (g) => {
              g.world.openGarageShutter();
            }
          }
        ]
      },
      M08: {
        id: 'M08',
        name: 'PAPER TRAIL (Act II // Financial Records & Office Infiltration)',
        createData: (g) =>
          createMission08Data(
            g.world.southsideDinerPos,
            g.world.financeOfficePos,
            g.world.financeArchivePos,
            g.world.financeTerminalPos
          ),
        stages: [
          {
            id: 'meet_mara',
            label: '1. Meet Mara Vale on Diner Patio',
            warpPos: new THREE.Vector3(48, 0, 48),
            heading: 0
          },
          {
            id: 'drive_to_finance_office',
            label: '2. Drive to Vespera Municipal Trust',
            warpPos: new THREE.Vector3(-35, 0, -115),
            heading: Math.PI
          },
          {
            id: 'infiltrate_office',
            label: '3. Infiltrate Side Service Entrance',
            warpPos: new THREE.Vector3(-35, 0, -132),
            heading: Math.PI
          },
          {
            id: 'inspect_documents',
            label: '4. Search Filing Cabinets in Archive',
            warpPos: new THREE.Vector3(-38, 0, -138),
            heading: Math.PI,
            setup: (g) => {
              g.lighting.timeOfDay = 23.5;
            }
          },
          {
            id: 'obtain_records',
            label: '5. Access Executive Terminal & Download Ledger',
            warpPos: new THREE.Vector3(-33, 0, -140),
            heading: Math.PI,
            setup: (g) => {
              g.lighting.timeOfDay = 23.5;
            }
          },
          {
            id: 'escape_perimeter',
            label: '6. Escape Financial District Perimeter (>75m)',
            warpPos: new THREE.Vector3(-35, 0, -135),
            heading: 0,
            setup: (g) => {
              g.lighting.timeOfDay = 23.5;
            }
          }
        ]
      },
      M09: {
        id: 'M09',
        name: 'NIGHT SHIFT (Act III // VSS Security Facility & CCTV Infiltration)',
        createData: (g) =>
          createMission09Data(
            g.world.vssFacilityPos,
            g.world.vssTerminalPos,
            g.world.vssCCTVPos
          ),
        stages: [
          {
            id: 'drive_to_vss',
            label: '1. Drive to VSS Strategic Security Facility',
            warpPos: new THREE.Vector3(-120, 0, -35),
            heading: 0
          },
          {
            id: 'infiltrate_facility',
            label: '2. Infiltrate Side Delivery Dock',
            warpPos: new THREE.Vector3(-124, 0, -88),
            heading: 0
          },
          {
            id: 'access_terminal',
            label: '3. Infiltrate Server Hub & Central Console',
            warpPos: new THREE.Vector3(-125, 0, -93),
            heading: 0,
            setup: (g) => {
              g.lighting.timeOfDay = 2.5;
            }
          },
          {
            id: 'photograph_cctv',
            label: '4. Photograph Surveillance Monitor (Albright & Drake)',
            warpPos: new THREE.Vector3(-122, 0, -96),
            heading: 0,
            setup: (g) => {
              g.lighting.timeOfDay = 2.5;
            }
          },
          {
            id: 'download_security_logs',
            label: '5. Download Facility Wire Logs',
            warpPos: new THREE.Vector3(-125, 0, -93),
            heading: 0,
            setup: (g) => {
              g.lighting.timeOfDay = 2.5;
            }
          },
          {
            id: 'escape_vss_cordon',
            label: '6. Evade Police & VSS Security Cordon (>80m)',
            warpPos: new THREE.Vector3(-120, 0, -75),
            heading: 0,
            setup: (g) => {
              g.lighting.timeOfDay = 2.5;
              g.policeMgr.setWantedLevel(2);
            }
          }
        ]
      },
      M10: {
        id: 'M10',
        name: 'WARD (Act III // Det. Marcus Ward & Adrian\'s Dossier)',
        createData: (g) =>
          createMission10Data(
            g.world.railYardPos,
            g.world.detectiveWardPos
          ),
        stages: [
          {
            id: 'drive_to_railyard',
            label: '1. Drive to Eastline Freight Rail Yard',
            warpPos: new THREE.Vector3(75, 0, 45),
            heading: 0
          },
          {
            id: 'confront_ward',
            label: '2. Speak with Det. Marcus Ward',
            warpPos: new THREE.Vector3(78, 0, 85),
            heading: 0
          },
          {
            id: 'inspect_adrian_file',
            label: '3. Inspect Adrian\'s IA Informant Dossier',
            warpPos: new THREE.Vector3(78, 0, 86),
            heading: 0
          },
          {
            id: 'decide_cooperation',
            label: '4. Strategy Choice: [1] Police Support | [2] Rogue Vigilante',
            warpPos: new THREE.Vector3(78, 0, 86),
            heading: 0
          },
          {
            id: 'debrief_mara',
            label: '5. Debrief with Mara Vale at Southside Diner',
            warpPos: new THREE.Vector3(48, 0, 48),
            heading: 0
          }
        ]
      },
      M11: {
        id: 'M11',
        name: 'BROADCAST (Act III // VBN East Ridge Relay Takeover)',
        createData: (g) => {
          g.m11SquadSpawned = false;
          return createMission11Data(
            g.world.vbnStationPos,
            g.world.vbnUplinkPos,
            g.world.vbnMonitorPos
          );
        },
        stages: [
          {
            id: 'drive_to_vbn',
            label: '1. Drive to VBN Broadcast Relay Station',
            warpPos: new THREE.Vector3(100, 0, -25),
            heading: -Math.PI / 2
          },
          {
            id: 'breach_relay_station',
            label: '2. Breach VBN Relay Entrance',
            warpPos: new THREE.Vector3(115, 0, -25),
            heading: -Math.PI / 2
          },
          {
            id: 'patch_uplink_console',
            label: '3. Patch Mara\'s Drive into Uplink Console',
            warpPos: new THREE.Vector3(124, 0, -22),
            heading: -Math.PI / 2
          },
          {
            id: 'inspect_broadcast_signal',
            label: '4. Verify Live Broadcast Signal Monitor',
            warpPos: new THREE.Vector3(129, 0, -25),
            heading: -Math.PI / 2
          },
          {
            id: 'defend_transmission',
            label: '5. Defend Transmission vs Hit Squad',
            warpPos: new THREE.Vector3(118, 0, -25),
            heading: Math.PI / 2,
            setup: (g) => {
              g.m11SquadSpawned = false;
            }
          },
          {
            id: 'escape_broadcast_zone',
            label: '6. Escape VBN Blackout Perimeter (>85m)',
            warpPos: new THREE.Vector3(102, 0, -25),
            heading: Math.PI / 2
          }
        ]
      },
      M12: {
        id: 'M12',
        name: 'ENDGAME // SHOWDOWN (Act III Finale — Waterfront Compound)',
        createData: (g) => {
          g.m12SquadSpawned = false;
          return createMission12Data(
            g.world.drakeCompoundPos,
            g.world.drakeHelipadPos
          );
        },
        stages: [
          {
            id: 'drive_to_showdown',
            label: '1. Drive to Drake\'s Waterfront Compound',
            warpPos: new THREE.Vector3(-70, 0, -135),
            heading: 0
          },
          {
            id: 'breach_compound_gate',
            label: '2. Breach Drake\'s Compound Gate',
            warpPos: new THREE.Vector3(-70, 0, -155),
            heading: 0
          },
          {
            id: 'neutralize_compound_guards',
            label: '3. Neutralize Syndicate Security Detail',
            warpPos: new THREE.Vector3(-70, 0, -162),
            heading: 0,
            setup: (g) => {
              g.m12SquadSpawned = false;
            }
          },
          {
            id: 'confront_albright_drake',
            label: '4. Confront Albright & Drake at Helipad',
            warpPos: new THREE.Vector3(-70, 0, -172),
            heading: 0
          },
          {
            id: 'final_verdict',
            label: '5. Final Verdict: [1] Arrest | [2] Expose | [3] Shadow',
            warpPos: new THREE.Vector3(-70, 0, -172),
            heading: 0
          },
          {
            id: 'inspect_epilogue_dossier',
            label: '6. Inspect Case Closed Epilogue Dossier',
            warpPos: new THREE.Vector3(-70, 0, -172),
            heading: 0
          }
        ]
      },
      J01: {
        id: 'J01',
        name: 'RUNNING ON EMPTY (Side // Jonah 01 — Chop-Bay Recovery)',
        createData: (g) => {
          g.j01ThievesSpawned = false;
          g.j01CoupeSpawned = false;
          return createSideMissionJ01Data(
            new THREE.Vector3(-56, 0, 67),
            g.world.chopBayPos,
            new THREE.Vector3(-60, 0, 66)
          );
        },
        stages: [
          {
            id: 'j01_talk_jonah',
            label: '1. Talk to Jonah Reyes',
            warpPos: new THREE.Vector3(-56, 0, 71),
            heading: Math.PI
          },
          {
            id: 'j01_locate_chopbay',
            label: '2. Track Stolen Coupe to SW Chop-Bay',
            warpPos: new THREE.Vector3(-95, 0, 85),
            heading: Math.PI / 2
          },
          {
            id: 'j01_clear_thieves',
            label: '3. Neutralize Chop-Shop Crew',
            warpPos: new THREE.Vector3(-114, 0, 85),
            heading: Math.PI / 2,
            setup: (g) => {
              g.j01ThievesSpawned = false;
              g.j01CoupeSpawned = false;
            }
          },
          {
            id: 'j01_recover_coupe',
            label: '4. Hotwire & Secure Jonah\'s Coupe',
            warpPos: new THREE.Vector3(-121, 0, 85),
            heading: Math.PI / 2
          },
          {
            id: 'j01_return_garage',
            label: '5. Return Coupe to Adrian\'s Auto Repair',
            warpPos: new THREE.Vector3(-60, 0, 78),
            heading: Math.PI
          }
        ]
      },
      M13: {
        id: 'M13',
        name: 'THE MEETING (Pier Overlook // Pre-Realignment Asset)',
        createData: (g) =>
          createMission13Data(
            g.world.overlookPos,
            g.world.lenaMeetingPos
          ),
        stages: [
          {
            id: 'm13_drive_overlook',
            label: '1. Drive to Coastal Pier Overlook',
            warpPos: new THREE.Vector3(105, 0, -125),
            heading: 0
          },
          {
            id: 'm13_approach_lena',
            label: '2. Meet Lena Voss on the Boardwalk',
            warpPos: new THREE.Vector3(115, 0, -154),
            heading: 0
          },
          {
            id: 'm13_lena_confession',
            label: '3. Hear Lena\'s Confession',
            warpPos: new THREE.Vector3(115, 0, -155),
            heading: 0
          },
          {
            id: 'm13_inspect_lena_letter',
            label: '4. Read Adrian\'s Final Letter',
            warpPos: new THREE.Vector3(115, 0, -155),
            heading: 0
          },
          {
            id: 'm13_walk_back',
            label: '5. Return to Pier Entrance',
            warpPos: new THREE.Vector3(108, 0, -144),
            heading: Math.PI
          }
        ]
      },
      M14: {
        id: 'M14',
        name: 'REDWATER VAULT (Act IV // Shadow Registry)',
        createData: (g) => {
          g.m14GuardsSpawned = false;
          return createMission14Data(
            g.world.redwaterPos,
            g.world.redwaterTerminalPos
          );
        },
        stages: [
          {
            id: 'm14_drive_redwater',
            label: '1. Drive to Redwater Dockyard',
            warpPos: new THREE.Vector3(0, 0, 118),
            heading: Math.PI
          },
          {
            id: 'm14_breach_vault_door',
            label: '2. Unlock Redwater Vault Gate',
            warpPos: new THREE.Vector3(0, 0, 132),
            heading: Math.PI
          },
          {
            id: 'm14_clear_vault_guards',
            label: '3. Neutralize Vault Guards',
            warpPos: new THREE.Vector3(0, 0, 136),
            heading: Math.PI,
            setup: (g) => {
              g.m14GuardsSpawned = false;
            }
          },
          {
            id: 'm14_access_second_archive',
            label: '4. Decrypt Master Registry Terminal',
            warpPos: new THREE.Vector3(0, 0, 145),
            heading: Math.PI
          },
          {
            id: 'm14_inspect_redwater_ledger',
            label: '5. Inspect Shadow Registry Modal',
            warpPos: new THREE.Vector3(0, 0, 145),
            heading: Math.PI
          },
          {
            id: 'm14_escape_redwater',
            label: '6. Escape Redwater Lockdown (>80m)',
            warpPos: new THREE.Vector3(0, 0, 120),
            heading: 0
          }
        ]
      },
      M15: {
        id: 'M15',
        name: 'NORTH HEIGHTS (Act IV // Directorate HQ)',
        createData: (g) => {
          g.m15GuardsSpawned = false;
          return createMission15Data(
            g.world.northHeightsPos,
            g.world.crossTerminalPos
          );
        },
        stages: [
          {
            id: 'm15_drive_tower',
            label: '1. Drive to North Heights Capital Tower',
            warpPos: new THREE.Vector3(-100, 0, -122),
            heading: 0
          },
          {
            id: 'm15_enter_lobby',
            label: '2. Breach Tower Lobby',
            warpPos: new THREE.Vector3(-100, 0, -137),
            heading: 0
          },
          {
            id: 'm15_clear_directorate',
            label: '3. Neutralize Directorate Operatives',
            warpPos: new THREE.Vector3(-100, 0, -142),
            heading: 0,
            setup: (g) => {
              g.m15GuardsSpawned = false;
            }
          },
          {
            id: 'm15_confront_cross_terminal',
            label: '4. Access D. Cross Executive Terminal',
            warpPos: new THREE.Vector3(-100, 0, -150),
            heading: 0
          },
          {
            id: 'm15_inspect_directorate_file',
            label: '5. Inspect Directorate Burn Order',
            warpPos: new THREE.Vector3(-100, 0, -150),
            heading: 0
          },
          {
            id: 'm15_escape_north_heights',
            label: '6. Escape North Heights Crackdown (>85m)',
            warpPos: new THREE.Vector3(-100, 0, -125),
            heading: Math.PI
          }
        ]
      },
      M16: {
        id: 'M16',
        name: 'SECURITY BREACH (Act III // Lena Alive Footage)',
        createData: (g) => {
          g.m16GuardsSpawned = false;
          return createMission16Data(g.world.substationPos, g.world.commsConsolePos);
        },
        stages: [
          { id: 'm16_drive_substation', label: '1. Infiltrate VSS Relay Substation', warpPos: new THREE.Vector3(105, 0, 55), heading: -Math.PI / 2 },
          { id: 'm16_clear_vcpd_detail', label: '2. Bypass/Clear VSS Patrol', warpPos: new THREE.Vector3(120, 0, 55), heading: -Math.PI / 2, setup: (g) => { g.m16GuardsSpawned = false; } },
          { id: 'm16_sabotage_comms', label: '3. Tap Relay Console', warpPos: new THREE.Vector3(127, 0, 55), heading: -Math.PI / 2 },
          { id: 'm16_inspect_comms_log', label: '4. Inspect Feed (Lena Alive)', warpPos: new THREE.Vector3(127, 0, 55), heading: -Math.PI / 2 },
          { id: 'm16_escape_substation', label: '5. Slip Out (>80m)', warpPos: new THREE.Vector3(105, 0, 55), heading: Math.PI / 2 }
        ]
      },
      M17: {
        id: 'M17',
        name: 'THE MESSAGE (Act III // Coerced SMS Trace)',
        createData: (g) => createMission17Data(g.world.noraPos, g.world.substationPos),
        stages: [
          { id: 'm17_talk_nora', label: '1. Bring SMS to Nora Kess', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 },
          { id: 'm17_drive_relay', label: '2. Trace Signal at Silver Coast', warpPos: new THREE.Vector3(115, 0, 55), heading: -Math.PI / 2 },
          { id: 'm17_inspect_trace', label: '3. Pull Carrier Metadata', warpPos: new THREE.Vector3(127, 0, 55), heading: -Math.PI / 2 },
          { id: 'm17_return_nora', label: '4. Confirm With Nora Kess', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 }
        ]
      },
      M18: {
        id: 'M18',
        name: "FATHER'S FILE (Act III // Precinct 09 Annex)",
        createData: (g) => {
          g.m18GuardsSpawned = false;
          return createMission18Data(g.world.precinctPos, g.world.evidenceVaultPos);
        },
        stages: [
          { id: 'm18_drive_precinct', label: '1. Drive to Precinct 09 Annex', warpPos: new THREE.Vector3(-55, 0, -68), heading: 0 },
          { id: 'm18_breach_annex', label: '2. Breach Rear Annex Gate', warpPos: new THREE.Vector3(-55, 0, -80), heading: 0 },
          { id: 'm18_clear_corrupt_officers', label: '3. Clear Corrupt Guards', warpPos: new THREE.Vector3(-55, 0, -85), heading: 0, setup: (g) => { g.m18GuardsSpawned = false; } },
          { id: 'm18_recover_adrian_file', label: "4. Recover Adrian's Sealed File", warpPos: new THREE.Vector3(-55, 0, -90), heading: 0 },
          { id: 'm18_escape_precinct', label: '5. Escape 4★ Lockdown (>85m)', warpPos: new THREE.Vector3(-55, 0, -70), heading: Math.PI }
        ]
      },
      M19: {
        id: 'M19',
        name: 'BURN NOTICE (Act III Finale // Garage Dragnet)',
        createData: (g) => {
          g.m19GuardsSpawned = false;
          return createMission19Data(g.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67));
        },
        stages: [
          { id: 'm19_drive_garage', label: "1. Rush to Adrian's Garage", warpPos: new THREE.Vector3(-60, 0, 82), heading: Math.PI },
          { id: 'm19_defend_garage', label: "2. Fight Cross's Strike Team", warpPos: new THREE.Vector3(-60, 0, 72), heading: Math.PI, setup: (g) => { g.m19GuardsSpawned = false; } },
          { id: 'm19_check_jonah', label: '3. Warn Jonah Reyes', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI },
          { id: 'm19_inspect_burn_transponder', label: '4. Inspect Burn Alert', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI },
          { id: 'm19_escape_city_sweep', label: '5. Break Dragnet (>90m)', warpPos: new THREE.Vector3(-60, 0, 86), heading: Math.PI }
        ]
      },
      M20: {
        id: 'M20',
        name: 'THE MEETING (Act IV // Reunite With Lena — No Combat)',
        createData: (g) => createMission20Data(g.world.overlookPos, g.world.lenaMeetingPos),
        stages: [
          { id: 'm20_drive_overlook', label: '1. Drive to Pier Overlook', warpPos: new THREE.Vector3(105, 0, -135), heading: 0 },
          { id: 'm20_talk_lena', label: '2. Reunite With Lena Voss', warpPos: new THREE.Vector3(115, 0, -153), heading: 0 },
          { id: 'm20_discuss_ledger', label: '3. Discuss Adrian & Ledger', warpPos: new THREE.Vector3(115, 0, -153), heading: 0 },
          { id: 'm20_leave_overlook', label: '4. Return to Pier Entrance', warpPos: new THREE.Vector3(106, 0, -142), heading: Math.PI }
        ]
      },
      M21: {
        id: 'M21',
        name: 'FAMILY BUSINESS (Act IV)',
        createData: (g) => createMission21Data(g.world.overlookPos, g.world.lenaMeetingPos),
        stages: [
          { id: 'm21_talk_lena', label: '1. Talk With Lena', warpPos: new THREE.Vector3(115, 0, -153), heading: 0 },
          { id: 'm21_inspect_letter', label: "2. Read Adrian's Letter", warpPos: new THREE.Vector3(115, 0, -153), heading: 0 },
          { id: 'm21_drive_garage', label: "3. Head to Adrian's Garage", warpPos: new THREE.Vector3(-60, 0, 72), heading: Math.PI }
        ]
      },
      M22: {
        id: 'M22',
        name: 'THE CLEANUP (Act IV // Protect Dynamic Ally)',
        createData: (g) => {
          g.m22GuardsSpawned = false;
          const pos = g.m22ProtectedAlly === 'Nora' ? g.world.noraPos : g.m22ProtectedAlly === 'Ward' ? g.world.detectiveWardPos : g.m22ProtectedAlly === 'Jonah' ? new THREE.Vector3(-56, 0, 67) : g.world.southsideDinerPos;
          return createMission22Data(pos, g.m22ProtectedAlly);
        },
        stages: [
          {
            id: 'm22_reach_ally',
            label: '1. Reach Targeted Ally',
            warpPos: new THREE.Vector3(50, 0, 42),
            heading: 0,
            setup: (g) => {
              const p = g.m22ProtectedAlly === 'Nora' ? g.world.noraPos : g.m22ProtectedAlly === 'Ward' ? g.world.detectiveWardPos : g.m22ProtectedAlly === 'Jonah' ? new THREE.Vector3(-56, 0, 67) : g.world.southsideDinerPos;
              g.player.teleport(new THREE.Vector3(p.x, 0, p.z + 10), 0);
            }
          },
          {
            id: 'm22_eliminate_cleaners',
            label: '2. Eliminate Cleanup Crew',
            warpPos: new THREE.Vector3(50, 0, 38),
            heading: 0,
            setup: (g) => {
              g.m22GuardsSpawned = false;
              const p = g.m22ProtectedAlly === 'Nora' ? g.world.noraPos : g.m22ProtectedAlly === 'Ward' ? g.world.detectiveWardPos : g.m22ProtectedAlly === 'Jonah' ? new THREE.Vector3(-56, 0, 67) : g.world.southsideDinerPos;
              g.player.teleport(new THREE.Vector3(p.x, 0, p.z + 6), 0);
            }
          },
          {
            id: 'm22_check_ally',
            label: '3. Confirm Ally Safe',
            warpPos: new THREE.Vector3(50, 0, 36),
            heading: 0,
            setup: (g) => {
              const p = g.m22ProtectedAlly === 'Nora' ? g.world.noraPos : g.m22ProtectedAlly === 'Ward' ? g.world.detectiveWardPos : g.m22ProtectedAlly === 'Jonah' ? new THREE.Vector3(-56, 0, 67) : g.world.southsideDinerPos;
              g.player.teleport(new THREE.Vector3(p.x, 0, p.z + 3), 0);
            }
          }
        ]
      },
      M23: {
        id: 'M23',
        name: 'BROKEN ALLIANCES (Act IV // Drake Deal)',
        createData: (g) => createMission23Data(g.world.drakeCompoundPos, g.world.drakeHelipadPos),
        stages: [
          { id: 'm23_drive_compound', label: '1. Meet Drake at Compound', warpPos: new THREE.Vector3(-70, 0, -152), heading: 0 },
          { id: 'm23_hear_offer', label: "2. Hear Drake's Offer", warpPos: new THREE.Vector3(-70, 0, -172), heading: 0 },
          { id: 'm23_drake_choice', label: '3. [1]Help [2]Refuse [3]Betray', warpPos: new THREE.Vector3(-70, 0, -172), heading: 0 },
          { id: 'm23_leave_compound', label: '4. Leave Compound (>75m)', warpPos: new THREE.Vector3(-70, 0, -135), heading: Math.PI }
        ]
      },
      M24: {
        id: 'M24',
        name: 'THE FALL (Act IV // Betrayal)',
        createData: (g) => {
          g.m24GuardsSpawned = false;
          return createMission24Data(g.world.redwaterPos, g.world.redwaterTerminalPos);
        },
        stages: [
          { id: 'm24_drive_redwater', label: '1. Launch Redwater Operation', warpPos: new THREE.Vector3(0, 0, 125), heading: Math.PI },
          { id: 'm24_trigger_ambush', label: '2. Access Vault Relay', warpPos: new THREE.Vector3(0, 0, 145), heading: Math.PI },
          { id: 'm24_survive_betrayal', label: '3. Survive 4-Guard Crossfire', warpPos: new THREE.Vector3(0, 0, 142), heading: 0, setup: (g) => { g.m24GuardsSpawned = false; } },
          { id: 'm24_inspect_leak_log', label: "4. Inspect Relay Log & Lena's Tracker", warpPos: new THREE.Vector3(0, 0, 145), heading: Math.PI },
          { id: 'm24_escape_fall', label: '5. Escape After Lena Vanishes (>85m)', warpPos: new THREE.Vector3(0, 0, 118), heading: 0 }
        ]
      },
      M25: {
        id: 'M25',
        name: 'ASHES (Act IV Finale // Do Not Become Me)',
        createData: (g) => createMission25Data(g.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67)),
        stages: [
          { id: 'm25_return_garage', label: "1. Return to Adrian's Garage", warpPos: new THREE.Vector3(-60, 0, 74), heading: Math.PI },
          { id: 'm25_search_workbench', label: '2. Search Workbench', warpPos: new THREE.Vector3(-56, 0, 69), heading: Math.PI },
          { id: 'm25_listen_recording', label: "3. Play Adrian's Recording", warpPos: new THREE.Vector3(-56, 0, 69), heading: Math.PI },
          { id: 'm25_leave_garage', label: '4. Step Onto Southside Avenue', warpPos: new THREE.Vector3(-60, 0, 78), heading: Math.PI }
        ]
      },
      M26: {
        id: 'M26',
        name: 'THE ARCHIVE (Act V // Heist Prep)',
        createData: (g) => {
          g.stageM26Team(true);
          return createMission26Data(g.world.noraLoftPos, g.world.noraPos);
        },
        stages: [
          { id: 'm26_drive_loft', label: '1. Rendezvous at Signal Loft', warpPos: new THREE.Vector3(-114, 0, 15), heading: Math.PI / 2 },
          { id: 'm26_talk_team', label: '2. Brief the Team', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 },
          { id: 'm26_inspect_blueprint', label: '3. Inspect Heist Blueprint', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 },
          { id: 'm26_choose_prep', label: '4. [1]Hack [2]Ward [3]Assault', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 }
        ]
      },
      M27: {
        id: 'M27',
        name: 'CITY OF SECRETS (Act V // Final Evidence)',
        createData: (g) => {
          g.m27GuardsSpawned = false;
          return createMission27Data(g.world.northHeightsPos, g.world.crossTerminalPos);
        },
        stages: [
          { id: 'm27_drive_tower', label: '1. Infiltrate North Heights', warpPos: new THREE.Vector3(-100, 0, -132), heading: 0 },
          { id: 'm27_execute_entry', label: '2. Execute Entry Plan', warpPos: new THREE.Vector3(-100, 0, -137), heading: 0, setup: (g) => { g.m27GuardsSpawned = false; } },
          { id: 'm27_clear_security', label: '3. Clear Archive Security', warpPos: new THREE.Vector3(-100, 0, -142), heading: 0, setup: (g) => { g.m27GuardsSpawned = false; } },
          { id: 'm27_pull_final_evidence', label: '4. Extract Final Evidence', warpPos: new THREE.Vector3(-100, 0, -150), heading: 0 },
          { id: 'm27_escape_tower', label: '5. Escape Tower (>80m)', warpPos: new THREE.Vector3(-100, 0, -118), heading: Math.PI }
        ]
      },
      M28: {
        id: 'M28',
        name: 'CROSSING THE LINE (Act V // Damien Cross)',
        createData: (g) => {
          g.m28GuardsSpawned = false;
          g.setCrossVisible(true);
          return createMission28Data(g.world.hangarPos, g.world.crossDeskPos);
        },
        stages: [
          { id: 'm28_drive_hangar', label: '1. Drive to Silver Coast Hangar', warpPos: new THREE.Vector3(96, 0, 140), heading: -Math.PI / 2 },
          { id: 'm28_breach_hangar', label: '2. Breach Hangar Entrance', warpPos: new THREE.Vector3(102, 0, 140), heading: -Math.PI / 2 },
          { id: 'm28_clear_elite_guard', label: '3. Neutralize Elite Guard', warpPos: new THREE.Vector3(108, 0, 140), heading: -Math.PI / 2, setup: (g) => { g.m28GuardsSpawned = false; } },
          { id: 'm28_confront_cross', label: '4. Confront Damien Cross', warpPos: new THREE.Vector3(114, 0, 140), heading: -Math.PI / 2 },
          { id: 'm28_cross_choice', label: '5. [1]Kill [2]Expose [3]Leverage', warpPos: new THREE.Vector3(114, 0, 140), heading: -Math.PI / 2 },
          { id: 'm28_take_keycard', label: '6. Claim Master Keycard', warpPos: new THREE.Vector3(114, 0, 140), heading: -Math.PI / 2 }
        ]
      },
      M29: {
        id: 'M29',
        name: 'THE LEDGER (Act V // 5-Way Choice)',
        createData: (g) => {
          g.stageFinalePlazaTeam(true);
          return createMission29Data(g.world.cityHallPos, g.world.cityHallPodiumPos);
        },
        stages: [
          { id: 'm29_drive_archive', label: '1. Bring Archive to City Hall', warpPos: new THREE.Vector3(0, 0, -72), heading: 0 },
          { id: 'm29_open_ledger_choice', label: '2. Unlock Black Ledger', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 },
          { id: 'm29_decide_ledger', label: '3. [1]All [2]Sel [3]IA [4]Sell [5]Burn', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 }
        ]
      },
      M30: {
        id: 'M30',
        name: 'LAST LIGHT (Act V GRAND FINALE // M01–M30)',
        createData: (g) => {
          g.stageFinalePlazaTeam(true);
          return createMission30Data(g.world.cityHallPos, g.world.cityHallPodiumPos);
        },
        stages: [
          { id: 'm30_confront_harlan', label: '1. Face Chief Harlan', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 },
          { id: 'm30_inspect_epilogue', label: '2. Read Chronicle Epilogue', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 },
          {
            id: 'm30_final_walk',
            label: '3. Walk Into the Dawn',
            warpPos: new THREE.Vector3(0, 0, -80),
            heading: Math.PI,
            setup: (g) => {
              g.lighting.timeOfDay = 6.75;
              g.lighting.update(0, g.player.position);
              g.world.updateStreetlights(g.lighting.timeOfDay);
            }
          }
        ]
      },
      J02: {
        id: 'J02',
        name: 'THE DEBT (Side // Jonah 02)',
        createData: (g) => {
          g.j02CollectorsSpawned = false;
          return createSideMissionJ02Data(new THREE.Vector3(-56, 0, 67), new THREE.Vector3(50, 0, 62));
        },
        stages: [
          { id: 'j02_talk_jonah', label: '1. Talk to Jonah', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI },
          { id: 'j02_meet_collector', label: '2. Drive Behind Southside Diner', warpPos: new THREE.Vector3(50, 0, 50), heading: Math.PI },
          { id: 'j02_clear_collectors', label: '3. Clear Hired Muscle', warpPos: new THREE.Vector3(50, 0, 58), heading: Math.PI, setup: (g) => { g.j02CollectorsSpawned = false; } },
          { id: 'j02_return_jonah', label: '4. Report Back to Jonah', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI }
        ]
      },
      MA01: {
        id: 'MA01',
        name: 'PROTECT THE SOURCE (Side // Mara 01)',
        createData: (g) => {
          g.ma01SweepersSpawned = false;
          return createSideMissionMA01Data(g.world.southsideDinerPos, g.world.railYardPos);
        },
        stages: [
          { id: 'ma01_talk_mara', label: '1. Meet Mara at Diner', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 },
          { id: 'ma01_reach_railyard', label: '2. Rush to Rail Yard', warpPos: new THREE.Vector3(75, 0, 70), heading: Math.PI },
          { id: 'ma01_clear_sweepers', label: '3. Clear Syndicate Sweepers', warpPos: new THREE.Vector3(75, 0, 78), heading: Math.PI, setup: (g) => { g.ma01SweepersSpawned = false; } },
          { id: 'ma01_return_mara', label: '4. Confirm With Mara', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 }
        ]
      },
      MA02: {
        id: 'MA02',
        name: 'OFF THE RECORD (Side // Mara 02)',
        createData: (g) => {
          g.ma02ProofsSecured = false;
          g.ma02FixersSpawned = false;
          return createSideMissionMA02Data(g.world.southsideDinerPos, g.world.meridianDeskPos, g.world.vbnStationPos);
        },
        stages: [
          { id: 'ma02_talk_mara', label: '1. Meet Mara at Diner', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 },
          { id: 'ma02_goto_meridian', label: '2. Head to Meridian Tower', warpPos: new THREE.Vector3(0, 0, -145), heading: 0 },
          { id: 'ma02_recover_proofs', label: '3. Pull Killed Galley Proofs', warpPos: new THREE.Vector3(0, 0, -162), heading: 0 },
          { id: 'ma02_goto_vbn', label: '4. Drive to VBN Relay', warpPos: new THREE.Vector3(120, 0, -25), heading: -Math.PI / 2 },
          { id: 'ma02_clear_fixers', label: '5. Clear Apex Fixers', warpPos: new THREE.Vector3(126, 0, -15), heading: 0, setup: (g) => { g.ma02FixersSpawned = false; } },
          { id: 'ma02_return_mara', label: '6. Deliver Proofs to Mara', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 }
        ]
      },
      MA03: {
        id: 'MA03',
        name: 'DEAD AIR (Side // Mara 03)',
        createData: (g) => {
          g.ma03CrewSpawned = false;
          return createSideMissionMA03Data(g.world.southsideDinerPos, g.world.substationPos);
        },
        stages: [
          { id: 'ma03_talk_mara', label: '1. Meet Mara at Diner', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 },
          { id: 'ma03_goto_substation', label: '2. Drive to Silver Coast Relay', warpPos: new THREE.Vector3(124, 0, 55), heading: -Math.PI / 2 },
          { id: 'ma03_clear_crew', label: '3. Clear Spoof-Rig Crew', warpPos: new THREE.Vector3(128, 0, 62), heading: 0, setup: (g) => { g.ma03CrewSpawned = false; } },
          { id: 'ma03_inspect_calllist', label: '4. Inspect Burner Threat Log', warpPos: new THREE.Vector3(130, 0, 55), heading: 0 },
          { id: 'ma03_return_mara', label: '5. Return Log to Mara', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 },
          { id: 'ma03_ethics_choice', label: '6. [1]Shield [2]Full Name', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 }
        ]
      },
      MA04: {
        id: 'MA04',
        name: 'MORNING EDITION (Side // Mara 04 FINALE)',
        createData: (g) => {
          g.ma04SecuritySpawned = false;
          return createSideMissionMA04Data(g.world.southsideDinerPos, g.world.cityHallPos, g.world.cityHallPodiumPos);
        },
        stages: [
          { id: 'ma04_talk_mara', label: '1. Meet Mara at Diner', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 },
          { id: 'ma04_goto_plaza', label: '2. Escort to City Hall Plaza', warpPos: new THREE.Vector3(0, 0, -76), heading: 0 },
          { id: 'ma04_clear_security', label: '3. Clear Thorne Security', warpPos: new THREE.Vector3(0, 0, -78), heading: 0, setup: (g) => { g.ma04SecuritySpawned = false; } },
          { id: 'ma04_publish_edition', label: '4. Publish Morning Edition', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 },
          { id: 'ma04_return_mara', label: '5. Debrief Mara Vale', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 }
        ]
      },
      W01: {
        id: 'W01',
        name: 'DEAD DROP (Side // Ward 01)',
        createData: (g) => createSideMissionW01Data(g.world.detectiveWardPos, g.world.pier19Pos),
        stages: [
          { id: 'w01_talk_ward', label: '1. Meet Det. Ward', warpPos: new THREE.Vector3(78, 0, 84), heading: Math.PI },
          { id: 'w01_drive_pier', label: '2. Drive to Pier 19', warpPos: new THREE.Vector3(65, 0, -162), heading: 0 },
          { id: 'w01_collect_drop', label: '3. Recover IA Briefcase', warpPos: new THREE.Vector3(65, 0, -177), heading: 0 },
          { id: 'w01_escape_harbor', label: '4. Escape Old Harbor (>80m)', warpPos: new THREE.Vector3(65, 0, -140), heading: Math.PI }
        ]
      },
      W02: {
        id: 'W02',
        name: 'INTERNAL AFFAIRS (Side // Ward 02)',
        createData: (g) => {
          g.w02CopsSpawned = false;
          g.w02LedgerPulled = false;
          return createSideMissionW02Data(g.world.detectiveWardPos, g.world.precinctPos);
        },
        stages: [
          { id: 'w02_talk_ward', label: '1. Meet Det. Ward', warpPos: new THREE.Vector3(78, 0, 84), heading: Math.PI },
          { id: 'w02_goto_precinct', label: '2. Drive to Precinct 09 Annex', warpPos: new THREE.Vector3(-55, 0, -74), heading: 0 },
          { id: 'w02_clear_dirty_cops', label: '3. Clear Corrupt Detail', warpPos: new THREE.Vector3(-55, 0, -76), heading: 0, setup: (g) => { g.w02CopsSpawned = false; } },
          { id: 'w02_pull_ledger', label: '4. Pull Evidence Chain Ledger', warpPos: new THREE.Vector3(-55, 0, -86), heading: 0 },
          { id: 'w02_return_ward', label: '5. Deliver Ledger to Ward', warpPos: new THREE.Vector3(78, 0, 84), heading: Math.PI }
        ]
      },
      W03: {
        id: 'W03',
        name: 'THIN BLUE LINE (Side // Ward 03)',
        createData: (g) => {
          g.w03EnforcersSpawned = false;
          g.w03AffidavitSecured = false;
          return createSideMissionW03Data(g.world.detectiveWardPos, g.world.chopBayPos);
        },
        stages: [
          { id: 'w03_talk_ward', label: '1. Meet Det. Ward', warpPos: new THREE.Vector3(78, 0, 84), heading: Math.PI },
          { id: 'w03_goto_chopbay', label: '2. Drive to Chop-Bay', warpPos: new THREE.Vector3(-125, 0, 70), heading: Math.PI },
          { id: 'w03_clear_enforcers', label: '3. Clear Hit Crew', warpPos: new THREE.Vector3(-125, 0, 72), heading: Math.PI, setup: (g) => { g.w03EnforcersSpawned = false; } },
          { id: 'w03_inspect_affidavit', label: '4. Secure Sworn Affidavit', warpPos: new THREE.Vector3(-125, 0, 81), heading: Math.PI },
          { id: 'w03_escape_sweep', label: '5. Evade Sweep (>80m)', warpPos: new THREE.Vector3(-30, 0, 85), heading: Math.PI / 2 },
          { id: 'w03_return_ward', label: '6. Deliver Affidavit to Ward', warpPos: new THREE.Vector3(78, 0, 84), heading: Math.PI }
        ]
      },
      W04: {
        id: 'W04',
        name: 'BADGE AND OATH (Side // Ward 04 FINALE)',
        createData: (g) => {
          g.w04CrewSpawned = false;
          return createSideMissionW04Data(g.world.detectiveWardPos, g.world.cityHallPos, g.world.cityHallPodiumPos);
        },
        stages: [
          { id: 'w04_talk_ward', label: '1. Meet Det. Ward', warpPos: new THREE.Vector3(78, 0, 84), heading: Math.PI },
          { id: 'w04_goto_plaza', label: '2. Escort to City Hall Plaza', warpPos: new THREE.Vector3(0, 0, -76), heading: 0 },
          { id: 'w04_clear_hitcrew', label: '3. Clear Dirty-Cop Crew', warpPos: new THREE.Vector3(0, 0, -76), heading: 0, setup: (g) => { g.w04CrewSpawned = false; } },
          { id: 'w04_open_subpoena', label: '4. Open IA Subpoena Docket', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 },
          { id: 'w04_justice_choice', label: '5. [1]Federal [2]Shield Rookies', warpPos: new THREE.Vector3(0, 0, -89), heading: 0 }
        ]
      },
      C01: {
        id: 'C01',
        name: 'SLUMLORD (City Story 01)',
        createData: (g) => {
          g.c01MuscleSpawned = false;
          return createCityStoryC01Data(new THREE.Vector3(26, 0, -28), new THREE.Vector3(44, 0, -52));
        },
        stages: [
          { id: 'c01_talk_gable', label: '1. Talk to Mrs. Gable', warpPos: new THREE.Vector3(26, 0, -24), heading: 0 },
          { id: 'c01_goto_courtyard', label: '2. Eastline Redevelopment', warpPos: new THREE.Vector3(44, 0, -42), heading: 0 },
          { id: 'c01_clear_muscle', label: '3. Clear Landlord Muscle', warpPos: new THREE.Vector3(44, 0, -44), heading: 0, setup: (g) => { g.c01MuscleSpawned = false; } },
          { id: 'c01_inspect_notice', label: '4. Inspect Forged Notice', warpPos: new THREE.Vector3(44, 0, -50), heading: 0 },
          { id: 'c01_return_gable', label: '5. Return to Mrs. Gable', warpPos: new THREE.Vector3(26, 0, -24), heading: 0 }
        ]
      },
      C02: {
        id: 'C02',
        name: 'NIGHT RUN (City Story 02)',
        createData: (g) =>
          createCityStoryC02Data(
            new THREE.Vector3(-56, 0, 67),
            g.world.pier19Pos,
            new THREE.Vector3(30, 0, -25),
            g.world.southsideDinerPos
          ),
        stages: [
          { id: 'c02_talk_jonah', label: '1. Talk to Jonah Reyes', warpPos: new THREE.Vector3(-56, 0, 71), heading: 0 },
          { id: 'c02_cp1_harbor', label: '2. CP1: Pier 19 Straight', warpPos: new THREE.Vector3(65, 0, -162), heading: 0 },
          { id: 'c02_cp2_eastline', label: '3. CP2: Eastline Sweep', warpPos: new THREE.Vector3(30, 0, -35), heading: Math.PI },
          { id: 'c02_cp3_diner', label: '4. CP3: Southside Hairpin', warpPos: new THREE.Vector3(50, 0, 26), heading: Math.PI },
          { id: 'c02_finish_garage', label: '5. Finish at Garage', warpPos: new THREE.Vector3(-56, 0, 74), heading: 0 }
        ]
      },
      C03: {
        id: 'C03',
        name: 'NIGHT PERMIT (City Story 03)',
        createData: (g) => {
          g.c03GuardsSpawned = false;
          return createCityStoryC03Data(g.world.southsideDinerPos, g.world.redevelopmentSitePos);
        },
        stages: [
          { id: 'c03_talk_mara', label: '1. Talk to Mara Vale', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 },
          { id: 'c03_goto_site', label: '2. Eastline Redevelopment', warpPos: new THREE.Vector3(45, 0, -88), heading: 0 },
          { id: 'c03_clear_guards', label: '3. Clear Site Guards', warpPos: new THREE.Vector3(45, 0, -90), heading: 0, setup: (g) => { g.c03GuardsSpawned = false; } },
          { id: 'c03_inspect_permit', label: '4. Inspect Forged Permit', warpPos: new THREE.Vector3(45, 0, -98), heading: 0 },
          { id: 'c03_return_mara', label: '5. Deliver Permit to Mara', warpPos: new THREE.Vector3(50, 0, 38), heading: 0 }
        ]
      },
      C04: {
        id: 'C04',
        name: 'CLOSING TIME (City Story 04)',
        createData: (g) => {
          g.c04HijackersSpawned = false;
          return createCityStoryC04Data(new THREE.Vector3(-56, 0, 67), g.world.harborDepotPos);
        },
        stages: [
          { id: 'c04_talk_jonah', label: '1. Talk to Jonah Reyes', warpPos: new THREE.Vector3(-56, 0, 71), heading: 0 },
          { id: 'c04_goto_depot', label: '2. Harbor Depot Lot', warpPos: new THREE.Vector3(30, 0, -132), heading: 0 },
          { id: 'c04_clear_hijackers', label: '3. Clear Hijackers', warpPos: new THREE.Vector3(30, 0, -135), heading: 0, setup: (g) => { g.c04HijackersSpawned = false; } },
          { id: 'c04_recover_crates', label: '4. Secure Parts Manifest', warpPos: new THREE.Vector3(30, 0, -142), heading: 0 },
          { id: 'c04_return_jonah', label: '5. Return Manifest to Jonah', warpPos: new THREE.Vector3(-56, 0, 71), heading: 0 }
        ]
      },
      J03: {
        id: 'J03',
        name: 'BAD CUSTOMERS (Side // Jonah 03)',
        createData: (g) => {
          g.j03ExtortionistsSpawned = false;
          return createSideMissionJ03Data(g.world.adrianGaragePos, new THREE.Vector3(-56, 0, 67));
        },
        stages: [
          { id: 'j03_talk_jonah', label: '1. Check on Jonah Reyes', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI },
          { id: 'j03_clear_extortionists', label: '2. Drive Off Extortionists', warpPos: new THREE.Vector3(-56, 0, 72), heading: Math.PI, setup: (g) => { g.j03ExtortionistsSpawned = false; } },
          { id: 'j03_inspect_invoice', label: '3. Inspect Extortion Invoice', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI },
          { id: 'j03_debrief_jonah', label: '4. Debrief Jonah Reyes', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI }
        ]
      },
      J04: {
        id: 'J04',
        name: 'FAMILY (Side // Jonah 04 Finale)',
        createData: (g) => createSideMissionJ04Data(g.world.overlookPos, new THREE.Vector3(-56, 0, 67)),
        stages: [
          { id: 'j04_talk_jonah', label: '1. Meet Jonah Outside Garage', warpPos: new THREE.Vector3(-56, 0, 70), heading: Math.PI },
          { id: 'j04_drive_overlook', label: '2. Drive to Coastal Pier Overlook', warpPos: new THREE.Vector3(105, 0, -135), heading: 0 },
          { id: 'j04_decide_jonah', label: '3. Choose: [1] Stay | [2] Leave Vespera', warpPos: new THREE.Vector3(115, 0, -153), heading: 0 },
          { id: 'j04_return_garage', label: '4. Close Jonah\'s Chapter', warpPos: new THREE.Vector3(106, 0, -142), heading: Math.PI }
        ]
      },
      N01: {
        id: 'N01',
        name: 'GHOST HARDWARE (Side // Nora Kess 01)',
        createData: (g) => {
          g.n01SweepersSpawned = false;
          return createSideMissionN01Data(g.world.noraLoftPos, g.world.noraPos, g.world.vssDropPos);
        },
        stages: [
          { id: 'n01_talk_nora', label: '1. Meet Nora at Kess Signal Loft', warpPos: new THREE.Vector3(-119, 0, 15), heading: Math.PI / 2 },
          { id: 'n01_drive_vss_drop', label: '2. Drive to VSS Dead-Drop', warpPos: new THREE.Vector3(-120, 0, -48), heading: 0 },
          { id: 'n01_recover_transceiver', label: '3. Pull Encrypted Transceiver', warpPos: new THREE.Vector3(-120, 0, -60), heading: 0 },
          { id: 'n01_clear_sweepers', label: '4. Clear VSS Sweepers', warpPos: new THREE.Vector3(-120, 0, -60), heading: Math.PI, setup: (g) => { g.n01SweepersSpawned = false; } },
          { id: 'n01_inspect_manifest', label: '5. Inspect VSS Node Manifest', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 },
          { id: 'n01_return_nora', label: '6. Return Transceiver to Nora', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 }
        ]
      },
      N02: {
        id: 'N02',
        name: 'DEAD CREDENTIALS (Side // Nora Kess 02)',
        createData: (g) => {
          g.n02AuditPulled = false;
          return createSideMissionN02Data(g.world.noraPos, g.world.vssFacilityPos, g.world.vssTerminalPos);
        },
        stages: [
          { id: 'n02_talk_nora', label: '1. Meet Nora at Kess Signal Loft', warpPos: new THREE.Vector3(-119, 0, 15), heading: Math.PI / 2 },
          { id: 'n02_goto_vss', label: '2. Drive to VSS Facility', warpPos: new THREE.Vector3(-120, 0, -60), heading: 0 },
          { id: 'n02_pull_audit', label: '3. Pull Cloned Badge Audit', warpPos: new THREE.Vector3(-125, 0, -91), heading: 0 },
          { id: 'n02_escape_cordon', label: '4. Escape West Industrial (>85m)', warpPos: new THREE.Vector3(-120, 0, -40), heading: Math.PI },
          { id: 'n02_return_nora', label: '5. Deliver Audit to Nora', warpPos: new THREE.Vector3(-119, 0, 15), heading: Math.PI / 2 }
        ]
      },
      N03: {
        id: 'N03',
        name: 'BLACK BOX (Side // Nora Kess 03)',
        createData: (g) => {
          g.n03OpsSpawned = false;
          g.n03BoxRecovered = false;
          return createSideMissionN03Data(g.world.noraPos, g.world.redwaterPos);
        },
        stages: [
          { id: 'n03_talk_nora', label: '1. Meet Nora at Kess Signal Loft', warpPos: new THREE.Vector3(-119, 0, 15), heading: Math.PI / 2 },
          { id: 'n03_goto_redwater', label: '2. Drive to Redwater Vault', warpPos: new THREE.Vector3(0, 0, 126), heading: Math.PI },
          { id: 'n03_clear_ops', label: '3. Clear VSS Containment Ops', warpPos: new THREE.Vector3(0, 0, 130), heading: Math.PI, setup: (g) => { g.n03OpsSpawned = false; } },
          { id: 'n03_recover_box', label: '4. Extract Dragnet Black Box', warpPos: new THREE.Vector3(0, 0, 141), heading: Math.PI },
          { id: 'n03_return_nora', label: '5. Deliver Black Box to Nora', warpPos: new THREE.Vector3(-119, 0, 15), heading: Math.PI / 2 }
        ]
      },
      N04: {
        id: 'N04',
        name: 'ZERO TRACE (Side // Nora Kess 04 FINALE)',
        createData: (g) => {
          g.setNoraVisible(true);
          g.n04WipeTeamSpawned = false;
          return createSideMissionN04Data(g.world.noraLoftPos, g.world.noraPos);
        },
        stages: [
          { id: 'n04_talk_nora', label: '1. Meet Nora at Kess Signal Loft', warpPos: new THREE.Vector3(-119, 0, 15), heading: Math.PI / 2 },
          { id: 'n04_defend_loft', label: '2. Defend Loft vs Wipe Team', warpPos: new THREE.Vector3(-119, 0, 15), heading: -Math.PI / 2, setup: (g) => { g.n04WipeTeamSpawned = false; } },
          { id: 'n04_open_purge', label: '3. Boot Purge Console', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 },
          { id: 'n04_purge_choice', label: '4. [1]Ghost Nora [2]Mirror IA', warpPos: new THREE.Vector3(-121, 0, 14), heading: Math.PI / 2 }
        ]
      }
    };
  }

  private initTeleportData(): void {
    this.teleportLocations = [
      {
        name: "Lena's Apartment (Outside)",
        category: 'Eastline',
        pos: new THREE.Vector3(30, 0, -22),
        heading: 0
      },
      {
        name: "Lena's Apartment (Inside Unit 102)",
        category: 'Interior',
        pos: new THREE.Vector3(300, 0, -298.5),
        heading: Math.PI,
        setup: (g) => {
          g.isInApartmentInterior = true;
          g.camera.isInteriorMode = true;
        }
      },
      {
        name: "Adrian's Auto Repair (Forecourt)",
        category: 'Southside',
        pos: new THREE.Vector3(-56, 0, 69),
        heading: 0
      },
      {
        name: "Adrian's Auto Repair (Workshop)",
        category: 'Southside',
        pos: new THREE.Vector3(-64, 0, 40.2),
        heading: 0,
        setup: (g) => {
          g.world.openGarageShutter();
        }
      },
      {
        name: 'Southside Diner (Patio)',
        category: 'Southside',
        pos: new THREE.Vector3(48, 0, 35),
        heading: Math.PI
      },
      {
        name: 'Old Harbor Pier 19 (Entrance)',
        category: 'Harbor',
        pos: new THREE.Vector3(65, 0, -160),
        heading: 0
      },
      {
        name: 'Pier 19 Container Stack (Vantage)',
        category: 'Harbor',
        pos: new THREE.Vector3(50, 0, -165),
        heading: -Math.PI / 4
      },
      {
        name: 'Warehouse 19 (Security Entrance)',
        category: 'Harbor',
        pos: new THREE.Vector3(85, 0, -153),
        heading: 0
      },
      {
        name: 'Warehouse 19 (Terminal Desk)',
        category: 'Harbor',
        pos: new THREE.Vector3(92, 0, -176),
        heading: 0,
        setup: (g) => {
          g.world.openWarehouseShutter();
        }
      },
      {
        name: 'Meridian Properties Tower',
        category: 'Central',
        pos: new THREE.Vector3(0, 0, -140),
        heading: 0
      },
      {
        name: 'Central Metro Clinic (Respawn Point)',
        category: 'Central',
        pos: new THREE.Vector3(30, 0, -22),
        heading: 0
      },
      {
        name: 'Downtown Main Intersection',
        category: 'Central',
        pos: new THREE.Vector3(0, 0, 0),
        heading: 0
      },
      {
        name: 'Eastline Redevelopment Zone',
        category: 'Eastline',
        pos: new THREE.Vector3(45, 0, -96),
        heading: 0
      },
      {
        name: 'Apex Land Holdings (Shell Office)',
        category: 'Central',
        pos: new THREE.Vector3(-25, 0, -136),
        heading: Math.PI
      },
      {
        name: 'Vespera Municipal Trust (M08 Infiltration)',
        category: 'Central',
        pos: new THREE.Vector3(-35, 0, -130),
        heading: 0
      },
      {
        name: 'VSS Strategic Security (M09 Infiltration)',
        category: 'Industrial',
        pos: new THREE.Vector3(-120, 0, -65),
        heading: 0
      },
      {
        name: 'Eastline Freight Rail Yard (M10 Ward Meeting)',
        category: 'Eastline',
        pos: new THREE.Vector3(75, 0, 72),
        heading: 0
      },
      {
        name: 'VBN Broadcast Relay Station (M11 East Ridge)',
        category: 'East Ridge',
        pos: new THREE.Vector3(112, 0, -25),
        heading: -Math.PI / 2
      },
      {
        name: "Drake's Waterfront Compound (M12 Finale)",
        category: 'Old Harbor',
        pos: new THREE.Vector3(-70, 0, -152),
        heading: 0
      },
      {
        name: 'South-West Industrial Chop-Bay (Side J01)',
        category: 'Industrial',
        pos: new THREE.Vector3(-114, 0, 85),
        heading: Math.PI / 2
      },
      {
        name: 'Coastal Pier Overlook (Act IV M13 Lena)',
        category: 'Old Harbor',
        pos: new THREE.Vector3(115, 0, -150),
        heading: 0
      },
      {
        name: 'Redwater Dockyard Vault (Act IV M14)',
        category: 'Redwater',
        pos: new THREE.Vector3(0, 0, 130),
        heading: Math.PI
      },
      {
        name: 'North Heights Capital Tower (Act IV M15)',
        category: 'North Heights',
        pos: new THREE.Vector3(-100, 0, -134),
        heading: 0
      },
      { name: 'Silver Coast Substation (M16/M17)', category: 'Silver Coast', pos: new THREE.Vector3(118, 0, 55), heading: -Math.PI / 2 },
      { name: 'VCPD Precinct 09 Annex (M18)', category: 'Central', pos: new THREE.Vector3(-55, 0, -76), heading: 0 },
      { name: 'Silver Coast Docks Hangar (M28)', category: 'Silver Coast', pos: new THREE.Vector3(98, 0, 140), heading: -Math.PI / 2 },
      { name: 'Vespera City Hall Plaza (M29/M30 Finale)', category: 'Central', pos: new THREE.Vector3(0, 0, -78), heading: 0 },
      { name: 'Kess Signal Loft (Nora N01)', category: 'Industrial', pos: new THREE.Vector3(-114, 0, 15), heading: Math.PI / 2 }
    ];
  }

  private bindDOM(): void {
    this.menuEl = document.getElementById('debug-menu')!;
    if (!this.menuEl) return;

    this.missionSelectEl = document.getElementById('debug-mission-select') as HTMLSelectElement;
    this.objectiveSelectEl = document.getElementById('debug-objective-select') as HTMLSelectElement;
    this.missionInfoEl = document.getElementById('debug-mission-info')!;
    this.coordsDisplayEl = document.getElementById('debug-coords-display')!;
    this.godModeBtn = document.getElementById('debug-godmode-btn') as HTMLButtonElement;
    this.teleportGridEl = document.getElementById('debug-teleport-grid')!;

    // Close button
    const closeBtn = document.getElementById('debug-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // Top HUD toggle button
    const toggleBtn = document.getElementById('debug-menu-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggle());
    }

    // Tab buttons
    const tabButtons = this.menuEl.querySelectorAll('.debug-tab');
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tabKey = (btn as HTMLElement).dataset.tab;
        this.menuEl.querySelectorAll('.debug-tab-content').forEach(c => c.classList.remove('active'));
        const targetContent = document.getElementById(`debug-tab-${tabKey}`);
        if (targetContent) targetContent.classList.add('active');
      });
    });

    // Populate objectives on mission selection change
    if (this.missionSelectEl) {
      this.missionSelectEl.addEventListener('change', () => {
        this.updateObjectiveOptions(this.missionSelectEl.value);
      });
      this.updateObjectiveOptions(this.missionSelectEl.value);
    }

    // Warp & Start Mission Button
    const warpStartBtn = document.getElementById('debug-warp-start-btn');
    if (warpStartBtn) {
      warpStartBtn.addEventListener('click', () => {
        const mKey = this.missionSelectEl.value;
        this.warpToMission(mKey, 0);
      });
    }

    // Jump to Selected Objective Button
    const jumpObjBtn = document.getElementById('debug-jump-obj-btn');
    if (jumpObjBtn) {
      jumpObjBtn.addEventListener('click', () => {
        const mKey = this.missionSelectEl.value;
        const objIdx = parseInt(this.objectiveSelectEl.value, 10) || 0;
        this.warpToMission(mKey, objIdx);
      });
    }

    // Advance Objective Button
    const advanceBtn = document.getElementById('debug-advance-obj-btn');
    if (advanceBtn) {
      advanceBtn.addEventListener('click', () => {
        this.game.missionMgr.advanceObjective();
        this.updateLiveInfo();
        this.game.hud.showNotification('Debug: Objective advanced +1');
      });
    }

    // Complete Mission Button
    const completeBtn = document.getElementById('debug-complete-mission-btn');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        this.game.missionMgr.completeMission();
        this.close();
      });
    }

    // Populate Fast Travel Buttons
    if (this.teleportGridEl) {
      this.teleportGridEl.innerHTML = '';
      this.teleportLocations.forEach(loc => {
        const b = document.createElement('button');
        b.className = 'debug-btn';
        b.innerHTML = `<strong>${loc.name}</strong><br><small style="color: #94a3b8;">${loc.category} &bull; (${loc.pos.x}, ${loc.pos.z})</small>`;
        b.addEventListener('click', () => {
          this.teleportPlayerTo(loc.name, loc.pos, loc.heading, loc.setup);
        });
        this.teleportGridEl.appendChild(b);
      });
    }

    // Player Cheats
    if (this.godModeBtn) {
      this.godModeBtn.addEventListener('click', () => {
        this.game.player.isGodMode = !this.game.player.isGodMode;
        this.godModeBtn.innerText = `GOD MODE: ${this.game.player.isGodMode ? 'ON (ACTIVE)' : 'OFF'}`;
        this.godModeBtn.classList.toggle('active', this.game.player.isGodMode);
        this.game.hud.showNotification(`God Mode: ${this.game.player.isGodMode ? 'ENABLED' : 'DISABLED'}`);
      });
    }

    const healBtn = document.getElementById('debug-heal-btn');
    if (healBtn) {
      healBtn.addEventListener('click', () => {
        this.game.player.health = this.game.player.maxHealth;
        this.game.player.stamina = this.game.player.maxStamina;
        this.game.hud.showNotification('Vitals Restored: 100% Health & Stamina');
      });
    }

    const cash1kBtn = document.getElementById('debug-cash-1k-btn');
    if (cash1kBtn) {
      cash1kBtn.addEventListener('click', () => {
        this.game.player.cash += 1000;
        this.game.hud.showNotification('Added +$1,000 Cash');
      });
    }

    const cash10kBtn = document.getElementById('debug-cash-10k-btn');
    if (cash10kBtn) {
      cash10kBtn.addEventListener('click', () => {
        this.game.player.cash += 10000;
        this.game.hud.showNotification('Added +$10,000 Cash');
      });
    }

    const weaponsBtn = document.getElementById('debug-weapons-btn');
    if (weaponsBtn) {
      weaponsBtn.addEventListener('click', () => {
        this.game.player.hasPistol = true;
        this.game.player.hasShotgun = true;
        this.game.player.ammoClip = this.game.player.maxClip;
        this.game.player.ammoReserve = 120;
        this.game.player.shotgunClip = this.game.player.maxShotgunClip;
        this.game.player.shotgunReserve = 60;
        this.game.hud.showNotification('Weapons & Maximum Ammo Granted');
      });
    }

    const killBtn = document.getElementById('debug-kill-btn');
    if (killBtn) {
      killBtn.addEventListener('click', () => {
        this.close();
        this.game.player.isGodMode = false;
        this.game.player.takeDamage(100);
      });
    }

    // Wanted Level Buttons
    const wantedButtons = this.menuEl.querySelectorAll('[data-wanted]');
    wantedButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const stars = parseInt((btn as HTMLElement).dataset.wanted || '0', 10);
        this.game.policeMgr.setWantedLevel(stars);
      });
    });

    // Spawner Buttons
    const spawnVesperBtn = document.getElementById('debug-spawn-vesper-btn');
    if (spawnVesperBtn) {
      spawnVesperBtn.addEventListener('click', () => {
        this.spawnCarInFront('vesper_sedan');
      });
    }

    const spawnPoliceBtn = document.getElementById('debug-spawn-police-btn');
    if (spawnPoliceBtn) {
      spawnPoliceBtn.addEventListener('click', () => {
        this.spawnCarInFront('police_cruiser');
      });
    }

    const spawnCoupeBtn = document.getElementById('debug-spawn-coupe-btn');
    if (spawnCoupeBtn) {
      spawnCoupeBtn.addEventListener('click', () => {
        this.spawnCarInFront('metro_coupe');
      });
    }

    // Time of Day Buttons
    const timeButtons = this.menuEl.querySelectorAll('[data-time]');
    timeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const hour = parseFloat((btn as HTMLElement).dataset.time || '12.0');
        this.game.lighting.timeOfDay = hour;
        this.game.lighting.update(0, this.game.player.position);
        this.game.world.updateStreetlights(hour);
        this.game.hud.showNotification(`Time set to ${this.game.lighting.getTimeString()}`);
      });
    });

    // World Shutter Toggles
    const toggleGarageShutterBtn = document.getElementById('debug-toggle-garage-shutter-btn');
    if (toggleGarageShutterBtn) {
      toggleGarageShutterBtn.addEventListener('click', () => {
        this.game.world.openGarageShutter();
        this.game.hud.showNotification("Adrian's Garage Shutter Opened");
      });
    }

    const toggleWhShutterBtn = document.getElementById('debug-toggle-wh-shutter-btn');
    if (toggleWhShutterBtn) {
      toggleWhShutterBtn.addEventListener('click', () => {
        this.game.world.openWarehouseShutter();
        this.game.hud.showNotification('Warehouse 19 Shutter Opened');
      });
    }
  }

  private updateObjectiveOptions(missionKey: string): void {
    if (!this.objectiveSelectEl) return;
    this.objectiveSelectEl.innerHTML = '';
    const def = this.missions[missionKey];
    if (!def) return;

    def.stages.forEach((stage, idx) => {
      const opt = document.createElement('option');
      opt.value = `${idx}`;
      opt.innerText = stage.label;
      this.objectiveSelectEl.appendChild(opt);
    });
  }

  public open(): void {
    if (this.isMenuOpen) return;
    this.isMenuOpen = true;

    // Mutually exclusive: close pause menu if open
    if (this.game.pauseMenu.isOpen()) {
      this.game.pauseMenu.close(false);
    }

    // Hide start screen if active
    const startScreen = document.getElementById('start-screen');
    if (startScreen && !startScreen.classList.contains('hidden')) {
      startScreen.classList.add('hidden');
      this.game.state.setState(GameMode.FREE_ROAM);
    }

    this.menuEl.classList.remove('hidden');
    this.game.input.exitPointerLock();

    // Sync mission selector with current mission
    if (this.game.missionMgr.currentMission) {
      this.missionSelectEl.value = this.game.missionMgr.currentMission.id;
      this.updateObjectiveOptions(this.game.missionMgr.currentMission.id);
      this.objectiveSelectEl.value = `${this.game.missionMgr.currentObjectiveIndex}`;
    }

    this.updateLiveInfo();
  }

  public close(): void {
    if (!this.isMenuOpen) return;
    this.isMenuOpen = false;
    this.menuEl.classList.add('hidden');

    if (!this.game.pauseMenu.isOpen() && !this.game.shopModal.isOpen() && !this.game.hud.isEvidenceOpen && !this.game.hud.isMissionResultOpen && !this.game.hud.isWastedOpen && !this.game.player.isDead) {
      this.game.input.requestPointerLock();
    }
  }

  public toggle(): void {
    if (this.isMenuOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  public updateLiveCoords(pos: THREE.Vector3, heading: number): void {
    if (!this.isMenuOpen || !this.coordsDisplayEl) return;
    const deg = Math.round((heading * 180) / Math.PI) % 360;
    this.coordsDisplayEl.innerText = `POS: X: ${pos.x.toFixed(1)}, Y: ${pos.y.toFixed(1)}, Z: ${pos.z.toFixed(1)} | HEADING: ${deg}°`;
  }

  private updateLiveInfo(): void {
    if (!this.missionInfoEl) return;
    const m = this.game.missionMgr;
    const current = m.currentMission;
    const obj = m.getCurrentObjective();

    if (current && m.isMissionActive) {
      this.missionInfoEl.innerHTML = `
        <div style="color: #e58e26; font-weight: 700; margin-bottom: 4px;">ACTIVE OPERATION: ${current.id} // ${current.title}</div>
        <div style="color: #cbd5e1; font-size: 13px;">OBJECTIVE [${m.currentObjectiveIndex + 1}/${current.objectives.length}]: ${obj ? obj.description : 'None'}</div>
        <div style="color: #94a3b8; font-size: 11px; margin-top: 4px;">STATUS: IN PROGRESS &bull; CASH: $${this.game.player.cash} &bull; HP: ${Math.round(this.game.player.health)}%</div>
      `;
    } else {
      this.missionInfoEl.innerHTML = `
        <div style="color: #94a3b8; font-weight: 600;">NO MISSION ACTIVE (FREE ROAM)</div>
        <div style="color: #64748b; font-size: 12px; margin-top: 2px;">Select a mission above and click WARP TO MISSION & START.</div>
      `;
    }
  }

  public warpToMission(missionKey: string, stageIndex: number = 0): void {
    const matchedKey =
      Object.keys(this.missions).find(
        (k) =>
          k.toLowerCase() === missionKey.toLowerCase() ||
          missionKey.toLowerCase().includes(k.toLowerCase()) ||
          k.toLowerCase().includes(missionKey.toLowerCase())
      ) || missionKey;
    const def = this.missions[matchedKey];
    if (!def) return;

    // Hide start screen if active
    const startScreen = document.getElementById('start-screen');
    if (startScreen && !startScreen.classList.contains('hidden')) {
      startScreen.classList.add('hidden');
    }
    this.game.state.setState(GameMode.MISSION_ACTIVE);

    // A Passed/Failed banner or evidence modal would otherwise keep the new
    // mission frozen by the update-loop overlay guard.
    this.game.hud.dismissMissionResult();
    if (this.game.hud.isEvidenceOpen) {
      this.game.hud.hideEvidence();
    }
    if (this.game.hud.isWastedOpen) {
      this.game.hud.hideWasted();
    }
    if (this.game.player.isDead) {
      this.game.player.isDead = false;
      this.game.player.health = this.game.player.maxHealth;
    }

    // Close pause menu if open
    if (this.game.pauseMenu.isOpen()) {
      this.game.pauseMenu.close(false);
    }

    // 1. Exit vehicle if player is driving
    if (this.game.player.isInVehicle && this.game.vehicleMgr.activeVehicle) {
      this.game.vehicleMgr.exitVehicle(this.game.player);
    }

    // 2. Clear lingering enemies
    this.game.enemyMgr.clear();

    // 3. Reset apartment interior mode unless entering apartment
    this.game.isInApartmentInterior = false;
    this.game.camera.isInteriorMode = false;

    // 4. Create and start mission data
    const missionData = def.createData(this.game);
    this.game.missionMgr.startMission(missionData);

    // 5. Jump to desired objective
    if (stageIndex > 0) {
      this.game.missionMgr.jumpToObjective(stageIndex);
    }

    // 6. Get stage definition
    const stage = def.stages[stageIndex] || def.stages[0];

    // 7. Run stage setup hooks (e.g. open shutters, spawn ambushers)
    if (stage.setup) {
      stage.setup(this.game);
    }

    // 8. Teleport player and align camera
    this.game.player.teleport(stage.warpPos, stage.heading);
    this.game.camera.snap(this.game.player.position, stage.heading, 0.12);

    // 9. Close debug menu and notify
    this.close();
    this.game.hud.showNotification(`Warped to ${def.id}: ${stage.label}`);
  }

  public teleportPlayerTo(name: string, pos: THREE.Vector3, heading: number = 0, setup?: (game: Game) => void): void {
    this.game.hud.dismissMissionResult();
    if (this.game.hud.isEvidenceOpen) {
      this.game.hud.hideEvidence();
    }
    if (this.game.hud.isWastedOpen) {
      this.game.hud.hideWasted();
    }
    if (this.game.player.isDead) {
      this.game.player.isDead = false;
      this.game.player.health = this.game.player.maxHealth;
    }
    if (this.game.player.isInVehicle && this.game.vehicleMgr.activeVehicle) {
      this.game.vehicleMgr.exitVehicle(this.game.player);
    }

    this.game.isInApartmentInterior = false;
    this.game.camera.isInteriorMode = false;

    if (setup) {
      setup(this.game);
    }

    this.game.player.teleport(pos, heading);
    this.game.camera.snap(this.game.player.position, heading, 0.12);
    this.close();
    this.game.hud.showNotification(`Teleported to ${name}`);
  }

  private spawnCarInFront(type: 'vesper_sedan' | 'police_cruiser' | 'metro_coupe'): void {
    // On foot the player model faces +Z at heading 0 (+sin, +cos); inside a
    // vehicle the car faces -Z (-sin, -cos).
    const sign = this.game.player.isInVehicle ? -1 : 1;
    const fwd = new THREE.Vector3(
      Math.sin(this.game.player.heading) * sign,
      0,
      Math.cos(this.game.player.heading) * sign
    );
    const spawnPos = this.game.player.position.clone().addScaledVector(fwd, 5.0);
    spawnPos.y = 0;

    const car = this.game.vehicleMgr.spawnVehicleAt(type, spawnPos, this.game.player.heading);
    this.close();
    this.game.hud.showNotification(`Spawned ${car.config.name} in front of player`);
  }
}
