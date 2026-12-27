import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission19Data(
  hangarPos: THREE.Vector3,
  crossDeskPos: THREE.Vector3
): MissionData {
  return {
    id: 'M19',
    title: 'CROSSING THE LINE',
    category: 'ACT V // M19',
    rewards: {
      cash: 9000,
      description: "+$9,000 • Damien Cross Defeated • Master Archive Keycard"
    },
    objectives: [
      {
        id: 'm19_drive_hangar',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Silver Coast Docks Hangar",
        targetPosition: hangarPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm19_breach_hangar',
        type: ObjectiveType.ENTER,
        description: "Breach the Silver Coast Hangar entrance [E]",
        targetPosition: new THREE.Vector3(hangarPos.x - 12, 0, hangarPos.z),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm19_clear_elite_guard',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Damien Cross's elite security unit",
        targetPosition: hangarPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'm19_confront_cross',
        type: ObjectiveType.INVESTIGATE,
        description: "Confront Damien Cross inside the hangar [E]",
        targetPosition: crossDeskPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm19_inspect_cross_key',
        type: ObjectiveType.INVESTIGATE,
        description: "Claim Cross's Master Archive Keycard [E]",
        targetPosition: crossDeskPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
