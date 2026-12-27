import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission16Data(
  substationPos: THREE.Vector3,
  commsConsolePos: THREE.Vector3
): MissionData {
  return {
    id: 'M16',
    title: 'BLACKOUT',
    category: 'ACT IV // M16',
    rewards: {
      cash: 6500,
      description: '+$6,500 • VCPD Tactical Grid Disabled • Harlan Comms Intercept'
    },
    objectives: [
      {
        id: 'm16_drive_substation',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Silver Coast Relay Substation",
        targetPosition: substationPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm16_clear_vcpd_detail',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Harlan's tactical relay detail",
        targetPosition: substationPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'm16_sabotage_comms',
        type: ObjectiveType.INVESTIGATE,
        description: "Sabotage the main VCPD relay breaker [E]",
        targetPosition: commsConsolePos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm16_inspect_comms_log',
        type: ObjectiveType.INVESTIGATE,
        description: "Download Harlan's encrypted dispatch log [E]",
        targetPosition: commsConsolePos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm16_escape_substation',
        type: ObjectiveType.ESCAPE,
        description: "Escape Silver Coast Relay perimeter (>80m)",
        targetPosition: substationPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      }
    ]
  };
}
