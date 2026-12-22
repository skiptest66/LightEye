import type { Register } from 'claude-code'

// A theme color name, so the quote color follows ~/.claude/themes/lighteye.json.
const QUOTE_COLOR = 'planMode'

type Part = { isQuote: boolean; lines: string[] }

/** Cuts a reply into runs of quote lines and runs of everything else; a `>` inside a code fence is code. */
export function splitQuotes(text: string): Part[] {
  const parts: Part[] = []
  let fence = ''

  for (const line of text.split('\n')) {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1] ?? ''
    const isQuote = fence === '' && /^ {0,3}>/.test(line)

    if (fence === '') {
      fence = mark
    } else if (mark.startsWith(fence) && line.trim() === mark) {
      fence = ''
    }
    const last = parts.at(-1)

    if (last?.isQuote === isQuote) {
      last.lines.push(line)
    } else {
      parts.push({ isQuote, lines: [line] })
    }
  }

  return parts.filter(part => part.isQuote || part.lines.some(line => line.trim() !== ''))
}

/** The quote as plain text: its `>` marks, bold and code marks gone, a link as `label (url)`. */
export function quoteText(lines: string[]): string {
  return lines
    .map(line => line.replace(/^ {0,3}(> ?)+/, ''))
    .join('\n')
    .replace(/\*\*|`/g, '')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1 ($2)')
}

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const parts = e.surface === 'terminal' ? splitQuotes(e.props.text) : []

    if (!parts.some(part => part.isQuote)) {
      return next(e)
    }
    const { Box, Markdown, Text } = $.ui.resolve(e)
    // The engine draws the opening text itself, which keeps the reply's bullet.
    const opening = parts[0]?.isQuote === false ? parts.shift() : undefined
    const head = opening && (await next({ ...e, props: { ...e.props, text: opening.lines.join('\n') } }))

    return (
      <Box flexDirection="column">
        {head}
        {parts.map(part => (
          <Box paddingLeft={2} marginTop={1}>
            {part.isQuote ? (
              <Box flexDirection="row" alignItems="stretch" gap={1}>
                <Box width={1} flexShrink={0} backgroundColor={QUOTE_COLOR} />
                <Text color={QUOTE_COLOR} italic>
                  {quoteText(part.lines)}
                </Text>
              </Box>
            ) : (
              <Markdown text={part.lines.join('\n').trim()} />
            )}
          </Box>
        ))}
      </Box>
    )
  })
}
