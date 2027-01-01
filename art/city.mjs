// The contribution graph as a city on the water: every day is a plot, every contribution is a floor.
import { BANNER, WEEKS } from './config.mjs'
import { esc, frame, mix, monthName, n, niceDate, poly, random } from './svg.mjs'

const WIDTH = 960
const HEIGHT = 574
const MAX_HEIGHT = 175 // tallest building, in pixels. Has to fit above the far left corner, where old weeks end up.
const QUAY = 25 // height of the harbour wall
const U = [720 / WEEKS, 120 / WEEKS] // one week along the street
const V = [-21, 14.5] // one day across it
const ORIGIN = [208, 218]
const EDGE = [-0.35, WEEKS + 0.35, -0.35, 8.3] // where the land ends: first week, last week, first day, last day
const at = (week, day, up = 0) => [ORIGIN[0] + week * U[0] + day * V[0], ORIGIN[1] + week * U[1] + day * V[1] - up]
const tile = (w0, w1, d0, d1, up = 0) => poly([at(w0, d0, up), at(w1, d0, up), at(w1, d1, up), at(w0, d1, up)])
const leftWall = (w0, w1, d1, low, high) => poly([at(w0, d1, low), at(w1, d1, low), at(w1, d1, high), at(w0, d1, high)])
const rightWall = (w1, d0, d1, low, high) => poly([at(w1, d1, low), at(w1, d0, low), at(w1, d0, high), at(w1, d1, high)])
const box = (w0, w1, d0, d1, low, high, [roof, left, right]) =>
  `<path fill="${left}" d="${leftWall(w0, w1, d1, low, high)}"/><path fill="${right}" d="${rightWall(w1, d0, d1, low, high)}"/><path fill="${roof}" d="${tile(w0, w1, d0, d1, high)}"/>`
const disc = (week, day, size, up = 0) => poly(Array.from({ length: 16 }, (_, i) => at(week + size * Math.cos((i * Math.PI) / 8), day + size * 1.35 * Math.sin((i * Math.PI) / 8), up)))

function stats(days) {
  let run = 0
  let streak = 0
  for (const d of days) streak = Math.max(streak, (run = d.count ? run + 1 : 0))
  return { total: days.reduce((sum, d) => sum + d.count, 0), active: days.filter((d) => d.count).length, streak }
}

// ---------- sky and water ----------

function aurora(theme) {
  return theme.aurora.map((color, k) => {
    let rays = ''
    for (let step = 0; step < 112; step++) {
      const i = step * 0.41
      const wave = Math.sin(i * 0.21 + k * 2) * 22 + Math.sin(i * 0.53 + k) * 7
      const tall = 88 + Math.sin(i * 0.7 + k * 3) * 24
      rays += `<rect x="${step * 9 - 30}" y="${n(28 + k * 46 + wave)}" width="27" height="${n(tall)}" fill="url(#ray${k})" opacity="${n(0.5 + 0.5 * Math.sin(i * 0.33 + k * 2.4))}"/>`
    }
    return `<linearGradient id="ray${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset=".78" stop-color="${color}" stop-opacity=".12"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient><g class="aurora" style="animation-delay:-${k * 6}s">${rays}</g>`
  }).join('')
}

function sky(theme) {
  const rnd = random('sky')
  if (!theme.night) {
    const cloud = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud" style="animation-duration:${t}s"><path d="M0 20a14 14 0 0 1 4-27 22 22 0 0 1 41-6 17 17 0 0 1 25 12 11 11 0 0 1 2 21Z" fill="#fff" opacity=".92"/></g></g>`
    return `<circle cx="640" cy="92" r="62" fill="#ffe28a" opacity=".35"/><circle cx="640" cy="92" r="36" fill="#ffcf3f"/>${cloud(430, 122, 1.25, 26)}${cloud(700, 138, 0.9, 34)}${cloud(90, 150, 0.95, 30)}${cloud(820, 48, 0.8, 38)}`
  }
  let stars = ''
  for (let i = 0; i < 95; i++) {
    const twinkle = i % 5 === 0 ? ` class="tw" style="animation-delay:-${n(rnd() * 4)}s"` : ''
    stars += `<circle cx="${n(rnd() * WIDTH)}" cy="${n(rnd() * 270)}" r="${n(0.5 + rnd())}" opacity="${n(0.3 + rnd() * 0.6)}"${twinkle}/>`
  }
  return `<g fill="#e4fff6">${stars}</g>${aurora(theme)}
<radialGradient id="halo"><stop offset=".3" stop-color="#eafff5" stop-opacity=".4"/><stop offset="1" stop-color="#eafff5" stop-opacity="0"/></radialGradient>
<circle cx="640" cy="92" r="98" fill="url(#halo)"/><circle cx="640" cy="92" r="40" fill="#eef9f2"/><g fill="#cbdfd6"><circle cx="626" cy="80" r="8"/><circle cx="653" cy="102" r="11"/><circle cx="650" cy="74" r="4.5"/><circle cx="630" cy="108" r="5"/></g>
<path class="shoot" d="M0 0l-80-30" stroke="#eafff5" stroke-width="1.8" stroke-linecap="round"/>`
}

