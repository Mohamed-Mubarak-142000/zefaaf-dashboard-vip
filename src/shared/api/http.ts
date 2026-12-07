import axios, { AxiosError } from 'axios'

import { env } from '@/shared/config/env'
import { getActiveLocale, getTranslator } from '@/shared/i18n/messages'
import { useSessionStore } from '@/shared/session/session-store'

export const http = axios.create({
  baseURL: env.VITE_API_URL,
  adapter: 'fetch',
  headers: { Accept: 'application/json' },
  timeout: 30_000,
})

http.interceptors.request.use((config) => {
  const token = useSessionStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  config.headers['Accept-Language'] = getActiveLocale()
  return config
})

http.interceptors.response.use(undefined, (error: unknown) => {
  if (error instanceof AxiosError && error.response?.status === 401) {
    useSessionStore.getState().signOut()
  }
  return Promise.reject(toApiError(error))
})

export class ApiError extends Error {
  readonly status: number | undefined

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function toApiError(error: unknown): ApiError {
  if (error instanceof AxiosError) {
    const data = error.response?.data as { message?: string } | undefined
    return new ApiError(data?.message ?? getTranslator()('common.errors.unexpected'), error.response?.status)
  }
  return new ApiError(getTranslator()('common.errors.unexpected'))
}
