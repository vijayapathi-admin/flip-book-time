import React, { useMemo } from 'react';
import { FlipDigit } from './FlipDigit';
import { ClockColon } from './ClockColon';
import { useSettingsStore } from '../../store/settingsStore';

interface FlipClockProps {
  /** 4 digits [m1, m2, s1, s2] or 6 digits [h1, h2, m1, m2, s1, s2] */
  digits: string[];
  ampm?: 'AM' | 'PM';
  onDigitFlip?: () => void;
}

const COLOR_MAP = {
  'transparent-glass': {
    bg: 'rgba(12, 22, 40, 0.34)',
    top: 'rgba(255, 255, 255, 0.12)',
    dark: 'rgba(7, 15, 29, 0.42)',
    blur: 'blur(14px)',
    border: 'rgba(255, 255, 255, 0.26)',
  },
  'classic-navy': {
    bg: '#17243A',
    top: '#20314D',
    dark: '#131E32',
    blur: 'none',
    border: 'rgba(255, 255, 255, 0.13)',
  },
  obsidian: {
    bg: '#111622',
    top: '#192132',
    dark: '#0D111B',
    blur: 'none',
    border: 'rgba(255, 255, 255, 0.13)',
  },
  'slate-blue': {
    bg: '#1E2E47',
    top: '#273B59',
    dark: '#18253A',
    blur: 'none',
    border: 'rgba(255, 255, 255, 0.15)',
  },
};

export const FlipClock: React.FC<FlipClockProps> = ({ digits, ampm, onDigitFlip }) => {
  const clockColor = useSettingsStore((s) => s.clockColor);
  const clockSize = useSettingsStore((s) => s.clockSize);
  const clockFont = useSettingsStore((s) => s.clockFont);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);
  const animationIntensity = useSettingsStore((s) => s.animationIntensity);
  const flipSpeed = useSettingsStore((s) => s.flipSpeed);

  const flipDurationMs = flipSpeed === 'slow' ? 850 : flipSpeed === 'fast' ? 350 : 540;

  const isSix = digits.length === 6;

  const sizeVars = useMemo(() => {
    const scale = clockSize === 'compact' ? 0.84 : clockSize === 'large' ? 1.1 : 1;
    const palette = COLOR_MAP[clockColor];

    if (isSix) {
      // 6 cards: scales cleanly to fit both portrait mobile and 4K desktop without overflow
      const baseW = `calc(clamp(44px, 11.5vw, 150px) * ${scale})`;
      const baseH = `calc(clamp(64px, 16.2vw, 210px) * ${scale})`;
      const digitSize = `calc(clamp(42px, 10.8vw, 142px) * ${scale})`;
      const radius = `calc(clamp(10px, 1.8vw, 22px) * ${scale})`;
      return {
        '--card-w': baseW,
        '--card-h': baseH,
        '--digit-size': digitSize,
        '--card-radius': radius,
        '--card-bg': palette.bg,
        '--card-top': palette.top,
        '--card-bg-dark': palette.dark,
        '--card-blur': palette.blur,
        '--card-border': palette.border,
        '--font-clock': clockFont === 'anton' ? "'Anton', sans-serif" : "'Oswald', sans-serif",
      } as React.CSSProperties;
    }

    // 4 cards: exact desktop reference ~210x295px, ~26px radius, ~12px gap
    const baseW = `calc(clamp(68px, 16.5vw, 210px) * ${scale})`;
    const baseH = `calc(clamp(96px, 23.2vw, 295px) * ${scale})`;
    const digitSize = `calc(clamp(64px, 15.6vw, 198px) * ${scale})`;
    const radius = `calc(clamp(12px, 2.2vw, 26px) * ${scale})`;
    return {
      '--card-w': baseW,
      '--card-h': baseH,
      '--digit-size': digitSize,
      '--card-radius': radius,
      '--card-bg': palette.bg,
      '--card-top': palette.top,
      '--card-bg-dark': palette.dark,
      '--card-blur': palette.blur,
      '--card-border': palette.border,
      '--font-clock': clockFont === 'anton' ? "'Anton', sans-serif" : "'Oswald', sans-serif",
    } as React.CSSProperties;
  }, [clockColor, clockSize, clockFont, isSix]);

  const disableFlip = reducedMotion || animationIntensity === 'minimal';

  return (
    <div
      className="relative flex items-center justify-center max-w-full"
      style={{
        ...sizeVars,
        gap: isSix ? 'clamp(4px, 0.8vw, 10px)' : 'clamp(6px, 1vw, 12px)',
      }}
    >
      {isSix ? (
        <>
          <div className="flex items-center" style={{ gap: 'clamp(4px, 0.8vw, 10px)' }}>
            <FlipDigit digit={digits[0]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
            <FlipDigit digit={digits[1]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
          </div>
          <ClockColon compact />
          <div className="flex items-center" style={{ gap: 'clamp(4px, 0.8vw, 10px)' }}>
            <FlipDigit digit={digits[2]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
            <FlipDigit digit={digits[3]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
          </div>
          <ClockColon compact />
          <div className="flex items-center" style={{ gap: 'clamp(4px, 0.8vw, 10px)' }}>
            <FlipDigit digit={digits[4]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
            <FlipDigit digit={digits[5]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center" style={{ gap: 'clamp(6px, 1vw, 12px)' }}>
            <FlipDigit digit={digits[0]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
            <FlipDigit digit={digits[1]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
          </div>
          <ClockColon />
          <div className="flex items-center" style={{ gap: 'clamp(6px, 1vw, 12px)' }}>
            <FlipDigit digit={digits[2]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
            <FlipDigit digit={digits[3]} reducedMotion={disableFlip} flipDurationMs={flipDurationMs} onFlipStart={onDigitFlip} />
          </div>
        </>
      )}

      {ampm && (
        <span className="ml-1.5 sm:ml-2.5 self-end mb-2 sm:mb-4 px-2 py-0.5 rounded-md bg-[#101D35]/70 border border-white/15 text-[11px] sm:text-sm font-semibold tracking-wider text-[#F7E9CC]/90">
          {ampm}
        </span>
      )}
    </div>
  );
};

