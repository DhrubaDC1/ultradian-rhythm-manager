export default function ControlBar({
  sessionStatus,
  onStart,
  onPause,
  onResume,
  onReset
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {sessionStatus === 'idle' && (
        <button
          className="min-w-[10rem] rounded-full bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-canvas transition hover:-translate-y-0.5 sm:px-6 sm:text-sm sm:normal-case sm:tracking-normal"
          onClick={onStart}
        >
          Start Focus Block
        </button>
      )}

      {sessionStatus === 'running' && (
        <button
          className="min-w-[8rem] rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:border-white/25 hover:bg-white/10 sm:px-6 sm:text-sm sm:normal-case sm:tracking-normal"
          onClick={onPause}
        >
          Pause Session
        </button>
      )}

      {sessionStatus === 'paused' && (
        <button
          className="min-w-[9rem] rounded-full bg-glow px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-canvas transition hover:-translate-y-0.5 sm:px-6 sm:text-sm sm:normal-case sm:tracking-normal"
          onClick={onResume}
        >
          Resume Session
        </button>
      )}

      {sessionStatus !== 'idle' && (
        <button
          className="min-w-[7rem] rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-mist transition hover:border-white/30 hover:text-white sm:px-6 sm:text-sm sm:normal-case sm:tracking-normal"
          onClick={onReset}
        >
          Reset
        </button>
      )}
    </div>
  )
}
