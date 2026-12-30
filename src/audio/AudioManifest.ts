/**
 * Audio asset manifest prepared for generated audio replacement (Phase 8 §23).
 * Drop generated MP3/OGG/WAV files under `public/assets/audio/` matching these
 * paths to replace or layer over procedural Web Audio fallbacks without
 * changing gameplay code.
 */
export interface AudioCueSpec {
  id: string;
  category: 'music' | 'ambience' | 'sfx' | 'ui' | 'radio';
  path: string;
  loop: boolean;
  defaultVolume: number;
  notes: string;
}

export const AUDIO_ASSET_MANIFEST: Record<string, AudioCueSpec> = {
  music_noir_roam: {
    id: 'music_noir_roam',
    category: 'music',
    path: '/assets/audio/music/vespera_roam_theme.mp3',
    loop: true,
    defaultVolume: 0.35,
    notes: 'Moody synth-noir bassline & rain-soaked Rhodes for free roam'
  },
  music_pursuit: {
    id: 'music_pursuit',
    category: 'music',
    path: '/assets/audio/music/vespera_pursuit_theme.mp3',
    loop: true,
    defaultVolume: 0.45,
    notes: 'High-tension pulsing percussion for 2+ star chases and shootouts'
  },
  music_dawn_epilogue: {
    id: 'music_dawn_epilogue',
    category: 'music',
    path: '/assets/audio/music/last_light_dawn.mp3',
    loop: false,
    defaultVolume: 0.5,
    notes: 'Hopeful minimal piano/strings for M30 Last Light dawn walk'
  },
  amb_city_night: {
    id: 'amb_city_night',
    category: 'ambience',
    path: '/assets/audio/ambience/city_night_loop.mp3',
    loop: true,
    defaultVolume: 0.25,
    notes: 'Distant traffic hum, coastal wind, far sirens'
  },
  amb_harbor: {
    id: 'amb_harbor',
    category: 'ambience',
    path: '/assets/audio/ambience/old_harbor_loop.mp3',
    loop: true,
    defaultVolume: 0.3,
    notes: 'Sound lapping against pier pilings, gulls, creaking crane steel'
  },
  amb_rain: {
    id: 'amb_rain',
    category: 'ambience',
    path: '/assets/audio/ambience/noir_rain_loop.mp3',
    loop: true,
    defaultVolume: 0.32,
    notes: 'Steady coastal rain hitting asphalt & awnings (paired with WeatherSystem)'
  },
  sfx_pistol_shot: {
    id: 'sfx_pistol_shot',
    category: 'sfx',
    path: '/assets/audio/sfx/pistol_9mm.mp3',
    loop: false,
    defaultVolume: 0.65,
    notes: 'Punchy suppressed-noir 9mm gunshot with urban slap echo'
  },
  sfx_shotgun_blast: {
    id: 'sfx_shotgun_blast',
    category: 'sfx',
    path: '/assets/audio/sfx/shotgun_12g.mp3',
    loop: false,
    defaultVolume: 0.72,
    notes: 'Heavy 12-gauge pump blast + rack tail'
  },
  sfx_police_siren: {
    id: 'sfx_police_siren',
    category: 'sfx',
    path: '/assets/audio/sfx/vcpd_siren_loop.mp3',
    loop: true,
    defaultVolume: 0.35,
    notes: 'Authentic dual-tone wail patrol siren'
  },
  radio_dispatch_chirp: {
    id: 'radio_dispatch_chirp',
    category: 'radio',
    path: '/assets/audio/radio/vcpd_squelch.mp3',
    loop: false,
    defaultVolume: 0.45,
    notes: 'Crisp police radio squelch + dispatch beep'
  },
  ui_mission_passed: {
    id: 'ui_mission_passed',
    category: 'ui',
    path: '/assets/audio/ui/mission_passed_sting.mp3',
    loop: false,
    defaultVolume: 0.6,
    notes: 'Low brass & warm noir chord sting for mission pass'
  }
};
