import { AppState, DUCK_COLORS, DuckShape } from '../types';

const STORAGE_KEY = 'secret_santa_duck_chalkboard_v1';

export const DEFAULT_STATE: AppState = {
  phase: 'setup',
  participants: [],
  edges: [],
  roots: [],
  currentGiverId: null,
  soundEnabled: true,
  showWaitingOnBoard: false,
  title: 'Secret Santa Gift Exchange',
};

const VALID_COLOR_IDS = new Set(DUCK_COLORS.map((c) => c.id));

export function loadSavedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const participants = Array.isArray(parsed.participants)
      ? parsed.participants.map((p, idx) => ({
          ...p,
          duckShape: (((p.duckShape ?? idx) % 4) as DuckShape),
          duckColorId: VALID_COLOR_IDS.has(p.duckColorId)
            ? p.duckColorId
            : DUCK_COLORS[idx % DUCK_COLORS.length].id,
        }))
      : [];
    return {
      ...DEFAULT_STATE,
      ...parsed,
      participants,
      edges: Array.isArray(parsed.edges) ? parsed.edges : [],
      roots: Array.isArray(parsed.roots) ? parsed.roots : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
