import type { ThemeBackdrop, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'

// Dark looks for Claude Desktop: five originals, then looks adapted from popular
// editor themes. Each is the data a mod would pass to $.theme.set: colors through
// makeColors, plus a backdrop and a style. themes/iterm2.ts adds the iTerm2 Color Schemes group.

export type ThemeGroup = 'original' | 'editor' | 'ghostty'

export type ThemeDef = {
  id: string
  group: ThemeGroup
  name: string
  tagline: string
  notes: string[]
  input: Parameters<typeof makeColors>[0]
  backdrop?: ThemeBackdrop
  style?: ThemeStyle
}

// Contour rings around two hills, for the Trailhead ground.
const contours = (): string[] => {
  const hills = [
    { x: 78, y: 86, rings: 6, seed: 1 },
    { x: 188, y: 176, rings: 5, seed: 4 },
  ]

  return hills.flatMap(hill =>
    Array.from({ length: hill.rings }, (_, k) => {
      const r0 = 14 + k * 13
      const points = Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2
        const r = r0 * (1 + 0.16 * Math.sin(3 * a + k * 0.7 + hill.seed) + 0.08 * Math.sin(5 * a + hill.seed))
        return `${(hill.x + r * Math.cos(a)).toFixed(1)} ${(hill.y + r * Math.sin(a)).toFixed(1)}`
      })
      return `M${points.join('L')}Z`
    }),
  )
}

type Roles = { accent: string; danger: string; success: string; warning: string; pro: string }

// The makeColors input for an adapted theme. `code` names the code highlighting theme
// to pair with it; a surface that doesn't offer the name keeps its own. Surfaces run
// sidebar, chat, panels, menus; text runs primary, secondary, muted; git runs added,
// removed, modified.
const adapted = (
  label: string,
  code: string,
  roles: Roles,
  [s0, s1, s2, s3]: [string, string, string, string],
  [tp, ts, tm]: [string, string, string],
  [added, removed, modified]: [string, string, string],
): ThemeDef['input'] => ({
  label,
  only: 'dark',
  codeTheme: { dark: code },
  roles,
  dark: {
    gray: {
      anchors: {
        'surface-0': s0,
        'surface-1': s1,
        'surface-2': s2,
        'surface-3': s3,
        'text-primary': tp,
        'text-secondary': ts,
        'text-muted': tm,
      },
    },
    git: { added, removed, modified },
  },
})

