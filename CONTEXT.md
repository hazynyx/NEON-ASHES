# NEON ASHES — CONTEXT & LIVING MEMORY

## 1. PROJECT IDENTITY
- **Title:** NEON ASHES
- **Genre:** Open-world third-person action-adventure / crime drama
- **Setting:** Vespera City (fictional coastal metropolis in Aurelia)
- **Protagonist:** Kaleb Voss (27, mechanic / courier searching for missing sister Lena Voss)
- **Target Platform:** Desktop Web Browser (Chromium-first, WebGL/Three.js)
- **Design Philosophy:** Real playable game first (vertical slice), modular systems, data-driven missions, no fake buttons/placeholders, NO glassmorphism.

---

## 2. CURRENT DEVELOPMENT STATUS
- **Overall Completion:** 100% (**30/30 canonical main missions `M01–M30` + 20/20 side missions + 7/7 §30 Random Events + Phase 7 World Simulation + Phase 8 Visual Polish + Phase 9 Bundle & Runtime Optimization + Phase 10 QA & SaveSystem v3** Complete and Verified).
- **Current Milestone:** NEON ASHES Canonical 30-Mission Campaign Complete (M01-M30 playable, chained, and verified).
- **Current Focus:** **Phases 7, 8 (§22 Visual Polish), 9 (Optimization), and 10 (QA / Save v3) complete.** Only **Phase 8 (§23 Generated Audio)** remains — `src/audio/AudioManifest.ts` is ready for generated MP3/OGG drop-in whenever the user chooses voices/music/SFX.
- **Last Completed:**
  - **Police Pursuit AI & Dual-Tone Siren System (`src/police/PoliceAI.ts`, `src/audio/AudioManager.ts`):**
    - High-performance `PoliceCruiser` pursuit AI with roof aerodynamic red/blue emergency lightbars (alternating 8Hz flash), predictive lead steering, ramming acceleration, and building collision avoidance.
    - Squad dispatch allocation by wanted star level (1 star = 1 cruiser, 2 stars = 2 cruisers + siren, 3+ stars = 3 cruisers).
    - 65-meter visual perimeter tracking with 10-second evasion countdown timer and uplifting evasion chime (`AudioManager.playLosePolice()`). Evasion is guarded against mid-timer cruiser respawns.
    - Dual-tone sawtooth wail siren modulated by 0.5Hz LFO (+/-160Hz depth) through 1400Hz lowpass filter with smooth ADSR attack and decay.
  - **Mission M09 ("NIGHT SHIFT"):**
    - VSS Strategic Security facility infiltration in West Industrial district (-120, 0, -80).
    - Facility side delivery dock breach, server room terminal hack, and Albright & Drake CCTV surveillance photograph modal (`albright_drake_cctv`).
    - Automated security alarm escalation dispatching 2-star police cordon pursuit with siren audio.
    - High-speed vehicular escape (>80m) completing mission with +$2,200 cash reward.
  - **Mission M10 ("WARD"):**
    - Secret rendezvous at Eastline freight rail yard (75, 0, 85) with Story NPC Detective Marcus Ward (`detective_ward`).
    - Internal Affairs informant dossier inspection modal (`adrian_informant_file`) revealing Adrian Voss was a confidential informant ("GREASEMONKEY").
    - 2-Way strategic choice branching: Strategy A (Police IA Support, federal warrants) vs Strategy B (Rogue Vigilante, direct strike).
    - Strategic debriefing with investigative journalist Mara Vale at Southside Diner, chaining into the Act III climax prelude.
  - **Automated Verification Suites:**
    - `scripts/test_police_ai.js`: 4/4 assertions passed (Initial state, 2-star pursuit, 10s evasion clearance, Debug menu wanted level toggle).
    - `scripts/test_m09_m10.js`: All M09 and M10 objectives, evidence modals, choices, and completion verified.
    - `scripts/test_e2e_campaign.js`: 114/114 assertions passed (100% pass rate) across full sequential chaining M01->M10 and all 7 milestone deep-progression suites.
- **Currently Broken:** None. All 10 missions, police pursuits, evasion mechanics, evidence modals, and choice branches pass all automated browser tests.
- **Next Tasks:**
  1. Push accumulated micro-commits to `origin/main` when ready.
  2. Begin Act IV or optional side mission arcs (Jonah/Mara/Nora/Ward).

---

## 3. SYSTEM STATUS OVERVIEW

| System | Status | Notes |
| :--- | :--- | :--- |
| Project Foundation & Build System | [COMPLETE] | Vite 6 + TypeScript + Three.js 0.170 |
| Game Loop & State Machine | [COMPLETE] | Fixed 60Hz physics accumulator + variable rendering |
| Input Management | [COMPLETE] | Keyboard (WASD/Shift/Space/C/E/F/R/1/2/3), Mouse look, Pointer Lock API |
| 3D Rendering & Camera | [COMPLETE] | Three.js WebGL renderer, ACES tone mapping, spring 3rd-person & chase camera |
| Player Movement & Physics | [COMPLETE] | Walk, jog, sprint with stamina drain, jump, crouch, collision sliding |
| Vehicle Controller & Physics | [COMPLETE] | Vesper Sedan with steering, braking, speed readout in MPH, enter/exit [E] |
| World & City District (Eastline & Harbor) | [COMPLETE] | Multi-lane avenues, lit window facades, Pier 19 docks, Warehouse 19, POIs |
| NPC & Traffic AI | [COMPLETE] | Multi-lane civilian traffic with collision braking & carjacking + animated sidewalk pedestrians |
| Combat & Enemy AI | [COMPLETE] | Marrow Syndicate enforcers, line-of-sight shooting, hit detection, flinch, death |
| Weapons & Arsenal | [COMPLETE] | Service Pistol (12/clip) + 12G Tactical Shotgun (6/tube, spread pellets), hotkeys |
| Police & Wanted System | [COMPLETE] | Multi-star pursuit cruiser dispatch, strobe lights, siren audio, 65m perimeter evasion countdown |
| Mission Engine & Objectives | [COMPLETE] | Data-driven framework with distance tracking, choices, and auto-triggers |
| Mission M01 — Home Again | [COMPLETE] | Playable start-to-finish with dialogue, evidence inspection, and reward |
| Mission M02 — Old Debts | [COMPLETE] | Playable start-to-finish: Jonah dialogue, safe cracking, syndicate shootout, escape |
| Mission M03 — The Harbor | [COMPLETE] | Playable start-to-finish: Pier 19, surveillance stakeout, courier pursuit, key retrieval |
| Mission M04 — Cold Storage | [COMPLETE] | Playable start-to-finish: Warehouse 19 interior, manifest inspection, drive pickup, ambush, escape |
| Mission M05 — The Journalist | [COMPLETE] | Playable start-to-finish: Southside Diner, Mara Vale dialogue, Meridian office infiltration, evidence |
| Mission M06 — Bad Business | [COMPLETE] | Playable start-to-finish: Redevelopment tailing, bribe photograph modal, Apex shell company |
| Mission M07 — Old Friends | [COMPLETE] | Playable start-to-finish: 3-way debt resolution branching (A: payoff, B: shootout, C: Drake job) |
| Mission M08 — Paper Trail | [COMPLETE] | Playable start-to-finish: Municipal Trust infiltration, archive search, wire ledger modal, escape |
| Mission M09 — Night Shift | [COMPLETE] | Playable start-to-finish: VSS facility breach, terminal access, CCTV modal, 2-star police evasion |
| Mission M10 — Ward | [COMPLETE] | Playable start-to-finish: Rail yard rendezvous, Det. Ward IA dossier modal, Strategy A/B choice, Mara debrief |
| UI & HUD (No Glassmorphism) | [COMPLETE] | Solid dark surfaces (`#0B0D0F`, `#15181B`, `#E58E26`), minimap, speedo, modals |
| Developer Debug & Mission Warp Menu | [COMPLETE] | Dedicated developer console (`F2` / `~` / HUD `DEV [F2]`), mission warp, objective jump, fast travel to 11 POIs, cheats, spawner |
| Pause Menu & System Hub | [COMPLETE] | Integrated hub (`ESC`/`P`) with tabs for Map, Log, Graphics, Settings, Save/Load, Controls |
| Tactical World Map & GPS | [COMPLETE] | 2D vector map canvas (`M` key) showing streets, landmarks, vehicle, objective, and player arrow |
| Graphic & Audio Settings | [COMPLETE] | Real-time sliders/toggles: Exposure (0.8–2.4x), Shadows, Res Scale (50–100%), Fog, Volume, Sens, Invert Y |
| Audio & Sound Synthesizer | [COMPLETE] | Web Audio API procedural synthesis with zero missing asset latency |
| Persistence & Save/Load | [COMPLETE] | Multi-slot local persistence (Autosave, Slot 1–3) with manual save/load, mission names & timestamps |

---

## 4. MISSION IMPLEMENTATION STATUS

- **M01 — Home Again:** [COMPLETE]
  - Drive to Lena's apartment in Eastline [COMPLETE]
  - Talk to Mrs. Gable [COMPLETE]
  - Enter Lena's apartment [COMPLETE]
  - Search desk & bookcase for evidence [COMPLETE]
  - Inspect Harbor Photograph modal [COMPLETE]
  - Complete mission & receive $500 + ammo + safehouse [COMPLETE]
- **M02 — Old Debts:** [COMPLETE]
  - Drive to Adrian's Auto Repair garage in Southside [COMPLETE]
  - Talk to Jonah Reyes [COMPLETE]
  - Open garage shutter and enter [COMPLETE]
  - Crack Adrian's workbench safe [COMPLETE]
  - Survive Marrow Syndicate ambush shootout [COMPLETE]
  - Escape the area in vehicle [COMPLETE]
  - Complete mission & receive $800 + shotgun unlock [COMPLETE]
