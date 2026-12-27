import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission12Data(
  compoundPos: THREE.Vector3,
  helipadPos: THREE.Vector3
): MissionData {
  return {
    id: 'M12',
    title: 'ENDGAME // SHOWDOWN',
    category: 'ACT III // M12',
    rewards: {
      cash: 10000,
      description: '+$10,000 • Act III Campaign Finale • Vespera Epilogue Unlocked'
    },
    objectives: [
      {
        id: 'drive_to_showdown',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive to Drake's Waterfront Compound at Old Harbor West",
        targetPosition: compoundPos.clone(),
        targetDistance: 24.0,
        isCompleted: false
      },
      {
        id: 'breach_compound_gate',
        type: ObjectiveType.ENTER,
        description: "Breach Drake's Waterfront Compound gate [E]",
        targetPosition: new THREE.Vector3(compoundPos.x, 0, compoundPos.z + 18),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'neutralize_compound_guards',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize Drake's Syndicate security detail",
        targetPosition: helipadPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'confront_albright_drake',
        type: ObjectiveType.INVESTIGATE,
        description: "Confront Councilman Albright & Vincent Drake at the helipad [E]",
        targetPosition: helipadPos.clone(),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'final_verdict',
        type: ObjectiveType.INVESTIGATE,
        description: "Choose verdict: [1] Federal Arrest | [2] Public Exposure | [3] Shadow Buyout",
        targetPosition: helipadPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      },
      {
        id: 'inspect_epilogue_dossier',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the final Vespera Case Closed dossier [E]",
        targetPosition: helipadPos.clone(),
        targetDistance: 6.5,
        isCompleted: false
      }
    ]
  };
}
