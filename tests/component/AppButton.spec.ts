import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AppButton from '@/ui/primitives/AppButton.vue'

describe('AppButton', () => {
  it('renders the default slot content', () => {
    const wrapper = mount(AppButton, { slots: { default: 'Generate' } })
    expect(wrapper.text()).toContain('Generate')
  })

  it('applies variant and size as data attributes', () => {
    const wrapper = mount(AppButton, {
      props: { variant: 'finish', size: 'lg' },
      slots: { default: 'Start' },
    })
    expect(wrapper.attributes('data-variant')).toBe('finish')
    expect(wrapper.attributes('data-size')).toBe('lg')
  })

  it('emits click when triggered', async () => {
    const wrapper = mount(AppButton, { slots: { default: 'Click' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('respects the disabled prop', () => {
    const wrapper = mount(AppButton, {
      props: { disabled: true },
      slots: { default: 'Disabled' },
    })
    expect(wrapper.attributes('disabled')).toBeDefined()
  })

  it('sets aria-pressed when pressed', () => {
    const wrapper = mount(AppButton, {
      props: { pressed: true },
      slots: { default: 'Active' },
    })
    expect(wrapper.attributes('aria-pressed')).toBe('true')
  })
})
