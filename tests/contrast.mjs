// Checks the contrast of every LightEye text color. Run: node tests/contrast.mjs
import { readFileSync } from 'node:fs'

const load = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'))
/** The groups of an INI file, as Konsole writes them. */
const loadIni = path => Object.fromEntries(
  readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').split(/^\[/m).slice(1).map(group => {
    const [title, ...lines] = group.split('\n')
    return [title.replace(/\]$/, ''), Object.fromEntries(lines.filter(Boolean).map(line => line.split('=')))]
  }),
)
/** Konsole's `34,39,46` as `#22272E`. */
const rgbToHex = rgb => rgb && '#' + rgb.split(',').map(c => Number(c).toString(16).padStart(2, '0')).join('')
const failures = []
const report = {}

// --- Color math. A color is '#RRGGBB' or '#RRGGBBAA'. ---

const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const linear = hex => channels(hex).map(c => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
const luminance = hex => linear(hex).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)

/** The solid color seen when `hex` is drawn over `below`. */
function over(hex, below) {
  const alpha = hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1
  const under = channels(below)
  const mixed = channels(hex).map((c, i) => Math.round(c * alpha + under[i] * (1 - alpha)))
  return '#' + mixed.map(c => c.toString(16).padStart(2, '0')).join('')
}

/** WCAG 2 contrast ratio, 1 to 21. */
function ratio(text, background) {
  const [dark, light] = [luminance(over(text, background)), luminance(background)].sort((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

/** APCA 0.0.98G lightness contrast, without its sign. */
function apca(text, background) {
  const [t, b] = [text, background].map(hex => {
    const y = channels(hex).reduce((sum, c, i) => sum + (c / 255) ** 2.4 * [0.2126729, 0.7151522, 0.072175][i], 0)
    return y < 0.022 ? y + (0.022 - y) ** 1.414 : y
  })
  const contrast = b > t ? (b ** 0.56 - t ** 0.57) * 1.14 : (t ** 0.62 - b ** 0.65) * 1.14
  return contrast < 0.1 ? 0 : (contrast - 0.027) * 100
}

/** CIEDE2000 distance between two colors. */
function distance(first, second) {
  const rad = degrees => (degrees * Math.PI) / 180
  const lab = hex => {
    const [r, g, b] = linear(hex)
    const [x, y, z] = [
      (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047,
      0.2126729 * r + 0.7151522 * g + 0.072175 * b,
      (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883,
    ].map(t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116))
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
  }
  const [[l1, a1, b1], [l2, a2, b2]] = [lab(first), lab(second)]
  const pow7 = c => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7))
  const stretch = 1.5 - 0.5 * pow7((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2)
  const [c1, c2] = [Math.hypot(a1 * stretch, b1), Math.hypot(a2 * stretch, b2)]
  const hue = (a, b) => ((Math.atan2(b, a * stretch) * 180) / Math.PI + 360) % 360
  const [h1, h2] = [hue(a1, b1), hue(a2, b2)]
  const turn = h2 - h1 > 180 ? h2 - h1 - 360 : h2 - h1 < -180 ? h2 - h1 + 360 : h2 - h1
  const h = (h1 + turn / 2 + 360) % 360
  const c = (c1 + c2) / 2
  const light = ((l1 + l2) / 2 - 50) ** 2
  const t =
    1 - 0.17 * Math.cos(rad(h - 30)) + 0.24 * Math.cos(rad(2 * h)) + 0.32 * Math.cos(rad(3 * h + 6)) - 0.2 * Math.cos(rad(4 * h - 63))
  const dl = (l2 - l1) / (1 + (0.015 * light) / Math.sqrt(20 + light))
  const dc = (c2 - c1) / (1 + 0.045 * c)
  const dh = (2 * Math.sqrt(c1 * c2) * Math.sin(rad(turn / 2))) / (1 + 0.015 * c * t)
  const rotate = -2 * pow7(c) * Math.sin(rad(60 * Math.exp(-(((h - 275) / 25) ** 2))))
  return Math.sqrt(dl ** 2 + dc ** 2 + dh ** 2 + rotate * dc * dh)
}

// --- Checks ---

function atLeast(limit, value, label) {
  if (value < limit) failures.push(`${label}: ${value.toFixed(2)}, needs ${limit}`)
}

function sameColor(label, actual, expected) {
  if (actual?.toUpperCase() !== expected.toUpperCase()) failures.push(`${label} is ${actual}, Windows Terminal has ${expected}`)
}

function sameKeys(app, light, dark) {
  const [a, b] = [light, dark].map(colors => Object.keys(colors).sort().join())
  if (a !== b) failures.push(`${app}: the light and dark themes do not have the same keys`)
}

/** Code colors on the editor background and on every highlight. `loud` is the bold red of unsafe code and errors. */
function checkCode(app, mode, tokens, background, highlights, loud) {
  for (const [name, color] of tokens) {
    const isLoud = color === loud
    atLeast(4.5, ratio(color, background), `${app} ${name} ${color}`)
    if (mode !== 'light') atLeast(isLoud ? 54 : 60, apca(color, background), `${app} ${name} ${color} APCA`)
    for (const [place, highlight] of highlights) {
      atLeast(isLoud ? 4 : 4.5, ratio(color, highlight), `${app} ${name} ${color} on ${place} ${highlight}`)
    }
  }
}

const loadAll = path => ({ light: load(path('')), dark: load(path('-dark')), soft: load(path('-dark-soft')) })
const vscode = loadAll(name => `vscode/themes/lighteye${name}-color-theme.json`)
const terminalFiles = loadAll(name => `windows-terminal/lighteye${name}.json`)
const claudeFiles = loadAll(name => `claude-code/lighteye${name}.json`)
const [zedLight, zedDark, zedSoft] = load('zed/themes/lighteye.json').themes
const zed = { light: zedLight.style, dark: zedDark.style, soft: zedSoft.style }
const terminal = { light: terminalFiles.light.schemes[0], dark: terminalFiles.dark.schemes[0], soft: terminalFiles.soft.schemes[0] }
const herdr = loadAll(name => `herdr/lighteye${name}.json`)
const claude = { light: claudeFiles.light.overrides, dark: claudeFiles.dark.overrides, soft: claudeFiles.soft.overrides }
const demo = JSON.parse(/id="palette">([^<]*)</.exec(readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8'))[1])

// LightEye Dark Soft is LightEye Dark with softer body text, and nothing else.
for (const [app, dark, soft] of [
  ['VS Code', vscode.dark, vscode.soft],
  ['Windows Terminal', terminalFiles.dark, terminalFiles.soft],
  ['Claude Code', claudeFiles.dark, claudeFiles.soft],
  ['Zed', zedDark, zedSoft],
]) {
  const expected = JSON.stringify(dark).toUpperCase()
  const actual = JSON.stringify(soft).toUpperCase().replaceAll('LIGHTEYE DARK SOFT', 'LIGHTEYE DARK').replaceAll('#E1DBCE', '#E8E2D5')
  if (actual !== expected) failures.push(`${app}: LightEye Dark Soft differs from LightEye Dark in more than its text color`)
}

sameKeys('VS Code', vscode.light.colors, vscode.dark.colors)
sameKeys('VS Code semantic tokens', vscode.light.semanticTokenColors, vscode.dark.semanticTokenColors)
sameKeys('Zed', zed.light, zed.dark)
sameKeys('Zed syntax', zed.light.syntax, zed.dark.syntax)
sameKeys('Windows Terminal', terminal.light, terminal.dark)
sameKeys('Claude Code', claude.light, claude.dark)

for (const mode of ['light', 'dark', 'soft']) {
  const paper = terminal[mode].background

  // VS Code
  const { colors, tokenColors, semanticTokenColors } = vscode[mode]
  const editor = colors['editor.background']
  const on = key => over(colors[key], editor)
  const addedLine = on('diffEditor.insertedLineBackground')
  const removedLine = on('diffEditor.removedLineBackground')
  const vscodeTokens = [
    ...tokenColors.map(rule => [rule.name, rule.settings.foreground]),
    ...Object.entries(semanticTokenColors).map(([name, style]) => [name, style.foreground ?? style]),
  ].filter(([, color]) => typeof color === 'string')
  const vscodeHighlights = [
    ...['selection', 'findMatch', 'findMatchHighlight', 'wordHighlight', 'wordHighlightStrong', 'lineHighlight'].map(name => [name, on(`editor.${name}Background`)]),
    ['added line', addedLine],
    ['added text', over(colors['diffEditor.insertedTextBackground'], addedLine)],
    ['removed line', removedLine],
    ['removed text', over(colors['diffEditor.removedTextBackground'], removedLine)],
  ]
  checkCode(`VS Code ${mode}`, mode, vscodeTokens, editor, vscodeHighlights, colors['editorError.foreground'])
  for (const key of ['editorLineNumber.foreground', 'editorGhostText.foreground', 'editorCodeLens.foreground', 'descriptionForeground']) {
    atLeast(4.5, ratio(colors[key], editor), `VS Code ${mode} ${key}`)
  }
  for (const key of ['input', 'dropdown', 'checkbox']) {
    atLeast(3, ratio(colors[`${key}.border`], colors[`${key}.background`]), `VS Code ${mode} ${key}.border`)
  }
  for (const key of Object.keys(colors).filter(key => key.endsWith('oreground') && !/disabled/i.test(key))) {
    const background = colors[key.replace(/foreground$/, 'background').replace(/Foreground$/, 'Background')]
    if (background) atLeast(4.5, ratio(colors[key], over(background, editor)), `VS Code ${mode} ${key}`)
  }

  // Zed
  const style = zed[mode]
  const zedOn = (key, below = style['editor.background']) => over(style[key], below)
  const zedHighlights = [
    ['selection', over(style.players[0].selection, style['editor.background'])],
    ...['search.match_background', 'search.active_match_background', 'editor.active_line.background', 'editor.document_highlight.read_background', 'editor.document_highlight.write_background'].map(key => [key, zedOn(key)]),
    ...['added', 'deleted'].flatMap(kind => {
      const line = style[`editor.diff_hunk.${kind}.background`]
      return [[`${kind} line`, line], [`${kind} text`, zedOn(`version_control.word_${kind}`, line)]]
    }),
  ]
  // Inlay hints and predictions are not code: they only have to be readable on the editor background.
  const zedTokens = Object.entries(style.syntax)
    .filter(([name, token]) => token.color && name !== 'hint' && name !== 'predictive')
    .map(([name, token]) => [name, token.color])
  checkCode(`Zed ${mode}`, mode, zedTokens, style['editor.background'], zedHighlights, style.syntax.unsafe.color)
  for (const key of ['text', 'text.muted', 'text.placeholder', 'text.accent']) {
    for (const place of ['background', 'panel.background', 'elevated_surface.background', 'editor.background']) {
      atLeast(4.5, ratio(style[key], style[place]), `Zed ${mode} ${key} on ${place}`)
    }
  }
  for (const [name, color] of [['line number', style['editor.line_number']], ['hint', style.syntax.hint.color], ['predictive', style.syntax.predictive.color]]) {
    atLeast(4.5, ratio(color, style['editor.background']), `Zed ${mode} ${name}`)
  }

  // Windows Terminal. The palette's black and white are background colors as much as text colors.
  const scheme = terminal[mode]
  for (const name of ['foreground', 'red', 'green', 'yellow', 'blue', 'purple', 'cyan', 'brightBlack']) {
    atLeast(4.5, ratio(scheme[name], paper), `Terminal ${mode} ${name}`)
    atLeast(4.5, ratio(scheme[name], scheme.selectionBackground), `Terminal ${mode} ${name} on selection`)
  }
  for (const name of ['brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightPurple', 'brightCyan']) {
    atLeast(4.5, ratio(scheme[name], paper), `Terminal ${mode} ${name}`)
  }

  // Konsole and herdr hold a copy of the Windows Terminal palette, so the checks above cover them too.
  const palette = ['black', 'red', 'green', 'yellow', 'blue', 'purple', 'cyan', 'white'].flatMap((name, i) => [
    [i, scheme[name]],
    [i + 8, scheme[`bright${name[0].toUpperCase()}${name.slice(1)}`]],
  ])
  const file = { light: 'lighteye', dark: 'lighteye-dark', soft: 'lighteye-dark-soft' }[mode]
  const colorscheme = loadIni(`konsole/${file}.colorscheme`)
  const profile = loadIni(`konsole/${scheme.name}.profile`)
  const konsoleColors = [
    ['Background', paper], ['BackgroundIntense', paper],
    ['Foreground', scheme.foreground], ['ForegroundIntense', scheme.foreground], ['ForegroundFaint', scheme.brightBlack],
    ...palette.map(([i, color]) => [i < 8 ? `Color${i}` : `Color${i - 8}Intense`, color]),
  ]
  for (const [group, color] of konsoleColors) {
    sameColor(`Konsole ${mode} ${group}`, rgbToHex(colorscheme[group]?.Color), color)
  }
  sameColor(`Konsole ${mode} cursor`, rgbToHex(profile['Cursor Options'].CustomCursorColor), scheme.cursorColor)
  if (colorscheme.General.Description !== scheme.name || profile.General.Name !== scheme.name || profile.Appearance.ColorScheme !== file) {
    failures.push(`Konsole ${mode}: the profile and color scheme names do not match`)
  }
  for (const [name, color] of [['background', paper], ['foreground', scheme.foreground], ['selection', scheme.selectionBackground], ['cursor', scheme.cursorColor]]) {
    sameColor(`herdr ${mode} ${name}`, herdr[mode][name], color)
  }
  for (const [i, color] of palette) sameColor(`herdr ${mode} ansi ${i}`, herdr[mode].ansi[i], color)
  // Without these, herdr makes up its own panel colors, and its `dim` text is only 3.2:1.
  const panels = herdr[mode].colors
  for (const name of ['foreground', 'muted', 'dim']) {
    for (const place of ['chrome', 'canvas', 'popover']) atLeast(4.5, ratio(panels[name], panels[place]), `herdr ${mode} ${name} on ${place}`)
    atLeast(4.5, ratio(panels[name], paper), `herdr ${mode} ${name} on background`)
  }

  // Claude Code. In light, `subtle` and the shimmer colors, which only show while something moves, are the known exceptions.
  for (const [name, color] of Object.entries(claude[mode])) {
    if (/background|^diff|^selectionBg/i.test(name)) {
      atLeast(4.5, ratio(claude[mode].text, color), `Claude Code ${mode} text on ${name}`)
    } else if (!/^inverseText$|_empty$/.test(name) && !(mode === 'light' && /^subtle$|shimmer$/i.test(name))) {
      atLeast(4.5, ratio(color, paper), `Claude Code ${mode} ${name}`)
    }
  }

  const token = name => tokenColors.find(rule => rule.name === name).settings.foreground
  const strings = token('String')
  const code = vscodeTokens.map(([, color]) => color).filter(color => color !== colors['editorError.foreground'])
  report[mode] = {
    'body ratio': ratio(scheme.foreground, paper).toFixed(1),
    'body APCA': apca(scheme.foreground, paper).toFixed(0),
    'lowest code ratio': Math.min(...code.map(color => ratio(color, editor))).toFixed(1),
    'lowest code APCA': apca(code.reduce((a, b) => (apca(a, editor) < apca(b, editor) ? a : b)), editor).toFixed(0),
    'unsafe ratio': ratio(colors['editorError.foreground'], editor).toFixed(1),
    'unsafe APCA': apca(colors['editorError.foreground'], editor).toFixed(0),
    'unsafe to string': distance(strings, colors['editorError.foreground']).toFixed(1),
  }
  // The demo page holds a copy of the colors; for soft, only the one that differs.
  const copied = {
    background: editor, text: colors['editor.foreground'], row: colors['editorGroupHeader.tabsBackground'], border: colors['widget.border'],
    muted: colors['editorLineNumber.foreground'], accent: claude[mode].claude,
    comment: token('Comment'), string: strings, number: token('Number and constant'), function: token('Function'), type: token('Type and namespace'),
    keyword: token('Declaration keyword'), control: token('Control flow and import'), property: token('Property and key'),
    decorator: token('Decorator and annotation'), escape: token('Regular expression and escape'), unsafe: token('Rust unsafe'),
    selection: on('editor.selectionBackground'), find: on('editor.findMatchBackground'), otherFind: on('editor.findMatchHighlightBackground'),
    addedLine, addedText: over(colors['diffEditor.insertedTextBackground'], addedLine),
    removedLine, removedText: over(colors['diffEditor.removedTextBackground'], removedLine),
    red: scheme.red, green: scheme.green, yellow: scheme.yellow, blue: scheme.blue, purple: scheme.purple, cyan: scheme.cyan, gray: scheme.brightBlack,
    inactive: claude[mode].inactive, warning: claude[mode].warning, quote: claude[mode].planMode, promptBorder: claude[mode].promptBorder,
    userMessage: claude[mode].userMessageBackground,
  }
  for (const [name, color] of Object.entries(mode === 'soft' ? { text: copied.text } : copied)) {
    if (demo[mode][name] !== color.toUpperCase()) failures.push(`docs/index.html ${mode} ${name} is ${demo[mode][name]}, the theme has ${color.toUpperCase()}`)
  }
  if (mode !== 'light') atLeast(10, distance(strings, colors['editorError.foreground']), 'VS Code dark themes: unsafe and strings look too alike, distance')
}

console.table(report)
if (failures.length > 0) {
  console.error(`${failures.length} failed:\n  ${failures.join('\n  ')}`)
  process.exit(1)
}
console.log('All LightEye colors pass.')
