import { format, formatDistanceToNowStrict } from 'date-fns'
import { ar } from 'date-fns/locale'

/** 2026-11-17 */
export const formatDate = (iso: string) => format(new Date(iso), 'yyyy-MM-dd')

/** 2026-11-17 / 10:51 ص */
export const formatDateTime = (iso: string) =>
  `${format(new Date(iso), 'yyyy-MM-dd')} / ${format(new Date(iso), 'hh:mm a', { locale: ar })}`

/** منذ 13 دقيقة */
export const formatRelative = (iso: string) =>
  `منذ ${formatDistanceToNowStrict(new Date(iso), { locale: ar })}`

export const formatPercent = (value: number) => `${Math.round(value)}%`

/** First letter of a name, used by letter avatars. */
export const initialOf = (name: string) => name.trim().charAt(0).toUpperCase()
