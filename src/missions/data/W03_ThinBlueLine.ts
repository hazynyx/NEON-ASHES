import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionW03Data(
  wardPos: THREE.Vector3,
  chopBayPos: THREE.Vector3
): MissionData {
  return {
    id: 'W03',
    title: 'THIN BLUE LINE',
    category: 'SIDE // WARD 03',
    rewards: {
      cash: 3600,
      description: "+$3,600 • Dispatcher Affidavit Secured • Informant Safe"
    },
    objectives: [
      {
        id: 'w03_talk_ward',
        type: ObjectiveType.TALK_TO,
        description: "Meet Detective Marcus Ward at the Rail Yard [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'w03_goto_chopbay',
        type: ObjectiveType.DRIVE_TO,
        description: "Rush to the South-West Industrial Chop-Bay",
        targetPosition: chopBayPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'w03_clear_enforcers',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the hit crew trapping Ward's informant",
        targetPosition: chopBayPos.clone(),
        targetDistance: 34.0,
        isCompleted: false
      },
      {
        id: 'w03_inspect_affidavit',
        type: ObjectiveType.INVESTIGATE,
        description: "Secure the dispatcher's sworn affidavit [E]",
        targetPosition: chopBayPos.clone(),
        targetDistance: 8.5,
        isCompleted: false
      },
      {
        id: 'w03_escape_sweep',
        type: ObjectiveType.ESCAPE,
        description: "Clear the Chop-Bay patrol sweep (>80m)",
        targetPosition: chopBayPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      },
      {
        id: 'w03_return_ward',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the sworn affidavit to Det. Ward [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      }
    ]
  };
}
