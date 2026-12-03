import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { type Custom, customId, lookOf, parse } from './custom'
import { GHOSTTY, LOOKS, SCENES, SITE } from './looks.gen'
import { makeColors } from './make-colors.js'

// /look <id> sets a look in this session and saves it, so each new session
// starts in it. /look alone opens the Theme Lab in the browser; /look off goes
// back to the app's own look. /look save <json> saves a custom look from the Theme
// Lab and sets it; /look delete <id> removes one. The name isn't /theme: that one is
// built in.
const KEY = 'theme'
const CUSTOMS = 'customs'

const customs = async ($: EngineInterface): Promise<Record<string, Custom>> => {
  const saved = await $.store.get(CUSTOMS)
  return typeof saved === 'object' && saved !== null ? (saved as Record<string, Custom>) : {}
}

// A hand-tuned look is stored whole; a Ghostty one only as makeColors input; a custom
// one as its changes to a base look.
const find = async ($: EngineInterface, id: string): Promise<{ name: string; look: ThemeSetArgs } | undefined> => {
  const ghostty = GHOSTTY[id]
  if (ghostty !== undefined) {
    return { name: ghostty.name, look: { colors: makeColors(ghostty.input).theme } }
  }
  const custom = (await customs($))[id]
  if (custom !== undefined) {
    const look = lookOf(id, custom)
    return typeof look === 'string' ? undefined : { name: custom.name, look }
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

const list = async ($: EngineInterface) => {
  const mine = Object.entries(await customs($)).map(([id, { name }]) => `${id} (${name})`)
  return `${[...mine, ...Object.entries(LOOKS).map(([id, { name }]) => `${id} (${name})`)].join(', ')}, and ${Object.keys(GHOSTTY).length} from Ghostty, each ghostty-<name>, such as ghostty-carbonfox`
}

const say = (text: string) => ({ text, isTextDisplayOnly: true as const })

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const saved = await $.store.get(KEY)
    const entry = typeof saved === 'string' ? await find($, saved) : undefined
    if (entry !== undefined) {
      await apply($, entry.look)
    }
    await $.command.register({
      name: 'look',
      description: 'Switch the Desktop theme, or open the Theme Lab to pick one',
      argumentHint: '[id | off | save <json> | delete <id>]',
      immediate: true,
    })

    return next(e)
  })

  on('command.run', { command: 'look' }, async ($, e) => {
    const args = e.args.trim()
    const gap = args.search(/\s/)
    const verb = (gap < 0 ? args : args.slice(0, gap)).toLowerCase()
    const rest = gap < 0 ? '' : args.slice(gap + 1).trim()

    // The Theme Lab lists the saved custom looks it is handed after #customs=.
    if (verb === '') {
      const mine = await customs($)
      const url = Object.keys(mine).length > 0 ? `${SITE}#customs=${encodeURIComponent(JSON.stringify(mine))}` : SITE
      const opened = await $.process.run(['open', url])
      const how = opened.exitCode === 0 ? 'Opened the Theme Lab in your browser' : `Open the Theme Lab at ${SITE}`

      return say(`${how}. Copy a theme's command there and paste it here.`)
    }

    if (verb === 'off') {
      await $.store.delete(KEY)
      await $.theme.clear()

      return say("Back to the app's own look, here and in new sessions.")
    }

    if (verb === 'save') {
      const custom = parse(rest)
      const id = typeof custom === 'string' ? '' : customId(custom.name)
      const look = typeof custom === 'string' ? custom : lookOf(id, custom)
      if (typeof custom === 'string' || typeof look === 'string') {
        return say(`Nothing was saved: ${look as string}.`)
      }
      await $.store.set(CUSTOMS, { ...(await customs($)), [id]: custom })
      const set = await apply($, look)
      await $.store.set(KEY, id)
      const shown = set.isDrawn ? `${custom.name} is on` : `${custom.name} is saved, but nothing draws it here: ${set.reason}`

      return say(`${shown}. New sessions start in it, and /look ${id} sets it again.`)
    }

    if (verb === 'delete') {
      const id = rest.toLowerCase()
      const { [id]: gone, ...kept } = await customs($)
      if (gone === undefined) {
        return say(`No custom theme named "${id}". Custom themes: ${Object.keys(kept).join(', ') || 'none'}.`)
      }
      await $.store.set(CUSTOMS, kept)
      if ((await $.store.get(KEY)) !== id) {
        return say(`Deleted ${gone.name}.`)
      }
      await $.store.delete(KEY)
      await $.theme.clear()

      return say(`Deleted ${gone.name}, and went back to the app's own look.`)
    }

    const id = args.toLowerCase()
    const entry = await find($, id)
    if (entry === undefined) {
      return say(`No theme named "${id}". Themes: ${await list($)}.`)
    }

    const set = await apply($, entry.look)
    await $.store.set(KEY, id)
    const shown = set.isDrawn ? `${entry.name} is on` : `${entry.name} is saved, but nothing draws it here: ${set.reason}`

    return say(`${shown}. New sessions start in it.`)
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
