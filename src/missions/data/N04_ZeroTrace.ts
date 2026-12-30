import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionN04Data(
  noraLoftPos: THREE.Vector3,
  noraPos: THREE.Vector3
): MissionData {
  return {
    id: 'N04',
    title: 'ZERO TRACE',
    category: 'SIDE // NORA 04 FINALE',
    rewards: {
      cash: 4200,
      description: "+$4,200 • Nora Kess Arc Complete • Dragnet Core Purged"
    },
    objectives: [
      {
        id: 'n04_talk_nora',
        type: ObjectiveType.TALK_TO,
        description: "Meet Nora Kess at Kess Signal Loft [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'n04_defend_loft',
        type: ObjectiveType.ELIMINATE,
        description: "Eliminate the VSS wipe team assaulting Kess Signal Loft",
        targetPosition: noraLoftPos.clone(),
        targetDistance: 36.0,
        isCompleted: false
      },
      {
        id: 'n04_open_purge',
        type: ObjectiveType.INVESTIGATE,
        description: "Boot the Dragnet purge console inside the loft [E]",
        targetPosition: noraPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'n04_purge_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "[1] Ghost Nora's Identity  |  [2] Mirror Full Record to IA",
        targetPosition: noraPos.clone(),
        targetDistance: 10.0,
        isCompleted: false
      }
    ]
  };
}
