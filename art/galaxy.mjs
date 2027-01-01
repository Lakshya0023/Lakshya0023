// Languages as a solar system: the bigger the planet, the more code is written in it.
import { frame, n, esc, random } from './svg.mjs'

const WIDTH = 480
const HEIGHT = 390
const [CX, CY] = [164, 230]
const SHORT = { Python: 'Py', TypeScript: 'TS', JavaScript: 'JS', HTML: 'HTML', CSS: 'CSS', Java: 'Java', 'C++': 'C++' }

export function galaxy({ repos }, theme) {
  const bytes = {}
  for (const repo of repos) for (const [name, size] of Object.entries(repo.languages)) bytes[name] = (bytes[name] ?? 0) + size
  const total = Object.values(bytes).reduce((a, b) => a + b, 0)
  const spare = [...theme.spare]
  const ranked = Object.entries(bytes).sort((a, b) => b[1] - a[1])
  const planets = ranked.slice(0, 5).map(([name, size]) => ({ name, share: size / total, color: theme.langs[name] ?? spare.shift() ?? theme.other }))
  const rest = 1 - planets.reduce((sum, p) => sum + p.share, 0)
  const percent = (share) => (share < 0.01 ? '<1%' : `${Math.round(share * 100)}%`)

  const rnd = random('galaxy')
  let stars = ''
  if (theme.night) for (let i = 0; i < 55; i++) stars += `<circle cx="${n(rnd() * WIDTH)}" cy="${n(75 + rnd() * (HEIGHT - 75))}" r="${n(0.5 + rnd() * 0.8)}" opacity="${n(0.2 + rnd() * 0.6)}"/>`

  let orbits = ''
  let worlds = ''
  planets.forEach((p, i) => {
    const [rx, ry] = [50 + i * 25, 36 + i * 19]
    const r = Math.max(4.5, 16 * Math.sqrt(p.share / planets[0].share))
    const seconds = 14 + i * 7
    const phase = (i * 0.37 + 0.1) % 1
    // x and y each swing back and forth a quarter turn apart, which traces the ellipse.
    const x = -rx * Math.cos(phase * 2 * Math.PI)
    const y = -ry * Math.cos((phase + 0.25) * 2 * Math.PI)
    const swing = `animation-duration:${seconds / 2}s;animation-delay:-${n(phase * seconds)}s`
    const lift = `animation-duration:${seconds / 2}s;animation-delay:-${n((phase + 0.25) * seconds)}s`
    const text = SHORT[p.name] ?? p.name.slice(0, 4)
    const inside = r >= text.length * 3.8 + 2
    orbits += `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${theme.grid}" stroke-dasharray="2 4"/>`
    worlds += `<g class="x" transform="translate(${n(x)} 0)" style="--r:${rx}px;${swing}"><g class="y" transform="translate(0 ${n(y)})" style="--r:${ry}px;${lift}"><g transform="rotate(14)"><circle r="${n(r)}" fill="${p.color}"/><circle r="${n(r)}" fill="url(#shade)"/><text y="${inside ? 4.5 : n(-r - 5)}" text-anchor="middle" style="font-size:12px;font-weight:700${inside ? ';fill:#fff' : ''}">${esc(text)}</text></g></g></g>`
  })

  const legend = [...planets, ...(rest > 0.001 ? [{ name: 'Other', share: rest, color: theme.other }] : [])]
    .map((p, i) => `<g transform="translate(330 ${150 + i * 30})"><circle cx="5" cy="-4" r="5" fill="${p.color}"/><text class="s" x="18">${esc(p.name)}</text><text class="s m" x="130" text-anchor="end">${percent(p.share)}</text></g>`).join('')

  return frame({
    width: WIDTH, height: HEIGHT, theme,
    title: 'CODE GALAXY',
    subtitle: 'bigger planet = more code in that language',
    label: `My languages by amount of code: ${planets.map((p) => `${p.name} ${percent(p.share)}`).join(', ')}.`,
    css: `.x,.y{animation:x 10s cubic-bezier(.37,0,.63,1) infinite alternate}.y{animation-name:y}@keyframes x{from{transform:translateX(calc(var(--r)*-1))}to{transform:translateX(var(--r))}}@keyframes y{from{transform:translateY(calc(var(--r)*-1))}to{transform:translateY(var(--r))}}
.sun{animation:glow 5s ease-in-out infinite}@keyframes glow{50%{opacity:.12}}`,
    body: `<defs><radialGradient id="shade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></radialGradient></defs>
<g fill="#dff">${stars}</g><g transform="translate(${CX} ${CY}) rotate(-14)">${orbits}<circle class="sun" r="32" fill="${theme.accent}" opacity=".28"/><circle r="19" fill="${theme.accent}"/><text y="5" text-anchor="middle" transform="rotate(14)" style="font-size:14px;font-weight:700;fill:${theme.night ? '#06281b' : '#fff'}">&lt;/&gt;</text>${worlds}</g>${legend}`,
  })
}
