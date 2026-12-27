import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionW01Data(
  wardPos: THREE.Vector3,
  pierDropPos: THREE.Vector3
): MissionData {
  return {
    id: 'W01',
    title: 'DEAD DROP',
    category: 'SIDE // WARD 01',
    rewards: {
      cash: 2800,
      description: "+$2,800 • IA Case File Secured • Ward Trust Maxed"
    },
    objectives: [
      {
        id: 'w01_talk_ward',
        type: ObjectiveType.TALK_TO,
        description: "Meet Detective Marcus Ward at the Rail Yard [F]",
        targetEntityId: 'detective_ward',
        targetPosition: wardPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'w01_drive_pier',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to the Pier 19 dead-drop marker at Old Harbor",
        targetPosition: pierDropPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'w01_collect_drop',
        type: ObjectiveType.INTERACT,
        description: "Recover Ward's encrypted IA briefcase [E]",
        targetPosition: pierDropPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'w01_escape_harbor',
        type: ObjectiveType.ESCAPE,
        description: "Clear Old Harbor perimeter (>80m from drop)",
        targetPosition: pierDropPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      }
    ]
  };
}
