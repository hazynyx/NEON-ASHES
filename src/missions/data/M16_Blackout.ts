import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission16Data(
  substationPos: THREE.Vector3,
  commsConsolePos: THREE.Vector3
): MissionData {
  return {
    id: 'M16',
    title: 'SECURITY BREACH',
    category: 'ACT III // M16',
    rewards: {
      cash: 4500,
      description: '+$4,500 • VSS Footage Secured • Proof Lena Is Alive'
    },
    objectives: [
      {
        id: 'm16_drive_substation',
        type: ObjectiveType.DRIVE_TO,
        description: "Infiltrate the VSS-linked Silver Coast Relay Substation",
        targetPosition: substationPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm16_clear_vcpd_detail',
        type: ObjectiveType.ELIMINATE,
        description: "Bypass or neutralize the VSS security patrol",
        targetPosition: substationPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'm16_sabotage_comms',
        type: ObjectiveType.INVESTIGATE,
        description: "Tap into the VSS security relay console [E]",
        targetPosition: commsConsolePos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm16_inspect_comms_log',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect security feed confirming Lena Voss is alive [E]",
        targetPosition: commsConsolePos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm16_escape_substation',
        type: ObjectiveType.ESCAPE,
        description: "Slip out of the VSS relay perimeter (>80m)",
        targetPosition: substationPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      }
    ]
  };
}
