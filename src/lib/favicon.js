export function createPhaseFavicon(phase, status) {
  const ringColor = phase === 'break' ? '#f2c38f' : '#8ab4ff'
  const accentColor = phase === 'break' ? '#ffd9b3' : '#7dd3c7'
  const opacity = status === 'idle' ? 0.45 : 1

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="18" fill="#0d1324" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="${ringColor}" stroke-width="8" opacity="${opacity}" />
      <circle cx="32" cy="32" r="9" fill="${accentColor}" opacity="${opacity}" />
    </svg>
  `.trim()

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
