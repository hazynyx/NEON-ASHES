import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission11Data(
  vbnStationPos: THREE.Vector3,
  vbnUplinkPos: THREE.Vector3,
  vbnMonitorPos: THREE.Vector3
): MissionData {
  return {
    id: 'M11',
    title: 'BROADCAST',
    category: 'ACT III // M11',
    rewards: {
      cash: 3500,
      description: '+$3,500 • Citywide Broadcast Live • Public Warrant Active • Showdown Unlocked'
    },
    objectives: [
      {
        id: 'drive_to_vbn',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to VBN Broadcast Relay Station on East Ridge",
        targetPosition: vbnStationPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'breach_relay_station',
        type: ObjectiveType.ENTER,
        description: "Breach the VBN Broadcast Relay lobby entrance [E]",
        targetPosition: new THREE.Vector3(vbnStationPos.x - 10, 0, vbnStationPos.z),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'patch_uplink_console',
        type: ObjectiveType.INVESTIGATE,
        description: "Patch Mara's encrypted drive into the VBN uplink console [E]",
        targetPosition: vbnUplinkPos.clone(),
        targetDistance: 4.5,
        isCompleted: false
      },
      {
        id: 'inspect_broadcast_signal',
        type: ObjectiveType.INVESTIGATE,
        description: "Verify live transmission packet on Broadcast Signal Monitor [E]",
        targetPosition: vbnMonitorPos.clone(),
        targetDistance: 4.5,
        isCompleted: false
      },
      {
        id: 'defend_transmission',
        type: ObjectiveType.ELIMINATE,
        description: "Hold the relay station — neutralize Drake's hit squad",
        targetPosition: vbnStationPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'escape_broadcast_zone',
        type: ObjectiveType.ESCAPE,
        description: "Escape the VBN blackout perimeter (>85m from station)",
        targetPosition: vbnStationPos.clone(),
        targetDistance: 85.0,
        isCompleted: false
      }
    ]
  };
}