- **M03 — The Harbor:** [COMPLETE]
  - Drive to Pier 19 in Old Harbor [COMPLETE]
  - Reach container stack vantage point [COMPLETE]
  - Stake out crate exchange using binoculars [COMPLETE]
  - Pursue and intercept courier vehicle [COMPLETE]
  - Recover Pier 19 Cold Storage Key [COMPLETE]
  - Escape harbor area with key [COMPLETE]
  - Complete mission & receive $1000 + Pier 19 Key [COMPLETE]
- **M04 — Cold Storage:** [COMPLETE]
  - Return to Pier 19 Warehouse 19 with keycard [COMPLETE]
  - Unlock high-security roll-up gate [COMPLETE]
  - Search office terminal & inspect Meridian manifest [COMPLETE]
  - Recover encrypted military data drive from Locker 4B [COMPLETE]
  - Eliminate arriving Syndicate heavy guards [COMPLETE]
  - Escape Pier 19 perimeter with evidence [COMPLETE]
  - Complete mission & receive $1500 + Military Drive + Shotgun ammo [COMPLETE]
- **M05 — The Journalist:** [COMPLETE]
  - Travel to Southside Diner in Southside Industrial [COMPLETE]
  - Meet investigative reporter Mara Vale on the diner patio [COMPLETE]
  - Branching dialogue regarding Lena's investigation and decrypting the drive [COMPLETE]
  - Infiltrate Meridian Properties corporate development office [COMPLETE]
  - Photograph confidential municipal buyout accord linking Albright to Syndicate [COMPLETE]
  - Return to Southside Diner and debrief Mara Vale [COMPLETE]
  - Complete mission & receive $1,800 + Decrypted Audio Journal Tape [COMPLETE]
- **M06 — Bad Business:** [COMPLETE]
  - Tail contractor Dominic Alvarez through the Eastline redevelopment site [COMPLETE]
  - Photograph the Marrow Syndicate payoff and identify Apex Land Holdings [COMPLETE]
  - Evade surveillance and expose the shell company [COMPLETE]
  - Complete mission & receive $2,000 + Apex lead [COMPLETE]
- **M07 — Old Friends:** [COMPLETE]
  - Drive to Adrian's garage and talk to Jonah Reyes [COMPLETE]
  - Resolve the $2,000 debt via 3-way branch: cash payoff, shootout, or Drake contraband job [COMPLETE]
  - Debrief Jonah and complete mission & receive $2,500 + world-state flags [COMPLETE]
- **M08 — Paper Trail:** [COMPLETE]
  - Meet Mara Vale at the Southside Diner patio [COMPLETE]
  - Infiltrate Vespera Municipal Trust, search the archive, and download the Black Ledger wire transfers [COMPLETE]
  - Evade Vespera Security and complete mission & receive $3,000 + Act II finale fanfare [COMPLETE]
- **M09 — Night Shift:** [COMPLETE]
  - Drive to VSS Strategic Security facility in West Industrial [COMPLETE]
  - Infiltrate facility via side delivery dock [COMPLETE]
  - Access central security console in server room [COMPLETE]
  - Photograph surveillance monitor showing Albright & Drake meeting [COMPLETE]
  - Download encrypted facility access logs from server terminal [COMPLETE]
  - Evade high-alert 2-star security cordon (>80m from facility) [COMPLETE]
  - Complete mission & receive $2,200 + VSS Keycard + Climax Lead [COMPLETE]
- **M10 — Ward:** [COMPLETE]
  - Meet Detective Marcus Ward at secluded Eastline rail yard [COMPLETE]
  - Confront Detective Ward near unmarked sedan [COMPLETE]
  - Inspect Adrian's confidential VCPD IA informant dossier [COMPLETE]
  - Choose strategy: [1] Hand over evidence (Police IA Support) | [2] Rogue Vigilante (Direct Strike) [COMPLETE]
  - Debrief with Mara Vale to initiate final assault [COMPLETE]
  - Complete mission & receive $2,500 + IA Dossier + Final Assault Unlocked [COMPLETE]
- **M11 — Broadcast:** [COMPLETE]
  - Drive to VBN Broadcast Relay Station on East Ridge `(128, 0, -25)` [COMPLETE]
  - Breach VBN Broadcast Relay lobby entrance [COMPLETE]
  - Patch Mara's encrypted drive into the VBN uplink console (M10-choice-aware dialogue) [COMPLETE]
  - Inspect live transmission packet on Broadcast Signal Monitor (`vbn_broadcast_signal` modal) [COMPLETE]
  - Hold the relay station & neutralize Drake's hit squad (2 guards / 1-star IA branch vs 3 guards / 2-star Vigilante branch) [COMPLETE]
  - Escape VBN blackout perimeter (>85m) & receive $3,500 + Citywide Broadcast Live [COMPLETE]
- **M12 — Endgame // Showdown:** [COMPLETE]
  - Drive to Drake's Waterfront Compound at Old Harbor West `(-70, 0, -175)` [COMPLETE]
  - Breach compound courtyard gate (`[E]`) [COMPLETE]
  - Neutralize Syndicate security detail (3 guards / 0 stars on IA branch vs 4 guards / 2 stars on Vigilante branch) [COMPLETE]
  - Confront Councilman Albright & Vincent Drake at the helipad [COMPLETE]
  - Choose Final Verdict: `[1]` Federal Arrest (Justice) | `[2]` Public Exposure | `[3]` Shadow Buyout [COMPLETE]
  - Inspect tailored Act III Case Closed Epilogue Dossier modal (`act3_epilogue_*`) & receive `+$10,000` [COMPLETE]
- **M13 — The Meeting (Act IV Opening):** [COMPLETE]
  - Drive to quiet Coastal Pier Overlook east of Old Harbor `(115, 0, -155)` [COMPLETE]
  - Meet Lena Voss (`lena_voss`) on the boardwalk — dialogue reacts to M12 `finalVerdict` [COMPLETE]
  - Hear Lena's confession & read Adrian Voss's final letter (`adrian_last_letter` modal) [COMPLETE]
  - Return to pier entrance & receive `+$3,000` + Redwater Dockyard Act IV lead [COMPLETE]
- **M14 — Redwater Vault (Act IV):** [COMPLETE]
  - Drive south to Redwater Dockyard Archive Vault `(0, 0, 145)` [COMPLETE]
  - Unlock vault blast gate & neutralize 3 shadow-syndicate vault guards [COMPLETE]
  - Decrypt Master Registry Terminal & inspect `redwater_shadow_registry` modal (Chief Harlan, Aurelia Directorate, D. Cross) [COMPLETE]
  - Escape Redwater lockdown (>80m, 2-star pursuit) & receive `+$5,000` [COMPLETE]
- **M15 — North Heights (Act IV):** [COMPLETE]
  - Drive to North Heights Capital Tower `(-100, 0, -150)` [COMPLETE]
  - Breach executive lobby & neutralize 3 Directorate operatives [COMPLETE]
  - Access D. Cross's executive terminal & inspect `directorate_kill_order` burn order modal [COMPLETE]
  - Escape North Heights crackdown (>85m, 3-star pursuit) & receive `+$6,000` [COMPLETE]
- **M16 — Security Breach (Act III):** [COMPLETE] — Silver Coast Relay Substation, VSS patrol, `m16_comms_intercept` spectrogram confirming Lena alive.
- **M17 — The Message (Act III):** [COMPLETE] — Trace `"Stop looking for me."` with Nora Kess (Kess Signal Loft + Relay), `m17_traced_message` modal.
- **M18 — Father's File (Act III):** [COMPLETE] — VCPD Precinct 09 Annex, Adrian's sealed police file & wiretaps, 4★ **Helicopter Air Support** escape.
- **M19 — Burn Notice (Act III Finale):** [COMPLETE] — Adrian's Auto Repair strike team defense, multi-district escape, `highSecurityAlert = true`.
- **M20 — The Meeting (Act IV Opening):** [COMPLETE] — Coastal Pier Overlook reunion with Lena Voss (**no combat, no chase**, premature campaign end removed).
- **M21 — Family Business (Act IV):** [COMPLETE] — Adrian's final investigation & hidden letter (`adrian_last_letter`).
- **M22 — The Cleanup (Act IV):** [COMPLETE] — Protect dynamic ally (`Mara` / `Ward` / `Nora` / `Jonah` based on earlier choices).
- **M23 — Broken Alliances (Act IV):** [COMPLETE] — Drake 3-way deal (`[1]` Help / `[2]` Refuse / `[3]` Pretend & Betray) at Waterfront Compound.
- **M24 — The Fall (Act IV):** [COMPLETE] — Redwater ambush, dynamic traitor (`m24Traitor`), Lena disappears again.
- **M25 — Ashes (Act IV Finale):** [COMPLETE] — Return to Adrian's garage, hidden cassette modal (`m25_adrian_recording`: `"Do not become me."`).
- **M26 — The Archive (Act V Opening):** [COMPLETE] — Team prep at Kess Signal Loft (`[1]` Nora Hack / `[2]` Ward Support / `[3]` Direct Assault).
- **M27 — City of Secrets (Act V):** [COMPLETE] — Extract final evidence at North Heights Capital Tower.
- **M28 — Crossing the Line (Act V):** [COMPLETE] — Confront Damien Cross at Silver Coast Hangar (`[1]` Kill / `[2]` Expose / `[3]` Leverage), `crossAlive`, master keycard.
- **M29 — The Ledger (Act V):** [COMPLETE] — **5-way archive decision** (`[1]` Release All / `[2]` Selected / `[3]` Authorities / `[4]` Sell / `[5]` Destroy), `ledgerIntegrity`.
- **M30 — Last Light (Act V Grand Finale):** [COMPLETE] — Vespera City Hall Plaza confrontation with Chief Harlan, 5 tailored *Vespera Chronicle* epilogues, `campaignComplete = true`, `+$20,000`.
- **Side Mission J01 — Running on Empty (Jonah Arc):** [COMPLETE]
  - Talk to Jonah Reyes outside Adrian's Auto Repair [COMPLETE]
  - Track stolen Metro Sport Coupe to South-West Industrial Chop-Bay `(-125, 0, 85)` [COMPLETE]
  - Neutralize 2 chop-shop guards & secure coupe [COMPLETE]
  - Deliver coupe back to Adrian's Auto Repair & receive `+$1,500` + Jonah loyalty boost [COMPLETE]
