import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export type ContrastPreference = 'system' | 'more' | 'no-preference'
export type MotionPreference = 'system' | 'reduce' | 'no-preference'

interface PersistedSettings {
  contrast: ContrastPreference
  motion: MotionPreference
}

const STORAGE_KEY = 'insiderone.settings.v1'

const DEFAULT_SETTINGS: PersistedSettings = {
  contrast: 'system',
  motion: 'system',
}

function readPersisted(): PersistedSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<PersistedSettings>
    return {
      contrast: parsed.contrast ?? DEFAULT_SETTINGS.contrast,
      motion: parsed.motion ?? DEFAULT_SETTINGS.motion,
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function writePersisted(settings: PersistedSettings): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    return
  }
}

function matchMedia(query: string): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(query).matches
}

function applyContrastAttribute(contrast: ContrastPreference): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (contrast === 'more') root.setAttribute('data-contrast', 'more')
  else if (contrast === 'no-preference') root.setAttribute('data-contrast', 'no-preference')
  else root.removeAttribute('data-contrast')
}

export const useSettingsStore = defineStore('settings', () => {
  const contrast = ref<ContrastPreference>(DEFAULT_SETTINGS.contrast)
  const motion = ref<MotionPreference>(DEFAULT_SETTINGS.motion)

  const systemPrefersMore = ref(matchMedia('(prefers-contrast: more)'))
  const systemPrefersReduce = ref(matchMedia('(prefers-reduced-motion: reduce)'))

  const effectiveContrast = computed<'no-preference' | 'more'>(() => {
    if (contrast.value === 'more') return 'more'
    if (contrast.value === 'no-preference') return 'no-preference'
    return systemPrefersMore.value ? 'more' : 'no-preference'
  })

  const effectiveMotion = computed<'no-preference' | 'reduce'>(() => {
    if (motion.value === 'reduce') return 'reduce'
    if (motion.value === 'no-preference') return 'no-preference'
    return systemPrefersReduce.value ? 'reduce' : 'no-preference'
  })

  watch(
    [contrast, motion],
    () => {
      writePersisted({ contrast: contrast.value, motion: motion.value })
      applyContrastAttribute(contrast.value)
    },
    { flush: 'sync' },
  )

  function setContrast(value: ContrastPreference): void {
    contrast.value = value
  }

  function setMotion(value: MotionPreference): void {
    motion.value = value
  }

  function readUrlMotionOverride(): MotionPreference | null {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    const raw = params.get('motion')
    if (raw === 'reduce' || raw === 'no-preference' || raw === 'system') return raw
    return null
  }

  let mediaListenersAttached = false

  function hydrate(): void {
    const persisted = readPersisted()
    contrast.value = persisted.contrast
    const urlMotion = readUrlMotionOverride()
    motion.value = urlMotion ?? persisted.motion
    applyContrastAttribute(contrast.value)

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const contrastQuery = window.matchMedia('(prefers-contrast: more)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    systemPrefersMore.value = contrastQuery.matches
    systemPrefersReduce.value = motionQuery.matches
    if (mediaListenersAttached) return
    mediaListenersAttached = true
    contrastQuery.addEventListener('change', (event) => {
      systemPrefersMore.value = event.matches
    })
    motionQuery.addEventListener('change', (event) => {
      systemPrefersReduce.value = event.matches
    })
  }

  return {
    contrast,
    motion,
    effectiveContrast,
    effectiveMotion,
    setContrast,
    setMotion,
    hydrate,
  }
})
