import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionJ03Data(
  garagePos: THREE.Vector3,
  jonahPos: THREE.Vector3
): MissionData {
  return {
    id: 'J03',
    title: 'BAD CUSTOMERS',
    category: 'SIDE // JONAH 03',
    rewards: {
      cash: 2600,
      description: "+$2,600 • Garage Protected • Extortion Ledger Seized"
    },
    objectives: [
      {
        id: 'j03_talk_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Check on Jonah Reyes at Adrian's Auto Repair [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'j03_clear_extortionists',
        type: ObjectiveType.ELIMINATE,
        description: "Drive off the Syndicate extortionists threatening the garage",
        targetPosition: garagePos.clone(),
        targetDistance: 36.0,
        isCompleted: false
      },
      {
        id: 'j03_inspect_invoice',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the forged protection invoice dropped on the forecourt [E]",
        targetPosition: jonahPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'j03_debrief_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Talk to Jonah about getting out of Vespera [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
