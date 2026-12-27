import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission19Data(
  garagePos: THREE.Vector3,
  jonahPos: THREE.Vector3
): MissionData {
  return {
    id: 'M19',
    title: 'BURN NOTICE',
    category: 'ACT III // M19 FINALE',
    rewards: {
      cash: 6000,
      description: "+$6,000 • Escaped Cross's Hit Squad • High Security Alert"
    },
    objectives: [
      {
        id: 'm19_drive_garage',
        type: ObjectiveType.DRIVE_TO,
        description: "Cross marked you dangerous — rush to Adrian's Auto Repair!",
        targetPosition: garagePos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'm19_defend_garage',
        type: ObjectiveType.ELIMINATE,
        description: "Fight through Cross's strike team at the garage",
        targetPosition: garagePos.clone(),
        targetDistance: 36.0,
        isCompleted: false
      },
      {
        id: 'm19_check_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Warn Jonah Reyes & grab the escape transponder [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm19_inspect_burn_transponder',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect Cross's active citywide burn alert [E]",
        targetPosition: jonahPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm19_escape_city_sweep',
        type: ObjectiveType.ESCAPE,
        description: "Break the multi-district dragnet (>90m from garage)",
        targetPosition: garagePos.clone(),
        targetDistance: 90.0,
        isCompleted: false
      }
    ]
  };
}
