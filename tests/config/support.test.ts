import { afterEach, describe, expect, it, vi } from 'vitest'
import { isKofiSupportVisible, kofiUrl } from '@/config/support'

describe('kofiUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('falls back to the default Ko-fi page when unset', () => {
    vi.stubEnv('VITE_KOFI_URL', '')
    expect(kofiUrl()).toBe('https://ko-fi.com/khalilmeziane')
  })

  it('accepts a full URL or a username', () => {
    vi.stubEnv('VITE_KOFI_URL', 'https://ko-fi.com/ram')
    expect(kofiUrl()).toBe('https://ko-fi.com/ram')
    vi.stubEnv('VITE_KOFI_URL', 'ram')
    expect(kofiUrl()).toBe('https://ko-fi.com/ram')
  })
})

describe('isKofiSupportVisible', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is false unless VITE_KOFI_SUPPORT is true', () => {
    vi.stubEnv('VITE_KOFI_SUPPORT', '')
    expect(isKofiSupportVisible()).toBe(false)
    vi.stubEnv('VITE_KOFI_SUPPORT', 'false')
    expect(isKofiSupportVisible()).toBe(false)
    vi.stubEnv('VITE_KOFI_SUPPORT', 'true')
    expect(isKofiSupportVisible()).toBe(true)
  })
})
