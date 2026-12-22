import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { eachDayOfInterval, endOfMonth, format, startOfMonth, subDays } from 'date-fns';
import { Award, Clock, Flame, Target, X } from 'lucide-react';
import { useProductivityStore } from '../store/productivityStore';
import { useSettingsStore } from '../store/settingsStore';
import { formatTotalMinutes } from '../utils/time';

interface StatisticsPanelProps {
  open: boolean;
  onClose: () => void;
}

export const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ open, onClose }) => {
  const sessions = useProductivityStore((s) => s.sessions);
  const dailyTarget = useSettingsStore((s) => s.dailyTarget);

  const stats = useMemo(() => {
    const now = new Date();
    const todayKey = format(now, 'yyyy-MM-dd');
    const todaySessions = sessions.filter((s) => s.dateKey === todayKey);
    const todayFocusSec = todaySessions.reduce((acc, s) => acc + s.durationSec, 0);
    const longestSec = sessions.reduce((max, s) => Math.max(max, s.durationSec), 0);

    // Weekly last 7 days
    const weekly = Array.from({ length: 7 }, (_, idx) => {
      const d = subDays(now, 6 - idx);
      const key = format(d, 'yyyy-MM-dd');
      const sec = sessions
        .filter((s) => s.dateKey === key)
        .reduce((acc, s) => acc + s.durationSec, 0);
      return {
        key,
        label: format(d, 'EEE'),
        minutes: Math.round(sec / 60),
      };
    });
    const maxWeekMin = Math.max(30, ...weekly.map((w) => w.minutes));

    // Monthly calendar
    const monthDays = eachDayOfInterval({
      start: startOfMonth(now),
      end: endOfMonth(now),
    }).map((d) => {
      const key = format(d, 'yyyy-MM-dd');
      const count = sessions.filter((s) => s.dateKey === key).length;
      return { key, dayNum: format(d, 'd'), count };
    });

    // Streak
    const activeDates = new Set(sessions.map((s) => s.dateKey));
    let streak = 0;
    let cursor = now;
    if (!activeDates.has(format(cursor, 'yyyy-MM-dd'))) {
      cursor = subDays(cursor, 1);
    }
    while (activeDates.has(format(cursor, 'yyyy-MM-dd'))) {
      streak += 1;
      cursor = subDays(cursor, 1);
    }

    return {
      todayCount: todaySessions.length,
      todayFocusSec,
      longestSec,
      weekly,
      maxWeekMin,
      monthDays,
      monthName: format(now, 'MMMM yyyy'),
      streak,
    };
  }, [sessions]);

  const goalPct = Math.min(100, Math.round((stats.todayCount / Math.max(1, dailyTarget)) * 100));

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
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/12">
              <h2 className="text-lg font-semibold text-[#F7E9CC]">Productivity</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close productivity dashboard"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#BCC5D4] hover:text-[#F7E9CC] hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto subtle-scroll px-6 py-5 space-y-6">
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#17243A]/85 border border-white/12 p-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#BCC5D4] mb-1">
                    <Clock className="w-3.5 h-3.5 text-[#FFAD65]" />
                    <span>Today&apos;s Focus</span>
                  </div>
                  <div className="text-xl font-bold text-[#F7E9CC]">
                    {formatTotalMinutes(stats.todayFocusSec)}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#17243A]/85 border border-white/12 p-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#BCC5D4] mb-1">
                    <Target className="w-3.5 h-3.5 text-[#FFAD65]" />
                    <span>Sessions Today</span>
                  </div>
                  <div className="text-xl font-bold text-[#F7E9CC]">
                    {stats.todayCount} / {dailyTarget}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#17243A]/85 border border-white/12 p-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#BCC5D4] mb-1">
                    <Flame className="w-3.5 h-3.5 text-[#FFAD65]" />
                    <span>Focus Streak</span>
                  </div>
                  <div className="text-xl font-bold text-[#F7E9CC]">
                    {stats.streak} {stats.streak === 1 ? 'day' : 'days'}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#17243A]/85 border border-white/12 p-3.5">
                  <div className="flex items-center gap-2 text-xs text-[#BCC5D4] mb-1">
                    <Award className="w-3.5 h-3.5 text-[#FFAD65]" />
                    <span>Longest Session</span>
                  </div>
                  <div className="text-xl font-bold text-[#F7E9CC]">
                    {formatTotalMinutes(stats.longestSec)}
                  </div>
                </div>
              </div>

              {/* Daily Goal Progress */}
              <div className="rounded-2xl bg-[#17243A]/75 border border-white/12 p-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#BCC5D4]">Daily Goal Progress</span>
                  <span className="text-[#FFAD65] font-semibold">{goalPct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${goalPct}%`,
                      background: 'linear-gradient(90deg, #FFC27E 0%, #FF9B50 100%)',
                    }}
                  />
                </div>
              </div>

              {/* Weekly Productivity Graph */}
              <div className="rounded-2xl bg-[#17243A]/75 border border-white/12 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#BCC5D4] mb-4">
                  Weekly Focus (Minutes)
                </h3>
                <div className="flex items-end justify-between gap-2 h-28">
                  {stats.weekly.map((day) => {
                    const heightPct = Math.max(6, Math.round((day.minutes / stats.maxWeekMin) * 100));
                    return (
                      <div key={day.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[10px] text-[#BCC5D4]">{day.minutes}</span>
                        <div className="w-full max-w-[24px] flex-1 flex items-end">
                          <div
                            className="w-full rounded-t-md transition-all duration-300"
                            style={{
                              height: `${heightPct}%`,
                              background:
                                day.minutes > 0
                                  ? 'linear-gradient(180deg, #FFC27E 0%, #FF9B50 100%)'
                                  : 'rgba(255,255,255,0.1)',
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-[#BCC5D4]">{day.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Monthly Activity Calendar */}
              <div className="rounded-2xl bg-[#17243A]/75 border border-white/12 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#BCC5D4] mb-3">
                  {stats.monthName}
                </h3>
                <div className="grid grid-cols-7 gap-1.5">
                  {stats.monthDays.map((d) => {
                    const bg =
                      d.count >= 4
                        ? 'bg-[#FF9B50] text-[#071225] font-bold'
                        : d.count >= 2
                        ? 'bg-[#FFAD65]/65 text-[#071225] font-semibold'
                        : d.count === 1
                        ? 'bg-[#FFAD65]/30 text-[#F7E9CC]'
                        : 'bg-white/6 text-[#BCC5D4]/60';
                    return (
                      <div
                        key={d.key}
                        title={`${d.key}: ${d.count} session(s)`}
                        className={`aspect-square rounded-md flex items-center justify-center text-[11px] ${bg}`}
                      >
                        {d.dayNum}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Task History */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#BCC5D4]">
                  Recent Task History
                </h3>
                {sessions.length === 0 ? (
                  <p className="text-xs text-[#BCC5D4]/75 py-4 text-center rounded-2xl bg-[#17243A]/50 border border-white/10">
                    Complete a focus session to see your history here.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto subtle-scroll">
                    {sessions.slice(0, 20).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#17243A]/75 border border-white/10"
                      >
                        <div>
                          <div className="text-xs sm:text-sm font-medium text-[#F7E9CC]">
                            {item.taskTitle}
                          </div>
                          <div className="text-[11px] text-[#BCC5D4]/75">
                            {format(item.completedAt, 'MMM d, h:mm a')}
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#FFAD65]">
                          {formatTotalMinutes(item.durationSec)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

