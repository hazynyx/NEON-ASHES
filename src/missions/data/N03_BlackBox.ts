import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionN03Data(
  noraPos: THREE.Vector3,
  redwaterPos: THREE.Vector3
): MissionData {
  return {
    id: 'N03',
    title: 'BLACK BOX',
    category: 'SIDE // NORA 03',
    rewards: {
      cash: 3600,
      description: "+$3,600 • Dragnet Black Box Recovered • Truth Exposed"
    },
    objectives: [
      {
        id: 'n03_talk_nora',
        type: ObjectiveType.TALK_TO,
        description: "Meet Nora Kess at Kess Signal Loft [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'n03_goto_redwater',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Redwater Dockyard Archive Vault",
        targetPosition: redwaterPos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'n03_clear_ops',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the VSS containment operators at Redwater",
        targetPosition: redwaterPos.clone(),
        targetDistance: 36.0,
        isCompleted: false
      },
      {
        id: 'n03_recover_box',
        type: ObjectiveType.INVESTIGATE,
        description: "Extract the Dragnet cold-storage black box [E]",
        targetPosition: redwaterPos.clone(),
        targetDistance: 8.5,
        isCompleted: false
      },
      {
        id: 'n03_return_nora',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the black box to Nora Kess [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      }
    ]
  };
}
