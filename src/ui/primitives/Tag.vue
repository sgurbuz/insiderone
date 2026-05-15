<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'finish' | 'track' | 'caution' | 'info'
    size?: 'sm' | 'md'
  }>(),
  { tone: 'neutral', size: 'sm' },
)
</script>

<template>
  <span
    class="tag"
    :data-tone="tone"
    :data-size="size"
  >
    <slot />
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding-inline: var(--space-2);
  padding-block: 2px;
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: var(--type-scale-xs);
  letter-spacing: 0.04em;
  line-height: 1.25;
  text-transform: uppercase;
  border: 1px solid var(--divider-strong);
  background: var(--bg-surface);
  color: var(--ink-secondary);
}

.tag[data-size='md'] {
  font-size: var(--type-scale-sm);
  padding-inline: var(--space-3);
  padding-block: 4px;
}

.tag[data-tone='finish'] {
  background: color-mix(in oklab, var(--accent-finish) 12%, var(--bg-surface));
  border-color: color-mix(in oklab, var(--accent-finish) 35%, transparent);
  color: var(--accent-finish-strong);
}

.tag[data-tone='track'] {
  background: color-mix(in oklab, var(--accent-track) 12%, var(--bg-surface));
  border-color: color-mix(in oklab, var(--accent-track) 35%, transparent);
  color: var(--accent-track-strong);
}

.tag[data-tone='caution'] {
  background: color-mix(in oklab, var(--accent-caution) 14%, var(--bg-surface));
  border-color: color-mix(in oklab, var(--accent-caution) 40%, transparent);
  color: color-mix(in oklab, var(--accent-caution) 70%, var(--ink-primary));
}

.tag[data-tone='info'] {
  background: color-mix(in oklab, var(--accent-info) 12%, var(--bg-surface));
  border-color: color-mix(in oklab, var(--accent-info) 35%, transparent);
  color: var(--accent-info);
}
</style>
