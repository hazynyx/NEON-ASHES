import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionW02Data(
  wardPos: THREE.Vector3,
  precinctPos: THREE.Vector3
): MissionData {
  return {
    id: 'W02',
    title: 'INTERNAL AFFAIRS',
    category: 'SIDE // WARD 02',
    rewards: {
      cash: 3200,
      description: "+$3,200 • Evidence Chain Ledger • IA Case Strengthened"
    },
    objectives: [
      {
        id: 'w02_talk_ward',
        type: ObjectiveType.TALK_TO,
        description: "Meet Detective Marcus Ward at the Rail Yard [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'w02_goto_precinct',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to VCPD Precinct 09 Annex",
        targetPosition: precinctPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'w02_clear_dirty_cops',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Sgt. Bell's corrupt detail outside the annex",
        targetPosition: precinctPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'w02_pull_ledger',
        type: ObjectiveType.INVESTIGATE,
        description: "Pull the tampered evidence-chain ledger [E]",
        targetPosition: precinctPos.clone(),
        targetDistance: 8.5,
        isCompleted: false
      },
      {
        id: 'w02_return_ward',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the evidence ledger to Det. Ward [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      }
    ]
  };
}
