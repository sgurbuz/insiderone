import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import RosterSheet from '@/features/horses/RosterSheet.vue'
import { useHorsesStore } from '@/stores/horsesStore'

describe('RosterSheet', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    const horses = useHorsesStore()
    horses.regenerate(42)
  })

  it('does not render content when closed', () => {
    const wrapper = mount(RosterSheet, { props: { open: false } })
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  })

  it('renders twenty horse cards when opened', async () => {
    const wrapper = mount(RosterSheet, { props: { open: true } })
    await wrapper.vm.$nextTick()
    const cards = wrapper.findAll('.card')
    expect(cards).toHaveLength(20)
  })

  it('emits close when the dismiss button is activated', async () => {
    const wrapper = mount(RosterSheet, { props: { open: true } })
    await wrapper.vm.$nextTick()
    await wrapper.find('.close').trigger('click')
    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('exposes each silk colour as a unique style', async () => {
    const wrapper = mount(RosterSheet, { props: { open: true } })
    await wrapper.vm.$nextTick()
    const silks = wrapper.findAll('.silk')
    const colors = silks.map((node) => node.attributes('style') ?? '')
    const unique = new Set(colors.map((s) => s.match(/background:\s*([^;]+)/)?.[1] ?? ''))
    expect(unique.size).toBe(20)
  })
})
