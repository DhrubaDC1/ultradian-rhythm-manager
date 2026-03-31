/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0d1324',
        panel: '#111a2f',
        mist: '#9fb0d0',
        glow: '#7dd3c7',
        focus: '#8ab4ff',
        break: '#f2c38f',
        accent: '#a7f3d0',
        stroke: 'rgba(255,255,255,0.08)'
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace']
      },
      boxShadow: {
        halo: '0 24px 90px rgba(13, 19, 36, 0.45)',
        ring: '0 0 0 1px rgba(255, 255, 255, 0.08)'
      },
      backgroundImage: {
        veil:
          'radial-gradient(circle at top, rgba(122, 163, 255, 0.12), transparent 36%), radial-gradient(circle at bottom right, rgba(125, 211, 199, 0.12), transparent 32%)'
      }
    }
  },
  plugins: []
}