- **Side Mission J02 — The Debt (Jonah Arc):** [COMPLETE] — Clear 2 loan collectors behind Southside Diner, report to Jonah, `+$2,200`.
- **Side Mission J03 — Bad Customers (Jonah Arc):** [COMPLETE] — Defend Adrian's Auto Repair from 3 extortionists, inspect bespoke `j03_extortion_invoice` modal, debrief Jonah, `+$2,600`.
- **Side Mission J04 — Family (Jonah Arc Finale):** [COMPLETE] — Coastal Pier Overlook choice (`[1]` Stay & Rebuild vs `[2]` Leave Vespera), `jonahArcComplete = true`, `+$3,200`.
- **Side Mission N01 — Ghost Hardware (Nora Kess Arc):** [COMPLETE] — New **Kess Signal Loft** landmark `(-125, 0, 15)`, custom standing **Nora Kess** NPC (`nora_kess` w/ diagnostic tablet), recover transceiver from VSS dead-drop, clear 2 VSS sweepers, inspect bespoke `n01_vss_manifest` topology modal, `noraTrustsKaleb = true`, `+$3,000`.
- **Side Mission N02 — Dead Credentials (Nora Kess Arc 02):** [COMPLETE] — Infiltrate VSS server desk (`vssTerminalPos`), inspect `n02_cloned_badge` audit modal (`KESS-N-0419` spoofed by `D. CROSS`), trip **2★ silent alarm**, evade >85m cordon, debrief Nora, `+$3,200`.
- **Side Mission N03 — Black Box (Nora Kess Arc 03):** [COMPLETE] — Clear 3 VSS containment ops at Redwater Dockyard, extract `n03_dragnet_blackbox` telemetry modal (`NK-DRAGNET-v2.4`), deliver to Nora, `+$3,600`.
- **Side Mission N04 — Zero Trace (Nora Kess Arc Finale):** [COMPLETE] — Defend Kess Signal Loft against 3 VSS wipe agents, boot `n04_purge_console` modal, 2-way identity/guilt choice (`[1]` Ghost Nora — hides Nora mesh / `[2]` Mirror Signed Core to IA), `noraArcComplete = true`, `noraTrustsKaleb = true`, `+$4,200`.
- **Side Mission MA01 — Protect the Source (Mara Arc):** [COMPLETE] — Clear 3 Syndicate sweepers at Eastline Rail Yard, confirm with Mara, `+$2,500`.
- **Side Mission MA02 — Off the Record (Mara Arc 02):** [COMPLETE] — Pull killed *Chronicle* galley proofs (`ma02_spiked_proof` modal) from Meridian desk, clear 2 Apex fixers at VBN Relay, return to Mara, `+$2,800`.
- **Side Mission MA03 — Dead Air (Mara Arc 03):** [COMPLETE] — Shut down Silver Coast spoof-rig crew (3 enforcers), inspect `ma03_burner_list` threat log modal, 2-way editorial ethics choice (`[1]` Shield Names / `[2]` Full Attribution), `+$3,100`.
- **Side Mission MA04 — Morning Edition (Mara Arc Finale):** [COMPLETE] — Clear 2 private security guards at City Hall Plaza, publish tailored *Vespera Chronicle* Morning Edition (`ma04_morning_edition_anonymous` / `named` modal), `maraArcComplete = true`, `+$3,800`.
- **Side Mission W01 — Dead Drop (Ward Arc):** [COMPLETE] — Recover IA briefcase at Pier 19, evade 2★ Old Harbor patrol (>80m), `+$2,800`.
- **Side Mission W02 — Internal Affairs (Ward Arc 02):** [COMPLETE] — Clear 2 corrupt patrolmen at Precinct 09 Annex, pull `w02_chain_ledger` modal (Sgt. R. Bell / Chief Harlan override), deliver to Ward, `+$3,200`.
- **Side Mission W03 — Thin Blue Line (Ward Arc 03):** [COMPLETE] — Neutralize 3 hit-crew enforcers at Chop-Bay, secure `w03_informant_affidavit` modal (former dispatcher E. Navarro), evade 2★ sweep (>80m), return to Ward, `+$3,600`.
- **Side Mission W04 — Badge and Oath (Ward Arc Finale):** [COMPLETE] — Escort sealed subpoena to City Hall Plaza, clear 3 dirty-cop enforcers, open `w04_ia_subpoena` modal, 2-way justice/loyalty choice (`[1]` Full Federal Indictment / `[2]` Shield Coerced Rookies), `wardArcComplete = true`, `wardAlliance = true`, `+$4,500`.

---

## 5. WORLD IMPLEMENTATION STATUS
- **Vespera City Districts:**
  - **Eastline / Southside (District 1):** [COMPLETE] Contains Lena's apartment building (128 Eastline), Adrian's old auto repair garage, Southside Diner (24h retro diner with neon and a walkable patio where Mara Vale stands), Eastline freight rail yard (meeting point with Det. Ward), multi-lane avenue network, sidewalks, streetlights, and traffic.
  - **Old Harbor (District 2):** [COMPLETE] Waterfront gantry crane, shipping container stacks, Pier 19 Warehouse 19 with interior and roll-up shutter, Harbor Depot contraband cache.
  - **Central Vesper Corridor:** [COMPLETE] Meridian Properties corporate tower with a hollow, walkable ground-floor archive lobby; Vespera Municipal Trust with a hollow ground-floor archive/terminal suite; Apex Land Holdings shell office; VSS Strategic Security facility (titanium shell, server room, cyan CCTV monitor).
  - **Redwater / North Heights / Silver Coast:** [NOT STARTED]

---

## 6. IMPORTANT ARCHITECTURAL FILES
- `src/main.ts` — Application entry point & bootstrapper
- `src/core/Game.ts` — Master game coordinator tying engine systems together
- `src/core/GameLoop.ts` — Fixed 60Hz physics accumulator and render loop
- `src/core/GameState.ts` — Game mode state machine (Free Roam, Mission, Vehicle, Dialogue)
- `src/core/InputManager.ts` — Unified keyboard, mouse, and Pointer Lock API manager
- `src/core/SaveSystem.ts` — Persistent state storage for player stats and mission progression
- `src/police/PoliceAI.ts` — Police pursuit cruiser AI, dynamic squad dispatch, and visual evasion tracker
- `src/missions/data/M09_NightShift.ts` — Mission M09 data (VSS facility breach, CCTV evidence modal, 2-star escape)
- `src/missions/data/M10_Ward.ts` — Mission M10 data (Det. Ward encounter, Adrian IA dossier, strategy branching)
- `src/rendering/Renderer.ts` — Three.js WebGL renderer setup & tone mapping
- `src/rendering/Camera.ts` — Third-person follow camera with aiming zoom and vehicle chase mode
- `src/rendering/Lighting.ts` — Directional sun/moon with day/night cycle and shadow mapping
- `src/world/World.ts` — City block builder, road network, colliders, and POI markers
- `src/world/ApartmentInterior.ts` — Detached Unit 102 interior cell, props, colliders, and radar floorplan
- `src/world/DestinationMarker.ts` — Floating amber objective pillar, ring, and chevron
- `src/player/Player.ts` — Kaleb Voss character controller, kinematics, and raycast combat
- `src/vehicles/Vehicle.ts` — Arcade vehicle physics, suspension, steering, and wheel animation
- `src/vehicles/VehicleManager.ts` — Spawning, proximity interaction, and enter/exit logic
- `src/ai/NPCManager.ts` — Story NPCs (Mrs. Gable, Jonah Reyes, Mara Vale) and reactive pedestrians
- `src/ai/EnemyAI.ts` — Marrow Syndicate enemy AI with combat state machine and health
- `src/missions/MissionManager.ts` — Active mission state runner and objective coordinator
- `src/missions/data/M01_HomeAgain.ts` — Objective declarations for Mission M01
- `src/missions/data/M02_OldDebts.ts` — Objective declarations for Mission M02
- `src/ui/HUD.ts` — Minimap radar, vitals, speedometer, dialogue overlay, evidence modal
- `src/ui/DebugMenu.ts` — Developer console (mission warp, fast travel, cheats, spawner)
- `src/ui/PauseMenu.ts` — System hub, tactical map, settings, save/load, mission log
- `src/audio/AudioManager.ts` — Procedural Web Audio API sound synthesizer
- `src/audio/NarrationManager.ts` — Web Speech narration queue with stale-callback guards
- `src/style.css` — Authoritative UI stylesheet strictly avoiding glassmorphism

---

