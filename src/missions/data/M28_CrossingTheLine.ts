import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission28Data(
  hangarPos: THREE.Vector3,
  crossDeskPos: THREE.Vector3
): MissionData {
  return {
    id: 'M28',
    title: 'CROSSING THE LINE',
    category: 'ACT V // M28',
    rewards: {
      cash: 9000,
      description: "+$9,000 • Damien Cross Resolved • Master Archive Key"
    },
    objectives: [
      {
        id: 'm28_drive_hangar',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Silver Coast Docks Hangar to confront Damien Cross",
        targetPosition: hangarPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm28_breach_hangar',
        type: ObjectiveType.ENTER,
        description: "Breach the Silver Coast Hangar entrance [E]",
        targetPosition: new THREE.Vector3(hangarPos.x - 12, 0, hangarPos.z),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm28_clear_elite_guard',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Cross's elite security unit",
        targetPosition: hangarPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'm28_confront_cross',
        type: ObjectiveType.INVESTIGATE,
        description: "Confront Damien Cross — hear his justification [E]",
        targetPosition: crossDeskPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm28_cross_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "Choose Cross's fate: [1] Kill | [2] Expose | [3] Leverage",
        targetPosition: crossDeskPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm28_take_keycard',
        type: ObjectiveType.INVESTIGATE,
        description: "Claim Cross's Master Archive Keycard [E]",
        targetPosition: crossDeskPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      }
    ]
  };
}
