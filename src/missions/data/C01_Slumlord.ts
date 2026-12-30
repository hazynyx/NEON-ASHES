import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createCityStoryC01Data(
  gablePos: THREE.Vector3,
  alleyPos: THREE.Vector3
): MissionData {
  return {
    id: 'C01',
    title: 'SLUMLORD',
    category: 'CITY STORY // 01',
    rewards: {
      cash: 1800,
      description: "+$1,800 • Eastline Tenants Protected • Forged Evictions Exposed"
    },
    objectives: [
      {
        id: 'c01_talk_gable',
        type: ObjectiveType.TALK_TO,
        description: "Speak with Mrs. Gable outside 128 Eastline [F]",
        targetEntityId: 'mrs_gable',
        targetPosition: gablePos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'c01_goto_courtyard',
        type: ObjectiveType.DRIVE_TO,
        description: "Head to the Eastline redevelopment block",
        targetPosition: alleyPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'c01_clear_muscle',
        type: ObjectiveType.ELIMINATE,
        description: "Run off landlord Arthur Vane's hired muscle",
        targetPosition: alleyPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'c01_inspect_notice',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the forged eviction notices [E]",
        targetPosition: alleyPos.clone(),
        targetDistance: 8.5,
        isCompleted: false
      },
      {
        id: 'c01_return_gable',
        type: ObjectiveType.TALK_TO,
        description: "Return to Mrs. Gable outside 128 Eastline [F]",
        targetEntityId: 'mrs_gable',
        targetPosition: gablePos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      }
    ]
  };
}
