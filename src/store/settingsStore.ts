import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { idbSet } from '../utils/storage';

export type BackgroundTheme =
  | 'auto-day-night'
  | 'morning-sunrise'
  | 'morning-mist'
  | 'midnight-lake'
  | 'rainy-night'
  | 'thunderstorm'
  | 'dark-obsidian'
  | 'cozy-embers'
  | 'arctic-aurora'
  | 'cyber-midnight'
  | 'sakura-night'
  | 'golden-dusk'
  | 'snowfall-pine';
export type ClockColorTheme = 'transparent-glass' | 'classic-navy' | 'obsidian' | 'slate-blue';
export type ClockSize = 'compact' | 'standard' | 'large';
export type ClockFont = 'oswald' | 'anton';
export type UIFont = 'inter' | 'manrope';
export type AnimationIntensity = 'full' | 'subtle' | 'minimal';
export type FlipSpeed = 'slow' | 'classic' | 'fast';

export type AmbientSoundId =
  | 'night-rain'
  | 'morning-farm'
  | 'morning-village'
  | 'daytime-forest'
  | 'heavy-rain'
  | 'rain-on-roof'
  | 'light-rain'
  | 'thunderstorm'
  | 'thunderstorm-deep'
  | 'distant-thunder'
  | 'fireplace'
  | 'ocean-waves'
  | 'forest-night'
  | 'coffee-shop'
  | 'keyboard-typing'
  | 'brown-noise'
  | 'white-noise'
  | 'lofi-music'
  | 'midnight-piano'
  | 'deep-space-pad'
  | 'silence';

export interface SettingsState {
  // Appearance
  backgroundTheme: BackgroundTheme;
  clockColor: ClockColorTheme;
  clockSize: ClockSize;
  clockFont: ClockFont;
  uiFont: UIFont;
  brightness: number;
  animationIntensity: AnimationIntensity;
  flipSpeed: FlipSpeed;
  showSeconds: boolean;
  use24Hour: boolean;
  timeZone: string;

  // Focus Settings
  focusDurationMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  dailyTarget: number;
  autoStartBreaks: boolean;
  browserNotifications: boolean;

  // Sound Settings
  flipSound: boolean;
  completionAlarm: boolean;
  tickSound: boolean;
  ambientSound: AmbientSoundId;
  ambientVolume: number;
  ambientMuted: boolean;
  masterVolume: number;

  // Additional Settings
  keepScreenAwake: boolean;
  autoHideControls: boolean;
  reducedMotion: boolean;

  // Actions
  updateSetting: <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => void;
  resetSettings: () => void;
}

export type SettingsData = Omit<SettingsState, 'updateSetting' | 'resetSettings'>;

export const DEFAULT_SETTINGS: SettingsData = {
  backgroundTheme: 'auto-day-night',
  clockColor: 'transparent-glass',
  clockSize: 'standard',
  clockFont: 'oswald',
  uiFont: 'inter',
  brightness: 100,
  animationIntensity: 'full',
  flipSpeed: 'slow',
  showSeconds: true,
  use24Hour: false,
  timeZone: 'local',

  focusDurationMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  dailyTarget: 4,
  autoStartBreaks: false,
  browserNotifications: false,

  flipSound: true,
  completionAlarm: true,
  tickSound: false,
  ambientSound: 'night-rain',
  ambientVolume: 0.55,
  ambientMuted: false,
  masterVolume: 0.85,

  keepScreenAwake: true,
  autoHideControls: true,
  reducedMotion: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_SETTINGS,
      updateSetting: (key, value) => {
        set({ [key]: value } as Partial<SettingsState>);
        const snapshot = { ...get(), [key]: value };
        void idbSet('settings_snapshot', snapshot);
      },
      resetSettings: () => {
        set({ ...DEFAULT_SETTINGS });
        void idbSet('settings_snapshot', DEFAULT_SETTINGS);
      },
    }),
    {
      name: 'flip-book-time-settings',
    }
  )
);

