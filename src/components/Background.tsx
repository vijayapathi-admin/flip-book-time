import React, { useMemo } from 'react';
import midnightLakeBg from '../assets/backgrounds/midnight-lake.jpg';
import { useSettingsStore } from '../store/settingsStore';

const STARS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${((i * 17.3 + 7) % 94) + 3}%`,
  top: `${((i * 13.7 + 4) % 34) + 3}%`,
  size: i % 3 === 0 ? 2.5 : 1.6,
  delay: `${(i * 0.43) % 4}s`,
  duration: `${3.2 + (i % 4) * 1.1}s`,
}));

const RAINDROPS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  left: `${((i * 19.7 + 3) % 102) - 1}%`,
  height: 16 + (i % 4) * 9,
  delay: `${(i * 0.19) % 1.4}s`,
  duration: `${0.75 + (i % 5) * 0.12}s`,
}));

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${((i * 23.1 + 9) % 88) + 6}%`,
  bottom: `${(i % 4) * 6 + 4}%`,
  size: 2.5 + (i % 3) * 1.2,
  delay: `${(i * 0.65) % 6}s`,
  duration: `${5.5 + (i % 4) * 1.4}s`,
}));

const SNOWFLAKES = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  left: `${((i * 21.3 + 5) % 96) + 2}%`,
  size: 2 + (i % 3) * 1.3,
  delay: `${(i * 0.47) % 7}s`,
  duration: `${7 + (i % 5) * 1.5}s`,
}));

