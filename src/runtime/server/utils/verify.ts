import type { H3Event } from 'h3'
import type { TurnstileValidationResponse } from '../../types'

// @ts-expect-error nitro aliases aren't registered
import { useRuntimeConfig } from '#internal/nitro'

const endpoint = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

export const verifyTurnstileToken = async (
  token: string,
  event?: H3Event,
  signal?: AbortSignal,
  options?: { remoteip?: string },
): Promise<TurnstileValidationResponse> => {
  const secretKey = useRuntimeConfig(event).turnstile.secretKey
  const body = new URLSearchParams({ secret: secretKey, response: token })
  if (options?.remoteip) {
    body.set('remoteip', options.remoteip)
  }
  return await $fetch(endpoint, {
    method: 'POST',
    body: body.toString(),
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
    },
    signal,
  })
}
