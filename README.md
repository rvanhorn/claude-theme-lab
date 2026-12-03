# Claude Theme Lab

Themes for the Code tab of the Claude desktop app, a site to preview them, and a mod that switches between them.

**Try the Theme Lab:** https://rvanhorn.github.io/claude-theme-lab/

The Theme Lab shows each of its 656 themes on a drawn desktop window: a conversation, a diff, and a code file. Pick a theme, press **Use This Theme**, and paste the copied `/look` command into a session.

## Add the mod

The `theme-lab` mod adds the `/look` command to Claude Code. Install it from a terminal:

```sh
claude plugin marketplace add rvanhorn/claude-theme-lab
claude plugin install theme-lab@claude-themes
```

Then start a new session in the desktop app's Code tab.

- `/look <id>` sets a theme, such as `/look night-lagoon`, and new sessions start in it.
- `/look` opens the Theme Lab in your browser.
- `/look off` returns to the app's own look.

To get new themes later:

```sh
claude plugin marketplace update claude-themes
claude plugin update theme-lab@claude-themes
```

## Run the Theme Lab locally

You need [Bun](https://bun.sh).

```sh
git clone https://github.com/rvanhorn/claude-theme-lab.git
cd claude-theme-lab
bun run lab
```

`bun run lab` builds `site/index.html` and opens it in your browser. The page is one self-contained file, so it needs no server. On Linux, run `bun run build` and open `site/index.html` yourself.

## Develop

- `themes/themes.ts` holds the hand-made themes: colors for `makeColors`, a backdrop, and message styles.
- `themes/import-ghostty.ts` reads the iTerm2 Color Schemes that Ghostty bundles into `themes/iterm2.json`; `themes/iterm2.ts` converts them into themes. Run `bun themes/import-ghostty.ts` after a Ghostty update, then `bun run build`.
- `site/template.html` is the Theme Lab page. The build inlines the themes into `site/index.html`.
- `mod/` is the `theme-lab` mod. The build writes its themes to `mod/hooks/looks.gen.ts`; commit that file with the theme change.

```sh
bun install
bun run build
bun run check
```

`check` builds, type-checks the themes and the mod, validates the mod, and runs its tests.

`tsconfig.json` and `tsconfig.mod.json` name the engine's type file by the path the plugin-authoring skill wrote it to. Update that path after a Claude Code update.

To try a local change to the mod, add this folder as the marketplace instead:

```sh
claude plugin marketplace add ./
claude plugin install theme-lab@claude-themes
```

After a change, raise the version in `mod/.claude-plugin/plugin.json`, run `bun run build`, then `claude plugin marketplace update claude-themes` and `claude plugin update theme-lab@claude-themes`. The update skips a plugin whose version hasn't changed.

Each push to `main` builds the site and deploys it to GitHub Pages.

## License

MIT. See [LICENSE](LICENSE).
