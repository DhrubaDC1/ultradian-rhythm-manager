export default function SettingsDrawer({
  open,
  onClose,
  settings,
  notificationState,
  alertTones,
  installPromptAvailable,
  onSetAudioEnabled,
  onSetNotificationsEnabled,
  onSetTone,
  onInstall,
  isMobileOverlay = false
}) {
  const notificationStatus = notificationState.supported
    ? notificationState.permission
    : 'unsupported'

  return (
    <aside className="grid h-full min-h-0 w-full grid-rows-[auto_minmax(0,1fr)] rounded-[1.75rem] border border-white/10 bg-panel/90 p-4 shadow-halo backdrop-blur xl:max-w-[22rem] xl:p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.32em] text-mist">Settings</p>
          <h2 className="mt-1 text-lg font-semibold text-white sm:text-xl">Quiet controls</h2>
        </div>

        {isMobileOverlay && (
          <button
            className="rounded-full border border-white/10 px-3 py-2 text-[0.65rem] uppercase tracking-[0.22em] text-mist xl:hidden"
            aria-label="Close settings panel"
            onClick={onClose}
          >
            Close
          </button>
        )}
      </div>

      <div
        className={`${
          open ? 'mt-4 grid gap-3' : 'hidden xl:mt-4 xl:grid xl:gap-3'
        } min-h-0 content-start grid-cols-2 xl:grid-cols-1`}
      >
        <label className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-white">Audio alerts</p>
            <p className="mt-1 text-xs text-mist">Play a tone at each phase change.</p>
          </div>
          <input
            type="checkbox"
            className="h-5 w-5 accent-glow"
            checked={settings.audioEnabled}
            onChange={(event) => onSetAudioEnabled(event.target.checked)}
          />
        </label>

        <label className="flex items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-white">Browser notifications</p>
            <p className="mt-1 text-xs text-mist">
              Current status: <span className="capitalize text-white">{notificationStatus}</span>
            </p>
          </div>
          <input
            type="checkbox"
            className="h-5 w-5 accent-glow"
            checked={settings.notificationsEnabled}
            disabled={!notificationState.supported}
            onChange={(event) => onSetNotificationsEnabled(event.target.checked)}
          />
        </label>

        <label
          className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 col-span-2 xl:col-span-1"
          htmlFor="alert-tone"
        >
          <p className="text-sm font-semibold text-white">Alert tone</p>
          <select
            id="alert-tone"
            className="mt-2 w-full rounded-xl border border-white/10 bg-canvas px-4 py-2.5 text-sm text-white outline-none transition focus:border-focus"
            value={settings.alertTone}
            onChange={(event) => onSetTone(event.target.value)}
          >
            {alertTones.map((tone) => (
              <option
                key={tone.id}
                value={tone.id}
              >
                {tone.name}
              </option>
            ))}
          </select>
        </label>

        <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 col-span-2 xl:col-span-1">
          <p className="text-sm font-semibold text-white">Installable app</p>
          <p className="mt-1 text-xs text-mist">
            Add Serene Focus to your desktop or home screen.
          </p>
          <button
            className="mt-3 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white transition enabled:hover:border-white/30 enabled:hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!installPromptAvailable}
            onClick={onInstall}
          >
            Install App
          </button>
        </div>
      </div>
    </aside>
  )
}
