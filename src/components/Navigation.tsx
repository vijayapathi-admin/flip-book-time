import React from 'react';
import { AppTab, useTimerStore } from '../store/timerStore';

const TABS: { id: AppTab; label: string }[] = [
  { id: 'clock', label: 'Clock' },
  { id: 'focus', label: 'Focus' },
  { id: 'stopwatch', label: 'Stopwatch' },
];

export const Navigation: React.FC = () => {
  const activeTab = useTimerStore((s) => s.activeTab);
  const setActiveTab = useTimerStore((s) => s.setActiveTab);

  return (
    <nav
      aria-label="Mode selector"
      className="inline-flex items-center p-1 rounded-full bg-[#101D35]/65 backdrop-blur-md border border-white/15 shadow-lg"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
              isActive
                ? 'bg-[#24354D]/90 text-[#F7E9CC] shadow-sm border border-white/12'
                : 'text-[#BCC5D4] hover:text-[#F7E9CC]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
};

