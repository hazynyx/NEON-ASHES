import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionN02Data(
  noraPos: THREE.Vector3,
  vssFacilityPos: THREE.Vector3,
  vssTerminalPos: THREE.Vector3
): MissionData {
  return {
    id: 'N02',
    title: 'DEAD CREDENTIALS',
    category: 'SIDE // NORA 02',
    rewards: {
      cash: 3200,
      description: "+$3,200 • Cloned VSS Badge Log • Alarm Cordon Evaded"
    },
    objectives: [
      {
        id: 'n02_talk_nora',
        type: ObjectiveType.TALK_TO,
        description: "Meet Nora Kess at Kess Signal Loft [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'n02_goto_vss',
        type: ObjectiveType.DRIVE_TO,
        description: "Return to the VSS Strategic Security facility",
        targetPosition: vssFacilityPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'n02_pull_audit',
        type: ObjectiveType.INVESTIGATE,
        description: "Pull the cloned badge audit log from VSS terminal [E]",
        targetPosition: vssTerminalPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'n02_escape_cordon',
        type: ObjectiveType.ESCAPE,
        description: "Escape the West Industrial security cordon (>85m)",
        targetPosition: vssFacilityPos.clone(),
        targetDistance: 85.0,
        isCompleted: false
      },
      {
        id: 'n02_return_nora',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the cloned credential log to Nora Kess [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      }
    ]
  };
}
