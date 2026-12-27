import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission13Data(
  overlookPos: THREE.Vector3,
  lenaPos: THREE.Vector3
): MissionData {
  return {
    id: 'M13',
    title: 'THE MEETING',
    category: 'ACT IV // M13',
    rewards: {
      cash: 3000,
      description: "+$3,000 • Lena Reunited • Adrian's Final Letter • Act IV Underway"
    },
    objectives: [
      {
        id: 'm13_drive_overlook',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to the Coastal Pier Overlook east of Old Harbor",
        targetPosition: overlookPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm13_approach_lena',
        type: ObjectiveType.TALK_TO,
        description: "Meet Lena Voss at the end of the boardwalk [F]",
        targetEntityId: 'lena_voss',
        targetPosition: lenaPos.clone(),
        targetDistance: 5.0,
        isCompleted: false
      },
      {
        id: 'm13_lena_confession',
        type: ObjectiveType.INVESTIGATE,
        description: "Hear why Lena disappeared & what Adrian left behind [E]",
        targetPosition: lenaPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm13_inspect_lena_letter',
        type: ObjectiveType.INVESTIGATE,
        description: "Read Adrian's hidden letter to Lena [E]",
        targetPosition: lenaPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm13_walk_back',
        type: ObjectiveType.GO_TO,
        description: "Return to the pier entrance with Lena's next lead",
        targetPosition: new THREE.Vector3(overlookPos.x - 15, 0, overlookPos.z + 20),
        targetDistance: 8.0,
        isCompleted: false
      }
    ]
  };
}
