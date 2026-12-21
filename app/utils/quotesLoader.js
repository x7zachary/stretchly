import Shuffled from './shuffled.js'

const OUTER_QUOTES_REGEX = /^[“”"'「」『』]+|[“”"'「」『』]+$/g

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
    const cleaned = item.trim().replace(OUTER_QUOTES_REGEX, '').trim()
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

export { normalizeQuotes }
export default QuotesLoader
