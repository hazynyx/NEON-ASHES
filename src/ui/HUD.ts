import * as THREE from 'three';
import { Player } from '../player/Player.ts';
import { Vehicle } from '../vehicles/Vehicle.ts';
import { MissionManager } from '../missions/MissionManager.ts';
import { World } from '../world/World.ts';
import { CityLighting } from '../rendering/Lighting.ts';

export class HUD {
  // DOM Elements
  private missionTrackerEl: HTMLElement;
  private missionBadgeEl: HTMLElement;
  private missionTitleEl: HTMLElement;
  private missionObjTextEl: HTMLElement;
  private missionDistanceEl: HTMLElement;
  private missionSubObjEl: HTMLElement;

  private healthBarFill: HTMLElement;
  private healthNum: HTMLElement;
  private staminaBarFill: HTMLElement;
  private staminaNum: HTMLElement;

  private playerCashEl: HTMLElement;
  private gameClockEl: HTMLElement;
  private wantedStars: HTMLElement[];

  private weaponDisplayEl: HTMLElement;
  private weaponNameEl: HTMLElement;
  private ammoClipEl: HTMLElement;
  private ammoReserveEl: HTMLElement;

  private vehicleSpeedoEl: HTMLElement;
  private vehicleModelEl: HTMLElement;
  private speedNumberEl: HTMLElement;
  private gearValEl: HTMLElement;

  private interactionPromptEl: HTMLElement;
  private promptKeyEl: HTMLElement;
  private promptLabelEl: HTMLElement;

  private crosshairEl: HTMLElement;

  // Dialogue Box Elements
  private dialogueBoxEl: HTMLElement;
  private dialogueSpeakerEl: HTMLElement;
  private dialogueContentEl: HTMLElement;
  private dialogueOptionsEl: HTMLElement;

  // Evidence Modal
  public isEvidenceOpen: boolean = false;
  private evidenceModalEl: HTMLElement;
  private evidenceTitleEl: HTMLElement;
  private evidenceCaptionEl: HTMLElement;
  private photoCanvas: HTMLCanvasElement;
  private continueMissionBtn: HTMLElement;
  private closeEvidenceBtn: HTMLElement;
  private evidenceClickHandler: (() => void) | null = null;

  // Mission Passed Banner
  private missionResultBannerEl: HTMLElement;
  private resultContinueBtn: HTMLElement;
  private resultRetryBtn: HTMLElement | null = null;
  public isMissionResultOpen: boolean = false;
  private resultContinueHandler: (() => void) | null = null;
  private resultRetryHandler: (() => void) | null = null;

  // Controls Modal
  private controlsHelpEl: HTMLElement;
  private closeControlsBtn: HTMLElement;

  // Wasted Screen
  private wastedScreenEl: HTMLElement;
  private wastedFeeEl: HTMLElement;
  private wastedProgressBarEl: HTMLElement;
  private wastedTimeout: any = null;

  // Minimap Canvas
  private minimapCanvas: HTMLCanvasElement;
  private minimapCtx: CanvasRenderingContext2D;
  private districtLabelEl: HTMLElement | null = null;
  private compassLabelEl: HTMLElement | null = null;
  private lastMinimapDrawMs: number = 0;
  private smoothRadarRot: number | null = null;
  private smoothRadarZoom: number = 0.85;

  // Per-field dirty-check cache to eliminate redundant DOM writes every frame
  private hudCache: Record<string, string | number | boolean | null> = {};

  // Narration & Voice
  private narrationBarEl: HTMLElement;
  private narrationSpeakerEl: HTMLElement;
  private narrationTextEl: HTMLElement;
  private voiceToggleBtn: HTMLElement;
  public onVoiceToggle: ((enabled: boolean) => void) | null = null;
  private notificationTimeout: any = null;

  // Camera View Badge (GTA 5 Style [V])
  private cameraViewBadgeEl: HTMLElement;
  private viewBadgeTimeout: any = null;

  constructor() {
    this.missionTrackerEl = document.getElementById('mission-tracker')!;
    this.missionBadgeEl = document.getElementById('mission-badge')!;
    this.missionTitleEl = document.getElementById('mission-title')!;
    this.missionObjTextEl = document.getElementById('mission-objective-text')!;
    this.missionDistanceEl = document.getElementById('mission-distance')!;
    this.missionSubObjEl = document.getElementById('mission-sub-objective')!;

    this.healthBarFill = document.getElementById('health-bar-fill')!;
    this.healthNum = document.getElementById('health-num')!;
    this.staminaBarFill = document.getElementById('stamina-bar-fill')!;
    this.staminaNum = document.getElementById('stamina-num')!;

    this.playerCashEl = document.getElementById('player-cash')!;
    this.gameClockEl = document.getElementById('game-clock')!;
    this.wantedStars = Array.from(document.querySelectorAll('#wanted-stars .star'));

    this.weaponDisplayEl = document.getElementById('weapon-display')!;
    this.weaponNameEl = document.getElementById('weapon-name')!;
    this.ammoClipEl = document.getElementById('ammo-clip')!;
    this.ammoReserveEl = document.getElementById('ammo-reserve')!;

    this.vehicleSpeedoEl = document.getElementById('vehicle-speedo')!;
    this.vehicleModelEl = document.getElementById('vehicle-model')!;
    this.speedNumberEl = document.getElementById('speed-number')!;
    this.gearValEl = document.getElementById('gear-val')!;

    this.interactionPromptEl = document.getElementById('interaction-prompt')!;
    this.promptKeyEl = document.getElementById('prompt-key')!;
    this.promptLabelEl = document.getElementById('prompt-label')!;
    this.districtLabelEl = document.getElementById('minimap-district-label');

    this.crosshairEl = document.getElementById('crosshair')!;
    this.cameraViewBadgeEl = document.getElementById('camera-view-badge')!;

    this.dialogueBoxEl = document.getElementById('dialogue-box')!;
    this.dialogueSpeakerEl = document.getElementById('dialogue-speaker')!;
    this.dialogueContentEl = document.getElementById('dialogue-content')!;
    this.dialogueOptionsEl = document.getElementById('dialogue-options')!;

    this.evidenceModalEl = document.getElementById('evidence-modal')!;
    this.evidenceTitleEl = document.querySelector('.evidence-title')!;
    this.evidenceCaptionEl = document.querySelector('.evidence-caption')!;
    this.photoCanvas = document.getElementById('photo-canvas') as HTMLCanvasElement;
    this.continueMissionBtn = document.getElementById('continue-mission-btn')!;
    this.closeEvidenceBtn = document.getElementById('close-evidence-btn')!;

    this.missionResultBannerEl = document.getElementById('mission-result-banner')!;
    this.resultContinueBtn = document.getElementById('result-continue-btn')!;
    this.resultRetryBtn = document.getElementById('result-retry-btn');

    this.controlsHelpEl = document.getElementById('controls-help')!;
    this.closeControlsBtn = document.getElementById('close-controls-btn')!;

    this.wastedScreenEl = document.getElementById('wasted-screen')!;
    this.wastedFeeEl = document.getElementById('wasted-fee-amount')!;
    this.wastedProgressBarEl = document.getElementById('wasted-progress-bar')!;

    this.minimapCanvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
    this.minimapCtx = this.minimapCanvas.getContext('2d')!;
    this.compassLabelEl = document.getElementById('minimap-compass-label');

    this.narrationBarEl = document.getElementById('narration-bar')!;
    this.narrationSpeakerEl = document.getElementById('narration-speaker')!;
    this.narrationTextEl = document.getElementById('narration-text')!;
    this.voiceToggleBtn = document.getElementById('voice-toggle-btn')!;

    this.setupListeners();
    this.renderHarborPhoto();
  }

  private setupListeners(): void {
    this.closeControlsBtn.addEventListener('click', () => {
      this.hideControls();
    });

    this.closeEvidenceBtn.addEventListener('click', () => {
      this.hideEvidence();
    });

    if (this.voiceToggleBtn) {
      this.voiceToggleBtn.addEventListener('click', () => {
        const isMuted = this.voiceToggleBtn.classList.toggle('muted');
        const enabled = !isMuted;
        this.voiceToggleBtn.innerText = enabled ? 'VOICE: ON' : 'VOICE: OFF';
        if (this.onVoiceToggle) {
          this.onVoiceToggle(enabled);
        }
      });
    }
  }

