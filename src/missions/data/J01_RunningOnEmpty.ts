import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionJ01Data(
  jonahPos: THREE.Vector3,
  chopBayPos: THREE.Vector3,
  garageReturnPos: THREE.Vector3
): MissionData {
  return {
    id: 'J01',
    title: 'RUNNING ON EMPTY',
    category: 'SIDE // JONAH 01',
    rewards: {
      cash: 1500,
      description: '+$1,500 • Jonah Loyalty Boost • Recovered Sport Coupe'
    },
    objectives: [
      {
        id: 'j01_talk_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Talk to Jonah Reyes outside Adrian's Auto Repair [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'j01_locate_chopbay',
        type: ObjectiveType.DRIVE_TO,
        description: "Track the stolen coupe to the South-West Chop-Bay",
        targetPosition: chopBayPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'j01_clear_thieves',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the chop-shop crew guarding the coupe",
        targetPosition: chopBayPos.clone(),
        targetDistance: 30.0,
        isCompleted: false
      },
      {
        id: 'j01_recover_coupe',
        type: ObjectiveType.INTERACT,
        description: "Hotwire & secure Jonah's stolen coupe [E]",
        targetPosition: chopBayPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'j01_return_garage',
        type: ObjectiveType.DRIVE_TO,
        description: "Deliver the recovered coupe back to Adrian's Auto Repair",
        targetPosition: garageReturnPos.clone(),
        targetDistance: 16.0,
        isCompleted: false
      }
    ]
  };
}
