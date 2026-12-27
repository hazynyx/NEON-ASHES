import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission26Data(
  noraLoftPos: THREE.Vector3,
  noraPos: THREE.Vector3
): MissionData {
  return {
    id: 'M26',
    title: 'THE ARCHIVE',
    category: 'ACT V // M26',
    rewards: {
      cash: 6000,
      description: "+$6,000 • Final Heist Approach Locked • Team Ready"
    },
    objectives: [
      {
        id: 'm26_drive_loft',
        type: ObjectiveType.DRIVE_TO,
        description: "Rendezvous with Lena, Mara & Nora at Kess Signal Loft",
        targetPosition: noraLoftPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm26_talk_team',
        type: ObjectiveType.TALK_TO,
        description: "Brief the team on obtaining the complete archive [F]",
        targetEntityId: 'nora_kess',
        targetPosition: noraPos.clone(),
        targetDistance: 7.0,
        isCompleted: false
      },
      {
        id: 'm26_inspect_blueprint',
        type: ObjectiveType.INVESTIGATE,
        description: "Review the North Heights Capital Tower heist blueprint [E]",
        targetPosition: noraPos.clone(),
        targetDistance: 7.5,
        isCompleted: false
      },
      {
        id: 'm26_choose_prep',
        type: ObjectiveType.INVESTIGATE,
        description: "Pick approach: [1] Nora Hack | [2] Ward Support | [3] Direct Assault",
        targetPosition: noraPos.clone(),
        targetDistance: 8.0,
        isCompleted: false
      }
    ]
  };
}
