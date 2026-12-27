import * as THREE from 'three';
import { MissionData, ObjectiveType } from '../Mission.ts';

export function createMission14Data(
  redwaterPos: THREE.Vector3,
  vaultTerminalPos: THREE.Vector3
): MissionData {
  return {
    id: 'M14',
    title: 'REDWATER VAULT',
    category: 'ACT IV // M14',
    rewards: {
      cash: 5000,
      description: '+$5,000 • Redwater Shadow Registry • Act IV Escalation'
    },
    objectives: [
      {
        id: 'm14_drive_redwater',
        type: ObjectiveType.DRIVE_TO,
        description: "Drive south to Redwater Dockyard Archive Vault",
        targetPosition: redwaterPos.clone(),
        targetDistance: 22.0,
        isCompleted: false
      },
      {
        id: 'm14_breach_vault_door',
        type: ObjectiveType.ENTER,
        description: "Unlock the Redwater Vault security gate [E]",
        targetPosition: new THREE.Vector3(redwaterPos.x, 0, redwaterPos.z - 11),
        targetDistance: 6.0,
        isCompleted: false
      },
      {
        id: 'm14_clear_vault_guards',
        type: ObjectiveType.ELIMINATE,
        description: "Neutralize the shadow-syndicate vault guards",
        targetPosition: redwaterPos.clone(),
        targetDistance: 35.0,
        isCompleted: false
      },
      {
        id: 'm14_access_second_archive',
        type: ObjectiveType.INVESTIGATE,
        description: "Decrypt the Redwater Master Registry Terminal [E]",
        targetPosition: vaultTerminalPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm14_inspect_redwater_ledger',
        type: ObjectiveType.INVESTIGATE,
        description: "Inspect the Redwater Shadow Registry [E]",
        targetPosition: vaultTerminalPos.clone(),
        targetDistance: 5.5,
        isCompleted: false
      },
      {
        id: 'm14_escape_redwater',
        type: ObjectiveType.ESCAPE,
        description: "Escape Redwater lockdown perimeter (>80m from dockyard)",
        targetPosition: redwaterPos.clone(),
        targetDistance: 80.0,
        isCompleted: false
      }
    ]
  };
}
