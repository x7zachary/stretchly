import Shuffled from './shuffled.js'

const QUOTE_PAIRS = [
  ['"', '"'],
  ["'", "'"],
  ['“', '”'],
  ['‘', '’'],
  ['「', '」'],
  ['『', '』']
]

function stripWrappingQuotes (value) {
  if (typeof value !== 'string') return ''
  let current = value.trim()
  let stripped = true
  while (stripped && current.length >= 2) {
    stripped = false
    for (const [open, close] of QUOTE_PAIRS) {
      if (current.startsWith(open) && current.endsWith(close)) {
        current = current.slice(open.length, current.length - close.length).trim()
        stripped = true
        break
      }
    }
  }
  return current
}

function normalizeQuotes (input) {
  let rawItems = []
  if (typeof input === 'string') {
    rawItems = input.split(/\r?\n/)
  } else if (Array.isArray(input)) {
    rawItems = input
  }

  const seen = new Set()
  const result = []
  for (const item of rawItems) {
    if (typeof item !== 'string') continue
    const cleaned = stripWrappingQuotes(item)
    if (!cleaned || seen.has(cleaned)) continue
    seen.add(cleaned)
    result.push(cleaned)
  }
  return result
}

class QuotesLoader {
  constructor (data) {
    this.data = normalizeQuotes(data)
  }

  quotes () {
    if (this.data.length === 0) {
      return {
        get randomElement () {
          return ''
        }
      }
    }
    return new Shuffled(this.data)
  }
}

export { normalizeQuotes, stripWrappingQuotes }
export default QuotesLoader
