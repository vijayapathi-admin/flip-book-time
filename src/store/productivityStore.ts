import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format } from 'date-fns';
import { idbSet } from '../utils/storage';

export interface FocusSessionRecord {
  id: string;
  taskTitle: string;
  durationSec: number;
  completedAt: number;
  dateKey: string; // yyyy-MM-dd
}

interface ProductivityState {
  sessions: FocusSessionRecord[];
  recordSession: (taskTitle: string, durationSec: number) => void;
  clearHistory: () => void;
}

export const useProductivityStore = create<ProductivityState>()(
  persist(
    (set, get) => ({
      sessions: [],
      recordSession: (taskTitle, durationSec) => {
        if (durationSec < 10) return;
        const now = Date.now();
        const entry: FocusSessionRecord = {
          id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
          taskTitle: taskTitle.trim() || 'Study session',
          durationSec: Math.round(durationSec),
          completedAt: now,
          dateKey: format(now, 'yyyy-MM-dd'),
        };
        const updated = [entry, ...get().sessions];
        set({ sessions: updated });
        void idbSet('productivity_sessions', updated);
      },
      clearHistory: () => {
        set({ sessions: [] });
        void idbSet('productivity_sessions', []);
      },
    }),
    {
      name: 'flip-book-time-productivity',
    }
  )
);

