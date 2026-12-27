import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission24Data(
  redwaterPos: THREE.Vector3,
  vaultTerminalPos: THREE.Vector3
): MissionData {
  return {
    id: 'M24',
    title: 'THE FALL',
    category: 'ACT IV // M24',
    rewards: {
      cash: 4500,
      description: "+$4,500 • Traitor Exposed • Group Fractured • Lena Missing"
    },
    objectives: [
      {
        id: 'm24_drive_redwater',
        type: ObjectiveType.DRIVE_TO,
        description: "Launch the operation at Redwater Dockyard Vault",
        targetPosition: redwaterPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm24_trigger_ambush',
        type: ObjectiveType.INVESTIGATE,
        description: "Access the vault relay — something feels wrong [E]",
        targetPosition: vaultTerminalPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm24_survive_betrayal',
        type: ObjectiveType.ELIMINATE,
        description: "Fight through the crossfire inside Redwater Vault!",
        targetPosition: redwaterPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'm24_inspect_leak_log',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the compromised relay log & Lena's dropped tracker [E]",
        targetPosition: vaultTerminalPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm24_escape_fall',
        type: ObjectiveType.ESCAPE,
        description: "Escape Redwater after Lena disappears (>85m)",
        targetPosition: redwaterPos.clone(),
        targetDistance: 85.0,
        isCompleted: false
      }
    ]
  };
}
