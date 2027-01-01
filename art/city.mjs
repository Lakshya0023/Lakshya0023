// The contribution graph as a city: every day is a plot, every contribution is a floor.
import { WEEKS } from './config.mjs'
import { frame, monthName, n, niceDate, poly, random } from './svg.mjs'

const WIDTH = 960
const HEIGHT = 555
const MAX_HEIGHT = 170 // tallest building, in pixels. Has to fit above the far left corner, where old weeks end up.
const U = [728 / WEEKS, 169 / WEEKS] // one week along the street
const V = [-17, 13] // one day across it
const ORIGIN = [182, 222]
const at = (week, day, up = 0) => [ORIGIN[0] + week * U[0] + day * V[0], ORIGIN[1] + week * U[1] + day * V[1] - up]
const tile = (w0, w1, d0, d1, up = 0) => poly([at(w0, d0, up), at(w1, d0, up), at(w1, d1, up), at(w0, d1, up)])

function stats(days) {
  let run = 0
  let streak = 0
  for (const d of days) streak = Math.max(streak, (run = d.count ? run + 1 : 0))
  return {
    total: days.reduce((sum, d) => sum + d.count, 0),
    active: days.filter((d) => d.count).length,
    streak,
  }
}

function skyline(theme) {
  const rnd = random('sky')
  if (!theme.night) {
    const cloud = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud" style="animation-duration:${t}s"><path d="M0 20a14 14 0 0 1 4-27 22 22 0 0 1 41-6 17 17 0 0 1 25 12 11 11 0 0 1 2 21Z" fill="#fff" opacity=".9"/></g></g>`
    return `<circle cx="590" cy="78" r="46" fill="#ffd34d" opacity=".25"/><circle cx="590" cy="78" r="30" fill="#ffc933"/>${cloud(400, 78, 1, 26)}${cloud(655, 120, 0.75, 34)}${cloud(300, 130, 0.6, 30)}`
  }
  let stars = ''
  for (let i = 0; i < 80; i++) {
    const twinkle = i % 5 === 0 ? ` class="tw" style="animation-delay:-${n(rnd() * 4)}s"` : ''
    const [x, y] = [rnd() * WIDTH, rnd() * 300]
    stars += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.5 + rnd() * 0.9)}" opacity="${n(0.3 + rnd() * 0.6)}"${twinkle}/>`
  }
  return `<g fill="#dff">${stars}</g>
<circle cx="590" cy="78" r="50" fill="#dffcef" opacity=".07"/><circle cx="590" cy="78" r="30" fill="#e9f7ef"/><g fill="#c9ddd2"><circle cx="580" cy="70" r="6"/><circle cx="600" cy="86" r="8"/><circle cx="597" cy="64" r="3.5"/></g>
<path class="shoot" d="M0 0l-70-26" stroke="#dff" stroke-width="1.6" stroke-linecap="round"/>`
}

function building(week, day, { date, count }, { level, floor, perFloor, theme }) {
  const rnd = random(date)
  const [w0, w1, d0, d1] = [week + 0.13, week + 0.87, day + 0.13, day + 0.87]
  const up = (count / perFloor) * floor
  const [roof, left, right] = theme.walls[level - 1]
  const layers = { dark: '', warm: '', cool: '', blink: '' }
  const pane = (wall, from, to, low, high) => {
    const spot = wall === 'left' ? (t) => [w0 + t * (w1 - w0), d1] : (t) => [w1, d1 - t * (d1 - d0)]
    const roll = rnd()
    const layer = roll < 0.34 ? 'dark' : roll < 0.7 ? 'warm' : roll < 0.93 ? 'cool' : 'blink'
    layers[layer] += poly([at(...spot(from), low), at(...spot(to), low), at(...spot(to), high), at(...spot(from), high)])
  }
  for (let f = 0; f < Math.round(count / perFloor); f++) {
    const [low, high] = [f * floor + floor * 0.26, f * floor + floor * 0.8]
    for (const t of [0.1, 0.4, 0.7]) pane('left', t, t + 0.2, low, high)
    for (const t of [0.14, 0.57]) pane('right', t, t + 0.29, low, high)
  }
  const [glassWarm, glassCool] = theme.lit
  const mast = level === 4 ? (() => {
    const [x, y] = at(week + 0.5, day + 0.5, up)
    return `<path d="M${n(x)} ${n(y)}v-16" stroke="${theme.muted}" stroke-width="1.4"/><circle class="beacon" cx="${n(x)}" cy="${n(y - 17)}" r="2.4" fill="#ff5a5f"/>`
  })() : ''
  return `<g class="b" style="animation-delay:${n(week * 0.07 + day * 0.03)}s"><title>${count} contribution${count > 1 ? 's' : ''} on ${niceDate(date)}</title>
<path fill="${left}" d="${poly([at(w0, d1), at(w1, d1), at(w1, d1, up), at(w0, d1, up)])}"/><path fill="${right}" d="${poly([at(w1, d1), at(w1, d0), at(w1, d0, up), at(w1, d1, up)])}"/><path fill="${roof}" d="${tile(w0, w1, d0, d1, up)}"/>
<path fill="${theme.glass}" opacity="${theme.night ? 0.75 : 0.45}" d="${layers.dark}"/><path fill="${glassWarm}" d="${layers.warm}"/><path fill="${glassCool}" d="${layers.cool}"/><path class="tw" style="animation-delay:-${n(rnd() * 4)}s" fill="${glassWarm}" d="${layers.blink}"/>${mast}</g>`
}

