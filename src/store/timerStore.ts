import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppTab = 'clock' | 'focus' | 'stopwatch';
export type FocusPreset = '25' | '50' | 'custom';
export type PomodoroPhase = 'focus' | 'shortBreak' | 'longBreak';
export type TimerStatus = 'idle' | 'running' | 'paused';

export interface StopwatchLap {
  id: string;
  lapNumber: number;
  splitMs: number;
  totalMs: number;
  createdAt: number;
}

export interface TimerState {
  activeTab: AppTab;
  taskTitle: string;
  selectedPreset: FocusPreset;
  customDurationSec: number;
  phase: PomodoroPhase;
  status: TimerStatus;
  durationMs: number;
  remainingMs: number;
  endTimestamp: number | null;
  sessionStartedAt: number | null;
  completedInCycle: number;

  // Stopwatch
  swStatus: TimerStatus;
  swAccumulatedMs: number;
  swStartTimestamp: number | null;
  swLaps: StopwatchLap[];

  // Actions
  setActiveTab: (tab: AppTab) => void;
  setTaskTitle: (title: string) => void;
  selectPreset: (preset: FocusPreset, minutes?: number) => void;
  setCustomDuration: (totalSeconds: number) => void;
  setPhase: (phase: PomodoroPhase, durationMin: number) => void;
  startFocus: () => void;
  pauseFocus: () => void;
  resumeFocus: () => void;
  resetFocus: () => void;
  completeFocusCycle: (nextPhase: PomodoroPhase, nextDurationMin: number, autoStart: boolean) => void;
  syncRemainingFromTimestamp: () => number;

  // Stopwatch actions
  startStopwatch: () => void;
  pauseStopwatch: () => void;
  resumeStopwatch: () => void;
  resetStopwatch: () => void;
  recordLap: () => void;
}

const DEFAULT_DURATION_MS = 25 * 60 * 1000;

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      activeTab: 'focus',
      taskTitle: 'Study session',
      selectedPreset: '25',
      customDurationSec: 25 * 60,
      phase: 'focus',
      status: 'idle',
      durationMs: DEFAULT_DURATION_MS,
      remainingMs: DEFAULT_DURATION_MS,
      endTimestamp: null,
      sessionStartedAt: null,
      completedInCycle: 0,

      swStatus: 'idle',
      swAccumulatedMs: 0,
      swStartTimestamp: null,
      swLaps: [],

      setActiveTab: (tab) => set({ activeTab: tab }),
      setTaskTitle: (title) => set({ taskTitle: title.trim() ? title : 'Study session' }),

      selectPreset: (preset, minutes) => {
        const mins = minutes ?? (preset === '50' ? 50 : 25);
        const ms = mins * 60 * 1000;
        set({
          selectedPreset: preset,
          phase: 'focus',
          status: 'idle',
          durationMs: ms,
          remainingMs: ms,
          endTimestamp: null,
          sessionStartedAt: null,
        });
      },

      setCustomDuration: (totalSeconds) => {
        const clamped = Math.max(1, totalSeconds);
        const ms = clamped * 1000;
        set({
          selectedPreset: 'custom',
          customDurationSec: clamped,
          phase: 'focus',
          status: 'idle',
          durationMs: ms,
          remainingMs: ms,
          endTimestamp: null,
          sessionStartedAt: null,
        });
      },

      setPhase: (phase, durationMin) => {
        const ms = Math.max(1, durationMin) * 60 * 1000;
        set({
          phase,
          status: 'idle',
          durationMs: ms,
          remainingMs: ms,
          endTimestamp: null,
          sessionStartedAt: null,
        });
      },

      startFocus: () => {
        const { remainingMs, durationMs } = get();
        const ms = remainingMs > 0 ? remainingMs : durationMs;
        const now = Date.now();
        set({
          status: 'running',
          remainingMs: ms,
          endTimestamp: now + ms,
          sessionStartedAt: get().sessionStartedAt ?? now,
        });
      },

      pauseFocus: () => {
        const { status, endTimestamp, remainingMs } = get();
        if (status !== 'running') return;
        const nextRemaining = endTimestamp ? Math.max(0, endTimestamp - Date.now()) : remainingMs;
        set({
          status: 'paused',
          remainingMs: nextRemaining,
          endTimestamp: null,
        });
      },

      resumeFocus: () => {
        const { status, remainingMs } = get();
        if (status !== 'paused') return;
        const now = Date.now();
        set({
          status: 'running',
          endTimestamp: now + remainingMs,
        });
      },

      resetFocus: () => {
        const { durationMs } = get();
        set({
          status: 'idle',
          remainingMs: durationMs,
          endTimestamp: null,
          sessionStartedAt: null,
        });
      },

      completeFocusCycle: (nextPhase, nextDurationMin, autoStart) => {
        const { phase, completedInCycle } = get();
        const nextCycleCount =
          phase === 'focus' ? (completedInCycle + 1) % 4 : completedInCycle;
        const ms = Math.max(1, nextDurationMin) * 60 * 1000;
        const now = Date.now();
        set({
          phase: nextPhase,
          completedInCycle: nextCycleCount,
          durationMs: ms,
          remainingMs: ms,
          status: autoStart ? 'running' : 'idle',
          endTimestamp: autoStart ? now + ms : null,
          sessionStartedAt: autoStart ? now : null,
        });
      },

      syncRemainingFromTimestamp: () => {
        const { status, endTimestamp, remainingMs } = get();
        if (status !== 'running' || !endTimestamp) return remainingMs;
        const next = Math.max(0, endTimestamp - Date.now());
        if (next !== remainingMs) {
          set({ remainingMs: next });
        }
        return next;
      },

      startStopwatch: () => {
        set({
          swStatus: 'running',
          swStartTimestamp: Date.now(),
        });
      },

      pauseStopwatch: () => {
        const { swStatus, swAccumulatedMs, swStartTimestamp } = get();
        if (swStatus !== 'running' || !swStartTimestamp) return;
        const elapsed = swAccumulatedMs + (Date.now() - swStartTimestamp);
        set({
          swStatus: 'paused',
          swAccumulatedMs: elapsed,
          swStartTimestamp: null,
        });
      },

      resumeStopwatch: () => {
        if (get().swStatus !== 'paused') return;
        set({
          swStatus: 'running',
          swStartTimestamp: Date.now(),
        });
      },

      resetStopwatch: () => {
        set({
          swStatus: 'idle',
          swAccumulatedMs: 0,
          swStartTimestamp: null,
          swLaps: [],
        });
      },

      recordLap: () => {
        const { swStatus, swAccumulatedMs, swStartTimestamp, swLaps } = get();
        if (swStatus === 'idle') return;
        const totalMs =
          swAccumulatedMs +
          (swStatus === 'running' && swStartTimestamp ? Date.now() - swStartTimestamp : 0);
        const prevTotal = swLaps.length > 0 ? swLaps[0].totalMs : 0;
        const newLap: StopwatchLap = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          lapNumber: swLaps.length + 1,
          splitMs: Math.max(0, totalMs - prevTotal),
          totalMs,
          createdAt: Date.now(),
        };
        set({ swLaps: [newLap, ...swLaps] });
      },
    }),
    {
      name: 'flip-book-time-timer',
    }
  )
);

