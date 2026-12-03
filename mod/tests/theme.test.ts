// Contract: the owner's request for the theme switcher. `/look <id>` sets that look
// and saves it, so the next session starts in it; `/look off` returns to the app's
// own look and forgets the pick; an unknown id changes nothing.
// Contract: the owner's request for custom themes. `/look save <json>`, copied from the
// Theme Lab, saves a custom look and sets it; `/look` hands the saved custom looks to the
// Theme Lab so it can list them; `/look delete <id>` removes one. The JSON is pasted text,
// so a malformed one or one Desktop won't paint saves nothing.
import { expect, mock, test } from 'claude-code/testing'
import type { On, ThemeSetArgs } from 'claude-code'

import { LOOKS, SITE } from '../hooks/looks.gen'

const START = { cwd: '/tmp', surface: 'desktop', isInteractive: true } as const

const theme = (args: string) => ({
  command: 'look',
  args,
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 100 },
} as const)

const watch = (on: On) => {
  const sets: ThemeSetArgs[] = []
  let clears = 0
  mock.store(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  // The host answers with plain data; the engine adds `dispose` on the plugin's side.
  on('command.register', (_, e) => ({ value: { command: e.name } }) as never)
  on('theme.set', (_, e) => {
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'r' } } as const
  })
  on('theme.clear', () => {
    clears += 1
    return { value: { isDrawn: false, reason: 'cleared' } } as const
  })
  const opened: string[][] = []
  on('process.run', (_, e) => {
    opened.push([...e.argv])
    return { value: { exitCode: 0, stdout: '', stderr: '' } } as never
  })
  return { sets, clears: () => clears, opened }
}

// What the Theme Lab copies for a Dracula with a new accent, background, and shape.
const SAVE = {
  name: 'Night Shift',
  base: 'dracula',
  colors: { accent: '#ff8800', added: '#00ff88', 'surface-1': '#2c2e3c' },
  backdrop: { pattern: 'trailhead', colors: ['#202030'] },
  radius: 4,
}
const tokens = (set: ThemeSetArgs | undefined) => set?.colors?.inputs.dark as Record<string, string> | undefined

test('a saved custom look is set, kept for the next session, and set again by its id', async ($, on) => {
  const seen = watch(on)
  const ran = await $.command.run(theme(`save ${JSON.stringify(SAVE)}`))
  expect(ran.text).toContain('Night Shift is on')
  expect(ran.text).toContain('/look custom-night-shift')

  const set = seen.sets[0]
  expect(tokens(set)?.['role-accent-250']).toBe('#ff8800')
  expect(tokens(set)?.['text-git-added']).toBe('#00ff88')
  expect(set?.colors?.label).toBe('Night Shift')
  const paths = (set?.backdrop && 'vector' in set.backdrop && set.backdrop.vector?.paths) || []
  expect(paths.length).toBeGreaterThan(0)
  expect(new Set(paths.map(p => (typeof p === 'string' ? undefined : p.color)))).toEqual(new Set(['#202030']))
  expect(set?.style?.UserMessage).toMatchObject({ radius: 4 })

  await $.session.start(START)
  expect(seen.sets[1]).toEqual(set)

  await $.command.run(theme('nord'))
  await $.command.run(theme('custom-night-shift'))
  expect(seen.sets[3]).toEqual(set)
})

test('/look hands the saved custom looks to the Theme Lab', async ($, on) => {
  const seen = watch(on)
  await $.command.run(theme(`save ${JSON.stringify(SAVE)}`))
  await $.command.run(theme(''))

  const url = seen.opened.at(-1)?.at(-1) ?? ''
  expect(url.startsWith(`${SITE}#customs=`)).toBe(true)
  const customs = JSON.parse(decodeURIComponent(url.slice(`${SITE}#customs=`.length)))
  expect(customs).toEqual({ 'custom-night-shift': SAVE })
})

test('delete removes a custom look, and the next session starts with none', async ($, on) => {
  const seen = watch(on)
  await $.command.run(theme(`save ${JSON.stringify(SAVE)}`))
  const ran = await $.command.run(theme('delete custom-night-shift'))
  expect(ran.text).toContain('Deleted Night Shift')
  expect(seen.clears()).toBe(1)

  expect((await $.command.run(theme('custom-night-shift'))).text).toContain('No theme named')
  await $.session.start(START)
  expect(seen.sets).toHaveLength(1)

  await $.command.run(theme(''))
  expect(seen.opened.at(-1)?.at(-1)).toBe(SITE)
})

test('a malformed or unpaintable save saves nothing', async ($, on) => {
  const seen = watch(on)
  for (const args of [
    'save {"name": "Broken"',
    `save ${JSON.stringify({ ...SAVE, base: 'no-such-look' })}`,
    `save ${JSON.stringify({ ...SAVE, colors: { accent: 'orange' } })}`,
    `save ${JSON.stringify({ ...SAVE, colors: { 'text-primary': '#101018', 'surface-1': '#101018' } })}`,
  ]) {
    const ran = await $.command.run(theme(args))
    expect(ran.text).toContain('Nothing was saved')
  }
  expect(seen.sets).toHaveLength(0)
  expect((await $.command.run(theme('custom-night-shift'))).text).toContain('No theme named')
})

test('a picked theme is set now and again at the next session start', async ($, on) => {
  const seen = watch(on)
  await $.session.start(START)
  expect(seen.sets).toHaveLength(0)

  const ran = await $.command.run(theme('dracula'))
  expect(ran.text).toContain('Dracula is on')
  expect(seen.sets).toHaveLength(1)
  expect(seen.sets[0]?.colors).toEqual(LOOKS.dracula?.look.colors)

  await $.session.start(START)
  expect(seen.sets).toHaveLength(2)
  expect(seen.sets[1]).toEqual(seen.sets[0])
})

test('a Ghostty theme is set from its stored makeColors input', async ($, on) => {
  const seen = watch(on)
  const ran = await $.command.run(theme('ghostty-carbonfox'))
  expect(ran.text).toContain('Carbonfox is on')
  expect(seen.sets).toHaveLength(1)
  expect(seen.sets[0]?.colors?.label).toBe('Carbonfox')
  expect(seen.sets[0]?.colors?.inputs.dark).toBeDefined()

  await $.session.start(START)
  expect(seen.sets).toHaveLength(2)
  expect(seen.sets[1]).toEqual(seen.sets[0])
})

test('off clears the look and the next session starts with none', async ($, on) => {
  const seen = watch(on)
  await $.command.run(theme('nord'))
  await $.command.run(theme('off'))
  expect(seen.clears()).toBe(1)

  await $.session.start(START)
  expect(seen.sets).toHaveLength(1)
})

test('an unknown id sets nothing and names the themes', async ($, on) => {
  const seen = watch(on)
  const ran = await $.command.run(theme('nope'))
  expect(ran.text).toContain('No theme named "nope"')
  expect(ran.text).toContain('tokyo-night (Tokyo Night)')
  expect(seen.sets).toHaveLength(0)
})