  public update(
    player: Player,
    activeVehicle: Vehicle | null,
    missionMgr: MissionManager,
    world: World,
    lighting: CityLighting,
    interactionText: string | null = null,
    interactionKey: string = 'E',
    cameraYaw?: number
  ): void {
    // 1. Health & Stamina
    const hpPercent = Math.max(0, Math.min(100, (player.health / player.maxHealth) * 100));
    const hpRounded = Math.round(player.health);
    if (this.hudCache.hpPct !== hpPercent) {
      this.hudCache.hpPct = hpPercent;
      this.healthBarFill.style.width = `${hpPercent}%`;
    }
    if (this.hudCache.hp !== hpRounded) {
      this.hudCache.hp = hpRounded;
      this.healthNum.innerText = `${hpRounded}`;
    }
    const isDanger = hpPercent < 25;
    if (this.hudCache.hpDanger !== isDanger) {
      this.hudCache.hpDanger = isDanger;
      this.healthBarFill.classList.toggle('danger', isDanger);
    }

    const stamPercent = Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100));
    const stamRounded = Math.round(player.stamina);
    if (this.hudCache.stamPct !== stamPercent) {
      this.hudCache.stamPct = stamPercent;
      this.staminaBarFill.style.width = `${stamPercent}%`;
    }
    if (this.hudCache.stam !== stamRounded) {
      this.hudCache.stam = stamRounded;
      this.staminaNum.innerText = `${stamRounded}`;
    }

    // 2. Cash & Clock
    if (this.hudCache.cash !== player.cash) {
      this.hudCache.cash = player.cash;
      this.playerCashEl.innerText = `${player.cash}`;
    }
    const timeStr = lighting.getTimeString();
    if (this.hudCache.clock !== timeStr) {
      this.hudCache.clock = timeStr;
      this.gameClockEl.innerText = timeStr;
    }

    // 3. Weapon / Vehicle HUD
    const inVeh = Boolean(activeVehicle);
    if (this.hudCache.inVeh !== inVeh) {
      this.hudCache.inVeh = inVeh;
      this.vehicleSpeedoEl.classList.toggle('hidden', !inVeh);
      this.weaponDisplayEl.classList.toggle('hidden', inVeh);
    }
    if (activeVehicle) {
      if (this.hudCache.aiming !== false) {
        this.hudCache.aiming = false;
        this.crosshairEl.classList.add('hidden');
      }
      const mph = activeVehicle.getSpeedMPH();
      if (this.hudCache.mph !== mph) {
        this.hudCache.mph = mph;
        this.speedNumberEl.innerText = `${mph}`;
      }
      const vName = activeVehicle.config.name;
      if (this.hudCache.vName !== vName) {
        this.hudCache.vName = vName;
        this.vehicleModelEl.innerText = vName;
      }

      let gear = 1;
      if (mph > 45) gear = 4;
      else if (mph > 28) gear = 3;
      else if (mph > 12) gear = 2;
      if (this.hudCache.gear !== gear) {
        this.hudCache.gear = gear;
        this.gearValEl.innerText = `${gear}`;
      }
    } else {
      const wName = player.currentWeaponName;
      if (this.hudCache.wName !== wName) {
        this.hudCache.wName = wName;
        this.weaponNameEl.innerText = wName;
      }
      const clipStr = player.currentWeapon === 'unarmed' ? '--' : `${player.activeClip}`;
      const resStr = player.currentWeapon === 'unarmed' ? '--' : `${player.activeReserve}`;
      if (this.hudCache.clip !== clipStr) {
        this.hudCache.clip = clipStr;
        this.ammoClipEl.innerText = clipStr;
      }
      if (this.hudCache.res !== resStr) {
        this.hudCache.res = resStr;
        this.ammoReserveEl.innerText = resStr;
      }

      // Crosshair when aiming
      const aiming = cameraIsAiming(player);
      if (this.hudCache.aiming !== aiming) {
        this.hudCache.aiming = aiming;
        this.crosshairEl.classList.toggle('hidden', !aiming);
      }
    }

    // 4. Mission Tracker
    const hasMission = Boolean(missionMgr.isMissionActive && missionMgr.currentMission);
    if (this.hudCache.hasMission !== hasMission) {
      this.hudCache.hasMission = hasMission;
      this.missionTrackerEl.classList.toggle('hidden', !hasMission);
    }
    if (hasMission && missionMgr.currentMission) {
      const mCat = missionMgr.currentMission.category;
      const mTitle = missionMgr.currentMission.title;
      if (this.hudCache.mCat !== mCat) {
        this.hudCache.mCat = mCat;
        this.missionBadgeEl.innerText = mCat;
      }
      if (this.hudCache.mTitle !== mTitle) {
        this.hudCache.mTitle = mTitle;
        this.missionTitleEl.innerText = mTitle;
      }

      const obj = missionMgr.getCurrentObjective();
      if (obj) {
        if (this.hudCache.mObj !== obj.description) {
          this.hudCache.mObj = obj.description;
          this.missionObjTextEl.innerText = obj.description;
        }
        const dist = missionMgr.getDistanceToObjective(player.position);
        const hasDist = dist !== null;
        if (this.hudCache.hasDist !== hasDist) {
          this.hudCache.hasDist = hasDist;
          this.missionSubObjEl.classList.toggle('hidden', !hasDist);
        }
        if (dist !== null && this.hudCache.mDist !== dist) {
          this.hudCache.mDist = dist;
          this.missionDistanceEl.innerText = `${dist}m`;
        }
      }
    }

    // 5. Interaction Prompt
    const promptKey = interactionText ? interactionKey : null;
    const promptMsg = interactionText || null;
    if (this.hudCache.promptKey !== promptKey || this.hudCache.promptMsg !== promptMsg) {
      this.hudCache.promptKey = promptKey;
      this.hudCache.promptMsg = promptMsg;
      if (promptMsg) {
        this.interactionPromptEl.classList.remove('hidden');
        this.promptKeyEl.innerText = promptKey!;
        this.promptLabelEl.innerHTML = `<span id="prompt-desc">${promptMsg}</span>`;
      } else {
        this.interactionPromptEl.classList.add('hidden');
      }
    }

    // Update Minimap District Label
    if (this.districtLabelEl) {
      const district = World.getDistrictName(player.position.x, player.position.z);
      if (this.hudCache.district !== district) {
        this.hudCache.district = district;
        this.districtLabelEl.innerText = district;
      }
    }

    // 6. Draw Minimap Radar (throttled to ~30 Hz for smooth GTA V-style damped rotation)
    const nowMs = performance.now();
    const dtMs = this.lastMinimapDrawMs > 0 ? Math.min(100, nowMs - this.lastMinimapDrawMs) : 16;
    if (this.lastMinimapDrawMs === 0 || nowMs - this.lastMinimapDrawMs >= 33) {
      this.lastMinimapDrawMs = nowMs;
      this.renderMinimap(player, activeVehicle, missionMgr, world, cameraYaw, dtMs / 1000);
    }
  }

  private renderMinimap(
    player: Player,
    activeVehicle: Vehicle | null,
    missionMgr: MissionManager,
    world: World,
    cameraYaw?: number,
    dt: number = 0.033
  ): void {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;
    const pivotX = w / 2;
    const pivotY = h * 0.62; // GTA V forward-biased pivot so more road ahead is visible

    // Clear with dark surface background
    ctx.fillStyle = '#101419';
    ctx.fillRect(0, 0, w, h);

    const playerPos = player.position;
    const heading = activeVehicle ? activeVehicle.heading : player.heading;

    // GTA V rotation model:
    // - On foot: follow camera yaw (so WASD strafing/dodging never whips the map).
    // - In vehicle: smoothly align with the vehicle heading (faces -Z at heading 0).
    // Canvas world-to-screen mapping puts camera forward (-sin(y), -cos(y)) at UP (0, -1)
    // when rotating by +y.
    const targetRot = activeVehicle
      ? activeVehicle.heading
      : cameraYaw !== undefined
        ? cameraYaw
        : player.heading - Math.PI;

    if (this.smoothRadarRot === null) {
      this.smoothRadarRot = targetRot;
    } else {
      // Shortest-angle exponential damping (glides smoothly instead of snapping)
      const diff = Math.atan2(
        Math.sin(targetRot - this.smoothRadarRot),
        Math.cos(targetRot - this.smoothRadarRot)
      );
      this.smoothRadarRot += diff * (1 - Math.exp(-7.5 * dt));
    }
    const mapRot = this.smoothRadarRot;

    // Dynamic speed-based zoom (GTA V style: zooms out smoothly as you drive faster)
    const speedMph = activeVehicle ? activeVehicle.getSpeedMPH() : 0;
    const targetZoom = activeVehicle
      ? Math.max(0.55, 0.85 - Math.min(speedMph, 65) * 0.0046)
      : 0.85;
    this.smoothRadarZoom += (targetZoom - this.smoothRadarZoom) * (1 - Math.exp(-4.0 * dt));

    // Player/vehicle arrow angle inside the rotated radar frame
    const arrowRotation = activeVehicle
      ? mapRot - heading
      : mapRot + (Math.PI - heading);

    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(mapRot);

    // If inside Lena's Apartment interior
    if (playerPos.x > 250 && playerPos.z < -250) {
      const aptZoom = 5.5; // High-detail room zoom
      const rx = (300 - 5 - playerPos.x) * aptZoom;
      const rz = (-300 - 4 - playerPos.z) * aptZoom;

      // Floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(rx, rz, 10 * aptZoom, 8 * aptZoom);

      // Walls
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(rx, rz, 10 * aptZoom, 8 * aptZoom);

      // Living Room Persian Rug
      const rugX = (300 - 2.1 - playerPos.x) * aptZoom;
      const rugZ = (-300 - 1.6 - playerPos.z) * aptZoom;
      ctx.fillStyle = '#831843';
      ctx.fillRect(rugX, rugZ, 4.2 * aptZoom, 3.2 * aptZoom);

      // Investigation Desk
      const dx = (297.2 - playerPos.x) * aptZoom;
      const dz = (-302.2 - playerPos.z) * aptZoom;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(dx - 1.2 * aptZoom, dz - 0.65 * aptZoom, 2.4 * aptZoom, 1.3 * aptZoom);

      // Bed
      const bx = (303.4 - playerPos.x) * aptZoom;
      const bz = (-301.8 - playerPos.z) * aptZoom;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx - 1.1 * aptZoom, bz - 0.8 * aptZoom, 2.2 * aptZoom, 1.6 * aptZoom);

      // Entrance Door
      const doorX = (300 - playerPos.x) * aptZoom;
      const doorZ = (-296 - playerPos.z) * aptZoom;
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(doorX - 0.7 * aptZoom, doorZ);
      ctx.lineTo(doorX + 0.7 * aptZoom, doorZ);
      ctx.stroke();

      // GPS Guidance Line to Objective inside room
      const currentObj = missionMgr.getCurrentObjective();
      if (currentObj && currentObj.targetPosition) {
        const ox = (currentObj.targetPosition.x - playerPos.x) * aptZoom;
        const oz = (currentObj.targetPosition.z - playerPos.z) * aptZoom;

        ctx.strokeStyle = '#e58e26';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ox, oz);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#e58e26';
        ctx.beginPath();
        ctx.arc(ox, oz, 5.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    } else {
      const zoom = this.smoothRadarZoom; // Pixels per world meter (speed-scaled)

      // Draw Roads
      ctx.strokeStyle = '#2d3748';
      world.roads.forEach(road => {
        const x1 = (road.x1 - playerPos.x) * zoom;
        const z1 = (road.z1 - playerPos.z) * zoom;
        const x2 = (road.x2 - playerPos.x) * zoom;
        const z2 = (road.z2 - playerPos.z) * zoom;

        ctx.lineWidth = road.width * zoom;
        ctx.beginPath();
        ctx.moveTo(x1, z1);
        ctx.lineTo(x2, z2);
        ctx.stroke();
      });

      // Draw Buildings
      ctx.fillStyle = '#1c2430';
      world.buildingRects.forEach(b => {
        const bx = (b.x - b.w / 2 - playerPos.x) * zoom;
        const bz = (b.z - b.d / 2 - playerPos.z) * zoom;
        ctx.fillRect(bx, bz, b.w * zoom, b.d * zoom);
      });

      // Draw Mission Objective Waypoint & GPS Route
      const currentObj = missionMgr.getCurrentObjective();
      if (currentObj && currentObj.targetPosition) {
        const ox = (currentObj.targetPosition.x - playerPos.x) * zoom;
        const oz = (currentObj.targetPosition.z - playerPos.z) * zoom;

        // Draw dashed GPS guidance line from player to waypoint
        ctx.strokeStyle = '#e58e26';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ox, oz);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw diamond waypoint
        ctx.fillStyle = '#e58e26'; // Amber mission icon
        ctx.beginPath();
        ctx.arc(ox, oz, 5.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.restore();

    // Draw Player Blip (Forward-biased navigation arrow rotating relative to radar)
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(arrowRotation);
    ctx.fillStyle = '#38bdf8'; // Cyan player arrow
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(-5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Update orbiting "N" compass badge along minimap perimeter (true global North)
    if (this.compassLabelEl) {
      const nx = Math.sin(mapRot);
      const ny = -Math.cos(mapRot);
      const halfW = w / 2 - 14;
      const halfH = h / 2 - 14;
      const scale = Math.min(
        Math.abs(nx) > 0.001 ? halfW / Math.abs(nx) : Infinity,
        Math.abs(ny) > 0.001 ? halfH / Math.abs(ny) : Infinity
      );
      const cx = Math.round(w / 2 + nx * scale);
      const cy = Math.round(h / 2 + ny * scale);
      this.compassLabelEl.style.left = `${cx}px`;
      this.compassLabelEl.style.top = `${cy}px`;
      this.compassLabelEl.style.transform = 'translate(-50%, -50%)';
    }

    // Border ring
    ctx.strokeStyle = '#30353a';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  }

  // Draw harbor noir photo on canvas
  private renderHarborPhoto(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Monochrome night scene
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Water & dock reflection
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    // Pier crane & containers
    ctx.fillStyle = '#334155';
    ctx.fillRect(30, 80, 70, 90);
    ctx.fillRect(120, 100, 80, 70);

    // Harbor crane truss
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(280, 170);
    ctx.lineTo(340, 40);
    ctx.lineTo(380, 170);
    ctx.stroke();

    // Silhouette of Lena Voss
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(170, 120, 6, 0, Math.PI * 2); // head
    ctx.fill();
    ctx.fillRect(166, 126, 8, 26); // body

    // Silhouette of Contact in trench coat
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(205, 118, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(199, 125, 12, 30);

    // Photographic timestamp in corner
    ctx.fillStyle = '#f59e0b';
    ctx.font = '11px monospace';
    ctx.fillText('09-09 23:41 PIER 19 [CAM-B]', 16, 26);
  }

  // Dialogue Methods
  public showDialogue(speaker: string, text: string): void {
    this.dialogueBoxEl.classList.remove('hidden');
    this.dialogueSpeakerEl.innerText = speaker;
    this.dialogueContentEl.innerText = text;
  }

  public hideDialogue(): void {
    this.dialogueBoxEl.classList.add('hidden');
  }

  // Narration Methods
  public showNarration(speaker: string, text: string): void {
    if (!this.narrationBarEl) return;
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }
    this.narrationBarEl.classList.remove('hidden');
    this.narrationSpeakerEl.innerText = speaker;
    this.narrationTextEl.innerText = `"${text}"`;
  }

  public showNotification(text: string): void {
    this.showNarration('DEV CONSOLE', text);
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
    }
    this.notificationTimeout = setTimeout(() => {
      // Only hide if this notification is still the one on screen.
      if (this.narrationTextEl.innerText === `"${text}"`) {
        this.hideNarration();
      }
    }, 2800);
  }

  public hideNarration(): void {
    if (!this.narrationBarEl) return;
    if (this.notificationTimeout) {
      clearTimeout(this.notificationTimeout);
      this.notificationTimeout = null;
    }
    this.narrationBarEl.classList.add('hidden');
  }

  public showViewModeBadge(text: string): void {
    if (!this.cameraViewBadgeEl) return;
    this.cameraViewBadgeEl.innerText = text;
    this.cameraViewBadgeEl.classList.remove('hidden');
    if (this.viewBadgeTimeout) {
      clearTimeout(this.viewBadgeTimeout);
    }
    this.viewBadgeTimeout = setTimeout(() => {
      this.cameraViewBadgeEl.classList.add('hidden');
    }, 1600);
  }

  // Evidence Modal
  public showEvidence(
    typeOrCb?: 'photo' | 'manifest' | 'meridian_zoning' | 'contractor_payoff' | 'black_ledger_wire' | string | (() => void),
    onContinue?: () => void
  ): void {
    let type: string = 'photo';
    let cb = onContinue;
    if (typeof typeOrCb === 'function') {
      cb = typeOrCb;
      type = 'photo';
    } else if (typeOrCb) {
      type = typeOrCb;
    }

    if (
      type === 'm24_betrayal_jonah' ||
      type === 'm24_betrayal_nora' ||
      type === 'm24_betrayal_ward' ||
      type === 'm24_betrayal_mara'
    ) {
      const info: Record<string, { traitor: string; source: string; motive: string }> = {
        m24_betrayal_jonah: {
          traitor: 'JONAH REYES',
          source: 'SOUTH-SIDE GARAGE LINE',
          motive: 'EXTORTION LEVERAGE ON GARAGE'
        },
        m24_betrayal_nora: {
          traitor: 'NORA KESS',
          source: 'VSS BACKDOOR RELAY KEY',
          motive: 'FAMILY FILE COERCION BY CROSS'
        },
        m24_betrayal_ward: {
          traitor: 'DET. ELIAS WARD',
          source: 'VCPD INTERNAL BADGE LOG',
          motive: 'DEPARTMENTAL TRACE BY HARLAN'
        },
        m24_betrayal_mara: {
          traitor: 'MARA VALE',
          source: 'PRESS DESK SECURE LINE',
          motive: 'LEGAL BLACKMAIL / SHUTDOWN'
        }
      };
      const t = info[type];
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: COMPROMISED REDWATER RELAY LOG';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Leak Origin:</strong> ${t.traitor} (${t.source}) &bull; <strong>Lena Voss:</strong> Tracker Offline<br>
        <em>Timestamped relay dump confirms the Redwater vault operation was burned five minutes before Kaleb arrived. Lena's earpiece was crushed near the south blast door — zero outgoing pings remain.</em>
      `;
      this.renderM24BetrayalLogModal(t.traitor, t.source, t.motive);
      this.continueMissionBtn.innerText = 'POCKET TRACKER & ESCAPE REDWATER';
    } else if (type === 'm29_ledger_terminal') {
      this.evidenceTitleEl.innerText = 'BLACK LEDGER UNLOCKED: CHOOSE THE FATE OF VESPERA';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Archive Status:</strong> 100% Decrypted (Tier-0 Master Key Active) &bull; <strong>Location:</strong> City Hall Plaza<br>
        <em>Every signature, payoff, and cover-up in Vespera City lies open on the podium terminal. Press <strong>[1–5]</strong> after closing to lock in the ending of <strong>NEON ASHES</strong>.</em>
      `;
      this.renderM29LedgerTerminalModal();
      this.continueMissionBtn.innerText = 'PROCEED TO FINAL DECISION [1–5]';
    } else if (
      type === 'm28_keycard_kill' ||
      type === 'm28_keycard_expose' ||
      type === 'm28_keycard_leverage'
    ) {
      const fates: Record<string, { stamp: string; accent: string; caption: string }> = {
        m28_keycard_kill: {
          stamp: 'CROSS ELIMINATED',
          accent: '#ef4444',
          caption: `<strong>Verdict:</strong> Executed at Silver Coast Hangar &bull; <strong>Clearance:</strong> Master Tier-0<br><em>Kaleb pulled the trigger and lifted the titanium keycard off Damien Cross's overcoat. The final gate to the Black Ledger is open — at a cost Kaleb won't forget.</em>`
        },
        m28_keycard_expose: {
          stamp: 'EXPOSED PUBLICLY',
          accent: '#38bdf8',
          caption: `<strong>Verdict:</strong> Exposed Under Real Name &bull; <strong>Clearance:</strong> Master Tier-0<br><em>Every Directorate signature and offshore wire linked to Damien Cross is now in Mara's queue. Cross surrendered his titanium keycard without another shot fired.</em>`
        },
        m28_keycard_leverage: {
          stamp: 'UNDER LEVERAGE',
          accent: '#f59e0b',
          caption: `<strong>Verdict:</strong> Coerced Witness &bull; <strong>Clearance:</strong> Master Tier-0<br><em>With dead-man switches armed over Cross's entire history, he turned over his keycard and agreed to point straight at Chief Harlan and the Directorate board.</em>`
        }
      };
      const f = fates[type];
      this.evidenceTitleEl.innerText = "KEYCARD SECURED: DAMIEN CROSS'S TIER-0 ARCHIVE KEY";
      this.evidenceCaptionEl.innerHTML = f.caption;
      this.renderM28KeycardModal(f.stamp, f.accent);
      this.continueMissionBtn.innerText = 'TAKE KEYCARD — PROCEED TO M29';
    } else if (type === 'm26_heist_blueprint') {
      this.evidenceTitleEl.innerText = 'OPERATION PLAN: NORTH HEIGHTS CAPITAL TOWER BLUEPRINT';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Target:</strong> Archive Core Terminal &bull; <strong>Team:</strong> Kaleb, Lena, Mara &amp; Nora<br>
        <em>Architectural sweep of the North Heights lobby. Choose one entry vector: <strong>[1] Nora Hack</strong> (silent bypass), <strong>[2] Ward Support</strong> (health + reserve ammo), or <strong>[3] Direct Assault</strong> (shotgun + shells).</em>
      `;
      this.renderM26HeistBlueprintModal();
      this.continueMissionBtn.innerText = 'LOCK PLAN & SELECT APPROACH';
    } else if (type === 'm27_archive_core') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: COMPLETE BLACK LEDGER CORE INDEX';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Origin:</strong> North Heights Capital Tower Vault &bull; <strong>Encryption:</strong> 94% Unlocked<br>
        <em>Master index connecting shell properties, Marrow Syndicate protection ledgers, VCPD payoffs, and VSS surveillance contracts. Only Damien Cross holds the final hardware keycard.</em>
      `;
      this.renderM27ArchiveCoreModal();
      this.continueMissionBtn.innerText = 'SECURE CORE INDEX & ESCAPE TOWER';
    } else if (type === 'm17_traced_message') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: SPOOFED MESSAGE TRACE ("STOP LOOKING")';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Message:</strong> "Stop looking for me." &bull; <strong>Verified By:</strong> Nora Kess (Kess Signal Loft)<br>
        <em>Carrier metadata confirms Lena's SMS was bounced through a coerced relay at Silver Coast with an active VSS transponder ping behind it. She didn't send it willingly.</em>
      `;
      this.renderCompactDossierModal(
        'SIGNAL TRACE // COERCED TRANSMISSION',
        [
          'TEXT    : "STOP LOOKING FOR ME."',
          'BOUNCE  : SILVER COAST RELAY NODE',
          'FLAG    : VSS DURESS PING DETECTED',
          'VERDICT : LENA FORCED TO TRANSMIT'
        ],
        'COERCED SMS',
        '#2dd4bf'
      );
      this.continueMissionBtn.innerText = 'CONFIRM TRACE WITH NORA KESS';
    } else if (type === 'm25_adrian_recording') {
      this.evidenceTitleEl.innerText = "AUDIO RECOVERED: ADRIAN VOSS'S HIDDEN RECORDING";
      this.evidenceCaptionEl.innerHTML = `
        <strong>Location:</strong> Adrian's Auto Repair Workbench &bull; <strong>Tape ID:</strong> AV-LAST-00<br>
        <em>Scratchy magnetic cassette taped beneath the oil tray. Adrian warns Kaleb against chasing revenge through the same dark network that consumed him: "Do not become me."</em>
      `;
      this.renderAdrianRecordingModal();
      this.continueMissionBtn.innerText = 'STOP TAPE & BEGIN ACT V';
    } else if (
      type === 'm30_epilogue_release_all' ||
      type === 'm30_epilogue_selected' ||
      type === 'm30_epilogue_authorities' ||
      type === 'm30_epilogue_sell' ||
      type === 'm30_epilogue_destroy'
    ) {
      const endings: Record<string, { title: string; stamp: string; accent: string; caption: string; lines: string[] }> = {
        m30_epilogue_release_all: {
          title: 'NEON ASHES COMPLETE (M30): RELEASE EVERYTHING',
          stamp: 'ALL SECRETS OUT',
          accent: '#34d399',
          caption: `<strong>Ending:</strong> Full Archive Released &bull; <strong>Status:</strong> Directorate Collapsed<br><em>Kaleb and Mara dumped the entire unredacted Black Ledger across Aurelia. Vespera City trembled — painful truth, zero shadows left.</em>`,
          lines: [
            'M29 DECISION   : RELEASE EVERYTHING',
            'DIRECTORATE    : EXPOSED & COLLAPSED',
            'VESPERA CITY   : REBUILDING IN LIGHT',
            'CAMPAIGN       : M01–M30 COMPLETE'
          ]
        },
        m30_epilogue_selected: {
          title: 'NEON ASHES COMPLETE (M30): CONTROLLED DISCLOSURE',
          stamp: 'SCALPEL JUSTICE',
          accent: '#38bdf8',
          caption: `<strong>Ending:</strong> Selected Evidence Released &bull; <strong>Status:</strong> Innocent Shielded<br><em>Only the guilty fell. Kaleb and Nora filtered innocent collateral out of the archive before handing the rest to the press.</em>`,
          lines: [
            'M29 DECISION   : SELECTED EVIDENCE',
            'INNOCENTS      : PROTECTED FROM FALLOUT',
            'HARLAN & CROSS : ANSWERED FOR CRIMES',
            'CAMPAIGN       : M01–M30 COMPLETE'
          ]
        },
        m30_epilogue_authorities: {
          title: 'NEON ASHES COMPLETE (M30): BY THE BOOK',
          stamp: 'FEDERAL CUSTODY',
          accent: '#60a5fa',
          caption: `<strong>Ending:</strong> Delivered to Authorities &bull; <strong>Status:</strong> Tribunals Underway<br><em>Detective Ward sealed the chain of custody. Federal indictments cleared Adrian Voss's name inside a real courtroom.</em>`,
          lines: [
            'M29 DECISION   : GIVEN TO AUTHORITIES',
            'ADRIAN VOSS    : OFFICIALLY EXONERATED',
            'WARD & IA      : CLEANED VCPD COMMAND',
            'CAMPAIGN       : M01–M30 COMPLETE'
          ]
        },
        m30_epilogue_sell: {
          title: 'NEON ASHES COMPLETE (M30): BLOOD MONEY',
          stamp: 'SILENT EMPIRE',
          accent: '#f59e0b',
          caption: `<strong>Ending:</strong> Archive Sold &bull; <strong>Status:</strong> The Cycle Continues<br><em>Kaleb cashed out and bought Lena's safety — leaving Vespera's darkest engine running under a new owner.</em>`,
          lines: [
            'M29 DECISION   : SOLD THE ARCHIVE',
            'KALEB & LENA   : SET FOR LIFE',
            'THE LEDGER     : CHANGED HANDS',
            'CAMPAIGN       : M01–M30 COMPLETE'
          ]
        },
        m30_epilogue_destroy: {
          title: 'NEON ASHES COMPLETE (M30): ASHES TO ASHES',
          stamp: 'ARCHIVE ERASED',
          accent: '#ef4444',
          caption: `<strong>Ending:</strong> Archive Destroyed &bull; <strong>Status:</strong> Free of Ghosts<br><em>Heeding Adrian's warning, Kaleb burned the Black Ledger so nobody could ever wield it again. Vespera wakes up with a blank page.</em>`,
          lines: [
            'M29 DECISION   : DESTROYED ARCHIVE',
            'BLACK LEDGER   : WIPED PERMANENTLY',
            'ADRIAN WARNING : HEEDED AT LAST',
            'CAMPAIGN       : M01–M30 COMPLETE'
          ]
        }
      };
      const e = endings[type];
      this.evidenceTitleEl.innerText = e.title;
      this.evidenceCaptionEl.innerHTML = e.caption;
      this.renderVesperaChronicleFinale('VESPERA CHRONICLE // M30 FINAL EDITION', e.stamp, e.accent, e.lines);
      this.continueMissionBtn.innerText = 'STEP INTO THE DAWN';
    } else if (type === 'j03_extortion_invoice') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: FORGED GARAGE EXTORTION INVOICE';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Issued By:</strong> Harborline Towing &amp; Security LLC &bull; <strong>Target:</strong> Adrian's Auto Repair<br>
        <em>A carbon-copy shakedown bill dropped by the ambush crew. Weekly "protection" dues routed to an old Marrow Syndicate shell account — confirming Jonah wasn't behind on honest debt.</em>
      `;
      this.renderJ03ExtortionInvoice();
      this.continueMissionBtn.innerText = 'CONFISCATE INVOICE & TALK TO JONAH';
    } else if (type === 'n01_vss_manifest') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: VSS SURVEILLANCE NODE MANIFEST';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Source:</strong> Nora Kess Encrypted Transceiver &bull; <strong>Network:</strong> Vespera Strategic Security<br>
        <em>Internal relay map recovered from West Industrial. Highlights four covert monitoring nodes feeding license-plate and audio logs straight to North Heights — proof VSS answers to the Directorate.</em>
      `;
      this.renderN01VSSManifest();
      this.continueMissionBtn.innerText = 'RETURN HARDWARE TO NORA KESS';
    } else if (type === 'ma02_spiked_proof') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: KILLED CHRONICLE GALLEY PROOF';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Publication:</strong> The Vespera Chronicle (Night Desk) &bull; <strong>Author:</strong> Mara Vale<br>
        <em>Stamped "KILLED" hours before print. Handwritten margin notes confirm managing editor E. Thorne received an Apex Land Holdings retainer to bury the Southside housing seizure expos&eacute;.</em>
      `;
      this.renderMA02SpikedProof();
      this.continueMissionBtn.innerText = 'TAKE PROOFS TO VBN RELAY';
    } else if (type === 'ma03_burner_list') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: SPOOFED WITNESS THREAT LOG';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Source:</strong> Silver Coast Relay Substation &bull; <strong>Billing Code:</strong> APEX-PR-077<br>
        <em>Automated intimidation calls routed through hijacked relay lines to silence four Southside residents who spoke on the record to Mara Vale.</em>
      `;
      this.renderMA03BurnerList();
      this.continueMissionBtn.innerText = 'RETURN LOG TO MARA VALE';
    } else if (type === 'ma04_morning_edition_anonymous' || type === 'ma04_morning_edition_named') {
      const isNamed = type === 'ma04_morning_edition_named';
      this.evidenceTitleEl.innerText = isNamed
        ? 'PUBLISHED: MORNING EDITION (FULL ATTRIBUTION)'
        : 'PUBLISHED: MORNING EDITION (PROTECTED SOURCES)';
      this.evidenceCaptionEl.innerHTML = isNamed
        ? `<strong>Byline:</strong> Mara Vale &bull; <strong>Status:</strong> Front Page Live<br><em>With full attribution beside Mara's own name, the DA opened a formal grand jury within hours. Editor E. Thorne resigned before noon.</em>`
        : `<strong>Byline:</strong> Mara Vale &bull; <strong>Status:</strong> Front Page Live<br><em>Every innocent resident remained shielded while Apex billing code APEX-PR-077 went public across Aurelia. Editor E. Thorne resigned before noon.</em>`;
      this.renderVesperaChronicleFinale(
        'VESPERA CHRONICLE // MARA ARC FINALE',
        isNamed ? 'ON THE RECORD' : 'SOURCES SHIELDED',
        isNamed ? '#f59e0b' : '#34d399',
        [
          'STORY          : SOUTHSIDE HOUSING SEIZURE',
          isNamed ? 'WITNESSES      : NAMED UNDER OATH' : 'WITNESSES      : ANONYMOUS & SAFE',
          'EDITOR THORNE  : RESIGNED BEFORE NOON',
          'MARA VALE ARC  : MA01–MA04 COMPLETE'
        ],
        'EDITOR RESIGNS OVER HOUSING SCANDAL'
      );
      this.continueMissionBtn.innerText = 'DEBRIEF MARA VALE';
    } else if (type === 'n02_cloned_badge') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: CLONED VSS CREDENTIAL AUDIT LOG';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Credential:</strong> KESS-N-0419 (Level 4 Systems Architect) &bull; <strong>Anomaly:</strong> Dual-Session Spoof<br>
        <em>Four midnight entries logged under Nora Kess's private key while her physical badge remained offline at the loft — all proxied through North Heights.</em>
      `;
      this.renderN02ClonedBadge();
      this.continueMissionBtn.innerText = 'EVADE SECURITY CORDON';
    } else if (type === 'n03_dragnet_blackbox') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: DRAGNET BLACK BOX TELEMETRY';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Firmware:</strong> NK-DRAGNET-v2.4 &bull; <strong>Author Hash:</strong> N. Kess (Original Build)<br>
        <em>Cold-storage hardware pulled from Redwater Vault. Proves VSS repurposed Nora's municipal traffic/audio engine to flag both Adrian and Lena Voss.</em>
      `;
      this.renderN03DragnetBlackBox();
      this.continueMissionBtn.innerText = 'DELIVER BLACK BOX TO NORA';
    } else if (type === 'n04_purge_console') {
      this.evidenceTitleEl.innerText = 'PURGE CONSOLE: SELECT DRAGNET SHUTDOWN PROTOCOL';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Target:</strong> NK-DRAGNET-v2.4 Core &amp; Author Hash &bull; <strong>Location:</strong> Kess Signal Loft<br>
        <em>The wipe team failed to seize the drive. Close this console and press <strong>[1]</strong> to erase Nora's identity so she walks free, or <strong>[2]</strong> to mirror the signed core straight to Internal Affairs.</em>
      `;
      this.renderN04PurgeConsole();
      this.continueMissionBtn.innerText = 'PROCEED TO FINAL PROTOCOL [1–2]';
    } else if (type === 'w02_chain_ledger') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: PRECINCT 09 CHAIN-OF-CUSTODY LEDGER';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Department:</strong> VCPD Internal Affairs &bull; <strong>Precinct:</strong> 09 Evidence Annex<br>
        <em>Tampered sign-out sheets showing seized syndicate cash and witness tapes removed by Sgt. R. Bell under a command override from Chief M. Harlan.</em>
      `;
      this.renderW02ChainLedger();
      this.continueMissionBtn.innerText = 'RETURN LEDGER TO DET. WARD';
    } else if (type === 'w03_informant_affidavit') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: SWORN DISPATCH AFFIDAVIT';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Deponent:</strong> Former Dispatcher E. Navarro (19 yrs VCPD) &bull; <strong>Case:</strong> IA-09-HARBOR<br>
        <em>Signed under penalty of perjury. Confirms Chief Harlan ordered every Eastline and Harbor unit to stand down during the night Adrian Voss died.</em>
      `;
      this.renderW03InformantAffidavit();
      this.continueMissionBtn.innerText = 'EVADE PATROL SWEEP';
    } else if (type === 'w04_ia_subpoena') {
      this.evidenceTitleEl.innerText = 'FEDERAL IA SUBPOENA: SEALED FILING DOCKET';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Filed By:</strong> Det. Marcus Ward &bull; <strong>Location:</strong> Vespera City Hall Steps<br>
        <em>All three evidentiary pieces are sealed together. Close this docket and press <strong>[1]</strong> to indict every name on the roster, or <strong>[2]</strong> to shield coerced rookie patrolmen and strike command alone.</em>
      `;
      this.renderW04IASubpoena();
      this.continueMissionBtn.innerText = 'PROCEED TO FINAL FILING [1–2]';
    } else if (type === 'c01_eviction_notice') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: FORGED EVICTION NOTICE';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Signed By:</strong> Arthur Vane Properties LLC &bull; <strong>Target:</strong> 128 Eastline Block<br>
        <em>Photocopied 72-hour vacate order using an expired municipal seal. No housing court docket exists — pure intimidation to clear tenants before redevelopment.</em>
      `;
      this.renderC01EvictionNotice();
      this.continueMissionBtn.innerText = 'RETURN TO MRS. GABLE';
    } else if (type === 'c03_work_permit') {
      this.evidenceTitleEl.innerText = 'EVIDENCE: UNPERMITTED EXCAVATION ORDER';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Site:</strong> Eastline Redevelopment Lot &bull; <strong>Contractor:</strong> Apex Grading Sub-LLC<br>
        <em>After-hours demolition work order missing environmental clearance and zoning approval — stamped with a voided municipal permit ID.</em>
      `;
      this.renderC03WorkPermit();
      this.continueMissionBtn.innerText = 'DELIVER PERMIT TO MARA';
    } else if (
      type === 'm16_comms_intercept' ||
      type === 'm17_harlan_wiretap' ||
      type === 'm18_cross_coordinates' ||
      type === 'm19_final_keycard' ||
      type === 'm20_campaign_epilogue_tribunal' ||
      type === 'm20_campaign_epilogue_leak' ||
      type === 'm20_campaign_epilogue_walkaway'
    ) {
      const specs: Record<string, { title: string; header: string; stamp: string; accent: string; caption: string; button: string; lines: string[] }> = {
        m16_comms_intercept: {
          title: 'EVIDENCE COLLECTED: VCPD TACTICAL DISPATCH INTERCEPT',
          header: 'SILVER COAST RELAY // DISPATCH LOG',
          stamp: 'GRID OFFLINE',
          accent: '#f59e0b',
          caption: `<strong>Source:</strong> Silver Coast Relay Substation &bull; <strong>Status:</strong> Tactical Comms Severed<br><em>Decrypted radio packets prove Chief Harlan rerouted all VCPD units away from the Harbor while Directorate strike teams moved through the city.</em>`,
          button: 'SECURE LOG & ESCAPE',
          lines: [
            'FREQ 460.12 MHz : BLACKOUT CONFIRMED',
            'ORDER 09-C      : STAND DOWN HARBOR PATROLS',
            'NEXT LEAD       : PRECINCT 09 EVIDENCE ANNEX',
            'AUTHORITY       : CHIEF M. HARLAN'
          ]
        },
        m17_harlan_wiretap: {
          title: "EVIDENCE COLLECTED: CHIEF HARLAN'S SEALED WIRETAPS",
          header: 'VCPD PRECINCT 09 // SEALED ANNEX',
          stamp: '4★ MANHUNT',
          accent: '#3b82f6',
          caption: `<strong>Source:</strong> Precinct 09 Evidence Annex &bull; <strong>Priority:</strong> Maximum<br><em>Internal Affairs recordings capturing Chief Harlan directly ordering the cover-up of Adrian Voss's death and taking payouts from Damien Cross.</em>`,
          button: 'TAKE TAPES & EVADE AIR SUPPORT',
          lines: [
            'TAPE 01 : HARLAN / CROSS PAYOFF CALL',
            'TAPE 02 : ADRIAN VOSS BURN DIRECTIVE',
            'ALERT   : AIR SUPPORT DISPATCHED (4★)',
            'STATUS  : EVIDENCE VERIFIED'
          ]
        },
        m18_cross_coordinates: {
          title: 'EVIDENCE COLLECTED: ASSASSIN TRANSPONDER LOG',
          header: 'ADRIAN AUTO REPAIR // DECODED PING',
          stamp: 'TARGET LOCKED',
          accent: '#10b981',
          caption: `<strong>Source:</strong> Directorate Hit Squad Transponder &bull; <strong>Location:</strong> Silver Coast Hangar<br><em>Jonah's shop survived the ambush. Decoded GPS ping points straight to Damien Cross's private staging hangar at Silver Coast Docks.</em>`,
          button: 'LOCK COORDINATES & CONTINUE',
          lines: [
            'ORIGIN  : SILVER COAST DOCKS HANGAR',
            'COORDS  : [X: 115, Z: 140]',
            'SUBJECT : DAMIEN CROSS (DIRECTORATE)',
            'ALLY    : JONAH REYES — SAFE'
          ]
        },
        m19_final_keycard: {
          title: "EVIDENCE COLLECTED: CROSS'S MASTER ARCHIVE KEYCARD",
          header: 'SILVER COAST HANGAR // ACT V',
          stamp: 'CLEARANCE MAX',
          accent: '#ef4444',
          caption: `<strong>Source:</strong> Damien Cross &bull; <strong>Unlock:</strong> Complete Aurelia Directorate Archive<br><em>With Cross out of the picture, Kaleb holds the master key linking Chief Harlan, the Directorate board, and every suppressed murder in Vespera.</em>`,
          button: 'TAKE KEYCARD — FINAL SHOWDOWN',
          lines: [
            'KEYCARD : DIRECTORATE MASTER TIER-0',
            'TARGETS : CHIEF HARLAN // CITY HALL',
            'ARCHIVE : 100% DECRYPTED & READY',
            'MISSION : M20 — LAST LIGHT'
          ]
        },
        m20_campaign_epilogue_tribunal: {
          title: 'NEON ASHES COMPLETE: THE PUBLIC TRIBUNAL',
          header: 'VESPERA CHRONICLE // FINAL EDITION',
          stamp: 'JUSTICE SERVED',
          accent: '#38bdf8',
          caption: `<strong>Ending:</strong> Public Tribunal &bull; <strong>Status:</strong> Chief Harlan Arrested<br><em>Under the lights of City Hall, Chief Harlan surrendered in front of every camera in Aurelia. A federal tribunal cleared Adrian Voss's name and restored Vespera City.</em>`,
          button: 'STEP INTO THE DAWN',
          lines: [
            'CHIEF HARLAN   : INDICTED & DETAINED',
            'ADRIAN VOSS    : EXONERATED & HONORED',
            'LENA & KALEB   : REUNITED IN VESPERA',
            'CAMPAIGN       : M01–M20 COMPLETE'
          ]
        },
        m20_campaign_epilogue_leak: {
          title: 'NEON ASHES COMPLETE: THE FULL ARCHIVE LEAK',
          header: 'VESPERA CHRONICLE // FINAL EDITION',
          stamp: 'ALL SECRETS OUT',
          accent: '#34d399',
          caption: `<strong>Ending:</strong> Full Archive Leak &bull; <strong>Status:</strong> Directorate Collapsed<br><em>Kaleb and Mara dumped the entire Tier-0 archive onto every screen in Aurelia. By sunrise, the Aurelia Directorate had shattered beyond repair.</em>`,
          button: 'STEP INTO THE DAWN',
          lines: [
            'ARCHIVE STATUS : 100% PUBLIC RELEASE',
            'DIRECTORATE    : DISSOLVED OVERNIGHT',
            'MARA VALE      : PULITZER-BOUND REPORT',
            'CAMPAIGN       : M01–M20 COMPLETE'
          ]
        },
        m20_campaign_epilogue_walkaway: {
          title: 'NEON ASHES COMPLETE: LAST LIGHT',
          header: 'VESPERA CHRONICLE // FINAL EDITION',
          stamp: 'NEW HORIZON',
          accent: '#f59e0b',
          caption: `<strong>Ending:</strong> Walk Away &bull; <strong>Status:</strong> Free of Vespera<br><em>Handing the final key to Detective Ward and Mara, Kaleb and Lena turned away from City Hall before dawn — finally keeping Adrian's last promise.</em>`,
          button: 'STEP INTO THE DAWN',
          lines: [
            'ARCHIVES       : ENTRUSTED TO WARD/MARA',
            'ADRIAN PROMISE : HONORED',
            'KALEB & LENA   : LEAVING VESPERA',
            'CAMPAIGN       : M01–M20 COMPLETE'
          ]
        }
      };
      const s = specs[type];
      this.evidenceTitleEl.innerText = s.title;
      this.evidenceCaptionEl.innerHTML = s.caption;
      if (type === 'm16_comms_intercept') {
        this.renderM16SpectrogramModal(s.stamp);
      } else if (type.startsWith('m20_campaign_epilogue_')) {
        this.renderVesperaChronicleFinale(s.header, s.stamp, s.accent, s.lines);
      } else {
        this.renderCompactDossierModal(s.header, s.lines, s.stamp, s.accent);
      }
      this.continueMissionBtn.innerText = s.button;
    } else if (type === 'directorate_kill_order') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: DIRECTORATE BURN ORDER #449';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Authorized By:</strong> Chief M. Harlan &amp; D. Cross &bull; <strong>Location:</strong> North Heights Capital Tower<br>
        <em>Active executive burn notice ordering full tactical elimination of Kaleb Voss and Lena Voss following the Redwater Vault breach. Exposes Harlan's signature directly authorizing unmarked strike teams.</em>
      `;
      this.renderDirectorateKillOrderModal();
      this.continueMissionBtn.innerText = 'COPY ORDER & EVACUATE TOWER';
    } else if (type === 'redwater_shadow_registry') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: REDWATER SHADOW REGISTRY';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Archive:</strong> Redwater Vault 02 &bull; <strong>Clearance:</strong> Tier-0 Executive<br>
        <em>Encrypted registry confirming Councilman Albright and Vincent Drake were merely local operators. The true architects behind Vespera's land seizure are a regional syndicate called the Aurelia Directorate — including Police Chief Harlan.</em>
      `;
      this.renderRedwaterRegistryModal();
      this.continueMissionBtn.innerText = 'DOWNLOAD REGISTRY & ESCAPE';
    } else if (type === 'adrian_last_letter') {
      this.evidenceTitleEl.innerText = "EVIDENCE COLLECTED: ADRIAN VOSS'S FINAL LETTER TO LENA";
      this.evidenceCaptionEl.innerHTML = `
        <strong>Author:</strong> Adrian Voss &bull; <strong>Kept By:</strong> Lena Voss (Coastal Pier Overlook)<br>
        <em>Handwritten letter folded inside Lena's coat pocket. Adrian warned her not to let Kaleb repeat his mistakes — and revealed a second, deeper archive vault still hidden beneath Redwater Dockyard.</em>
      `;
      this.renderAdrianLastLetter();
      this.continueMissionBtn.innerText = 'FOLD LETTER & CONTINUE';
    } else if (type === 'act3_epilogue_justice' || type === 'act3_epilogue_exposure' || type === 'act3_epilogue_shadow') {
      const verdict = type === 'act3_epilogue_justice'
        ? {
            title: 'CASE CLOSED: FEDERAL INDICTMENT UNSEALED',
            sub: 'VERDICT: JUSTICE — INTERNAL AFFAIRS & MARSHALS',
            color: '#38bdf8',
            caption: `<strong>Outcome:</strong> Albright &amp; Drake Arrested &bull; <strong>Status:</strong> Adrian Voss Exonerated<br><em>Detective Marcus Ward and Federal Marshals stormed the waterfront helipad. Both Councilman Albright and Vincent Drake were taken into custody on racketeering and embezzlement indictments. Adrian Voss's name is officially cleared.</em>`,
            stamp: 'FEDERAL CUSTODY'
          }
        : type === 'act3_epilogue_exposure'
        ? {
            title: 'CASE CLOSED: BLACK LEDGER RELEASED TO THE PUBLIC',
            sub: 'VERDICT: EXPOSURE — TOTAL TRANSPARENCY',
            color: '#34d399',
            caption: `<strong>Outcome:</strong> Complete Archive Published &bull; <strong>Status:</strong> City Council Dissolved<br><em>Mara Vale dropped the unredacted Black Ledger across every public network in Aurelia. Vespera City erupted in protest, forcing emergency elections and stripping Albright's syndicate of every asset overnight.</em>`,
            stamp: 'UNREDACTED // LIVE'
          }
        : {
            title: 'CASE CLOSED: SHADOW SETTLEMENT',
            sub: 'VERDICT: SHADOW — GHOST PROTOCOL',
            color: '#f59e0b',
            caption: `<strong>Outcome:</strong> Quiet Extraction &bull; <strong>Status:</strong> Kaleb &amp; Lena Off The Grid<br><em>With the original ledger secured as permanent leverage, Albright and Drake backed off permanently. Kaleb and Lena disappeared past the coastal highway before dawn, leaving Vespera City's ashes behind them.</em>`,
            stamp: 'FILE SEALED'
          };
      this.evidenceTitleEl.innerText = verdict.title;
      this.evidenceCaptionEl.innerHTML = verdict.caption;
      this.renderAct3EpilogueModal(verdict.sub, verdict.stamp, verdict.color);
      this.continueMissionBtn.innerText = 'COMPLETE ACT III FINALE';
    } else if (type === 'vbn_broadcast_signal') {
      this.evidenceTitleEl.innerText = 'TRANSMISSION VERIFIED: VBN CITYWIDE BROADCAST UPLINK';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Network:</strong> Vespera Broadcast Network (Ch. 09) &bull; <strong>Encryption:</strong> Override Active<br>
        <em>Live transmission packet locked onto regional relay. Broadcasting the Black Ledger wire transfers ($4.2M), VSS Suite 4B CCTV footage, and Adrian Voss's sealed IA dossier across all Aurelia metropolitan feeds.</em>
      `;
      this.renderBroadcastSignalModal();
      this.continueMissionBtn.innerText = 'LOCK TRANSMITTER & DEFEND UPLINK';
    } else if (type === 'albright_drake_cctv') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: ALBRIGHT & DRAKE SURVEILLANCE CCTV';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Target:</strong> Councilman Vance Albright &amp; Vincent Drake &bull; <strong>Facility:</strong> VSS Suite 4B<br>
        <em>High-definition surveillance footage confirming clandestine midnight meeting. Councilman Albright personally handing over municipal infrastructure bond disbursement certificates to Marrow Syndicate boss Vincent Drake.</em>
      `;
      this.renderAlbrightDrakeCCTV();
      this.continueMissionBtn.innerText = 'SECURE SURVEILLANCE RECORDING & ESCAPE';
    } else if (type === 'adrian_informant_file') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: ADRIAN VOSS IA INFORMANT DOSSIER';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Classification:</strong> VCPD Internal Affairs Division &bull; <strong>Agent in Charge:</strong> Det. M. Ward<br>
        <em>Declassified police file detailing Adrian Voss's role as a confidential informant ('GREASEMONKEY') investigating Albright's Syndicate kickbacks. Confirms Adrian was betrayed by a high-ranking departmental leak.</em>
      `;
      this.renderAdrianInformantFile();
      this.continueMissionBtn.innerText = 'REVIEW DOSSIER & CONCLUDE MEETING';
    } else if (type === 'black_ledger_wire') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: BLACK LEDGER WIRE TRANSFERS';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Target:</strong> Vespera Municipal Trust Executive Terminal &bull; <strong>Total Traced:</strong> $4,200,000<br>
        <em>Encrypted wire transfer ledger tying municipal development accounts directly to offshore shell companies controlled by Councilman Vance Albright, Meridian Properties, and Vincent Drake's Marrow Syndicate.</em>
      `;
      this.renderBlackLedgerWireModal();
      this.continueMissionBtn.innerText = 'SECURE LEDGER & EVACUATE OFFICE';
    } else if (type === 'contractor_payoff') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: REDEVELOPMENT BRIBE HANDOFF';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Target:</strong> Dominic Alvarez &amp; Marrow Syndicate Operative &bull; <strong>Location:</strong> Eastline Construction Alley<br>
        <em>Dominic Alvarez receiving a heavy manila envelope from a Marrow Syndicate enforcer in front of a black utility truck. The document stamped on the envelope reads: 'APEX LAND HOLDINGS // EXPEDITE REMOVAL'.</em>
      `;
      this.renderContractorPayoffEvidence();
      this.continueMissionBtn.innerText = 'TAKE SURVEILLANCE PHOTO & CONTINUE';
    } else if (type === 'meridian_zoning') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: MERIDIAN ZONING BUYOUT AGREEMENT';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Document:</strong> Meridian Properties Redevelopment Acquisition Contract &bull; <strong>Signatory:</strong> Councilman Vance Albright<br>
        <em>Confidential municipal development agreement approving expedited eminent domain condemnation of Eastline residential blocks. Confirms direct transfer of condemned properties to Marrow Syndicate shell corporations with Albright's official seal.</em>
      `;
      this.renderMeridianZoningDocument();
      this.continueMissionBtn.innerText = 'SECURE PHOTOGRAPHS & DELIVER TO MARA';
    } else if (type === 'manifest') {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: MERIDIAN SHIPPING MANIFEST';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Document:</strong> Meridian Logistics Pier 19 Bill of Lading &bull; <strong>Consignee:</strong> Marrow Syndicate<br>
        <em>Encrypted shipment manifest confirms multiple consignments of tactical hardware and encrypted server storage racks authorized directly by Councilman Vance Albright. Storage Locker 4B contains the primary encryption key drive.</em>
      `;
      this.renderManifestDocument();
      this.continueMissionBtn.innerText = 'SECURE MANIFEST & PROCEED';
    } else {
      this.evidenceTitleEl.innerText = 'EVIDENCE COLLECTED: HARBOR PHOTOGRAPH';
      this.evidenceCaptionEl.innerHTML = `
        <strong>Location:</strong> Pier 19, Old Harbor &bull; <strong>Date:</strong> 3 Nights Ago<br>
        <em>The photograph shows Lena Voss speaking to an unidentified man in a dark trench coat next to a black freighter container. On the back, handwritten in Lena's script: "Jonah warned me. Check Adrian's safe."</em>
      `;
      this.renderHarborPhoto();
      this.continueMissionBtn.innerText = 'TAKE PHOTOGRAPH & CONTINUE';
    }

    this.isEvidenceOpen = true;
    this.evidenceModalEl.classList.remove('hidden');
    // Remove a handler left behind if the previous modal was dismissed with
    // the close button/Escape instead of the continue button.
    if (this.evidenceClickHandler) {
      this.continueMissionBtn.removeEventListener('click', this.evidenceClickHandler);
      this.evidenceClickHandler = null;
    }
    const handler = () => {
      this.hideEvidence();
      if (cb) cb();
    };
    this.evidenceClickHandler = handler;
    this.continueMissionBtn.addEventListener('click', handler);
  }

  private renderManifestDocument(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;

    // Dark slate corporate paper background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 400, 260);

    // Border and header banner
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, 384, 244);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(8, 8, 384, 30);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('MERIDIAN LOGISTICS // PORT OF VESPERA', 16, 27);

    // Document Details
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9.5px monospace';
    ctx.fillText('BILL OF LADING: #ML-7729-CS    DATE: 2026-09-08', 16, 54);
    ctx.fillText('FACILITY: PIER 19 COLD STORAGE (BAY 4)', 16, 68);
    ctx.fillText('SHIPPER: MERIDIAN DEVELOPMENT CORP [OFFSHORE]', 16, 82);
    ctx.fillText('CONSIGNEE: MARROW SYNDICATE SPECIAL ACCOUNTS', 16, 96);

    // Table Header
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, 108, 368, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('ITEM / CODE              QTY   STATUS', 20, 121);

    // Items
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('REFRIG. MIL-SPEC DRIVES   04   SECURED (LOCKER 4B)', 20, 139);
    ctx.fillStyle = '#f87171';
    ctx.fillText('TACTICAL HARDWARE KITS    12   TRANSFERRED', 20, 153);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('MERIDIAN LEASE LEDGER     01   ENCRYPTED', 20, 167);

    // Councilman Signature Stamp
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText('AUTHORIZATION: V. ALBRIGHT (COUNCIL DISTRICT 4)', 16, 196);

    // Confidential Red Stamp
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(210, 204, 172, 28);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('RESTRICTED // MARROW SYNDICATE', 216, 222);
  }

  private renderMeridianZoningDocument(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Manila/Dark parchment archival document background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(8, 8, w - 16, h - 16);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Official Municipal City Council Header
    ctx.fillStyle = '#06b6d4';
    ctx.font = 'bold 12px "Chakra Petch", monospace';
    ctx.fillText('VESPERA METROPOLITAN REDEVELOPMENT BOARD', 16, 30);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px monospace';
    ctx.fillText('FILE REF: VMB-1994-082 // CLASSIFICATION: CONFIDENTIAL', 16, 46);
    ctx.fillText('SUBJECT: EXPEDITED ACQUISITION & EMINENT DOMAIN ORDER', 16, 60);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, 68);
    ctx.lineTo(384, 68);
    ctx.stroke();

    // Table header
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(16, 76, 368, 18);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('PARCEL ID       PREVIOUS OWNER         ACQUISITION TARGET', 20, 89);

    // Rows
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '9.5px monospace';
    ctx.fillText('PARCEL 128-E    VOSS ESTATE (RESIDENTIAL)   MERIDIAN URBAN LLC', 20, 107);
    ctx.fillText('PARCEL 130-E    ADRIAN REPAIR SERVICES      MERIDIAN COMMERCIAL', 20, 122);
    ctx.fillText('PARCEL 134-E    HARBOR BASIN FREIGHT        MARROW LOGISTICS GRP', 20, 137);

    // Direct kickback line
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText('DISBURSAL: $450,000 ESCROW -> C/O COUNCILMAN V. ALBRIGHT', 16, 168);

    // Big red Condemned & Marrow Syndicate Stamp
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(180, 188, 205, 34);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('ORDER: CONDEMNED & EVICTED', 190, 204);
    ctx.font = 'bold 9px monospace';
    ctx.fillText('ENFORCER: MARROW SYNDICATE HQ', 190, 216);

    // Holographic municipal seal
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(42, 205, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#06b6d4';
    ctx.font = 'bold 7.5px monospace';
    ctx.fillText('SEAL OF', 28, 202);
    ctx.fillText('VESPERA', 27, 212);
  }

  private renderContractorPayoffEvidence(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Dark night sky & ambient industrial noir alley
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, w, h);

    // Weathered brick warehouse silhouettes in background
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(10, 30, 110, 150);
    ctx.fillRect(130, 15, 140, 165);
    ctx.fillRect(280, 45, 110, 135);

    // Construction scaffolding lines
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(15, 40); ctx.lineTo(115, 170);
    ctx.moveTo(115, 40); ctx.lineTo(15, 170);
    ctx.moveTo(15, 100); ctx.lineTo(115, 100);
    ctx.stroke();

    // Alley ground / asphalt
    ctx.fillStyle = '#181e26';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);

    // Black utility truck silhouette in alley background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(40, 110, 120, 50);
    ctx.fillRect(100, 85, 55, 30);
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(65, 162, 14, 0, Math.PI * 2);
    ctx.arc(135, 162, 14, 0, Math.PI * 2);
    ctx.fill();

    // Alvarez (left silhouette) with construction hardhat & work vest
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(190, 115, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(180, 115, 20, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(190, 120, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(182, 128, 16, 32);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(182, 138, 16, 4);
    ctx.fillRect(182, 148, 16, 4);
    ctx.fillStyle = '#334155';
    ctx.fillRect(183, 160, 6, 28);
    ctx.fillRect(191, 160, 6, 28);

    // Syndicate Operative (right silhouette) with dark overcoat & sunglasses
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(245, 114, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(237, 122, 18, 42);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(239, 164, 6, 24);
    ctx.fillRect(247, 164, 6, 24);

    // Manila envelope handoff between the two figures
    ctx.fillStyle = '#d97706';
    ctx.fillRect(206, 134, 24, 15);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1;
    ctx.strokeRect(206, 134, 24, 15);

    // Red Confidential Stamp overlay on envelope in closeup corner
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(14, 175, 250, 75);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 175, 250, 75);

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('APEX LAND HOLDINGS // EXPEDITE REMOVAL', 22, 194);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '9px monospace';
    ctx.fillText('PROJECT: EASTLINE REDEVELOPMENT PHASE II', 22, 210);
    ctx.fillText('RECIPIENT: D. ALVAREZ (HAZARD CONTRACTING)', 22, 224);
    ctx.fillStyle = '#22c55e';
    ctx.fillText('DISBURSEMENT: $50,000 [CASH SETTLEMENT]', 22, 238);

    // Camera viewfinder telephoto reticle overlay
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 1.5;
    const bLen = 18;
    ctx.beginPath(); ctx.moveTo(25, 25 + bLen); ctx.lineTo(25, 25); ctx.lineTo(25 + bLen, 25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 25 - bLen, 25); ctx.lineTo(w - 25, 25); ctx.lineTo(w - 25, 25 + bLen); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(25, h - 25 - bLen); ctx.lineTo(25, h - 25); ctx.lineTo(25 + bLen, h - 25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 25 - bLen, h - 25); ctx.lineTo(w - 25, h - 25); ctx.lineTo(w - 25, h - 25 - bLen); ctx.stroke();

    // Center crosshairs
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.6)';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 12, h / 2); ctx.lineTo(w / 2 + 12, h / 2);
    ctx.moveTo(w / 2, h / 2 - 12); ctx.lineTo(w / 2, h / 2 + 12);
    ctx.stroke();

    // Camera Telephoto HUD info
    ctx.fillStyle = '#22c55e';
    ctx.font = '10px monospace';
    ctx.fillText('● REC [SURV-CAM 400mm]', 32, 40);
    ctx.fillText('ISO 3200  f/2.8  1/125s', w - 165, 40);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText('GPS: 45.2°N, 100.8°W // 01:18 AM', w - 215, h - 14);
  }

  private renderM24BetrayalLogModal(traitor: string, source: string, motive: string): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0d0608';
    ctx.fillRect(0, 0, w, h);

    // Subtle red scanlines
    ctx.fillStyle = 'rgba(239, 68, 68, 0.05)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 2);

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(12, 12, w - 24, 30);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('REDWATER VAULT // BREACH TRACE LOG [AV-04]', 22, 31);

    const rows = [
      { k: '22:14:02', v: `OUTGOING PING -> ${source}`, col: '#f59e0b' },
      { k: '22:14:19', v: `SIGNATORY     -> ${traitor}`, col: '#f87171' },
      { k: '22:16:40', v: `PRESSURE      -> ${motive}`, col: '#cbd5e1' },
      { k: '22:19:08', v: 'LENA TRACKER  -> SIGNAL LOST [CRUSHED]', col: '#ef4444' }
    ];
    rows.forEach((r, i) => {
      const y = 72 + i * 32;
      ctx.fillStyle = 'rgba(30, 10, 14, 0.9)';
      ctx.fillRect(20, y - 17, w - 40, 24);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(r.k, 28, y - 1);
      ctx.fillStyle = r.col;
      ctx.fillText(r.v, 94, y - 1);
    });

    // Dead signal flatline graph
    ctx.fillStyle = '#14080b';
    ctx.fillRect(20, 196, w - 168, 36);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(26, 214);
    ctx.lineTo(78, 214);
    ctx.lineTo(86, 200);
    ctx.lineTo(94, 228);
    ctx.lineTo(104, 214);
    ctx.lineTo(w - 154, 214);
    ctx.stroke();

    ctx.save();
    ctx.translate(302, 216);
    ctx.rotate(-0.08);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(-68, -13, 136, 24);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('COMPROMISED', 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderM29LedgerTerminalModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#06080c';
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal scanlines
    ctx.fillStyle = 'rgba(229, 142, 38, 0.04)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 2);

    ctx.strokeStyle = '#e58e26';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Top bar
    ctx.fillStyle = '#1f1608';
    ctx.fillRect(12, 12, w - 24, 30);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('BLACK LEDGER // 100% DECRYPTED — FINAL EXECUTION', 22, 31);

    const options = [
      { key: '[1]', label: 'RELEASE EVERYTHING', sub: 'Unredacted public dump', col: '#34d399' },
      { key: '[2]', label: 'SELECTED DISCLOSURE', sub: 'Shield innocent names', col: '#38bdf8' },
      { key: '[3]', label: 'GIVE TO AUTHORITIES', sub: 'IA & federal tribunals', col: '#60a5fa' },
      { key: '[4]', label: 'SELL THE ARCHIVE', sub: '+$50,000 buyout payout', col: '#f59e0b' },
      { key: '[5]', label: 'DESTROY THE ARCHIVE', sub: 'Wipe permanently', col: '#ef4444' }
    ];
    options.forEach((o, i) => {
      const y = 56 + i * 33;
      ctx.fillStyle = 'rgba(17, 24, 39, 0.9)';
      ctx.fillRect(22, y, w - 44, 26);
      ctx.strokeStyle = o.col;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(22, y, w - 44, 26);

      ctx.fillStyle = o.col;
      ctx.font = 'bold 9.5px monospace';
      ctx.fillText(o.key, 32, y + 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(o.label, 64, y + 16);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '8.5px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(o.sub, w - 32, y + 16);
      ctx.textAlign = 'left';
    });

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('M29 THE LEDGER  •  THIS CHOICE DETERMINES M30 LAST LIGHT', w / 2, 238);
    ctx.textAlign = 'left';
  }

  private renderM28KeycardModal(stamp: string, accent: string): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#070a0f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Titanium smart keycard body
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(46, 36, w - 92, 162);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 36, w - 92, 162);

    // Dark top band
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(46, 36, w - 92, 34);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('AURELIA DIRECTORATE  //  TIER-0 MASTER', 60, 57);

    // Gold smart chip
    ctx.fillStyle = '#d97706';
    ctx.fillRect(62, 86, 40, 30);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(62, 86, 40, 30);
    ctx.beginPath();
    ctx.moveTo(62, 101); ctx.lineTo(102, 101);
    ctx.moveTo(82, 86); ctx.lineTo(82, 116);
    ctx.stroke();

    // Holder metadata
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText('HOLDER : DAMIEN CROSS', 118, 96);
    ctx.fillText('ACCESS : CITY HALL / BLACK LEDGER', 118, 114);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '8.5px monospace';
    ctx.fillText('CARD ID: AD-0001-MASTER-X', 62, 146);

    // Barcode strip
    ctx.fillStyle = '#e2e8f0';
    for (let x = 62; x < 210; x += 6) {
      const bw = (x % 12 === 0) ? 3 : 1.5;
      ctx.fillRect(x, 160, bw, 22);
    }

    // Verdict stamp
    ctx.save();
    ctx.translate(274, 168);
    ctx.rotate(-0.08);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(-72, -13, 144, 24);
    ctx.fillStyle = accent;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stamp, 0, 3);
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '8.5px monospace';
    ctx.fillText('SILVER COAST HANGAR  •  M28 CROSSING THE LINE', w / 2, 226);
    ctx.textAlign = 'left';
  }

  private renderM26HeistBlueprintModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Blueprint navy backdrop
    ctx.fillStyle = '#061529';
    ctx.fillRect(0, 0, w, h);

    // Fine architectural grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Title block
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(12, 12, w - 24, 26);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('BLUEPRINT // NORTH HEIGHTS CAPITAL TOWER — LOBBY LEVEL', 20, 29);

    // Tower outer floorplan rectangle
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(108, 62, 184, 130);

    // Archive core inner room
    ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
    ctx.fillRect(160, 78, 80, 44);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(160, 78, 80, 44);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ARCHIVE CORE', 200, 103);

    // Dashed entry vectors
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#2dd4bf';
    ctx.beginPath(); ctx.moveTo(42, 100); ctx.lineTo(160, 100); ctx.stroke();
    ctx.strokeStyle = '#60a5fa';
    ctx.beginPath(); ctx.moveTo(200, 48); ctx.lineTo(200, 78); ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath(); ctx.moveTo(200, 212); ctx.lineTo(200, 122); ctx.stroke();
    ctx.setLineDash([]);

    // Legend tags
    ctx.textAlign = 'left';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillStyle = '#2dd4bf'; ctx.fillText('[1] HACK', 22, 92);
    ctx.fillStyle = '#60a5fa'; ctx.fillText('[2] WARD', 208, 56);
    ctx.fillStyle = '#ef4444'; ctx.fillText('[3] ASSAULT', 210, 212);

    // Footer strip
    ctx.fillStyle = '#bae6fd';
    ctx.font = '8px monospace';
    ctx.fillText('SCALE 1:200  •  TARGET: (-100, -153)  •  M26 PREP -> M27 EXECUTION', 22, 240);
  }

  private renderM27ArchiveCoreModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#050a12';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#082f49';
    ctx.fillRect(12, 12, w - 24, 28);
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('NORTH HEIGHTS // MASTER ARCHIVE CORE INDEX', 22, 30);

    const sectors = [
      { label: 'SEC-01  REAL ESTATE & SHELL DEEDS', pct: 100, col: '#34d399' },
      { label: 'SEC-02  MARROW SYNDICATE PAYOUTS', pct: 100, col: '#34d399' },
      { label: 'SEC-03  VCPD COMMAND & HARLAN TAPES', pct: 96, col: '#38bdf8' },
      { label: 'SEC-04  DIRECTORATE BOARD IDENTITIES', pct: 80, col: '#f59e0b' }
    ];
    sectors.forEach((s, i) => {
      const y = 68 + i * 36;
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(s.label, 24, y);
      ctx.fillStyle = s.col;
      ctx.fillText(`${s.pct}%`, w - 58, y);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(24, y + 6, w - 48, 10);
      ctx.fillStyle = s.col;
      ctx.fillRect(24, y + 6, (w - 48) * (s.pct / 100), 10);
    });

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('MISSING: HARDWARE KEYCARD [HELD BY DAMIEN CROSS — M28]', 24, 232);
  }

  private renderAdrianRecordingModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Cassette body
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(54, 28, w - 108, 122);
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(54, 28, w - 108, 122);

    // Corner screw rivets
    ctx.fillStyle = '#57534e';
    [
      [64, 38], [w - 64, 38],
      [64, 140], [w - 64, 140]
    ].forEach(([sx, sy]) => {
      ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    // Tape label
    ctx.fillStyle = '#e7dec8';
    ctx.fillRect(76, 40, w - 152, 34);
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('AV-LAST-00  //  FOR KALEB ONLY', w / 2, 61);

    // Dark magnetic tape window connecting the reels
    ctx.fillStyle = '#09090b';
    ctx.fillRect(108, 86, w - 216, 46);
    ctx.strokeStyle = '#44403c';
    ctx.strokeRect(108, 86, w - 216, 46);

    // Twin cassette reels + brown tape strip
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(150, 109); ctx.lineTo(250, 109); ctx.stroke();

    [138, 262].forEach(rx => {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.arc(rx, 109, 17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rx, 109, 10, 0, Math.PI * 2); ctx.stroke();
    });

    // Playback progress bar & counter
    ctx.fillStyle = '#292524';
    ctx.fillRect(54, 162, w - 108, 6);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(54, 162, (w - 108) * 0.78, 6);

    ctx.fillStyle = '#a8a29e';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('PLAYING ▸ 01:42 / 02:18', 54, 180);
    ctx.textAlign = 'right';
    ctx.fillText('SIDE A // MAGNETIC AUDIO', w - 54, 180);

    // Final transcript quote
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e7e5e4';
    ctx.font = 'italic 9.5px Georgia, serif';
    ctx.fillText('"If you found this, you dug deeper than I wanted you to..."', w / 2, 200);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'italic bold 13px Georgia, serif';
    ctx.fillText('"Do not become me."', w / 2, 222);
    ctx.fillStyle = '#78716c';
    ctx.font = '8.5px monospace';
    ctx.fillText('— ADRIAN VOSS  •  ACT IV FINALE (M25 ASHES)', w / 2, 240);
    ctx.textAlign = 'left';
  }

  private renderMA03BurnerList(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#090c10';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 12, w - 36, h - 24);

    // Header
    ctx.fillStyle = '#1f1608';
    ctx.fillRect(18, 12, w - 36, 32);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('SPOOF-RIG CALL TRACE // SILVER COAST RELAY', 32, 32);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('TARGET LINE', 32, 62);
    ctx.fillText('STATUS', 186, 62);
    ctx.fillText('BILLING TAG', 310, 62);
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(32, 68);
    ctx.lineTo(w - 32, 68);
    ctx.stroke();

    const rows = [
      { line: 'WITNESS-01 (H. RUIZ)', status: 'THREATENED x3', col: '#ef4444' },
      { line: 'WITNESS-02 (D. CHEN)', status: 'FOLLOWED', col: '#f59e0b' },
      { line: 'WITNESS-03 (M. OKAFOR)', status: 'EVICT NOTICE', col: '#ef4444' },
      { line: 'WITNESS-04 (P. SATO)', status: 'CALL BLOCKED', col: '#38bdf8' }
    ];
    rows.forEach((r, idx) => {
      const y = 92 + idx * 24;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(r.line.padEnd(20, ' '), 32, y);
      ctx.fillStyle = r.col;
      ctx.fillText(r.status.padEnd(16, ' '), 186, y);
      ctx.fillStyle = '#64748b';
      ctx.fillText('APEX-PR-077', 310, y);
    });

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(32, h - 54, w - 64, 28);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RELAY TERMINATED  •  RETURN TO MARA FOR ETHICS CALL [1 / 2]', w / 2, h - 36);
    ctx.textAlign = 'left';
  }

  private renderMA02SpikedProof(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0d1014';
    ctx.fillRect(0, 0, w, h);

    // Off-white newsprint galley proof
    ctx.fillStyle = '#e7e1d1';
    ctx.fillRect(24, 12, w - 48, h - 24);
    ctx.strokeStyle = '#3f3a31';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 12, w - 48, h - 24);

    // Masthead
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE VESPERA CHRONICLE', w / 2, 34);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#52525b';
    ctx.fillText('GALLEY PROOF #0419-B  •  BY MARA VALE  •  HOLD FOR REVIEW', w / 2, 48);

    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 56);
    ctx.lineTo(w - 40, 56);
    ctx.stroke();

    // Headline
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillText('APEX SHELLS SEIZED 14 SOUTHSIDE BLOCKS', w / 2, 78);

    // Body copy with black redaction bars
    ctx.textAlign = 'left';
    ctx.fillStyle = '#27272a';
    ctx.font = '9px monospace';
    const rows = [
      'Meridian Properties routed $4.2M through',
      '██████████████ to buy condemned leases',
      'hours before the city rezoning vote.',
      'Internal Memo Ref: APEX-LH-2026-088',
      'Editor Note (E.T.): "Pull front page."',
      'Retainer Confirmed: Acct #9941-APEX'
    ];
    rows.forEach((line, idx) => {
      const y = 104 + idx * 18;
      if (idx === 1) {
        ctx.fillStyle = '#111827';
        ctx.fillRect(44, y - 8, 92, 11);
        ctx.fillStyle = '#27272a';
        ctx.fillText('to buy condemned leases', 142, y);
      } else {
        ctx.fillStyle = idx >= 4 ? '#7f1d1d' : '#27272a';
        ctx.fillText(line, 44, y);
      }
    });

    // Bottom margin
    ctx.fillStyle = '#52525b';
    ctx.font = '8px monospace';
    ctx.fillText('BACKUP ROUTE: VBN RELAY STATION (EAST RIDGE)', 44, h - 24);

    // Angled crimson KILLED stamp (kept clear of body text)
    ctx.save();
    ctx.translate(w - 110, h - 54);
    ctx.rotate(-0.16);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-72, -16, 144, 32);
    ctx.fillStyle = 'rgba(185, 28, 28, 0.12)';
    ctx.fillRect(-72, -16, 144, 32);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KILLED BY EDITORIAL', 0, 4);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderJ03ExtortionInvoice(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0e1014';
    ctx.fillRect(0, 0, w, h);

    // Yellowed carbon-copy invoice sheet
    ctx.fillStyle = '#f3e7b8';
    ctx.fillRect(26, 14, w - 52, h - 28);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(26, 14, w - 52, h - 28);

    // Header band
    ctx.fillStyle = '#78350f';
    ctx.fillRect(26, 14, w - 52, 34);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('HARBORLINE TOWING & SECURITY LLC', 40, 35);

    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('BILL TO : ADRIAN AUTO REPAIR — SOUTHSIDE', 40, 68);
    ctx.fillText('REF     : MS-EXT-0049  |  DUE: IMMEDIATELY', 40, 84);

    // Line items
    ctx.strokeStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(40, 96);
    ctx.lineTo(w - 40, 96);
    ctx.stroke();

    const rows = [
      ['"BAY SECURITY RETAINER" (WK 1)', '$1,200'],
      ['"YARD TOWING SURCHARGE"', '$800'],
      ['LATE ENFORCEMENT PENALTY', '$1,500'],
      ['TOTAL DEMANDED (CASH ONLY)', '$3,500']
    ];
    rows.forEach((r, i) => {
      const y = 118 + i * 24;
      ctx.fillStyle = i === 3 ? '#991b1b' : '#1f2937';
      ctx.font = i === 3 ? 'bold 9.5px monospace' : '9px monospace';
      ctx.fillText(r[0], 42, y);
      ctx.fillText(r[1], w - 98, y);
    });

    // Red overdue stamp
    ctx.save();
    ctx.translate(274, 212);
    ctx.rotate(-0.11);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-68, -13, 136, 24);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FINAL NOTICE', 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderC03WorkPermit(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0e1014';
    ctx.fillRect(0, 0, w, h);

    // High-vis yellow site permit sheet
    ctx.fillStyle = '#f8f0c8';
    ctx.fillRect(26, 12, w - 52, h - 24);
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 12, w - 52, h - 24);

    ctx.fillStyle = '#854d0e';
    ctx.fillRect(26, 12, w - 52, 32);
    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MUNICIPAL NIGHT EXCAVATION PERMIT', w / 2, 32);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f2937';
    ctx.font = '9px monospace';
    ctx.fillText('SITE     : EASTLINE REDEVELOPMENT LOT', 40, 68);
    ctx.fillText('SUB-LLC  : APEX GRADING & DEMO', 40, 86);
    ctx.fillText('ENV SIGN : [MISSING / WAIVED]', 40, 104);
    ctx.fillText('PERMIT # : DPW-VOID-2024', 40, 122);

    ctx.save();
    ctx.translate(w / 2, h - 60);
    ctx.rotate(-0.11);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-92, -15, 184, 30);
    ctx.fillStyle = 'rgba(185, 28, 28, 0.12)';
    ctx.fillRect(-92, -15, 184, 30);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PERMIT VOID / EXPIRED', 0, 4);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderC01EvictionNotice(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0e1014';
    ctx.fillRect(0, 0, w, h);

    // Harsh amber-pink carbon notice
    ctx.fillStyle = '#f5e1d3';
    ctx.fillRect(28, 12, w - 56, h - 24);
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 12, w - 56, h - 24);

    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(28, 12, w - 56, 32);
    ctx.fillStyle = '#ffedd5';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('72-HOUR NOTICE TO VACATE', w / 2, 32);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f2937';
    ctx.font = '9px monospace';
    ctx.fillText('PROPERTY : 124–132 EASTLINE BLOCK', 42, 68);
    ctx.fillText('LANDLORD : ARTHUR VANE PROPERTIES LLC', 42, 86);
    ctx.fillText('DOCKET   : [BLANK / UNFILED]', 42, 104);
    ctx.fillText('SEAL REF : MUN-2021-EXPIRED', 42, 122);

    // Angled crimson stamp
    ctx.save();
    ctx.translate(w / 2, h - 62);
    ctx.rotate(-0.12);
    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-96, -15, 192, 30);
    ctx.fillStyle = 'rgba(185, 28, 28, 0.12)';
    ctx.fillRect(-96, -15, 192, 30);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FORGED — NO COURT SEAL', 0, 4);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderW04IASubpoena(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 12, w - 28, h - 24);

    ctx.fillStyle = '#0f1f3d';
    ctx.fillRect(16, 14, w - 32, 30);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FEDERAL IA SUBPOENA // DOCKET W04-BADGE', w / 2, 33);
    ctx.textAlign = 'left';

    // Option 1: Full Federal Indictment
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 60, w - 56, 56);
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 60, w - 56, 56);
    ctx.fillStyle = '#93c5fd';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('[1]  FULL FEDERAL INDICTMENT — BY THE BOOK', 42, 82);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('Submit command, Sgt. Bell, and every signing officer to IA.', 42, 102);

    // Option 2: Shield Coerced Rookies
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(28, 128, w - 56, 56);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 128, w - 56, 56);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('[2]  COMMAND ONLY — SHIELD COERCED ROOKIES', 42, 150);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('Redact junior officers pressured into signing; nail the top.', 42, 170);

    ctx.fillStyle = '#64748b';
    ctx.font = '8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('W04 FINALE  •  CLOSE DOCKET TO FILE [1] OR [2]', w / 2, h - 22);
    ctx.textAlign = 'left';
  }

  private renderW03InformantAffidavit(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#090c12';
    ctx.fillRect(0, 0, w, h);

    // Cream legal affidavit sheet
    ctx.fillStyle = '#ede8da';
    ctx.fillRect(26, 12, w - 52, h - 24);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 12, w - 52, h - 24);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SWORN AFFIDAVIT — VCPD INTERNAL AFFAIRS', w / 2, 34);
    ctx.font = '8.5px monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText('DOCKET IA-09-HARBOR  •  FILED UNDER SEAL', w / 2, 48);

    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, 56);
    ctx.lineTo(w - 40, 56);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f2937';
    ctx.font = '9px monospace';
    const lines = [
      'I, E. NAVARRO, formerly on night dispatch:',
      'At 01:42 hrs, CODE 09-C cleared Pier 19.',
      'All cruisers ordered East of 4th Avenue.',
      'Override entered manually by M. HARLAN.',
      'Witnesses warned to burn the tape log.'
    ];
    lines.forEach((line, i) => {
      ctx.fillText(line, 42, 80 + i * 19);
    });

    // Signature line + blue IA seal
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(42, h - 42);
    ctx.lineTo(220, h - 42);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillText('E. Navarro', 54, h - 47);

    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w - 76, h - 46, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 7.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('IA SEAL', w - 76, h - 44);
    ctx.textAlign = 'left';
  }

  private renderW02ChainLedger(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 12, w - 32, h - 24);

    // Navy/gold IA header
    ctx.fillStyle = '#0f1f3d';
    ctx.fillRect(18, 14, w - 36, 32);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('VCPD IA // PRECINCT 09 EVIDENCE CHAIN LOG', 28, 34);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('CASE ID', 28, 64);
    ctx.fillText('ITEM', 112, 64);
    ctx.fillText('STATUS', 258, 64);
    ctx.strokeStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(28, 70);
    ctx.lineTo(w - 28, 70);
    ctx.stroke();

    const rows = [
      { id: '09-4412', item: 'HARBOR CASH BAG', status: 'MISSING', col: '#ef4444' },
      { id: '09-4418', item: 'ADRIAN VOSS TAPE', status: 'SEAL BROKEN', col: '#f59e0b' },
      { id: '09-4429', item: 'BURNER SIM #04', status: 'SIGNED OUT', col: '#f59e0b' },
      { id: '09-4435', item: 'DASH CAM REEL', status: 'WIPED', col: '#ef4444' }
    ];
    rows.forEach((r, idx) => {
      const y = 94 + idx * 24;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(r.id, 28, y);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(r.item, 112, y);
      ctx.fillStyle = r.col;
      ctx.fillText(r.status, 258, y);
    });

    ctx.fillStyle = '#172554';
    ctx.fillRect(28, h - 52, w - 56, 26);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SIGN-OUT: SGT. R. BELL  •  OVERRIDE: CHIEF M. HARLAN', w / 2, h - 35);
    ctx.textAlign = 'left';
  }

  private renderN04PurgeConsole(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#060d10';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 12, w - 28, h - 24);

    ctx.fillStyle = '#042f2e';
    ctx.fillRect(16, 14, w - 32, 30);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 10.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DRAGNET CORE // ZERO TRACE EXECUTION MATRIX', w / 2, 33);
    ctx.textAlign = 'left';

    // Option 1: Ghost Protocol
    ctx.fillStyle = '#0f1f24';
    ctx.fillRect(28, 60, w - 56, 56);
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 60, w - 56, 56);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('[1]  GHOST PROTOCOL — ERASE NORA KESS', 42, 82);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('Scrub author hash, badge logs, and biometrics; wipe core.', 42, 102);

    // Option 2: Full Record
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(28, 128, w - 56, 56);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 128, w - 56, 56);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('[2]  FULL RECORD — MIRROR SIGNED CORE TO IA', 42, 150);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('Preserve chain of custody (Nora signs affidavit) & burn core.', 42, 170);

    ctx.fillStyle = '#64748b';
    ctx.font = '8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('N04 FINALE  •  CLOSE CONSOLE TO EXECUTE [1] OR [2]', w / 2, h - 22);
    ctx.textAlign = 'left';
  }

  private renderN03DragnetBlackBox(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#080c10';
    ctx.fillRect(0, 0, w, h);

    // Outer metallic chassis
    ctx.fillStyle = '#111827';
    ctx.fillRect(16, 12, w - 32, h - 24);
    ctx.strokeStyle = '#0d9488';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 12, w - 32, h - 24);

    // Corner rivets
    ctx.fillStyle = '#475569';
    for (const [rx, ry] of [[24, 20], [w - 24, 20], [24, h - 20], [w - 24, h - 20]]) {
      ctx.beginPath(); ctx.arc(rx, ry, 2.5, 0, Math.PI * 2); ctx.fill();
    }

    // Header screen
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(32, 24, w - 64, 30);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('BLACK BOX // NK-DRAGNET-v2.4 COLD DUMP', 42, 43);

    // Telemetry lines
    ctx.font = '9px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('AUTHOR HASH   : NKESS-88F2-CORE', 36, 76);
    ctx.fillText('UPTIME LOGGED : 418 DAYS  |  PACKETS: 14.2M', 36, 94);

    // Flagged targets panel
    ctx.fillStyle = '#1e1b24';
    ctx.fillRect(32, 108, w - 64, 72);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1;
    ctx.strokeRect(32, 108, w - 64, 72);

    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('PRIORITY TARGET FLAGS:', 42, 126);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '9px monospace';
    ctx.fillText('01  VOSS, ADRIAN  —  SILENCED // CASE CLOSED', 42, 146);
    ctx.fillText('02  VOSS, LENA    —  RE-FLAGGED // HARBOR-19', 42, 166);

    ctx.fillStyle = '#14b8a6';
    ctx.font = 'bold 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CORE INTACT  •  PHYSICAL PURGE REQUIRED AT SIGNAL LOFT', w / 2, h - 26);
    ctx.textAlign = 'left';
  }

  private renderN02ClonedBadge(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#061014';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 12, w - 36, h - 24);

    // Header
    ctx.fillStyle = '#042f2e';
    ctx.fillRect(18, 12, w - 36, 32);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('VSS AUTH AUDIT // KEY: KESS-N-0419', 30, 32);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('TIME', 30, 62);
    ctx.fillText('SECTOR', 96, 62);
    ctx.fillText('ORIGIN', 240, 62);
    ctx.strokeStyle = '#134e4a';
    ctx.beginPath();
    ctx.moveTo(30, 68);
    ctx.lineTo(w - 30, 68);
    ctx.stroke();

    const rows = [
      { time: '01:14', sector: 'HARBOR-19 GATE', origin: 'N-HGTS PROXY', col: '#f59e0b' },
      { time: '02:03', sector: 'PRECINCT-09 ANNEX', origin: 'N-HGTS PROXY', col: '#ef4444' },
      { time: '02:47', sector: 'REDWATER VAULT-B', origin: 'N-HGTS PROXY', col: '#ef4444' },
      { time: '03:21', sector: 'CITY HALL FEED', origin: 'SPOOFED MAC', col: '#f59e0b' }
    ];
    rows.forEach((r, idx) => {
      const y = 92 + idx * 24;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(r.time, 30, y);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(r.sector, 96, y);
      ctx.fillStyle = r.col;
      ctx.fillText(r.origin, 240, y);
    });

    // Stamp box bottom
    ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
    ctx.fillRect(30, h - 54, w - 60, 28);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(30, h - 54, w - 60, 28);
    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FLAG: CLONED CREDENTIAL  •  SIGN-OFF: D. CROSS', w / 2, h - 36);
    ctx.textAlign = 'left';
  }

  private renderN01VSSManifest(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#061014';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Subtle grid backdrop
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 20; x < w - 20; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x, h - 20); ctx.stroke();
    }
    for (let y = 42; y < h - 20; y += 28) {
      ctx.beginPath(); ctx.moveTo(18, y); ctx.lineTo(w - 18, y); ctx.stroke();
    }

    ctx.fillStyle = '#042f2e';
    ctx.fillRect(12, 12, w - 24, 28);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('VSS // COVERT SURVEILLANCE NODE TOPOLOGY', 22, 30);

    // Nodes & links
    const nodes = [
      { label: 'WESTIND-02', x: 76, y: 112, c: '#2dd4bf' },
      { label: 'HARBOR-19', x: 205, y: 74, c: '#38bdf8' },
      { label: 'EASTLINE-04', x: 278, y: 146, c: '#f59e0b' },
      { label: 'NORTHHGTS-01', x: 148, y: 184, c: '#ef4444' }
    ];
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const b = nodes[(i + 1) % nodes.length];
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    nodes.forEach(n => {
      ctx.fillStyle = n.c;
      ctx.beginPath(); ctx.arc(n.x, n.y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(n.label, n.x + 10, n.y + 3);
    });

    // Bottom status seal
    ctx.save();
    ctx.translate(296, 222);
    ctx.rotate(-0.06);
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 2;
    ctx.strokeRect(-72, -12, 144, 22);
    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GHOST KEY VERIFIED', 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderM16SpectrogramModal(stamp: string): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#070a0f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#451a03';
    ctx.fillRect(12, 12, w - 24, 28);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText('VCPD TACTICAL RELAY // 460.12 MHz INTERCEPT', 22, 30);

    // Frequency bars spectrogram
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(22, 50, w - 44, 78);
    for (let i = 0; i < 36; i++) {
      const barH = 12 + Math.abs(Math.sin(i * 0.55) * 46) + (i > 12 && i < 24 ? 14 : 0);
      ctx.fillStyle = i > 12 && i < 24 ? '#ef4444' : '#f59e0b';
      ctx.fillRect(28 + i * 9.5, 122 - barH, 6.5, barH);
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('ORDER 09-C: STAND DOWN OLD HARBOR PATROLS', 24, 152);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('ORIGIN    : CHIEF M. HARLAN (PRECINCT 09)', 24, 172);
    ctx.fillText('NEXT LEAD : REAR EVIDENCE ANNEX (-55, -90)', 24, 192);

    ctx.save();
    ctx.translate(300, 224);
    ctx.rotate(-0.07);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(-60, -12, 120, 22);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stamp, 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderVesperaChronicleFinale(
    header: string,
    stamp: string,
    accent: string,
    lines: string[],
    headline: string = 'DIRECTORATE FALLS AT DAWN'
  ): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Warm newsprint paper
    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e5dcc5';
    ctx.fillRect(18, 12, w - 36, h - 24);
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 12, w - 36, h - 24);

    // Masthead
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE VESPERA CHRONICLE', w / 2, 38);
    ctx.font = 'bold 7.5px monospace';
    ctx.fillStyle = '#57534e';
    ctx.fillText(header, w / 2, 50);

    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, 56);
    ctx.lineTo(w - 30, 56);
    ctx.stroke();

    // Big headline
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(headline, w / 2, 78);

    // Dual-column layout
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 8.5px monospace';
    lines.forEach((l, i) => {
      ctx.fillText(l, 32, 106 + i * 24);
    });

    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(32, 200);
    ctx.lineTo(w - 32, 200);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = 'italic 9px Georgia, serif';
    ctx.fillText('Reporting by Mara Vale  •  Vespera City, Aurelia', 32, 222);

    ctx.save();
    ctx.translate(300, 218);
    ctx.rotate(-0.08);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(-62, -13, 124, 24);
    ctx.fillStyle = accent;
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stamp, 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderCompactDossierModal(header: string, lines: string[], stamp: string, accent: string): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#080b10';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#111827';
    ctx.fillRect(12, 12, w - 24, 30);
    ctx.fillStyle = accent;
    ctx.font = 'bold 10.5px monospace';
    ctx.fillText(header, 22, 31);

    ctx.font = 'bold 9.5px monospace';
    lines.forEach((line, i) => {
      const y = 76 + i * 32;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(22, y - 17, w - 44, 24);
      ctx.fillStyle = i === lines.length - 1 ? accent : '#e2e8f0';
      ctx.fillText(line, 30, y);
    });

    ctx.save();
    ctx.translate(292, 226);
    ctx.rotate(-0.07);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(-68, -13, 136, 24);
    ctx.fillStyle = accent;
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stamp, 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderDirectorateKillOrderModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#080c14';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(12, 12, w - 24, 30);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('AURELIA DIRECTORATE // BURN ORDER #449', 22, 31);

    ctx.fillStyle = '#f87171';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('TARGETS : KALEB VOSS & LENA VOSS', 24, 70);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '9.5px monospace';
    const lines = [
      'AUTHORITY : CHIEF M. HARLAN (VCPD COMMAND)',
      'LIAISON   : DAMIEN CROSS (NORTH HEIGHTS)',
      'DIRECTIVE : FULL CITYWIDE LOCKDOWN — 3★',
      'PRIORITY  : RECOVER REDWATER REGISTRY',
      'STATUS    : ACTIVE STRIKE AUTHORIZATION'
    ];
    lines.forEach((l, i) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(22, 86 + i * 24, w - 44, 20);
      ctx.fillStyle = i === 4 ? '#f59e0b' : '#e2e8f0';
      ctx.fillText(l, 28, 100 + i * 24);
    });

    ctx.save();
    ctx.translate(292, 224);
    ctx.rotate(-0.07);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(-64, -13, 128, 24);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BURN ON SIGHT', 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderRedwaterRegistryModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#0a0709';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(12, 12, w - 24, 30);
    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('REDWATER VAULT 02 // TIER-0 SHADOW REGISTRY', 22, 31);

    const entries = [
      { code: 'DIR-01', name: 'CHIEF M. HARLAN (VCPD COMMAND)', role: 'PROTECTION' },
      { code: 'DIR-02', name: 'AURELIA PORT AUTHORITY BOARD', role: 'SMUGGLING' },
      { code: 'DIR-03', name: 'NORTH HEIGHTS CAPITAL TRUST', role: 'LAUNDERING' },
      { code: 'DIR-04', name: 'D. CROSS (DIRECTORATE LIAISON)', role: 'ENFORCER' }
    ];

    entries.forEach((e, i) => {
      const y = 78 + i * 32;
      ctx.fillStyle = 'rgba(30, 15, 20, 0.85)';
      ctx.fillRect(22, y - 18, w - 44, 26);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(e.code, 30, y);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText(e.name, 84, y);
      ctx.fillStyle = '#f59e0b';
      ctx.fillText(e.role, 312, y);
    });

    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('STATUS: LOCKDOWN ALARM ARMED — EVACUATE IMMEDIATELY', 24, h - 26);
  }

  private renderAdrianLastLetter(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Warm dark desk mat border
    ctx.fillStyle = '#0f1216';
    ctx.fillRect(0, 0, w, h);

    // Aged cream paper sheet
    ctx.fillStyle = '#e7dec8';
    ctx.fillRect(28, 16, w - 56, h - 32);
    ctx.strokeStyle = '#b4a586';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 16, w - 56, h - 32);

    // Fold crease line
    ctx.strokeStyle = 'rgba(120, 100, 72, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, h / 2);
    ctx.lineTo(w - 28, h / 2);
    ctx.stroke();

    // Letter text
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('Lena,', 48, 44);

    ctx.font = '10.5px Georgia, serif';
    const body = [
      "If you're reading this, I ran out of road.",
      "I never wanted Kaleb near the ledger. Tell him",
      "not to become what I became trying to fix this city.",
      "",
      "There is a second key under Redwater Dockyard —",
      "the names above Albright. Finish it cleanly, or walk",
      "away while you both still have a future.",
      "",
      "— Dad (Adrian Voss)"
    ];
    body.forEach((line, i) => {
      ctx.fillText(line, 48, 68 + i * 18);
    });

    // Bottom evidence stamp
    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText('RECOVERED // ACT IV — THE MEETING', 48, h - 26);
  }

  private renderAct3EpilogueModal(subtitle: string, stampText: string, accent: string): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    ctx.fillStyle = '#090b10';
    ctx.fillRect(0, 0, w, h);

    // Outer frame
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Top banner
    ctx.fillStyle = '#111827';
    ctx.fillRect(16, 16, w - 32, 34);
    ctx.fillStyle = accent;
    ctx.font = 'bold 11px monospace';
    ctx.fillText('NEON ASHES // ACT III CASE SUMMARY', 26, 37);

    // Headline
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('VESPERA CITY — ENDGAME', 26, 78);

    ctx.fillStyle = accent;
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText(subtitle, 26, 98);

    // Summary lines
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '9px monospace';
    const lines = [
      'SUBJECT 01 : VANCE ALBRIGHT (COUNCILMAN)   [RESOLVED]',
      'SUBJECT 02 : VINCENT DRAKE (SYNDICATE)     [RESOLVED]',
      'INFORMANT  : ADRIAN VOSS ("GREASEMONKEY")  [HONORED]',
      'BROADCAST  : VBN CH-09 BLACK LEDGER FEED   [100% LIVE]',
      'REWARD     : +$10,000 FINALE SETTLEMENT'
    ];
    lines.forEach((line, idx) => {
      const y = 128 + idx * 19;
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(30,41,59,0.55)' : 'rgba(15,23,42,0.35)';
      ctx.fillRect(24, y - 12, w - 48, 17);
      ctx.fillStyle = idx === 4 ? '#f59e0b' : '#e2e8f0';
      ctx.fillText(line, 30, y);
    });

    // Angled official stamp
    ctx.save();
    ctx.translate(290, 224);
    ctx.rotate(-0.08);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(-72, -14, 144, 26);
    ctx.fillStyle = accent;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(stampText, 0, 3);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  private renderBroadcastSignalModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Obsidian broadcast monitor background
    ctx.fillStyle = '#070a0f';
    ctx.fillRect(0, 0, w, h);

    // Subtle scanlines
    ctx.fillStyle = 'rgba(229, 142, 38, 0.05)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 2);
    }

    // Double amber border
    ctx.strokeStyle = '#e58e26';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(13, 13, w - 26, h - 26);

    // Top live broadcast header bar
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(14, 14, w - 28, 28);
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(28, 28, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('ON AIR // VBN CH-09 EMERGENCY OVERRIDE', 40, 32);

    // Signal strength / carrier info
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('FREQ: 548.25 MHz  |  BITRATE: 18.4 Mbps  |  SIGNAL: 98% LOCK', 22, 58);

    // Animated-style waveform visualization
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, 68, w - 40, 62);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 68, w - 40, 62);

    ctx.strokeStyle = '#e58e26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 24; x < w - 24; x += 4) {
      const t = (x - 24) / 14;
      const amp = 10 + Math.sin(t * 0.7) * 12;
      const y = 99 + Math.sin(t * 1.9) * amp;
      if (x === 24) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Packet payload checklist
    const packets = [
      { label: 'PKT-01  BLACK LEDGER WIRE TRANSFERS ($4.2M)', status: 'TRANSMITTED', color: '#34d399' },
      { label: 'PKT-02  VSS SUITE 4B CCTV (ALBRIGHT + DRAKE)', status: 'TRANSMITTED', color: '#34d399' },
      { label: 'PKT-03  ADRIAN VOSS IA DOSSIER [GREASEMONKEY]', status: 'UPLOADING 94%', color: '#f59e0b' },
      { label: 'PKT-04  MARA VALE SPECIAL REPORT MASTER', status: 'QUEUED', color: '#38bdf8' }
    ];

    packets.forEach((p, i) => {
      const y = 152 + i * 21;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(15, 23, 42, 0.75)' : 'rgba(15, 23, 42, 0.35)';
      ctx.fillRect(20, y - 12, w - 40, 18);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(p.label, 26, y);
      ctx.fillStyle = p.color;
      ctx.font = 'bold 8px monospace';
      ctx.fillText(p.status, 300, y);
    });

    // Bottom stamp
    ctx.fillStyle = '#e58e26';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('RELAY NODE: EAST RIDGE VBN-09  •  DO NOT SEVER POWER', 22, 240);
  }

  private renderBlackLedgerWireModal(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Dark charcoal obsidian background
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Subtle CRT scanlines
    ctx.fillStyle = 'rgba(16, 185, 129, 0.04)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 2);
    }

    // Outer double emerald security border
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Top Header Bar
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(14, 14, w - 28, 28);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('VESPERA MUNICIPAL TRUST // EXECUTIVE ARCHIVE', 22, 32);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '8.5px monospace';
    ctx.fillText('TERM: VMT-EXEC-014 | ROUTE: SWIFT-OFFSHORE (CAYMAN / LIECHTENSTEIN)', 22, 54);

    // Wire Transfer Table Header
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(18, 64, w - 36, 18);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText('DATE', 24, 76);
    ctx.fillText('BENEFICIARY', 90, 76);
    ctx.fillText('ACCT NUMBER', 240, 76);
    ctx.fillText('AMOUNT (USD)', 320, 76);

    // Dividing rule
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(18, 83);
    ctx.lineTo(w - 18, 83);
    ctx.stroke();

    // Data Rows
    const rows = [
      { date: '2026-08-14', entity: 'APEX LAND HOLDINGS LLC', acct: '#883-9102-CY', amount: '$1,250,000', color: '#38bdf8' },
      { date: '2026-08-28', entity: 'MERIDIAN PROPERTIES CORP', acct: '#402-1823-SW', amount: '$1,500,000', color: '#cbd5e1' },
      { date: '2026-09-02', entity: 'V. ALBRIGHT BLIND TRUST', acct: '#091-7741-LI', amount: '$850,000', color: '#f59e0b' },
      { date: '2026-09-10', entity: 'MARROW SYNDICATE SPEC', acct: '#662-3904-PA', amount: '$600,000', color: '#f87171' }
    ];

    rows.forEach((r, idx) => {
      const y = 98 + idx * 20;
      if (idx % 2 === 0) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
        ctx.fillRect(18, y - 11, w - 36, 18);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = '8.5px monospace';
      ctx.fillText(r.date, 24, y);

      ctx.fillStyle = r.color;
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(r.entity, 90, y);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '8.5px monospace';
      ctx.fillText(r.acct, 240, y);

      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(r.amount, 320, y);
    });

    // Summary Box
    ctx.fillStyle = 'rgba(6, 78, 59, 0.5)';
    ctx.fillRect(18, 180, w - 36, 32);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 180, w - 36, 32);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('TOTAL DISBURSED: $4,200,000 [FLAGGED: ILLICIT EMBEZZLEMENT]', 26, 195);
    ctx.fillStyle = '#34d399';
    ctx.font = '8px monospace';
    ctx.fillText('DIRECT TRANSFERS AUTHORIZED VIA MUNICIPAL INFRASTRUCTURE BOND FUND', 26, 206);

    // Subpoena Evidence / Confidential Stamped Badge
    ctx.save();
    ctx.translate(285, 222);
    ctx.rotate(-0.06);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-6, -10, 100, 20);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('CONFIDENTIAL // SUBPOENA', -2, 3);
    ctx.restore();

    // Export complete status
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText('[EXPORT COMPLETE // 256-BIT AES ENCRYPTED]', 24, 234);
  }

  private renderAlbrightDrakeCCTV(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Dark security room monitor background
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, w, h);

    // Scanlines
    ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 2);
    }

    // Outer CRT bezel border
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Camera header
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('CAM-04 [VSS EXECUTIVE SUITE 4B]', 22, 28);

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(w - 75, 25, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = 'bold 9px monospace';
    ctx.fillText('REC', w - 65, 28);

    // Conference Table
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(70, 155, 260, 24);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.strokeRect(70, 155, 260, 24);

    // Left Silhouette: Councilman Vance Albright in suit
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(135, 115, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(122, 126, 26, 32);

    // Right Silhouette: Vincent Drake with trench coat & collar
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(265, 112, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(250, 124, 30, 34);

    // Manila envelope & Bond certificates on table
    ctx.fillStyle = '#d97706';
    ctx.fillRect(185, 150, 32, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('BOND DISBURSAL', 165, 178);

    // Corner reticles
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
    ctx.lineWidth = 1;
    const clen = 14;
    ctx.beginPath(); ctx.moveTo(20, 20 + clen); ctx.lineTo(20, 20); ctx.lineTo(20 + clen, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 20 - clen, 20); ctx.lineTo(w - 20, 20); ctx.lineTo(w - 20, 20 + clen); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, h - 20 - clen); ctx.lineTo(20, h - 20); ctx.lineTo(20 + clen, h - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - 20 - clen, h - 20); ctx.lineTo(w - 20, h - 20); ctx.lineTo(w - 20, h - 20 - clen); ctx.stroke();

    // Timestamp
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px monospace';
    ctx.fillText('2026-09-08 02:44:19 UTC // ENCRYPTED ARCHIVE', 22, h - 18);
  }

  private renderAdrianInformantFile(): void {
    const ctx = this.photoCanvas.getContext('2d');
    if (!ctx) return;
    const w = this.photoCanvas.width;
    const h = this.photoCanvas.height;

    // Manila police folder background
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#292524';
    ctx.fillRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Header Badge Bar
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(16, 16, w - 32, 28);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px "Chakra Petch", monospace';
    ctx.fillText('VESPERA POLICE DEPARTMENT • INTERNAL AFFAIRS DIVISION', 24, 34);

    // Classification Ref
    ctx.fillStyle = '#a8a29e';
    ctx.font = '9px monospace';
    ctx.fillText('FILE REF: #IA-8812-VOSS // CLASSIFIED: LEVEL 4', 24, 60);

    // Informant Data Grid
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('INFORMANT: ADRIAN VOSS (CODENAME: GREASEMONKEY)', 24, 82);

    ctx.fillStyle = '#e7e5e4';
    ctx.font = '9px monospace';
    ctx.fillText('RECRUITED: 2024-03-12 BY DET. MARCUS WARD', 24, 100);
    ctx.fillText('MISSION: INFILTRATE MARROW FREIGHT SUPPLY ROUTES', 24, 116);
    ctx.fillText('TARGET: MERIDIAN LOGISTICS & V. ALBRIGHT PAYOFFS', 24, 132);

    // Red Compromised Stamp
    ctx.save();
    ctx.translate(260, 165);
    ctx.rotate(-0.08);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.0;
    ctx.strokeRect(-8, -14, 130, 28);
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('COMPROMISED', 4, 4);
    ctx.font = '8px monospace';
    ctx.fillText('LEAK IN PRECINCT 3', 6, 16);
    ctx.restore();

    // Hand-signed note at bottom
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'italic 10px sans-serif';
    ctx.fillText('"Adrian wasn\'t dirty. He was trying to protect Lena." — Det. Ward', 24, 215);

    // Verification seal
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 226, w - 36, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText('AUTHENTICATED IA EVIDENCE // SIGNATORY: DET. M. WARD', 26, 240);
  }

  public hideEvidence(): void {
    this.isEvidenceOpen = false;
    this.evidenceModalEl.classList.add('hidden');
    if (this.evidenceClickHandler) {
      this.continueMissionBtn.removeEventListener('click', this.evidenceClickHandler);
      this.evidenceClickHandler = null;
    }
  }

  // Mission Passed Banner
  public showMissionPassed(missionTitle: string, rewardText: string, onContinue: () => void): void {
    const resultTitle = document.getElementById('result-title')!;
    const resultSub = document.getElementById('result-sub')!;
    const resultReward = document.getElementById('result-reward')!;

    this.clearResultHandlers();

    this.missionResultBannerEl.classList.remove('failed');
    resultTitle.innerText = 'MISSION PASSED';
    resultSub.innerText = missionTitle;
    resultReward.innerText = rewardText;

    if (this.resultRetryBtn) {
      this.resultRetryBtn.classList.add('hidden');
    }
    this.resultContinueBtn.innerText = 'CONTINUE TO FREE ROAM';

    this.isMissionResultOpen = true;
    this.missionResultBannerEl.classList.remove('hidden');

    this.resultContinueHandler = () => {
      this.isMissionResultOpen = false;
      this.missionResultBannerEl.classList.add('hidden');
      this.clearResultHandlers();
      onContinue();
    };
    this.resultContinueBtn.addEventListener('click', this.resultContinueHandler);
  }

  // Mission Failed Banner
  public showMissionFailed(
    missionTitle: string,
    reasonText: string,
    onRetry: () => void,
    onAbandon: () => void
  ): void {
    const resultTitle = document.getElementById('result-title')!;
    const resultSub = document.getElementById('result-sub')!;
    const resultReward = document.getElementById('result-reward')!;

    this.clearResultHandlers();

    this.missionResultBannerEl.classList.add('failed');
    resultTitle.innerText = 'MISSION FAILED';
    resultSub.innerText = missionTitle;
    resultReward.innerText = reasonText;

    this.isMissionResultOpen = true;
    this.missionResultBannerEl.classList.remove('hidden');

    if (this.resultRetryBtn) {
      this.resultRetryBtn.classList.remove('hidden');
      this.resultRetryBtn.innerText = 'RETRY MISSION';

      this.resultRetryHandler = () => {
        this.isMissionResultOpen = false;
        this.missionResultBannerEl.classList.add('hidden');
        this.clearResultHandlers();
        onRetry();
      };
      this.resultRetryBtn.addEventListener('click', this.resultRetryHandler);
    }

    this.resultContinueBtn.innerText = 'ABANDON MISSION (FREE ROAM)';
    this.resultContinueHandler = () => {
      this.isMissionResultOpen = false;
      this.missionResultBannerEl.classList.add('hidden');
      this.clearResultHandlers();
      onAbandon();
    };
    this.resultContinueBtn.addEventListener('click', this.resultContinueHandler);
  }

  private clearResultHandlers(): void {
    if (this.resultContinueHandler) {
      this.resultContinueBtn.removeEventListener('click', this.resultContinueHandler);
      this.resultContinueHandler = null;
    }
    if (this.resultRetryHandler && this.resultRetryBtn) {
      this.resultRetryBtn.removeEventListener('click', this.resultRetryHandler);
      this.resultRetryHandler = null;
    }
  }

  /** Force-closes a Passed/Failed banner (debug warps, save loads). */
  public dismissMissionResult(): void {
    this.isMissionResultOpen = false;
    this.missionResultBannerEl.classList.add('hidden');
    this.clearResultHandlers();
  }

  // Controls Modal
  public showControls(): void {
    this.controlsHelpEl.classList.remove('hidden');
  }

  public hideControls(): void {
    this.controlsHelpEl.classList.add('hidden');
  }

  public toggleControls(): void {
    this.controlsHelpEl.classList.toggle('hidden');
  }

  // Wasted Screen
  public showWasted(medicalFee: number, onRespawn: () => void): void {
    if (!this.wastedScreenEl) return;
    if (this.wastedFeeEl) {
      this.wastedFeeEl.innerText = `-$${medicalFee}`;
    }
    if (this.wastedProgressBarEl) {
      this.wastedProgressBarEl.style.width = '0%';
    }
    this.wastedScreenEl.classList.remove('hidden');

    // Trigger progress animation
    requestAnimationFrame(() => {
      if (this.wastedProgressBarEl) {
        this.wastedProgressBarEl.style.width = '100%';
      }
    });

    if (this.wastedTimeout) {
      clearTimeout(this.wastedTimeout);
    }

    this.wastedTimeout = setTimeout(() => {
      this.wastedTimeout = null;
      this.hideWasted();
      onRespawn();
    }, 3200);
  }

  public setWantedStars(count: number): void {
    this.wantedStars.forEach((star, idx) => {
      if (idx < count) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });
  }

  public get isWastedOpen(): boolean {
    return !!this.wastedScreenEl && !this.wastedScreenEl.classList.contains('hidden');
  }

  public hideWasted(): void {
    if (!this.wastedScreenEl) return;
    if (this.wastedTimeout) {
      clearTimeout(this.wastedTimeout);
      this.wastedTimeout = null;
    }
    this.wastedScreenEl.classList.add('hidden');
    if (this.wastedProgressBarEl) {
      this.wastedProgressBarEl.style.width = '0%';
    }
  }
}

function cameraIsAiming(player: Player): boolean {
  return (player as any).isAiming;
}
