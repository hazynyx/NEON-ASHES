import * as THREE from 'three';
import { EnemyManager } from '../ai/EnemyAI.ts';
import { AudioManager } from '../audio/AudioManager.ts';
import { HUD } from '../ui/HUD.ts';

export type RandomEventKind =
  | 'robbery'
  | 'carjacking'
  | 'police_chase'
  | 'street_fight'
  | 'exchange'
  | 'crash'
  | 'help_request';

export interface ActiveRandomEvent {
  kind: RandomEventKind;
  title: string;
  description: string;
  position: THREE.Vector3;
  reward: number;
  enemiesSpawned: boolean;
  expiresIn: number;
}

const EVENT_SPOTS: THREE.Vector3[] = [
  new THREE.Vector3(38, 0, 12),    // Eastline cross street
  new THREE.Vector3(-42, 0, 18),   // Industrial edge
  new THREE.Vector3(18, 0, -55),   // Central avenue
  new THREE.Vector3(60, 0, 62),    // Southside alley
  new THREE.Vector3(-85, 0, -35)   // West Industrial lot
];

/**
 * Cooldown-governed ambient free-roam event controller (MISSION_DESIGN.md §30–§31).
 * Only triggers during free roam when no mission is active, avoiding spam.
 */
export class RandomEventManager {
  public activeEvent: ActiveRandomEvent | null = null;
  public cooldownSeconds: number = 45;
  public completedCount: number = 0;
  private spotCursor: number = 0;

  constructor(
    private enemyMgr: EnemyManager,
    private hud: HUD,
    private audio: AudioManager
  ) {}

  public resetCooldown(seconds: number = 50): void {
    this.cooldownSeconds = seconds;
  }

  public clearEvent(): void {
    if (this.activeEvent && this.activeEvent.enemiesSpawned) {
      this.enemyMgr.clear();
    }
    this.activeEvent = null;
  }

  public triggerRandomEvent(kind?: RandomEventKind, nearPos?: THREE.Vector3): ActiveRandomEvent {
    this.clearEvent();

    const pool: RandomEventKind[] = [
      'robbery',
      'carjacking',
      'police_chase',
      'street_fight',
      'exchange',
      'crash',
      'help_request'
    ];
    const chosen = kind ?? pool[Math.floor(Math.random() * pool.length)];
    const spot = nearPos
      ? new THREE.Vector3(nearPos.x + 12, 0, nearPos.z + 8)
      : EVENT_SPOTS[this.spotCursor++ % EVENT_SPOTS.length].clone();

    const specs: Record<RandomEventKind, { title: string; description: string; reward: number; hostileCount: number }> = {
      robbery: {
        title: 'ROBBERY IN PROGRESS',
        description: 'Stop the armed muggers on the corner',
        reward: 450,
        hostileCount: 2
      },
      carjacking: {
        title: 'CARJACKING IN PROGRESS',
        description: 'Stop the thieves seizing a civilian car',
        reward: 500,
        hostileCount: 2
      },
      police_chase: {
        title: 'POLICE CHASE',
        description: 'Intercept the fleeing suspect crew',
        reward: 600,
        hostileCount: 2
      },
      exchange: {
        title: 'SUSPICIOUS EXCHANGE',
        description: 'Break up the Syndicate handoff',
        reward: 650,
        hostileCount: 2
      },
      street_fight: {
        title: 'STREET FIGHT',
        description: 'Neutralize the violent street crew',
        reward: 350,
        hostileCount: 2
      },
      crash: {
        title: 'VEHICLE CRASH',
        description: 'Press [E] near the wreck to assist the driver',
        reward: 350,
        hostileCount: 0
      },
      help_request: {
        title: 'HELP REQUEST',
        description: 'Press [E] near the citizen to lend a hand',
        reward: 300,
        hostileCount: 0
      }
    };

    const s = specs[chosen];
    const evt: ActiveRandomEvent = {
      kind: chosen,
      title: s.title,
      description: s.description,
      position: spot,
      reward: s.reward,
      enemiesSpawned: false,
      expiresIn: 90
    };

    if (s.hostileCount > 0) {
      this.enemyMgr.clear();
      this.enemyMgr.spawnEnemies([
        new THREE.Vector3(spot.x - 3, 0, spot.z),
        new THREE.Vector3(spot.x + 3, 0, spot.z + 2)
      ]);
      evt.enemiesSpawned = true;
    }

    this.activeEvent = evt;
    this.audio.playRadioClick();
    this.hud.showNotification(`WORLD EVENT: ${s.title} — ${s.description}`);
    return evt;
  }

  public update(
    deltaTime: number,
    isMissionActive: boolean,
    playerPos: THREE.Vector3,
    interactPressed: boolean,
    onReward: (amount: number, label: string) => void
  ): void {
    // Do not interrupt active story/side missions
    if (isMissionActive) {
      return;
    }

    if (!this.activeEvent) {
      this.cooldownSeconds -= deltaTime;
      if (this.cooldownSeconds <= 0) {
        this.triggerRandomEvent();
        this.cooldownSeconds = 55;
      }
      return;
    }

    const evt = this.activeEvent;
    evt.expiresIn -= deltaTime;
    if (evt.expiresIn <= 0) {
      this.hud.showNotification(`EVENT EXPIRED: ${evt.title}`);
      this.clearEvent();
      this.cooldownSeconds = 45;
      return;
    }

    if (evt.kind === 'help_request' || evt.kind === 'crash') {
      if (interactPressed && playerPos.distanceTo(evt.position) < 6.5) {
        this.completedCount++;
        const reward = evt.reward;
        const title = evt.title;
        this.clearEvent();
        this.cooldownSeconds = 50;
        this.audio.playUIClick();
        onReward(reward, title);
      }
    } else if (evt.enemiesSpawned && this.enemyMgr.areAllDead()) {
      this.completedCount++;
      const reward = evt.reward;
      const title = evt.title;
      this.clearEvent();
      this.cooldownSeconds = 50;
      this.audio.playUIClick();
      onReward(reward, title);
    }
  }

  public getPrompt(playerPos: THREE.Vector3): { text: string; key: string } | null {
    if (this.activeEvent && playerPos.distanceTo(this.activeEvent.position) < 6.5) {
      if (this.activeEvent.kind === 'help_request') {
        return { text: 'Help Stranded Citizen', key: 'E' };
      }
      if (this.activeEvent.kind === 'crash') {
        return { text: 'Assist Crash Victim', key: 'E' };
      }
    }
    return null;
  }
}