function plane(theme) {
  if (!BANNER) return ''
  const long = BANNER.length * 9 + 26
  return `<g class="plane"><g transform="translate(0 46)"><path d="M-22 1H-34M-34 1L-42-11M-34 1L-42 13" stroke="${theme.muted}" fill="none"/>
<path d="M-42-13h${-long}l9 13l-9 13h${long}Z" fill="${theme.night ? '#0c2b26' : '#fff'}" stroke="${theme.accent}" stroke-width="1.5"/><text x="${n(-42 - long / 2 + 4)}" y="5" text-anchor="middle" style="font-size:15px;font-weight:700">${esc(BANNER)}</text>
<path d="M-22-2L-27-13h6l7 9h20q12 0 15 5-3 5-15 5h-24q-8 0-10-9Z" fill="${theme.plane}"/><path d="M-4 2h12l-9 10h-6Z" fill="${theme.muted}"/><path d="M6-4h7q4 1 6 4H6Z" fill="#7cc8ea"/><circle class="beacon" cx="-25" cy="-13" r="2" fill="#ff5a5f"/></g></g>`
}

// Height on screen where the harbour wall meets the water, for a given x.
function waterline(x) {
  const [left, front, right] = [at(EDGE[0], EDGE[3]), at(EDGE[1], EDGE[3]), at(EDGE[1], EDGE[2])]
  const [a, b] = x < front[0] ? [left, front] : [front, right]
  return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]) + QUAY
}

function water(theme, towers) {
  const rnd = random('water')
  let ripples = ''
  for (let i = 0; i < 64; i++) {
    const x = rnd() * WIDTH
    const y = Math.min(waterline(Math.max(20, Math.min(930, x))) + 8 + rnd() * 150, HEIGHT - 6)
    if (x < 560 && y > 405) continue // keep the text clear
    ripples += `<path d="M${n(x)} ${n(y)}h${n(10 + rnd() * 26)}"${i % 3 ? '' : ` class="tw" style="animation-delay:-${n(rnd() * 4)}s"`}/>`
  }
  const shine = towers.map(({ x, up }, i) => {
    const y = waterline(x) + 2
    const limit = x < 310 ? 412 : x < 560 ? 468 : HEIGHT // stop above the title and the numbers
    const long = Math.max(0, Math.min(10 + up * 0.24, limit - y))
    return `<g class="tw" style="animation-delay:-${(i * 7) % 40 / 10}s" stroke="${theme.night ? theme.lit[i % 2] : '#fff'}" stroke-width="13" stroke-dasharray="1.6 3.4"><path d="M${n(x)} ${n(y)}v${n(long * 0.5)}" opacity=".42"/><path d="M${n(x)} ${n(y + long * 0.5)}v${n(long * 0.5)}" opacity=".18"/></g>`
  }).join('')
  const light = theme.night ? '<circle cx="2" cy="-15" r="9" fill="#ffe08a" opacity=".25"/>' : ''
  return `<g stroke="${theme.ripple}" stroke-width="1.3" stroke-linecap="round" opacity="${theme.night ? 0.22 : 0.6}">${ripples}</g>${shine}
<g class="boat"><g transform="translate(852 528)">${light}<path d="M-26 0h56l-9 12h-40Z" fill="${theme.night ? '#d9e8e2' : '#fff'}"/><path d="M-24 3h51l-2 3h-47Z" fill="${theme.accent}"/><path d="M-14-9h30v9h-30Z" fill="${theme.night ? '#9fb8ae' : '#dbe7e2'}"/><path d="M-10-6h5v4h-5ZM-2-6h5v4h-5ZM6-6h5v4h-5Z" fill="${theme.night ? '#ffe08a' : '#5aa9d6'}"/><path d="M2-9v-7" stroke="${theme.muted}" stroke-width="1.5"/><circle cx="2" cy="-16" r="1.8" fill="#ffe08a"/><path d="M-20 15h44M-12 19h28" stroke="${theme.ripple}" stroke-width="1.3" opacity=".6"/></g></g>`
}

