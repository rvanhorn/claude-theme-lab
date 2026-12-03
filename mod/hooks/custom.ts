import type { ThemeBackdrop, ThemeColor, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { GHOSTTY, LOOKS } from './looks.gen'
import { checkColors, makeColors } from './make-colors.js'

// A custom look as the Theme Lab's /look save copies it: a base look, the colors the
// person changed, and a background and message corner radius when they changed those.
// A pattern background names the look whose pattern it recolors.
const ROLES = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted', 'accent', 'accentFill', 'onAccent', 'added', 'removed'] as const
type Role = (typeof ROLES)[number]
type Anchor = Extract<Role, `surface-${string}` | `text-${string}`>
type Pattern = { pattern: string; colors: string[] }

export type Custom = {
  name: string
  base: string
  colors?: Partial<Record<Role, string>>
  backdrop?: ThemeBackdrop | Pattern | null
  radius?: number | number[]
}

type Input = Parameters<typeof makeColors>[0]

const HEX = /^#[0-9a-f]{6}$/i
const isAnchor = (k: Role): k is Anchor => k.startsWith('surface-') || k.startsWith('text-')

export const customId = (name: string) =>
  `custom-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`

// The pasted JSON's fault, or the custom look it describes.
export const parse = (text: string): Custom | string => {
  let c: Custom
  try {
    c = JSON.parse(text)
  } catch {
    return 'the text after /look save is not JSON'
  }
  if (typeof c !== 'object' || c === null) return 'the text after /look save is not a JSON object'
  if (typeof c.name !== 'string' || !/[a-z0-9]/i.test(c.name) || c.name.length > 40) return 'the name needs a letter or digit and at most 40 characters'
  if (LOOKS[c.base] === undefined && GHOSTTY[c.base] === undefined) return `there is no look named "${c.base}" to start from`
  for (const [k, v] of Object.entries(c.colors ?? {})) {
    if (!(ROLES as readonly string[]).includes(k)) return `"${k}" is not a color the Theme Lab sets`
    if (typeof v !== 'string' || !HEX.test(v)) return `${k} is "${v}", not a six-digit hex color such as #1e1e2e`
  }
  if (c.backdrop && 'pattern' in c.backdrop) {
    const from = LOOKS[c.backdrop.pattern]?.look.backdrop
    if (!from || !('vector' in from)) return `the look "${c.backdrop.pattern}" has no pattern to recolor`
    if (!Array.isArray(c.backdrop.colors) || c.backdrop.colors.length === 0 || !c.backdrop.colors.every(x => HEX.test(x))) return 'the pattern needs at least one hex color'
  }
  const radii = c.radius === undefined ? [] : Array.isArray(c.radius) ? c.radius : [c.radius]
  if (!radii.every(r => typeof r === 'number' && r >= 0)) return 'the radius needs to be a number of points, or a list of them'

  return { name: c.name, base: c.base, colors: c.colors, backdrop: c.backdrop, radius: c.radius }
}

// The look to set for a custom look, or why Desktop won't paint it. The base look's
// makeColors input is rebuilt with the new surfaces and text, then the accent and git
// colors are pinned to the exact values the Theme Lab showed.
export const lookOf = (id: string, c: Custom): ThemeSetArgs | string => {
  const hand = LOOKS[c.base]
  const baseInput = hand?.input ?? GHOSTTY[c.base]?.input
  if (baseInput === undefined) return `there is no look named "${c.base}" to start from`
  const input: Input = JSON.parse(JSON.stringify(baseInput))
  const mode = input.only ?? 'dark'
  const edits = Object.entries(c.colors ?? {}) as [Role, string][]

  input.label = c.name
  input.id = id
  const m = (input[mode] ??= {})
  const anchors = Object.fromEntries(edits.filter(([k]) => isAnchor(k)))
  m.gray = { ...m.gray, anchors: { ...m.gray?.anchors, ...anchors } as NonNullable<NonNullable<typeof m.gray>['anchors']> }
  const accent = c.colors?.accent
  if (accent) {
    input.roles = { ...input.roles, accent }
    if (m.roles?.accent) m.roles = { ...m.roles, accent }
  }

  let theme
  try {
    theme = makeColors(input).theme
  } catch (err) {
    return err instanceof Error ? err.message : String(err)
  }
  // The shade the design system writes role text in for light mode; dark keeps 250.
  const shade = mode === 'light' ? 600 : 250
  const TOKENS: Partial<Record<Role, string>> = { accent: `role-accent-${shade}`, accentFill: 'role-accent-fill', onAccent: 'role-accent-on', added: 'text-git-added', removed: 'text-git-removed' }
  const tokens = theme.inputs[mode] as Record<string, string>
  for (const [k, v] of edits) {
    const key = TOKENS[k]
    if (key) tokens[key] = v
  }
  const refused = checkColors(theme).filter(p => p.startsWith("Desktop won't paint"))
  if (refused.length > 0) return refused[0]!

  const look: ThemeSetArgs = { colors: theme }
  const backdrop = c.backdrop === undefined ? hand?.look.backdrop : c.backdrop === null ? undefined : 'pattern' in c.backdrop ? recolor(c.backdrop) : c.backdrop
  if (backdrop) look.backdrop = backdrop
  const style = c.radius === undefined ? hand?.look.style : rounded(hand?.look.style ?? {}, c.radius)
  if (style) look.style = style

  return look
}

// A hand-made look's pattern in new colors: path i takes color i, the last color the rest.
const recolor = ({ pattern, colors }: Pattern): ThemeBackdrop => {
  const from = LOOKS[pattern]!.look.backdrop as Extract<ThemeBackdrop, { vector: unknown }>
  const color = (i: number) => colors[Math.min(i, colors.length - 1)] as ThemeColor
  return { ...from, vector: { ...from.vector, paths: from.vector.paths.map((p, i) => (typeof p === 'string' ? { d: p, color: color(i) } : { ...p, color: color(i) })) } }
}

// The base style with one corner radius on the person's messages and Claude's.
const rounded = (style: ThemeStyle, radius: number | number[]): ThemeStyle => {
  const round = <T extends object>(rule: T | readonly T[] | undefined) =>
    Array.isArray(rule) ? rule.map(r => ({ ...r, radius })) : { ...rule, radius }
  const out: ThemeStyle = { ...style, UserMessage: round(style.UserMessage) as ThemeStyle['UserMessage'] }
  if (style.AssistantMessage) out.AssistantMessage = round(style.AssistantMessage) as ThemeStyle['AssistantMessage']
  return out
}
