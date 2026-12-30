import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createCityStoryC03Data(
  maraPos: THREE.Vector3,
  sitePos: THREE.Vector3
): MissionData {
  return {
    id: 'C03',
    title: 'NIGHT PERMIT',
    category: 'CITY STORY // 03',
    rewards: {
      cash: 2100,
      description: "+$2,100 • Illegal Excavation Documented • Apex Permit Flagged"
    },
    objectives: [
      {
        id: 'c03_talk_mara',
        type: ObjectiveType.TALK_TO,
        description: "Talk to Mara Vale about the night demolition site [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'c03_goto_site',
        type: ObjectiveType.DRIVE_TO,
        description: "Investigate the Eastline redevelopment site",
        targetPosition: sitePos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'c03_clear_guards',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the unbadged guards securing the lot",
        targetPosition: sitePos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'c03_inspect_permit',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the forged night-excavation permit [E]",
        targetPosition: sitePos.clone(),
        targetDistance: 8.5,
        isCompleted: false
      },
      {
        id: 'c03_return_mara',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the permit copy to Mara Vale [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      }
    ]
  };
}
