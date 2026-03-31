import { useEffect, useState } from 'react'
import ControlBar from './components/ControlBar'
import ProgressRing from './components/ProgressRing'
import SettingsDrawer from './components/SettingsDrawer'
import { PHASE_LABELS } from './lib/constants'
import { formatClock, formatCompactClock, formatMinutes, getPhaseDuration } from './lib/format'
import { useSereneTimer } from './hooks/useSereneTimer'

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-[1.2rem] border border-white/10 bg-white/5 p-3 shadow-ring backdrop-blur sm:p-4">
      <p className="text-[0.65rem] uppercase tracking-[0.3em] text-mist">{label}</p>
      <p className="mt-2 text-[clamp(1rem,2.2vw,1.7rem)] font-semibold leading-tight text-white">{value}</p>
      <p className="mt-1 text-[0.7rem] leading-4 text-mist sm:text-xs sm:leading-5">{hint}</p>
    </div>
  )
}

export default function App() {
  const [isDesktopSidebar, setIsDesktopSidebar] = useState(() => {
    if (typeof window === 'undefined') {
      return true
    }

    return window.innerWidth >= 1280
  })

  const {
    session,
    settings,
    remainingMs,
    progress,
    todayCount,
    notificationState,
    alertTones,
    installPromptAvailable,
    settingsOpen,
    setSettingsOpen,
    actions
  } = useSereneTimer()

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const mediaQuery = window.matchMedia('(min-width: 1280px)')
    const syncBreakpoint = (event) => {
      setIsDesktopSidebar(event.matches)
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncBreakpoint)

      return () => {
        mediaQuery.removeEventListener('change', syncBreakpoint)
      }
    }

    mediaQuery.addListener(syncBreakpoint)

    return () => {
      mediaQuery.removeListener(syncBreakpoint)
    }
  }, [])

  const isFocus = session.phase === 'focus'
  const phaseDurationMs = getPhaseDuration(session.phase)
  const phaseLabel = PHASE_LABELS[session.phase]
  const phaseHint = isFocus
    ? 'Stay with one demanding task until the ring closes.'
    : 'Back off stimulation and let recovery stay intentional.'
  const notificationValue = notificationState.supported ? notificationState.permission : 'unsupported'

  return (
    <div className="h-[100dvh] overflow-hidden bg-canvas bg-veil text-white">
      <div className="mx-auto grid h-full w-full max-w-[1600px] gap-3 overflow-hidden p-3 lg:p-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <main className="grid min-h-0 overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(138,180,255,0.12),_transparent_34%),linear-gradient(180deg,_rgba(255,255,255,0.04),_rgba(255,255,255,0.01))] p-4 shadow-halo sm:p-5 lg:grid-rows-[auto_minmax(0,1fr)] xl:p-6">
          <header className="grid gap-3">
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.65rem] uppercase tracking-[0.34em] text-mist">Ultradian Rhythm Manager</p>
                  <h1 className="mt-2 text-[clamp(1.45rem,4vw,3.4rem)] font-extrabold leading-[1.02] text-white">
                    One precise timer. No drift.
                  </h1>
                </div>

                <button
                  className="shrink-0 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-mist transition hover:border-white/20 hover:bg-white/10 xl:hidden"
                  aria-label="Open settings panel"
                  onClick={() => setSettingsOpen(true)}
                >
                  Settings
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-[0.65rem] uppercase tracking-[0.18em] text-mist sm:text-xs">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  90m focus / 25m recovery
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  {installPromptAvailable ? 'Ready to install' : 'Offline-ready'}
                </span>
              </div>

              <p className="mt-3 max-w-2xl text-xs leading-5 text-mist sm:text-sm sm:leading-6">
                Deep-work timing with offline resilience, clean transitions, and low-friction controls.
              </p>
            </div>
          </header>

          <section className="mt-3 grid min-h-0 gap-3 grid-rows-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1.12fr)_minmax(15rem,0.88fr)] lg:grid-rows-1">
            <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-3 rounded-[1.8rem] border border-white/10 bg-white/5 p-4 shadow-ring">
              <div className="flex min-h-0 flex-col items-center justify-center">
                <ProgressRing
                  progress={progress}
                  remainingLabel={formatClock(remainingMs)}
                  phaseLabel={phaseLabel}
                />
              </div>
              <div className="grid gap-3">
                <p className="text-center text-xs leading-5 text-mist sm:text-sm">{phaseHint}</p>
                <ControlBar
                  sessionStatus={session.status}
                  onStart={actions.handleStart}
                  onPause={actions.handlePause}
                  onResume={actions.handleResume}
                  onReset={actions.handleReset}
                />
              </div>
            </div>

            <div className="grid min-h-0 gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-2">
              <StatCard
                label="Today"
                value={`${todayCount} cycles`}
                hint="Completed focus sessions."
              />
              <StatCard
                label="Phase"
                value={phaseLabel}
                hint={isFocus ? 'Focus block in progress.' : 'Recovery block in progress.'}
              />
              <StatCard
                label="Length"
                value={`${formatMinutes(phaseDurationMs)} min`}
                hint="Fixed by design."
              />
              <StatCard
                label="Notifications"
                value={notificationValue}
                hint="Requested only when enabled."
              />
              <StatCard
                label="Alert"
                value={settings.audioEnabled ? 'Audio on' : 'Muted'}
                hint={`Tone: ${alertTones.find((tone) => tone.id === settings.alertTone)?.name}`}
              />
              <StatCard
                label="Presence"
                value={formatCompactClock(remainingMs)}
                hint="Title and icon update live."
              />
            </div>
          </section>
        </main>

        {isDesktopSidebar && (
          <div className="xl:min-h-0">
            <SettingsDrawer
              open
              onClose={() => setSettingsOpen(false)}
              settings={settings}
              notificationState={notificationState}
              alertTones={alertTones}
              installPromptAvailable={installPromptAvailable}
              onSetAudioEnabled={actions.setAudioEnabled}
              onSetNotificationsEnabled={actions.setNotificationsEnabled}
              onSetTone={actions.setTone}
              onInstall={actions.installApp}
            />
          </div>
        )}
      </div>

      <div
        className={`fixed inset-0 z-40 bg-canvas/70 p-3 backdrop-blur-sm transition xl:hidden ${
          settingsOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {!isDesktopSidebar && (
          <>
            <button
              className="absolute inset-0"
              aria-label="Dismiss settings backdrop"
              onClick={() => setSettingsOpen(false)}
            />

            <div className="relative h-full">
              <SettingsDrawer
                open={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                settings={settings}
                notificationState={notificationState}
                alertTones={alertTones}
                installPromptAvailable={installPromptAvailable}
                onSetAudioEnabled={actions.setAudioEnabled}
                onSetNotificationsEnabled={actions.setNotificationsEnabled}
                onSetTone={actions.setTone}
                onInstall={actions.installApp}
                isMobileOverlay
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
