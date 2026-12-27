import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission20Data(
  overlookPos: THREE.Vector3,
  lenaPos: THREE.Vector3
): MissionData {
  return {
    id: 'M20',
    title: 'THE MEETING',
    category: 'ACT IV // M20',
    rewards: {
      cash: 3500,
      description: "+$3,500 • Lena Reunited • Act IV Collision Begins"
    },
    objectives: [
      {
        id: 'm20_drive_overlook',
        type: ObjectiveType.DRIVE_TO,
        description: "Meet Lena Voss at the Coastal Pier Overlook (No Combat)",
        targetPosition: overlookPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm20_talk_lena',
        type: ObjectiveType.TALK_TO,
        description: "Reunite with Lena Voss on the boardwalk [F]",
        targetEntityId: 'lena_voss',
        targetPosition: lenaPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm20_discuss_ledger',
        type: ObjectiveType.INVESTIGATE,
        description: "Discuss why she ran, Adrian, and the Black Ledger [E]",
        targetPosition: lenaPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm20_leave_overlook',
        type: ObjectiveType.GO_TO,
        description: "Walk back to the pier entrance with Lena's trust",
        targetPosition: new THREE.Vector3(overlookPos.x - 15, 0, overlookPos.z + 20),
        targetDistance: 10.0,
        isCompleted: false
      }
    ]
  };
}
