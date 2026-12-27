import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionMA01Data(
  maraPos: THREE.Vector3,
  railYardPos: THREE.Vector3
): MissionData {
  return {
    id: 'MA01',
    title: 'PROTECT THE SOURCE',
    category: 'SIDE // MARA 01',
    rewards: {
      cash: 2500,
      description: "+$2,500 • Source Extracted • Press Network Ally"
    },
    objectives: [
      {
        id: 'ma01_talk_mara',
        type: ObjectiveType.TALK_TO,
        description: "Meet Mara Vale at the Southside Diner patio [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'ma01_reach_railyard',
        type: ObjectiveType.DRIVE_TO,
        description: "Rush to the Eastline Freight Rail Yard drop point",
        targetPosition: railYardPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'ma01_clear_sweepers',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the Syndicate sweepers hunting Mara's source",
        targetPosition: railYardPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'ma01_return_mara',
        type: ObjectiveType.TALK_TO,
        description: "Confirm extraction with Mara Vale at the diner [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
