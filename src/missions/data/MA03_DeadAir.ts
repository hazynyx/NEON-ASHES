import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionMA03Data(
  maraPos: THREE.Vector3,
  substationPos: THREE.Vector3
): MissionData {
  return {
    id: 'MA03',
    title: 'DEAD AIR',
    category: 'SIDE // MARA 03',
    rewards: {
      cash: 3100,
      description: "+$3,100 • Witness List Secured • Editorial Choice Logged"
    },
    objectives: [
      {
        id: 'ma03_talk_mara',
        type: ObjectiveType.TALK_TO,
        description: "Meet Mara Vale at the Southside Diner patio [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'ma03_goto_substation',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Silver Coast Relay Substation",
        targetPosition: substationPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'ma03_clear_crew',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the intimidation crew operating the spoof rig",
        targetPosition: substationPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'ma03_inspect_calllist',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the burner witness-threat log [E]",
        targetPosition: substationPos.clone(),
        targetDistance: 8.0,
        isCompleted: false
      },
      {
        id: 'ma03_return_mara',
        type: ObjectiveType.TALK_TO,
        description: "Return to Mara Vale & decide publication ethics [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'ma03_ethics_choice',
        type: ObjectiveType.INVESTIGATE,
        description: "[1] Shield Witness Names  |  [2] Print Full Attribution",
        targetPosition: maraPos.clone(),
        targetDistance: 12.0,
        isCompleted: false
      }
    ]
  };
}
