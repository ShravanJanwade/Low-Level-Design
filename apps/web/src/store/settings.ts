import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { hydratedSet } from './hydration';
import { idbStorage } from './idbStorage';

export type ThemePreference = 'system' | 'light' | 'dark';
export type MotionPreference = 'system' | 'reduce' | 'full';

export type Settings = {
  theme: ThemePreference;
  runnerUrl: string;
  editorFontSize: number;
  keybindings: 'vscode' | 'intellij';
  reducedMotion: MotionPreference;
  javaRelease: 17 | 21;
  memberStyle: 'uml' | 'java';
  focusMode: boolean;
  sidebarCollapsed: boolean;
  /** The optional AI design review after a self-review (spec section 9). Off by default. */
  aiReview: boolean;
  /** Completion, parameter hints, hovers, live errors and fixes from the runner's analysis. */
  codeIntelligence: boolean;
  editorMinimap: boolean;
  editorWordWrap: boolean;
};

type SettingsStore = Settings & {
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
};

/** The runner on the learner's own computer, which `npm run runner` starts. */
export const LOCAL_RUNNER_URL = 'http://localhost:8787';

/**
 * The address the app uses until a learner changes it: VITE_RUNNER_URL when the site was built for
 * a shared runner (docs/DEPLOY.md), otherwise the local runner.
 */
export const DEFAULT_RUNNER_URL = (import.meta.env.VITE_RUNNER_URL ?? '').trim().replace(/\/+$/, '') || LOCAL_RUNNER_URL;

export const defaultSettings: Settings = {
  theme: 'system',
  runnerUrl: DEFAULT_RUNNER_URL,
  editorFontSize: 14,
  keybindings: 'vscode',
  reducedMotion: 'system',
  javaRelease: 17,
  memberStyle: 'uml',
  focusMode: false,
  sidebarCollapsed: false,
  aiReview: false,
  codeIntelligence: true,
  editorMinimap: false,
  editorWordWrap: false,
};

/** The theme is mirrored to localStorage so index.html can set it before first paint. */
function mirrorTheme(theme: ThemePreference) {
  try {
    localStorage.setItem('blueprint-lld:theme', JSON.stringify(theme));
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this session.
  }
}

export const useSettings = create<SettingsStore>()(
  persist(
    (rawSet, _get, api) => {
      const setState = hydratedSet(api, rawSet);
      return {
        ...defaultSettings,
        update: (patch) => {
          if (patch.theme) mirrorTheme(patch.theme);
          setState(patch);
        },
        reset: () => {
          mirrorTheme(defaultSettings.theme);
          setState(defaultSettings);
        },
      };
    },
    {
      name: 'settings',
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: ({ update: _update, reset: _reset, ...rest }) => rest,
    },
  ),
);
