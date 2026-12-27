import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission30Data(
  cityHallPos: THREE.Vector3,
  podiumPos: THREE.Vector3
): MissionData {
  return {
    id: 'M30',
    title: 'LAST LIGHT',
    category: 'ACT V // M30 FINALE',
    rewards: {
      cash: 20000,
      description: "+$20,000 • NEON ASHES 30-Mission Campaign Complete"
    },
    objectives: [
      {
        id: 'm30_confront_harlan',
        type: ObjectiveType.INVESTIGATE,
        description: "Face Chief Harlan & the press on the City Hall steps [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm30_inspect_epilogue',
        type: ObjectiveType.INVESTIGATE,
        description: "Read the final Vespera Chronicle epilogue [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      },
      {
        id: 'm30_final_walk',
        type: ObjectiveType.GO_TO,
        description: "Walk into the dawn down Central Avenue",
        targetPosition: new THREE.Vector3(cityHallPos.x, 0, cityHallPos.z + 24),
        targetDistance: 9.0,
        isCompleted: false
      }
    ]
  };
}
