import { useEffect, useState } from 'react';
import { useTimerStore } from '../store/timerStore';

export function useStopwatch() {
  const swStatus = useTimerStore((s) => s.swStatus);
  const swAccumulatedMs = useTimerStore((s) => s.swAccumulatedMs);
  const swStartTimestamp = useTimerStore((s) => s.swStartTimestamp);

  const [elapsedMs, setElapsedMs] = useState(() =>
    swStatus === 'running' && swStartTimestamp
      ? swAccumulatedMs + (Date.now() - swStartTimestamp)
      : swAccumulatedMs
  );

  useEffect(() => {
    const compute = () =>
      swStatus === 'running' && swStartTimestamp
        ? swAccumulatedMs + (Date.now() - swStartTimestamp)
        : swAccumulatedMs;

    setElapsedMs(compute());

    if (swStatus !== 'running') return;

    const id = window.setInterval(() => setElapsedMs(compute()), 120);
    const onVis = () => {
      if (document.visibilityState === 'visible') setElapsedMs(compute());
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [swStatus, swAccumulatedMs, swStartTimestamp]);

  return elapsedMs;
}

