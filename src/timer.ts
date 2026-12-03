// Helpers for the meditation timer: bell timings, clock formatting, and the
// bell player.

export type BellSound = 'end' | 'interval'

/** The bell recordings, served from public/sounds (works under any base path). */
const SOUND_URLS: Record<BellSound, string> = {
  end: `${import.meta.env.BASE_URL}sounds/bell.m4a`,
  interval: `${import.meta.env.BASE_URL}sounds/interval-bell.mp3`,
}

/**
 * When the interval bells ring, in seconds from the start of the sit. None at
 * the very end, where the end bell rings instead.
 */
export function intervalBellTimes(
  durationSec: number,
  intervalMin: number | null,
): number[] {
  if (intervalMin === null) return []
  const times: number[] = []
  for (let t = intervalMin * 60; t < durationSec; t += intervalMin * 60) {
    times.push(t)
  }
  return times
}

/** 754 seconds → "12:34"; 3600 → "60:00". */
export function formatClock(totalSec: number): string {
  const sec = Math.max(0, Math.ceil(totalSec))
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export interface Bell {
  /** Clock time (Date.now() milliseconds) when it should ring. */
  at: number
  sound: BellSound
}

/**
 * Plays the bells through the browser's audio engine (Web Audio). Bells are
 * scheduled ahead of time, so they ring on time even when the browser slows
 * down timers in a background tab.
 */
export class BellPlayer {
  private context: AudioContext | null = null
  private buffers: Partial<Record<BellSound, Promise<AudioBuffer>>> = {}
  private sources: AudioBufferSourceNode[] = []
  // Bumped by cancel(), so a schedule still waiting for a sound is dropped.
  private generation = 0

  /**
   * Must be called straight from a click: browsers only allow a page to
   * start sound after the person has interacted with it.
   */
  unlock(): AudioContext {
    if (!this.context) this.context = new AudioContext()
    void this.context.resume()
    return this.context
  }

  /** Loads and decodes a sound once; tries again later if loading failed. */
  private load(sound: BellSound): Promise<AudioBuffer> {
    const existing = this.buffers[sound]
    if (existing) return existing
    const context = this.unlock()
    const loading = fetch(SOUND_URLS[sound])
      .then((response) => {
        if (!response.ok) throw new Error(`Bell sound: ${response.status}`)
        return response.arrayBuffer()
      })
      .then((data) => context.decodeAudioData(data))
    loading.catch(() => {
      delete this.buffers[sound]
    })
    this.buffers[sound] = loading
    return loading
  }

  /** Schedules bells. Rejects if a sound can't be loaded. */
  async schedule(bells: Bell[]): Promise<void> {
    const context = this.unlock()
    const generation = this.generation
    const sounds = [...new Set(bells.map((b) => b.sound))]
    const loaded = await Promise.all(sounds.map((s) => this.load(s)))
    if (generation !== this.generation) return
    const buffer = (sound: BellSound) => loaded[sounds.indexOf(sound)]

    for (const bell of bells) {
      const source = context.createBufferSource()
      source.buffer = buffer(bell.sound)
      source.connect(context.destination)
      const delaySec = Math.max(0, (bell.at - Date.now()) / 1000)
      source.start(context.currentTime + delaySec)
      source.onended = () => {
        this.sources = this.sources.filter((s) => s !== source)
      }
      this.sources.push(source)
    }
  }

  /** Silences any bell that is ringing or waiting to ring. */
  cancel(): void {
    this.generation++
    for (const source of this.sources) {
      try {
        source.stop()
      } catch {
        // Already stopped.
      }
    }
    this.sources = []
  }
}