## 7. RECENT CHANGES & CHANGE LOG
### 2026-09-12 (Session 5)
- **Vehicle Driving Direction & Mesh Orientation Fix:**
  - Resolved vehicle reversing on W key in `src/vehicles/Vehicle.ts` and `src/vehicles/VehicleManager.ts`.
  - Reoriented 3D car mesh: front bumper, headlights, and front wheels placed along `-Z` (standard forward camera look vector) and rear bumper/taillights at `+Z`.
  - Corrected forward motion vector to `x: -sin(heading), z: -cos(heading)`.
  - Added dual-cone forward headlight beams (`SpotLight` + forward road flood `PointLight`), emissive glowing red taillights with ground reflection, chrome bumper trim, license plate, and rich crimson burgundy metallic paint (`0x6b1a26`).
  - Pressing `W` now accelerates forward into the distance away from camera; `S` brakes and reverses.
- **Lighting & World Visibility Overhaul:**
  - Boosted WebGL ACES tone mapping exposure to `1.45` in `src/rendering/Renderer.ts`.
  - Adjusted atmospheric twilight time to `19.0` (dusk golden hour) in `src/rendering/Lighting.ts`, boosting ambient light to `1.1` (`0x475569`), hemisphere light to `1.0` (`0x93c5fd`), and directional light to `1.4` (sun) / `1.1` (moon).
  - Added a secondary `cityFillLight` (`THREE.DirectionalLight(0x60a5fa, 0.45)`) eliminating pitch-black building silhouettes.
  - Increased streetlight point light intensity to `4.2` with radius `38m` in `src/world/World.ts`.
  - Tuned atmospheric fog in `src/core/Game.ts` from pitch-black `0x0b0d0f, 0.007` to atmospheric indigo `0x131a26, 0.0022`, ensuring clear visibility up to 450m while retaining moody film noir tone.
- **Voice Narration & Monologue System:**
  - Created `src/audio/NarrationManager.ts` utilizing browser Web Speech API (`window.speechSynthesis`) with customized voice pitches (deep noir pitch `0.85`, rate `0.92` for Kaleb, distinct pitches for Mrs. Gable, Jonah, and Syndicate enforcers).
  - Added radio chirp/squelch procedural audio effect (`AudioManager.playRadioClick()`).
  - Integrated full queue system for monologue thoughts and wired dialogue speech synthesis in `src/dialogue/DialogueManager.ts`.
  - Added bottom HUD `#narration-bar` with amber pulse indicator, speaker tag (`KALEB (INTERNAL)`), and high-contrast typography (strictly adhering to solid dark surfaces, NO glassmorphism).
  - Added `#voice-toggle-btn` to top HUD status panel (`VOICE: ON/OFF`).
  - Triggered Kaleb's Prologue Monologue upon entering Vespera City.
- **Verification:**
  - Automated browser subagent playtest verified vehicle forward acceleration with W, illuminated world, glowing taillights, and narration speech/subtitles.
  - Production build passed clean (`npm run build`).

### 2026-09-12 (Session 6)
- **Pause Menu & System Hub (`src/ui/PauseMenu.ts`):**
  - Integrated full console-grade pause menu accessible via `ESC`, `KeyP`, `KeyM`, `F1`, or the top-right HUD `MENU [ESC]` button.
  - Pauses physics and game world loop while keeping UI fully interactive and unlocking pointer lock.
- **2D Tactical World Map & GPS (`M` key / Map Tab):**
  - High-definition 2D canvas map rendering Vespera City waterway (`Vespera Sound`), district boundaries (*Eastline, Southside, Old Harbor Pier 19, Central Vesper*), multi-lane avenue network with centerlines.
  - Interactive tactical POI icons: Lena's Apartment (`128 Eastline`), Adrian's Auto Repair, Pier 19 Warehouse 19, Southside Diner, Parked Vehicle (`Vesper Sedan`), pulsing gold active Mission Objective waypoint, and rotating Cyan GPS player heading arrow.
  - Live coordinates telemetry bar: `GPS [X, Z] | HEADING: ° | DISTRICT`.
- **In-Game Graphic Settings:**
  - Real-time Post-Processing Exposure slider (`0.8x` to `2.4x`, default `1.45x`).
  - Real-Time Dynamic Shadows toggle switch (enables/disables PCF soft shadow maps).
  - Render Resolution Scale dropdown (`100% Native Crisp`, `75% Balanced`, `50% Performance`).
  - Atmospheric Fog Density slider (`0.0005` to `0.0060`, default `0.0022`).
- **In-Game Audio & Game Settings:**
  - Master Volume slider (`0%` to `100%`) hooked directly to `AudioManager.setMasterVolume()`.
  - Voice Narration & Dialogue toggle switch (`NarrationManager.setEnabled()`).
  - Mouse Look Sensitivity slider (`0.4x` to `2.5x`, default `1.0x`) scaling `ThirdPersonCamera`.
  - Invert Mouse Y-Axis pitch toggle switch.
- **Multi-Slot Save / Load System (`src/core/SaveSystem.ts`):**
  - Multi-slot local persistence: `Autosave` checkpoint card + `Manual Slot 1`, `Manual Slot 2`, `Manual Slot 3`.
  - Displays slot status, active mission title, player cash, health percentage, and formatted date/time stamps.
  - Working `SAVE` and `LOAD` actions verified in automated browser playtest.
- **Mission Log & Controls Reference:**
  - Active operation briefing card, objective timeline with completed checkboxes, and dossier archive.
  - Full keyboard & mouse controls grid.

### 2026-11-13 (Session 7)
- **Mission 1 Apartment Interior & Teleportation Overhaul:**
  - **Dedicated Interior Room Cell (`src/world/ApartmentInterior.ts`):**
    - Isolated interior space centered at `(300, 0, -300)` measuring `10m x 8m x 3.4m` preventing collision or audio bleed from city streets.
    - Polished dark oak parquet floor, molded ceiling trim, vintage teal plaster walls, mahogany wainscoting.
    - Investigation desk with pulled-out drawer, spilled Manila folders, papers on floor, overturned wooden chair, corkboard with pinned evidence Polaroids and red yarn.
    - Secret loose floorboard cavity with pulsing gold investigation beacon (`this.floorboardBeacon`).
    - Lena's rumpled bed, navy duvet, nightstand, ransacked bookshelf with knocked-over books.
    - Atmospheric multi-source lighting: warm ambient light (`0xffedd5, 1.8`), ceiling fixture (`3.2`), emerald green banker's lamp (`4.5`), bedside lamp (`2.8`), and window moonlight (`1.6`).
    - Dedicated interior radar floorplan on minimap (`128 EASTLINE // UNIT 102`) with dashed GPS breadcrumb route.
  - **Camera Alignment & Teleport Snap (`src/rendering/Camera.ts`):**
    - Added `snap(targetPos, yaw, pitch, colliders)` instantly placing smoothed target and camera position without lerping across the map.
    - Added auto-snap guard in `Camera.update()` if target jumps > 5.0m to guarantee smooth teleportation.
    - Centered `interiorOffset` to `(0, 1.45, 0)` and set `interiorDistance = 1.85m` for centered over-the-shoulder framing.
    - Clamped indoor camera pitch to `[-Math.PI / 4.5, Math.PI / 3.4]` preventing clipping through floor or ceiling.
  - **Player Teleport & Heading (`src/player/Player.ts`):**
    - Added `teleport(pos, heading)` to cancel previous velocity, sync mesh position and rotation, and face North into the room (`heading = Math.PI`).
    - Exited vehicle state automatically on teleport.
  - **Input & Interaction Glitch Fixes (`src/core/Game.ts` & `src/core/InputManager.ts`):**
    - Added `consumeKey(code)` in `InputManager.ts`.
    - Fixed same-frame entry-to-exit bug where pressing `E` at the door instantly re-triggered the exit door within proximity.
    - Added `isEvidenceOpen` state in `src/ui/HUD.ts` and blocked pointer lock change callback from opening the Pause Menu / Map over the evidence modal.
    - Set `exit_apartment` objective type to `INTERACT` in `src/missions/data/M01_HomeAgain.ts` so proximity does not prematurely trigger mission completion before exiting.
    - Updated porch exit position to `(30, 0, -23.5)` facing South toward Eastline Avenue.
  - **Automated Regression Suite (`scripts/test_m01_apartment.js`):**
    - End-to-end Puppeteer verification testing: entering Unit 102, camera alignment, desk investigation prompt, harbor photo modal examination, exit door prompt, and mission passed rewards.
    - Captured verified screenshots: `m01_apartment_just_entered.png`, `m01_apartment_desk_search_prompt.png`, `m01_apartment_evidence_modal.png`, `m01_apartment_exit_door_prompt.png`, `m01_mission_passed_outside.png`.

### 2026-11-13 (Session 8)
- **GTA 5 Style Camera View Cycling System (`src/rendering/Camera.ts` & `src/core/Game.ts`):**
  - Added multi-perspective camera cycling bound to `V` key, replicating Grand Theft Auto V:
    - **On Foot Modes:** Close Over-The-Shoulder (`1.65m`), Medium Standard (`3.4m`), Far Tactical (`5.8m`), and First-Person Head-Cam (`0.0m`).
    - **In Vehicle Modes:** Vehicle Close Chase (`5.8m`), Vehicle Far Chase (`8.6m`), and Vehicle Hood/Bumper Cam (`0.0m`).
  - Implemented First-Person mesh culling in `Player.ts`: completely hides head, hair, torso, and legs while retaining the right weapon arm, service pistol, and shotgun in view.
  - Added `#camera-view-badge` HUD element with smooth fade-out confirming view mode name (`VIEW // CLOSE`, `VIEW // MEDIUM`, `VIEW // FAR`, `VIEW // FIRST PERSON`, `VEHICLE // HOOD CAM`).
  - Verified across all camera views with screenshot captures (`gta5_camera_close.png`, `gta5_camera_far.png`, `gta5_camera_firstperson.png`, `gta5_camera_vehicle_hood.png`).

