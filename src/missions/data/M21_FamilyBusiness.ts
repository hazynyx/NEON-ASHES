import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission21Data(
  overlookPos: THREE.Vector3,
  lenaPos: THREE.Vector3
): MissionData {
  return {
    id: 'M21',
    title: 'FAMILY BUSINESS',
    category: 'ACT IV // M21',
    rewards: {
      cash: 4000,
      description: "+$4,000 • Adrian's Final Investigation Revealed"
    },
    objectives: [
      {
        id: 'm21_talk_lena',
        type: ObjectiveType.TALK_TO,
        description: "Talk with Lena Voss about Adrian's final investigation [F]",
        targetEntityId: 'lena_voss',
        targetPosition: lenaPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm21_inspect_letter',
        type: ObjectiveType.INVESTIGATE,
        description: "Read Adrian's hidden letter to Lena [E]",
        targetPosition: lenaPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm21_drive_garage',
        type: ObjectiveType.DRIVE_TO,
        description: "Head to Adrian's Auto Repair with Lena's lead",
        targetPosition: new THREE.Vector3(-60, 0, 50),
        targetDistance: 24.0,
        isCompleted: false
      }
    ]
  };
}