function tree(week, day, theme) {
  const [x, y] = at(week + 0.5, day + 0.55)
  return `<path d="M${n(x)} ${n(y)}v-5" stroke="${theme.tree[0]}" stroke-width="1.5"/><circle cx="${n(x)}" cy="${n(y - 8)}" r="4.6" fill="${theme.tree[0]}"/><circle cx="${n(x - 1.2)}" cy="${n(y - 9.3)}" r="2.8" fill="${theme.tree[1]}"/>`
}

function ground(theme) {
  const [w0, w1, d0, d1] = [-0.35, WEEKS + 0.35, -0.35, 8.25]
  const deep = -13
  const lane = (day) => `M${at(w0, day).map(n).join(' ')}L${at(w1, day).map(n).join(' ')}`
  return `<path fill="#000" opacity="${theme.night ? 0.35 : 0.1}" d="${poly([at(w0, d1, -24), at(w1, d1, -24), at(w1, d0, -24), at(w1, d0), at(w0, d1)])}"/>
<path fill="${theme.slab[1]}" d="${poly([at(w0, d1), at(w1, d1), at(w1, d1, deep), at(w0, d1, deep)])}"/><path fill="${theme.slab[2]}" d="${poly([at(w1, d1), at(w1, d0), at(w1, d0, deep), at(w1, d1, deep)])}"/><path fill="${theme.slab[0]}" d="${tile(w0, w1, d0, d1)}"/>
<path fill="${theme.road}" d="${tile(w0, w1, 7.15, 8.1)}"/><path d="${lane(7.62)}" stroke="${theme.line}" stroke-width="1" stroke-dasharray="7 7" opacity=".7"/>`
}