- **Player Death System & WASTED Screen (`src/player/Player.ts`, `src/core/Game.ts`, `src/ui/HUD.ts`, `src/style.css`):**
  - Fixed invincibility at 0 HP: `Player.takeDamage()` sets `isDead = true`, cancels horizontal velocity, and triggers ragdoll collapse (`rotation.x = -Math.PI / 2`, `rotation.z = 0.25`, limbs sprawled).
  - Web Audio synthesis `AudioManager.playWastedSound()`: deep sub-bass impact boom (85Hz down to 24Hz), muffled low-pass impact thud, and eerie high-pitched flatline tinnitus tone.
  - Implemented solid `#wasted-screen` overlay (strictly adhering to NO GLASSMORPHISM): dark red radial vignette, solid `#0b0d0f` card with crimson border `#991b1b`, glowing crimson `WASTED` title, medical expense deduction notice (`-$100`), and 3.2-second animated progress bar.
  - Automated clinic respawn: deducts medical fee, restores 100 HP, resets character rotation and limbs, snaps camera, and respawns outside Lena's Apartment Safehouse / Central Metro Clinic at `(30, 0, -22)`.
  - Blocked pointer lock callback from opening the Pause Menu / Map over the WASTED death screen.

- **Adrian's Auto Repair Garage Workshop & Roll-Up Shutter (`src/world/World.ts`):**
  - Replaced legacy solid collision box at `(-60, 0, 50)` with a fully playable, hollow, high-detail automotive workshop ($24\text{m} \times 28\text{m} \times 8.5\text{m}$):
    - Concrete workshop floor with grease stains, oily patina, and yellow hazard safety stripes around work bays.
    - Weathered dark masonry and industrial steel walls with individual Box3 colliders.
    - Large front bay opening with motorized roll-up security shutter door (`8.8m x 5.4m x 0.3m`) that animates upward to $y = 7.8\text{m}$ upon interaction (`[E] Open Workshop Shutter`) and removes shutter collision.
    - Hydraulic twin-post car lift with structural posts and an elevated project sports coupe (`0x991b1b`) suspended at $y = 2.4\text{m}$ with undercarriage inspection light.
    - Adrian's heavy-duty steel-frame hardwood workbench at `(-64, 0, 38)` equipped with cast-iron vice, open socket trays, toolboxes, blueprints, and green-shaded task lamp.
    - Wall-mounted tool pegboard hanging chrome vanadium wrenches and pliers.
    - Adrian's concealed heavy wall safe embedded in back wall at `(-64, 1.5, 36.65)` behind hinged Aurelia vintage license plates with active blinking green LED.
    - Pulsing golden investigation beacon hovering above the safe/workbench for objective `crack_safe`.
    - Heavy storage shelf racks, oxygen/argon welding cylinders, red oil drums, and ceiling fluorescent shop lights.
    - Concrete forecourt driveway apron extending to street with racing tire stacks and work floodlight.

- **Jonah Reyes Story Character & Forecourt Setup (`src/ai/NPCManager.ts`):**
  - Built custom mechanic 3D model for Jonah Reyes:
    - Petrol navy work coveralls (`0x1e3a5f`) with embroidered amber "JONAH" chest badge.
    - Heavy leather toolbelt with hanging socket wrench.
    - Grey mechanic baseball cap with forward visor and weathered facial features.
    - Right arm holding a heavy-duty chrome adjustable torque wrench.
    - Steel-toe work boots with reinforced knee patches.
  - Positioned Jonah in the clear forecourt at `(-56, 0, 67)` facing South towards the approaching street.
  - Relocated conflicting ambient pedestrian to prevent interaction theft.

- **Mission M02 ("Old Debts") Full Playability & Regression Suite (`scripts/test_m02_garage.js`):**
  - Updated M02 objective coordinates and interactions:
    - `drive_to_garage` -> `talk_to_jonah` outside the garage.
    - `enter_garage` raises the workshop shutter with door slam SFX.
    - `crack_safe` at workbench inspects safe, unhides evidence, and unlocks 12G tactical shotgun + ammo.
    - `eliminate_syndicate` spawns 2 Marrow Syndicate ambushers inside the garage entrance.
    - `escape_area` triggers vehicular escape past 65m perimeter.
  - Automated Puppeteer playtest completed 100% of objectives and captured verified screenshots:
    - `gta5_camera_views.png`, `gta5_camera_close.png`, `gta5_camera_far.png`, `gta5_camera_firstperson.png`, `gta5_camera_vehicle_hood.png`.
    - `m02_player_wasted_screen.png`.
    - `m02_jonah_mechanic_talk.png`.
    - `m02_garage_workshop_inside.png`.
    - `m02_crack_safe_prompt.png`.
    - `m02_mission_passed.png`.

### 2026-11-13 (Session 9)
- **Developer Debug Menu & Mission Warp System (`src/ui/DebugMenu.ts`, `src/core/Game.ts`, `src/missions/MissionManager.ts`, `src/player/Player.ts`, `src/vehicles/VehicleManager.ts`):**
  - Implemented full standalone developer debug controller toggled via `F2`, `~` (`Backquote`), or the top-right HUD button (`DEV [F2]`).
  - Strict adherence to solid, grounded UI (NO glassmorphism) using `#0b0d10`, `#11151c`, `#1e293b` with indigo (`#6366f1`) and amber (`#e58e26`) accents.
  - **Missions & Warp Tab:**
    - Dropdown mission selector (M01 Home Again, M02 Old Debts, M03 The Harbor, M04 Cold Storage, M05 The Journalist).
    - Objective stage selector populating real stage names dynamically upon mission selection.
    - **Warp to Mission & Start**: Automatically sets up prerequisites (opens required shutters, sets camera mode, sets ambient time), starts mission cleanly, and warps Kaleb Voss directly to the mission start point.
    - **Jump to Selected Objective**: Directly moves active mission to chosen stage (`MissionManager.jumpToObjective()`) and warps player to that objective's exact coordinates.
    - **Advance +1 Objective** & **Instant Pass Mission** for rapid testing workflows.
    - Real-time active mission readout card with live cash and health.
  - **Fast Travel Tab:**
    - 15 direct instant teleport buttons to all key city landmarks and interiors:
      - Lena's Apartment (Outside & Inside Unit 102)
      - Adrian's Auto Repair (Forecourt & Inside Workshop)
      - Southside Diner (Patio)
      - Old Harbor Pier 19 (Entrance)
      - Pier 19 Container Stack (Vantage Point)
      - Warehouse 19 (Security Entrance & Terminal Desk)
      - Meridian Properties Tower
      - Central Metro Clinic (Respawn Point)
      - Downtown Main Intersection
  - **Player & Cheats Tab:**
    - **God Mode** toggle button (`player.isGodMode` preventing damage in `takeDamage()`).
    - **Full Health & Stamina** instant refill.
    - **Give +$1,000 Cash** and **Give +$10,000 Cash**.
    - **Give All Weapons & Max Ammo** (unlocks shotgun, fills pistol and shotgun clips/reserves).
    - **Kill Player (Test WASTED)** triggering instant ragdoll and death sequence.
    - **Set Wanted Level** buttons (0 to 5 stars).
  - **World & Vehicles Tab:**
    - Vehicle Spawner: Spawns Vesper Sedan, VCPD Police Cruiser, or Metro Sport Coupe directly 6m in front of player with forward heading.
    - Time of Day Presets: Dawn (06:30), Noon (12:00), Dusk (19:00), Midnight (00:00).
    - World Interactive Shutters: Toggles Adrian's Garage shutter and Warehouse 19 security roll-up gate on demand.
  - **Live Coordinates Telemetry:**
    - Real-time bottom bar displaying `POS: X: ..., Y: ..., Z: ... | HEADING: ...°`.
  - **Pointer Lock Safety Guard:**
    - Unlocks pointer lock upon opening; guards `onPointerLockChange` in `Game.ts` so opening the debug menu never triggers the Pause Menu or Map.
  - **Modular Cleanup Ready:**
    - Cleanly separated into `src/ui/DebugMenu.ts` and `#debug-menu` modal in `index.html`. Can be easily removed or disabled with zero impact on gameplay code prior to final release.
  - **Automated Verification Suite (`scripts/test_debug_menu.js`):**
    - Verified all 6 automated tests: opening menu, fast travel grid, player cheats (+cash, god mode, weapons), world spawner, warping into M03 at Pier 19, and warping into M05 at Southside Diner.
    - Screenshots captured: `debug_menu_missions_tab.png`, `debug_menu_fast_travel_tab.png`, `debug_menu_player_cheats_tab.png`, `debug_menu_world_spawner_tab.png`, `debug_warp_m03_pier19.png`, `debug_warp_m05_diner.png`.

### 2026-11-14 (Session 10) — Code-Quality & Playability Hardening
- **Update-loop / modal correctness (`src/core/Game.ts`):**
  - Added a title-screen simulation gate so M01 can no longer auto-complete its first objective before the player presses **ENTER VESPERA CITY**.
  - Evidence modal, WASTED screen, and Mission Passed/Failed banner now freeze gameplay entirely; previously WASD still moved Kaleb, clicks on modal buttons could fire the pistol, and mission handlers kept running behind the UI.
  - Removed the duplicate F1 `keydown` listener that toggled the standalone controls overlay at the same time as the Pause Menu controls tab.
  - Camera view cycling (`V`) is now processed only during active gameplay (not while paused/dialogue/overlays).
  - Pause menu resume restores `MISSION_ACTIVE` when a mission is active instead of always forcing `FREE_ROAM`; the HUD `MENU [ESC]` button now also pauses the simulation.
  - Added `createMissionDataById()` and `restoreFromSave()` so loading a slot re-creates the saved mission data, objective index, apartment-interior mode, vehicle state, and camera. Old/invalid mission ids fall back to free roam.
  - Chained campaign transitions now run through `scheduleMissionChain()`, which aborts if a debug warp/save load/restart started another mission during the 800ms banner delay. This fixes M07 branch tests being reset by the previous M06 chain timer.
