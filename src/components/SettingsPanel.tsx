import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, RotateCcw, X } from 'lucide-react';
import {
  AnimationIntensity,
  BackgroundTheme,
  ClockColorTheme,
  ClockFont,
  ClockSize,
  FlipSpeed,
  UIFont,
  useSettingsStore,
} from '../store/settingsStore';
import { useProductivityStore } from '../store/productivityStore';
import { useTimerStore } from '../store/timerStore';
import { AMBIENT_TRACKS } from '../hooks/useAudio';
import { COMMON_TIMEZONES } from '../utils/time';
import { clearAllStorage } from '../utils/storage';
import { InstallButton } from './InstallButton';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const ToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="flex items-center justify-between py-2 cursor-pointer select-none">
    <span className="text-xs sm:text-sm text-[#F7E9CC]/90">{label}</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
        checked ? 'bg-[#FFAD65]' : 'bg-white/15'
      }`}
    >
      <span
        className={`block w-4.5 h-4.5 rounded-full bg-[#071225] transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0'
        }`}
      />
    </button>
  </label>
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  open,
  onClose,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const s = useSettingsStore();
  const sessions = useProductivityStore((p) => p.sessions);
  const clearHistory = useProductivityStore((p) => p.clearHistory);
  const resetFocus = useTimerStore((t) => t.resetFocus);
  const resetStopwatch = useTimerStore((t) => t.resetStopwatch);

  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'Flip Book Time',
      sessions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flip-book-time-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAll = async () => {
    await clearAllStorage();
    clearHistory();
    s.resetSettings();
    resetFocus();
    resetStopwatch();
    setConfirmReset(false);
  };

  const handleNotificationToggle = async (val: boolean) => {
    if (val && 'Notification' in window && Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      s.updateSetting('browserNotifications', perm === 'granted');
    } else {
      s.updateSetting('browserNotifications', val);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 w-full max-w-md h-full bg-[#0D182D]/95 backdrop-blur-2xl border-l border-white/15 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/12">
              <h2 className="text-lg font-semibold text-[#F7E9CC]">Settings</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#BCC5D4] hover:text-[#F7E9CC] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto subtle-scroll px-6 py-5 space-y-6">
              {/* Appearance */}
              <section className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#FFAD65]">
                  Appearance
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Background Theme</label>
                    <select
                      value={s.backgroundTheme}
                      onChange={(e) =>
                        s.updateSetting('backgroundTheme', e.target.value as BackgroundTheme)
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="auto-day-night">Auto (AM / PM)</option>
                      <option value="morning-sunrise">Morning Sunrise</option>
                      <option value="morning-mist">Morning Mist</option>
                      <option value="midnight-lake">Midnight Lake</option>
                      <option value="rainy-night">Rainy Night</option>
                      <option value="thunderstorm">Thunderstorm</option>
                      <option value="dark-obsidian">Pure Dark</option>
                      <option value="cozy-embers">Cozy Embers</option>
                      <option value="arctic-aurora">Arctic Aurora</option>
                      <option value="cyber-midnight">Cyber Midnight</option>
                      <option value="sakura-night">Sakura Night</option>
                      <option value="golden-dusk">Golden Dusk</option>
                      <option value="snowfall-pine">Snowfall Pine</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Clock Colour</label>
                    <select
                      value={s.clockColor}
                      onChange={(e) =>
                        s.updateSetting('clockColor', e.target.value as ClockColorTheme)
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="transparent-glass">Transparent Glass</option>
                      <option value="classic-navy">Classic Navy</option>
                      <option value="obsidian">Obsidian</option>
                      <option value="slate-blue">Slate Blue</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Clock Size</label>
                    <select
                      value={s.clockSize}
                      onChange={(e) => s.updateSetting('clockSize', e.target.value as ClockSize)}
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="compact">Compact</option>
                      <option value="standard">Standard</option>
                      <option value="large">Large</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Clock Font</label>
                    <select
                      value={s.clockFont}
                      onChange={(e) => s.updateSetting('clockFont', e.target.value as ClockFont)}
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="oswald">Oswald Bold</option>
                      <option value="anton">Anton</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">UI Font</label>
                    <select
                      value={s.uiFont}
                      onChange={(e) => s.updateSetting('uiFont', e.target.value as UIFont)}
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="inter">Inter</option>
                      <option value="manrope">Manrope</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Flip Speed</label>
                    <select
                      value={s.flipSpeed}
                      onChange={(e) => s.updateSetting('flipSpeed', e.target.value as FlipSpeed)}
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="slow">Slow Motion (850ms)</option>
                      <option value="classic">Classic (540ms)</option>
                      <option value="fast">Snappy (350ms)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Animation</label>
                    <select
                      value={s.animationIntensity}
                      onChange={(e) =>
                        s.updateSetting('animationIntensity', e.target.value as AnimationIntensity)
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    >
                      <option value="full">Full</option>
                      <option value="subtle">Subtle</option>
                      <option value="minimal">Minimal</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#BCC5D4] mb-1">
                    <span>Background Brightness</span>
                    <span>{s.brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={120}
                    value={s.brightness}
                    onChange={(e) => s.updateSetting('brightness', Number(e.target.value))}
                    className="orange-slider w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#BCC5D4] mb-1">Clock Timezone</label>
                  <select
                    value={s.timeZone}
                    onChange={(e) => s.updateSetting('timeZone', e.target.value)}
                    className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                  >
                    {COMMON_TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>

                <ToggleRow
                  label="Show seconds in Clock mode"
                  checked={s.showSeconds}
                  onChange={(v) => s.updateSetting('showSeconds', v)}
                />
                <ToggleRow
                  label="24-hour clock format"
                  checked={s.use24Hour}
                  onChange={(v) => s.updateSetting('use24Hour', v)}
                />
              </section>

              {/* Focus Settings */}
              <section className="space-y-3 pt-2 border-t border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#FFAD65]">
                  Focus Settings
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Focus (min)</label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={s.focusDurationMin}
                      onChange={(e) =>
                        s.updateSetting('focusDurationMin', Math.max(1, Number(e.target.value) || 25))
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Short Break (min)</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={s.shortBreakMin}
                      onChange={(e) =>
                        s.updateSetting('shortBreakMin', Math.max(1, Number(e.target.value) || 5))
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Long Break (min)</label>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={s.longBreakMin}
                      onChange={(e) =>
                        s.updateSetting('longBreakMin', Math.max(1, Number(e.target.value) || 15))
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#BCC5D4] mb-1">Daily Target</label>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={s.dailyTarget}
                      onChange={(e) =>
                        s.updateSetting(
                          'dailyTarget',
                          Math.max(1, Math.min(16, Number(e.target.value) || 4))
                        )
                      }
                      className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                    />
                  </div>
                </div>

                <ToggleRow
                  label="Auto-start breaks"
                  checked={s.autoStartBreaks}
                  onChange={(v) => s.updateSetting('autoStartBreaks', v)}
                />
                <ToggleRow
                  label="Browser notifications"
                  checked={s.browserNotifications}
                  onChange={handleNotificationToggle}
                />
              </section>

              {/* Sound Settings */}
              <section className="space-y-3 pt-2 border-t border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#FFAD65]">
                  Sound Settings
                </h3>

                <div>
                  <label className="block text-xs text-[#BCC5D4] mb-1">Ambient Sound</label>
                  <select
                    value={s.ambientSound}
                    onChange={(e) =>
                      s.updateSetting('ambientSound', e.target.value as typeof s.ambientSound)
                    }
                    className="w-full rounded-xl bg-[#17243A] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F7E9CC] outline-none"
                  >
                    {AMBIENT_TRACKS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-[#BCC5D4] mb-1">
                    <span>Master Volume</span>
                    <span>{Math.round(s.masterVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={s.masterVolume}
                    onChange={(e) => s.updateSetting('masterVolume', Number(e.target.value))}
                    className="orange-slider w-full"
                  />
                </div>

                <ToggleRow
                  label="Mechanical flip sound"
                  checked={s.flipSound}
                  onChange={(v) => s.updateSetting('flipSound', v)}
                />
                <ToggleRow
                  label="Completion chime"
                  checked={s.completionAlarm}
                  onChange={(v) => s.updateSetting('completionAlarm', v)}
                />
                <ToggleRow
                  label="Clock ticking sound"
                  checked={s.tickSound}
                  onChange={(v) => s.updateSetting('tickSound', v)}
                />
              </section>

              {/* Additional Settings */}
              <section className="space-y-3 pt-2 border-t border-white/10">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#FFAD65]">
                  System &amp; App
                </h3>

                <ToggleRow
                  label="Keep screen awake during focus"
                  checked={s.keepScreenAwake}
                  onChange={(v) => s.updateSetting('keepScreenAwake', v)}
                />
                <ToggleRow
                  label="Auto-hide controls in fullscreen"
                  checked={s.autoHideControls}
                  onChange={(v) => s.updateSetting('autoHideControls', v)}
                />
                <ToggleRow
                  label="Reduced motion"
                  checked={s.reducedMotion}
                  onChange={(v) => s.updateSetting('reducedMotion', v)}
                />
                <ToggleRow
                  label="Fullscreen mode"
                  checked={isFullscreen}
                  onChange={onToggleFullscreen}
                />

                <div className="pt-2 space-y-2.5">
                  <InstallButton />

                  <button
                    type="button"
                    onClick={handleExport}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#17243A] border border-white/15 text-xs sm:text-sm text-[#F7E9CC] hover:border-white/30 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#FFAD65]" />
                    <span>Export productivity data (JSON)</span>
                  </button>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-400/25 text-xs sm:text-sm text-red-300 hover:bg-red-500/20 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset application data</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetAll}
                        className="flex-1 py-2 rounded-xl bg-red-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 py-2 rounded-xl bg-white/10 text-[#F7E9CC] text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

