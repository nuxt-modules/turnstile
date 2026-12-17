import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadNuxt, runWithNuxtContext } from '@nuxt/kit'
import turnstile from '../src/module'

const warn = vi.fn()

vi.mock('@nuxt/kit', async importOriginal => ({
  ...await importOriginal<typeof import('@nuxt/kit')>(),
  useLogger: () => ({ warn }),
}))

async function setupModule(_prepare: boolean) {
  const rootDir = await mkdtemp(join(tmpdir(), 'turnstile-'))
  const nuxt = await loadNuxt({ ready: false, overrides: { rootDir, _prepare } })
  // `.nuxtrc` installs the built module, which would make the call below a no-op
  nuxt.options.modules = []
  try {
    await nuxt.ready()
    await runWithNuxtContext(nuxt, () => turnstile({}, nuxt))
  }
  finally {
    await nuxt.close()
    await rm(rootDir, { recursive: true, force: true })
  }
}

describe('site key warning', () => {
  beforeEach(() => warn.mockClear())

  it('is logged when no site key is set', async () => {
    await setupModule(false)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('No site key was provided'))
  })

  it('is skipped during `nuxt prepare`', async () => {
    await setupModule(true)
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('No site key was provided'))
  })
})
