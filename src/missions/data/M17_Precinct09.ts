import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission17Data(
  noraPos: THREE.Vector3,
  relayPos: THREE.Vector3
): MissionData {
  return {
    id: 'M17',
    title: 'THE MESSAGE',
    category: 'ACT III // M17',
    rewards: {
      cash: 4200,
      description: '+$4,200 • Signal Origin Traced • Lena Coerced Proof'
    },
    objectives: [
      {
        id: 'm17_talk_nora',
        type: ObjectiveType.TALK_TO,
        description: 'Bring "Stop looking for me." to Nora Kess at Signal Loft [F]',
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm17_drive_relay',
        type: ObjectiveType.DRIVE_TO,
        description: "Trace the spoofed cell ping to the Silver Coast relay node",
        targetPosition: relayPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm17_inspect_trace',
        type: ObjectiveType.INVESTIGATE,
        description: "Pull carrier metadata from the relay terminal [E]",
        targetPosition: relayPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm17_return_nora',
        type: ObjectiveType.TALK_TO,
        description: "Confirm with Nora Kess that Lena was forced to send it [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      }
    ]
  };
}
