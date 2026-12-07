/**
 * Locale-independent helpers. Dates, numbers and percentages are formatted per language with
 * `useFormat()` from `@/shared/i18n`.
 */

/** First letter of a name, used by letter avatars. */
export const initialOf = (name: string) => name.trim().charAt(0).toUpperCase()