// ---------- land ----------

function ground(theme) {
  const [w0, w1, d0, d1] = EDGE
  const lane = (day) => `M${at(w0, day).map(n).join(' ')}L${at(w1, day).map(n).join(' ')}`
  let lamps = ''
  for (let w = 1; w < WEEKS; w += 2) {
    const [x, y] = at(w, 7.07)
    lamps += `${theme.night ? `<circle cx="${n(x)}" cy="${n(y - 9)}" r="15" fill="url(#lamp)"/>` : ''}<path d="M${n(x)} ${n(y)}v-9" stroke="${theme.muted}" stroke-width="1.2"/><circle cx="${n(x)}" cy="${n(y - 10)}" r="1.9" fill="${theme.night ? '#fff0bd' : '#fff'}"/>`
  }
  return {
    land: `<radialGradient id="lamp"><stop offset="0" stop-color="#ffe08a" stop-opacity=".5"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<path fill="${theme.slab[1]}" d="${leftWall(w0, w1, d1, -QUAY, 0)}"/><path fill="${theme.slab[2]}" d="${rightWall(w1, d0, d1, -QUAY, 0)}"/><path fill="${theme.slab[0]}" d="${tile(w0, w1, d0, d1)}"/>
<path d="M${at(w0, d1).map(n).join(' ')}L${at(w1, d1).map(n).join(' ')}L${at(w1, d0).map(n).join(' ')}" fill="none" stroke="${theme.accent}" stroke-width="1.6" opacity="${theme.night ? 0.75 : 0.35}"/>
<path fill="${theme.road}" d="${tile(w0, w1, 7.2, 8.1)}"/><path d="${lane(7.65)}" stroke="${theme.line}" stroke-width="1.1" stroke-dasharray="8 8" opacity=".8"/>`,
    lamps,
  }
}

function cars(theme) {
  const tilt = (Math.atan2(U[1], U[0]) * 180) / Math.PI
  const car = (day, color, seconds, delay, back) => {
    const [x, y] = at(back ? WEEKS : 0, day)
    const glow = theme.night ? '<path d="M6-1.8L25-6V6L6 1.8Z" fill="#ffe9a8" opacity=".4"/>' : ''
    return `<g class="${back ? 'back' : 'go'}" style="animation-duration:${seconds}s;animation-delay:-${delay}s"><g transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt + (back ? 180 : 0))})">${glow}<rect x="-7" y="-3" width="14" height="6" rx="2.2" fill="${color}"/><rect x="-3" y="-2.3" width="6" height="4.6" rx="1" fill="#fff" opacity=".55"/><circle cx="6.3" cy="0" r="1.5" fill="#fff3c4"/><circle cx="-6.4" cy="0" r="1.4" fill="#ff5a5f"/></g></g>`
  }
  return car(7.43, '#e8b93a', 17, 3, true) + car(7.43, '#d7e3de', 23, 15, true) + car(7.88, theme.accent, 15, 6) + car(7.88, '#5aa9ff', 20, 17) + car(7.88, '#ff8a5c', 26, 9)
}

function tree(x, y, size, theme, pine) {
  const [dark, light] = theme.tree
  return pine
    ? `<path d="M${n(x)} ${n(y)}v-3" stroke="${dark}" stroke-width="1.6"/><path d="M${n(x - size)} ${n(y - 2)}h${n(size * 2)}l${n(-size)} ${n(-size * 2.6)}Z" fill="${dark}"/><path d="M${n(x - size)} ${n(y - 2)}h${n(size)}v${n(-size * 2.6)}Z" fill="${light}"/>`
    : `<path d="M${n(x)} ${n(y)}v-5" stroke="${dark}" stroke-width="1.6"/><circle cx="${n(x)}" cy="${n(y - 4 - size)}" r="${n(size)}" fill="${dark}"/><circle cx="${n(x - size * 0.25)}" cy="${n(y - 4 - size * 1.3)}" r="${n(size * 0.62)}" fill="${light}"/>`
}

