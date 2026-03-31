import { describe, expect, it } from 'vitest'
import {
  BREAK_DURATION_MS,
  FOCUS_DURATION_MS
} from './constants'
import {
  createInitialState,
  formatDateKey,
  getRemainingMs,
  getTodayCount,
  pauseSession,
  reconcileState,
  resumeSession,
  startFocusSession
} from './timerEngine'

describe('timerEngine', () => {
  it('starts a focus session with the correct duration', () => {
    const now = 1_000_000
    const state = startFocusSession(createInitialState(), now)

    expect(state.session.status).toBe('running')
    expect(state.session.phase).toBe('focus')
    expect(getRemainingMs(state.session, now)).toBe(FOCUS_DURATION_MS)
  })

  it('pauses and resumes without losing remaining time', () => {
    const startedAt = 10_000
    const runningState = startFocusSession(createInitialState(), startedAt)
    const pausedState = pauseSession(runningState, startedAt + 30_000)
    const resumedState = resumeSession(pausedState, startedAt + 45_000)

    expect(pausedState.session.status).toBe('paused')
    expect(pausedState.session.pausedRemainingMs).toBe(FOCUS_DURATION_MS - 30_000)
    expect(resumedState.session.endsAt).toBe(startedAt + 45_000 + (FOCUS_DURATION_MS - 30_000))
  })

  it('transitions from focus to break and increments the day count', () => {
    const startedAt = Date.UTC(2026, 2, 31, 8, 0, 0)
    const state = startFocusSession(createInitialState(), startedAt)
    const reconciled = reconcileState(state, startedAt + FOCUS_DURATION_MS + 5_000)

    expect(reconciled.session.phase).toBe('break')
    expect(reconciled.session.status).toBe('running')
    expect(reconciled.lastTransition?.completedFocusCycle).toBe(true)
    expect(reconciled.dailyStats[formatDateKey(startedAt + FOCUS_DURATION_MS)].completedFocusCycles).toBe(1)
  })

  it('restores forward through multiple elapsed phases', () => {
    const startedAt = Date.UTC(2026, 2, 31, 8, 0, 0)
    const state = startFocusSession(createInitialState(), startedAt)
    const now = startedAt + FOCUS_DURATION_MS + BREAK_DURATION_MS + 15_000
    const reconciled = reconcileState(state, now)

    expect(reconciled.session.phase).toBe('focus')
    expect(reconciled.session.status).toBe('running')
    expect(reconciled.dailyStats[formatDateKey(startedAt + FOCUS_DURATION_MS)].completedFocusCycles).toBe(1)
    expect(reconciled.session.endsAt).toBe(startedAt + FOCUS_DURATION_MS + BREAK_DURATION_MS + FOCUS_DURATION_MS)
  })

  it('computes today count from the local day bucket', () => {
    const today = Date.UTC(2026, 2, 31, 10, 0, 0)
    const state = startFocusSession(createInitialState(), today - FOCUS_DURATION_MS - 5_000)
    const reconciled = reconcileState(state, today)

    expect(getTodayCount(reconciled.dailyStats, today)).toBe(1)
  })
})
