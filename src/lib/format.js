import { BREAK_DURATION_MS, FOCUS_DURATION_MS } from './constants'

export function formatClock(ms) {
  const safeMs = Math.max(0, ms)
  const totalSeconds = Math.floor(safeMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
}

export function formatCompactClock(ms) {
  const safeMs = Math.max(0, ms)
  const totalMinutes = Math.ceil(safeMs / 60000)

  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    return `${hours}h ${minutes.toString().padStart(2, '0')}m`
  }

  return `${String(totalMinutes).padStart(2, '0')}m`
}

export function formatMinutes(ms) {
  return Math.round(ms / 60000)
}

export function getPhaseDuration(phase) {
  return phase === 'break' ? BREAK_DURATION_MS : FOCUS_DURATION_MS
}

export function getSessionTitle(session, remainingMs) {
  if (session.status === 'idle') {
    return 'Serene Focus'
  }

  return `${formatClock(remainingMs)} • ${session.phase === 'focus' ? 'Focus' : 'Break'}`
}
