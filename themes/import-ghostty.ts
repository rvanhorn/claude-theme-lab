// Reads Ghostty's bundled terminal themes and writes themes/iterm2.json, the source
// themes/iterm2.ts converts into looks. The build reads only the JSON, so it runs
// without Ghostty installed. Run this again after a Ghostty update:
//   bun themes/import-ghostty.ts
import { readdir } from 'node:fs/promises'

import type { GhosttySource } from './iterm2.ts'

const DIR = '/Applications/Ghostty.app/Contents/Resources/ghostty/themes'
const HEX = /^#?([0-9a-f]{6})$/i

const out: Record<string, GhosttySource> = {}
const skipped: string[] = []

for (const name of (await readdir(DIR)).sort()) {
  const fields: Record<string, string> = {}
  const palette: string[] = []
  for (const line of (await Bun.file(`${DIR}/${name}`).text()).split('\n')) {
    const m = /^\s*([a-z-]+)\s*=\s*(.*?)\s*$/.exec(line)
    if (!m) continue
    const [, key = '', value = ''] = m
    const p = key === 'palette' ? /^(\d+)\s*=\s*(.+)$/.exec(value) : null
    if (p) palette[Number(p[1])] = p[2] ?? ''
    else fields[key] = value
  }

  const hex = (v: string | undefined) => {
    const m = HEX.exec(v ?? '')
    return m ? `#${m[1]!.toLowerCase()}` : undefined
  }
  const colors = {
    background: hex(fields.background),
    foreground: hex(fields.foreground),
    selection: hex(fields['selection-background']),
    palette: Array.from({ length: 16 }, (_, i) => hex(palette[i])),
  }
  const missing = [
    ...(['background', 'foreground', 'selection'] as const).filter(k => colors[k] === undefined),
    ...colors.palette.flatMap((c, i) => (c === undefined ? [`palette ${i}`] : [])),
  ]
  if (missing.length > 0) {
    skipped.push(`${name}: no six-digit ${missing.join(', ')}`)
    continue
  }
  out[name] = colors as GhosttySource
}

await Bun.write(`${import.meta.dir}/iterm2.json`, `${JSON.stringify(out, null, 1)}\n`)
console.log(`Wrote themes/iterm2.json with ${Object.keys(out).length} iTerm2 Color Schemes themes`)
if (skipped.length > 0) console.log(`Skipped ${skipped.length}:\n${skipped.join('\n')}`)
