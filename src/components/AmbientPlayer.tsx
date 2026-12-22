import React, { useState } from 'react';
import { Volume2, VolumeX, Check } from 'lucide-react';
import { AMBIENT_TRACKS } from '../hooks/useAudio';
import { AmbientSoundId, useSettingsStore } from '../store/settingsStore';

interface AmbientPlayerProps {
  isPlaying: boolean;
  onTogglePlay: (next?: boolean) => void;
}

export const AmbientPlayer: React.FC<AmbientPlayerProps> = ({ isPlaying, onTogglePlay }) => {
  const ambientSound = useSettingsStore((s) => s.ambientSound);
  const ambientVolume = useSettingsStore((s) => s.ambientVolume);
  const ambientMuted = useSettingsStore((s) => s.ambientMuted);
  const updateSetting = useSettingsStore((s) => s.updateSetting);

  const [menuOpen, setMenuOpen] = useState(false);

  const currentTrack =
    AMBIENT_TRACKS.find((t) => t.id === ambientSound) ?? AMBIENT_TRACKS[0];

  const handleSelectTrack = (id: AmbientSoundId) => {
    updateSetting('ambientSound', id);
    if (id === 'silence') {
      onTogglePlay(false);
    } else {
      updateSetting('ambientMuted', false);
      onTogglePlay(true);
    }
    setMenuOpen(false);
  };

  const handleSpeakerClick = () => {
    if (ambientSound === 'silence') {
      setMenuOpen(true);
      return;
    }
    if (!isPlaying) {
      updateSetting('ambientMuted', false);
      onTogglePlay(true);
    } else {
      updateSetting('ambientMuted', !ambientMuted);
    }
  };

  return (
    <div className="relative flex items-center gap-2.5 sm:gap-3">
      {/* Animated Orange Waveform Icon */}
      <button
        type="button"
        onClick={() => {
          if (ambientSound === 'silence') {
            setMenuOpen((o) => !o);
          } else {
            onTogglePlay(!isPlaying);
          }
        }}
        aria-label={isPlaying ? 'Pause ambient sound' : 'Play ambient sound'}
        className="flex items-end gap-[2.5px] h-4 w-5 justify-center cursor-pointer"
      >
        {[0, 1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={`w-[2.5px] rounded-full bg-[#FFAD65] transition-all duration-300 ${
              isPlaying && !ambientMuted && ambientSound !== 'silence'
                ? 'animate-pulse'
                : 'opacity-65'
            }`}
            style={{
              height:
                isPlaying && !ambientMuted && ambientSound !== 'silence'
                  ? `${[65, 100, 50, 85][bar]}%`
                  : `${[40, 75, 50, 60][bar]}%`,
              animationDelay: `${bar * 140}ms`,
            }}
          />
        ))}
      </button>

      {/* Current Sound Name (opens sound selector) */}
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className="text-xs sm:text-sm font-medium text-[#F7E9CC]/90 hover:text-[#FFAD65] transition-colors cursor-pointer whitespace-nowrap"
      >
        {currentTrack.label}
      </button>

      {/* Speaker Icon */}
      <button
        type="button"
        onClick={handleSpeakerClick}
        aria-label={ambientMuted || !isPlaying ? 'Unmute ambient sound' : 'Mute ambient sound'}
        className="text-[#BCC5D4] hover:text-[#F7E9CC] transition-colors cursor-pointer"
      >
        {ambientMuted || !isPlaying || ambientSound === 'silence' ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>

      {/* Orange Volume Slider */}
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={ambientMuted ? 0 : ambientVolume}
        onChange={(e) => {
          const val = Number(e.target.value);
          updateSetting('ambientVolume', val);
          if (val > 0 && ambientMuted) updateSetting('ambientMuted', false);
          if (val > 0 && !isPlaying && ambientSound !== 'silence') onTogglePlay(true);
        }}
        aria-label="Ambient sound volume"
        className="orange-slider w-16 sm:w-24"
      />

      {/* Glassmorphism Sound Selection Panel */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
          <div className="absolute bottom-10 left-0 z-40 w-56 rounded-2xl bg-[#101D35]/92 backdrop-blur-xl border border-white/18 p-2 shadow-2xl">
            <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#BCC5D4]">
              Ambient Soundscape
            </div>
            <div className="max-h-64 overflow-y-auto subtle-scroll flex flex-col gap-0.5">
              {AMBIENT_TRACKS.map((track) => {
                const selected = track.id === ambientSound;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#24354D] text-[#FFAD65] font-medium'
                        : 'text-[#F7E9CC]/85 hover:bg-white/8'
                    }`}
                  >
                    <span>{track.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 text-[#FFAD65]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

