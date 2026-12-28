import { useCallback, useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import { AmbientSoundId, useSettingsStore } from '../store/settingsStore';

const BASE = import.meta.env.BASE_URL;

export const AMBIENT_TRACKS: { id: AmbientSoundId; label: string; src: string | null }[] = [
  { id: 'morning-farm', label: 'Morning farm & birds', src: `${BASE}sounds/morning-birds.ogg` },
  { id: 'morning-village', label: 'Morning village animals', src: `${BASE}sounds/morning-village.ogg` },
  { id: 'daytime-forest', label: 'Daytime forest', src: `${BASE}sounds/daytime-forest.ogg` },
  { id: 'night-rain', label: 'Night rain & thunder', src: `${BASE}sounds/night-rain.ogg` },
  { id: 'heavy-rain', label: 'Heavy rain', src: `${BASE}sounds/heavy-rain.ogg` },
  { id: 'rain-on-roof', label: 'Rain on roof', src: `${BASE}sounds/rain-on-roof.ogg` },
  { id: 'light-rain', label: 'Light rain', src: `${BASE}sounds/light-rain.ogg` },
  { id: 'thunderstorm', label: 'Thunderstorm', src: `${BASE}sounds/thunderstorm.ogg` },
  { id: 'thunderstorm-deep', label: 'Deep thunderstorm', src: `${BASE}sounds/thunder-storm-2.ogg` },
  { id: 'distant-thunder', label: 'Distant thunder', src: `${BASE}sounds/distant-thunder.ogg` },
  { id: 'fireplace', label: 'Fireplace', src: `${BASE}sounds/fireplace.ogg` },
  { id: 'ocean-waves', label: 'Ocean waves', src: `${BASE}sounds/ocean-waves.ogg` },
  { id: 'forest-night', label: 'Forest night', src: `${BASE}sounds/forest-night.wav` },
  { id: 'coffee-shop', label: 'Coffee shop', src: `${BASE}sounds/coffee-shop.ogg` },
  { id: 'keyboard-typing', label: 'Keyboard typing', src: `${BASE}sounds/keyboard-typing.wav` },
  { id: 'brown-noise', label: 'Brown noise', src: `${BASE}sounds/brown-noise.wav` },
  { id: 'white-noise', label: 'White noise', src: `${BASE}sounds/white-noise.wav` },
  { id: 'lofi-music', label: 'Lo-fi music', src: `${BASE}sounds/lofi-music.wav` },
  { id: 'midnight-piano', label: 'Midnight piano', src: `${BASE}sounds/midnight-piano.wav` },
  { id: 'deep-space-pad', label: 'Deep space pad', src: `${BASE}sounds/deep-space-pad.wav` },
  { id: 'silence', label: 'Silence', src: null },
];

// Shared singleton Howl instances so multiple components don't duplicate audio
let ambientHowl: Howl | null = null;
let loadedTrackId: AmbientSoundId | null = null;
let flipHowl: Howl | null = null;
let chimeHowl: Howl | null = null;
let tickHowl: Howl | null = null;

function ensureUISounds() {
  if (!flipHowl) {
    flipHowl = new Howl({ src: [`${BASE}sounds/flip.wav`], volume: 0.35, preload: true });
  }
  if (!chimeHowl) {
    chimeHowl = new Howl({ src: [`${BASE}sounds/chime.wav`], volume: 0.7, preload: true });
  }
  if (!tickHowl) {
    tickHowl = new Howl({ src: [`${BASE}sounds/tick.wav`], volume: 0.25, preload: true });
  }
}

export function useAudio(isAmbientPlaying: boolean) {
  const ambientSound = useSettingsStore((s) => s.ambientSound);
  const ambientVolume = useSettingsStore((s) => s.ambientVolume);
  const ambientMuted = useSettingsStore((s) => s.ambientMuted);
  const masterVolume = useSettingsStore((s) => s.masterVolume);
  const flipSound = useSettingsStore((s) => s.flipSound);
  const completionAlarm = useSettingsStore((s) => s.completionAlarm);
  const tickSound = useSettingsStore((s) => s.tickSound);

  const prevFlipRef = useRef(0);

  useEffect(() => {
    Howler.volume(masterVolume);
  }, [masterVolume]);

  useEffect(() => {
    const track = AMBIENT_TRACKS.find((t) => t.id === ambientSound);
    const targetVol = ambientMuted ? 0 : ambientVolume;

    if (!track || !track.src || !isAmbientPlaying) {
      if (ambientHowl && ambientHowl.playing()) {
        const old = ambientHowl;
        old.fade(old.volume(), 0, 280);
        window.setTimeout(() => {
          if (!isAmbientPlaying || loadedTrackId !== track?.id) {
            old.pause();
          }
        }, 300);
      }
      return;
    }

    if (loadedTrackId !== track.id || !ambientHowl) {
      if (ambientHowl) {
        const prev = ambientHowl;
        prev.fade(prev.volume(), 0, 250);
        window.setTimeout(() => prev.unload(), 280);
      }
      loadedTrackId = track.id;
      ambientHowl = new Howl({
        src: [track.src],
        loop: true,
        volume: 0,
        html5: false,
      });
      ambientHowl.play();
      ambientHowl.fade(0, targetVol, 450);
    } else {
      if (!ambientHowl.playing()) {
        ambientHowl.play();
        ambientHowl.fade(0, targetVol, 350);
      } else {
        ambientHowl.volume(targetVol);
      }
    }
  }, [ambientSound, isAmbientPlaying, ambientVolume, ambientMuted]);

  const playFlip = useCallback(() => {
    if (!flipSound) return;
    const now = performance.now();
    if (now - prevFlipRef.current < 80) return;
    prevFlipRef.current = now;
    ensureUISounds();
    flipHowl?.play();
  }, [flipSound]);

  const playChime = useCallback(() => {
    if (!completionAlarm) return;
    ensureUISounds();
    chimeHowl?.play();
  }, [completionAlarm]);

  const playTick = useCallback(() => {
    if (!tickSound) return;
    ensureUISounds();
    tickHowl?.play();
  }, [tickSound]);

  return { playFlip, playChime, playTick };
}