function cars(theme) {
  const tilt = (Math.atan2(U[1], U[0]) * 180) / Math.PI
  const car = (day, color, seconds, delay, back) => {
    const [x, y] = at(back ? WEEKS : 0, day)
    const glow = theme.night ? '<path d="M5-1.6L21-5V5L5 1.6Z" fill="#ffe9a8" opacity=".35"/>' : ''
    return `<g class="${back ? 'back' : 'go'}" style="animation-duration:${seconds}s;animation-delay:-${delay}s"><g transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt + (back ? 180 : 0))})">${glow}<rect x="-6" y="-2.6" width="12" height="5.2" rx="2" fill="${color}"/><rect x="-2.5" y="-2" width="5" height="4" rx="1" fill="#fff" opacity=".55"/><circle cx="5.4" cy="0" r="1.4" fill="#fff3c4"/><circle cx="-5.6" cy="0" r="1.2" fill="#ff5a5f"/></g></g>`
  }
  return car(7.4, '#e8b93a', 17, 3, true) + car(7.4, '#d7e3de', 23, 15, true) + car(7.87, theme.accent, 15, 6) + car(7.87, '#5aa9ff', 20, 17) + car(7.87, '#ff8a5c', 26, 9)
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
  const floor = Math.min(11, MAX_HEIGHT / (max / perFloor))
  const best = visible.reduce((a, b) => (b.count >= a.count ? b : a))

  let lots = ''
  let blocks = ''
  let months = ''
  let bestAt
  let lastMonth = -1
  shown.forEach((week, w) => {
    const first = week.find(Boolean)
    const month = new Date(first.date).getUTCMonth()
    if (month !== lastMonth && (w > 0 || new Date(first.date).getUTCDate() < 15)) {
      const [x, y] = at(w + 0.2, 8.25, -29)
      months += `<text class="s m" x="${n(x)}" y="${n(y)}">${monthName(first.date)}</text>`
    }
    lastMonth = month
    week.forEach((d, day) => {
      const park = !d.count && random(`park${d.date}`)() < 0.2
      lots += `<path fill="${park ? theme.park : theme.lot}" d="${tile(w + 0.07, w + 0.93, day + 0.07, day + 0.93)}"/>`
      if (park) blocks += tree(w, day, theme)
      if (!d.count) return
      blocks += building(w, day, d, { level: Math.min(4, Math.ceil((d.count / max) * 4)), floor, perFloor, theme })
      if (d === best) bestAt = at(w + 0.5, day + 0.5, (d.count / perFloor) * floor)
    })
  })

  let callout = ''
  if (bestAt) {
    const text = `Best day: ${best.count} on ${niceDate(best.date)}`
    const half = text.length * 3.95 + 12
    const x = Math.max(half + 14, Math.min(bestAt[0], WIDTH - half - 14))
    const y = bestAt[1] - 38
    callout = `<g class="best"><path d="M${n(bestAt[0])} ${n(bestAt[1] - 20)}V${n(y + 12)}" stroke="${theme.accent}" stroke-width="1.5"/><rect x="${n(x - half)}" y="${n(y - 14)}" width="${n(half * 2)}" height="26" rx="13" fill="${theme.sky[0]}" stroke="${theme.accent}"/><text class="s" x="${n(x)}" y="${n(y + 3.5)}" text-anchor="middle">${text}</text></g>`
  }

  const { total, active, streak } = stats(days)
  const facts = [[total, 'contributions', 'in the last year'], [active, 'active days', 'in the last year'], [streak, 'days in a row', 'longest streak']]
    .map(([value, a, b], i) => `<g transform="translate(${28 + i * 158} 0)"><text x="0" y="492" style="font-size:32px;font-weight:700;fill:${theme.accent}">${value}</text><text class="s" x="0" y="514">${a}</text><text class="s m" x="0" y="531">${b}</text></g>`).join('')

  return frame({
    width: WIDTH, height: HEIGHT, theme,
    titleY: 422,
    title: 'CONTRIBUTION CITY',
    subtitle: `1 floor = ${perFloor} contribution${perFloor > 1 ? 's' : ''} · last ${WEEKS} weeks`,
    label: `3D city built from my last ${WEEKS} weeks of GitHub contributions. ${total} contributions on ${active} days in the last year. Busiest recent day: ${best.count} on ${niceDate(best.date)}.`,
    css: `.b{transform-box:fill-box;transform-origin:50% 100%;animation:rebuild 20s infinite}@keyframes rebuild{0%,8%{transform:scaleY(1);animation-timing-function:cubic-bezier(.6,0,.9,.4)}11%{transform:scaleY(.04);animation-timing-function:cubic-bezier(.2,.8,.3,1)}15.5%{transform:scaleY(1.06)}17%,100%{transform:scaleY(1)}}
.best{animation:hide 20s infinite}@keyframes hide{0%,8%{opacity:1}10%,25%{opacity:0}28%,100%{opacity:1}}
.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.15}}
.beacon{animation:tw 1.6s ease-in-out infinite}
.go,.back{animation:go 20s linear infinite}.back{animation-name:back}@keyframes go{from{transform:translate(0,0)}to{transform:translate(${n(U[0] * WEEKS)}px,${n(U[1] * WEEKS)}px)}}@keyframes back{from{transform:translate(0,0)}to{transform:translate(${n(-U[0] * WEEKS)}px,${n(-U[1] * WEEKS)}px)}}
.cloud{animation:drift 30s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(46px)}}
.shoot{opacity:0;animation:shoot 11s 4s linear infinite}@keyframes shoot{0%{transform:translate(330px,30px);opacity:0}1%{opacity:.9}7%{transform:translate(520px,101px);opacity:0}100%{transform:translate(520px,101px);opacity:0}}`,
    body: `${skyline(theme)}${ground(theme)}${lots}${cars(theme)}${blocks}${months}${callout}${facts}`,
  })
}
