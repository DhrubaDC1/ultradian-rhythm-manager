import {
  ALERT_TONES,
  BREAK_DURATION_MS,
  FOCUS_DURATION_MS,
  PHASE_LABELS,
  STORAGE_KEYS,
  STORAGE_VERSION
} from './constants'

export function getDefaultSettings() {
  return {
    audioEnabled: true,
    notificationsEnabled: false,
    alertTone: ALERT_TONES[1].id
  }
}

export function createInitialSession() {
  return {
    phase: 'focus',
    status: 'idle',
    startedAt: null,
    endsAt: null,
    pausedRemainingMs: null
  }
}

export function createInitialState() {
  return {
    storageVersion: STORAGE_VERSION,
    session: createInitialSession(),
    settings: getDefaultSettings(),
    dailyStats: {},
    lastTransition: null
  }
}

export function getPhaseDurationMs(phase) {
  return phase === 'break' ? BREAK_DURATION_MS : FOCUS_DURATION_MS
}

export function formatDateKey(timestamp) {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function sanitizePhase(phase) {
  return phase === 'break' ? 'break' : 'focus'
}

function sanitizeStatus(status) {
  return ['idle', 'running', 'paused'].includes(status) ? status : 'idle'
}

function sanitizeSession(session) {
  if (!isRecord(session)) {
    return createInitialSession()
  }

  const phase = sanitizePhase(session.phase)
  const status = sanitizeStatus(session.status)
  const startedAt = Number.isFinite(session.startedAt) ? session.startedAt : null
  const endsAt = Number.isFinite(session.endsAt) ? session.endsAt : null
  const pausedRemainingMs = Number.isFinite(session.pausedRemainingMs)
    ? Math.max(0, session.pausedRemainingMs)
    : null

  if (status === 'running' && (!startedAt || !endsAt || endsAt <= startedAt)) {
    return createInitialSession()
  }

  if (status === 'paused' && pausedRemainingMs === null) {
    return createInitialSession()
  }

  return {
    phase,
    status,
    startedAt: status === 'idle' ? null : startedAt,
    endsAt: status === 'running' ? endsAt : null,
    pausedRemainingMs: status === 'paused' ? pausedRemainingMs : null
  }
}

function sanitizeSettings(settings) {
  const defaults = getDefaultSettings()

  if (!isRecord(settings)) {
    return defaults
  }

  const toneIds = new Set(ALERT_TONES.map((tone) => tone.id))

  return {
    audioEnabled: typeof settings.audioEnabled === 'boolean' ? settings.audioEnabled : defaults.audioEnabled,
    notificationsEnabled:
      typeof settings.notificationsEnabled === 'boolean'
        ? settings.notificationsEnabled
        : defaults.notificationsEnabled,
    alertTone: toneIds.has(settings.alertTone) ? settings.alertTone : defaults.alertTone
  }
}

function sanitizeDailyStats(dailyStats) {
  if (!isRecord(dailyStats)) {
    return {}
  }

  return Object.entries(dailyStats).reduce((accumulator, [key, value]) => {
    const completedFocusCycles = Number.isFinite(value?.completedFocusCycles)
      ? Math.max(0, Math.floor(value.completedFocusCycles))
      : 0

    accumulator[key] = { completedFocusCycles }
    return accumulator
  }, {})
}

export function loadState(storage = window.localStorage) {
  try {
    const session = JSON.parse(storage.getItem(STORAGE_KEYS.session) ?? 'null')
    const settings = JSON.parse(storage.getItem(STORAGE_KEYS.settings) ?? 'null')
    const dailyStats = JSON.parse(storage.getItem(STORAGE_KEYS.dailyStats) ?? 'null')

    return {
      storageVersion: STORAGE_VERSION,
      session: sanitizeSession(session),
      settings: sanitizeSettings(settings),
      dailyStats: sanitizeDailyStats(dailyStats),
      lastTransition: null
    }
  } catch {
    return createInitialState()
  }
}

export function persistState(state, storage = window.localStorage) {
  storage.setItem(STORAGE_KEYS.version, String(STORAGE_VERSION))
  storage.setItem(STORAGE_KEYS.session, JSON.stringify(state.session))
  storage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings))
  storage.setItem(STORAGE_KEYS.dailyStats, JSON.stringify(state.dailyStats))
}

