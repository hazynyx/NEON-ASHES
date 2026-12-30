import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createCityStoryC02Data(
  jonahPos: THREE.Vector3,
  pierPos: THREE.Vector3,
  eastlinePos: THREE.Vector3,
  dinerPos: THREE.Vector3
): MissionData {
  return {
    id: 'C02',
    title: 'NIGHT RUN',
    category: 'CITY STORY // 02',
    rewards: {
      cash: 2400,
      description: "+$2,400 • Street Circuit Complete • Garage Rep Up"
    },
    objectives: [
      {
        id: 'c02_talk_jonah',
        type: ObjectiveType.TALK_TO,
        description: "Talk to Jonah Reyes about the Harbor street run [F]",
        targetEntityId: 'jonah_reyes',
        targetPosition: jonahPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'c02_cp1_harbor',
        type: ObjectiveType.DRIVE_TO,
        description: "Checkpoint 1: Old Harbor Pier 19 Straight",
        targetPosition: pierPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'c02_cp2_eastline',
        type: ObjectiveType.DRIVE_TO,
        description: "Checkpoint 2: Eastline Avenue Sweep",
        targetPosition: eastlinePos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'c02_cp3_diner',
        type: ObjectiveType.DRIVE_TO,
        description: "Checkpoint 3: Southside Diner Hairpin",
        targetPosition: dinerPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'c02_finish_garage',
        type: ObjectiveType.DRIVE_TO,
        description: "Finish back at Adrian's Auto Repair forecourt",
        targetPosition: jonahPos.clone(),
        targetDistance: 16.0,
        isCompleted: false
      }
    ]
  };
}
