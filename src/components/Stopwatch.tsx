import React from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { FlipClock } from './FlipClock/FlipClock';
import { useTimerStore } from '../store/timerStore';
import { useStopwatch } from '../hooks/useStopwatch';
import { formatLapDuration, formatStopwatchDigits } from '../utils/time';

interface StopwatchProps {
  onDigitFlip: () => void;
  hideControls: boolean;
}

export const Stopwatch: React.FC<StopwatchProps> = ({ onDigitFlip, hideControls }) => {
  const swStatus = useTimerStore((s) => s.swStatus);
  const swLaps = useTimerStore((s) => s.swLaps);
  const startStopwatch = useTimerStore((s) => s.startStopwatch);
  const pauseStopwatch = useTimerStore((s) => s.pauseStopwatch);
  const resumeStopwatch = useTimerStore((s) => s.resumeStopwatch);
  const resetStopwatch = useTimerStore((s) => s.resetStopwatch);
  const recordLap = useTimerStore((s) => s.recordLap);

  const elapsedMs = useStopwatch();
  const digits = formatStopwatchDigits(elapsedMs);

  const handlePrimary = () => {
    if (swStatus === 'idle') startStopwatch();
    else if (swStatus === 'running') pauseStopwatch();
    else resumeStopwatch();
  };

  return (
    <div className="flex flex-col items-center justify-center w-full px-3">
      <div
        className={`mb-4 sm:mb-6 text-sm sm:text-base font-medium text-[#BCC5D4] tracking-wide transition-opacity duration-300 ${
          hideControls ? 'opacity-50' : 'opacity-100'
        }`}
      >
        Stopwatch
      </div>

      <FlipClock digits={digits} onDigitFlip={onDigitFlip} />

      <div
        className={`mt-5 sm:mt-8 flex flex-col items-center gap-4 transition-all duration-300 ${
          hideControls ? 'opacity-0 pointer-events-none translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrimary}
            className="inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full font-semibold text-sm sm:text-base text-[#071225] shadow-[0_10px_28px_rgba(255,155,80,0.35)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #FFC27E 0%, #FF9B50 100%)' }}
          >
            {swStatus === 'running' ? (
              <>
                <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span>Pause</span>
              </>
            ) : swStatus === 'paused' ? (
              <>
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span>Start</span>
              </>
            )}
          </button>

          {swStatus !== 'idle' && (
            <button
              type="button"
              onClick={recordLap}
              aria-label="Record lap"
              title="Record lap"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-[#101D35]/70 backdrop-blur-md border border-white/18 text-[#FFAD65] hover:border-[#FFAD65] transition-all cursor-pointer"
            >
              <Flag className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={resetStopwatch}
            aria-label="Reset stopwatch"
            title="Reset stopwatch"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-[#101D35]/70 backdrop-blur-md border border-white/18 text-[#F7E9CC]/85 hover:text-[#F7E9CC] hover:border-white/35 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Lap History */}
        {swLaps.length > 0 && (
          <div className="w-full max-w-xs sm:max-w-sm max-h-28 overflow-y-auto subtle-scroll rounded-2xl bg-[#101D35]/65 backdrop-blur-md border border-white/15 px-4 py-2.5">
            {swLaps.map((lap) => (
              <div
                key={lap.id}
                className="flex items-center justify-between py-1 text-xs sm:text-sm border-b border-white/8 last:border-none"
              >
                <span className="text-[#BCC5D4]">Lap {lap.lapNumber}</span>
                <span className="text-[#FFAD65] font-mono">+{formatLapDuration(lap.splitMs)}</span>
                <span className="text-[#F7E9CC] font-mono">{formatLapDuration(lap.totalMs)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

