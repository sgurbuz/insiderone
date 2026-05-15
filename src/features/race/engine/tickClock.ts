export interface TickClockOptions {
  onTick: (dtSeconds: number) => void
  now?: () => number
  raf?: (callback: FrameRequestCallback) => number
  cancel?: (handle: number) => void
  maxDt?: number
}

export interface TickClockController {
  start(): void
  pause(): void
  resume(): void
  stop(): void
  readonly running: boolean
}

export function createTickClock(options: TickClockOptions): TickClockController {
  const now = options.now ?? (() => performance.now())
  const raf = options.raf ?? ((cb) => requestAnimationFrame(cb))
  const cancel = options.cancel ?? ((h) => cancelAnimationFrame(h))
  const maxDt = options.maxDt ?? 1 / 20

  let handle: number | null = null
  let lastTimestamp = 0
  let active = false

  function loop(): void {
    if (!active) return
    const current = now()
    const dt = Math.min((current - lastTimestamp) / 1000, maxDt)
    lastTimestamp = current
    options.onTick(dt)
    if (active) {
      handle = raf(loop)
    }
  }

  function start(): void {
    if (active) return
    active = true
    lastTimestamp = now()
    handle = raf(loop)
  }

  function pause(): void {
    if (!active) return
    active = false
    if (handle !== null) cancel(handle)
    handle = null
  }

  function resume(): void {
    if (active) return
    active = true
    lastTimestamp = now()
    handle = raf(loop)
  }

  function stop(): void {
    active = false
    if (handle !== null) cancel(handle)
    handle = null
  }

  return {
    start,
    pause,
    resume,
    stop,
    get running() {
      return active
    },
  }
}