const ORIGINALS: Omit<ThemeDef, 'group'>[] = [
  {
    id: 'night-lagoon',
    name: 'Night Lagoon',
    tagline: 'Anthracite grays and a deep teal accent, with a faint teal glow rising behind the chat.',
    notes: ['Still ground: a soft teal glow', 'Rounded teal-edged bubbles', 'Teal headings, code-font tool rows'],
    input: {
      label: 'Night Lagoon',
      only: 'dark',
      roles: { accent: '#80cbc4', danger: '#f07178', success: '#c3e88d', warning: '#ffcb6b', pro: '#c792ea' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#0f1113',
            'surface-1': '#141619',
            'surface-2': '#1b1e23',
            'surface-3': '#22252b',
            'text-primary': '#d0dee6',
            'text-secondary': '#a3b1b0',
            'text-muted': '#8f9a9f',
          },
        },
        git: { added: '#9dbb7a', removed: '#d47f89', modified: '#82aaff' },
      },
    },
    backdrop: { gradient: { shape: 'radial', stops: [{ at: 0, color: '#182528' }, { at: 1, color: '#141619' }] } },
    style: {
      Heading: { color: '#80cbc4' },
      UserMessage: { backgroundColor: '#1d2328', borderColor: '#2e4442', radius: 12, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#a3b1b0' },
    },
  },
  {
    id: 'midnight-library',
    name: 'Midnight Library',
    tagline: 'Walnut shelves and gilt lettering: large serif type, italic notes, a gold lattice in the dark wood.',
    notes: ['Still ground: a gold diamond lattice', 'Serif text at 17 points, italic gold headings', 'Your messages as italic cards'],
    input: {
      label: 'Midnight Library',
      only: 'dark',
      roles: { accent: '#d9b25e', danger: '#e0675a', success: '#9cbf6e', warning: '#f08a3c', pro: '#b08cd9' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#140e0c',
            'surface-1': '#1a1310',
            'surface-2': '#221915',
            'surface-3': '#2a201b',
            'text-primary': '#f3e6d3',
            'text-secondary': '#d1bfa6',
            'text-muted': '#a8957d',
          },
        },
        git: { added: '#9cbf6e', removed: '#e0675a', modified: '#d9b25e' },
      },
    },
    backdrop: {
      vector: { viewBox: 24, size: [30, 30], repeat: true, paths: [{ d: 'M12 0L24 12L12 24L0 12Z', strokeWidth: 1, color: '#2a1f14' }] },
    },
    style: {
      Text: { fontFamily: ['serif'], fontSize: 17, lineHeight: 28 },
      Heading: { fontFamily: ['serif'], fontWeight: 'semibold', italic: true, fontSize: 22, lineHeight: 30, color: '#d9b25e' },
      UserMessage: {
        fontFamily: ['serif'],
        italic: true,
        color: '#f3e6d3',
        backgroundColor: '#241a14',
        borderColor: '#6a5129',
        borderWidth: 1,
        radius: 2,
        paddingX: 20,
        paddingY: 14,
        shadow: { y: 4, blur: 14, color: '#00000080' },
      },
      AssistantMessage: { backgroundColor: '#1a1310f2', radius: 2, paddingX: 6, paddingY: 4 },
      ToolUse: { fontFamily: ['serif'], color: '#a8957d' },
    },
  },
  {
    id: 'blueprint',
    name: 'Blueprint',
    tagline: "A drafting table at night: cyanotype blue, a measured grid, and every reply framed like a drawing's title block.",
    notes: ['Still ground: a ruled drafting grid', 'Code font for prose, wide-tracked headings', 'Square framed boxes, no curves'],
    input: {
      label: 'Blueprint',
      only: 'dark',
      roles: { accent: '#7cc4ff', danger: '#ff7a7a', success: '#8ef0b0', warning: '#ffd166', pro: '#c3a6ff' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#0a1f3a',
            'surface-1': '#0c2442',
            'surface-2': '#0f2a4c',
            'surface-3': '#123055',
            'text-primary': '#f4f8ff',
            'text-secondary': '#cfe0f7',
            'text-muted': '#a9c3e6',
          },
        },
        git: { added: '#8ef0b0', removed: '#ff7a7a', modified: '#7cc4ff' },
      },
    },
    backdrop: {
      vector: {
        viewBox: 40,
        size: [40, 40],
        repeat: true,
        paths: [
          { d: 'M0 20H40M20 0V40', strokeWidth: 0.5, color: '#16365e' },
          { d: 'M0 0H40M0 0V40', strokeWidth: 1, color: '#1d4473' },
        ],
      },
    },
    style: {
      Text: { fontFamily: ['code'], fontSize: 14, lineHeight: 22 },
      Heading: { fontWeight: 'bold', letterSpacing: 3, color: '#ffffff' },
      UserMessage: {
        color: '#f4f8ff',
        backgroundColor: '#0c2442',
        borderColor: '#7cc4ff',
        borderWidth: 2,
        radius: 0,
        paddingX: 16,
        paddingY: 12,
      },
      AssistantMessage: { backgroundColor: '#0a1f3af2', borderColor: '#3f6fa3', borderWidth: 1, radius: 0, padding: 16 },
      ToolUse: { fontFamily: ['code'], color: '#7cc4ff', borderColor: '#3f6fa3', borderWidth: 1, radius: 0, paddingX: 8 },
    },
  },
  {
    id: 'aurora',
    name: 'Aurora',
    tagline: 'Northern lights rippling over a black ridge. Airy type, and bubbles that shift from green to violet.',
    notes: ['Moving scene: slow aurora curtains', 'Green-to-violet gradient bubbles', 'Light, wide-spaced text'],
    input: {
      label: 'Aurora',
      only: 'dark',
      roles: { accent: '#5df2b0', danger: '#ff7096', success: '#9bf27a', warning: '#f7d36b', pro: '#b18cff' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#060d12',
            'surface-1': '#0a131a',
            'surface-2': '#0f1b23',
            'surface-3': '#14222c',
            'text-primary': '#eaf7f5',
            'text-secondary': '#b7d3d0',
            'text-muted': '#8fb0ad',
          },
        },
        git: { added: '#9bf27a', removed: '#ff7096', modified: '#5df2b0' },
      },
    },
    backdrop: { scene: 'aurora', glass: { blur: 24, tint: '#0a131a', opacity: 0.62 } },
    style: {
      Text: { fontSize: 15, lineHeight: 25, letterSpacing: 0.2 },
      Heading: { fontWeight: 'medium', letterSpacing: 0.5, color: '#5df2b0' },
      UserMessage: {
        color: '#eaf7f5',
        backgroundColor: '#1b2e3a',
        fill: { gradient: { angle: 120, stops: ['#123b33', '#2b2050'] } },
        radius: 20,
        paddingX: 18,
        paddingY: 12,
      },
      AssistantMessage: { backgroundColor: '#0a131ad9', radius: 16, padding: 16 },
      ToolUse: { color: '#b7d3d0', backgroundColor: '#0f1b23', radius: 14, paddingX: 12 },
    },
  },
  {
    id: 'trailhead',
    name: 'Trailhead',
    tagline: 'A topo map by headlamp: contour lines in the dark forest green, trail-marker orange for what matters.',
    notes: ['Still ground: contour lines of two hills', 'Orange-edged bubbles with a pin corner', 'Monospace tool rows like map labels'],
    input: {
      label: 'Trailhead',
      only: 'dark',
      roles: { accent: '#f2a541', danger: '#ef6a5b', success: '#8fd16a', warning: '#f7dc6f', pro: '#7fb8e6' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#0c120e',
            'surface-1': '#111813',
            'surface-2': '#172019',
            'surface-3': '#1d271f',
            'text-primary': '#e9f0e4',
            'text-secondary': '#bfcdb8',
            'text-muted': '#95a68e',
          },
        },
        git: { added: '#8fd16a', removed: '#ef6a5b', modified: '#f2a541' },
      },
    },
    backdrop: { vector: { viewBox: 256, paths: contours().map(d => ({ d, strokeWidth: 1, color: '#22301f' })) } },
    style: {
      Text: { fontSize: 15, lineHeight: 24 },
      Heading: { fontWeight: 'bold', letterSpacing: 0.5, color: '#f2a541' },
      UserMessage: {
        color: '#e9f0e4',
        backgroundColor: '#1d271f',
        borderColor: '#f2a541',
        borderWidth: 2,
        radius: [4, 18, 18, 18],
        paddingX: 16,
        paddingY: 12,
      },
      AssistantMessage: { backgroundColor: '#111813f2', borderColor: '#2b3a2e', borderWidth: 1, radius: 6, padding: 14 },
      ToolUse: { fontFamily: ['mono'], color: '#bfcdb8', backgroundColor: '#172019', radius: 4, paddingX: 8 },
    },
  },
]

