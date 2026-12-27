import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission25Data(
  garagePos: THREE.Vector3,
  workbenchPos: THREE.Vector3
): MissionData {
  return {
    id: 'M25',
    title: 'ASHES',
    category: 'ACT IV // M25 FINALE',
    rewards: {
      cash: 3500,
      description: '+$3,500 • Adrian\'s Recording ("Do not become me.") • Act V Unlocked'
    },
    objectives: [
      {
        id: 'm25_return_garage',
        type: ObjectiveType.DRIVE_TO,
        description: "Return alone to Adrian's Auto Repair",
        targetPosition: garagePos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm25_search_workbench',
        type: ObjectiveType.INVESTIGATE,
        description: "Search Adrian's workbench for the hidden cassette [E]",
        targetPosition: workbenchPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      },
      {
        id: 'm25_listen_recording',
        type: ObjectiveType.INVESTIGATE,
        description: "Play Adrian's final warning recording [E]",
        targetPosition: workbenchPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      },
      {
        id: 'm25_leave_garage',
        type: ObjectiveType.GO_TO,
        description: "Step back onto Southside Avenue — begin Act V",
        targetPosition: new THREE.Vector3(garagePos.x, 0, garagePos.z + 32),
        targetDistance: 10.0,
        isCompleted: false
      }
    ]
  };
}
