import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission09Data(
  vssFacilityPos: THREE.Vector3,
  vssTerminalPos: THREE.Vector3,
  vssCCTVPos: THREE.Vector3
): MissionData {
  return {
    id: 'M09',
    title: 'NIGHT SHIFT',
    category: 'ACT III // M09',
    rewards: {
      cash: 2200,
      description: '+$2,200 • VSS Security Keycard • Albright Surveillance CCTV • Climax Lead'
    },
    objectives: [
      {
        id: 'drive_to_vss',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Vespera Strategic Security (VSS) facility in West Industrial",
        targetPosition: vssFacilityPos.clone(),
        targetDistance: 18.0,
        isCompleted: false
      },
      {
        id: 'infiltrate_facility',
        type: ObjectiveType.ENTER,
        description: "Infiltrate VSS facility via side delivery dock [E]",
        targetPosition: new THREE.Vector3(vssFacilityPos.x - 4, 0, vssFacilityPos.z - 8),
        targetDistance: 4.5,
        isCompleted: false
      },
      {
        id: 'access_terminal',
        type: ObjectiveType.INVESTIGATE,
        description: "Access central security console in server room [E]",
        targetPosition: vssTerminalPos.clone(),
        targetDistance: 4.0,
        isCompleted: false
      },
      {
        id: 'photograph_cctv',
        type: ObjectiveType.INVESTIGATE,
        description: "Photograph surveillance monitor showing Albright & Drake meeting [E]",
        targetPosition: vssCCTVPos.clone(),
        targetDistance: 4.0,
        isCompleted: false
      },
      {
        id: 'download_security_logs',
        type: ObjectiveType.COLLECT,
        description: "Download encrypted facility access logs from server terminal [E]",
        targetPosition: vssTerminalPos.clone(),
        targetDistance: 4.0,
        isCompleted: false
      },
      {
        id: 'escape_vss_cordon',
        type: ObjectiveType.ESCAPE,
        description: "Evade high-alert security cordon (>80m from facility)",
        targetPosition: vssFacilityPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      }
    ]
  };
}
