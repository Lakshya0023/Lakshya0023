// Collects the public GitHub data that the pictures are drawn from.
import { USER, IGNORE, NAMES } from './config.mjs'

const token = process.env.GITHUB_TOKEN
const headers = { 'User-Agent': 'profile-art', ...(token && { Authorization: `Bearer ${token}` }) }

async function get(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { ...headers, ...options.headers } })
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return res
}

// Official API. Needs a token, which GitHub Actions provides by itself.
async function calendarFromApi() {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    weeks{contributionDays{date contributionCount weekday}}}}}}`
  const res = await get('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: USER } }) })
  const { data, errors } = await res.json()
  if (errors) throw new Error(errors[0].message)
  return data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }))
}

// The calendar on the public profile page. Needs no token, so it also works on your laptop.
async function calendarFromPage() {
  const html = await (await get(`https://github.com/users/${USER}/contributions`, { headers: { Authorization: '' } })).text()
  const counts = new Map()
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    counts.set(id, Number(text.match(/^([\d,]+) contribution/)?.[1].replace(',', '') ?? 0))
  }
  return [...html.matchAll(/<td[^>]*data-date="([^"]+)"[^>]*\bid="([^"]+)"/g)]
    .map(([, date, id]) => ({ date, count: counts.get(id) ?? 0 }))
}

async function calendar() {
  let days
  if (token) {
    try { days = await calendarFromApi() } catch (error) { console.warn(`API calendar failed (${error.message}), using the public page`) }
  }
  days ??= await calendarFromPage()
  if (days.length < 300) throw new Error(`Only found ${days.length} days in the calendar`)
  return days.sort((a, b) => a.date.localeCompare(b.date))
}

async function repos() {
  const all = await (await get(`https://api.github.com/users/${USER}/repos?per_page=100`)).json()
  const mine = all.filter((r) => !r.fork && !r.archived && !IGNORE.includes(r.name))
  if (!mine.length) throw new Error('Found no repos to draw')
  return Promise.all(mine.map(async (r) => ({
    name: NAMES[r.name] ?? r.name,
    created: r.created_at,
    pushed: r.pushed_at,
    languages: await (await get(r.languages_url)).json(),
  })))
}

export async function collect() {
  const [days, repoList] = await Promise.all([calendar(), repos()])
  return { days, repos: repoList, now: new Date().toISOString() }
}
