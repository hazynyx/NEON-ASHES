import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionW04Data(
  wardPos: THREE.Vector3,
  cityHallPos: THREE.Vector3,
  podiumPos: THREE.Vector3
): MissionData {
  return {
    id: 'W04',
    title: 'BADGE AND OATH',
    category: 'SIDE // WARD 04 FINALE',
    rewards: {
      cash: 4500,
      description: "+$4,500 • Detective Ward Arc Complete • IA Subpoena Filed"
    },
    objectives: [
      {
        id: 'w04_talk_ward',
        type: ObjectiveType.TALK_TO,
        description: "Meet Detective Marcus Ward at the Rail Yard [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'w04_goto_plaza',
        type: ObjectiveType.DRIVE_TO,
        description: "Escort the sealed IA subpoena to City Hall Plaza",
        targetPosition: cityHallPos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'w04_clear_hitcrew',
        type: ObjectiveType.ELIMINATE,
        description: "Stop the dirty-cop crew trying to burn the filing",
        targetPosition: podiumPos.clone(),
        targetDistance: 34.0,
        isCompleted: false
      },
      {
        id: 'w04_open_subpoena',
        type: ObjectiveType.INVESTIGATE,
        description: "Open the federal IA subpoena docket [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      },
      {
        id: 'w04_justice_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "[1] Full Federal Indictment  |  [2] Shield Coerced Rookies",
        targetPosition: podiumPos.clone(),
        targetDistance: 10.0,
        isCompleted: false
      }
    ]
  };
}
