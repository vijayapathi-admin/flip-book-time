import React, { useEffect, useRef, useState } from 'react';
import { Background } from './components/Background';
import { Header } from './components/Header';
import { FocusTimer } from './components/FocusTimer';
import { Stopwatch } from './components/Stopwatch';
import { FlipClock } from './components/FlipClock/FlipClock';
import { AmbientPlayer } from './components/AmbientPlayer';
import { SessionTracker } from './components/SessionTracker';
import { SettingsPanel } from './components/SettingsPanel';
import { StatisticsPanel } from './components/StatisticsPanel';
import { useTimerStore } from './store/timerStore';
import { useSettingsStore } from './store/settingsStore';
import { useAudio } from './hooks/useAudio';
import { useTimer } from './hooks/useTimer';
import { useFullscreen } from './hooks/useFullscreen';
import { useWakeLock } from './hooks/useWakeLock';
import { formatClockParts } from './utils/time';

const ClockModeView: React.FC<{
  onDigitFlip: () => void;
  onTick: () => void;
  hideControls: boolean;
}> = ({ onDigitFlip, onTick, hideControls }) => {
  const use24Hour = useSettingsStore((s) => s.use24Hour);
  const showSeconds = useSettingsStore((s) => s.showSeconds);
  const timeZone = useSettingsStore((s) => s.timeZone);
  const [now, setNow] = useState(() => new Date());
  const lastSecRef = useRef(now.getSeconds());

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = new Date();
      setNow(next);
      if (next.getSeconds() !== lastSecRef.current) {
        lastSecRef.current = next.getSeconds();
        onTick();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [onTick]);

  const parts = formatClockParts(now, use24Hour, showSeconds, timeZone);
  const digits = showSeconds ? parts.digits : parts.digits.slice(0, 4);

  return (
    <div className="flex flex-col items-center justify-center w-full px-3">
      <div
        className={`mb-4 sm:mb-6 text-xs sm:text-sm uppercase tracking-[0.2em] text-[#BCC5D4]/85 transition-opacity duration-300 ${
          hideControls ? 'opacity-50' : 'opacity-100'
        }`}
      >
        {timeZone === 'local' ? 'Local Time' : timeZone.replace('_', ' ')}
      </div>

      <FlipClock digits={digits} ampm={parts.ampm} onDigitFlip={onDigitFlip} />

      <div
        className={`mt-5 sm:mt-8 text-sm sm:text-lg font-medium text-[#F7E9CC]/90 tracking-wide transition-opacity duration-300 ${
          hideControls ? 'opacity-65' : 'opacity-100'
        }`}
      >
        {parts.dateLabel}
      </div>
    </div>
  );
};

export function App() {
  const activeTab = useTimerStore((s) => s.activeTab);
  const timerStatus = useTimerStore((s) => s.status);
  const uiFont = useSettingsStore((s) => s.uiFont);
  const keepScreenAwake = useSettingsStore((s) => s.keepScreenAwake);
  const autoHideControls = useSettingsStore((s) => s.autoHideControls);

  const [ambientPlaying, setAmbientPlaying] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [controlsHidden, setControlsHidden] = useState(false);

  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { playFlip, playChime, playTick } = useAudio(ambientPlaying);

  useTimer(playChime);
  useWakeLock(keepScreenAwake && (timerStatus === 'running' || isFullscreen));

  // Sync UI font variable
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--font-ui',
      uiFont === 'manrope'
        ? "'Manrope', system-ui, -apple-system, sans-serif"
        : "'Inter', system-ui, -apple-system, sans-serif"
    );
  }, [uiFont]);

  // Fullscreen Deep Focus auto-hide controls after 5s of inactivity
  useEffect(() => {
    const shouldAutoHide =
      isFullscreen && autoHideControls && !settingsOpen && !statsOpen && timerStatus === 'running';

    if (!shouldAutoHide) {
      setControlsHidden(false);
      return;
    }

    let timeoutId = window.setTimeout(() => setControlsHidden(true), 5000);

    const wakeUI = () => {
      setControlsHidden(false);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setControlsHidden(true), 5000);
    };

    window.addEventListener('mousemove', wakeUI);
    window.addEventListener('touchstart', wakeUI, { passive: true });
    window.addEventListener('keydown', wakeUI);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('mousemove', wakeUI);
      window.removeEventListener('touchstart', wakeUI);
      window.removeEventListener('keydown', wakeUI);
    };
  }, [isFullscreen, autoHideControls, settingsOpen, statsOpen, timerStatus]);

  return (
    <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden select-none">
      <Background />

      {/* Header + Segmented Navigation */}
      <div
        className={`relative z-20 transition-all duration-300 ${
          controlsHidden ? 'opacity-0 pointer-events-none -translate-y-3' : 'opacity-100 translate-y-0'
        }`}
      >
        <Header
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      </div>

      {/* Center Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center w-full max-w-6xl mx-auto">
        {activeTab === 'focus' && (
          <FocusTimer onDigitFlip={playFlip} hideControls={controlsHidden} />
        )}
        {activeTab === 'clock' && (
          <ClockModeView
            onDigitFlip={playFlip}
            onTick={playTick}
            hideControls={controlsHidden}
          />
        )}
        {activeTab === 'stopwatch' && (
          <Stopwatch onDigitFlip={playFlip} hideControls={controlsHidden} />
        )}
      </main>

      {/* Bottom Bar: Ambient Audio (left) & Session Tracker (right) */}
      <footer
        className={`relative z-20 w-full px-4 sm:px-8 pb-4 sm:pb-6 flex items-center justify-between gap-3 transition-all duration-300 ${
          controlsHidden ? 'opacity-0 pointer-events-none translate-y-3' : 'opacity-100 translate-y-0'
        }`}
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <AmbientPlayer
          isPlaying={ambientPlaying}
          onTogglePlay={(next) => setAmbientPlaying((prev) => (next !== undefined ? next : !prev))}
        />
        <SessionTracker onOpenStats={() => setStatsOpen(true)} />
      </footer>

      {/* Drawers */}
      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
      <StatisticsPanel open={statsOpen} onClose={() => setStatsOpen(false)} />
    </div>
  );
}

export default App;

