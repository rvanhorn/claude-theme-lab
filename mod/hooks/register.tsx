import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { GHOSTTY, LOOKS, SCENES, SITE } from './looks.gen'
import { makeColors } from './make-colors.js'

// /look <id> sets a look in this session and saves it, so each new session
// starts in it. /look alone opens the Theme Lab in the browser; /look off goes
// back to the app's own look. The name isn't /theme: that one is built in.
const KEY = 'theme'

// A hand-tuned look is stored whole; a Ghostty one only as makeColors input.
const find = (id: string): { name: string; look: ThemeSetArgs } | undefined => {
  const ghostty = GHOSTTY[id]
  if (ghostty !== undefined) {
    return { name: ghostty.name, look: { colors: makeColors(ghostty.input).theme } }
  }
  return LOOKS[id]
}

// A build that doesn't take message styles throws on `style`; set the rest then.
const apply = async ($: EngineInterface, look: ThemeSetArgs) => {
  try {
    return await $.theme.set(look)
  } catch {
    const { style: _, ...rest } = look
    return $.theme.set(rest)
  }
}

const list = () =>
  `${Object.entries(LOOKS)
    .map(([id, { name }]) => `${id} (${name})`)
    .join(', ')}, and ${Object.keys(GHOSTTY).length} from Ghostty, each ghostty-<name>, such as ghostty-carbonfox`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const saved = await $.store.get(KEY)
    const entry = typeof saved === 'string' ? find(saved) : undefined
    if (entry !== undefined) {
      await apply($, entry.look)
    }
    await $.command.register({
      name: 'look',
      description: 'Switch the Desktop theme, or open the Theme Lab to pick one',
      argumentHint: '[id | off]',
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: 'look' }, async ($, e) => {
    const id = e.args.trim().toLowerCase()

    if (id === '') {
      const opened = await $.process.run(['open', SITE])
      const how = opened.exitCode === 0 ? 'Opened the Theme Lab in your browser' : `Open the Theme Lab at ${SITE}`

      return { text: `${how}. Copy a theme's command there and paste it here.`, isTextDisplayOnly: true }
    }

    if (id === 'off') {
      await $.store.delete(KEY)
      await $.theme.clear()

      return { text: "Back to the app's own look, here and in new sessions.", isTextDisplayOnly: true }
    }

    const entry = find(id)
    if (entry === undefined) {
      return { text: `No theme named "${id}". Themes: ${list()}.`, isTextDisplayOnly: true }
    }

    const set = await apply($, entry.look)
    await $.store.set(KEY, id)
    const shown = set.isDrawn ? `${entry.name} is on` : `${entry.name} is saved, but nothing draws it here: ${set.reason}`

    return { text: `${shown}. New sessions start in it.`, isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const scene = SCENES[e.props.scene]
    if (scene === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene} alt="Slow aurora curtains over a dark ridge" />
  })
}
