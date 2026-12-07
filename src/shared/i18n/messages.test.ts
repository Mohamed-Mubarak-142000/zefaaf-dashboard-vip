import { describe, expect, it } from 'vitest'

import { locales } from './config'

type Tree = { [key: string]: string | Tree }

const files = import.meta.glob<Tree>('/src/locales/*/*.json', { eager: true, import: 'default' })

function byLocale(locale: string) {
  const prefix = `/src/locales/${locale}/`
  return Object.fromEntries(
    Object.entries(files)
      .filter(([path]) => path.startsWith(prefix))
      .map(([path, tree]) => [path.slice(prefix.length, -'.json'.length), tree]),
  ) as Tree
}

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>()
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') out.set(path, value)
    else for (const [k, v] of flatten(value, path)) out.set(k, v)
  }
  return out
}

/** Top-level ICU argument names: `{name}`, `{count, plural, …}` → name, count. */
function argumentsOf(message: string): string[] {
  const names = new Set<string>()
  let depth = 0
  for (let i = 0; i < message.length; i++) {
    const char = message[i]
    if (char === '{') {
      if (depth === 0) {
        const match = /^\{\s*([A-Za-z_][\w]*)\s*[,}]/.exec(message.slice(i))
        if (match?.[1]) names.add(match[1])
      }
      depth++
    } else if (char === '}') depth--
  }
  return [...names].sort()
}

/** Tags used with t.rich: <b>…</b> */
const tagsOf = (message: string) => [...message.matchAll(/<(\w+)>/g)].map((m) => m[1]).sort()

const source = flatten(byLocale('ar'))

describe('translations', () => {
  it('Arabic source has messages', () => {
    expect(source.size).toBeGreaterThan(50)
  })

  describe.each(locales.filter((locale) => locale !== 'ar'))('%s', (locale) => {
    const messages = flatten(byLocale(locale))

    it('has exactly the Arabic keys', () => {
      expect([...messages.keys()].sort()).toEqual([...source.keys()].sort())
    })

    it('keeps every ICU argument and rich-text tag', () => {
      for (const [key, value] of messages) {
        const original = source.get(key)
        if (original === undefined) continue
        expect(argumentsOf(value), `${locale}: ${key}`).toEqual(argumentsOf(original))
        expect(tagsOf(value), `${locale}: ${key}`).toEqual(tagsOf(original))
      }
    })

    it('uses the Latin brand name "Zefaaf" (Arabic "زفاف" is for Arabic only)', () => {
      for (const [key, value] of messages) {
        expect(value.includes('زفاف'), `${locale}: ${key}`).toBe(false)
      }
    })

    it('has no empty messages', () => {
      for (const [key, value] of messages) expect(value.trim(), `${locale}: ${key}`).not.toBe('')
    })
  })
})
