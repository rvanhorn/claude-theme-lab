// Contract: the owner's request for the theme switcher. `/look <id>` sets that look
// and saves it, so the next session starts in it; `/look off` returns to the app's
// own look and forgets the pick; an unknown id changes nothing.
import { expect, mock, test } from 'claude-code/testing'
import type { On, ThemeSetArgs } from 'claude-code'

import { LOOKS } from '../hooks/looks.gen'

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
  return { sets, clears: () => clears }
}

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