// Days without contributions stay low: parks, ponds, courts, car parks and lawns.
function restDay(week, day, date, theme) {
  const rnd = random(`rest${date}`)
  const kind = rnd()
  const fill = kind < 0.46 ? theme.park : theme.lot[(week + day) % 2]
  const lot = `<path fill="${fill}" d="${tile(week + 0.07, week + 0.93, day + 0.07, day + 0.93)}"/>`
  let extra = ''
  if (kind < 0.36) {
    for (const [a, b] of [[0.3, 0.3], [0.72, 0.42], [0.45, 0.78]].slice(0, 1 + Math.floor(rnd() * 3))) extra += tree(...at(week + a, day + b), 3.6 + rnd() * 1.8, theme, rnd() < 0.4)
  } else if (kind < 0.46) {
    extra = `<path fill="${theme.pond}" d="${disc(week + 0.48, day + 0.52, 0.3)}"/>${tree(...at(week + 0.84, day + 0.3), 3.6, theme, false)}`
  } else if (kind < 0.53) {
    extra = `<path fill="${theme.court}" d="${tile(week + 0.16, week + 0.84, day + 0.16, day + 0.84)}"/><path fill="none" stroke="#fff" stroke-width=".8" opacity=".6" d="${tile(week + 0.22, week + 0.78, day + 0.22, day + 0.78)}${disc(week + 0.5, day + 0.5, 0.12)}"/>`
  } else if (kind < 0.6) {
    extra = ['#5aa9ff', '#e8b93a', '#d7e3de'].map((c, i) => box(week + 0.17 + i * 0.25, week + 0.33 + i * 0.25, day + 0.28, day + 0.72, 0, 4, [c, mix(c, '#000000', 0.25), mix(c, '#000000', 0.45)])).join('')
  }
  return { lot, extra }
}

// ---------- buildings ----------

// How windows are laid out on each wall: [start, end] along the wall, then how tall they are within a floor.
const FACADES = {
  homes: { left: [[0.1, 0.28], [0.41, 0.59], [0.72, 0.9]], right: [[0.14, 0.42], [0.58, 0.86]], tall: [0.26, 0.78] },
  office: { left: [[0.06, 0.34], [0.36, 0.64], [0.66, 0.94]], right: [[0.07, 0.49], [0.51, 0.93]], tall: [0.34, 0.8] },
  glass: { left: [[0.05, 0.22], [0.24, 0.41], [0.43, 0.59], [0.61, 0.78], [0.8, 0.95]], right: [[0.06, 0.34], [0.36, 0.64], [0.66, 0.94]], tall: [0.1, 0.94] },
}

function rooftop(week, day, up, kind, theme, [, left, right]) {
  const grey = theme.night ? ['#9fb8ae', '#6f8a80', '#536b62'] : ['#f4f8f6', '#cad6d1', '#aebdb7']
  if (kind === 'garden') {
    return `<path fill="${theme.park}" d="${tile(week + 0.24, week + 0.76, day + 0.24, day + 0.76, up)}"/>${tree(...at(week + 0.4, day + 0.42, up), 2.8, theme, false)}${tree(...at(week + 0.62, day + 0.62, up), 2.5, theme, true)}`
  }
  if (kind === 'helipad') return `<path fill="${right}" stroke="#fff" stroke-width="1.1" d="${disc(week + 0.5, day + 0.5, 0.25, up)}"/><path stroke="#fff" stroke-width="1.3" d="M${[[0.42, 0.38, 0.42, 0.62], [0.58, 0.38, 0.58, 0.62], [0.42, 0.5, 0.58, 0.5]].map(([a, b, c, d]) => `${at(week + a, day + b, up).map(n).join(' ')}L${at(week + c, day + d, up).map(n).join(' ')}`).join('M')}"/>`
  if (kind === 'tank') {
    const [x, y] = at(week + 0.42, day + 0.45, up)
    return `<path d="M${n(x - 4)} ${n(y)}v-5M${n(x + 4)} ${n(y)}v-5" stroke="${grey[2]}" stroke-width="1.2"/><path d="M${n(x - 5)} ${n(y - 5)}v-7h10v7q-5 3-10 0Z" fill="${theme.night ? '#8a5a3c' : '#b9805c'}"/><path d="M${n(x - 6)} ${n(y - 12)}h12l-6-5Z" fill="${theme.night ? '#6b432b' : '#94613f'}"/>`
  }
  return box(week + 0.28, week + 0.5, day + 0.3, day + 0.58, up, up + 5, grey) + box(week + 0.58, week + 0.74, day + 0.5, day + 0.7, up, up + 3.5, grey)
}

