<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterView } from 'vue-router'
import { useSettingsStore } from '@/stores/settingsStore'
import { useHorsesStore } from '@/stores/horsesStore'

const settings = useSettingsStore()
const horses = useHorsesStore()

onMounted(() => {
  settings.hydrate()
  horses.ensureHydrated()
})
</script>

<template>
  <RouterView />
</template>
