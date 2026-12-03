import SOURCE from './iterm2.json'
import type { ThemeDef } from './themes.ts'

// Converts the iTerm2 Color Schemes' Ghostty-format themes (themes/iterm2.json,
// written by themes/import-iterm2.ts) into makeColors input, one ThemeDef each.
//
// Surfaces, after look.md: surface-0 is the darkest and each later one as light or
// lighter; in light mode surface-2 and surface-3 match.
// - surface-1, the chat, is the terminal background.
// - Dark: surface-0 is the background a step darker. surface-2 and surface-3 are
//   small steps lighter, toward the selection color when it is lighter than the
//   background, else toward the foreground.
// - Light: surface-0 is a step darker, toward the selection color when it is darker
//   than the background, else toward the foreground. surface-2 and surface-3 are a
//   small step lighter, toward white.
// Text: text-primary is the foreground. text-secondary and text-muted are the
// foreground faded toward the background, as far as each can go while it still
// reads at 7:1 and 4.5:1 on every surface.
// Roles: palette 1 danger, 2 success, 3 warning, 4 accent, 5 pro.
// Git: palette 2 added, 1 removed, 3 modified.

export type GhosttySource = { background: string; foreground: string; selection: string; palette: string[] }

// Ghostty themes that a hand-tuned theme in themes/themes.ts already covers, by
// Ghostty name, with the id that wins.
export const DUPLICATES: Record<string, string> = {
  'Atom One Dark': 'one-dark-pro',
  'Ayu Mirage': 'ayu-mirage',
  'Catppuccin Mocha': 'catppuccin-mocha',
  Dracula: 'dracula',
  'Everforest Dark Med': 'everforest',
  'GitHub Dark': 'github-dark',
  'GitHub Dark Default': 'github-dark',
  'Gruvbox Dark': 'gruvbox',
  'iTerm2 Solarized Dark': 'solarized-dark',
  'Kanagawa Wave': 'kanagawa',
  'Monokai Classic': 'monokai',
  'Night Owl': 'night-owl',
  Nord: 'nord',
  'Rose Pine': 'rose-pine',
  TokyoNight: 'tokyo-night',
  'TokyoNight Night': 'tokyo-night',
}

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
const hexOf = (c: number[]) =>
  `#${c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('')}`
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

// OKLab lightness, 0 to 1, for even steps between surfaces.
const lightness = (hex: string) => {
  const [r = 0, g = 0, b = 0] = rgb(hex).map(linear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return 0.2104542553 * l + 0.793617785 * m - 0.004072064 * s
}

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = rgb(hex).map(linear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

const mix = (a: string, b: string, t: number) => {
  const [x, y] = [rgb(a), rgb(b)]
  return hexOf(x.map((v, i) => v + (y[i]! - v) * t))
}

// `from` mixed toward `to` until its lightness has moved by `step`, or `to` when
// that is nearer.
const shift = (from: string, to: string, step: number) => {
  const start = lightness(from)
  if (Math.abs(lightness(to) - start) <= step) return to
  let [lo, hi] = [0, 1]
  for (let i = 0; i < 24; i++) {
    const t = (lo + hi) / 2
    if (Math.abs(lightness(mix(from, to, t)) - start) < step) lo = t
    else hi = t
  }
  return mix(from, to, lo)
}

const slug = (name: string) =>
  name
    .replace(/\+/g, ' plus')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const isLight = (src: GhosttySource) => luminance(src.background) > luminance(src.foreground)

export const convert = (name: string, src: GhosttySource): ThemeDef => {
  const { background: bg, foreground: fg, selection: sel, palette: p } = src
  const light = isLight(src)

  let surfaces: [string, string, string, string]
  if (light) {
    const deep = lightness(bg) - lightness(sel) >= 0.03 ? sel : fg
    const card = shift(bg, '#ffffff', 0.015)
    surfaces = [shift(bg, deep, 0.03), bg, card, card]
  } else {
    const far = lightness(sel) - lightness(bg) >= 0.05 ? sel : fg
    surfaces = [shift(bg, '#000000', 0.025), bg, shift(bg, far, 0.03), shift(bg, far, 0.05)]
  }
  const [s0, s1, s2, s3] = surfaces

  // The foreground faded toward the background by at most `most`, no further than
  // still reads at `ratio` on every surface.
  const fade = (ratio: number, most: number) => {
    for (let t = most; t > 0; t -= 0.01) {
      const c = mix(fg, bg, t)
      if (surfaces.every(s => contrast(c, s) >= ratio)) return c
    }
    return fg
  }

  const anchors = {
    'surface-0': s0,
    'surface-1': s1,
    'surface-2': s2,
    'surface-3': s3,
    'text-primary': fg,
    'text-secondary': fade(7, 0.2),
    'text-muted': fade(4.5, 0.4),
  }
  const mode = { gray: { anchors }, git: { added: p[2]!, removed: p[1]!, modified: p[3]! } }

  return {
    id: `ghostty-${slug(name)}`,
    group: 'ghostty',
    name,
    tagline: `${name} from the iTerm2 Color Schemes collection: its background and selection as the surfaces, its foreground as the text, its ANSI colors as the roles.`,
    notes: [light ? 'Light' : 'Dark', 'Converted from iTerm2 Color Schemes', 'No backdrop or message style'],
    input: {
      label: name,
      only: light ? 'light' : 'dark',
      roles: { danger: p[1]!, success: p[2]!, warning: p[3]!, accent: p[4]!, pro: p[5]! },
      ...(light ? { light: mode } : { dark: mode }),
    },
  }
}

// Every Ghostty theme no hand-tuned theme covers, dark ones first, each in name order.
export const ghosttyThemes = (): ThemeDef[] => {
  const sources: Record<string, GhosttySource> = SOURCE
  const defs = Object.entries(sources)
    .filter(([name]) => DUPLICATES[name] === undefined)
    .sort(([a, x], [b, y]) => Number(isLight(x)) - Number(isLight(y)) || a.localeCompare(b))
    .map(([name, src]) => convert(name, src))

  const seen = new Map<string, number>()
  for (const def of defs) {
    const n = (seen.get(def.id) ?? 0) + 1
    seen.set(def.id, n)
    if (n > 1) def.id = `${def.id}-${n}`
  }

  return defs
}
