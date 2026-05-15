export type RaceStatus = 'idle' | 'ready' | 'running' | 'paused' | 'completed'

export interface ProgramRound {
  readonly index: number
  readonly distance: number
  readonly horseIds: ReadonlyArray<number>
}

export interface FinisherEntry {
  readonly horseId: number
  readonly finishTime: number
  readonly position: number
}

export interface RoundResult {
  readonly roundIndex: number
  readonly distance: number
  readonly finishers: ReadonlyArray<FinisherEntry>
}

export interface ActiveRunnerState {
  horseId: number
  laneIndex: number
  position: number
  velocity: number
  staminaUsed: number
  finished: boolean
  finishTime: number | null
}

export interface ActiveRoundState {
  index: number
  distance: number
  elapsed: number
  runners: ActiveRunnerState[]
}
