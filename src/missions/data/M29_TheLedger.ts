import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission29Data(
  cityHallPos: THREE.Vector3,
  podiumPos: THREE.Vector3
): MissionData {
  return {
    id: 'M29',
    title: 'THE LEDGER',
    category: 'ACT V // M29',
    rewards: {
      cash: 10000,
      description: "+$10,000 • Complete Black Ledger Archive Decided"
    },
    objectives: [
      {
        id: 'm29_drive_archive',
        type: ObjectiveType.DRIVE_TO,
        description: "Bring the complete Black Ledger archive to City Hall Plaza",
        targetPosition: cityHallPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm29_open_ledger_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "Unlock the complete Black Ledger archive [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm29_decide_ledger',
        type: ObjectiveType.INVESTIGATE,
        description: "[1] Release All | [2] Selected | [3] Authorities | [4] Sell | [5] Destroy",
        targetPosition: podiumPos.clone(),
        targetDistance: 8.0,
        isCompleted: false
      }
    ]
  };
}