function building(week, day, { date, count }, { level, floor, perFloor, theme, today }) {
  const rnd = random(date)
  const [w0, w1, d0, d1] = [week + 0.1, week + 0.9, day + 0.1, day + 0.9]
  const up = (count / perFloor) * floor
  const shift = rnd() * 0.45 // a little blue in some buildings, so neighbours differ
  const walls = theme.walls[level - 1].map((c) => mix(c, theme.tint, shift))
  const style = level === 4 ? 'glass' : level === 3 ? (rnd() < 0.5 ? 'glass' : 'office') : rnd() < 0.55 ? 'homes' : 'office'
  const { left, right, tall } = FACADES[style]
  const layers = { dark: '', warm: '', cool: '', blink: '' }
  const paint = (wall, low, high) => {
    const roll = rnd()
    layers[roll < 0.36 ? 'dark' : roll < 0.7 ? 'warm' : roll < 0.94 ? 'cool' : 'blink'] += wall(low, high)
  }
  for (let f = 0; f < Math.round(count / perFloor); f++) {
    const [low, high] = tall.map((t) => (f + t) * floor)
    for (const [a, b] of left) paint((l, h) => leftWall(w0 + a * (w1 - w0), w0 + b * (w1 - w0), d1, l, h), low, high)
    for (const [a, b] of right) paint((l, h) => rightWall(w1, d1 - b * (d1 - d0), d1 - a * (d1 - d0), l, h), low, high)
  }
  const roof = `<path fill="${walls[2]}" d="${tile(w0 + 0.07, w1 - 0.07, d0 + 0.07, d1 - 0.07, up)}"/>`
  const top = level === 4 ? 'helipad' : ['garden', 'tank', 'vents'][Math.floor(rnd() * 3)]
  const neon = level >= 3 ? `<path fill="none" stroke="${theme.night ? '#5dffc0' : '#fff'}" stroke-width="1.3" opacity=".85" d="M${[at(w0, d1, up), at(w1, d1, up), at(w1, d0, up)].map((p) => p.map(n).join(' ')).join('L')}M${at(w1, d1, 0).map(n).join(' ')}V${n(at(w1, d1, up)[1])}"/>` : ''
  let mast = ''
  if (level === 4) {
    const [x, y] = at(week + 0.24, day + 0.24, up)
    mast = `<path d="M${n(x)} ${n(y)}v-17" stroke="${theme.muted}" stroke-width="1.5"/><circle class="beacon" cx="${n(x)}" cy="${n(y - 18)}" r="2.4" fill="#ff5a5f"/>`
  }
  const [warm, cool] = theme.lit
  return `<path fill="${theme.lot[0]}" d="${tile(week + 0.04, week + 0.96, day + 0.04, day + 0.96)}"/><g class="b" style="animation-delay:${n(week * 0.09 + day * 0.03)}s"><title>${count} contribution${count > 1 ? 's' : ''} on ${niceDate(date)}</title>${box(w0, w1, d0, d1, 0, up, walls)}
<path fill="${theme.glass}" opacity="${theme.night ? 0.7 : 0.4}" d="${layers.dark}"/><path fill="${warm}" d="${layers.warm}"/><path fill="${cool}" d="${layers.cool}"/><path class="tw" style="animation-delay:-${n(rnd() * 4)}s" fill="${warm}" d="${layers.blink}"/>
<path fill="url(#street)" d="${leftWall(w0, w1, d1, 0, up)}${rightWall(w1, d0, d1, 0, up)}"/>${neon}${roof}${today ? '' : rooftop(week, day, up, top, theme, walls)}${today ? '' : mast}${today ? crane(week, day, up) : ''}</g>`
}

