# Claude Theme Lab

Themes for the Code tab of the Claude desktop app, a site to preview them, and a mod that switches between them.

**Try the Theme Lab:** https://rvanhorn.github.io/claude-theme-lab/

The Theme Lab shows each of its 747 themes on a drawn desktop window: a conversation, a diff, and a code file. Twenty are hand-made; the other 727 come from the [iTerm2 Color Schemes](https://github.com/mbadolato/iTerm2-Color-Schemes) collection.

Pick a theme, press **Use This Theme**, and paste the copied `/look` command into a session. To change a theme's colors first, press **Customize**; once you edit them, the button reads **Copy Save Command** and copies a `/look save` command that saves your colors as a custom theme and applies them.

## Add the mod to get the `/look` command

The `theme-lab` mod adds the `/look` command to Claude Code. Install it from a terminal:

```sh
claude plugin marketplace add rvanhorn/claude-theme-lab
claude plugin install theme-lab@claude-themes
```

Then start a new session in the desktop app's Code tab.

- `/look <id>` sets a theme, such as `/look night-lagoon`, and new sessions start in it. A hand-made theme's id is its name, such as `tokyo-night`; an imported one's is `ghostty-<name>`, such as `ghostty-carbonfox`.
- `/look` opens the Theme Lab in your browser, or gives its link when it can't. It hands the Theme Lab your custom themes, which it lists under the **Custom** source.
- `/look off` returns to the app's own look, here and in new sessions.
- `/look save <json>` saves a custom theme and sets it. The Theme Lab copies this command for you. A custom theme's id is `custom-<name>`, such as `custom-night-shift`.
- `/look delete <id>` deletes a custom theme. If it is the current theme, the app's own look comes back.

An unknown id changes nothing and lists the themes. A save that isn't valid JSON, or whose colors Desktop won't paint, saves nothing and says why.

To get new themes later:

```sh
claude plugin marketplace update claude-themes
claude plugin update theme-lab@claude-themes
```

## Run the Theme Lab locally with Bun

You need [Bun](https://bun.sh).

```sh
git clone https://github.com/rvanhorn/claude-theme-lab.git
cd claude-theme-lab
bun run lab
```

`bun run lab` builds `site/index.html` and opens it in your browser. The page is one self-contained file, so it needs no server. `lab` opens the page with the macOS `open` command; on Linux or Windows, run `bun run build` and open `site/index.html` yourself.

## Develop: edit the sources, then build and check

- `themes/themes.ts` holds the hand-made themes: colors for `makeColors`, a backdrop, and message styles.
- `themes/scenes.ts` holds the drawn backdrop scenes that hand-made themes name.
- `themes/import-iterm2.ts` downloads the Ghostty-format themes from the iTerm2 Color Schemes repository on GitHub into `themes/iterm2.json`; `themes/iterm2.ts` converts them into themes. To pick up new themes, run `bun themes/import-iterm2.ts`, then `bun run build`. The import needs git; the build reads only the JSON, so it runs offline.
- `site/template.html` is the Theme Lab page. The build inlines the themes into `site/index.html`.
- `mod/` is the `theme-lab` mod. The build writes its themes to `mod/hooks/looks.gen.ts`; commit that file with the theme change.
- `makeColors` has two identical copies: `themes/make-colors.js` for the build and `mod/hooks/make-colors.js` for the mod, each with its `.d.ts`. Change both together.

The build drops an imported theme that Desktop would refuse to paint, and stops on a hand-made one.

```sh
bun install
bun run build
bun run check
```

`check` builds, type-checks the themes and the mod, validates the mod, and runs its tests.

### Point the type-checks at the engine's type file

`tsconfig.json` and `tsconfig.mod.json` both include the engine's type file, `claude-code.d.ts`, by its full path. That path changes each time Claude Code restarts, so `bun run check` then fails with `Cannot find module 'claude-code'`. To fix it, ask Claude in a session to load the plugin-authoring skill. The skill names the new path, which ends in `plugin-authoring/types/claude-code.d.ts`. Put that path in the `include` list of both files.

### Try a local change to the mod

Add this folder as the marketplace instead:

```sh
claude plugin marketplace add ./
claude plugin install theme-lab@claude-themes
```

After a change, raise the version in `mod/.claude-plugin/plugin.json`, run `bun run build`, then `claude plugin marketplace update claude-themes` and `claude plugin update theme-lab@claude-themes`. The update skips a plugin whose version hasn't changed.

### Publish through GitHub Pages

Each push to `main` builds the site and deploys it to GitHub Pages. A pull request to `main` runs the same build without deploying. Both fail when the committed `mod/hooks/looks.gen.ts` doesn't match what the build writes.

## License

MIT. See [LICENSE](LICENSE).
