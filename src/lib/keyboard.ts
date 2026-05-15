import { onBeforeUnmount, onMounted } from 'vue'

type Modifiers = {
  alt?: boolean
  ctrl?: boolean
  meta?: boolean
  shift?: boolean
}

export interface KeyBinding extends Modifiers {
  key: string
  handler: (event: KeyboardEvent) => void
  description?: string
  preventDefault?: boolean
}

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (EDITABLE_TAGS.has(target.tagName)) return true
  if (target.isContentEditable) return true
  return false
}

function matchesModifiers(event: KeyboardEvent, binding: KeyBinding): boolean {
  if (Boolean(binding.alt) !== event.altKey) return false
  if (Boolean(binding.ctrl) !== event.ctrlKey) return false
  if (Boolean(binding.meta) !== event.metaKey) return false
  if (Boolean(binding.shift) !== event.shiftKey) return false
  return true
}

export function useKeyboardShortcuts(bindings: ReadonlyArray<KeyBinding>): void {
  function onKeydown(event: KeyboardEvent): void {
    if (isEditableTarget(event.target)) return
    for (const binding of bindings) {
      if (event.key === binding.key && matchesModifiers(event, binding)) {
        if (binding.preventDefault !== false) event.preventDefault()
        binding.handler(event)
        return
      }
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
  })
}
