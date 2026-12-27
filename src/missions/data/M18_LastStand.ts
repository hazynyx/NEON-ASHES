import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission18Data(
  precinctPos: THREE.Vector3,
  evidenceVaultPos: THREE.Vector3
): MissionData {
  return {
    id: 'M18',
    title: "FATHER'S FILE",
    category: 'ACT III // M18',
    rewards: {
      cash: 5000,
      description: "+$5,000 • Adrian's Sealed Police File • Informant Truth"
    },
    objectives: [
      {
        id: 'm18_drive_precinct',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to VCPD Precinct 09 Evidence Annex",
        targetPosition: precinctPos.clone(),
        targetDistance: 20.0,
        isCompleted: false
      },
      {
        id: 'm18_breach_annex',
        type: ObjectiveType.ENTER,
        description: "Breach the Precinct 09 rear annex gate [E]",
        targetPosition: new THREE.Vector3(precinctPos.x, 0, precinctPos.z + 10),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm18_clear_corrupt_officers',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the corrupt guards protecting the old case files",
        targetPosition: precinctPos.clone(),
        targetDistance: 32.0,
        isCompleted: false
      },
      {
        id: 'm18_recover_adrian_file',
        type: ObjectiveType.INVESTIGATE,
        description: "Recover Adrian Voss's sealed police file & wiretaps [E]",
        targetPosition: evidenceVaultPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm18_escape_precinct',
        type: ObjectiveType.ESCAPE,
        description: "Escape Precinct 09 lockdown (>85m, 4★ Air Support)",
        targetPosition: precinctPos.clone(),
        targetDistance: 85.0,
        isCompleted: false
      }
    ]
  };
}
