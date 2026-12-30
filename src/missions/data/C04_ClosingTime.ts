import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createCityStoryC04Data(
  jonahPos: THREE.Vector3,
  depotPos: THREE.Vector3
): MissionData {
  return {
    id: 'C04',
    title: 'CLOSING TIME',
    category: 'CITY STORY // 04',
    rewards: {
      cash: 2000,
      description: "+$2,000 • Parts Shipment Saved • 20/20 Side Missions Complete"
    },
    objectives: [
      {
        id: 'c04_talk_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Talk to Jonah Reyes about the hijacked delivery [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'c04_goto_depot',
        type: ObjectiveType.DRIVE_TO,
        description: "Head to the Harbor Depot storage lot",
        targetPosition: depotPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'c04_clear_hijackers',
        type: ObjectiveType.ELIMINATE,
        description: "Clear the hijackers holding the shop's parts crates",
        targetPosition: depotPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'c04_recover_crates',
        type: ObjectiveType.INTERACT,
        description: "Secure the seized replacement-parts manifest [E]",
        targetPosition: depotPos.clone(),
        targetDistance: 8.5,
        isCompleted: false
      },
      {
        id: 'c04_return_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Bring the recovered manifest back to Jonah [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      }
    ]
  };
}