// The newest day is still being built.
function crane(week, day, up) {
  const [x, y] = at(week + 0.35, day + 0.35, up)
  return `<g fill="none" stroke="#ffb52e" stroke-width="1.8"><path d="M${n(x)} ${n(y)}v-44M${n(x - 13)} ${n(y - 40)}h46M${n(x)} ${n(y - 50)}L${n(x - 13)} ${n(y - 40)}M${n(x)} ${n(y - 50)}L${n(x + 33)} ${n(y - 40)}"/><path stroke-width="1" d="M${n(x - 2)} ${n(y)}l4-8l-4-8l4-8l-4-8l4-8"/></g><path d="M${n(x - 14)} ${n(y - 40)}h7v7h-7Z" fill="#c9821a"/><g class="hook"><path d="M${n(x + 26)} ${n(y - 40)}v18" stroke="#ffb52e"/><path d="M${n(x + 22)} ${n(y - 22)}h8v5h-8Z" fill="#ff7a45"/></g>`
}

export function city({ days }, theme) {
  // Line the days up in Sunday-to-Saturday columns, newest week last.
  const weeks = []
  for (const d of days) {
    const weekday = new Date(d.date).getUTCDay()
    if (weekday === 0 || !weeks.length) weeks.push([])
    weeks.at(-1)[weekday] = d
  }
  const shown = weeks.slice(-WEEKS)
  const visible = shown.flat().filter(Boolean)
  const max = Math.max(1, ...visible.map((d) => d.count))
  const perFloor = Math.ceil(max / 25) // stays 1 until a day passes 25 contributions
  const floor = Math.min(12, MAX_HEIGHT / (max / perFloor))
  const best = visible.reduce((a, b) => (b.count >= a.count ? b : a))

  let lots = ''
  let blocks = ''
  let months = ''
  let bestAt
  const towers = []
  let lastMonth = -1
  shown.forEach((week, w) => {
    const first = week.find(Boolean)
    const month = new Date(first.date).getUTCMonth()
    if (month !== lastMonth && (w > 0 || new Date(first.date).getUTCDate() < 15)) {
      const [x, y] = at(w + 0.15, EDGE[3], -17.5)
      months += `<text transform="matrix(1 ${n((U[1] / U[0]) * 100) / 100} 0 1 ${n(x)} ${n(y)})" style="font-size:15px;font-weight:700;letter-spacing:1px">${monthName(first.date).toUpperCase()}</text>`
    }
    lastMonth = month
    week.forEach((d, day) => {
      const today = d === visible.at(-1)
      if (d.count) {
        const up = (d.count / perFloor) * floor
        blocks += building(w, day, d, { level: Math.min(4, Math.ceil((d.count / max) * 4)), floor, perFloor, theme, today })
        towers.push({ x: at(w + 0.5, day + 0.5)[0], up })
        if (d === best) bestAt = at(w + 0.5, day + 0.5, up)
      } else {
        const { lot, extra } = restDay(w, day, d.date, theme)
        lots += lot
        blocks += today ? crane(w, day, 0) : extra
      }
    })
  })

  let beams = ''
  let callout = ''
  if (bestAt) {
    const [bx, by] = bestAt
    if (theme.night) {
      beams = `<linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-190"><stop offset="0" stop-color="#d9fff0" stop-opacity=".5"/><stop offset="1" stop-color="#d9fff0" stop-opacity="0"/></linearGradient><g class="best"><g transform="translate(${n(bx)} ${n(by)})" fill="url(#beam)">${[-24, 20].map((angle, i) => `<g transform="rotate(${angle})"><path class="beam" style="animation-delay:-${i * 4}s" d="M-3 0L-20-190h40L3 0Z"/></g>`).join('')}</g></g>`
    }
    const text = `Best day: ${best.count} on ${niceDate(best.date)}`
    const half = text.length * 4.8 + 14
    const x = Math.max(half + 14, Math.min(bx, WIDTH - half - 14))
    const y = Math.max(20, by - 42)
    callout = `<g class="best"><path d="M${n(bx)} ${n(by - 4)}V${n(y + 14)}" stroke="${theme.accent}" stroke-width="1.6"/><rect x="${n(x - half)}" y="${n(y - 15)}" width="${n(half * 2)}" height="30" rx="15" fill="${theme.night ? '#07131a' : '#fff'}" stroke="${theme.accent}" stroke-width="1.5"/><text x="${n(x)}" y="${n(y + 5.5)}" text-anchor="middle" style="font-size:16px;font-weight:700">${text}</text></g>`
  }

  const { total, active, streak } = stats(days)
  const facts = [[total, 'contributions', 'in the last year'], [active, 'active days', 'in the last year'], [streak, 'days in a row', 'longest streak']]
    .map(([value, a, b], i) => `<g transform="translate(${28 + i * 182} 0)"><text y="512" style="font-size:38px;font-weight:700;fill:${theme.accent}">${value}</text><text class="s" y="535">${a}</text><text class="s m" y="554">${b}</text></g>`).join('')
  const { land, lamps } = ground(theme)

  return frame({
    width: WIDTH, height: HEIGHT, theme, sky: theme.scene, titleY: 436,
    title: 'CONTRIBUTION CITY',
    subtitle: `1 floor = ${perFloor} contribution${perFloor > 1 ? 's' : ''} · last ${WEEKS} weeks`,
    label: `3D city built from my last ${WEEKS} weeks of GitHub contributions. ${total} contributions on ${active} days in the last year. Busiest recent day: ${best.count} on ${niceDate(best.date)}.`,
    css: `.h{font-size:24px}.s{font-size:16px}
.b{transform-box:fill-box;transform-origin:50% 100%;animation:rebuild 20s infinite}@keyframes rebuild{0%,8%{transform:scaleY(1);animation-timing-function:cubic-bezier(.6,0,.9,.4)}11%{transform:scaleY(.04);animation-timing-function:cubic-bezier(.2,.8,.3,1)}15.5%{transform:scaleY(1.06)}17%,100%{transform:scaleY(1)}}
.best{animation:hide 20s infinite}@keyframes hide{0%,8%{opacity:1}10%,25%{opacity:0}28%,100%{opacity:1}}
.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.15}}
.beacon{animation:tw 1.6s ease-in-out infinite}
.beam{animation:swing 9s ease-in-out infinite alternate}@keyframes swing{from{transform:rotate(-13deg)}to{transform:rotate(15deg)}}
.aurora{animation:aurora 14s ease-in-out infinite alternate}@keyframes aurora{from{transform:translateX(-22px);opacity:.55}to{transform:translateX(22px);opacity:1}}
.plane{transform:translateX(420px);animation:fly 52s -15s linear infinite}@keyframes fly{from{transform:translateX(-30px)}to{transform:translateX(${WIDTH + 400}px)}}
.boat{animation:sail 24s ease-in-out infinite alternate}@keyframes sail{from{transform:translateX(-36px)}to{transform:translateX(40px)}}
.hook{animation:hoist 5s ease-in-out infinite alternate}@keyframes hoist{to{transform:translateX(-14px)}}
.go,.back{animation:go 20s linear infinite}.back{animation-name:back}@keyframes go{from{transform:translate(0,0)}to{transform:translate(${n(U[0] * WEEKS)}px,${n(U[1] * WEEKS)}px)}}@keyframes back{from{transform:translate(0,0)}to{transform:translate(${n(-U[0] * WEEKS)}px,${n(-U[1] * WEEKS)}px)}}
.cloud{animation:drift 30s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(46px)}}
.shoot{opacity:0;animation:shoot 13s 5s linear infinite}@keyframes shoot{0%{transform:translate(250px,40px);opacity:0}1%{opacity:.9}7%{transform:translate(470px,122px);opacity:0}100%{transform:translate(470px,122px);opacity:0}}`,
    body: `<linearGradient id="street" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${theme.night ? '#ffd98a' : '#10231c'}" stop-opacity="0"/><stop offset="1" stop-color="${theme.night ? '#ffd98a' : '#10231c'}" stop-opacity=".2"/></linearGradient>
${sky(theme)}${plane(theme)}${beams}${water(theme, towers)}${land}${lots}${blocks}${cars(theme)}${lamps}${months}${callout}${facts}`,
  })
}
