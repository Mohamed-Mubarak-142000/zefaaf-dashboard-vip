import { z } from 'zod'

const envSchema = z.object({
  VITE_API_URL: z.url().default('https://api.dev.zefaafapi.com'),
  /** When true, requests are answered by the in-browser MSW mock API. */
  VITE_ENABLE_MOCKS: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
})

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`)
}

export const env = parsed.data
