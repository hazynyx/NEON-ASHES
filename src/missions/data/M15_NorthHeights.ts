import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission15Data(
  towerPos: THREE.Vector3,
  crossTerminalPos: THREE.Vector3
): MissionData {
  return {
    id: 'M15',
    title: 'NORTH HEIGHTS',
    category: 'ACT IV // M15',
    rewards: {
      cash: 6000,
      description: "+$6,000 • Directorate Kill Order • Chief Harlan Exposed"
    },
    objectives: [
      {
        id: 'm15_drive_tower',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to North Heights Capital Tower",
        targetPosition: towerPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm15_enter_lobby',
        type: ObjectiveType.ENTER,
        description: "Breach the North Heights Capital lobby [E]",
        targetPosition: new THREE.Vector3(towerPos.x, 0, towerPos.z + 12),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm15_clear_directorate',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the Directorate security operatives",
        targetPosition: towerPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'm15_confront_cross_terminal',
        type: ObjectiveType.INVESTIGATE,
        description: "Access D. Cross's executive terminal [E]",
        targetPosition: crossTerminalPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm15_inspect_directorate_file',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the Directorate Kill Order [E]",
        targetPosition: crossTerminalPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm15_escape_north_heights',
        type: ObjectiveType.ESCAPE,
        description: "Escape North Heights crackdown (>85m from tower)",
        targetPosition: towerPos.clone(),
        targetDistance: 85.0,
        isCompleted: false
      }
    ]
  };
}
