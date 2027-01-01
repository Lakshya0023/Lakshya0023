// Small helpers shared by all three pictures.
export const n = (v) => String(Math.round(v * 10) / 10)
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const poly = (points) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`
export const monthName = (date) => 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[new Date(date).getUTCMonth()]
export const niceDate = (date) => `${new Date(date).getUTCDate()} ${monthName(date)}`

// Blends two #rrggbb colours: 0 gives the first, 1 gives the second.
export function mix(a, b, amount) {
  const part = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * amount).toString(16).padStart(2, '0')).join('')}`
}

// Repeatable randomness: the same seed always gives the same windows, trees and stars.
export function random(seed) {
  let h = 2166136261
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

export const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`

export function frame({ width, height, theme, title, subtitle, titleY = 42, label, sky = theme.sky, css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(label)}">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${n((i / (sky.length - 1)) * 100)}%" stop-color="${c}"/>`).join('')}</linearGradient>
<clipPath id="card"><rect width="${width}" height="${height}" rx="16"/></clipPath></defs>
<style>text{font-family:${MONO};fill:${theme.ink}}.m{fill:${theme.muted}}.h{font-size:20px;font-weight:700;letter-spacing:1.5px}.s{font-size:14px}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<g clip-path="url(#card)"><rect width="${width}" height="${height}" fill="url(#sky)"/>
${body}
<text class="h" x="28" y="${titleY}">${esc(title)}</text><text class="s m" x="28" y="${titleY + 23}">${esc(subtitle)}</text></g>
<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="15.5" fill="none" stroke="${theme.border}"/>
</svg>
`
}
