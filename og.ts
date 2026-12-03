// Renders the Open Graph card, site/og.png, from site/og-card.html and the theme data the build
// inlined into site/index.html. It runs in the Firefox and Playwright under
// ~/.claude/dotfiles/playwright and loads Geist from Google Fonts, so it needs the network.
// Run `bun run build` first, then commit site/og.png.
const here = import.meta.dir
const home = process.env.HOME

const index = Bun.file(`${here}/site/index.html`)
if (!(await index.exists())) {
  console.error('site/index.html is missing; run `bun run build` first')
  process.exit(1)
}
const data = (await index.text()).match(/window\.THEMES = (\[.*?\]);\n<\/script>/s)
const template = await Bun.file(`${here}/site/og-card.html`).text()
const marker = '/*THEMES*/[]'
if (!data || !template.includes(marker)) {
  console.error('site/index.html has no theme data or site/og-card.html has no ' + marker)
  process.exit(1)
}

process.env.PLAYWRIGHT_BROWSERS_PATH = `${home}/.claude/dotfiles/playwright/browsers`
const { firefox } = await import(`${home}/.claude/dotfiles/playwright/node_modules/playwright/index.mjs`)
const browser = await firefox.launch({ executablePath: `${home}/.claude/dotfiles/playwright/firefox/firefox` })
const page = await browser.newPage({ viewport: { width: 1280, height: 640 } })
const errors: string[] = []
page.on('pageerror', (e: Error) => errors.push(e.message))
await page.setContent(template.replace(marker, data[1]), { waitUntil: 'networkidle' })
const geist = await page.evaluate(async () => {
  await document.fonts.ready
  return document.fonts.check('800 60px Geist')
})
if (errors.length > 0 || !geist) {
  console.error(errors.length > 0 ? errors.join('\n') : 'Geist did not load; the card would fall back to the system font')
  await browser.close()
  process.exit(1)
}
await page.screenshot({ path: `${here}/site/og.png` })
await browser.close()
console.log('Wrote site/og.png')
