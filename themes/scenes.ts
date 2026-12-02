// The moving scenes, one SVG each, as a Backdrop ui.render hook would draw them.
// Every class, keyframe and id carries its scene's prefix, so several can share a page.

const rand = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const n = (v: number) => v.toFixed(1)

const svg = (style: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><style>${style}</style>${body}</svg>`

const stars = (r: () => number, count: number, maxY: number, cls: string) =>
  Array.from({ length: count }, () => {
    const delay = n(r() * -6)
    return `<circle class="${cls}" style="animation-delay:${delay}s" cx="${n(r() * 1600)}" cy="${n(r() * maxY)}" r="${n(0.6 + r() * 1.4)}" fill="#ffffff"/>`
  }).join('')

const aurora = () => {
  const r = rand(53)
  const curtain = (dy: number, cls: string, grad: string) =>
    `<path class="${cls}" d="M0 ${300 + dy}C300 ${180 + dy} 600 ${380 + dy} 900 ${260 + dy}S1400 ${200 + dy} 1600 ${300 + dy}L1600 ${520 + dy}C1300 ${430 + dy} 1000 ${600 + dy} 700 ${480 + dy}S200 ${450 + dy} 0 ${540 + dy}Z" fill="url(#${grad})"/>`
  return svg(
    '.au-st{animation:au-tw 5s ease-in-out infinite alternate}@keyframes au-tw{from{opacity:.3}to{opacity:.9}}.au-a{transform-origin:800px 400px;animation:au-wave 22s ease-in-out infinite alternate}.au-b{transform-origin:800px 400px;animation:au-wave 28s ease-in-out infinite alternate-reverse}@keyframes au-wave{from{transform:translateX(-80px) scaleY(.9)}to{transform:translateX(80px) scaleY(1.12)}}',
    `<defs><linearGradient id="au-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03070b"/><stop offset=".6" stop-color="#07141b"/><stop offset="1" stop-color="#0a1d24"/></linearGradient><linearGradient id="au-g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b18cff" stop-opacity="0"/><stop offset=".55" stop-color="#5df2b0" stop-opacity=".5"/><stop offset="1" stop-color="#5df2b0" stop-opacity="0"/></linearGradient><linearGradient id="au-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5df2b0" stop-opacity="0"/><stop offset=".5" stop-color="#b18cff" stop-opacity=".35"/><stop offset="1" stop-color="#b18cff" stop-opacity="0"/></linearGradient></defs>` +
      `<rect width="1600" height="1000" fill="url(#au-bg)"/>${stars(r, 90, 700, 'au-st')}` +
      curtain(-60, 'au-a', 'au-g1') +
      curtain(40, 'au-b', 'au-g2') +
      curtain(-140, 'au-b', 'au-g1') +
      `<path d="M0 1000L0 800L160 720L300 790L460 690L640 780L820 700L1000 790L1180 710L1380 800L1600 740L1600 1000Z" fill="#050c10"/>` +
      `<path d="M0 1000L0 880L220 840L420 900L700 850L980 910L1260 860L1600 900L1600 1000Z" fill="#02060a"/>`,
  )
}

export const SCENES: Record<string, string> = {
  aurora: aurora(),
}
