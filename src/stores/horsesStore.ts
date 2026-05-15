import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Horse } from '@/features/horses/types'
import { generateHorses } from '@/features/horses/horseFactory'
import { defaultSeed, readSeedFromHash } from '@/lib/seed'

export const useHorsesStore = defineStore('horses', () => {
  const seed = ref<number>(defaultSeed())
  const roster = ref<ReadonlyArray<Horse>>([])

  const byId = computed(() => {
    const map = new Map<number, Horse>()
    for (const horse of roster.value) map.set(horse.id, horse)
    return map
  })

  function regenerate(nextSeed: number): ReadonlyArray<Horse> {
    seed.value = nextSeed
    roster.value = Object.freeze(generateHorses(nextSeed))
    return roster.value
  }

  function getById(id: number): Horse | undefined {
    return byId.value.get(id)
  }

  function ensureHydrated(): void {
    if (roster.value.length > 0) return
    const fromUrl = typeof window === 'undefined' ? null : readSeedFromHash(window.location.hash)
    regenerate(fromUrl ?? seed.value)
  }

  return { seed, roster, byId, regenerate, getById, ensureHydrated }
})
