// Sounds and vibration (STYLE §7). Sounds are generated with the Web Audio API from the recipes in
// sounds.config.ts: no audio files. Every call fails silently where the phone doesn't support it.
import {
  NOTE_ATTACK_S,
  SOUND_MAX_DELAY_MS,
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
 * Phones play web sounds only after a tap, and only from inside the tap's own events. For a finger
 * that is the lift (pointerup / touchend / click), not the touch down, so every one of these
 * events tries to wake the audio.
 */
const WAKE_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const

/** Starts (or restarts) the audio if it isn't running. Only works inside a tap's event. */
function wakeAudio(): void {
  const audio = audioContext()
  if (!audio || audio.state === 'running') return
  void audio.resume().catch(() => undefined)
  try {
    // Older iPhones start the audio only once something actually plays inside the tap: a
    // one-sample silent sound does it.
    const blip = audio.createBufferSource()
    blip.buffer = audio.createBuffer(1, 1, audio.sampleRate)
    blip.connect(audio.destination)
    blip.start()
  } catch {
    // Nothing to wake: the sounds stay off.
  }
}

/**
 * Wakes the audio on the first tap, so later sounds can play on their own (the 3-2-1, the timer),
 * and again after the phone put it to sleep (an iPhone does after a call or an app switch).
 * The listeners stay for the whole visit; once the audio runs they return at once.
 */
export function keepAudioAwake(): void {
  for (const type of WAKE_EVENTS) {
    window.addEventListener(type, wakeAudio, { capture: true, passive: true })
  }
}

/**
 * Plays a sound. `pitch` multiplies every frequency (1 = as written, 2 = an octave higher): the
 * Guessed chime rises with the streak. If the audio is asleep it is woken first; the sound plays
 * only if that is quick, so it never comes late.
 */
export function playSound(name: SoundName, pitch = 1): void {
  if (!soundOn) return
  const audio = audioContext()
  if (!audio) return
  if (audio.state === 'running') {
    playNotes(audio, name, pitch)
    return
  }
  const asked = performance.now()
  audio
    .resume()
    .then(() => {
      if (performance.now() - asked <= SOUND_MAX_DELAY_MS) playNotes(audio, name, pitch)
    })
    .catch(() => undefined)
}

function playNotes(audio: AudioContext, name: SoundName, pitch: number): void {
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
