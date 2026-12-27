import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission22Data(
  targetAllyPos: THREE.Vector3,
  targetAllyName: string
): MissionData {
  return {
    id: 'M22',
    title: 'THE CLEANUP',
    category: 'ACT IV // M22',
    rewards: {
      cash: 5500,
      description: `+$5,500 • ${targetAllyName} Saved From Cross's Cleanup`
    },
    objectives: [
      {
        id: 'm22_reach_ally',
        type: ObjectiveType.DRIVE_TO,
        description: `Cross sent a hit crew after ${targetAllyName} — get there fast!`,
        targetPosition: targetAllyPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm22_eliminate_cleaners',
        type: ObjectiveType.ELIMINATE,
        description: `Protect ${targetAllyName} — eliminate Cross's cleanup crew`,
        targetPosition: targetAllyPos.clone(),
        targetDistance: 34.0,
        isCompleted: false
      },
      {
        id: 'm22_check_ally',
        type: ObjectiveType.INVESTIGATE,
        description: `Confirm ${targetAllyName} is safe [E]`,
        targetPosition: targetAllyPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      }
    ]
  };
}
