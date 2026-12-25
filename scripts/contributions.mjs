const profile = 'https://github.com/users/rishabhTsx/contributions'

// Read the same dates and intensity levels as the public profile. Avoid exposing
// a token to the browser or estimating contribution levels from commit counts.
export function parseCalendar(html) {
  const counts = new Map()
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    counts.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')))
  }
  const days = []
  for (const [cell] of html.matchAll(/<td\b[^>]*data-date="\d{4}-\d{2}-\d{2}"[^>]*>/g)) {
    const attr = name => cell.match(new RegExp('\\b' + name + '="([^"]+)"'))?.[1]
    const count = counts.get(attr('id'))
    const level = attr('data-level')
    if (!Number.isInteger(count) || !/^[0-4]$/.test(level)) throw new Error('Incomplete calendar')
    days.push({ date: attr('data-date'), count, level })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  if (days.length < 365 || days.length > 372 || days.some((day, i) =>
    Date.parse(day.date) !== Date.parse(days[0].date) + i * 86400000)) throw new Error('Unexpected date range')
  return { start: days[0].date, counts: days.map(day => day.count), levels: days.map(day => day.level).join('') }
}

let cached
let pending
export async function calendar() {
  if (cached?.expires > Date.now()) return cached.data
  if (!pending) {
    pending = (async () => {
      const response = await fetch(profile, {
        headers: { 'User-Agent': 'rishabhTsx-portfolio', 'Accept-Language': 'en' },
        signal: AbortSignal.timeout(7000),
      })
      if (!response.ok) throw new Error('GitHub response ' + response.status)
      const data = parseCalendar(await response.text())
      cached = { data, expires: Date.now() + 900000 }
      return data
    })().finally(() => { pending = null })
  }
  return pending
}