// Adapted from popular editor themes. Palettes come from each theme's own source;
// comment grays are brightened where the original is too dim for prose.
const EDITORS: Omit<ThemeDef, 'group'>[] = [
  {
    id: 'github-dark',
    name: 'GitHub Dark',
    tagline: "GitHub's near-black canvas and Primer blue: hairline gray borders, 6-pixel corners, nothing decorative.",
    notes: ['From GitHub Theme (Primer), 20.8M installs', 'Bordered boxes with Primer\'s 6px corners', 'Semibold white headings'],
    input: adapted(
      'GitHub Dark',
      'github-dark-default',
      { accent: '#2f81f7', danger: '#f85149', success: '#3fb950', warning: '#d29922', pro: '#a371f7' },
      ['#010409', '#0d1117', '#161b22', '#1c2128'],
      ['#e6edf3', '#c9d1d9', '#8d96a0'],
      ['#3fb950', '#f85149', '#d29922'],
    ),
    style: {
      Heading: { fontWeight: 'semibold', color: '#e6edf3' },
      UserMessage: { backgroundColor: '#161b22', borderColor: '#30363d', borderWidth: 1, radius: 6, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#8d96a0', backgroundColor: '#161b22', borderColor: '#30363d', borderWidth: 1, radius: 6, paddingX: 8 },
    },
  },
  {
    id: 'one-dark-pro',
    name: 'One Dark Pro',
    tagline: "Atom's gray-blue editor: soft syntax colors, a darker sidebar, and the One Dark blue for links and headings.",
    notes: ['From One Dark Pro (Binaryify), 13.0M installs', 'Classic One Dark red, green, gold, violet', 'Blue headings, square-ish bubbles'],
    input: adapted(
      'One Dark Pro',
      'one-dark-pro',
      { accent: '#61afef', danger: '#e06c75', success: '#98c379', warning: '#e5c07b', pro: '#c678dd' },
      ['#21252b', '#282c34', '#2c313c', '#323842'],
      ['#d7dae0', '#abb2bf', '#959ba6'],
      ['#98c379', '#e06c75', '#d19a66'],
    ),
    style: {
      Heading: { color: '#61afef' },
      UserMessage: { backgroundColor: '#323842', radius: 4, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#56b6c2' },
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    tagline: 'The slate-and-purple vampire: violet borders, pink headings, cyan tool rows, every color turned up.',
    notes: ['From Dracula (Zeno Rocha), 11.2M installs', 'Violet-edged bubbles, as Dracula draws its panels', 'Pink headings, cyan tool rows'],
    input: adapted(
      'Dracula',
      'dracula',
      { accent: '#bd93f9', danger: '#ff5555', success: '#50fa7b', warning: '#ffb86c', pro: '#ff79c6' },
      ['#21222c', '#282a36', '#343746', '#3a3c4e'],
      ['#f8f8f2', '#d6d8e6', '#a2acd6'],
      ['#50fa7b', '#ff5555', '#ffb86c'],
    ),
    style: {
      Heading: { fontWeight: 'bold', color: '#ff79c6' },
      UserMessage: { backgroundColor: '#343746', borderColor: '#bd93f9', borderWidth: 1, radius: 10, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#8be9fd' },
    },
  },
  {
    id: 'ayu-mirage',
    name: 'Ayu Mirage',
    tagline: 'Slate blue under a warm amber lamp: borderless panels, quiet grays, and amber for everything you act on.',
    notes: ['From Ayu (teabyii), 4.3M installs', 'Borderless panels, amber focus', 'Amber headings, sky-blue tool rows'],
    input: adapted(
      'Ayu Mirage',
      'ayu-mirage',
      { accent: '#ffcc66', danger: '#ff6666', success: '#87d96c', warning: '#ffa659', pro: '#dfbfff' },
      ['#1f2430', '#242936', '#2a3040', '#303747'],
      ['#e2ded3', '#cccac2', '#9aa3ae'],
      ['#87d96c', '#f28779', '#80bfff'],
    ),
    style: {
      Heading: { fontWeight: 'semibold', color: '#ffcc66' },
      UserMessage: { backgroundColor: '#2a3040', radius: 8, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#73d0ff' },
    },
  },
  {
    id: 'monokai',
    name: 'Monokai',
    tagline: 'The Sublime Text classic: olive-black ground, hot pink, lime, and lemon, with headings in Monokai yellow.',
    notes: ['From Monokai (Wimer Hazenberg), the original palette', 'Hot pink for errors, lime for success', 'Yellow headings, cyan tool rows'],
    input: adapted(
      'Monokai',
      'monokai',
      { accent: '#66d9ef', danger: '#f92672', success: '#a6e22e', warning: '#fd971f', pro: '#ae81ff' },
      ['#1e1f1c', '#272822', '#31322b', '#3e3d32'],
      ['#f8f8f2', '#cfcfc2', '#a8a28a'],
      ['#a6e22e', '#f92672', '#e6db74'],
    ),
    style: {
      Heading: { fontWeight: 'bold', color: '#e6db74' },
      UserMessage: { backgroundColor: '#3e3d32', radius: 4, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#66d9ef' },
    },
  },
  {
    id: 'night-owl',
    name: 'Night Owl',
    tagline: 'Deep navy for late nights, with the italics Night Owl is known for: italic violet headings and tool rows.',
    notes: ['From Night Owl (Sarah Drasner), 3.6M installs', 'Italic violet headings, as Night Owl sets keywords', 'Navy bubbles with a selection-blue edge, teal tool rows'],
    input: adapted(
      'Night Owl',
      'night-owl',
      { accent: '#82aaff', danger: '#ef5350', success: '#addb67', warning: '#ecc48d', pro: '#c792ea' },
      ['#010e1a', '#011627', '#0b2942', '#0e2d48'],
      ['#e2e8f2', '#d6deeb', '#9fb3c8'],
      ['#addb67', '#ef5350', '#82aaff'],
    ),
    style: {
      Heading: { italic: true, color: '#c792ea' },
      UserMessage: { backgroundColor: '#0b2942', borderColor: '#1d3b53', borderWidth: 1, radius: 12, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#7fdbca' },
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    tagline: 'Downtown Tokyo after the lights go out: indigo black, storm-blue panels, and a cool blue-violet glow.',
    notes: ['From Tokyo Night (enkia; folke for Neovim), 3.1M installs', 'Storm-blue bubbles with an indigo edge', 'Cyan tool rows on a darker strip'],
    input: adapted(
      'Tokyo Night',
      'tokyo-night',
      { accent: '#7aa2f7', danger: '#f7768e', success: '#9ece6a', warning: '#e0af68', pro: '#bb9af7' },
      ['#16161e', '#1a1b26', '#1f2335', '#24283b'],
      ['#c0caf5', '#a9b1d6', '#8a93bd'],
      ['#9ece6a', '#f7768e', '#7aa2f7'],
    ),
    style: {
      Heading: { color: '#7aa2f7' },
      UserMessage: { backgroundColor: '#1f2335', borderColor: '#3d59a1', borderWidth: 1, radius: 10, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#7dcfff', backgroundColor: '#16161e', radius: 6, paddingX: 8 },
    },
  },
  {
    id: 'synthwave-84',
    name: "SynthWave '84",
    tagline: "The neon of SynthWave '84, turned down to work in: a dusk gradient, one pink glow, cyan tool rows.",
    notes: ["From SynthWave '84 (Robb Owen), 2.6M installs", 'Still ground: a purple dusk gradient', 'The glow kept to your messages only'],
    input: adapted(
      "SynthWave '84",
      'synthwave-84',
      { accent: '#ff7edb', danger: '#fe4450', success: '#72f1b8', warning: '#fede5d', pro: '#36f9f6' },
      ['#171520', '#262335', '#2a2139', '#34294f'],
      ['#f4eeff', '#d4c8f0', '#aba6d0'],
      ['#72f1b8', '#fe4450', '#fede5d'],
    ),
    backdrop: { gradient: { angle: 180, stops: [{ at: 0, color: '#262335' }, { at: 1, color: '#2e1a40' }] } },
    style: {
      Heading: { fontWeight: 'bold', color: '#ff7edb' },
      UserMessage: {
        backgroundColor: '#2a2139',
        borderColor: '#ff7edb',
        borderWidth: 1,
        radius: 8,
        paddingX: 16,
        paddingY: 12,
        shadow: { blur: 16, color: '#ff7edb40' },
      },
      ToolUse: { fontFamily: ['code'], color: '#36f9f6' },
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    tagline: 'Soothing pastels on a soft purple-gray base: round bubbles, mauve headings, and nothing sharp.',
    notes: ['From Catppuccin Mocha, 1.5M installs', 'Mauve accent, its default', 'Round, borderless bubbles'],
    input: adapted(
      'Catppuccin Mocha',
      'catppuccin-mocha',
      { accent: '#cba6f7', danger: '#f38ba8', success: '#a6e3a1', warning: '#fab387', pro: '#89b4fa' },
      ['#181825', '#1e1e2e', '#313244', '#313244'],
      ['#cdd6f4', '#bac2de', '#a6adc8'],
      ['#a6e3a1', '#f38ba8', '#f9e2af'],
    ),
    style: {
      Heading: { color: '#cba6f7' },
      UserMessage: { backgroundColor: '#313244', radius: 16, paddingX: 18, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#94e2d5', backgroundColor: '#181825', radius: 10, paddingX: 10 },
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    tagline: 'An arctic, north-bluish palette: polar-night grays, frost-blue headings, and low-key aurora colors.',
    notes: ['From Nord (Arctic Ice Studio), 1.3M installs', 'Frost-blue headings and focus', 'Flat bubbles, no borders'],
    input: adapted(
      'Nord',
      'nord',
      { accent: '#88c0d0', danger: '#bf616a', success: '#a3be8c', warning: '#ebcb8b', pro: '#b48ead' },
      ['#242933', '#2e3440', '#3b4252', '#3f4758'],
      ['#eceff4', '#d8dee9', '#aab3c5'],
      ['#a3be8c', '#bf616a', '#ebcb8b'],
    ),
    style: {
      Heading: { color: '#88c0d0' },
      UserMessage: { backgroundColor: '#3b4252', radius: 6, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#81a1c1' },
    },
  },
  {
    id: 'gruvbox',
    name: 'Gruvbox',
    tagline: 'Retro groove: warm brown-black, cream text, and the earthy yellow, orange, and aqua of an old terminal.',
    notes: ['From Gruvbox (morhetz), 1.1M installs; 15.8k stars', 'Code-font headings in Gruvbox yellow', 'Chunky 2px borders, square corners'],
    input: adapted(
      'Gruvbox',
      'gruvbox-dark-medium',
      { accent: '#fabd2f', danger: '#fb4934', success: '#b8bb26', warning: '#fe8019', pro: '#d3869b' },
      ['#1d2021', '#282828', '#32302f', '#3c3836'],
      ['#ebdbb2', '#d5c4a1', '#a89984'],
      ['#b8bb26', '#fb4934', '#83a598'],
    ),
    style: {
      Heading: { fontFamily: ['code'], fontWeight: 'bold', color: '#fabd2f' },
      UserMessage: { backgroundColor: '#32302f', borderColor: '#504945', borderWidth: 2, radius: 2, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#8ec07c' },
    },
  },
  {
    id: 'kanagawa',
    name: 'Kanagawa',
    tagline: "Ink-wash neutrals after Hokusai's Great Wave: faint wave lines, washi-white text, crystal-blue accents.",
    notes: ['From Kanagawa (rebelot), 6.5k stars', 'Still ground: faint ink wave lines', 'Violet headings, autumn git colors'],
    input: adapted(
      'Kanagawa',
      'kanagawa-wave',
      { accent: '#7e9cd8', danger: '#e46876', success: '#98bb6c', warning: '#ff9e3b', pro: '#957fb8' },
      ['#16161d', '#1f1f28', '#2a2a37', '#363646'],
      ['#dcd7ba', '#c8c093', '#9e9b8e'],
      ['#76946a', '#c34043', '#dca561'],
    ),
    backdrop: {
      vector: { viewBox: 40, size: [48, 24], repeat: true, paths: [{ d: 'M0 10Q10 2 20 10T40 10', strokeWidth: 1, color: '#25252f' }] },
    },
    style: {
      Heading: { color: '#957fb8' },
      UserMessage: { backgroundColor: '#2a2a37', borderColor: '#54546d', borderWidth: 1, radius: [14, 14, 14, 4], paddingX: 16, paddingY: 12 },
      AssistantMessage: { backgroundColor: '#1f1f28ee', radius: 8, padding: 12 },
      ToolUse: { fontFamily: ['code'], color: '#7fb4ca' },
    },
  },
  {
    id: 'rose-pine',
    name: 'Rosé Pine',
    tagline: 'All natural pine, faux fur, and a bit of soho vibes: dusky mauve-navy, rose headings, foam-blue details.',
    notes: ['From Rosé Pine, 3.1k stars (Neovim)', 'Still ground: a dusk glow at the center', 'Rose headings, foam tool rows'],
    input: adapted(
      'Rosé Pine',
      'rose-pine',
      { accent: '#ebbcba', danger: '#eb6f92', success: '#9ccfd8', warning: '#f6c177', pro: '#c4a7e7' },
      ['#16141f', '#191724', '#1f1d2e', '#26233a'],
      ['#e0def4', '#c4c1dd', '#908caa'],
      ['#9ccfd8', '#eb6f92', '#ebbcba'],
    ),
    backdrop: { gradient: { shape: 'radial', stops: [{ at: 0, color: '#221f33' }, { at: 1, color: '#191724' }] } },
    style: {
      Heading: { color: '#ebbcba' },
      UserMessage: { backgroundColor: '#26233a', radius: 14, paddingX: 18, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#9ccfd8', backgroundColor: '#1f1d2e', radius: 8, paddingX: 8 },
    },
  },
  {
    id: 'everforest',
    name: 'Everforest',
    tagline: 'A green forest in soft light: gray-green ground, parchment text, and a calm leaf-green accent.',
    notes: ['From Everforest (sainnhe), 4.3k stars', 'Leaf-green headings and focus', 'Rounded moss bubbles'],
    input: adapted(
      'Everforest',
      'everforest-dark',
      { accent: '#a7c080', danger: '#e67e80', success: '#83c092', warning: '#dbbc7f', pro: '#d699b6' },
      ['#232a2e', '#2d353b', '#343f44', '#384247'],
      ['#ece2c8', '#d3c6aa', '#a6b0a0'],
      ['#a7c080', '#e67e80', '#7fbbb3'],
    ),
    style: {
      Heading: { color: '#a7c080' },
      UserMessage: { backgroundColor: '#3d484d', radius: 12, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#7fbbb3' },
    },
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    tagline: "Ethan Schoonover's precise teal-black: sixteen colors chosen by lightness, cyan headings, calm tool rows.",
    notes: ['From Solarized (Ethan Schoonover), the original palette', 'Text lifted one step for contrast', 'Cyan headings, square bubbles'],
    input: adapted(
      'Solarized Dark',
      'solarized-dark',
      { accent: '#268bd2', danger: '#dc322f', success: '#859900', warning: '#b58900', pro: '#6c71c4' },
      ['#00212b', '#002b36', '#073642', '#0a3d4a'],
      ['#eee8d5', '#b4c0c0', '#93a1a1'],
      ['#859900', '#dc322f', '#b58900'],
    ),
    style: {
      Heading: { fontWeight: 'semibold', color: '#2aa198' },
      UserMessage: { backgroundColor: '#073642', borderColor: '#586e75', borderWidth: 1, radius: 3, paddingX: 16, paddingY: 12 },
      ToolUse: { fontFamily: ['code'], color: '#93a1a1' },
    },
  },
]

export const THEMES: ThemeDef[] = [
  ...ORIGINALS.map(def => ({ ...def, group: 'original' as const })),
  ...EDITORS.map(def => ({ ...def, group: 'editor' as const })),
]
