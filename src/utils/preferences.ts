// User preferences (currency, theme, notifications) persisted in localStorage.
// The real API will later provide these per account; this module keeps the
// prototype self-contained while keeping the same "settings service" shape.

export interface UserPreferences {
  currency: string
  darkMode: boolean
  notificationsEnabled: boolean
}

const STORAGE_KEY = 'fina-campus-preferences'

const DEFAULT_PREFERENCES: UserPreferences = {
  currency: 'USD',
  darkMode: false,
  notificationsEnabled: true,
}

let preferences: UserPreferences = load()

function load(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_PREFERENCES, ...(JSON.parse(raw) as Partial<UserPreferences>) }
  } catch {
    /* Corrupted storage falls back to defaults */
  }
  return { ...DEFAULT_PREFERENCES }
}

/** Current preferences (read-only snapshot). */
export function getPreferences(): UserPreferences {
  return { ...preferences }
}

/** Merge and persist a partial set of preferences. */
export function updatePreferences(partial: Partial<UserPreferences>): UserPreferences {
  preferences = { ...preferences, ...partial }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    /* Storage unavailable (private mode, quota) — keep in-memory state */
  }
  return { ...preferences }
}