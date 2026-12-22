import React from 'react';
import { BookOpen, Maximize2, Minimize2, Settings } from 'lucide-react';
import { Navigation } from './Navigation';

interface HeaderProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isFullscreen,
  onToggleFullscreen,
  onOpenSettings,
}) => {
  return (
    <header className="w-full z-20 px-4 sm:px-8 pt-3 sm:pt-5 flex flex-col gap-2.5 sm:gap-0">
      <div className="w-full flex items-center justify-between">
        {/* Top Left: Orange outlined open-book logo + Flip Book Time */}
        <div className="flex items-center gap-2.5 select-none">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center bg-[#101D35]/50 border border-white/10">
            <BookOpen className="w-5 h-5 text-[#FFAD65]" strokeWidth={1.9} />
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-[#F7E9CC]">
            Flip Book Time
          </span>
        </div>

        {/* Top Center (Desktop/Landscape): Segmented Glassmorphism Navigation */}
        <div className="hidden md:flex">
          <Navigation />
        </div>

        {/* Top Right: Settings & Fullscreen */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#F7E9CC]/85 hover:text-[#F7E9CC] hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[#F7E9CC]/85 hover:text-[#F7E9CC] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-5 h-5" strokeWidth={1.65} />
            ) : (
              <Maximize2 className="w-5 h-5" strokeWidth={1.65} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Portrait Navigation */}
      <div className="flex md:hidden justify-center">
        <Navigation />
      </div>
    </header>
  );
};

