import { readFileSync } from 'node:fs'
import { join } from 'path'
import { expect } from 'vitest'
import defaultQuotes from '../app/utils/defaultQuotes.js'
import defaultMiniBreakIdeas from '../app/utils/defaultMiniBreakIdeas.js'
import defaultLongBreakIdeas from '../app/utils/defaultLongBreakIdeas.js'

describe('custom curated libraries', function () {
  it('provides at least 200 unique, unquoted classical Chinese quotes', () => {
    expect(Array.isArray(defaultQuotes)).toBe(true)
    expect(defaultQuotes.length).toBeGreaterThanOrEqual(200)

    const unique = new Set(defaultQuotes)
    expect(unique.size).toBe(defaultQuotes.length)

    for (const q of defaultQuotes) {
      expect(typeof q).toBe('string')
      expect(q.length).toBeGreaterThanOrEqual(4)
      expect(/^[“”"'「」『』]|[“”"'「」『』]$/.test(q)).toBe(false)
    }
  })

  it('provides at least 80 mini break ideas and 80 long break ideas in zh-CN and defaults without unsafe neck circles', () => {
    const zhPath = join(__dirname, '../app/locales/zh-CN.json')
    const zh = JSON.parse(readFileSync(zhPath, 'utf8'))

    const miniKeys = Object.keys(zh.miniBreakIdeas)
    const longKeys = Object.keys(zh.longBreakIdeas)

    expect(miniKeys.length).toBeGreaterThanOrEqual(80)
    expect(longKeys.length).toBeGreaterThanOrEqual(80)
    expect(defaultMiniBreakIdeas.length).toBeGreaterThanOrEqual(80)
    expect(defaultLongBreakIdeas.length).toBeGreaterThanOrEqual(80)

    const miniTexts = miniKeys.map(k => zh.miniBreakIdeas[k].text)
    expect(new Set(miniTexts).size).toBe(miniTexts.length)

    for (const t of miniTexts) {
      expect(t).not.toMatch(/大幅度转动脖子|快速绕颈/)
    }

    for (const k of longKeys) {
      const entry = zh.longBreakIdeas[k]
      expect(typeof entry.title).toBe('string')
      expect(entry.title.trim().length).toBeGreaterThan(0)
      expect(typeof entry.text).toBe('string')
      expect(entry.text.trim().length).toBeGreaterThan(0)
      expect(entry.text).not.toMatch(/大幅度转动脖子|快速绕颈/)
    }
  })
})
