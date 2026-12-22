import React from 'react';

interface ClockColonProps {
  compact?: boolean;
}

export const ClockColon: React.FC<ClockColonProps> = ({ compact = false }) => {
  const dotSize = compact
    ? 'clamp(7px, 1vw, 13px)'
    : 'clamp(9px, 1.35vw, 16px)';
  const gapSize = compact
    ? 'clamp(12px, 1.8vw, 24px)'
    : 'clamp(16px, 2.4vw, 32px)';

  return (
    <div
      className="flex flex-col items-center justify-center shrink-0 px-0.5 sm:px-1"
      style={{ gap: gapSize }}
      aria-hidden="true"
    >
      <span
        className="rounded-full bg-[#FFAD65]"
        style={{
          width: dotSize,
          height: dotSize,
          boxShadow: '0 0 14px rgba(255, 173, 101, 0.75), 0 0 4px rgba(255, 194, 126, 0.9)',
        }}
      />
      <span
        className="rounded-full bg-[#FFAD65]"
        style={{
          width: dotSize,
          height: dotSize,
          boxShadow: '0 0 14px rgba(255, 173, 101, 0.75), 0 0 4px rgba(255, 194, 126, 0.9)',
        }}
      />
    </div>
  );
};

