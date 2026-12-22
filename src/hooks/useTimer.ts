import { useEffect, useRef } from 'react';
import { useTimerStore } from '../store/timerStore';
import { useSettingsStore } from '../store/settingsStore';
import { useProductivityStore } from '../store/productivityStore';

export function useTimer(onCompleteSound: () => void) {
  const status = useTimerStore((s) => s.status);
  const phase = useTimerStore((s) => s.phase);
  const taskTitle = useTimerStore((s) => s.taskTitle);
  const durationMs = useTimerStore((s) => s.durationMs);
  const completedInCycle = useTimerStore((s) => s.completedInCycle);
  const syncRemainingFromTimestamp = useTimerStore((s) => s.syncRemainingFromTimestamp);
  const completeFocusCycle = useTimerStore((s) => s.completeFocusCycle);

  const shortBreakMin = useSettingsStore((s) => s.shortBreakMin);
  const longBreakMin = useSettingsStore((s) => s.longBreakMin);
  const focusDurationMin = useSettingsStore((s) => s.focusDurationMin);
  const autoStartBreaks = useSettingsStore((s) => s.autoStartBreaks);
  const browserNotifications = useSettingsStore((s) => s.browserNotifications);

  const recordSession = useProductivityStore((s) => s.recordSession);
  const completingRef = useRef(false);

  useEffect(() => {
    if (status !== 'running') {
      completingRef.current = false;
      return;
    }

    const handleTick = () => {
      const rem = syncRemainingFromTimestamp();
      if (rem <= 0 && !completingRef.current) {
        completingRef.current = true;
        onCompleteSound();

        if (phase === 'focus') {
          recordSession(taskTitle, Math.round(durationMs / 1000));
          const nextIsLong = (completedInCycle + 1) % 4 === 0;
          const nextPhase = nextIsLong ? 'longBreak' : 'shortBreak';
          const nextMins = nextIsLong ? longBreakMin : shortBreakMin;

          if (browserNotifications && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('Focus session complete', {
              body: nextIsLong
                ? `Great work on "${taskTitle}". Time for a ${longBreakMin}m long break.`
                : `Great work on "${taskTitle}". Time for a ${shortBreakMin}m short break.`,
              icon: '/icons/icon-192x192.png',
            });
          }

          completeFocusCycle(nextPhase, nextMins, autoStartBreaks);
        } else {
          if (browserNotifications && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('Break complete', {
              body: 'Ready for your next focus session.',
              icon: '/icons/icon-192x192.png',
            });
          }
          completeFocusCycle('focus', focusDurationMin, false);
        }
      }
    };

    handleTick();
    const intervalId = window.setInterval(handleTick, 200);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleTick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    status,
    phase,
    taskTitle,
    durationMs,
    completedInCycle,
    shortBreakMin,
    longBreakMin,
    focusDurationMin,
    autoStartBreaks,
    browserNotifications,
    syncRemainingFromTimestamp,
    completeFocusCycle,
    recordSession,
    onCompleteSound,
  ]);
}

