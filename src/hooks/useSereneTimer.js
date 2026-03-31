import { useEffect, useEffectEvent, useState } from 'react'
import { ALERT_TONES, TIMER_TICK_MS } from '../lib/constants'
import { createPhaseFavicon } from '../lib/favicon'
import { getSessionTitle } from '../lib/format'
import {
  getProgress,
  getRemainingMs,
  getTodayCount,
  loadState,
  pauseSession,
  persistState,
  reconcileState,
  resetSession,
  resumeSession,
  startFocusSession,
  updateSettings
} from '../lib/timerEngine'
import { playAlertTone, primeAlertTonePlayback } from '../lib/tones'

function getNotificationSupport() {
  if (typeof window === 'undefined') {
    return { supported: false, permission: 'denied' }
  }

  const supported = 'Notification' in window
  return {
    supported,
    permission: supported ? Notification.permission : 'denied'
  }
}

export function useSereneTimer() {
  const [appState, setAppState] = useState(() => reconcileState(loadState(), Date.now(), { emitTransitions: false }))
  const [clockNow, setClockNow] = useState(() => Date.now())
  const [notificationState, setNotificationState] = useState(getNotificationSupport)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const syncWithNow = useEffectEvent(() => {
    const now = Date.now()
    setClockNow(now)
    setAppState((currentState) => reconcileState(currentState, now))
  })

  useEffect(() => {
    persistState(appState)
  }, [appState])

  useEffect(() => {
    if (appState.session.status !== 'running') {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      syncWithNow()
    }, TIMER_TICK_MS)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [appState.session.status])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncWithNow()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', syncWithNow)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', syncWithNow)
    }
  }, [])

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  useEffect(() => {
    const now = Date.now()
    const remainingMs = getRemainingMs(appState.session, now)
    document.title = getSessionTitle(appState.session, remainingMs)

    const faviconHref = createPhaseFavicon(appState.session.phase, appState.session.status)
    let favicon = document.querySelector("link[rel='icon']")

    if (!favicon) {
      favicon = document.createElement('link')
      favicon.rel = 'icon'
      document.head.appendChild(favicon)
    }

    favicon.href = faviconHref
  }, [appState.session])

  useEffect(() => {
    if (!appState.lastTransition) {
      return
    }

    if (appState.settings.audioEnabled) {
      playAlertTone(appState.settings.alertTone)
    }

    if (appState.settings.notificationsEnabled && notificationState.permission === 'granted') {
      const notification = new Notification(`Serene Focus: ${appState.lastTransition.label}`, {
        body:
          appState.lastTransition.toPhase === 'break'
            ? 'Focus block complete. Step away for a recovery break.'
            : 'Break complete. Ease back into the next deep focus block.'
      })

      notification.onclick = () => window.focus()
    }
  }, [appState.lastTransition, appState.settings, notificationState.permission])

  const handleStart = () => {
    const now = Date.now()
    setClockNow(now)
    primeAlertTonePlayback()
    setAppState((currentState) => startFocusSession(currentState, now))
  }

  const handlePause = () => {
    const now = Date.now()
    setClockNow(now)
    setAppState((currentState) => pauseSession(currentState, now))
  }

  const handleResume = () => {
    const now = Date.now()
    setClockNow(now)
    primeAlertTonePlayback()
    setAppState((currentState) => resumeSession(currentState, now))
  }

  const handleReset = () => {
    const now = Date.now()
    setClockNow(now)
    setAppState((currentState) => resetSession(currentState))
  }

  const setTone = (alertTone) => {
    setAppState((currentState) => updateSettings(currentState, { alertTone }))
  }

  const setAudioEnabled = (audioEnabled) => {
    if (audioEnabled) {
      primeAlertTonePlayback()
    }

    setAppState((currentState) => updateSettings(currentState, { audioEnabled }))
  }

  const setNotificationsEnabled = async (enabled) => {
    if (!enabled) {
      setAppState((currentState) => updateSettings(currentState, { notificationsEnabled: false }))
      return
    }

    if (!notificationState.supported) {
      return
    }

    const permission = await Notification.requestPermission()
    setNotificationState({ supported: true, permission })

    setAppState((currentState) =>
      updateSettings(currentState, { notificationsEnabled: permission === 'granted' })
    )
  }

  const installApp = async () => {
    if (!deferredPrompt) {
      return
    }

    deferredPrompt.prompt()
    await deferredPrompt.userChoice
    setDeferredPrompt(null)
  }

  return {
    session: appState.session,
    settings: appState.settings,
    remainingMs: getRemainingMs(appState.session, clockNow),
    progress: getProgress(appState.session, clockNow),
    todayCount: getTodayCount(appState.dailyStats, clockNow),
    dailyStats: appState.dailyStats,
    notificationState,
    alertTones: ALERT_TONES,
    installPromptAvailable: Boolean(deferredPrompt),
    settingsOpen,
    setSettingsOpen,
    actions: {
      handleStart,
      handlePause,
      handleResume,
      handleReset,
      setTone,
      setAudioEnabled,
      setNotificationsEnabled,
      installApp
    }
  }
}
