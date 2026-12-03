// Downloads the Ghostty-format themes from the iTerm2 Color Schemes repository on
// GitHub and writes themes/iterm2.json, the source themes/iterm2.ts converts into
// looks. The build reads only the JSON, so it runs offline. Needs git. Run this
// again to pick up new themes:
//   bun themes/import-iterm2.ts
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { $ } from 'bun'

import type { GhosttySource } from './iterm2.ts'

const REPO = 'https://github.com/mbadolato/iTerm2-Color-Schemes.git'
const HEX = /^#?([0-9a-f]{6})$/i

// A shallow, sparse clone fetches only the ghostty folder, not the screenshots.
const clone = await mkdtemp(join(tmpdir(), 'iterm2-color-schemes-'))
await $`git clone --quiet --depth 1 --filter=blob:none --sparse ${REPO} ${clone}`
await $`git -C ${clone} sparse-checkout set ghostty`
const commit = (await $`git -C ${clone} rev-parse HEAD`.text()).trim()
const DIR = join(clone, 'ghostty')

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

await rm(clone, { recursive: true, force: true })

await Bun.write(`${import.meta.dir}/iterm2.json`, `${JSON.stringify(out, null, 1)}\n`)
console.log(`Wrote themes/iterm2.json with ${Object.keys(out).length} iTerm2 Color Schemes themes from commit ${commit}`)
if (skipped.length > 0) console.log(`Skipped ${skipped.length}:\n${skipped.join('\n')}`)
