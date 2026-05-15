import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRaceStore } from './raceStore'
import { useSettingsStore } from './settingsStore'

type CountdownValue = 3 | 2 | 1 | 'GO' | null

const COUNTDOWN_STEP_MS = 360
const COUNTDOWN_GO_MS = 320
const PHOTO_FINISH_MS = 760
const LEADER_PULSE_COOLDOWN_MS = 1500

export const useCinematicStore = defineStore('cinematic', () => {
  const race = useRaceStore()
  const settings = useSettingsStore()

  const countdownValue = ref<CountdownValue>(null)
  const showCountdown = ref(false)
  const showPhotoFinish = ref(false)
  const showPodium = ref(false)
  const showRoundSummary = ref(false)
  const roundSummaryIndex = ref<number | null>(null)
  const showTrajectoryChart = ref(false)
  const trajectoryRoundIndex = ref<number | null>(null)
  const leaderPulseToken = ref(0)
  const leaderChangedAtMs = ref(0)
  const cameraPanToken = ref(0)

  let countdownTimer: number | null = null
  let photoFinishTimer: number | null = null
  let lastLeaderId: number | null = null
  let lastFinishedCount = 0
  let lastRoundIndex = -1

  function clearCountdown(): void {
    if (countdownTimer !== null) {
      window.clearTimeout(countdownTimer)
      countdownTimer = null
    }
    showCountdown.value = false
    countdownValue.value = null
  }

  function runCountdown(): Promise<void> {
    if (settings.effectiveMotion === 'reduce') {
      return Promise.resolve()
    }
    return new Promise((resolve) => {
      clearCountdown()
      showCountdown.value = true
      const sequence: CountdownValue[] = [3, 2, 1, 'GO']
      let index = 0

      const tick = (): void => {
        const current = sequence[index]
        countdownValue.value = current ?? null
        index += 1
        if (index >= sequence.length) {
          countdownTimer = window.setTimeout(() => {
            showCountdown.value = false
            countdownValue.value = null
            countdownTimer = null
            resolve()
          }, COUNTDOWN_GO_MS)
          return
        }
        countdownTimer = window.setTimeout(tick, COUNTDOWN_STEP_MS)
      }
      tick()
    })
  }

  function triggerCameraPan(): void {
    cameraPanToken.value = cameraPanToken.value + 1
  }

  watch(
    () => race.activeRound?.index ?? -1,
    (index) => {
      if (index < 0) return
      if (index === lastRoundIndex) return
      lastRoundIndex = index
      lastLeaderId = null
      lastFinishedCount = 0
      showPhotoFinish.value = false
      triggerCameraPan()
    },
  )

  watch(
    () => race.leaderId,
    (id) => {
      if (id === null) {
        lastLeaderId = null
        return
      }
      if (lastLeaderId !== null && id !== lastLeaderId) {
        const now = performance.now()
        if (now - leaderChangedAtMs.value >= LEADER_PULSE_COOLDOWN_MS) {
          leaderPulseToken.value = leaderPulseToken.value + 1
          leaderChangedAtMs.value = now
        }
      }
      lastLeaderId = id
    },
  )

  watch(
    () => race.activeRound?.runners.filter((runner) => runner.finished).length ?? 0,
    (finishedCount) => {
      if (finishedCount > lastFinishedCount && finishedCount === 1) {
        if (settings.effectiveMotion !== 'reduce') {
          showPhotoFinish.value = true
          if (photoFinishTimer !== null) window.clearTimeout(photoFinishTimer)
          photoFinishTimer = window.setTimeout(() => {
            showPhotoFinish.value = false
            photoFinishTimer = null
          }, PHOTO_FINISH_MS)
        }
      }
      lastFinishedCount = finishedCount
    },
  )

  watch(
    () => race.isCompleted,
    (completed) => {
      showPodium.value = completed
    },
  )

  function openRoundSummary(index: number): void {
    roundSummaryIndex.value = index
    showRoundSummary.value = true
  }

  function closeRoundSummary(): void {
    showRoundSummary.value = false
  }

  function openTrajectoryChart(roundIndex: number): void {
    trajectoryRoundIndex.value = roundIndex
    showTrajectoryChart.value = true
  }

  function closeTrajectoryChart(): void {
    showTrajectoryChart.value = false
  }

  const anyModalOpen = computed(
    () => showRoundSummary.value || showPodium.value || showTrajectoryChart.value,
  )

  function reset(): void {
    clearCountdown()
    if (photoFinishTimer !== null) {
      window.clearTimeout(photoFinishTimer)
      photoFinishTimer = null
    }
    showPhotoFinish.value = false
    showPodium.value = false
    showRoundSummary.value = false
    roundSummaryIndex.value = null
    showTrajectoryChart.value = false
    trajectoryRoundIndex.value = null
    lastLeaderId = null
    lastFinishedCount = 0
    lastRoundIndex = -1
  }

  return {
    countdownValue,
    showCountdown,
    showPhotoFinish,
    showPodium,
    showRoundSummary,
    roundSummaryIndex,
    showTrajectoryChart,
    trajectoryRoundIndex,
    anyModalOpen,
    leaderPulseToken,
    cameraPanToken,
    runCountdown,
    triggerCameraPan,
    openRoundSummary,
    closeRoundSummary,
    openTrajectoryChart,
    closeTrajectoryChart,
    reset,
  }
})
