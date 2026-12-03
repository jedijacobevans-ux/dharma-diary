import { useEffect, useRef, useState } from 'react'
import { loadTimerSettings, saveTimerSettings } from '../storage'
import {
  BellPlayer,
  formatClock,
  intervalBellTimes,
  type Bell,
  type BellSound,
} from '../timer'
import type { TimerSettings } from '../types'

const DURATIONS = [5, 10, 15, 20, 30, 45, 60]
const INTERVALS: { value: number | null; label: string }[] = [
  { value: null, label: 'Off' },
  { value: 1, label: '1 min' },
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '60 min' },
]
const MAX_MINUTES = 180

/** Where the current sit is up to. Settings are fixed while a sit runs. */
type Run =
  | { status: 'idle' }
  | { status: 'running'; durationMs: number; endAt: number }
  | { status: 'paused'; durationMs: number; remainingMs: number }
  | { status: 'done' }

interface TimerProps {
  hidden: boolean
  /** Reports the time left ("12:34"), or null when no sit is under way. */
  onClockChange: (clock: string | null) => void
}

export default function Timer({ hidden, onClockChange }: TimerProps) {
  const [settings, setSettings] = useState<TimerSettings>(loadTimerSettings)
  const [customText, setCustomText] = useState(() =>
    DURATIONS.includes(settings.durationMin) ? '' : String(settings.durationMin),
  )
  const [run, setRun] = useState<Run>({ status: 'idle' })
  const [now, setNow] = useState(() => Date.now())
  const [bellError, setBellError] = useState(false)
  const player = useRef<BellPlayer | null>(null)
  const getPlayer = () => (player.current ??= new BellPlayer())

  function updateSettings(next: TimerSettings) {
    setSettings(next)
    saveTimerSettings(next)
  }

  // Time left, worked out from the end time so it never drifts.
  const remainingMs =
    run.status === 'running'
      ? Math.max(0, run.endAt - now)
      : run.status === 'paused'
        ? run.remainingMs
        : settings.durationMin * 60_000
  const clock = formatClock(remainingMs / 1000)
  const underWay = run.status === 'running' || run.status === 'paused'

  // While running, refresh the clock a few times a second; finish at zero.
  useEffect(() => {
    if (run.status !== 'running') return
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= run.endAt) setRun({ status: 'done' })
    }, 250)
    return () => window.clearInterval(id)
  }, [run])

  // Tell the tab label the time left.
  const reported = underWay ? clock : null
  useEffect(() => onClockChange(reported), [reported, onClockChange])

  // Keep the screen awake during a running sit, where the browser allows it.
  useEffect(() => {
    if (run.status !== 'running' || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let active = true
    const request = () => {
      if (document.visibilityState !== 'visible') return
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (active) lock = l
          else void l.release()
        })
        .catch(() => {
          // Not allowed right now (e.g. battery saver); the timer still works.
        })
    }
    request()
    // The browser drops the lock when the tab is hidden; take it again on return.
    document.addEventListener('visibilitychange', request)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', request)
      void lock?.release()
    }
  }, [run.status])

  // Silence any bells if the page goes away.
  useEffect(() => () => player.current?.cancel(), [])

  /** Starts (or resumes) counting down `remaining` of a `duration` sit. */
  function start(durationMs: number, remaining: number) {
    const t = Date.now()
    const elapsedSec = (durationMs - remaining) / 1000
    const bells: Bell[] = intervalBellTimes(
      durationMs / 1000,
      settings.intervalMin,
    )
      .filter((sec) => sec > elapsedSec)
      .map((sec) => ({
        at: t + (sec - elapsedSec) * 1000,
        sound: 'interval',
      }))
    bells.push({ at: t + remaining, sound: 'end' })

    setBellError(false)
    getPlayer()
      .schedule(bells)
      .catch(() => setBellError(true))
    setNow(t)
    setRun({ status: 'running', durationMs, endAt: t + remaining })
  }

  function begin() {
    start(settings.durationMin * 60_000, settings.durationMin * 60_000)
  }

  function pause() {
    if (run.status !== 'running') return
    getPlayer().cancel()
    setRun({
      status: 'paused',
      durationMs: run.durationMs,
      remainingMs: Math.max(0, run.endAt - Date.now()),
    })
  }

  function resume() {
    if (run.status !== 'paused') return
    start(run.durationMs, run.remainingMs)
  }

  /**
   * Back to the settings: ends a sit early (quietly), or leaves the
   * "Sit complete" screen, silencing the bell if it is still ringing.
   */
  function reset() {
    getPlayer().cancel()
    setRun({ status: 'idle' })
  }

  function testBell(sound: BellSound) {
    const p = getPlayer()
    p.cancel()
    setBellError(false)
    p.schedule([{ at: Date.now(), sound }]).catch(() => setBellError(true))
  }

  function chooseDuration(min: number) {
    setCustomText('')
    updateSettings({ ...settings, durationMin: min })
  }

  function typeCustom(text: string) {
    setCustomText(text)
    const min = Number(text)
    if (Number.isInteger(min) && min >= 1 && min <= MAX_MINUTES) {
      updateSettings({ ...settings, durationMin: min })
    }
  }

  const customInvalid =
    customText.trim() !== '' &&
    !(
      Number.isInteger(Number(customText)) &&
      Number(customText) >= 1 &&
      Number(customText) <= MAX_MINUTES
    )

  return (
    <section
      hidden={hidden}
      aria-label="Meditation timer"
      className="rounded-3xl border border-line bg-surface px-8 py-12 shadow-soft"
    >
      {run.status === 'done' ? (
        <div className="flex flex-col items-center gap-8 text-center">
          <p className="font-serif text-4xl text-ink" role="status">
            Sit complete
          </p>
          <button type="button" onClick={reset} className={primaryButton}>
            Done
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-10">
          <p
            className={`font-serif text-7xl tabular-nums tracking-tight ${
              run.status === 'paused' ? 'text-ink-muted' : 'text-ink'
            }`}
            aria-live="off"
          >
            {clock}
          </p>

          {underWay ? (
            <div className="flex items-center gap-3">
              {run.status === 'running' ? (
                <button type="button" onClick={pause} className={primaryButton}>
                  Pause
                </button>
              ) : (
                <button type="button" onClick={resume} className={primaryButton}>
                  Resume
                </button>
              )}
              <button type="button" onClick={reset} className={quietButton}>
                End
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3">
                <span className="text-sm text-ink-faint">Duration (minutes)</span>
                <div
                  role="group"
                  aria-label="Duration in minutes"
                  className="flex flex-wrap items-center justify-center gap-1 text-sm"
                >
                  {DURATIONS.map((min) => (
                    <button
                      key={min}
                      type="button"
                      aria-pressed={
                        customText === '' && settings.durationMin === min
                      }
                      onClick={() => chooseDuration(min)}
                      className={choice(
                        customText === '' && settings.durationMin === min,
                      )}
                    >
                      {min}
                    </button>
                  ))}
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Other"
                    aria-label={`Other duration in minutes, 1 to ${MAX_MINUTES}`}
                    aria-invalid={customInvalid}
                    value={customText}
                    onChange={(e) => typeCustom(e.target.value)}
                    className={`ml-2 w-20 rounded-full border bg-canvas px-3 py-1 text-center text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-accent ${
                      customInvalid ? 'border-accent' : 'border-line'
                    }`}
                  />
                </div>
                {customInvalid && (
                  <span className="text-xs text-accent">
                    Enter whole minutes from 1 to {MAX_MINUTES}.
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center gap-3">
                <span className="text-sm text-ink-faint">Interval bell</span>
                <div
                  role="group"
                  aria-label="Interval bell"
                  className="flex flex-wrap items-center justify-center gap-1 text-sm"
                >
                  {INTERVALS.map((option) => (
                    <button
                      key={option.label}
                      type="button"
                      aria-pressed={settings.intervalMin === option.value}
                      onClick={() =>
                        updateSettings({ ...settings, intervalMin: option.value })
                      }
                      className={choice(settings.intervalMin === option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={begin}
                  disabled={customInvalid}
                  className={`${primaryButton} disabled:opacity-40`}
                >
                  Begin
                </button>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <span className="mr-1 text-ink-faint">Test</span>
                <button
                  type="button"
                  onClick={() => testBell('end')}
                  className={choice(false)}
                >
                  End bell
                </button>
                <button
                  type="button"
                  onClick={() => testBell('interval')}
                  className={choice(false)}
                >
                  Interval bell
                </button>
              </div>
            </>
          )}

          {bellError && (
            <p role="alert" className="text-sm text-accent-strong">
              A bell sound couldn’t be loaded, so the timer will be silent.
              Check your connection and try again.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

const choice = (selected: boolean) =>
  `rounded-full px-3 py-1 tabular-nums transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-accent ${
    selected ? 'bg-raised text-ink' : 'text-ink-muted hover:text-ink'
  }`

const primaryButton =
  'rounded-full bg-accent px-7 py-2.5 text-sm font-medium text-canvas shadow-soft transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

const quietButton =
  'rounded-full border border-line px-5 py-2 text-sm text-ink-muted transition-colors duration-200 hover:border-accent/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent'
