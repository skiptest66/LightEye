import { expect, test } from 'claude-code/testing'
import { quoteText, splitQuotes } from './register'

test('a > inside a code fence stays code', () => {
  const parts = splitQuotes('text\n\n> quote\n> more\n\n```sh\n> not a quote\n```\n> last')
  expect(parts.map(part => part.isQuote)).toEqual([false, true, false, true])
})

test('quote marks are dropped and links keep their address', () => {
  expect(quoteText(['> **Note** `x`', '>> [docs](https://a.b)'])).toBe('Note x\ndocs (https://a.b)')
})
