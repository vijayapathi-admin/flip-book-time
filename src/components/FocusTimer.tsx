import React, { useEffect, useRef, useState } from 'react';
import { Check, Pause, Pencil, Play, RotateCcw, X } from 'lucide-react';
import { FlipClock } from './FlipClock/FlipClock';
import { useTimerStore } from '../store/timerStore';
import { useSettingsStore } from '../store/settingsStore';
import { useProductivityStore } from '../store/productivityStore';
import { formatCountdownDigits } from '../utils/time';

interface FocusTimerProps {
  onDigitFlip: () => void;
  hideControls: boolean;
}

export const FocusTimer: React.FC<FocusTimerProps> = ({ onDigitFlip, hideControls }) => {
  const taskTitle = useTimerStore((s) => s.taskTitle);
  const selectedPreset = useTimerStore((s) => s.selectedPreset);
  const customDurationSec = useTimerStore((s) => s.customDurationSec);
  const phase = useTimerStore((s) => s.phase);
  const status = useTimerStore((s) => s.status);
  const durationMs = useTimerStore((s) => s.durationMs);
  const remainingMs = useTimerStore((s) => s.remainingMs);

  const setTaskTitle = useTimerStore((s) => s.setTaskTitle);
  const selectPreset = useTimerStore((s) => s.selectPreset);
  const setCustomDuration = useTimerStore((s) => s.setCustomDuration);
  const setPhase = useTimerStore((s) => s.setPhase);
  const startFocus = useTimerStore((s) => s.startFocus);
  const pauseFocus = useTimerStore((s) => s.pauseFocus);
  const resumeFocus = useTimerStore((s) => s.resumeFocus);
  const resetFocus = useTimerStore((s) => s.resetFocus);

  const focusDurationMin = useSettingsStore((s) => s.focusDurationMin);
  const shortBreakMin = useSettingsStore((s) => s.shortBreakMin);
  const longBreakMin = useSettingsStore((s) => s.longBreakMin);
  const recordSession = useProductivityStore((s) => s.recordSession);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(taskTitle);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customH, setCustomH] = useState(Math.floor(customDurationSec / 3600));
  const [customM, setCustomM] = useState(Math.floor((customDurationSec % 3600) / 60));
  const [customS, setCustomS] = useState(customDurationSec % 60);

  useEffect(() => {
    setDraftTitle(taskTitle);
  }, [taskTitle]);

  useEffect(() => {
    if (isEditingTitle) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditingTitle]);

  const commitTitle = () => {
    setTaskTitle(draftTitle);
    setIsEditingTitle(false);
  };

  const { digits } = formatCountdownDigits(remainingMs);

  const handlePrimaryAction = () => {
    if (status === 'idle') startFocus();
    else if (status === 'running') pauseFocus();
    else resumeFocus();
  };

  const handleFinishEarly = () => {
    const elapsedSec = Math.round((durationMs - remainingMs) / 1000);
    if (phase === 'focus' && elapsedSec >= 10) {
      recordSession(taskTitle, elapsedSec);
    }
    resetFocus();
  };

  const openCustomModal = () => {
    setCustomH(Math.floor(customDurationSec / 3600));
    setCustomM(Math.floor((customDurationSec % 3600) / 60));
    setCustomS(customDurationSec % 60);
    setCustomModalOpen(true);
  };

  const applyCustomDuration = (e: React.FormEvent) => {
    e.preventDefault();
    const total = customH * 3600 + customM * 60 + customS;
    if (total > 0) {
      setCustomDuration(total);
    }
    setCustomModalOpen(false);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full px-3">
      {/* Editable Task Title above clock */}
      <div
        className={`mb-4 sm:mb-6 flex flex-col items-center gap-1.5 transition-opacity duration-300 ${
          hideControls ? 'opacity-65' : 'opacity-100'
        }`}
      >
        {phase !== 'focus' && (
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FFAD65]/15 text-[#FFAD65] border border-[#FFAD65]/30">
              {phase === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </span>
            {!hideControls && (
              <button
                type="button"
                onClick={() => setPhase('focus', focusDurationMin)}
                className="text-[11px] text-[#BCC5D4] hover:text-[#F7E9CC] underline cursor-pointer"
              >
                Skip break
              </button>
            )}
          </div>
        )}

        {isEditingTitle ? (
          <input
            ref={inputRef}
            type="text"
            value={draftTitle}
            maxLength={48}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') {
                setDraftTitle(taskTitle);
                setIsEditingTitle(false);
              }
            }}
            className="bg-transparent text-center text-base sm:text-xl font-medium text-[#F7E9CC] border-b border-[#FFAD65] outline-none px-2 py-0.5 min-w-[180px]"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingTitle(true)}
            className="group inline-flex items-center gap-2 pb-1 border-b border-white/25 hover:border-[#FFAD65]/70 transition-colors cursor-pointer"
            title="Click to rename task"
          >
            <span className="text-base sm:text-xl font-medium text-[#F7E9CC]/95 tracking-wide">
              {taskTitle}
            </span>
            <Pencil className="w-3.5 h-3.5 text-[#BCC5D4] group-hover:text-[#FFAD65] transition-colors" />
          </button>
        )}
      </div>

      {/* Central Mechanical Flip Clock */}
      <FlipClock digits={digits} onDigitFlip={onDigitFlip} />

      {/* Controls below clock (auto-hidden in Deep Focus fullscreen) */}
      <div
        className={`mt-5 sm:mt-8 flex flex-col items-center gap-4 sm:gap-5 transition-all duration-300 ${
          hideControls ? 'opacity-0 pointer-events-none translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        {/* Duration Preset Options */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => selectPreset('25', focusDurationMin === 25 ? 25 : 25)}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium backdrop-blur-md transition-all cursor-pointer ${
              selectedPreset === '25' && phase === 'focus'
                ? 'bg-[#101D35]/80 text-[#F7E9CC] border border-[#FFAD65] shadow-[0_0_12px_rgba(255,173,101,0.2)]'
                : 'bg-[#101D35]/55 text-[#BCC5D4] border border-white/15 hover:text-[#F7E9CC] hover:border-white/30'
            }`}
          >
            25 min
          </button>

          <button
            type="button"
            onClick={() => selectPreset('50', 50)}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium backdrop-blur-md transition-all cursor-pointer ${
              selectedPreset === '50' && phase === 'focus'
                ? 'bg-[#101D35]/80 text-[#F7E9CC] border border-[#FFAD65] shadow-[0_0_12px_rgba(255,173,101,0.2)]'
                : 'bg-[#101D35]/55 text-[#BCC5D4] border border-white/15 hover:text-[#F7E9CC] hover:border-white/30'
            }`}
          >
            50 min
          </button>

          <button
            type="button"
            onClick={openCustomModal}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium backdrop-blur-md transition-all cursor-pointer ${
              selectedPreset === 'custom' && phase === 'focus'
                ? 'bg-[#101D35]/80 text-[#F7E9CC] border border-[#FFAD65] shadow-[0_0_12px_rgba(255,173,101,0.2)]'
                : 'bg-[#101D35]/55 text-[#BCC5D4] border border-white/15 hover:text-[#F7E9CC] hover:border-white/30'
            }`}
          >
            Custom
          </button>
        </div>

        {/* Primary Action Pill + Circular Reset (+ Finish if active) */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="inline-flex items-center justify-center gap-2.5 px-7 sm:px-9 py-3 sm:py-3.5 rounded-full font-semibold text-sm sm:text-base text-[#071225] shadow-[0_10px_28px_rgba(255,155,80,0.35)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #FFC27E 0%, #FF9B50 100%)',
            }}
          >
            {status === 'running' ? (
              <>
                <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span>Pause</span>
              </>
            ) : status === 'paused' ? (
              <>
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                <span>{phase === 'focus' ? 'Start focus' : 'Start break'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetFocus}
            aria-label="Reset timer"
            title="Reset timer"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-[#101D35]/70 backdrop-blur-md border border-white/18 text-[#F7E9CC]/85 hover:text-[#F7E9CC] hover:border-white/35 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {status !== 'idle' && phase === 'focus' && (
            <button
              type="button"
              onClick={handleFinishEarly}
              aria-label="Finish session"
              title="Finish session & log progress"
              className="px-4 h-11 sm:h-12 rounded-full inline-flex items-center gap-1.5 bg-[#101D35]/70 backdrop-blur-md border border-white/18 text-xs sm:text-sm font-medium text-[#F7E9CC]/90 hover:border-[#FFAD65]/60 hover:text-[#FFAD65] transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span className="hidden sm:inline">Finish session</span>
            </button>
          )}
        </div>

        {/* Subtle Break quick switcher when idle */}
        {status === 'idle' && phase === 'focus' && (
          <div className="flex items-center gap-3 text-[11px] text-[#BCC5D4]/75">
            <button
              type="button"
              onClick={() => setPhase('shortBreak', shortBreakMin)}
              className="hover:text-[#F7E9CC] transition-colors cursor-pointer"
            >
              Short break ({shortBreakMin}m)
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setPhase('longBreak', longBreakMin)}
              className="hover:text-[#F7E9CC] transition-colors cursor-pointer"
            >
              Long break ({longBreakMin}m)
            </button>
          </div>
        )}
      </div>

      {/* Custom Duration Modal */}
      {customModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setCustomModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={applyCustomDuration}
            className="w-full max-w-sm rounded-2xl bg-[#101D35]/95 border border-white/18 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-[#F7E9CC]">Custom Duration</h3>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="text-[#BCC5D4] hover:text-[#F7E9CC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                { label: 'Hours', value: customH, max: 23, setter: setCustomH },
                { label: 'Minutes', value: customM, max: 59, setter: setCustomM },
                { label: 'Seconds', value: customS, max: 59, setter: setCustomS },
              ].map((field) => (
                <div key={field.label} className="flex flex-col items-center">
                  <label className="text-xs text-[#BCC5D4] mb-1.5">{field.label}</label>
                  <input
                    type="number"
                    min={0}
                    max={field.max}
                    value={field.value}
                    onChange={(e) =>
                      field.setter(Math.max(0, Math.min(field.max, Number(e.target.value) || 0)))
                    }
                    className="w-full text-center text-2xl font-bold py-2.5 rounded-xl bg-[#17243A] border border-white/15 text-[#F7E9CC] focus:border-[#FFAD65] outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="px-4 py-2 rounded-full text-sm text-[#BCC5D4] hover:text-[#F7E9CC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-full text-sm font-semibold text-[#071225] cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #FFC27E 0%, #FF9B50 100%)' }}
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

