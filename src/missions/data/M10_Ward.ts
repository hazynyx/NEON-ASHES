import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission10Data(
  railYardPos: THREE.Vector3,
  wardPos: THREE.Vector3
): MissionData {
  return {
    id: 'M10',
    title: 'WARD',
    category: 'ACT III // M10',
    rewards: {
      cash: 2500,
      description: '+$2,500 • Adrian\'s IA Police Dossier • Strike Team Clearance • Final Assault Unlocked'
    },
    objectives: [
      {
        id: 'drive_to_railyard',
        type: ObjectiveType.DRIVE_TO,
        description: "Meet Detective Marcus Ward at the secluded Eastline freight rail yard",
        targetPosition: railYardPos.clone(),
        targetDistance: 16.0,
        isCompleted: false
      },
      {
        id: 'confront_ward',
        type: ObjectiveType.TALK_TO,
        description: "Speak with Detective Ward near the unmarked sedan [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 4.5,
        isCompleted: false
      },
      {
        id: 'inspect_adrian_file',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect Adrian's confidential VCPD Internal Affairs informant dossier [E]",
        targetPosition: wardPos.clone(),
        targetDistance: 4.5,
        isCompleted: false
      },
      {
        id: 'decide_cooperation',
        type: ObjectiveType.INVESTIGATE,
        description: "Choose strategy: [1] Hand over evidence (Police IA Support) | [2] Rogue Vigilante (Direct Strike)",
        targetPosition: wardPos.clone(),
        targetDistance: 5.0,
        isCompleted: false
      },
      {
        id: 'debrief_mara',
        type: ObjectiveType.TALK_TO,
        description: "Debrief with Mara Vale to initiate final assault on Albright and Drake",
        targetEntityId: 'mara_vale',
        targetPosition: new THREE.Vector3(48, 0, 48), // Southside Diner
        targetDistance: 5.0,
        isCompleted: false
      }
    ]
  };
}
