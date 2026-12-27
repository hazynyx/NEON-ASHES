import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionJ02Data(
  jonahPos: THREE.Vector3,
  alleyPos: THREE.Vector3
): MissionData {
  return {
    id: 'J02',
    title: 'THE DEBT',
    category: 'SIDE // JONAH 02',
    rewards: {
      cash: 2200,
      description: "+$2,200 • Collector Cleared • Jonah's Garage Debt Paid"
    },
    objectives: [
      {
        id: 'j02_talk_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Talk to Jonah Reyes outside Adrian's Auto Repair [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'j02_meet_collector',
        type: ObjectiveType.DRIVE_TO,
        description: "Intercept the loan collector behind Southside Diner",
        targetPosition: alleyPos.clone(),
        targetDistance: 16.0,
        isCompleted: false
      },
      {
        id: 'j02_clear_collectors',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the collector's hired muscle",
        targetPosition: alleyPos.clone(),
        targetDistance: 28.0,
        isCompleted: false
      },
      {
        id: 'j02_return_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Report back to Jonah Reyes [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
