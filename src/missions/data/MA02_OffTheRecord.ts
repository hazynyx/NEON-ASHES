import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createSideMissionMA02Data(
  maraPos: THREE.Vector3,
  meridianDeskPos: THREE.Vector3,
  vbnStationPos: THREE.Vector3
): MissionData {
  return {
    id: 'MA02',
    title: 'OFF THE RECORD',
    category: 'SIDE // MARA 02',
    rewards: {
      cash: 2800,
      description: "+$2,800 • Spiked Chronicle Proofs • Press Network Deepened"
    },
    objectives: [
      {
        id: 'ma02_talk_mara',
        type: ObjectiveType.TALK_TO,
        description: "Meet Mara Vale at the Southside Diner patio [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'ma02_goto_meridian',
        type: ObjectiveType.DRIVE_TO,
        description: "Head to Meridian Properties Tower lobby",
        targetPosition: meridianDeskPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'ma02_recover_proofs',
        type: ObjectiveType.INVESTIGATE,
        description: "Pull the killed Chronicle galley proofs from the desk [E]",
        targetPosition: meridianDeskPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'ma02_goto_vbn',
        type: ObjectiveType.DRIVE_TO,
        description: "Bring the proof sheets to the VBN Broadcast Relay",
        targetPosition: vbnStationPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'ma02_clear_fixers',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the Apex fixers blocking the relay drop",
        targetPosition: vbnStationPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'ma02_return_mara',
        type: ObjectiveType.TALK_TO,
        description: "Deliver the verified proofs to Mara Vale at the diner [F]",
        targetEntityId: 'mara_vale',
        targetPosition: maraPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      }
    ]
  };
}
