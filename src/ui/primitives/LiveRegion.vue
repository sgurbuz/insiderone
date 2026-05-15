<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAnnouncerStore } from '@/stores/announcerStore'

withDefaults(defineProps<{ politeness?: 'polite' | 'assertive' }>(), { politeness: 'polite' })

const announcer = useAnnouncerStore()
const visibleMessage = ref<string>('')

watch(
  () => announcer.tick,
  () => {
    visibleMessage.value = ''
    requestAnimationFrame(() => {
      visibleMessage.value = announcer.message
    })
  },
)
</script>

<template>
  <div
    role="status"
    :aria-live="politeness"
    aria-atomic="true"
    class="live-region"
  >
    {{ visibleMessage }}
  </div>
</template>

<style scoped>
.live-region {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}
</style>
