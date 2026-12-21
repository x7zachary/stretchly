import 'chai/register-should'
import { expect } from 'vitest'
import QuotesLoader, { normalizeQuotes } from '../app/utils/quotesLoader.js'

describe('quotesLoader', function () {
  it('normalizes quotes by stripping surrounding quotes, blank lines, and duplicates', () => {
    const raw = [
      '  “行到水穷处，坐看云起时”  ',
      '"万物静观皆自得，四时佳兴与人同"',
      '',
      '   ',
      '「宠辱不惊，闲看庭前花开花落」',
      '『流水不争先，争的是滔滔不绝』',
      '行到水穷处，坐看云起时'
    ].join('\n')

    const normalized = normalizeQuotes(raw)
    expect(normalized).toEqual([
      '行到水穷处，坐看云起时',
      '万物静观皆自得，四时佳兴与人同',
      '宠辱不惊，闲看庭前花开花落',
      '流水不争先，争的是滔滔不绝'
    ])
  })

  it('cycles through all normalized quotes before repeating', () => {
    const loader = new QuotesLoader(['清风徐来，水波不兴', '明月松间照，清泉石上流', '竹杖芒鞋轻胜马'])
    const shuffled = loader.quotes()
    const seen = new Set([
      shuffled.randomElement,
      shuffled.randomElement,
      shuffled.randomElement
    ])
    expect(seen.size).toBe(3)
  })

  it('returns empty string safely when quotes list is empty', () => {
    const loader = new QuotesLoader([])
    const shuffled = loader.quotes()
    shuffled.randomElement.should.equal('')
  })

  it('preserves trailing inner quotes when only part of the line is quoted', () => {
    const raw = [
      '子曰：“知者不惑，仁者不忧”',
      '“知止而后有定”'
    ]
    const normalized = normalizeQuotes(raw)
    expect(normalized).toEqual([
      '子曰：“知者不惑，仁者不忧”',
      '知止而后有定'
    ])
  })
})
