export type DistancePreference = 'sprinter' | 'miler' | 'stayer'

export type EffortStyle = 'front' | 'even' | 'closer'

export interface Horse {
  readonly id: number
  readonly name: string
  readonly silkColor: string
  readonly conditionScore: number
  readonly topSpeed: number
  readonly acceleration: number
  readonly staminaMultiplier: number
  readonly preference: DistancePreference
  readonly effortStyle: EffortStyle
}
