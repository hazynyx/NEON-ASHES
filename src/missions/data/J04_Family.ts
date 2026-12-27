import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionJ04Data(
  overlookPos: THREE.Vector3,
  jonahPos: THREE.Vector3
): MissionData {
  return {
    id: 'J04',
    title: 'FAMILY',
    category: 'SIDE // JONAH 04 FINALE',
    rewards: {
      cash: 3200,
      description: "+$3,200 • Jonah Arc Complete • Fate Decided"
    },
    objectives: [
      {
        id: 'j04_talk_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Meet Jonah Reyes outside Adrian's Auto Repair [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'j04_drive_overlook',
        type: ObjectiveType.DRIVE_TO,
        description: "Meet at the Coastal Pier Overlook to talk honestly",
        targetPosition: overlookPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'j04_decide_jonah',
        type: ObjectiveType.INVESTIGATE,
        description: "Choose Jonah's path: [1] Stay & Rebuild | [2] Leave Vespera",
        targetPosition: overlookPos.clone(),
        targetDistance: 12.0,
        isCompleted: false
      },
      {
        id: 'j04_return_garage',
        type: ObjectiveType.GO_TO,
        description: "Walk back down the boardwalk to close Jonah's chapter",
        targetPosition: new THREE.Vector3(overlookPos.x - 15, 0, overlookPos.z + 20),
        targetDistance: 10.0,
        isCompleted: false
      }
    ]
  };
}
