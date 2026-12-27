import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission18Data(
  garagePos: THREE.Vector3,
  jonahPos: THREE.Vector3
): MissionData {
  return {
    id: 'M18',
    title: 'LAST STAND',
    category: 'ACT V // M18',
    rewards: {
      cash: 7500,
      description: "+$7,500 • Garage Defended • Cross's Hangar Coordinates"
    },
    objectives: [
      {
        id: 'm18_drive_garage',
        type: ObjectiveType.DRIVE_TO,
        description: "Rush back to Adrian's Auto Repair — Jonah is under attack!",
        targetPosition: garagePos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'm18_defend_garage',
        type: ObjectiveType.ELIMINATE,
        description: "Eliminate the Directorate hit squad attacking the garage",
        targetPosition: garagePos.clone(),
        targetDistance: 36.0,
        isCompleted: false
      },
      {
        id: 'm18_check_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Check on Jonah Reyes in the forecourt [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm18_brief_lena',
        type: ObjectiveType.INVESTIGATE,
        description: "Decode the assassin's transponder coordinates [E]",
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
