import { createSeedAssignments, createSeedSubmissions } from '../data/seed';
import type { PersistedState, ThemeMode } from '../types';

export const STORAGE_KEY = 'joineazy_dashboard_state_v1';
export const THEME_STORAGE_KEY = 'joineazy_theme';
const CURRENT_SCHEMA_VERSION = 1;

export function createInitialPersistedState(activeUserId: string | null = null): PersistedState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    activeUserId,
    assignments: createSeedAssignments(),
    submissions: createSeedSubmissions(),
  };
}

export interface StorageLoadResult {
  state: PersistedState;
  error: string | null;
}

export function loadPersistedState(): StorageLoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createInitialPersistedState();
      savePersistedState(fresh);
      return { state: fresh, error: null };
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('version' in parsed) ||
      (parsed as PersistedState).version !== CURRENT_SCHEMA_VERSION ||
      !Array.isArray((parsed as PersistedState).assignments) ||
      !Array.isArray((parsed as PersistedState).submissions)
    ) {
      throw new Error('Stored dashboard data is corrupted or uses an incompatible schema.');
    }

    return { state: parsed as PersistedState, error: null };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to read saved data from localStorage.';
    return {
      state: createInitialPersistedState(),
      error: message,
    };
  }
}

export function savePersistedState(state: PersistedState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadThemePreference(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'light';
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
