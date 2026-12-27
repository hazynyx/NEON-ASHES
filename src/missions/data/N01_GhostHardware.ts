import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionN01Data(
  noraLoftPos: THREE.Vector3,
  noraPos: THREE.Vector3,
  vssDropPos: THREE.Vector3
): MissionData {
  return {
    id: 'N01',
    title: 'GHOST HARDWARE',
    category: 'SIDE // NORA 01',
    rewards: {
      cash: 3000,
      description: "+$3,000 • VSS Node Manifest • Nora Kess Contact Unlocked"
    },
    objectives: [
      {
        id: 'n01_talk_nora',
        type: ObjectiveType.TALK_TO,
        description: "Meet Nora Kess at the Kess Signal Loft [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'n01_drive_vss_drop',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to the VSS hardware dead-drop in West Industrial",
        targetPosition: vssDropPos.clone(),
        targetDistance: 18.0,
        isCompleted: false
      },
      {
        id: 'n01_recover_transceiver',
        type: ObjectiveType.INTERACT,
        description: "Pull Nora's encrypted transceiver from the VSS crate [E]",
        targetPosition: vssDropPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'n01_clear_sweepers',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the VSS security sweepers intercepting the ping",
        targetPosition: vssDropPos.clone(),
        targetDistance: 34.0,
        isCompleted: false
      },
      {
        id: 'n01_inspect_manifest',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the VSS Surveillance Node Manifest [E]",
        targetPosition: noraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'n01_return_nora',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the recovered transceiver to Nora Kess [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraLoftPos.clone(),
        targetDistance: 8.0,
        isCompleted: false
      }
    ]
  };
}
