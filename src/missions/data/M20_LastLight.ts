import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission20Data(
  cityHallPos: THREE.Vector3,
  podiumPos: THREE.Vector3
): MissionData {
  return {
    id: 'M20',
    title: 'LAST LIGHT',
    category: 'ACT V // M20 FINALE',
    rewards: {
      cash: 15000,
      description: "+$15,000 • NEON ASHES Campaign Complete • Vespera's Fate Decided"
    },
    objectives: [
      {
        id: 'm20_drive_city_hall',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Vespera City Hall Memorial Plaza",
        targetPosition: cityHallPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm20_confront_harlan',
        type: ObjectiveType.INVESTIGATE,
        description: "Confront Chief Harlan on the City Hall steps [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm20_final_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "Decide Vespera's fate: [1] Tribunal | [2] Full Leak | [3] Walk Away",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm20_inspect_finale_epilogue',
        type: ObjectiveType.INVESTIGATE,
        description: "Read the final Vespera Chronicle epilogue [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm20_final_walk',
        type: ObjectiveType.GO_TO,
        description: "Step into the dawn down Central Avenue",
        targetPosition: new THREE.Vector3(cityHallPos.x, 0, cityHallPos.z + 24),
        targetDistance: 8.0,
        isCompleted: false
      }
    ]
  };
}
