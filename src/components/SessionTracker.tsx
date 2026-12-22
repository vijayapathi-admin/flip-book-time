import React from 'react';
import { format } from 'date-fns';
import { useProductivityStore } from '../store/productivityStore';
import { useSettingsStore } from '../store/settingsStore';

interface SessionTrackerProps {
  onOpenStats: () => void;
}

export const SessionTracker: React.FC<SessionTrackerProps> = ({ onOpenStats }) => {
  const sessions = useProductivityStore((s) => s.sessions);
  const dailyTarget = useSettingsStore((s) => s.dailyTarget);

  const todayKey = format(new Date(), 'yyyy-MM-dd');
  const todayCount = sessions.filter((s) => s.dateKey === todayKey).length;
  const dotCount = Math.min(8, Math.max(1, dailyTarget));

  return (
    <button
      type="button"
      onClick={onOpenStats}
      className="group flex items-center gap-2.5 sm:gap-3 px-2 py-1 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
      title="Open productivity dashboard"
    >
      <div className="flex items-center gap-1.5">
        {Array.from({ length: dotCount }, (_, i) => {
          const filled = i < todayCount;
          return (
            <span
              key={i}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                filled
                  ? 'bg-[#FFAD65] shadow-[0_0_8px_rgba(255,173,101,0.75)]'
                  : 'border border-white/30 bg-transparent group-hover:border-white/50'
              }`}
            />
          );
        })}
      </div>
      <span className="text-xs sm:text-sm font-medium text-[#BCC5D4] group-hover:text-[#F7E9CC] transition-colors">
        {todayCount} of {dailyTarget} sessions
      </span>
    </button>
  );
};