function incrementFocusCompletion(dailyStats, timestamp) {
  const key = formatDateKey(timestamp)
  const previousValue = dailyStats[key]?.completedFocusCycles ?? 0

  return {
    ...dailyStats,
    [key]: {
      completedFocusCycles: previousValue + 1
    }
  }
}

function createTransition(fromPhase, toPhase, at, completedFocusCycle) {
  return {
    id: `${at}-${fromPhase}-${toPhase}`,
    at,
    fromPhase,
    toPhase,
    completedFocusCycle,
    label: PHASE_LABELS[toPhase]
  }
}

export function reconcileState(state, now = Date.now(), options = {}) {
  const { emitTransitions = true } = options
  const safeState = {
    ...state,
    session: sanitizeSession(state.session),
    settings: sanitizeSettings(state.settings),
    dailyStats: sanitizeDailyStats(state.dailyStats),
    lastTransition: null
  }

  if (safeState.session.status !== 'running' || !safeState.session.endsAt) {
    return safeState
  }

  let nextSession = { ...safeState.session }
  let nextDailyStats = { ...safeState.dailyStats }
  let lastTransition = null
  let safetyCounter = 0

  while (nextSession.endsAt <= now && safetyCounter < 1000) {
    const transitionAt = nextSession.endsAt

    if (nextSession.phase === 'focus') {
      nextDailyStats = incrementFocusCompletion(nextDailyStats, transitionAt)
      lastTransition = emitTransitions
        ? createTransition('focus', 'break', transitionAt, true)
        : null
      nextSession = {
        phase: 'break',
        status: 'running',
        startedAt: transitionAt,
        endsAt: transitionAt + getPhaseDurationMs('break'),
        pausedRemainingMs: null
      }
    } else {
      lastTransition = emitTransitions
        ? createTransition('break', 'focus', transitionAt, false)
        : null
      nextSession = {
        phase: 'focus',
        status: 'running',
        startedAt: transitionAt,
        endsAt: transitionAt + getPhaseDurationMs('focus'),
        pausedRemainingMs: null
      }
    }

    safetyCounter += 1
  }

  return {
    ...safeState,
    session: nextSession,
    dailyStats: nextDailyStats,
    lastTransition
  }
}

export function getRemainingMs(session, now = Date.now()) {
  if (session.status === 'running' && session.endsAt) {
    return Math.max(0, session.endsAt - now)
  }

  if (session.status === 'paused' && Number.isFinite(session.pausedRemainingMs)) {
    return Math.max(0, session.pausedRemainingMs)
  }

  return getPhaseDurationMs(session.phase)
}

export function getProgress(session, now = Date.now()) {
  if (session.status === 'idle') {
    return 0
  }

  const duration = getPhaseDurationMs(session.phase)
  const remaining = getRemainingMs(session, now)
  return Math.min(1, Math.max(0, 1 - remaining / duration))
}

export function startFocusSession(state, now = Date.now()) {
  return {
    ...state,
    session: {
      phase: 'focus',
      status: 'running',
      startedAt: now,
      endsAt: now + getPhaseDurationMs('focus'),
      pausedRemainingMs: null
    },
    lastTransition: null
  }
}

export function pauseSession(state, now = Date.now()) {
  if (state.session.status !== 'running') {
    return state
  }

  return {
    ...state,
    session: {
      ...state.session,
      status: 'paused',
      pausedRemainingMs: Math.max(0, state.session.endsAt - now),
      endsAt: null
    },
    lastTransition: null
  }
}

export function resumeSession(state, now = Date.now()) {
  if (state.session.status !== 'paused') {
    return state
  }

  return {
    ...state,
    session: {
      ...state.session,
      status: 'running',
      startedAt: now,
      endsAt: now + state.session.pausedRemainingMs,
      pausedRemainingMs: null
    },
    lastTransition: null
  }
}

export function resetSession(state) {
  return {
    ...state,
    session: createInitialSession(),
    lastTransition: null
  }
}

export function updateSettings(state, changes) {
  return {
    ...state,
    settings: sanitizeSettings({
      ...state.settings,
      ...changes
    }),
    lastTransition: null
  }
}

export function getTodayCount(dailyStats, now = Date.now()) {
  const key = formatDateKey(now)
  return dailyStats[key]?.completedFocusCycles ?? 0
}