const PETALS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${((i * 27.9 + 4) % 94) + 3}%`,
  delay: `${(i * 0.72) % 8}s`,
  duration: `${9 + (i % 4) * 1.8}s`,
}));

export const Background: React.FC = () => {
  const theme = useSettingsStore((s) => s.backgroundTheme);
  const brightness = useSettingsStore((s) => s.brightness);
  const animationIntensity = useSettingsStore((s) => s.animationIntensity);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  const animate = !reducedMotion && animationIntensity !== 'minimal';
  const isPureDark = theme === 'dark-obsidian';
  const isRainy = theme === 'rainy-night' || theme === 'thunderstorm';

  const filterStyle = useMemo(() => {
    const b = brightness / 100;
    switch (theme) {
      case 'rainy-night':
        return `brightness(${b * 0.72}) contrast(1.08) saturate(0.75) hue-rotate(8deg)`;
      case 'thunderstorm':
        return `brightness(${b * 0.56}) contrast(1.16) saturate(0.65) hue-rotate(12deg)`;
      case 'cozy-embers':
        return `brightness(${b * 1.04}) saturate(1.22) sepia(0.12)`;
      case 'arctic-aurora':
        return `brightness(${b * 0.85}) contrast(1.06) saturate(1.15) hue-rotate(-14deg)`;
      case 'cyber-midnight':
        return `brightness(${b * 0.76}) contrast(1.18) saturate(1.25) hue-rotate(28deg)`;
      case 'sakura-night':
        return `brightness(${b * 0.84}) contrast(1.05) saturate(1.12) hue-rotate(-24deg)`;
      case 'golden-dusk':
        return `brightness(${b * 0.96}) contrast(1.05) saturate(1.3) sepia(0.24)`;
      case 'snowfall-pine':
        return `brightness(${b * 0.88}) contrast(1.04) saturate(0.78) hue-rotate(4deg)`;
      default:
        return `brightness(${b})`;
    }
  }, [theme, brightness]);

  return (
    <div
      className={`fixed inset-0 z-0 overflow-hidden pointer-events-none select-none ${
        isPureDark ? 'bg-[#05070C]' : 'bg-[#071225]'
      }`}
    >
      {!isPureDark ? (
        <img
          src={midnightLakeBg}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center transition-[filter] duration-500"
          style={{ filter: filterStyle }}
        />
      ) : (
        <div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, rgba(23, 36, 58, 0.35) 0%, #05070C 72%)',
          }}
        />
      )}

      {/* Arctic Aurora & Cyber Midnight atmospheric glow */}
      {(theme === 'arctic-aurora' || theme === 'cyber-midnight') && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="absolute -top-10 left-[8%] right-[8%] h-[42%] rounded-full"
            style={{
              background:
                theme === 'cyber-midnight'
                  ? 'linear-gradient(120deg, rgba(139, 92, 246, 0.18) 0%, rgba(56, 189, 248, 0.14) 50%, rgba(236, 72, 153, 0.12) 100%)'
                  : 'linear-gradient(120deg, rgba(45, 212, 191, 0.16) 0%, rgba(56, 189, 248, 0.14) 45%, rgba(167, 139, 250, 0.14) 100%)',
              filter: 'blur(48px)',
              animation: animate ? 'auroraWave 14s ease-in-out infinite' : undefined,
            }}
          />
        </div>
      )}

      {/* Twinkling stars (clear sky themes) */}
      {animate && !isPureDark && !isRainy && theme !== 'snowfall-pine' && (
        <div className="absolute inset-0">
          {STARS.map((star) => (
            <span
              key={star.id}
              className="absolute rounded-full bg-[#F7E9CC]"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                boxShadow: '0 0 6px rgba(247, 233, 204, 0.8)',
                animation: `starTwinkle ${star.duration} ease-in-out ${star.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Moon glow */}
      {animate && !isPureDark && !isRainy && (
        <div
          className="absolute rounded-full"
          style={{
            top: '10%',
            right: '22%',
            width: 'clamp(120px, 16vw, 240px)',
            height: 'clamp(120px, 16vw, 240px)',
            background:
              theme === 'golden-dusk'
                ? 'radial-gradient(circle, rgba(255, 194, 126, 0.24) 0%, rgba(255, 155, 80, 0.06) 55%, transparent 75%)'
                : 'radial-gradient(circle, rgba(255, 224, 170, 0.16) 0%, rgba(255, 173, 101, 0.04) 55%, transparent 75%)',
            animation: 'moonPulse 7s ease-in-out infinite',
          }}
        />
      )}

      {/* Falling rain streaks for Rainy Night & Thunderstorm */}
      {animate && isRainy && (
        <div className="absolute inset-0 overflow-hidden">
          {RAINDROPS.map((drop) => (
            <span
              key={drop.id}
              className="absolute top-0 w-[1.2px] rounded-full bg-gradient-to-b from-transparent via-[#BCC5D4]/55 to-[#F7E9CC]/30"
              style={{
                left: drop.left,
                height: drop.height,
                animation: `rainFall ${drop.duration} linear ${drop.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle distant lightning glow for Thunderstorm */}
      {animate && theme === 'thunderstorm' && (
        <div
          className="absolute inset-0 bg-[#cfe0ff]"
          style={{
            opacity: 0,
            animation: 'lightningFlash 13s ease-in-out infinite',
          }}
        />
      )}

      {/* Rising warm embers for Cozy Cabin & Embers */}
      {animate && theme === 'cozy-embers' && (
        <div className="absolute inset-0 overflow-hidden">
          {EMBERS.map((e) => (
            <span
              key={e.id}
              className="absolute rounded-full bg-[#FFAD65]"
              style={{
                left: e.left,
                bottom: e.bottom,
                width: e.size,
                height: e.size,
                boxShadow: '0 0 8px rgba(255, 173, 101, 0.85)',
                animation: `emberRise ${e.duration} ease-out ${e.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Snowfall Pine */}
      {animate && theme === 'snowfall-pine' && (
        <div className="absolute inset-0 overflow-hidden">
          {SNOWFLAKES.map((f) => (
            <span
              key={f.id}
              className="absolute top-0 rounded-full bg-white/80"
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                filter: 'blur(0.4px)',
                animation: `snowFall ${f.duration} linear ${f.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Sakura Night */}
      {animate && theme === 'sakura-night' && (
        <div className="absolute inset-0 overflow-hidden">
          {PETALS.map((p) => (
            <span
              key={p.id}
              className="absolute top-0 w-2 h-1.5 rounded-full bg-[#F9A8D4]/70"
              style={{
                left: p.left,
                animation: `sakuraDrift ${p.duration} linear ${p.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Soft drifting atmospheric fog over the lake */}
      {animate && animationIntensity === 'full' && !isPureDark && (
        <div
          className="absolute left-0 right-0"
          style={{
            bottom: '22%',
            height: '18%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(188, 197, 212, 0.12) 35%, rgba(188, 197, 212, 0.16) 65%, transparent 100%)',
            filter: 'blur(24px)',
            animation: 'fogDrift 22s ease-in-out infinite',
          }}
        />
      )}

      {/* Gentle water reflection shimmer */}
      {animate && !isPureDark && (
        <div
          className="absolute left-[15%] right-[15%] bottom-[6%] h-[16%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255, 194, 126, 0.12) 0%, transparent 70%)',
            filter: 'blur(18px)',
            animation: 'waterShimmer 9s ease-in-out infinite',
          }}
        />
      )}

      {/* Subtle vignette for contrast & readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, rgba(7, 18, 37, 0.12) 35%, rgba(7, 18, 37, 0.62) 100%)',
        }}
      />
    </div>
  );
};
