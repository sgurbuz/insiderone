<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'surface' | 'raised'
    padding?: 'sm' | 'md' | 'lg'
    as?: string
  }>(),
  { tone: 'surface', padding: 'md', as: 'section' },
)
</script>

<template>
  <component
    :is="as"
    class="card"
    :data-tone="tone"
    :data-padding="padding"
  >
    <slot />
  </component>
</template>

<style scoped>
.card {
  background: var(--bg-surface);
  border: 1px solid var(--divider);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-1);
}

.card[data-tone='raised'] {
  background: var(--bg-surface-raised);
  box-shadow: var(--shadow-2);
}

.card[data-padding='sm'] {
  padding: var(--space-3);
}

.card[data-padding='md'] {
  padding: var(--space-5);
}

.card[data-padding='lg'] {
  padding: var(--space-6) var(--space-8);
}
</style>
