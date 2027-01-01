// Languages as a solar system: the bigger the planet, the more code is written in it.
import { esc, frame, mix, n, random } from './svg.mjs'

const WIDTH = 480
const HEIGHT = 420
const [CX, CY] = [160, 246]
const SHORT = { Python: 'Py', TypeScript: 'TS', JavaScript: 'JS' }
// Each orbit gets its own kind of planet, so they differ by more than colour.
const LOOKS = ['moon', 'ring', 'bands', 'craters', 'plain']

function surface(look, r, color, id) {
  const [dark, light] = [mix(color, '#000000', 0.28), mix(color, '#ffffff', 0.3)]
  const globe = `<circle r="${n(r)}" fill="${color}"/>`
  const shade = `<circle r="${n(r)}" fill="url(#shade)"/>`
  if (look === 'bands' || look === 'moon') {
    const bands = [[-0.62, 0.2, light], [-0.12, 0.26, dark], [0.45, 0.2, light]].map(([y, h, c]) => `<rect x="${n(-r)}" y="${n(y * r)}" width="${n(r * 2)}" height="${n(h * r)}" fill="${c}" opacity=".55"/>`).join('')
    const moon = look === 'moon' ? `<g class="turn"><circle cx="${n(r + 8)}" r="2.6" fill="#dfeae6"/></g>` : ''
    return `${globe}<clipPath id="${id}"><circle r="${n(r)}"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(-12)">${bands}</g></g>${shade}${moon}`
  }
  if (look === 'craters') return `${globe}<g fill="${dark}" opacity=".6"><circle cx="${n(r * 0.35)}" cy="${n(-r * 0.3)}" r="${n(r * 0.2)}"/><circle cx="${n(-r * 0.4)}" cy="${n(r * 0.4)}" r="${n(r * 0.24)}"/></g>${shade}`
  if (look === 'ring') {
    const [a, b] = [n(r * 1.7), n(r * 0.5)]
    return `<g transform="rotate(-18)" fill="none" stroke="${light}" stroke-width="2.6"><path d="M-${a} 0A${a} ${b} 0 0 1 ${a} 0" opacity=".6"/></g>${globe}${shade}<g transform="rotate(-18)" fill="none" stroke="${light}" stroke-width="2.6"><path d="M-${a} 0A${a} ${b} 0 0 0 ${a} 0"/></g>`
  }
  return globe + shade
}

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
  if (theme.night) {
    for (let i = 0; i < 80; i++) {
      const twinkle = i % 4 ? '' : ` class="tw" style="animation-delay:-${n(rnd() * 4)}s"`
      stars += `<circle cx="${n(rnd() * WIDTH)}" cy="${n(78 + rnd() * (HEIGHT - 78))}" r="${n(0.5 + rnd() * 0.9)}" opacity="${n(0.2 + rnd() * 0.6)}"${twinkle}/>`
    }
  }

  let orbits = ''
  let worlds = ''
  planets.forEach((p, i) => {
    const [rx, ry] = [54 + i * 23, 40 + i * 20]
    const r = Math.max(5, 18 * Math.sqrt(p.share / planets[0].share))
    const seconds = 16 + i * 8
    const phase = (i * 0.37 + 0.1) % 1
    // x and y each swing back and forth a quarter turn apart, which traces the ellipse.
    // Size follows y, so planets grow as they come to the front.
    const x = -rx * Math.cos(phase * 2 * Math.PI)
    const lift = -Math.cos((phase + 0.25) * 2 * Math.PI)
    const timing = (offset) => `animation-duration:${seconds / 2}s;animation-delay:-${n((phase + offset) * seconds)}s`
    const text = SHORT[p.name] ?? p.name.slice(0, 4)
    const inside = r >= text.length * 3.8 + 2
    const label = inside ? 'y="4.5" class="on"' : `y="${n(-r - 6)}"`
    orbits += `<ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${theme.grid}" stroke-width="1.2" stroke-dasharray="2 4"/>`
    worlds += `<g class="x" transform="translate(${n(x)} 0)" style="--r:${rx}px;${timing(0)}"><g class="y" transform="translate(0 ${n(lift * ry)})" style="--r:${ry}px;${timing(0.25)}"><g class="z" transform="scale(${n(0.95 + lift * 0.2)})" style="${timing(0.25)}"><g transform="rotate(14)">${surface(LOOKS[i], r, p.color, `p${i}`)}<text ${label} text-anchor="middle" style="font-size:13px;font-weight:700">${esc(text)}</text></g></g></g></g>`
  })

  const most = planets[0]?.share ?? 1
  const rows = [...planets, ...(rest > 0.001 ? [{ name: 'Other', share: rest, color: theme.other }] : [])]
  const legend = rows.map((p, i) => `<g transform="translate(320 ${136 + i * 42})"><text class="s" style="font-weight:700">${esc(p.name)}</text><text class="s m" x="136" text-anchor="end">${esc(percent(p.share))}</text><rect y="8" width="136" height="6" rx="3" fill="${theme.grid}" opacity=".55"/><rect class="bar" y="8" width="${n(Math.max(6, (p.share / most) * 136))}" height="6" rx="3" fill="${p.color}"/></g>`).join('')

  return frame({
    width: WIDTH, height: HEIGHT, theme,
    title: 'CODE GALAXY',
    subtitle: 'bigger planet = more code in that language',
    label: `My languages by amount of code: ${planets.map((p) => `${p.name} ${percent(p.share)}`).join(', ')}.`,
    css: `.x,.y,.z{animation:x 10s cubic-bezier(.37,0,.63,1) infinite alternate}.y{animation-name:y}.z{animation-name:z}@keyframes x{from{transform:translateX(calc(var(--r)*-1))}to{transform:translateX(var(--r))}}@keyframes y{from{transform:translateY(calc(var(--r)*-1))}to{transform:translateY(var(--r))}}@keyframes z{from{transform:scale(.75)}to{transform:scale(1.15)}}
.on{fill:#fff;stroke:#000;stroke-opacity:.45;stroke-width:2.5px;paint-order:stroke}
.turn{animation:turn 5s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}
.sun{animation:glow 5s ease-in-out infinite}@keyframes glow{50%{opacity:.55}}
.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.1}}`,
    body: `<defs><radialGradient id="shade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
<radialGradient id="corona"><stop offset=".3" stop-color="${theme.accent}" stop-opacity=".55"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></radialGradient></defs>
<g fill="#e4fff6">${stars}</g><g transform="translate(${CX} ${CY}) rotate(-14)">${orbits}<circle class="sun" r="50" fill="url(#corona)"/><circle r="19" fill="${theme.accent}"/><circle r="19" fill="url(#shade)" opacity=".5"/><text y="5" text-anchor="middle" transform="rotate(14)" style="font-size:14px;font-weight:700;fill:${theme.night ? '#06281b' : '#fff'}">&lt;/&gt;</text>${worlds}</g>${legend}`,
  })
}
