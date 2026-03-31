import bellUrl from '../assets/bell.wav'
import bowlUrl from '../assets/bowl.wav'
import chimeUrl from '../assets/chime.wav'

const TONE_PROFILES = {
  bell: [
    { frequency: 440, duration: 0.65, gain: 0.28, type: 'triangle' },
    { frequency: 660, duration: 0.75, gain: 0.2, type: 'triangle', delay: 0.05 },
    { frequency: 880, duration: 0.85, gain: 0.16, type: 'sine', delay: 0.12 }
  ],
  bowl: [
    { frequency: 523.25, duration: 0.95, gain: 0.34, type: 'sine' },
    { frequency: 659.25, duration: 1.2, gain: 0.22, type: 'triangle', delay: 0.08 },
    { frequency: 783.99, duration: 0.75, gain: 0.14, type: 'sine', delay: 0.12 }
  ],
  chime: [
    { frequency: 659.25, duration: 0.48, gain: 0.28, type: 'triangle' },
    { frequency: 987.77, duration: 0.64, gain: 0.18, type: 'sine', delay: 0.08 }
  ]
}

let audioContext
const TONE_FILE_URLS = {
  bell: bellUrl,
  bowl: bowlUrl,
  chime: chimeUrl
}

function getAudioContext() {
  if (typeof window === 'undefined') {
    return null
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext

  if (!AudioContextConstructor) {
    return null
  }

  if (!audioContext) {
    audioContext = new AudioContextConstructor()
  }

  return audioContext
}

export async function primeAlertTonePlayback() {
  const context = getAudioContext()

  if (!context) {
    return false
  }

  if (context.state === 'suspended') {
    try {
      await context.resume()
    } catch {
      return false
    }
  }

  return context.state === 'running'
}

export async function playAlertTone(toneId) {
  const ready = await primeAlertTonePlayback()

  if (!ready) {
    return
  }

  const context = getAudioContext()
  if (!context) {
    return
  }

  const profile = TONE_PROFILES[toneId] || TONE_PROFILES.bowl
  const audioFileUrl = TONE_FILE_URLS[toneId]
  const masterGain = context.createGain()
  masterGain.gain.setValueAtTime(0.92, context.currentTime)
  masterGain.connect(context.destination)
  try {
    if (audioFileUrl) {
      const fileTone = new Audio(audioFileUrl)
      fileTone.volume = 0.92
      await fileTone.play()
      return
    }
  } catch {
    // Fall through to synthesized playback if the preferred tone file fails.
  }

  try {
    profile.forEach(({ delay = 0, duration, frequency, gain, type }) => {
      const oscillator = context.createOscillator()
      const gainNode = context.createGain()
      const startAt = context.currentTime + delay
      const endAt = startAt + duration

      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, startAt)

      gainNode.gain.setValueAtTime(0.0001, startAt)
      gainNode.gain.exponentialRampToValueAtTime(gain, startAt + 0.04)
      gainNode.gain.exponentialRampToValueAtTime(Math.max(gain * 0.38, 0.05), startAt + duration * 0.55)
      gainNode.gain.exponentialRampToValueAtTime(0.0001, endAt)

      oscillator.connect(gainNode)
      gainNode.connect(masterGain)
      oscillator.start(startAt)
      oscillator.stop(endAt)
    })

    return
  } catch {
    // Keep the transition silent rather than surfacing runtime noise to users.
  }
}
