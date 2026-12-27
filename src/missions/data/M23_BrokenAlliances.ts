import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission23Data(
  compoundPos: THREE.Vector3,
  helipadPos: THREE.Vector3
): MissionData {
  return {
    id: 'M23',
    title: 'BROKEN ALLIANCES',
    category: 'ACT IV // M23',
    rewards: {
      cash: 5000,
      description: "+$5,000 • Drake Deal Resolved • Faction Allegiance Updated"
    },
    objectives: [
      {
        id: 'm23_drive_compound',
        type: ObjectiveType.DRIVE_TO,
        description: "Meet Vincent Drake at his Waterfront Compound",
        targetPosition: compoundPos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'm23_hear_offer',
        type: ObjectiveType.INVESTIGATE,
        description: "Hear Drake's offer for the Black Ledger [E]",
        targetPosition: helipadPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm23_drake_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "Choose: [1] Help Drake | [2] Refuse | [3] Pretend & Betray",
        targetPosition: helipadPos.clone(),
        targetDistance: 8.0,
        isCompleted: false
      },
      {
        id: 'm23_leave_compound',
        type: ObjectiveType.ESCAPE,
        description: "Clear Drake's Waterfront Compound (>75m)",
        targetPosition: compoundPos.clone(),
        targetDistance: 75.0,
        isCompleted: false
      }
    ]
  };
}
