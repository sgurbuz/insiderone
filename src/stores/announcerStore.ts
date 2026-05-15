import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAnnouncerStore = defineStore('announcer', () => {
  const message = ref<string>('')
  const tick = ref<number>(0)

  function announce(text: string): void {
    message.value = text
    tick.value = tick.value + 1
  }

  function clear(): void {
    message.value = ''
  }

  return { message, tick, announce, clear }
})
