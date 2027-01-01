// A security-style radar: each blip is a repo, and the closer it is to the centre, the fresher the last push.
import { esc, frame, n, niceDate } from './svg.mjs'

const WIDTH = 480
const HEIGHT = 420
const [CX, CY, R] = [240, 236, 142]
const TURN = 7 // seconds per sweep
const RINGS = [[7, '1 week'], [30, '1 month'], [90, '3 months'], [365, '1 year']]
const point = (angle, r) => [CX + r * Math.sin((angle * Math.PI) / 180), CY - r * Math.cos((angle * Math.PI) / 180)]

function distance(days) {
  let from = 0
  for (const [i, [to]] of RINGS.entries()) {
    if (days <= to) return ((i + Math.max(i ? 0.12 : 0.5, (days - from) / (to - from)) * 0.88) / RINGS.length) * R
    from = to
  }
  return R
}

// Spreads the blips around the dial, then puts each name in the first free spot beside its blip.
function layout(repos, now, start) {
  const blips = repos.map((repo, i) => {
    const angle = (i * 360) / repos.length + start
    const [x, y] = point(angle, distance((new Date(now) - new Date(repo.pushed)) / 864e5))
    return { name: repo.name.length > 18 ? `${repo.name.slice(0, 17)}…` : repo.name, angle, x, y }
  })
  const taken = blips.map(({ x, y }) => [x - 7, y - 7, x + 7, y + 7])
  RINGS.forEach(([, text], i) => {
    const y = CY + ((i + 1) / RINGS.length) * R
    taken.push([CX - text.length * 3.7, y - 15, CX + text.length * 3.7, y - 1])
  })
  for (const b of blips) {
    const w = b.name.length * 8
    const spots = [[b.x + 10, b.y + 4], [b.x - 10 - w, b.y + 4], [b.x - w / 2, b.y - 11], [b.x - w / 2, b.y + 20], [b.x + 8, b.y - 9], [b.x + 8, b.y + 17], [b.x - 8 - w, b.y - 9], [b.x - 8 - w, b.y + 17]]
    if (b.x < CX) [spots[0], spots[1]] = [spots[1], spots[0]]
    const box = ([x, y]) => [x - 2, y - 11, x + w + 2, y + 4]
    b.spot = spots.find((s) => {
      const [x0, y0, x1, y1] = box(s)
      return x0 > 8 && x1 < WIDTH - 8 && y0 > 76 && y1 < HEIGHT - 32 && !taken.some((t) => x0 < t[2] && x1 > t[0] && y0 < t[3] && y1 > t[1])
    })
    if (b.spot) taken.push(box(b.spot))
  }
  return blips
}

export function radar({ repos, now }, theme) {
  const recent = [...repos].sort((a, b) => b.pushed.localeCompare(a.pushed)).slice(0, 12)
    .sort((a, b) => a.created.localeCompare(b.created))
  // Turn the dial a little at a time and keep the position where the most names fit.
  const unnamed = (blips) => blips.filter((b) => !b.spot).length
  let blips = layout(recent, now, 18)
  for (let start = 0; start < 360 / recent.length && unnamed(blips); start += 2) {
    const next = layout(recent, now, start)
    if (unnamed(next) < unnamed(blips)) blips = next
  }

  const rings = RINGS.map(([, text], i) => {
    const r = ((i + 1) / RINGS.length) * R
    return `<circle cx="${CX}" cy="${CY}" r="${n(r)}" fill="none" stroke="${theme.grid}"/><text class="m" x="${CX}" y="${n(CY + r - 4)}" text-anchor="middle" style="font-size:12px">${text}</text>`
  }).join('')
  let sweep = ''
  for (let i = 0; i < 20; i++) {
    const [a, b] = [point(-i * 3, R), point(-(i + 1) * 3 - 0.3, R)]
    sweep += `<path d="M${CX} ${CY}L${a.map(n).join(' ')}A${R} ${R} 0 0 0 ${b.map(n).join(' ')}Z" opacity="${n((0.42 * (20 - i)) / 20 * 10) / 10}"/>`
  }
  const dots = blips.map((b) => `<g><circle class="ping" cx="${n(b.x)}" cy="${n(b.y)}" r="5" fill="none" stroke="${theme.accent}" stroke-width="1.5" style="animation-delay:${n((b.angle / 360) * TURN - TURN)}s"/><circle cx="${n(b.x)}" cy="${n(b.y)}" r="4.5" fill="${theme.accent}" stroke="${theme.sky[1]}" stroke-width="1.5"/>${b.spot ? `<text x="${n(b.spot[0])}" y="${n(b.spot[1])}" style="font-size:13px;font-weight:700">${esc(b.name)}</text>` : ''}</g>`).join('')

  // The rim: a small tick every 5 degrees and a longer one every 30.
  let ticks = ''
  for (let a = 0; a < 360; a += 5) {
    const [[x0, y0], [x1, y1]] = [point(a, R + 3), point(a, R + (a % 30 ? 6 : 11))]
    ticks += `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`
  }
  const newest = recent.reduce((a, b) => (b.pushed > a.pushed ? b : a))
  const status = `<circle class="live" cx="33" cy="${HEIGHT - 23}" r="4.5" fill="${theme.accent}"/><text class="s" x="46" y="${HEIGHT - 18}">Latest push: ${esc(newest.name)}, ${niceDate(newest.pushed)}</text>`

  return frame({
    width: WIDTH, height: HEIGHT, theme,
    title: 'PROJECT RADAR',
    subtitle: 'closer to the centre = pushed more recently',
    label: `Radar of my repositories by last push: ${blips.map((b) => b.name).join(', ')}.`,
    css: `.sweep{transform-origin:${CX}px ${CY}px;animation:spin ${TURN}s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.ping{transform-box:fill-box;transform-origin:center;opacity:0;animation:ping ${TURN}s ease-out infinite}
.live{animation:live 2s ease-in-out infinite}@keyframes live{50%{opacity:.25}}
@keyframes ping{0%{transform:scale(1);opacity:1}28%,100%{transform:scale(3.4);opacity:0}}`,
    body: `<circle cx="${CX}" cy="${CY}" r="${R}" fill="${theme.accent}" opacity=".05"/><path d="M${CX - R} ${CY}h${R * 2}M${CX} ${CY - R}v${R * 2}" stroke="${theme.grid}"/><path d="${ticks}" stroke="${theme.accent}" stroke-width="1.2" opacity=".6"/><g class="sweep" fill="${theme.accent}">${sweep}</g>${rings}${dots}${status}`,
  })
}
