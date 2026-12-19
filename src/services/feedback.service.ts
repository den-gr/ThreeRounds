// Sounds and vibration (STYLE §7). Sounds are generated with the Web Audio API from the recipes in
// sounds.config.ts: no audio files. Every call fails silently where the phone doesn't support it.
import {
  NOTE_ATTACK_S,
  SOUNDS,
  VIBRATIONS,
  type SoundName,
  type VibrationName,
} from '@/config/sounds.config'

/** Gain can't ramp down to exactly 0, so notes fade to this "silent" level instead. */
const SILENT_GAIN = 0.0001
/** Each note's oscillator stops a moment after its fade, so the fade isn't cut. */
const STOP_MARGIN_S = 0.02

let context: AudioContext | null = null
let soundOn = true

/** Sound on/off from the settings. Vibration is silent, so it stays on either way. */
export function setSoundEnabled(on: boolean): void {
  soundOn = on
}

function audioContext(): AudioContext | null {
  if (context) return context
  try {
    context = new AudioContext()
  } catch {
    context = null
  }
  return context
}

/**
 * iPhones only play web sounds started by a tap: the first tap anywhere creates (or wakes) the
 * audio, so later sounds can play on their own (the 3-2-1, the timer).
 */
export function unlockAudioOnFirstTap(): void {
  const unlock = () => {
    const audio = audioContext()
    if (audio?.state === 'suspended') void audio.resume().catch(() => undefined)
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

/**
 * Plays a sound. `pitch` multiplies every frequency (1 = as written, 2 = an octave higher): the
 * Guessed chime rises with the streak.
 */
export function playSound(name: SoundName, pitch = 1): void {
  if (!soundOn) return
  const audio = audioContext()
  if (!audio || audio.state !== 'running') return
  const recipe = SOUNDS[name]
  const now = audio.currentTime
  try {
    for (const note of recipe.notes) {
      const start = now + note.start
      const end = start + note.length
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = recipe.wave
      oscillator.frequency.setValueAtTime(note.frequency * pitch, start)
      if ('toFrequency' in note) {
        oscillator.frequency.exponentialRampToValueAtTime(note.toFrequency * pitch, end)
      }
      gain.gain.setValueAtTime(SILENT_GAIN, start)
      gain.gain.exponentialRampToValueAtTime(recipe.volume, start + NOTE_ATTACK_S)
      gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, end)
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.start(start)
      oscillator.stop(end + STOP_MARGIN_S)
    }
  } catch {
    // A sound that can't play is never worth an error in the middle of a game.
  }
}

export function vibrate(name: VibrationName): void {
  try {
    navigator.vibrate?.(VIBRATIONS[name])
  } catch {
    // Not supported (iPhone) or blocked: sound carries the feedback.
  }
}