- **Player / combat fixes (`src/player/Player.ts`):**
  - `hasShotgun` now starts `false` (the 12G is still unlocked by M02's safe, the debug weapons cheat, or a loaded save that completed M02).
  - Shooting now requires pointer lock, preventing UI clicks from firing rounds.
  - Raycasts exclude Kaleb's entire mesh hierarchy (head, torso, arms, held weapons), so shots no longer stop on his own model.
  - Aiming body heading now uses `camera.yaw + PI` (the player model faces +Z while the camera looks down -Z), so Kaleb faces the direction he is shooting.
  - `teleport()` clears ragdoll/aim limb poses; `resetCombatState()` is used by respawn and save loading.
- **HUD / UI lifecycle fixes (`src/ui/HUD.ts`, `src/ui/PauseMenu.ts`):**
  - Evidence modal callbacks are stored and removed on every close, preventing a dismissed modal's stale continue handler from double-advancing a later mission.
  - Mission Passed/Failed retry/continue handlers are cleaned up before each new banner, preventing duplicate retry/abandon callbacks after repeated deaths.
  - WASTED and notification timers are cleared correctly; debug notifications auto-hide after 2.8s.
  - World map now uses live `World` coordinates for landmarks, matches the real avenue/cross-street grid, reports the correct district, and uses convention-aware GPS arrow/heading math for on-foot vs vehicle.
  - Minimap radar rotation now matches the actual on-foot/vehicle heading conventions.
  - Mission log clears stale entries when no mission is active.
  - Save/load button now passes slot data to `Game.restoreFromSave()`.
- **Save system (`src/core/SaveSystem.ts`):**
  - Bumped schema to v2 while remaining backward-compatible; saves heading, shotgun ownership/ammo, and current weapon.
  - Completed/failed missions are no longer written as `currentMissionId`; autosave after a mission pass loads into free roam instead of resurrecting a finished mission at an out-of-range objective index.
  - Loading revives the player, clears vehicle/dead state, and clamps health.
- **Debug menu (`src/ui/DebugMenu.ts`):**
  - Vehicle spawner now spawns 4.5m **in front** of the player (was spawning behind).
  - M03, M04, and M05 stage lists now align one-to-one with their real objective arrays (added `observe_handoff`, `retrieve_key`, `unlock_gate`, `return_to_mara`, `debrief_mara`, etc.); fixed M04/M05 label/index drift.
  - Warp/teleport clears the Mission Passed/Failed banner, evidence modal, WASTED overlay, and revives a dead player so the new mission is never frozen by leftover UI.
  - Fast-travel diner/Meridian positions updated to the walkable patio/entrance.
- **World / mission reachability (`src/world/World.ts`, `src/ai/NPCManager.ts`):**
  - `southsideDinerPos` is now the walkable patio at `(50, 0, 34.8)`; the diner building itself stays at `(50, 0, 46)`. Mara Vale stands at the patio, so M05/M08 diner objectives are reachable without teleporting inside a solid wall.
  - Meridian Properties tower and Vespera Municipal Trust are no longer single solid boxes: both have hollow, lit ground-floor lobbies with split front walls and real 6.4m/5.6m entrance openings. The M05 archive desk and M08 filing cabinets/executive terminal can now be reached by walking in normally.
  - Both offices gained interior floors, low ceilings, wall colliders, and interior lights.
- **Audio / NPC / interaction fixes:**
  - `NarrationManager` uses speech/queue generation tokens so cancelled utterances can no longer hide a newer subtitle; queue replacement cancels stale callbacks.
  - `AudioManager.playTireScreech()` is throttled to 0.25s, preventing dozens of overlapping noise nodes during a held handbrake turn.
  - NPC gunfire panic now flees away from the actual shooter position instead of world origin.
  - Vehicle enter/exit consumes `[E]`, and mission/NPC/interior interactions take priority over a nearby parked car, eliminating same-frame double triggers.
  - M06/M07 mission categories corrected to `ACT II`.
- **Regression tests updated/verified:**
  - Updated diner teleport coordinates in `scripts/test_e2e_campaign.js` and `scripts/test_m08_paper_trail.js` for the new patio position.
  - Changed `scripts/test_m01_apartment.js` navigation wait from `networkidle0` to `domcontentloaded` (Vite HMR kept the network from going idle).
  - Verified: `test_e2e_campaign.js` **90/90**, `test_m08_paper_trail.js` **33/33**, `test_m06_bad_business.js` **35/35**, `test_m01_apartment.js`, `test_m02_garage.js`, `test_death_and_debug_menu.js`, `test_debug_menu.js`, and `test_camera_views.js` all pass.
  - `npm run build` passes clean (`dist/assets/index-hP-yIsgW.js`, 892.64 kB / 229.99 kB gzip).
  - Additional save/load + walkability verification: mission restored to M05 stage 3 with cash/objective intact, apartment save restored interior mode, and the player successfully walked through both new office entrances.

---

## 8. ACTIVE HANDOFF NOTES
- **Developer Debug Menu & Mission Warp System Complete:**
  - Press `F2` (or click `DEV [F2]`) at any time to warp to any mission (M01–M08), jump directly to specific stages, fast-travel across Vespera City, toggle god mode, give weapons/cash, spawn vehicles, or change time of day without needing to play sequentially.
  - Debug warps now clean up open result/evidence/WASTED overlays and revive the player, so warping cannot leave the simulation frozen.
- **Save/Load Is Mission-Aware:**
  - Loading restores the active mission's real objective array, interior mode, heading, weapons, time of day, and camera instead of applying a saved index to an unrelated stale mission.
- **Session 11 (2026-11-29): Police Pursuit AI & Act III Missions M09/M10 Integration:**
  - **Police Pursuit AI & Siren System (`src/police/PoliceAI.ts`, `src/audio/AudioManager.ts`):**
    - High-performance `PoliceCruiser` pursuit AI with roof-mounted alternating red/blue emergency strobe lights (8Hz rate) and point lighting.
    - Predictive vehicle pursuit steering with lead angle target estimation, speed matching, ramming acceleration, and obstacle/building collision avoidance.
    - Scaled squad allocation by wanted star level (1 star = 1 cruiser, 2 stars = 2 cruisers + siren, 3+ stars = 3 cruisers).
    - 65-meter line-of-sight perimeter evasion check with 10-second evasion countdown timer. Guarded reinforcement dispatch with `!this.isEvading` so cruisers do not respawn during evasion countdown.
    - Dual-tone sawtooth wail siren modulated by 0.5Hz LFO (+/-160Hz depth) through 1400Hz lowpass filter with smooth ADSR attack and decay.
    - Uplifting three-note arpeggio evasion chime `AudioManager.playLosePolice()`.
  - **Mission M09 ("NIGHT SHIFT"):**
    - VSS Strategic Security facility infiltration in West Industrial district `(-120, 0, -80)`.
    - Server console terminal hack and Albright & Drake CCTV surveillance photograph modal (`albright_drake_cctv`).
    - Automated security alarm escalation dispatching 2-star police pursuit with siren audio.
    - High-speed vehicular escape (>80m) completing mission with +$2,200 cash reward.
  - **Mission M10 ("WARD"):**
    - Secret rendezvous at Eastline freight rail yard `(75, 0, 85)` with Story NPC Detective Marcus Ward (`detective_ward`).
    - Internal Affairs informant dossier inspection modal (`adrian_informant_file`) revealing Adrian Voss was a confidential informant ("GREASEMONKEY").
    - 2-Way strategic choice branching: Strategy A (Police IA Support, federal warrants) vs Strategy B (Rogue Vigilante, direct strike).
    - Strategic debriefing with investigative journalist Mara Vale at Southside Diner, chaining into the Act III climax prelude.
  - **Automated Verification Suites:**
    - `scripts/test_police_ai.js`: 4/4 assertions passed.
    - `scripts/test_m09_m10.js`: All M09 and M10 objectives, evidence modals, choices, and completion verified.
    - `scripts/test_e2e_campaign.js`: 114/114 assertions passed (100% pass rate) across full sequential chaining M01->M10 and all 7 milestone deep-progression suites.
  - `npm run build` passes clean (921.39 kB / 237.02 kB gzip).

---

## 8. ACTIVE HANDOFF NOTES
- **Full Campaign Progression (M01 through M12) Complete & Verified:**
  - Sequential chaining automatically starts the next mission upon completion (M01 -> ... -> M10 -> M11 -> M12).
  - All 12 missions registered in Debug Menu (`F2`) with instant stage warps, setups, and fast travel.
  - Police Pursuit AI dispatches cruisers and sirens dynamically across free roam and mission events.
  - `scripts/test_m11_broadcast.js` passed all assertions (POI, debug menu, full 6-stage flow, evidence modal, +$3,500 reward, and M10 A/B branch scaling) with 0 page errors.
  - `scripts/test_m12_showdown.js` passed all assertions (POI, debug menu, full 6-stage flow, Justice verdict epilogue modal, +$10,000 reward, and M10 A/B branch scaling) with 0 page errors.
  - `scripts/test_j01_side.js` passed all assertions (Chop-Bay POI, Jonah dialogue, 2 chop-shop guards, Metro Coupe spawn, recovery, delivery, +$1,500 reward) with 0 page errors.
  - `scripts/test_m13_meeting.js` passed all assertions (Overlook POI, Lena Voss NPC, 5-stage reunion, Adrian final letter modal, +$3,000 reward) with 0 page errors.
  - `scripts/test_m14_redwater.js` passed all assertions (Vault POI, 3 guards, shadow registry modal, 2-star alarm, escape, +$5,000 reward) with 0 page errors.
  - `scripts/test_m15_north_heights.js` passed all assertions (Tower POI, 3 Directorate operatives, burn order modal, 3-star crackdown, escape, +$6,000 reward) with 0 page errors.
  - `scripts/test_m16_m20_finale.js` passed all assertions (4 new POIs, M16–M20 progression, M17 4★ helicopter dispatch, M20 finale epilogue, `campaignComplete=true`) with 0 page errors.
  - `scripts/test_side_arcs.js` passed all assertions (J02, MA01, W01) with 0 page errors.
  - `scripts/test_jonah_nora_arcs.js` passed all assertions (Kess Signal Loft POI, Nora Kess NPC, J03 extortion invoice modal, J04 Stay/Leave choice, N01 VSS node manifest modal) with 0 page errors.
  - `scripts/test_m16_m30_canon.js` passed all assertions across canonical M16–M30 (M20 does NOT end campaign, Vincent Drake NPC, M25 Adrian cassette modal, M27 bespoke archive core modal, M28 Cross 3-way verdict, M29 Ledger 5-way decision, M30 Chronicle epilogue & `campaignComplete=true`) with 0 page errors.
  - **M23–M30 Deep Pass (One-Mission-At-A-Time Verification Suites — All 0 Page Errors):**
    - Custom 3D story NPC meshes added in `src/ai/NPCManager.ts`: `nora_kess` (blazer/teal badge/cyan tablet), `vincent_drake` (tailored suit/crimson tie/silver temples), `damien_cross` (black trench overcoat/turtleneck/crimson pin/red earpiece/gloves), and `chief_harlan` (VCPD navy dress coat/peaked cap/gold epaulettes/shield badge/ribbons/brass buttons, staged beside City Hall podium facing player).
    - `M23` (`BROKEN ALLIANCES`): Drake canon dialogue + 3 branch reactions.
    - `M24` (`THE FALL`): `scripts/test_m24_the_fall.js` — 4 traitor leak-log modal variants, 4-enforcer crossfire, 2★ alert, `setLenaVisible(false)`.
    - `M25` (`ASHES`): `scripts/test_m25_ashes.js` — night lighting (`22.5`), clears wanted, auto-opens garage shutter, polished Adrian cassette modal.
    - `M26` (`THE ARCHIVE`): `scripts/test_m26_the_archive.js` — `stageM26Team()` at Kess Signal Loft, `m26_heist_blueprint` floorplan, real prep rewards (`hack` clears heat, `ward` full HP + ammo, `assault` shotgun + shells).
    - `M27` (`CITY OF SECRETS`): `scripts/test_m27_city_of_secrets.js` — branch-scaled guards/wanted (`hack` 1/0★, `ward` 2/1★, `assault` 4/3★) & `m27_archive_core` modal.
    - `M28` (`CROSSING THE LINE`): `scripts/test_m28_crossing_the_line.js` — custom Cross mesh, `m28_keycard_kill`/`expose`/`leverage` modals, `setCrossVisible(false)` on kill.
    - `M29` (`THE LEDGER`): `scripts/test_m29_the_ledger.js` — `stageFinalePlazaTeam(true)` at City Hall Plaza, bespoke `m29_ledger_terminal` 5-option modal, `+$50,000` buyout bonus on `[4] Sell`, `wardAlliance=true` on `[3] Authorities`.
    - `M30` (`LAST LIGHT`): `scripts/test_m30_last_light.js` — custom Chief Harlan dress-uniform mesh (25 parts) beside podium, `M28`+`M29`-reactive 5-line confrontation dialogue, prompt yields to `[E] Face Chief Harlan`, all 5 *Vespera Chronicle* epilogues, `06:45` morning dawn lighting shift, `+$20,000` reward, `campaignComplete=true`.
  - **Polish Pass & Mara Vale Side Arc (`MA02–MA04`) Complete (All 0 Page Errors):**
    - Pushed 78 micro-commits to `origin/main` (`2643e43..30abeec`, no squashing).
    - Custom 3D story NPC meshes added for `lena_voss` (burgundy leather jacket, silver pendant, satchel, chestnut hair) and `mara_vale` (camel trench coat, ivory blouse, Chronicle PRESS badge, notepad, bob hair).
    - `M23` Vincent Drake offset to `(-68.2, 0, -176)` for clean camera sightline; `M28` generic Cross `[F]` prompt yields to bespoke `[E]` confrontation prompt.
    - `scripts/test_ma02_off_the_record.js`: PASSED (`ma02_spiked_proof` modal, 2 Apex fixers, `+$2,800`, 0 errors).
    - `scripts/test_ma03_dead_air.js`: PASSED (both `anonymous` & `named` branches, `ma03_burner_list` modal, 3 enforcers, `+$3,100`, 0 errors).
    - `scripts/test_ma04_morning_edition.js`: PASSED (both variants, bespoke `EDITOR RESIGNS OVER HOUSING SCANDAL` Chronicle headline, `maraArcComplete=true`, `+$3,800`, 0 errors).
  - **Nora Kess Side Arc (`N02–N04`) Complete (All 0 Page Errors):**
    - `scripts/test_n02_dead_credentials.js`: PASSED (`n02_cloned_badge` modal, 2★ alarm, 85m escape check fixed in `116b41b`, `+$3,200`, 0 errors).
    - `scripts/test_n03_black_box.js`: PASSED (`n03_dragnet_blackbox` modal, 3 Redwater ops, `+$3,600`, 0 errors).
    - `scripts/test_n04_zero_trace.js`: PASSED (both `ghost` & `record` branches, 3 loft wipe agents, `n04_purge_console` modal, Nora visibility toggle on Ghost Protocol, `noraArcComplete=true`, `+$4,200`, 0 errors).
  - **Detective Ward Side Arc (`W02–W04`) Complete — ALL 16/16 Companion Side Missions Done (0 Page Errors):**
    - `scripts/test_w02_internal_affairs.js`: PASSED (`w02_chain_ledger` modal, 2 corrupt patrolmen, `+$3,200`, 0 errors).
    - `scripts/test_w03_thin_blue_line.js`: PASSED (`w03_informant_affidavit` modal, 3 enforcers, 2★ sweep + >80m escape, `+$3,600`, 0 errors).
    - `scripts/test_w04_badge_and_oath.js`: PASSED (both `federal` & `mercy` branches, 3 enforcers, `w04_ia_subpoena` modal, `wardArcComplete=true`, `+$4,500`, 0 errors).
  - **Pointer Lock Fix, City Stories (`C01–C02`), & Random Events Complete (0 Page Errors):**
    - `src/core/InputManager.ts` (`daff55d`): skips `requestPointerLock()` when `navigator.webdriver` is true (prevents Puppeteer/Chrome `headless: 'new'` from trapping the host Windows OS cursor in a fixed rectangle), catches lock rejections safely, and auto-releases pointer lock on `blur` / `visibilitychange`.
    - `C01 — SLUMLORD` (`C01_Slumlord.ts`): corrupt landlord Arthur Vane muscle (2 thugs), bespoke `c01_eviction_notice` modal (`FORGED — NO COURT SEAL`), Mrs. Gable debrief (`+$1,800`).
    - `C02 — NIGHT RUN` (`C02_NightRun.ts`): Pier 19 → Eastline → Southside Diner → Garage street circuit (`+$2,400`).
    - `src/events/RandomEventManager.ts`: cooldown-governed free-roam event engine (45–55s cooldown, active only outside missions) supporting `robbery` (`+$450`), `exchange` (`+$650`), `street_fight` (`+$350`), and `help_request` (`+$300`, `[E]` prompt).
    - `scripts/test_city_stories_and_events.js`: PASSED (confirmed `pointerLockElement === null` in webdriver, `C01`, `C02`, `robbery`, `help_request`, cooldown reset, 0 errors).
  - **`MISSION_DESIGN.md` Final Checklist Complete — 50 Missions (`30/30` Main, `20/20` Side) & `7/7` §30 Random Events (0 Page Errors):**
    - `C03 — NIGHT PERMIT` (`C03_NightPermit.ts`, §29 suspicious construction project): Eastline redevelopment site (`redevelopmentSitePos`), 2 unbadged guards, bespoke `c03_work_permit` modal (`PERMIT VOID / EXPIRED`), Mara debrief (`+$2,100`).
    - `C04 — CLOSING TIME` (`C04_ClosingTime.ts`, §29 struggling business): Harbor Depot (`harborDepotPos`), 2 hijackers, parts manifest recovery, Jonah debrief (`+$2,000`).
    - `src/events/RandomEventManager.ts`: all 7 §30 Random Events complete (`robbery`, `carjacking`, `police_chase`, `street_fight`, `exchange`, `crash`, `help_request`) with 45–55s cooldown (§31).
    - `scripts/test_md_checklist_final.js`: PASSED (`50` Debug Menu missions, `pointerLockElement === null`, `C03`, `C04`, `carjacking`, `police_chase`, `crash`, 0 errors).
  - **Phase 7 (§20) Economy & Faction Reputation Complete (`PROGRESSION_ECONOMY.md`, 0 Page Errors):**
    - `src/economy/EconomyManager.ts`: supplies/ammo/weapon prices (§20–§21), damage-tiered repair cost (§34) w/ 50% Workshop discount (§38), 3 properties (`workshop` `$6,500`, `small_business` `$9,000`, `warehouse` `$14,000`) w/ daily income (`+$200/$350/$500/day`, `$5,000` cap per §39–§40), 5 faction standings (`[-100, +100]` per §48) w/ Eastside 10% friendly discount (§49).
    - `src/ui/ShopModal.ts`: solid dark-noir (`#0b0d0f` / `#e58e26`, NO glassmorphism) modal toggled via `[B]` with Supplies & Repairs, Properties, and Factions tabs + midnight passive income tick in `Game.ts`.
    - `scripts/test_economy_factions.js`: PASSED (ammo, shotgun, repair discount, all 3 properties, `$5,000` cap + collect, faction clamping & 10% discount, `pointerLockElement === null`, 0 errors).
  - **Phase 7 (§20) World Simulation Complete (`DEVELOPMENT_ROADMAP.md`, 0 Page Errors):**
    - `src/ai/NPCManager.ts`: daily schedule roles (`commuter`, `dockworker`, `shopkeeper`, `night_shift`), `applySchedule(timeOfDay)` updating activity labels and walk speeds by rush/day/night.
    - `src/vehicles/VehicleManager.ts`: `getTrafficDensityMultiplier(timeOfDay)` (`1.15` rush, `1.0` day, `0.65` late night) + progressive car-to-car headway braking (`< 16m` slow, `< 10m` stop).
    - `src/police/PoliceAI.ts`: `ensureAmbientPatrol()` keeps 1 calm VCPD street patrol unit looping Central/Eastline avenues at `0★` (strobes off), seamlessly switching to pursuit when wanted.
    - `src/core/Game.ts`: wires `timeOfDay` into NPCs/Traffic, spawns ambient patrol on boot, and grants `+5` civilian rep on resolved random events.
    - `scripts/test_phase7_world_sim.js` & `scripts/test_police_ai.js`: ALL PASSED (0 errors, host OS pointer unlocked).
  - **Phase 8 (§22 Visual Polish), Phase 9 (Optimization), & Phase 10 (QA / SaveSystem v3) Complete (0 Page Errors):**
    - `src/rendering/ProceduralTextures.ts`: deterministic CanvasTextures (`asphalt`, `asphaltRoughness`, `sidewalk`, `concrete`, `brick`, `corrugatedMetal`), 4-sided lit/unlit building facade + `emissiveMap`, cached `createSignTexture()`, radial `getGroundGlowTexture()`.
    - `src/rendering/SkyDome.ts` + `src/rendering/Lighting.ts`: smooth dawn/day/dusk/night gradient SkyDome, smooth light interpolation, and live horizon/fog color sync.
    - `src/rendering/WeatherSystem.ts`: single-draw-call coastal rain (`clear` / `light_rain` / `heavy_rain`) with wetness sheen and indoor hide guard.
    - `src/world/World.ts`: textured roads/sidewalks, 600 zebra crosswalk stripes batched into **2 InstancedMeshes**, 4-sided textured skyscrapers (replacing ~150 window strips), additive streetlight ground pools (capped to 6 real `PointLight`s), instanced street trees/palms/cypresses, and crisp Canvas2D signage across **10 iconic landmarks** (`VESPERA CITY HALL`, `ADRIAN'S AUTO REPAIR`, `SOUTHSIDE DINER`, `PRECINCT 09 ANNEX`, `VSS SECURITY`, `KESS SIGNAL LOFT`, `PIER 19 // HARBOR`, `REDWATER VAULT`, `NORTH HEIGHTS TOWER`, `SILVER COAST HANGAR`).
    - `src/vehicles/Vehicle.ts`: real `health`/`maxHealth` collision damage, dynamic brake & reverse lights, illuminated `TAXI` roof sign, CanvasTexture license plates, trimmed 2 redundant `PointLight`s per car, zero per-frame `prevPos` alloc.
    - `src/rendering/Camera.ts` & `src/player/Player.ts`: pre-allocated scratch vectors/ray (eliminating GC churn), pooled impact spark light (eliminating per-shot GLSL shader recompilation), crouch/aim reset on respawn.
    - `src/core/SaveSystem.ts` (v3) & `src/core/Game.ts`: persists `EconomyManager` (properties, `storedIncome`, 5 faction standings, transactions), stamina, and 40 canonical story/arc flags; removes `ELIMINATE` auto-skip bug; resets `*Spawned` flags & wanted level; fixes `player:death` interior reset/overlay cleanup, `KeyB`/`KeyM` guards, M10 `isKeyPressed`, midnight rollover on dusk→midnight, and caches `determineInteraction()` once per frame.
    - `src/police/PoliceAI.ts`: listens to `'player:weaponFire'` (fixes silent free-roam gunfire) and removes despawned cruiser `Vehicle`s from `vehicleMgr.vehicles`.
    - `src/ui/ShopModal.ts`, `src/ui/DebugMenu.ts`, `src/ui/PauseMenu.ts`, `index.html`: repair button tied to real active vehicle health & disabled at 100%, fixed `spawnCarInFront()` vector, added missing `4 STARS` button, synced Voice `.muted` state, updated Controls docs (`V`/`B`/`F2`).
    - `src/audio/AudioManifest.ts`: documented `/assets/audio/...` manifest ready for generated audio assets (§23).
    - `vite.config.ts` `manualChunks`: zero chunk-size warnings; entry `index.js` dropped from `1,212.57 kB` → **`278.74 kB`** (`67.47 kB` gzip) alongside `vendor-three` (`687.60 kB`), `ui-hud` (`90.53 kB`), `world` (`72.94 kB`), `missions-data` (`53.11 kB`), `debug-menu` (`50.62 kB`).
    - `scripts/test_visual_polish_and_qa.js`: PASSED (0 errors, `calls=783, tris=21466, geo=691, tex=22`, host OS pointer unlocked).
  - **Polish Pass #2, Bug Fixes & Full QA Sweep Complete (All 0 Page Errors):**
    - `src/rendering/ProceduralTextures.ts` (`bda7904`) & `src/world/World.ts` (`eb92c87`, `480e7b1`, `b5c0c77`): scrolling harbor water ripple CanvasTexture (illuminated dusk emissive), 3 bobbing red/green harbor buoys, Eastline yellow construction crane + aviation beacon, Precinct 09 pulsing red/blue roof beacon, instanced traffic signal poles + fire hydrants at 9 central intersections, ground plane ended at `z=-200`, and **Pier 19 concrete slab lowered to `y=0.08`** (`interiorFloor` adjusted to match) so characters/cars stand cleanly above deck with unobstructed harbor water views.
    - `src/world/World.ts` (`b2de373`), `src/ui/HUD.ts` (`3fc54cb`), `src/ui/PauseMenu.ts` (`397878e`): added static `World.getDistrictName(x, z)` covering all **8 canonical Vespera districts** (`EASTLINE`, `SOUTHSIDE`, `OLD HARBOR`, `CENTRAL VESPER`, `NORTH HEIGHTS`, `WEST INDUSTRIAL`, `SILVER COAST`, `REDWATER`) on the minimap, GPS readout, and tactical map canvas.
    - `src/ui/PauseMenu.ts` (`21481b6`) & `src/core/Game.ts` (`4976d41`): **fixed manual/quick save bug** where `#save-btn-*` and `#pause-quicksave-btn` omitted `economyMgr` & `storyFlags` from SaveSystem v3 payloads.
    - `src/ui/PauseMenu.ts` (`6fea8ce`), `src/ui/ShopModal.ts` (`f1af653`), `src/core/Game.ts` (`4e915a2`), `src/ui/DebugMenu.ts` (`dd7b378`): added `close(false)` for programmatic closes so DebugMenu/death never resume simulation or steal pointer lock, and guarded canvas click/`KeyM`/`F1` during dialogue, shop, and evidence modals.
    - `src/ui/DebugMenu.ts` (`5883ea9`): aligned stale teleport & `M13` labels with the `M01–M30` canon (`Precinct 09` → `M18`, `Silver Coast Hangar` → `M28`, `City Hall Plaza` → `M29/M30`).
    - `src/ui/HUD.ts` (`0a575d6`): added per-field DOM dirty-checking cache (eliminating redundant `innerText`/`innerHTML`/style writes every frame) and throttled minimap canvas redraw to **20 Hz** (`50ms`).
    - `src/core/Game.ts` (`f573bd1`): **fixed `M05`/`M10` `debrief_mara` collision** (M05 prompt and handler were unguarded and collided with M10 when talking to Mara Vale).
    - **Verified Suites (All 0 Page Errors, Host OS Pointer Unlocked):**
      - `scripts/test_visual_polish_and_qa.js` (expanded w/ real `#save-btn-slot3` v3 round-trip, 8/8 districts, `DebugMenu.open()` lock guard): **PASSED** (`calls=808, tris=23118, geo=716, tex=23`).
      - `scripts/test_md_checklist_final.js` (50 missions, 7/7 events): **PASSED**.
      - `scripts/test_m16_m30_canon.js` (canonical M16–M30 chain): **PASSED**.
      - `scripts/test_police_ai.js` (all 5 tests incl. 5★ helicopter): **PASSED**.
      - `scripts/test_economy_factions.js` & `scripts/test_phase7_world_sim.js`: **PASSED**.
      - `scripts/test_m30_last_light.js` (all 5 epilogue combinations): **PASSED**.
      - `scripts/test_camera_views.js` (fixed obsolete screenshot path to `screenshots/`): **PASSED**.
      - `scripts/test_e2e_campaign.js` (M01–M10 full sequential chaining + 7 deep milestones): **114/114 PASSED (100%)**.
  - `npm run build` passes clean (`2.18s`, zero warnings).
- **Next Task:**
  - Generate & drop in audio assets listed in `src/audio/AudioManifest.ts` (**Phase 8 §23 Audio**) once the user chooses voices/music/SFX.
