export const STORAGE_VERSION = 1
export const FOCUS_DURATION_MS = 90 * 60 * 1000
export const BREAK_DURATION_MS = 25 * 60 * 1000
export const TIMER_TICK_MS = 1000

export const PHASE_LABELS = {
  focus: 'Deep Focus',
  break: 'Recovery Break'
}

export const STORAGE_KEYS = {
  version: 'sereneFocus.storageVersion',
  session: 'sereneFocus.session',
  settings: 'sereneFocus.settings',
  dailyStats: 'sereneFocus.dailyStats'
}

export const ALERT_TONES = [
  { id: 'bell', name: 'Soft Bell' },
  { id: 'bowl', name: 'Crystal Bowl' },
  { id: 'chime', name: 'Warm Chime' }
]
