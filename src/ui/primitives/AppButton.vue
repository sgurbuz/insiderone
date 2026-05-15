<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'finish'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    pressed?: boolean
    fullWidth?: boolean
  }>(),
  {
    variant: 'secondary',
    size: 'md',
    type: 'button',
    disabled: false,
    pressed: false,
    fullWidth: false,
  },
)

defineEmits<{ click: [event: MouseEvent] }>()
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :aria-pressed="pressed || undefined"
    :data-variant="variant"
    :data-size="size"
    :data-full-width="fullWidth || undefined"
    class="btn"
    @click="(event) => $emit('click', event)"
  >
    <slot name="leading" />
    <span class="label"><slot /></span>
    <slot name="trailing" />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-block-size: 44px;
  padding-inline: var(--space-4);
  padding-block: var(--space-2);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: var(--type-scale-sm);
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--ink-primary);
  background: var(--bg-surface);
  border: 1px solid var(--divider-strong);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-1);
  cursor: pointer;
  transition:
    transform var(--dur-fast) var(--ease-out),
    background var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.btn:hover:not(:disabled) {
  border-color: var(--ink-secondary);
  transform: translateY(-1px);
  box-shadow: var(--shadow-2);
}

.btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: var(--shadow-1);
}

.btn:disabled {
  opacity: 45%;
  cursor: not-allowed;
  box-shadow: none;
}

.btn[data-size='sm'] {
  min-block-size: 36px;
  padding-inline: var(--space-3);
  font-size: var(--type-scale-xs);
}

.btn[data-size='lg'] {
  min-block-size: 52px;
  padding-inline: var(--space-6);
  font-size: var(--type-scale-base);
}

.btn[data-full-width] {
  inline-size: 100%;
}

.btn[data-variant='primary'] {
  color: var(--ink-inverted);
  background: var(--ink-primary);
  border-color: var(--ink-primary);
}

.btn[data-variant='primary']:hover:not(:disabled) {
  background: color-mix(in oklab, var(--ink-primary) 88%, var(--bg-canvas));
  border-color: var(--ink-primary);
}

.btn[data-variant='finish'] {
  color: #fff;
  background: var(--accent-finish);
  border-color: var(--accent-finish);
}

.btn[data-variant='finish']:hover:not(:disabled) {
  background: var(--accent-finish-strong);
  border-color: var(--accent-finish-strong);
}

.btn[data-variant='ghost'] {
  background: transparent;
  border-color: transparent;
  box-shadow: none;
}

.btn[data-variant='ghost']:hover:not(:disabled) {
  background: color-mix(in oklab, var(--ink-primary) 6%, transparent);
  border-color: var(--divider);
}

.btn[aria-pressed='true']:not([data-variant='finish'], [data-variant='primary']) {
  background: color-mix(in oklab, var(--accent-finish) 10%, var(--bg-surface));
  border-color: var(--accent-finish);
  color: var(--accent-finish-strong);
}

.btn[data-variant='finish'][aria-pressed='true'] {
  background: var(--accent-finish-strong);
  border-color: var(--accent-finish-strong);
  color: #fff;
  box-shadow:
    var(--shadow-1),
    inset 0 0 0 2px rgb(255 255 255 / 20%);
}

.btn[data-variant='finish'][aria-pressed='true']:hover:not(:disabled) {
  background: color-mix(in oklab, var(--accent-finish-strong) 88%, #fff);
  border-color: color-mix(in oklab, var(--accent-finish-strong) 88%, #fff);
  color: #fff;
}

.label {
  display: inline-flex;
}
</style>
