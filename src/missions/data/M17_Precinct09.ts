import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission17Data(
  precinctPos: THREE.Vector3,
  evidenceVaultPos: THREE.Vector3
): MissionData {
  return {
    id: 'M17',
    title: 'PRECINCT 09',
    category: 'ACT IV // M17',
    rewards: {
      cash: 7000,
      description: "+$7,000 • Harlan's Sealed Wiretaps • Air Support Escaped"
    },
    objectives: [
      {
        id: 'm17_drive_precinct',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to VCPD Precinct 09 Evidence Annex",
        targetPosition: precinctPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm17_breach_annex',
        type: ObjectiveType.ENTER,
        description: "Breach the Precinct 09 rear annex gate [E]",
        targetPosition: new THREE.Vector3(precinctPos.x, 0, precinctPos.z + 10),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm17_clear_corrupt_officers',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Harlan's corrupt annex guards",
        targetPosition: precinctPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'm17_recover_wiretaps',
        type: ObjectiveType.INVESTIGATE,
        description: "Recover Chief Harlan's sealed wiretap tapes [E]",
        targetPosition: evidenceVaultPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm17_escape_precinct',
        type: ObjectiveType.ESCAPE,
        description: "Escape Precinct 09 lockdown (>85m, 4★ Air Support)",
        targetPosition: precinctPos.clone(),
        targetDistance: 85.0,
        isCompleted: false
      }
    ]
  };
}
