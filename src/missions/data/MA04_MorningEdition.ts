import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionMA04Data(
  maraPos: THREE.Vector3,
  cityHallPos: THREE.Vector3,
  podiumPos: THREE.Vector3
): MissionData {
  return {
    id: 'MA04',
    title: 'MORNING EDITION',
    category: 'SIDE // MARA 04 FINALE',
    rewards: {
      cash: 3800,
      description: "+$3,800 • Mara Vale Arc Complete • Morning Edition Live"
    },
    objectives: [
      {
        id: 'ma04_talk_mara',
        type: ObjectiveType.TALK_TO,
        description: "Meet Mara Vale at Southside Diner before press lock [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'ma04_goto_plaza',
        type: ObjectiveType.DRIVE_TO,
        description: "Escort the press packet to City Hall Plaza",
        targetPosition: cityHallPos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'ma04_clear_security',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Thorne's private security detail at the steps",
        targetPosition: podiumPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'ma04_publish_edition',
        type: ObjectiveType.INVESTIGATE,
        description: "Publish the Morning Edition on the live press feed [E]",
        targetPosition: podiumPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      },
      {
        id: 'ma04_return_mara',
        type: ObjectiveType.TALK_TO,
        description: "Debrief Mara Vale at Southside Diner [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
