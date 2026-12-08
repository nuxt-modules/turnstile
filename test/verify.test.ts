import { afterEach, describe, expect, it, vi } from 'vitest'

import { verifyTurnstileToken } from '../src/runtime/server/utils/verify'

vi.mock('#internal/nitro', () => ({
  useRuntimeConfig: () => ({ turnstile: { secretKey: 'secret' } }),
}))

describe('verifyTurnstileToken', () => {
  const $fetch = vi.fn().mockResolvedValue({ success: true })
  vi.stubGlobal('$fetch', $fetch)

  afterEach(() => $fetch.mockClear())

  const sentBody = () => Object.fromEntries(new URLSearchParams($fetch.mock.calls[0]![1].body))

  it('sends the secret and token', async () => {
    await verifyTurnstileToken('a token&=')
    expect(sentBody()).toEqual({ secret: 'secret', response: 'a token&=' })
  })

  it('sends remoteip when provided', async () => {
    await verifyTurnstileToken('token', undefined, undefined, { remoteip: '2001:db8::1' })
    expect(sentBody()).toEqual({ secret: 'secret', response: 'token', remoteip: '2001:db8::1' })
  })
})
