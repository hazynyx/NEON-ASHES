import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission27Data(
  northHeightsPos: THREE.Vector3,
  crossTerminalPos: THREE.Vector3
): MissionData {
  return {
    id: 'M27',
    title: 'CITY OF SECRETS',
    category: 'ACT V // M27',
    rewards: {
      cash: 7500,
      description: "+$7,500 • Final Evidence Gathered • Path to Cross Open"
    },
    objectives: [
      {
        id: 'm27_drive_tower',
        type: ObjectiveType.DRIVE_TO,
        description: "Infiltrate North Heights Capital Tower for the final files",
        targetPosition: northHeightsPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm27_execute_entry',
        type: ObjectiveType.ENTER,
        description: "Execute entry plan at the North Heights lobby [E]",
        targetPosition: new THREE.Vector3(northHeightsPos.x, 0, northHeightsPos.z + 12),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'm27_clear_security',
        type: ObjectiveType.ELIMINATE,
        description: "Break through Directorate security guarding the archive core",
        targetPosition: northHeightsPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'm27_pull_final_evidence',
        type: ObjectiveType.INVESTIGATE,
        description: "Extract the final evidence package from the core [E]",
        targetPosition: crossTerminalPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm27_escape_tower',
        type: ObjectiveType.ESCAPE,
        description: "Escape North Heights with the complete evidence (>80m)",
        targetPosition: northHeightsPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      }
    ]
  };
}
