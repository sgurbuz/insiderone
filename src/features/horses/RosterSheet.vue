<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { useHorsesStore } from '@/stores/horsesStore'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

const horses = useHorsesStore()

const dialogRef = ref<HTMLDialogElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)

const groupedHorses = computed(() => horses.roster.slice())

watch(
  () => props.open,
  async (open) => {
    if (open) {
      await nextTick()
      closeButtonRef.value?.focus()
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  },
)

function close(): void {
  emit('close')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.open) {
    close()
  }
}

onBeforeUnmount(() => {
  document.body.style.overflow = ''
})

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', onKeydown)
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
}
</script>

<template>
  <Transition name="sheet">
    <div
      v-if="open"
      ref="dialogRef"
      class="sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-sheet-title"
    >
      <div
        class="scrim"
        aria-hidden="true"
        @click="close"
      />
      <article class="panel">
        <header class="head">
          <div>
            <p class="eyebrow">
              The Field
            </p>
            <h2 id="roster-sheet-title">
              Horse Roster · 1–{{ groupedHorses.length }}
            </h2>
          </div>
          <button
            ref="closeButtonRef"
            type="button"
            class="close"
            aria-label="Close roster"
            @click="close"
          >
            <X
              :size="18"
              aria-hidden="true"
            />
          </button>
        </header>
        <ul class="grid">
          <li
            v-for="horse in groupedHorses"
            :key="horse.id"
            class="card"
          >
            <span
              class="silk"
              :style="{ background: horse.silkColor }"
              aria-hidden="true"
            />
            <div class="info">
              <p class="name">
                <span class="number numeric">#{{ horse.id }}</span>
                {{ horse.name }}
              </p>
              <p class="meta">
                <span class="numeric">Cond {{ horse.conditionScore }}</span>
                <span
                  class="dot"
                  aria-hidden="true"
                >·</span>
                <span class="preference">{{ horse.preference }}</span>
              </p>
            </div>
          </li>
        </ul>
      </article>
    </div>
  </Transition>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: start center;
  padding: var(--space-6) var(--space-4);
}

.scrim {
  position: absolute;
  inset: 0;
  background: rgb(0 0 0 / 60%);
  backdrop-filter: blur(8px);
}

.panel {
  position: relative;
  inline-size: min(960px, 100%);
  max-block-size: calc(100dvh - var(--space-12));
  display: flex;
  flex-direction: column;
  background: var(--stage-elev);
  border: 1px solid color-mix(in oklab, var(--brand) 40%, transparent);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-3), var(--glow-brand);
  overflow: hidden;
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-6);
  border-block-end: 1px solid var(--divider);
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--brand) 10%, transparent),
    transparent
  );
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--brand);
}

.head h2 {
  margin-block-start: 2px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  color: var(--ink-broadcast);
  letter-spacing: -0.02em;
}

.close {
  display: grid;
  place-items: center;
  inline-size: 40px;
  block-size: 40px;
  background: rgb(0 0 0 / 30%);
  border: 1px solid var(--divider);
  border-radius: var(--radius-sm);
  color: var(--ink-broadcast);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-out);
}

.close:hover {
  background: color-mix(in oklab, var(--signal) 18%, rgb(0 0 0 / 30%));
  border-color: color-mix(in oklab, var(--signal) 60%, transparent);
}

.grid {
  list-style: none;
  margin: 0;
  padding: var(--space-4) var(--space-6);
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-2);
  overflow: auto;
}

.card {
  display: grid;
  grid-template-columns: 32px 1fr;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  background: rgb(0 0 0 / 18%);
  border: 1px solid var(--divider);
  border-radius: var(--radius-sm);
}

.silk {
  inline-size: 24px;
  block-size: 24px;
  border-radius: 50%;
  border: 2px solid var(--ink-broadcast);
  box-shadow: 0 2px 4px rgb(0 0 0 / 50%);
}

.info {
  min-inline-size: 0;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-sm);
  color: var(--ink-broadcast);
  display: flex;
  align-items: baseline;
  gap: var(--space-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.number {
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--brand);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.04em;
}

.meta {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-1);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--ink-broadcast-soft);
  text-transform: uppercase;
}

.preference {
  color: color-mix(in oklab, var(--brand) 70%, var(--ink-broadcast-soft));
}

.dot {
  opacity: 40%;
}

.sheet-enter-active {
  animation: sheet-in var(--dur-cinematic) var(--ease-cinematic);
}

.sheet-leave-active {
  animation: sheet-out var(--dur-base) var(--ease-in);
}

@keyframes sheet-in {
  0% {
    opacity: 0%;
    transform: translateY(-16px);
  }

  100% {
    opacity: 100%;
    transform: translateY(0);
  }
}

@keyframes sheet-out {
  0% {
    opacity: 100%;
    transform: translateY(0);
  }

  100% {
    opacity: 0%;
    transform: translateY(-12px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sheet-enter-active,
  .sheet-leave-active {
    animation: none;
  }
}
</style>
