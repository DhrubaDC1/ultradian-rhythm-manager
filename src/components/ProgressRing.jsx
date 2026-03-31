export default function ProgressRing({ progress, remainingLabel, phaseLabel }) {
  const radius = 118
  const circumference = 2 * Math.PI * radius
  const clampedProgress = Math.min(1, Math.max(0, progress))
  const dashOffset = circumference * (1 - clampedProgress)
  const outerSize = 'min(40vh, 22rem, 76vw)'
  const innerSize = 'min(29vh, 16rem, 56vw)'

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: outerSize, height: outerSize }}
    >
      <svg
        className="absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 280 280"
      >
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="transparent"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="16"
        />
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="transparent"
          stroke="url(#timerGradient)"
          strokeLinecap="round"
          strokeWidth="16"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
        <defs>
          <linearGradient
            id="timerGradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#8ab4ff"
            />
            <stop
              offset="100%"
              stopColor="#7dd3c7"
            />
          </linearGradient>
        </defs>
      </svg>

      <div
        className="relative flex flex-col items-center justify-center rounded-full border border-white/10 bg-white/5 px-4 text-center shadow-ring backdrop-blur"
        style={{ width: innerSize, height: innerSize }}
      >
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-mist sm:text-sm">{phaseLabel}</p>
        <p className="mt-3 max-w-[78%] overflow-hidden whitespace-nowrap font-mono text-[clamp(1.2rem,3.8vw,2.45rem)] font-medium leading-none tracking-[-0.04em] text-white xl:text-[2.2rem]">
          {remainingLabel}
        </p>
      </div>
    </div>
  )
}
